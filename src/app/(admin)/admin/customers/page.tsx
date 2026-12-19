"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatBDT } from "@/components/shared/price-display";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  isActive: boolean;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    let active = true;
    const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : "";
    fetch(`/api/customers${qs}`)
      .then((r) =>
        r.ok ? (r.json() as Promise<{ customers: CustomerRow[] }>) : null
      )
      .then((d) => {
        if (active && d) setCustomers(d.customers);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [q]);

  async function toggleActive(c: CustomerRow) {
    const res = await fetch("/api/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, isActive: !c.isActive }),
    });
    if (res.ok) {
      toast.success("Customer status updated.");
      setCustomers((prev) =>
        prev.map((x) => (x.id === c.id ? { ...x, isActive: !c.isActive } : x))
      );
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-medium">Customers</h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Input
        placeholder="Search customer name, email, phone..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="max-w-sm bg-card"
      />

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.email}</p>
                    </td>
                    <td className="px-4 py-3">{c.orderCount}</td>
                    <td className="px-4 py-3">{formatBDT(c.totalSpent)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={c.isActive ? "default" : "secondary"}>
                        {c.isActive ? "Active" : "Disabled"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toggleActive(c)}
                      >
                        {c.isActive ? "Disable" : "Enable"}
                      </Button>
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
