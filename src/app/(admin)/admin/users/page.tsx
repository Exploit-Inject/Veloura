import { AdminUsersManager } from "@/components/admin/admin-users-manager";
import { requirePermission } from "@/lib/auth-server";
import { getPermissionsForRole } from "@/lib/permissions/rbac";

export default async function AdminUsersPage() {
  const session = await requirePermission("admin_users:manage", "/admin/login");
  const actorPermissions = getPermissionsForRole(
    session.user.role,
    session.user.customPermissions
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight">
          Team &amp; Role Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Add managers or admins and assign custom role titles and module permissions.
        </p>
      </div>
      <AdminUsersManager
        currentUserId={session.user.id}
        actorPermissions={actorPermissions}
      />
    </div>
  );
}
