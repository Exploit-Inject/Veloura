import { ProductManager } from "@/components/admin/product-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminProductsPage() {
  await requirePermission("products:read", "/admin/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight">
          Product Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Create, edit, publish, and import/export products.
        </p>
      </div>
      <ProductManager />
    </div>
  );
}
