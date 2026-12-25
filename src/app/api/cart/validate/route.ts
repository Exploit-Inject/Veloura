import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { dbCollections } from "@/lib/db/collections";

const cartValidateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[a-fA-F0-9]{24}$/),
        quantity: z.number().int().min(1).max(99),
        expectedPrice: z.number().positive().optional(),
        size: z.string().trim().max(60).optional(),
      })
    )
    .max(50),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = cartValidateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart payload" }, { status: 400 });
  }

  if (parsed.data.items.length === 0) {
    return NextResponse.json({
      items: [],
      subtotal: 0,
      hasIssues: false,
      warnings: [],
    });
  }

  const ids = parsed.data.items.map((i) => new ObjectId(i.productId));
  const productsCol = await dbCollections.products();
  const docs = await productsCol
    .find({ _id: { $in: ids }, isPublished: true, isArchived: false })
    .toArray();

  const productMap = new Map(docs.map((d) => [d._id.toString(), d]));
  const warnings: string[] = [];
  let subtotal = 0;

  const validatedItems = parsed.data.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      warnings.push("One or more items are no longer available.");
      return {
        productId: item.productId,
        size: item.size ?? null,
        available: false,
        inStock: false,
        availableStock: 0,
        requestedQuantity: item.quantity,
        effectiveQuantity: 0,
        unitPrice: 0,
        lineTotal: 0,
        name: "Unavailable Product",
        slug: "",
        imageUrl: null,
        priceChanged: false,
      };
    }

    const matchedVariant = item.size
      ? product.sizeVariants?.find(
          (v) => v.size.trim().toLowerCase() === item.size?.trim().toLowerCase()
        )
      : undefined;

    const baseUnitPrice =
      product.salePrice && product.salePrice < product.regularPrice
        ? product.salePrice
        : product.regularPrice;

    const unitPrice = matchedVariant
      ? matchedVariant.salePrice &&
        matchedVariant.salePrice < matchedVariant.regularPrice
        ? matchedVariant.salePrice
        : matchedVariant.regularPrice
      : baseUnitPrice;

    const effectiveQuantity = Math.min(item.quantity, product.stockQuantity);
    const inStock = product.stockQuantity > 0;
    const priceChanged =
      typeof item.expectedPrice === "number" &&
      item.expectedPrice !== unitPrice;

    if (!inStock) {
      warnings.push(`${product.name} is currently out of stock.`);
    } else if (effectiveQuantity < item.quantity) {
      warnings.push(
        `Only ${product.stockQuantity} unit(s) of ${product.name} available.`
      );
    }
    if (priceChanged) {
      warnings.push(`Price updated for ${product.name}.`);
    }

    const lineTotal = unitPrice * effectiveQuantity;
    subtotal += lineTotal;

    return {
      productId: product._id.toString(),
      size: item.size ?? null,
      available: true,
      inStock,
      availableStock: product.stockQuantity,
      requestedQuantity: item.quantity,
      effectiveQuantity,
      unitPrice,
      lineTotal,
      name: product.name,
      slug: product.slug,
      imageUrl: product.images[0]?.url ?? null,
      priceChanged,
    };
  });

  return NextResponse.json({
    items: validatedItems,
    subtotal,
    hasIssues: warnings.length > 0,
    warnings,
  });
}
