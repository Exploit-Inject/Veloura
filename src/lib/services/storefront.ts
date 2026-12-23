import { ObjectId, type Filter, type Sort } from "mongodb";
import { dbCollections } from "@/lib/db/collections";
import { expandBilingualSearchTerms } from "@/lib/utils/search-keywords";
import type {
  BannerDocument,
  BrandDocument,
  CategoryDocument,
  ProductDocument,
  ReviewDocument,
} from "@/types/database";

export interface StorefrontProduct {
  id: string;
  name: string;
  slug: string;
  brandId: string;
  brandName?: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  shortDescription: string;
  regularPrice: number;
  salePrice?: number | null;
  currency: "BDT";
  images: ProductDocument["images"];
  sku: string;
  stockQuantity: number;
  ingredients: string;
  benefits: string[];
  usageInstructions: string;
  skinTypes: string[];
  productSize: string;
  sizeVariants?: ProductDocument["sizeVariants"];
  countryOfOrigin: string;
  isFeatured: boolean;
}

export interface StorefrontCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
}

export interface StorefrontBrand {
  id: string;
  name: string;
  slug: string;
  logo?: string | null;
  countryOfOrigin: string;
}

export interface StorefrontBanner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  placement: BannerDocument["placement"];
}

export interface ShopFilterParams {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  skinType?: string;
  inStock?: boolean;
  sort?: string;
  filter?: string;
  page?: number;
  limit?: number;
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim())
      .filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

