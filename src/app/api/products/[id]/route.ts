import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { productInputSchema } from "@/lib/validations/database";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { session, errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const productsCol = await dbCollections.products();
  const productId = new ObjectId(id);
  const existing = await productsCol.findOne({ _id: productId });
  if (!existing) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Allow quick status toggles (isPublished / isFeatured / isFlashSale / isArchived)
  const record = body as Record<string, unknown>;
  if (
    Object.keys(record).every((k) =>
      ["isPublished", "isFeatured", "isFlashSale", "isArchived"].includes(k)
    )
  ) {
    const updateFields: Record<string, boolean | Date> = { updatedAt: new Date() };
    if (typeof record.isPublished === "boolean")
      updateFields.isPublished = record.isPublished;
    if (typeof record.isFeatured === "boolean")
      updateFields.isFeatured = record.isFeatured;
    if (typeof record.isFlashSale === "boolean")
      updateFields.isFlashSale = record.isFlashSale;
    if (typeof record.isArchived === "boolean")
      updateFields.isArchived = record.isArchived;

    await productsCol.updateOne({ _id: productId }, { $set: updateFields });
    await logAuditEvent({
      actorId: session.user.id,
      actorRole: session.user.role,
      action: "UPDATE_PRODUCT_FLAGS",
      entityType: "product",
      entityId: id,
      metadata: updateFields,
    });
    return NextResponse.json({ message: "Product updated" });
  }

  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [dupSlug, dupSku] = await Promise.all([
    productsCol.findOne({ slug: parsed.data.slug, _id: { $ne: productId } }),
    productsCol.findOne({ sku: parsed.data.sku, _id: { $ne: productId } }),
  ]);

  if (dupSlug) {
    return NextResponse.json(
      { error: `Slug '${parsed.data.slug}' is already in use.` },
      { status: 409 }
    );
  }
  if (dupSku) {
    return NextResponse.json(
      { error: `SKU '${parsed.data.sku}' is already in use.` },
      { status: 409 }
    );
  }

  await productsCol.updateOne(
    { _id: productId },
    {
      $set: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        brandId: new ObjectId(parsed.data.brandId),
        categoryId: new ObjectId(parsed.data.categoryId),
        description: parsed.data.description,
        shortDescription: parsed.data.shortDescription,
        regularPrice: parsed.data.regularPrice,
        salePrice: parsed.data.salePrice ?? null,
        images: parsed.data.images.map((img, i) => ({
          ...img,
          order: img.order ?? i,
        })),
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
        updatedAt: new Date(),
      },
    }
  );

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_PRODUCT",
    entityType: "product",
    entityId: id,
    metadata: { name: parsed.data.name, sku: parsed.data.sku },
  });

  return NextResponse.json({ message: "Product updated" });
}

export async function DELETE(request: Request, context: RouteContext) {
  const { session, errorResponse } = await requireApiPermission("products:delete");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const permanent = searchParams.get("permanent") === "true";

  const productsCol = await dbCollections.products();
  const productId = new ObjectId(id);

  if (permanent) {
    const res = await productsCol.deleteOne({ _id: productId });
    if (res.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
  } else {
    const res = await productsCol.updateOne(
      { _id: productId },
      { $set: { isArchived: true, isPublished: false, updatedAt: new Date() } }
    );
    if (res.matchedCount === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: permanent ? "DELETE_PRODUCT" : "ARCHIVE_PRODUCT",
    entityType: "product",
    entityId: id,
  });

  return NextResponse.json({
    message: permanent ? "Product deleted" : "Product archived",
  });
}
