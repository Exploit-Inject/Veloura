import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { REVIEW_STATUSES } from "@/constants/collections";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";

const moderateSchema = z.object({
  status: z.enum(REVIEW_STATUSES).optional(),
  isReported: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireApiPermission("reviews:moderate");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid review ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = moderateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const reviewsCol = await dbCollections.reviews();
  const now = new Date();
  await reviewsCol.updateOne(
    { _id: new ObjectId(id) },
    {
      $set: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(typeof parsed.data.isReported === "boolean"
          ? { isReported: parsed.data.isReported }
          : {}),
        moderatedBy: new ObjectId(session.user.id),
        moderatedAt: now,
        updatedAt: now,
      },
    }
  );

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "MODERATE_REVIEW",
    entityType: "review",
    entityId: id,
    metadata: parsed.data,
  });

  return NextResponse.json({ message: "Review updated" });
}
