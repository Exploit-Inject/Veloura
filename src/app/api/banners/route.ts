import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";

const bannerSchema = z.object({
  title: z.string().trim().min(2).max(200),
  subtitle: z.string().trim().max(400).nullable().optional(),
  imageUrl: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || v.startsWith("/") || /^https?:\/\//i.test(v),
      "Invalid image URL"
    ),
  linkUrl: z.string().trim().max(300).nullable().optional(),
  placement: z.enum(["HERO", "PROMO", "ANNOUNCEMENT"]),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const { errorResponse } = await requireApiPermission("content:manage");
  if (errorResponse) return errorResponse;

  const bannersCol = await dbCollections.banners();
  const docs = await bannersCol.find({}).sort({ sortOrder: 1 }).toArray();
  return NextResponse.json({
    banners: docs.map((b) => ({ ...b, id: b._id.toString() })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("content:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const bannersCol = await dbCollections.banners();
  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    title: parsed.data.title,
    subtitle: parsed.data.subtitle ?? null,
    imageUrl: parsed.data.imageUrl,
    linkUrl: parsed.data.linkUrl ?? null,
    placement: parsed.data.placement,
    sortOrder: parsed.data.sortOrder,
    isActive: parsed.data.isActive,
    createdAt: now,
    updatedAt: now,
  };

  await bannersCol.insertOne(doc);
  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_BANNER",
    entityType: "banner",
    entityId: doc._id.toString(),
  });

  return NextResponse.json(
    { banner: { ...doc, id: doc._id.toString() } },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireApiPermission("content:manage");
  if (errorResponse) return errorResponse;

  let body: { id?: string; isActive?: boolean };
  try {
    body = (await request.json()) as { id?: string; isActive?: boolean };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.id || !ObjectId.isValid(body.id) || typeof body.isActive !== "boolean") {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const bannersCol = await dbCollections.banners();
  await bannersCol.updateOne(
    { _id: new ObjectId(body.id) },
    { $set: { isActive: body.isActive, updatedAt: new Date() } }
  );

  return NextResponse.json({ message: "Banner updated" });
}

export async function DELETE(request: Request) {
  const { errorResponse } = await requireApiPermission("content:manage");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid banner ID" }, { status: 400 });
  }

  const bannersCol = await dbCollections.banners();
  await bannersCol.deleteOne({ _id: new ObjectId(id) });
  return NextResponse.json({ message: "Banner deleted" });
}
