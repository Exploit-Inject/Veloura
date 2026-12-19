"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BrandRow {
  id: string;
  name: string;
  slug: string;
  countryOfOrigin: string;
  isActive: boolean;
}

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<BrandRow[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [country, setCountry] = useState("USA");
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    const res = await fetch("/api/brands");
    if (res.ok) {
      const data = (await res.json()) as { brands: BrandRow[] };
      setBrands(data.brands);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/brands")
      .then((res) => (res.ok ? (res.json() as Promise<{ brands: BrandRow[] }>) : null))
      .then((data) => {
        if (active && data) setBrands(data.brands);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug:
            slug ||
            name
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          countryOfOrigin: country || "USA",
          isActive: true,
          isFeatured: false,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to create brand.");
        return;
      }
      toast.success("Brand created.");
      setName("");
      setSlug("");
      await load();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Brands</h1>
        <a
          href="/admin/products"
          className="text-sm underline underline-offset-4"
        >
          &larr; Back to Products
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Brand</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="brand-name">Name</Label>
              <Input
                id="brand-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="CeraVe"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="brand-slug">Slug</Label>
              <Input
                id="brand-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="cerave"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="brand-country">Origin</Label>
              <Input
                id="brand-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="USA"
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? "Adding..." : "Add Brand"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Brands ({brands.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {brands.length === 0 ? (
            <p className="text-sm text-muted-foreground">No brands yet.</p>
          ) : (
            <div className="divide-y divide-border">
              {brands.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-medium">
                    {b.name}{" "}
                    <span className="text-xs text-muted-foreground">
                      ({b.countryOfOrigin})
                    </span>
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {b.slug}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
