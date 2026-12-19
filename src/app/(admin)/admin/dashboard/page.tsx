import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminShell } from "@/components/admin/admin-shell";
import { formatBDT } from "@/components/shared/price-display";
import { requireRole } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { getPermissionsForRole } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await requireRole(
    ["SUPER_ADMIN", "ADMIN", "STAFF"],
    "/admin/login"
  );
  const permissions = getPermissionsForRole(session.user.role);

  const [ordersCol, productsCol, usersCol] = await Promise.all([
    dbCollections.orders(),
    dbCollections.products(),
    dbCollections.users(),
  ]);

  const [
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    allActiveProducts,
    recentOrders,
    paidOrdersAgg,
  ] = await Promise.all([
    ordersCol.countDocuments({}),
    ordersCol.countDocuments({ orderStatus: "PENDING" }),
    ordersCol.countDocuments({ orderStatus: "DELIVERED" }),
    ordersCol.countDocuments({ orderStatus: "CANCELLED" }),
    usersCol.countDocuments({ role: "CUSTOMER" }),
    productsCol.countDocuments({ isArchived: false }),
    productsCol
      .find(
        { isArchived: false },
        { projection: { stockQuantity: 1, lowStockThreshold: 1 } }
      )
      .toArray(),
    ordersCol.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
    ordersCol
      .aggregate<{ collectedRevenue: number }>([
        { $match: { paymentStatus: "PAID", orderStatus: { $ne: "CANCELLED" } } },
        { $group: { _id: null, collectedRevenue: { $sum: "$totalAmount" } } },
      ])
      .toArray(),
  ]);

  const collectedRevenue = paidOrdersAgg[0]?.collectedRevenue ?? 0;
  const lowStockCount = allActiveProducts.filter(
    (p) => p.stockQuantity <= p.lowStockThreshold
  ).length;

  const stats = [
    { label: "Collected Revenue", value: formatBDT(collectedRevenue) },
    { label: "Total Orders", value: String(totalOrders) },
    { label: "Pending Orders", value: String(pendingOrders) },
    { label: "Delivered Orders", value: String(completedOrders) },
    { label: "Cancelled Orders", value: String(cancelledOrders) },
    { label: "Customers", value: String(totalCustomers) },
    { label: "Active Products", value: String(totalProducts) },
    { label: "Low-Stock Products", value: String(lowStockCount) },
  ];

  return (
    <AdminShell
      title="Admin Dashboard"
      subtitle={`Signed in as ${session.user.email}`}
      userName={session.user.name}
      userRole={session.user.role}
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <Card key={s.label}>
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-serif text-2xl font-semibold">{s.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <Link
                href="/admin/orders"
                className="text-xs underline underline-offset-4"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent className="divide-y divide-border text-sm">
              {recentOrders.length === 0 ? (
                <p className="text-muted-foreground">No orders placed yet.</p>
              ) : (
                recentOrders.map((o) => (
                  <div
                    key={o._id.toString()}
                    className="flex items-center justify-between py-2.5"
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold">
                        {o.orderNumber}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {o.shippingAddress.fullName}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>{formatBDT(o.totalAmount)}</span>
                      <Badge variant="outline">{o.orderStatus}</Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Active Role Permissions</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {permissions.map((permission) => (
                <Badge key={permission} variant="outline">
                  {permission}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
