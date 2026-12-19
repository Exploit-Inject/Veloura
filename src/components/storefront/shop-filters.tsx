"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  StorefrontBrand,
  StorefrontCategory,
} from "@/lib/services/storefront";

interface ShopFiltersProps {
  categories: StorefrontCategory[];
  brands: StorefrontBrand[];
}

const SKIN_TYPES = ["Normal", "Dry", "Oily", "Combination", "Sensitive"];

export function ShopFilters({ categories, brands }: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const currentCategory = searchParams.get("category") ?? "all";
  const currentBrand = searchParams.get("brand") ?? "all";
  const currentSkinType = searchParams.get("skinType") ?? "all";
  const currentSort = searchParams.get("sort") ?? "newest";
  const currentInStock = searchParams.get("inStock") === "true";

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    for (const [key, val] of Object.entries(updates)) {
      if (!val || val === "all") {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    const qs = next.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    updateParams({
      q: q.trim() || null,
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  }

  function clearAll() {
    setQ("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/shop");
  }

  return (
    <aside className="space-y-6 rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-medium">Filters</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={clearAll}
          className="h-8 gap-1 text-xs"
        >
          <X className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>

      <form onSubmit={handleSearchSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="shop-search">Search</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              id="shop-search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Product or ingredient..."
              className="pl-8"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="min-price">Min (BDT)</Label>
            <Input
              id="min-price"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="0"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="max-price">Max (BDT)</Label>
            <Input
              id="max-price"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="20000"
            />
          </div>
        </div>

        <Button type="submit" variant="secondary" className="w-full" size="sm">
          Apply Search &amp; Price
        </Button>
      </form>

      <div className="space-y-1.5">
        <Label>Sort By</Label>
        <Select
          value={currentSort}
          onValueChange={(v) => updateParams({ sort: v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="bestsellers">Best Sellers</SelectItem>
            <SelectItem value="price-asc">Price: Low to High</SelectItem>
            <SelectItem value="price-desc">Price: High to Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Category</Label>
        <Select
          value={currentCategory}
          onValueChange={(v) => updateParams({ category: v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Brand</Label>
        <Select
          value={currentBrand}
          onValueChange={(v) => updateParams({ brand: v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Brands</SelectItem>
            {brands.map((brand) => (
              <SelectItem key={brand.id} value={brand.slug}>
                {brand.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label>Skin Type</Label>
        <Select
          value={currentSkinType}
          onValueChange={(v) => updateParams({ skinType: v })}
        >
          <SelectTrigger>
            <SelectValue placeholder="All Skin Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Skin Types</SelectItem>
            {SKIN_TYPES.map((st) => (
              <SelectItem key={st} value={st}>
                {st}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={currentInStock}
          onChange={(e) =>
            updateParams({ inStock: e.target.checked ? "true" : null })
          }
          className="h-4 w-4 accent-[var(--color-veloura-charcoal)]"
        />
        In stock only
      </label>
    </aside>
  );
}
