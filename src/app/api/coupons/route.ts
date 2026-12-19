import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { couponInputSchema } from "@/lib/validations/database";

export async function GET() {
  const { errorResponse } = await requireApiPermission("coupons:manage");
  if (errorResponse) return errorResponse;

  const couponsCol = await dbCollections.coupons();
  const docs = await couponsCol.find({}).sort({ createdAt: -1 }).toArray();
  return NextResponse.json({
    coupons: docs.map((c) => ({ ...c, id: c._id.toString() })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("coupons:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = couponInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const couponsCol = await dbCollections.coupons();
  const existing = await couponsCol.findOne({ code: parsed.data.code });
  if (existing) {
    return NextResponse.json(
      { error: `Coupon '${parsed.data.code}' already exists.` },
      { status: 409 }
    );
  }

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    code: parsed.data.code,
    description: parsed.data.description ?? null,
    discountType: parsed.data.discountType,
    discountValue: parsed.data.discountValue,
    minimumOrderAmount: parsed.data.minimumOrderAmount,
    maximumDiscount: parsed.data.maximumDiscount ?? null,
    startDate: parsed.data.startDate,
    expirationDate: parsed.data.expirationDate,
    usageLimit: parsed.data.usageLimit ?? null,
    perCustomerLimit: parsed.data.perCustomerLimit ?? null,
    usedCount: 0,
    isActive: parsed.data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  await couponsCol.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_COUPON",
    entityType: "coupon",
    entityId: doc._id.toString(),
    metadata: { code: doc.code },
  });

  return NextResponse.json(
    { coupon: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}
