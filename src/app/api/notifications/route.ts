import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { isAdminPanelRole } from "@/lib/permissions/rbac";

const markReadSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
});

export async function GET() {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const notificationsCol = await dbCollections.notifications();
  const filter = isAdminPanelRole(session.user.role)
    ? {
        $or: [
          { userId: new ObjectId(session.user.id) },
          { targetRole: session.user.role },
          { targetRole: "ADMIN" as const },
        ],
      }
    : { userId: new ObjectId(session.user.id) };

  const docs = await notificationsCol
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({
    notifications: docs.map((n) => ({
      ...n,
      id: n._id.toString(),
    })),
  });
}

export async function PATCH(request: Request) {
  const { errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = markReadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid notification ID" }, { status: 400 });
  }

  const notificationsCol = await dbCollections.notifications();
  await notificationsCol.updateOne(
    { _id: new ObjectId(parsed.data.id) },
    { $set: { isRead: true } }
  );

  return NextResponse.json({ message: "Marked as read" });
}
