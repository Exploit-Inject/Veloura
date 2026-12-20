"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { INVENTORY_MOVEMENT_TYPES } from "@/constants/collections";

interface InventoryPayload {
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
  expiringBatches: Array<{
    id: string;
    productName: string;
    sku: string;
    batchNumber: string | null;
    quantityOnHand: number;
    expiryDate: string;
  }>;
  movements: Array<{
    id: string;
    productName: string;
    movementType: string;
    quantity: number;
    previousStock: number;
    newStock: number;
    reason: string;
    createdAt: string;
  }>;
}

interface ProductOpt {
  id: string;
  name: string;
  stockQuantity?: number;
}

export function InventoryManager() {
  const [data, setData] = useState<InventoryPayload | null>(null);
  const [products, setProducts] = useState<ProductOpt[]>([]);
  const [productId, setProductId] = useState("");
  const [movementType, setMovementType] = useState<string>("PURCHASE");
  const [quantity, setQuantity] = useState("10");
  const [reason, setReason] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/inventory").then((r) =>
        r.ok ? (r.json() as Promise<InventoryPayload>) : null
      ),
      fetch("/api/products?limit=50").then((r) =>
        r.ok ? (r.json() as Promise<{ products: ProductOpt[] }>) : null
      ),
    ])
      .then(([inv, prod]) => {
        if (!active) return;
        if (inv) setData(inv);
        if (prod) {
          setProducts(prod.products);
          if (prod.products[0]) setProductId(prod.products[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          movementType,
          quantity: Number(quantity),
          reason,
          batchNumber: batchNumber || null,
          expiryDate: expiryDate || null,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(json.error ?? "Failed to record inventory movement.");
        return;
      }
      toast.success("Inventory updated.");
      setReason("");
      setBatchNumber("");
      const refreshed = await fetch("/api/inventory");
      if (refreshed.ok) {
        setData((await refreshed.json()) as InventoryPayload);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low-Stock Alerts ({data?.lowStockProducts.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data?.lowStockProducts.length ? (
              data.lowStockProducts.map((p) => (
                <div key={p.id} className="flex justify-between">
                  <span>{p.name}</span>
                  <Badge variant="destructive">{p.stockQuantity} left</Badge>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No low-stock alerts.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-rose-600" />
              Expiry Warnings (90 days) ({data?.expiringBatches.length ?? 0})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {data?.expiringBatches.length ? (
              data.expiringBatches.map((b) => (
                <div key={b.id} className="flex justify-between">
                  <span>
                    {b.productName} ({b.batchNumber ?? "No batch"})
                  </span>
                  <Badge variant="secondary">
                    {new Date(b.expiryDate).toLocaleDateString()}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground">No expiring batches.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Record Stock Movement / Import Batch</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Product</Label>
              <Select
                value={productId}
                onValueChange={(v) => setProductId(v ?? "")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select product">
                    {(() => {
                      const selected = products.find((p) => p.id === productId);
                      return selected
                        ? `${selected.name}${typeof selected.stockQuantity === "number" ? ` (${selected.stockQuantity} in stock)` : ""}`
                        : "Select product";
                    })()}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                      {typeof p.stockQuantity === "number"
                        ? ` (${p.stockQuantity})`
                        : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Movement Type</Label>
              <Select
                value={movementType}
                onValueChange={(v) => setMovementType(v ?? "PURCHASE")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INVENTORY_MOVEMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Quantity</Label>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Batch Number (optional)</Label>
              <Input
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Expiry Date (optional)</Label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Reason / Import Reference</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="US Import Shipment #..."
                required
                minLength={3}
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={submitting || !productId}>
                {submitting ? "Updating..." : "Record Movement"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Inventory Movements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Delta</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data?.movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 font-medium">{m.productName}</td>
                    <td className="px-4 py-2.5">
                      <Badge variant="outline">{m.movementType}</Badge>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs">
                      {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                    </td>
                    <td className="px-4 py-2.5">
                      {m.previousStock} &rarr; {m.newStock}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {m.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
