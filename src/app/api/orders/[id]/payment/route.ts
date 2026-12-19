import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { PAYMENT_STATUSES } from "@/constants/collections";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { isValidPaymentStatusTransition } from "@/modules/payments/payment-provider";

const paymentUpdateSchema = z.object({
  status: z.enum(PAYMENT_STATUSES),
  transactionReference: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(500).optional(),
});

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

  const parsed = paymentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const [ordersCol, paymentsCol] = await Promise.all([
    dbCollections.orders(),
    dbCollections.payments(),
  ]);

  const orderId = new ObjectId(id);
  const order = await ordersCol.findOne({ _id: orderId });
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (!isValidPaymentStatusTransition(order.paymentStatus, parsed.data.status)) {
    return NextResponse.json(
      {
        error: `Cannot transition payment status from ${order.paymentStatus} to ${parsed.data.status}.`,
      },
      { status: 400 }
    );
  }

  const now = new Date();
  const actorId = new ObjectId(session.user.id);

  await Promise.all([
    ordersCol.updateOne(
      { _id: orderId },
      { $set: { paymentStatus: parsed.data.status, updatedAt: now } }
    ),
    paymentsCol.updateOne(
      { orderId },
      {
        $set: {
          status: parsed.data.status,
          ...(parsed.data.transactionReference
            ? { transactionReference: parsed.data.transactionReference }
            : {}),
          ...(parsed.data.notes ? { notes: parsed.data.notes } : {}),
          ...(parsed.data.status === "PAID"
            ? { collectedBy: actorId, collectedAt: now }
            : {}),
          updatedAt: now,
        },
      }
    ),
  ]);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_PAYMENT_STATUS",
    entityType: "payment",
    entityId: id,
    metadata: {
      orderNumber: order.orderNumber,
      from: order.paymentStatus,
      to: parsed.data.status,
    },
  });

  return NextResponse.json({
    message: "Payment status updated",
    paymentStatus: parsed.data.status,
  });
}
