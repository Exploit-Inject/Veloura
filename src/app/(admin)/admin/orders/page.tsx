import { AdminShell } from "@/components/admin/admin-shell";
import { OrderManager } from "@/components/admin/order-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminOrdersPage() {
  const session = await requirePermission("orders:read", "/admin/login");

  return (
    <AdminShell
      title="Order Management"
      subtitle="Manage order statuses, courier tracking, invoices, and COD collection."
      userName={session.user.name}
      userRole={session.user.role}
    >
      <OrderManager />
    </AdminShell>
  );
}
