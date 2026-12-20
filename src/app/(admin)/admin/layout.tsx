import { AdminShell } from "@/components/admin/admin-shell";
import { requireRole } from "@/lib/auth-server";
import { getPermissionsForRole } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole(
    ["SUPER_ADMIN", "ADMIN", "STAFF"],
    "/admin/login"
  );
  const permissions = getPermissionsForRole(
    session.user.role,
    session.user.customPermissions
  );

  return (
    <AdminShell
      userName={session.user.name}
      userRole={session.user.role}
      customRoleTitle={session.user.customRoleTitle}
      permissions={permissions}
    >
      {children}
    </AdminShell>
  );
}
