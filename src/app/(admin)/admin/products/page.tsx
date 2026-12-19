import { AdminShell } from "@/components/admin/admin-shell";
import { ProductManager } from "@/components/admin/product-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminProductsPage() {
  const session = await requirePermission("products:read", "/admin/login");

  return (
    <AdminShell
      title="Product Management"
      subtitle="Create, edit, publish, and import/export products."
      userName={session.user.name}
      userRole={session.user.role}
    >
      <ProductManager />
    </AdminShell>
  );
}
