"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SupplierRow {
  id: string;
  name: string;
  contactName?: string | null;
  email?: string | null;
  country: string;
}

export default function AdminSuppliersPage() {
  const [suppliers, setSuppliers] = useState<SupplierRow[]>([]);
  const [name, setName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("USA");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/suppliers")
      .then((r) =>
        r.ok ? (r.json() as Promise<{ suppliers: SupplierRow[] }>) : null
      )
      .then((d) => {
        if (active && d) setSuppliers(d.suppliers);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contactName: contactName || null,
          email: email || null,
          country: country || "USA",
          isActive: true,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create supplier.");
        return;
      }
      toast.success("Supplier added.");
      setName("");
      setContactName("");
      setEmail("");
      const refreshed = await fetch("/api/suppliers");
      if (refreshed.ok) {
        setSuppliers(
          ((await refreshed.json()) as { suppliers: SupplierRow[] }).suppliers
        );
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Suppliers</h1>
        <a
          href="/admin/inventory"
          className="text-sm underline underline-offset-4"
        >
          &larr; Back to Inventory
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Supplier</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label>Supplier Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Contact</Label>
              <Input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Country</Label>
              <Input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-4">
              <Button type="submit" disabled={saving}>
                {saving ? "Adding..." : "Add Supplier"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registered Suppliers ({suppliers.length})</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border text-sm">
          {suppliers.length === 0 ? (
            <p className="text-muted-foreground">No suppliers yet.</p>
          ) : (
            suppliers.map((s) => (
              <div key={s.id} className="flex justify-between py-2.5">
                <span className="font-medium">{s.name}</span>
                <span className="text-muted-foreground">
                  {s.country} {s.email ? `· ${s.email}` : ""}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
