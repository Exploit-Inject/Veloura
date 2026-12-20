import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { getPermissionsForRole, PERMISSIONS } from "@/lib/permissions/rbac";
import { logAuditEvent } from "@/lib/services/audit";

const updateTeamMemberSchema = z.object({
  role: z.enum(["ADMIN", "STAFF"]).optional(),
  customRoleTitle: z.string().trim().max(80).nullable().optional(),
  customPermissions: z.array(z.enum(PERMISSIONS)).min(1).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } =
    await requireApiPermission("admin_users:manage");
  if (errorResponse) return errorResponse;

  const { id } = await context.params;
  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
  }

  if (id === session.user.id) {
    return NextResponse.json(
      { error: "You cannot modify your own role or active status here." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateTeamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const usersCol = await dbCollections.users();
  const target = await usersCol.findOne({ _id: new ObjectId(id) });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (target.role === "SUPER_ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only SUPER_ADMIN can modify a SUPER_ADMIN account." },
      { status: 403 }
    );
  }

  if (parsed.data.customPermissions) {
    const actorPermissions = getPermissionsForRole(
      session.user.role,
      session.user.customPermissions
    );
    const disallowed = parsed.data.customPermissions.filter(
      (p) => !actorPermissions.includes(p)
    );
    if (disallowed.length > 0) {
      return NextResponse.json(
        { error: "Cannot assign permissions you do not hold." },
        { status: 403 }
      );
    }
  }

  const updateFields: Record<string, unknown> = { updatedAt: new Date() };
  if (parsed.data.role !== undefined && target.role !== "SUPER_ADMIN") {
    updateFields.role = parsed.data.role;
  }
  if (parsed.data.customRoleTitle !== undefined) {
    updateFields.customRoleTitle = parsed.data.customRoleTitle?.trim() || null;
  }
  if (parsed.data.customPermissions !== undefined) {
    updateFields.customPermissions = parsed.data.customPermissions;
  }
  if (parsed.data.isActive !== undefined) {
    updateFields.isActive = parsed.data.isActive;
  }

  await usersCol.updateOne({ _id: new ObjectId(id) }, { $set: updateFields });

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_TEAM_MEMBER",
    entityType: "users",
    entityId: id,
    metadata: updateFields,
  });

  return NextResponse.json({ message: "Team member updated" });
}
