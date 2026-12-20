import { NextResponse } from "next/server";
import { ObjectId, type Filter } from "mongodb";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/constants/collections";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { hasPermission } from "@/lib/permissions/rbac";
import type { OrderDocument } from "@/types/database";

export async function GET(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const isAdmin = hasPermission(session.user.role, "orders:read");
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope"); // "mine" for customer view

  const filter: Filter<OrderDocument> = {};
  if (!isAdmin || scope === "mine") {
    filter.userId = new ObjectId(session.user.id);
  } else {
    const q = searchParams.get("q")?.trim();
    const orderStatus = searchParams.get("orderStatus");
    const paymentStatus = searchParams.get("paymentStatus");

    if (q) {
      const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { orderNumber: { $regex: escapedQ, $options: "i" } },
        { customerEmail: { $regex: escapedQ, $options: "i" } },
        { customerPhone: { $regex: escapedQ, $options: "i" } },
        { "shippingAddress.fullName": { $regex: escapedQ, $options: "i" } },
      ];
    }
    if (
      orderStatus &&
      (ORDER_STATUSES as readonly string[]).includes(orderStatus)
    ) {
      filter.orderStatus = orderStatus as OrderDocument["orderStatus"];
    }
    if (
      paymentStatus &&
      (PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)
    ) {
      filter.paymentStatus = paymentStatus as OrderDocument["paymentStatus"];
    }
  }

  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

  const ordersCol = await dbCollections.orders();
  const [docs, total] = await Promise.all([
    ordersCol
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    ordersCol.countDocuments(filter),
  ]);

  return NextResponse.json({
    orders: docs.map((o) => ({
      ...o,
      id: o._id.toString(),
      userId: o.userId ? o.userId.toString() : null,
      internalNotes: isAdmin && scope !== "mine" ? o.internalNotes ?? null : null,
    })),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}
