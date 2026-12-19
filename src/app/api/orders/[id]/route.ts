import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { ORDER_STATUSES } from "@/constants/collections";
import { requireApiAuth, requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { hasPermission } from "@/lib/permissions/rbac";
import { logAuditEvent } from "@/lib/services/audit";
import {
  isValidOrderTransition,
  shouldRestoreStockOnTransition,
} from "@/modules/orders/order-state";

const orderUpdateSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES).optional(),
  courierName: z.string().trim().max(120).nullable().optional(),
  trackingNumber: z.string().trim().max(120).nullable().optional(),
  internalNotes: z.string().trim().max(1000).nullable().optional(),
  statusNote: z.string().trim().max(300).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const ordersCol = await dbCollections.orders();
  const order = await ordersCol.findOne({ _id: new ObjectId(id) });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isAdmin = hasPermission(session.user.role, "orders:read");
  const isOwner = order.userId?.toString() === session.user.id;
  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({
    order: {
      ...order,
      id: order._id.toString(),
      internalNotes: isAdmin ? order.internalNotes ?? null : null,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireApiPermission("orders:update");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = orderUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const [ordersCol, productsCol, movementsCol, notificationsCol] =
    await Promise.all([
      dbCollections.orders(),
      dbCollections.products(),
      dbCollections.inventoryMovements(),
      dbCollections.notifications(),
    ]);

  const orderId = new ObjectId(id);
  const order = await ordersCol.findOne({ _id: orderId });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const nextStatus = parsed.data.orderStatus ?? order.orderStatus;
  if (!isValidOrderTransition(order.orderStatus, nextStatus)) {
    return NextResponse.json(
      {
        error: `Invalid order transition from ${order.orderStatus} to ${nextStatus}.`,
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const actorId = new ObjectId(session.user.id);
  const updateSet: Record<string, unknown> = { updatedAt: now };

  if (parsed.data.courierName !== undefined) {
    updateSet.courierName = parsed.data.courierName;
  }
  if (parsed.data.trackingNumber !== undefined) {
    updateSet.trackingNumber = parsed.data.trackingNumber;
  }
  if (parsed.data.internalNotes !== undefined) {
    updateSet.internalNotes = parsed.data.internalNotes;
  }
  if (nextStatus !== order.orderStatus) {
    updateSet.orderStatus = nextStatus;
  }

  await ordersCol.updateOne(
    { _id: orderId },
    {
      $set: updateSet,
      ...(nextStatus !== order.orderStatus
        ? {
            $push: {
              statusHistory: {
                status: nextStatus,
                note: parsed.data.statusNote ?? `Status updated to ${nextStatus}`,
                updatedBy: actorId,
                updatedAt: now,
              },
            },
          }
        : {}),
    }
  );

  // Restore inventory on CANCELLED or RETURNED
  if (shouldRestoreStockOnTransition(order.orderStatus, nextStatus)) {
    for (const item of order.items) {
      const prev = await productsCol.findOneAndUpdate(
        { _id: item.productId },
        { $inc: { stockQuantity: item.quantity }, $set: { updatedAt: now } },
        { returnDocument: "before" }
      );
      if (prev) {
        await movementsCol.insertOne({
          _id: new ObjectId(),
          productId: item.productId,
          orderId,
          movementType: "RETURN",
          quantity: item.quantity,
          previousStock: prev.stockQuantity,
          newStock: prev.stockQuantity + item.quantity,
          reason: `Order ${order.orderNumber} ${nextStatus}`,
          performedBy: actorId,
          createdAt: now,
        });
      }
    }
  }

  if (nextStatus !== order.orderStatus && order.userId) {
    await notificationsCol.insertOne({
      _id: new ObjectId(),
      userId: order.userId,
      type:
        nextStatus === "CANCELLED"
          ? "ORDER_CANCELLED"
          : "ORDER_STATUS_CHANGED",
      title: `Order ${order.orderNumber} ${nextStatus}`,
      message: `Your order status is now ${nextStatus}.`,
      referenceId: order.orderNumber,
      isRead: false,
      createdAt: now,
    });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_ORDER",
    entityType: "order",
    entityId: id,
    metadata: {
      orderNumber: order.orderNumber,
      fromStatus: order.orderStatus,
      toStatus: nextStatus,
    },
  });

  return NextResponse.json({ message: "Order updated", orderStatus: nextStatus });
}