function serializeProduct(
  p: ProductDocument,
  brandMap: Map<string, string>,
  categoryMap: Map<string, string>
): StorefrontProduct {
  const brandId = p.brandId.toString();
  const categoryId = p.categoryId.toString();
  return {
    id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    brandId,
    brandName: brandMap.get(brandId),
    categoryId,
    categoryName: categoryMap.get(categoryId),
    description: p.description ?? "",
    shortDescription: p.shortDescription ?? "",
    regularPrice: p.regularPrice,
    salePrice: p.salePrice ?? null,
    currency: p.currency ?? "BDT",
    images: [...(p.images ?? [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    sku: p.sku,
    stockQuantity: p.stockQuantity,
    ingredients: p.ingredients ?? "",
    benefits: toStringArray(p.benefits as unknown),
    usageInstructions: p.usageInstructions ?? "",
    skinTypes: toStringArray(p.skinTypes as unknown),
    productSize: p.productSize ?? "",
    sizeVariants: Array.isArray(p.sizeVariants) ? p.sizeVariants : [],
    countryOfOrigin: p.countryOfOrigin ?? "",
    isFeatured: Boolean(p.isFeatured),
  };
}

async function getBrandAndCategoryMaps(): Promise<{
  brands: StorefrontBrand[];
  categories: StorefrontCategory[];
  brandMap: Map<string, string>;
  categoryMap: Map<string, string>;
}> {
  const [brandsCol, categoriesCol] = await Promise.all([
    dbCollections.brands(),
    dbCollections.categories(),
  ]);

  const [brandDocs, categoryDocs] = await Promise.all([
    brandsCol.find({ isActive: true }).sort({ name: 1 }).toArray(),
    categoriesCol.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).toArray(),
  ]);

  const brandMap = new Map<string, string>();
  const brands: StorefrontBrand[] = brandDocs.map((b: BrandDocument) => {
    const id = b._id.toString();
    brandMap.set(id, b.name);
    return {
      id,
      name: b.name,
      slug: b.slug,
      logo: b.logo ?? null,
      countryOfOrigin: b.countryOfOrigin,
    };
  });

  const categoryMap = new Map<string, string>();
  const categories: StorefrontCategory[] = categoryDocs.map(
    (c: CategoryDocument) => {
      const id = c._id.toString();
      categoryMap.set(id, c.name);
      return {
        id,
        name: c.name,
        slug: c.slug,
        description: c.description ?? null,
        image: c.image ?? null,
      };
    }
  );

  return { brands, categories, brandMap, categoryMap };
}

export async function recordUserSearch(
  userId: string,
  query: string
): Promise<void> {
  const trimmed = query.trim();
  if (!trimmed || !ObjectId.isValid(userId)) return;
  try {
    const usersCol = await dbCollections.users();
    await usersCol.updateOne(
      { _id: new ObjectId(userId) },
      {
        $push: {
          recentSearches: {
            $each: [trimmed],
            $slice: -10,
          },
        } as never,
      }
    );
  } catch {
    // Non-critical search tracking
  }
}

export async function getStorefrontHomeData(userId?: string | null) {
  const [productsCol, bannersCol, maps] = await Promise.all([
    dbCollections.products(),
    dbCollections.banners(),
    getBrandAndCategoryMaps(),
  ]);

  const baseFilter: Filter<ProductDocument> = {
    isPublished: true,
    isArchived: false,
  };

  const now = new Date();
  const [
    bannerDocs,
    flashSaleDocs,
    newArrivalDocs,
    hotSaleDocs,
  ] = await Promise.all([
    bannersCol
      .find({
        isActive: true,
        $or: [{ startDate: null }, { startDate: { $lte: now } }],
      })
      .sort({ sortOrder: 1 })
      .toArray(),
    productsCol
      .find({
        ...baseFilter,
        isFlashSale: true,
      })
      .sort({ createdAt: -1 })
      .limit(8)
      .toArray(),
    productsCol.find(baseFilter).sort({ createdAt: -1 }).limit(8).toArray(),
    productsCol
      .find({ ...baseFilter, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(8)
      .toArray(),
  ]);

  // Personalized "For You" recommendations ONLY when user is logged in
  let forYouProducts: StorefrontProduct[] = [];
  if (userId && ObjectId.isValid(userId)) {
    const userObjId = new ObjectId(userId);
    const [ordersCol, wishlistsCol, usersCol] = await Promise.all([
      dbCollections.orders(),
      dbCollections.wishlists(),
      dbCollections.users(),
    ]);

    const [pastOrders, wishlist, userDoc] = await Promise.all([
      ordersCol
        .find({ userId: userObjId })
        .sort({ createdAt: -1 })
        .limit(10)
        .toArray(),
      wishlistsCol.findOne({ userId: userObjId }),
      usersCol.findOne({ _id: userObjId }),
    ]);

    const boughtIds = new Set<string>();
    for (const ord of pastOrders) {
      for (const item of ord.items) {
        boughtIds.add(item.productId.toString());
      }
    }

    const interestProductIds = [
      ...Array.from(boughtIds).map((id) => new ObjectId(id)),
      ...(wishlist?.productIds ?? []),
    ];

    const preferredCategoryIds: ObjectId[] = [];
    const boughtBrandIds = new Set<string>();

    if (interestProductIds.length > 0) {
      const interestDocs = await productsCol
        .find({ _id: { $in: interestProductIds } })
        .toArray();
      for (const doc of interestDocs) {
        preferredCategoryIds.push(doc.categoryId);
        if (boughtIds.has(doc._id.toString())) {
          boughtBrandIds.add(doc.brandId.toString());
        }
      }
    }

    const recentSearches =
      (userDoc as unknown as { recentSearches?: string[] } | null)
        ?.recentSearches ?? [];

    const excludeIds = Array.from(boughtIds).map((id) => new ObjectId(id));
    const orClauses: Filter<ProductDocument>[] = [];
    if (preferredCategoryIds.length > 0) {
      orClauses.push({ categoryId: { $in: preferredCategoryIds } });
    }
    if (recentSearches.length > 0) {
      const pattern = recentSearches
        .slice(-3)
        .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");
      if (pattern) {
        orClauses.push({ name: { $regex: pattern, $options: "i" } });
        orClauses.push({ shortDescription: { $regex: pattern, $options: "i" } });
      }
    }
    // Also include discounted alternatives from other brands
    orClauses.push({ salePrice: { $gt: 0 } });

    const recDocs = await productsCol
      .find({
        ...baseFilter,
        ...(excludeIds.length > 0 ? { _id: { $nin: excludeIds } } : {}),
        ...(orClauses.length > 0 ? { $or: orClauses } : {}),
      })
      .sort({ createdAt: -1 })
      .limit(8)
      .toArray();

    forYouProducts = recDocs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    );
  }

  const banners: StorefrontBanner[] = bannerDocs.map((b) => ({
    id: b._id.toString(),
    title: b.title,
    subtitle: b.subtitle ?? null,
    imageUrl: b.imageUrl,
    linkUrl: b.linkUrl ?? null,
    placement: b.placement,
  }));

  return {
    banners,
    categories: maps.categories,
    brands: maps.brands,
    flashSale: flashSaleDocs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    ),
    newArrivals: newArrivalDocs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    ),
    hotSale: hotSaleDocs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    ),
    forYou: forYouProducts,
  };
}

