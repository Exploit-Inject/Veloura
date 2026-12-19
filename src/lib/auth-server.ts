import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { UserRole } from "@/constants/collections";
import { auth, type Session } from "@/lib/auth";
import { hasPermission, type Permission } from "@/lib/permissions/rbac";

export interface AuthenticatedSession {
  session: Session["session"];
  user: Session["user"] & {
    role: UserRole;
    isActive: boolean;
    phone?: string | null;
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
  if (user.isActive === false) {
    return null;
  }

  return {
    session: session.session,
    user: {
      ...user,
      role: (user.role ?? "CUSTOMER") as UserRole,
      isActive: user.isActive ?? true,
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
  if (!hasPermission(session.user.role, permission)) {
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

  if (!hasPermission(authResult.session.user.role, permission)) {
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
