import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth-server";
import { isAdminPanelRole } from "@/lib/permissions/rbac";

export default async function AdminRootPage() {
  const session = await getServerSession();
  if (!session || !isAdminPanelRole(session.user.role)) {
    redirect("/admin/login");
  }
  redirect("/admin/dashboard");
}
