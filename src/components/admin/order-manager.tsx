"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/constants/collections";
import { formatBDT } from "@/components/shared/price-display";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    area: string;
  };
  items: Array<{
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  internalNotes?: string | null;
  createdAt: string;
}

export function OrderManager() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<OrderRow | null>(null);
  const [nextStatus, setNextStatus] = useState("");
  const [courierName, setCourierName] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [internalNotes, setInternalNotes] = useState("");

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "all") params.set("orderStatus", statusFilter);

    fetch(`/api/orders?${params.toString()}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ orders: OrderRow[] }>) : null))
      .then((d) => {
        if (!active) return;
        if (d) setOrders(d.orders);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [q, statusFilter]);

  async function reloadOrders() {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter !== "all") params.set("orderStatus", statusFilter);
    const res = await fetch(`/api/orders?${params.toString()}`);
    if (res.ok) {
      const d = (await res.json()) as { orders: OrderRow[] };
      setOrders(d.orders);
    }
  }

  function openOrder(o: OrderRow) {
    setSelected(o);
    setNextStatus(o.orderStatus);
    setCourierName(o.courierName ?? "");
    setTrackingNumber(o.trackingNumber ?? "");
    setInternalNotes(o.internalNotes ?? "");
  }

  async function handleUpdateOrder() {
    if (!selected) return;
    const res = await fetch(`/api/orders/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderStatus: nextStatus,
        courierName: courierName || null,
        trackingNumber: trackingNumber || null,
        internalNotes: internalNotes || null,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to update order.");
      return;
    }
    toast.success("Order updated.");
    setSelected(null);
    await reloadOrders();
  }

  async function handleMarkPaid(orderId: string) {
    const res = await fetch(`/api/orders/${orderId}/payment`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to mark payment collected.");
      return;
    }
    toast.success("COD payment marked as PAID.");
    await reloadOrders();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search order #, email, phone..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-72 bg-card"
        />
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v ?? "all")}
        >
          <SelectTrigger className="w-48 bg-card">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No orders found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Order Status</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold">
                        {o.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{o.shippingAddress.fullName}</p>
                        <p className="text-xs text-muted-foreground">
                          {o.customerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">{formatBDT(o.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{o.orderStatus}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            o.paymentStatus === "PAID" ? "default" : "secondary"
                          }
                        >
                          {o.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {o.paymentStatus === "PENDING" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleMarkPaid(o.id)}
                            >
                              Collect COD
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openOrder(o)}
                          >
                            Manage
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Order {selected?.orderNumber}</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => window.print()}
                className="gap-1.5"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Invoice
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="rounded-md bg-secondary/40 p-3">
                <p className="font-medium">{selected.shippingAddress.fullName}</p>
                <p className="text-muted-foreground">
                  {selected.shippingAddress.addressLine},{" "}
                  {selected.shippingAddress.area},{" "}
                  {selected.shippingAddress.city}
                </p>
                <p className="text-muted-foreground">
                  {selected.customerPhone} &middot; {selected.customerEmail}
                </p>
              </div>

              <div className="space-y-1 border-y border-border py-3">
                {selected.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>
                      {it.productName} &times; {it.quantity}
                    </span>
                    <span>{formatBDT(it.lineTotal)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 font-semibold">
                  <span>Total ({PAYMENT_STATUSES.includes(selected.paymentStatus as (typeof PAYMENT_STATUSES)[number]) ? selected.paymentStatus : "COD"})</span>
                  <span>{formatBDT(selected.totalAmount)}</span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Order Status</Label>
                  <Select
                    value={nextStatus}
                    onValueChange={(v) => setNextStatus(v ?? "")}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Courier Name</Label>
                  <Input
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    placeholder="Steadfast / Pathao / RedX"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Tracking Number</Label>
                <Input
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Internal Notes</Label>
                <Input
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                />
              </div>

              <Button onClick={handleUpdateOrder} className="w-full">
                Save Order Changes
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
