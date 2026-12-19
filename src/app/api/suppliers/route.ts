import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { supplierInputSchema } from "@/lib/validations/database";

export async function GET() {
  const { errorResponse } = await requireApiPermission("inventory:read");
  if (errorResponse) return errorResponse;

  const suppliersCol = await dbCollections.suppliers();
  const docs = await suppliersCol.find({}).sort({ name: 1 }).toArray();
  return NextResponse.json({
    suppliers: docs.map((s) => ({
      ...s,
      id: s._id.toString(),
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

  const parsed = supplierInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const suppliersCol = await dbCollections.suppliers();
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    name: parsed.data.name,
    contactName: parsed.data.contactName ?? null,
    email: parsed.data.email ?? null,
    phone: parsed.data.phone ?? null,
    country: parsed.data.country,
    address: parsed.data.address ?? null,
    notes: parsed.data.notes ?? null,
    isActive: parsed.data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  await suppliersCol.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_SUPPLIER",
    entityType: "supplier",
    entityId: doc._id.toString(),
    metadata: { name: doc.name },
  });

  return NextResponse.json(
    { supplier: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}
