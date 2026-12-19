"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { formatBDT } from "@/components/shared/price-display";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  courierName?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/orders?scope=mine")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { orders: CustomerOrder[] };
          setOrders(data.orders);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: "Account", href: "/account" }, { label: "Orders" }]}
      />
      <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight">
        My Orders
      </h1>

      <div className="mt-8 space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading orders...</p>
        ) : unauth ? (
          <EmptyState
            icon={Package}
            title="Sign in to view your orders"
            description="Track your Veloura deliveries and order history."
            action={<Button render={<Link href="/login" />}>Sign In</Button>}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="Once you place an order, you can track its status here."
            action={<Button render={<Link href="/shop" />}>Browse Shop</Button>}
          />
        ) : (
          orders.map((o) => (
            <Card key={o.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="font-mono text-sm">
                  {o.orderNumber}
                </CardTitle>
                <div className="flex gap-2">
                  <Badge variant="outline">{o.orderStatus}</Badge>
                  <Badge variant="secondary">{o.paymentStatus}</Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                <span>Total: {formatBDT(o.totalAmount)}</span>
                {o.trackingNumber && (
                  <span>
                    Courier: {o.courierName ?? "Assigned"} &middot; Tracking:{" "}
                    <strong className="text-foreground">{o.trackingNumber}</strong>
                  </span>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
