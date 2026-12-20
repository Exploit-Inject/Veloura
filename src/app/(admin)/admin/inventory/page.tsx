import { InventoryManager } from "@/components/admin/inventory-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminInventoryPage() {
  await requirePermission("inventory:read", "/admin/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight">
          Inventory &amp; Batch Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Track stock movements, low-stock alerts, import batches, and expiry warnings.
        </p>
      </div>
      <InventoryManager />
    </div>
  );
}
