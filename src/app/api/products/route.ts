import { NextResponse } from "next/server";
import { ObjectId, type Filter, type Sort } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { productInputSchema } from "@/lib/validations/database";
import type { ProductDocument } from "@/types/database";

export async function GET(request: Request) {
  const { errorResponse } = await requireApiPermission("products:read");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const categoryId = searchParams.get("categoryId")?.trim();
  const brandId = searchParams.get("brandId")?.trim();
  const status = searchParams.get("status"); // published | draft | archived
  const sortParam = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

  const filter: Filter<ProductDocument> = {};
  if (status === "published") {
    filter.isPublished = true;
    filter.isArchived = false;
  } else if (status === "draft") {
    filter.isPublished = false;
    filter.isArchived = false;
  } else if (status === "archived") {
    filter.isArchived = true;
  } else {
    filter.isArchived = false;
  }

  if (categoryId && ObjectId.isValid(categoryId)) {
    filter.categoryId = new ObjectId(categoryId);
  }
  if (brandId && ObjectId.isValid(brandId)) {
    filter.brandId = new ObjectId(brandId);
  }
  if (q) {
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escapedQ, $options: "i" } },
      { sku: { $regex: escapedQ, $options: "i" } },
      { slug: { $regex: escapedQ, $options: "i" } },
    ];
  }

  let sort: Sort = { createdAt: -1 };
  if (sortParam === "price-asc") sort = { regularPrice: 1 };
  else if (sortParam === "price-desc") sort = { regularPrice: -1 };
  else if (sortParam === "stock-asc") sort = { stockQuantity: 1 };

  const [productsCol, brandsCol, categoriesCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.brands(),
    dbCollections.categories(),
  ]);

  const [docs, total, brandDocs, categoryDocs] = await Promise.all([
    productsCol
      .find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    productsCol.countDocuments(filter),
    brandsCol.find({}).toArray(),
    categoriesCol.find({}).toArray(),
  ]);

  const brandMap = new Map(brandDocs.map((b) => [b._id.toString(), b.name]));
  const categoryMap = new Map(
    categoryDocs.map((c) => [c._id.toString(), c.name])
  );

  return NextResponse.json({
    products: docs.map((p) => ({
      ...p,
      id: p._id.toString(),
      brandId: p.brandId.toString(),
      brandName: brandMap.get(p.brandId.toString()) ?? "",
      categoryId: p.categoryId.toString(),
      categoryName: categoryMap.get(p.categoryId.toString()) ?? "",
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [productsCol, brandsCol, categoriesCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.brands(),
    dbCollections.categories(),
  ]);

  const [dupSlug, dupSku, brandExists, catExists] = await Promise.all([
    productsCol.findOne({ slug: parsed.data.slug }),
    productsCol.findOne({ sku: parsed.data.sku }),
    brandsCol.findOne({ _id: new ObjectId(parsed.data.brandId) }),
    categoriesCol.findOne({ _id: new ObjectId(parsed.data.categoryId) }),
  ]);

  if (dupSlug) {
    return NextResponse.json(
      { error: `Product slug '${parsed.data.slug}' already exists.` },
      { status: 409 }
    );
  }
  if (dupSku) {
    return NextResponse.json(
      { error: `Product SKU '${parsed.data.sku}' already exists.` },
      { status: 409 }
    );
  }
  if (!brandExists) {
    return NextResponse.json({ error: "Selected brand not found." }, { status: 400 });
  }
  if (!catExists) {
    return NextResponse.json({ error: "Selected category not found." }, { status: 400 });
  }

  const now = new Date();
  const doc: ProductDocument = {
    _id: new ObjectId(),
    name: parsed.data.name,
    slug: parsed.data.slug,
    brandId: new ObjectId(parsed.data.brandId),
    categoryId: new ObjectId(parsed.data.categoryId),
    description: parsed.data.description,
    shortDescription: parsed.data.shortDescription,
    regularPrice: parsed.data.regularPrice,
    salePrice: parsed.data.salePrice ?? null,
    currency: "BDT",
    images: parsed.data.images.map((img, i) => ({ ...img, order: img.order ?? i })),
    sku: parsed.data.sku,
    stockQuantity: parsed.data.stockQuantity,
    lowStockThreshold: parsed.data.lowStockThreshold,
    ingredients: parsed.data.ingredients,
    benefits: parsed.data.benefits,
    usageInstructions: parsed.data.usageInstructions,
    skinTypes: parsed.data.skinTypes,
    productSize: parsed.data.productSize,
    sizeVariants: parsed.data.sizeVariants ?? [],
    countryOfOrigin: parsed.data.countryOfOrigin,
    batchInformation: parsed.data.batchInformation ?? null,
    expiryDate: parsed.data.expiryDate ?? null,
    isFeatured: parsed.data.isFeatured,
    isFlashSale: parsed.data.isFlashSale,
    isPublished: parsed.data.isPublished,
    isArchived: false,
    createdAt: now,
    updatedAt: now,
  };

  await productsCol.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_PRODUCT",
    entityType: "product",
    entityId: doc._id.toString(),
    metadata: { name: doc.name, sku: doc.sku, slug: doc.slug },
  });

  return NextResponse.json(
    { product: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}
