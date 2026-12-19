import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireRole } from "@/lib/auth-server";
import { getPermissionsForRole } from "@/lib/permissions/rbac";

export default async function AdminDashboardPage() {
  const session = await requireRole(
    ["SUPER_ADMIN", "ADMIN", "STAFF"],
    "/admin/login"
  );
  const permissions = getPermissionsForRole(session.user.role);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Veloura Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Signed in as {session.user.name} ({session.user.email})
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge>{session.user.role}</Badge>
          <SignOutButton redirectTo="/admin/login" />
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Active Role Permissions</CardTitle>
          <CardDescription>
            Server-enforced permissions for your current role. Operational
            modules will be connected in upcoming phases.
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
    </main>
  );
}
