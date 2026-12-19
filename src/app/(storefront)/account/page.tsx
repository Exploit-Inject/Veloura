import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ProfileForm } from "@/components/auth/profile-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireAuth } from "@/lib/auth-server";

export default async function AccountPage() {
  const session = await requireAuth("/login");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">My Account</h1>
          <p className="text-sm text-muted-foreground">
            Manage your Veloura profile and account settings.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary">{session.user.role}</Badge>
          <SignOutButton redirectTo="/login" />
        </div>
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            Update your name and contact phone number.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            initialName={session.user.name}
            initialPhone={session.user.phone ?? ""}
            email={session.user.email}
          />
        </CardContent>
      </Card>
    </main>
  );
}
