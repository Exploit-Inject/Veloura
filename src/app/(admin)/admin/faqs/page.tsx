import { FaqManager } from "@/components/admin/faq-manager";
import { requirePermission } from "@/lib/auth-server";

export default async function AdminFaqsPage() {
  await requirePermission("settings:manage");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-medium tracking-tight">
          FAQ Management
        </h1>
        <p className="text-sm text-muted-foreground">
          Add, edit, and organize customer Frequently Asked Questions
        </p>
      </div>
      <FaqManager />
    </div>
  );
}
