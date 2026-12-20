import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth-server";
import { getDatabase } from "@/lib/mongodb";
import { logAuditEvent } from "@/lib/services/audit";

const updateFaqSchema = z.object({
  question: z.string().trim().min(5).max(300).optional(),
  answer: z.string().trim().min(5).max(2000).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid FAQ ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateFaqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const result = await db.collection("faqs").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...parsed.data, updatedAt: new Date() } },
    { returnDocument: "after" }
  );

  if (!result) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_FAQ",
    entityType: "faqs",
    entityId: id,
  });

  return NextResponse.json({
    faq: {
      id: result._id.toString(),
      question: result.question as string,
      answer: result.answer as string,
      category: (result.category as string | undefined) ?? "General",
      sortOrder: (result.sortOrder as number | undefined) ?? 0,
      isPublished: result.isPublished !== false,
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid FAQ ID" }, { status: 400 });
  }

  const db = await getDatabase();
  const result = await db.collection("faqs").deleteOne({ _id: new ObjectId(id) });

  if (result.deletedCount === 0) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "DELETE_FAQ",
    entityType: "faqs",
    entityId: id,
  });

  return NextResponse.json({ message: "FAQ deleted" });
}
