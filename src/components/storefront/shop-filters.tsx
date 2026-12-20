"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type {
  StorefrontBrand,
  StorefrontCategory,
} from "@/lib/services/storefront";

interface ShopFiltersProps {
  categories: StorefrontCategory[];
  brands: StorefrontBrand[];
}

const SKIN_TYPES = ["Normal", "Dry", "Oily", "Combination", "Sensitive"];
const MIN_PRICE_OPTIONS = ["", "500", "1000", "1500", "2000", "3000"];
const MAX_PRICE_OPTIONS = ["1000", "2000", "3000", "5000", "10000", ""];

function FilterSection({
  title,
  defaultOpen = true,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-border px-4 py-3.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
          {title}
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        )}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

export function ShopFilters({ categories, brands }: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [brandQuery, setBrandQuery] = useState("");

  const currentCategory = searchParams.get("category") ?? "";
  const currentBrand = searchParams.get("brand") ?? "";
  const currentSkinType = searchParams.get("skinType") ?? "";
  const currentMinPrice = searchParams.get("minPrice") ?? "";
  const currentMaxPrice = searchParams.get("maxPrice") ?? "";
  const currentInStock = searchParams.get("inStock") === "true";

  const activeChips: Array<{ label: string; clear: () => void }> = [];
  if (currentCategory) {
    const catName =
      categories.find((c) => c.slug === currentCategory)?.name ??
      currentCategory;
    activeChips.push({
      label: catName,
      clear: () => updateParams({ category: null }),
    });
  }
  if (currentBrand) {
    const brandName =
      brands.find((b) => b.slug === currentBrand)?.name ?? currentBrand;
    activeChips.push({
      label: brandName,
      clear: () => updateParams({ brand: null }),
    });
  }
  if (currentSkinType) {
    activeChips.push({
      label: currentSkinType,
      clear: () => updateParams({ skinType: null }),
    });
  }
  if (currentMinPrice || currentMaxPrice) {
    activeChips.push({
      label: `৳${currentMinPrice || "0"} – ${currentMaxPrice ? `৳${currentMaxPrice}` : "Any"}`,
      clear: () => updateParams({ minPrice: null, maxPrice: null }),
    });
  }
  if (currentInStock) {
    activeChips.push({
      label: "In Stock",
      clear: () => updateParams({ inStock: null }),
    });
  }

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("page");
    for (const [key, val] of Object.entries(updates)) {
      if (!val) {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    }
    const qs = next.toString();
    router.push(qs ? `/shop?${qs}` : "/shop");
  }

  function clearAll() {
    setQ("");
    setBrandQuery("");
    router.push("/shop");
  }

  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(brandQuery.trim().toLowerCase())
  );

  return (
    <aside className="h-fit w-full shrink-0 rounded-lg border border-border bg-card text-sm shadow-xs lg:w-[260px]">
      {/* Header + Active Filter Chips */}
      <div className="border-b border-border px-4 py-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">Filters</h2>
          {(activeChips.length > 0 || searchParams.get("q")) && (
            <button
              type="button"
              onClick={clearAll}
              className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-veloura-rose)] hover:underline"
            >
              Clear All
            </button>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-1 text-[11px] font-medium text-foreground transition-colors hover:bg-accent"
              >
                <span>&times;</span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Categories */}
      <FilterSection title="Categories">
        <ul className="space-y-1">
          <li>
            <button
              type="button"
              onClick={() => updateParams({ category: null })}
              className={`w-full rounded px-2 py-1.5 text-left text-xs transition-colors ${
                !currentCategory
                  ? "bg-secondary font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() =>
                  updateParams({
                    category: currentCategory === cat.slug ? null : cat.slug,
                  })
                }
                className={`w-full rounded px-2 py-1.5 text-left text-xs transition-colors ${
                  currentCategory === cat.slug
                    ? "bg-secondary font-semibold text-foreground"
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price">
        <div className="space-y-3">
          <input
            type="range"
            min={0}
            max={10000}
            step={250}
            value={currentMaxPrice ? Number(currentMaxPrice) : 10000}
            onChange={(e) => {
              const val = Number(e.target.value);
              updateParams({
                maxPrice: val >= 10000 ? null : String(val),
              });
            }}
            aria-label="Maximum price slider"
            className="h-1.5 w-full cursor-pointer accent-[var(--color-veloura-charcoal)]"
          />

          <div className="flex items-center gap-2">
            <select
              aria-label="Minimum price"
              value={currentMinPrice}
              onChange={(e) =>
                updateParams({ minPrice: e.target.value || null })
              }
              className="h-8 w-full rounded border border-input bg-background px-2 text-xs text-foreground"
            >
              <option value="">Min</option>
              {MIN_PRICE_OPTIONS.filter(Boolean).map((p) => (
                <option key={p} value={p}>
                  ৳{Number(p).toLocaleString()}
                </option>
              ))}
            </select>

            <span className="text-xs text-muted-foreground">to</span>

            <select
              aria-label="Maximum price"
              value={currentMaxPrice}
              onChange={(e) =>
                updateParams({ maxPrice: e.target.value || null })
              }
              className="h-8 w-full rounded border border-input bg-background px-2 text-xs text-foreground"
            >
              {MAX_PRICE_OPTIONS.map((p) => (
                <option key={p || "max"} value={p}>
                  {p ? `৳${Number(p).toLocaleString()}` : "৳10000+"}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FilterSection>

      {/* Brand */}
      <FilterSection title="Brand">
        <div className="relative mb-2.5">
          <Search className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={brandQuery}
            onChange={(e) => setBrandQuery(e.target.value)}
            placeholder="Search Brand"
            className="h-7 border-0 border-b border-border rounded-none pl-7 text-xs focus-visible:ring-0"
          />
        </div>
        <div className="max-h-44 space-y-2 overflow-y-auto pr-1">
          {filteredBrands.map((brand) => {
            const checked = currentBrand === brand.slug;
            return (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center gap-2.5 rounded px-1 py-0.5 text-xs text-foreground hover:bg-secondary/50"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    updateParams({ brand: checked ? null : brand.slug })
                  }
                  className="h-3.5 w-3.5 accent-[var(--color-veloura-charcoal)]"
                />
                <span>{brand.name}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Skin Type */}
      <FilterSection title="Skin Type">
        <div className="space-y-2">
          {SKIN_TYPES.map((st) => {
            const checked = currentSkinType === st;
            return (
              <label
                key={st}
                className="flex cursor-pointer items-center gap-2.5 rounded px-1 py-0.5 text-xs text-foreground hover:bg-secondary/50"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    updateParams({ skinType: checked ? null : st })
                  }
                  className="h-3.5 w-3.5 accent-[var(--color-veloura-charcoal)]"
                />
                <span>{st}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Search & Availability */}
      <FilterSection title="Search & Stock" defaultOpen={true}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: q.trim() || null });
          }}
          className="mb-3 flex items-center gap-1.5"
        >
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Keyword..."
            className="h-8 text-xs"
          />
          {q && (
            <button
              type="button"
              onClick={() => {
                setQ("");
                updateParams({ q: null });
              }}
              aria-label="Clear search"
              className="p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-foreground">
          <input
            type="checkbox"
            checked={currentInStock}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "true" : null })
            }
            className="h-3.5 w-3.5 accent-[var(--color-veloura-charcoal)]"
          />
          <span>Exclude Out of Stock</span>
        </label>
      </FilterSection>
    </aside>
  );
}
