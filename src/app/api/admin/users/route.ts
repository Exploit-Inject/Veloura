import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import {
  getPermissionsForRole,
  PERMISSIONS,
  type Permission,
} from "@/lib/permissions/rbac";
import { logAuditEvent } from "@/lib/services/audit";

const createTeamMemberSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  role: z.enum(["ADMIN", "STAFF"]),
  customRoleTitle: z.string().trim().min(2).max(80).optional().or(z.literal("")),
  customPermissions: z
    .array(z.enum(PERMISSIONS))
    .min(1, "Select at least one work permission"),
});

export async function GET() {
  const { errorResponse } = await requireApiPermission("admin_users:manage");
  if (errorResponse) return errorResponse;

  const usersCol = await dbCollections.users();
  const docs = await usersCol
    .find({ role: { $in: ["SUPER_ADMIN", "ADMIN", "STAFF"] } })
    .sort({ createdAt: -1 })
    .toArray();

  return NextResponse.json({
    users: docs.map((u) => {
      const rawTitle = (u as { customRoleTitle?: unknown }).customRoleTitle;
      const rawPerms = (u as { customPermissions?: unknown }).customPermissions;
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        customRoleTitle: typeof rawTitle === "string" ? rawTitle : null,
        customPermissions: Array.isArray(rawPerms)
          ? (rawPerms as Permission[])
          : null,
        isActive: u.isActive !== false,
        createdAt: u.createdAt,
      };
    }),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } =
    await requireApiPermission("admin_users:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createTeamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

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

  const usersCol = await dbCollections.users();
  const existing = await usersCol.findOne({ email: parsed.data.email });
  if (existing) {
    return NextResponse.json(
      { error: "An account with this email already exists." },
      { status: 409 }
    );
  }

  const created = await auth.api.signUpEmail({
    body: {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    },
  });

  if (!created?.user?.id) {
    return NextResponse.json(
      { error: "Failed to create user account." },
      { status: 500 }
    );
  }

  const now = new Date();
  const roleTitle = parsed.data.customRoleTitle?.trim() || null;

  await usersCol.updateOne(
    { _id: new ObjectId(created.user.id) },
    {
      $set: {
        role: parsed.data.role,
        customRoleTitle: roleTitle,
        customPermissions: parsed.data.customPermissions,
        isActive: true,
        updatedAt: now,
      },
    }
  );

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_TEAM_MEMBER",
    entityType: "users",
    entityId: created.user.id,
    metadata: {
      role: parsed.data.role,
      customRoleTitle: roleTitle,
      permissionsCount: parsed.data.customPermissions.length,
    },
  });

  return NextResponse.json(
    {
      user: {
        id: created.user.id,
        name: parsed.data.name,
        email: parsed.data.email,
        role: parsed.data.role,
        customRoleTitle: roleTitle,
        customPermissions: parsed.data.customPermissions,
        isActive: true,
      },
    },
    { status: 201 }
  );
}
