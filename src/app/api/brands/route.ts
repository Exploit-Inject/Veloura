import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { brandInputSchema } from "@/lib/validations/database";

export async function GET() {
  const brands = await dbCollections.brands();
  const docs = await brands.find({}).sort({ name: 1 }).toArray();
  return NextResponse.json({
    brands: docs.map((b) => ({
      id: b._id.toString(),
      name: b.name,
      slug: b.slug,
      description: b.description ?? null,
      logo: b.logo ?? null,
      countryOfOrigin: b.countryOfOrigin,
      isFeatured: b.isFeatured,
      isActive: b.isActive,
      createdAt: b.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("brands:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = brandInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const brands = await dbCollections.brands();
  const existing = await brands.findOne({ slug: parsed.data.slug });
  if (existing) {
    return NextResponse.json(
      { error: `Brand slug '${parsed.data.slug}' already exists.` },
      { status: 409 }
    );
  }

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description ?? null,
    logo: parsed.data.logo ?? null,
    countryOfOrigin: parsed.data.countryOfOrigin,
    isFeatured: parsed.data.isFeatured,
    isActive: parsed.data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  await brands.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_BRAND",
    entityType: "brand",
    entityId: doc._id.toString(),
    metadata: { name: doc.name, slug: doc.slug },
  });

  return NextResponse.json(
    { brand: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}
