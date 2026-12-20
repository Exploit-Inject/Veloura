import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import type { UserRole } from "@/constants/collections";
import { auth, type Session } from "@/lib/auth";
import { dbCollections } from "@/lib/db/collections";
import {
  hasPermission,
  isAdminPanelRole,
  type Permission,
} from "@/lib/permissions/rbac";

export interface AuthenticatedSession {
  session: Session["session"];
  user: Session["user"] & {
    role: UserRole;
    isActive: boolean;
    phone?: string | null;
    customRoleTitle?: string | null;
    customPermissions?: Permission[] | null;
  };
}

/**
 * Fetches the current Better Auth session on the server.
 * Returns null if unauthenticated or if the account is inactive.
 */
export async function getServerSession(): Promise<AuthenticatedSession | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const user = session.user as AuthenticatedSession["user"];
  let role = (user.role ?? "CUSTOMER") as UserRole;
  let isActive = user.isActive ?? true;
  let customRoleTitle: string | null = null;
  let customPermissions: Permission[] | null = null;

  if (isAdminPanelRole(role)) {
    try {
      const usersCol = await dbCollections.users();
      const dbUser = await usersCol.findOne(
        { _id: new ObjectId(user.id) },
        {
          projection: {
            role: 1,
            isActive: 1,
            customRoleTitle: 1,
            customPermissions: 1,
          },
        }
      );
      if (dbUser) {
        role = (dbUser.role ?? role) as UserRole;
        isActive = dbUser.isActive !== false;
        const rawTitle = (dbUser as { customRoleTitle?: unknown }).customRoleTitle;
        customRoleTitle = typeof rawTitle === "string" ? rawTitle : null;
        const rawPerms = (dbUser as { customPermissions?: unknown }).customPermissions;
        customPermissions = Array.isArray(rawPerms)
          ? (rawPerms as Permission[])
          : null;
      }
    } catch {
      // Fallback to session fields if DB lookup fails
    }
  }

  if (isActive === false) {
    return null;
  }

  return {
    session: session.session,
    user: {
      ...user,
      role,
      isActive,
      customRoleTitle,
      customPermissions,
    },
  };
}

/**
 * Requires an authenticated user for Server Components/Actions.
 * Redirects to `redirectTo` if unauthenticated.
 */
export async function requireAuth(
  redirectTo = "/login"
): Promise<AuthenticatedSession> {
  const session = await getServerSession();
  if (!session) {
    redirect(redirectTo);
  }
  return session;
}

/**
 * Requires the authenticated user to hold one of `allowedRoles`.
 */
export async function requireRole(
  allowedRoles: readonly UserRole[],
  redirectTo = "/admin/login"
): Promise<AuthenticatedSession> {
  const session = await getServerSession();
  if (!session) {
    redirect(redirectTo);
  }
  if (!allowedRoles.includes(session.user.role)) {
    redirect("/");
  }
  return session;
}

/**
 * Requires a specific RBAC permission in Server Components/Actions.
 */
export async function requirePermission(
  permission: Permission,
  redirectTo = "/admin/login"
): Promise<AuthenticatedSession> {
  const session = await getServerSession();
  if (!session) {
    redirect(redirectTo);
  }
  if (!hasPermission(session.user.role, permission, session.user.customPermissions)) {
    redirect("/admin/dashboard");
  }
  return session;
}

/**
 * API Route Helper: returns the authenticated session or a 401 NextResponse.
 */
export async function requireApiAuth(): Promise<
  | { session: AuthenticatedSession; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const session = await getServerSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

/**
 * API Route Helper: enforces a specific RBAC permission or returns 401/403.
 */
export async function requireApiPermission(permission: Permission): Promise<
  | { session: AuthenticatedSession; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const authResult = await requireApiAuth();
  if (authResult.errorResponse) {
    return authResult;
  }

  if (
    !hasPermission(
      authResult.session.user.role,
      permission,
      authResult.session.user.customPermissions
    )
  ) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Insufficient permissions" },
        { status: 403 }
      ),
    };
  }

  return authResult;
}