export async function getShopProducts(params: ShopFilterParams) {
  const [productsCol, maps] = await Promise.all([
    dbCollections.products(),
    getBrandAndCategoryMaps(),
  ]);

  const filter: Filter<ProductDocument> = {
    isPublished: true,
    isArchived: false,
  };

  if (params.category) {
    const matchedCat = maps.categories.find((c) => c.slug === params.category);
    if (matchedCat) {
      filter.categoryId = new ObjectId(matchedCat.id);
    } else {
      return {
        products: [],
        total: 0,
        page: 1,
        totalPages: 1,
        categories: maps.categories,
        brands: maps.brands,
      };
    }
  }

  if (params.brand) {
    const matchedBrand = maps.brands.find((b) => b.slug === params.brand);
    if (matchedBrand) {
      filter.brandId = new ObjectId(matchedBrand.id);
    } else {
      return {
        products: [],
        total: 0,
        page: 1,
        totalPages: 1,
        categories: maps.categories,
        brands: maps.brands,
      };
    }
  }

  if (params.inStock) {
    filter.stockQuantity = { $gt: 0 };
  }

  if (params.filter === "flash-sale") {
    filter.isFlashSale = true;
  } else if (params.filter === "hot-sale") {
    filter.isFeatured = true;
  }

  if (params.skinType) {
    filter.skinTypes = params.skinType;
  }

  if (
    typeof params.minPrice === "number" ||
    typeof params.maxPrice === "number"
  ) {
    const priceCond: Record<string, number> = {};
    if (typeof params.minPrice === "number") priceCond.$gte = params.minPrice;
    if (typeof params.maxPrice === "number") priceCond.$lte = params.maxPrice;
    filter.regularPrice = priceCond;
  }

  if (params.q?.trim()) {
    const terms = expandBilingualSearchTerms(params.q);
    const pattern = terms
      .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|");
    const regex = new RegExp(pattern, "i");

    const matchingBrandIds = maps.brands
      .filter((b) => regex.test(b.name))
      .map((b) => new ObjectId(b.id));
    const matchingCategoryIds = maps.categories
      .filter((c) => regex.test(c.name))
      .map((c) => new ObjectId(c.id));

    const orConditions: Filter<ProductDocument>[] = [
      { name: { $regex: regex } },
      { shortDescription: { $regex: regex } },
      { description: { $regex: regex } },
      { sku: { $regex: regex } },
    ];
    if (matchingBrandIds.length > 0) {
      orConditions.push({ brandId: { $in: matchingBrandIds } });
    }
    if (matchingCategoryIds.length > 0) {
      orConditions.push({ categoryId: { $in: matchingCategoryIds } });
    }

    filter.$or = orConditions;
  }

  let sort: Sort = { createdAt: -1 };
  if (params.sort === "price-asc") sort = { regularPrice: 1 };
  else if (params.sort === "price-desc") sort = { regularPrice: -1 };

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(48, Math.max(1, params.limit ?? 48));
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    productsCol.find(filter).sort(sort).skip(skip).limit(limit).toArray(),
    productsCol.countDocuments(filter),
  ]);

  return {
    products: docs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    ),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    categories: maps.categories,
    brands: maps.brands,
  };
}

export async function getProductBySlug(slug: string) {
  const [productsCol, reviewsCol, maps] = await Promise.all([
    dbCollections.products(),
    dbCollections.reviews(),
    getBrandAndCategoryMaps(),
  ]);

  const productDoc = await productsCol.findOne({
    slug,
    isPublished: true,
    isArchived: false,
  });

  if (!productDoc) {
    return null;
  }

  const [relatedDocs, reviewDocs] = await Promise.all([
    productsCol
      .find({
        _id: { $ne: productDoc._id },
        categoryId: productDoc.categoryId,
        isPublished: true,
        isArchived: false,
      })
      .limit(4)
      .toArray(),
    reviewsCol
      .find({ productId: productDoc._id, status: "APPROVED" })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray(),
  ]);

  return {
    product: serializeProduct(productDoc, maps.brandMap, maps.categoryMap),
    relatedProducts: relatedDocs.map((p) =>
      serializeProduct(p, maps.brandMap, maps.categoryMap)
    ),
    reviews: reviewDocs.map((r: ReviewDocument) => ({
      id: r._id.toString(),
      rating: r.rating,
      title: r.title ?? null,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function getAllPublishedProductSlugs(): Promise<string[]> {
  const productsCol = await dbCollections.products();
  const docs = await productsCol
    .find({ isPublished: true, isArchived: false }, { projection: { slug: 1 } })
    .toArray();
  return docs.map((d) => d.slug);
}
