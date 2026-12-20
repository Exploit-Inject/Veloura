import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { addressInputSchema } from "@/lib/validations/database";

export async function GET() {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const addressesCol = await dbCollections.addresses();
  const docs = await addressesCol
    .find({ userId: new ObjectId(session.user.id) })
    .sort({ isDefault: -1, createdAt: -1 })
    .toArray();

  return NextResponse.json({
    addresses: docs.map((a) => ({
      ...a,
      id: a._id.toString(),
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = addressInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const addressesCol = await dbCollections.addresses();
  const userId = new ObjectId(session.user.id);
  const now = new Date();

  if (parsed.data.isDefault) {
    await addressesCol.updateMany({ userId }, { $set: { isDefault: false } });
  }

  const doc = {
    _id: new ObjectId(),
    userId,
    label: parsed.data.label,
    fullName: parsed.data.fullName,
    phone: parsed.data.phone,
    addressLine: parsed.data.addressLine,
    city: parsed.data.city,
    area: parsed.data.area,
    postalCode: parsed.data.postalCode ?? null,
    isDefault: parsed.data.isDefault,
    createdAt: now,
    updatedAt: now,
  };

  await addressesCol.insertOne(doc);
  return NextResponse.json(
    { address: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}

export async function DELETE(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid address ID" }, { status: 400 });
  }

  const addressesCol = await dbCollections.addresses();
  await addressesCol.deleteOne({
    _id: new ObjectId(id),
    userId: new ObjectId(session.user.id),
  });

  return NextResponse.json({ message: "Address deleted" });
}

export async function PATCH(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let body: { id?: string };
  try {
    body = (await request.json()) as { id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id || !ObjectId.isValid(body.id)) {
    return NextResponse.json({ error: "Invalid address ID" }, { status: 400 });
  }

  const addressesCol = await dbCollections.addresses();
  const userId = new ObjectId(session.user.id);
  const addressId = new ObjectId(body.id);

  await addressesCol.updateMany({ userId }, { $set: { isDefault: false } });
  await addressesCol.updateOne(
    { _id: addressId, userId },
    { $set: { isDefault: true, updatedAt: new Date() } }
  );

  return NextResponse.json({ message: "Default address updated" });
}
