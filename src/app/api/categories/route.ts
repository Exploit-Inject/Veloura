import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";
import { categoryInputSchema } from "@/lib/validations/database";

export async function GET() {
  const categories = await dbCollections.categories();
  const docs = await categories.find({}).sort({ sortOrder: 1, name: 1 }).toArray();
  return NextResponse.json({
    categories: docs.map((c) => ({
      id: c._id.toString(),
      name: c.name,
      slug: c.slug,
      description: c.description ?? null,
      parentId: c.parentId ? c.parentId.toString() : null,
      image: c.image ?? null,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      createdAt: c.createdAt,
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("categories:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = categoryInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const categories = await dbCollections.categories();
  const existing = await categories.findOne({ slug: parsed.data.slug });
  if (existing) {
    return NextResponse.json(
      { error: `Category slug '${parsed.data.slug}' already exists.` },
      { status: 409 }
    );
  }

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description ?? null,
    parentId: parsed.data.parentId ? new ObjectId(parsed.data.parentId) : null,
    image: parsed.data.image ?? null,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  await categories.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_CATEGORY",
    entityType: "category",
    entityId: doc._id.toString(),
    metadata: { name: doc.name, slug: doc.slug },
  });

  return NextResponse.json(
    { category: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}
