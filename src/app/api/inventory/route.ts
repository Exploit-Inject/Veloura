import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { INVENTORY_MOVEMENT_TYPES } from "@/constants/collections";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { objectIdStringSchema } from "@/lib/validations/database";

const inventoryActionSchema = z.object({
  productId: objectIdStringSchema,
  movementType: z.enum(INVENTORY_MOVEMENT_TYPES),
  quantity: z.number().int().refine((n) => n !== 0, "Quantity cannot be zero"),
  reason: z.string().trim().min(3).max(500),
  supplierId: objectIdStringSchema.nullable().optional(),
  batchNumber: z.string().trim().max(120).nullable().optional(),
  purchaseCost: z.number().min(0).nullable().optional(),
  purchaseDate: z.coerce.date().nullable().optional(),
  expiryDate: z.coerce.date().nullable().optional(),
  importReference: z.string().trim().max(120).nullable().optional(),
});

export async function GET(request: Request) {
  const { errorResponse } = await requireApiPermission("inventory:read");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const expiryDays = Math.max(1, Number(searchParams.get("expiryDays") ?? 90));
  const warningDate = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

  const [productsCol, inventoryCol, movementsCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.inventory(),
    dbCollections.inventoryMovements(),
  ]);

  const [products, batches, movements] = await Promise.all([
    productsCol.find({ isArchived: false }).sort({ stockQuantity: 1 }).toArray(),
    inventoryCol.find({}).sort({ expiryDate: 1, createdAt: -1 }).limit(100).toArray(),
    movementsCol.find({}).sort({ createdAt: -1 }).limit(50).toArray(),
  ]);

  const productNameMap = new Map(
    products.map((p) => [p._id.toString(), p.name])
  );

  const lowStockProducts = products
    .filter((p) => p.stockQuantity <= p.lowStockThreshold)
    .map((p) => ({
      id: p._id.toString(),
      name: p.name,
      sku: p.sku,
      stockQuantity: p.stockQuantity,
      lowStockThreshold: p.lowStockThreshold,
    }));

  const expiringBatches = batches
    .filter((b) => b.expiryDate && b.expiryDate <= warningDate && b.quantityOnHand > 0)
    .map((b) => ({
      id: b._id.toString(),
      productId: b.productId.toString(),
      productName: productNameMap.get(b.productId.toString()) ?? b.sku,
      sku: b.sku,
      batchNumber: b.batchNumber ?? null,
      quantityOnHand: b.quantityOnHand,
      expiryDate: b.expiryDate,
    }));

  return NextResponse.json({
    lowStockProducts,
    expiringBatches,
    batches: batches.map((b) => ({
      ...b,
      id: b._id.toString(),
      productId: b.productId.toString(),
      productName: productNameMap.get(b.productId.toString()) ?? b.sku,
    })),
    movements: movements.map((m) => ({
      ...m,
      id: m._id.toString(),
      productId: m.productId.toString(),
      productName: productNameMap.get(m.productId.toString()) ?? "",
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("inventory:write");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = inventoryActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [productsCol, inventoryCol, movementsCol] = await Promise.all([
    dbCollections.products(),
    dbCollections.inventory(),
    dbCollections.inventoryMovements(),
  ]);

  const productId = new ObjectId(parsed.data.productId);
  const product = await productsCol.findOne({ _id: productId });
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const delta =
    parsed.data.movementType === "PURCHASE" ||
    parsed.data.movementType === "RETURN"
      ? Math.abs(parsed.data.quantity)
      : parsed.data.movementType === "DAMAGE" ||
          parsed.data.movementType === "EXPIRED" ||
          parsed.data.movementType === "SALE"
        ? -Math.abs(parsed.data.quantity)
        : parsed.data.quantity;

  const newStock = product.stockQuantity + delta;
  if (newStock < 0) {
    return NextResponse.json(
      { error: "Invalid stock update: resulting stock cannot be negative." },
      { status: 400 }
    );
  }

  const now = new Date();
  const actorId = new ObjectId(session.user.id);
  let inventoryId: ObjectId | null = null;

  if (parsed.data.movementType === "PURCHASE") {
    inventoryId = new ObjectId();
    await inventoryCol.insertOne({
      _id: inventoryId,
      productId,
      sku: product.sku,
      batchNumber: parsed.data.batchNumber ?? null,
      supplierId: parsed.data.supplierId
        ? new ObjectId(parsed.data.supplierId)
        : null,
      quantityOnHand: Math.abs(delta),
      reservedQuantity: 0,
      purchaseCost: parsed.data.purchaseCost ?? null,
      purchaseDate: parsed.data.purchaseDate ?? now,
      expiryDate: parsed.data.expiryDate ?? null,
      importReference: parsed.data.importReference ?? null,
      createdAt: now,
      updatedAt: now,
    });
  }

  await Promise.all([
    productsCol.updateOne(
      { _id: productId },
      { $set: { stockQuantity: newStock, updatedAt: now } }
    ),
    movementsCol.insertOne({
      _id: new ObjectId(),
      productId,
      inventoryId,
      movementType: parsed.data.movementType,
      quantity: delta,
      previousStock: product.stockQuantity,
      newStock,
      reason: parsed.data.reason,
      performedBy: actorId,
      createdAt: now,
    }),
  ]);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "INVENTORY_MOVEMENT",
    entityType: "inventory",
    entityId: productId.toString(),
    metadata: {
      movementType: parsed.data.movementType,
      delta,
      previousStock: product.stockQuantity,
      newStock,
    },
  });

  return NextResponse.json(
    { message: "Inventory updated", newStock },
    { status: 201 }
  );
}
