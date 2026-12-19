import { AdminShell } from "@/components/admin/admin-shell";
import { InventoryManager } from "@/components/admin/inventory-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminInventoryPage() {
  const session = await requirePermission("inventory:read", "/admin/login");

  return (
    <AdminShell
      title="Inventory & Batch Management"
      subtitle="Track stock movements, low-stock alerts, USA import batches, and expiry warnings."
      userName={session.user.name}
      userRole={session.user.role}
    >
      <InventoryManager />
    </AdminShell>
  );
}
