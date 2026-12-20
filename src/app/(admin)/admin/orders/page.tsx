import { OrderManager } from "@/components/admin/order-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminOrdersPage() {
  await requirePermission("orders:read", "/admin/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight">
          Order Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage order statuses, courier tracking, invoices, and COD collection.
        </p>
      </div>
      <OrderManager />
    </div>
  );
}
