import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireRole } from "@/lib/auth-server";
import { getPermissionsForRole } from "@/lib/permissions/rbac";

export default async function AdminDashboardPage() {
  const session = await requireRole(
    ["SUPER_ADMIN", "ADMIN", "STAFF"],
    "/admin/login"
  );
  const permissions = getPermissionsForRole(session.user.role);

  return (
    <AdminShell
      title="Admin Dashboard"
      subtitle={`Signed in as ${session.user.email}`}
      userName={session.user.name}
      userRole={session.user.role}
    >
      <Card>
        <CardHeader>
          <CardTitle>Active Role Permissions</CardTitle>
          <CardDescription>
            Server-enforced permissions for your current role.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {permissions.map((permission) => (
            <Badge key={permission} variant="outline">
              {permission}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </AdminShell>
  );
}
