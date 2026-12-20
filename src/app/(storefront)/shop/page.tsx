import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { MobileShopFilters } from "@/components/storefront/mobile-shop-filters";
import { getServerSession } from "@/lib/auth-server";
import { getShopProducts, recordUserSearch } from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse internationally imported skincare, makeup, and beauty products at Volerio.",
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getStr(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : undefined;
}

const SORT_TABS = [
  { key: "newest", label: "Newest First" },
  { key: "price-asc", label: "Price -- Low to High" },
  { key: "price-desc", label: "Price -- High to Low" },
];

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;
  const minRaw = getStr(sp.minPrice);
  const maxRaw = getStr(sp.maxPrice);
  const pageRaw = getStr(sp.page);
  const activeSort = getStr(sp.sort) ?? "newest";
  const activeQuery = getStr(sp.q);

  if (activeQuery?.trim()) {
    const session = await getServerSession();
    if (session?.user?.id) {
      await recordUserSearch(session.user.id, activeQuery);
    }
  }

  const result = await getShopProducts({
    q: activeQuery,
    category: getStr(sp.category),
    brand: getStr(sp.brand),
    skinType: getStr(sp.skinType),
    inStock: getStr(sp.inStock) === "true",
    sort: activeSort,
    filter: getStr(sp.filter),
    minPrice: minRaw ? Number(minRaw) : undefined,
    maxPrice: maxRaw ? Number(maxRaw) : undefined,
    page: pageRaw ? Number(pageRaw) : 1,
    limit: 48,
  });

  function buildSortHref(sortKey: string): string {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) {
      if (typeof v === "string" && k !== "sort" && k !== "page") {
        params.set(k, v);
      }
    }
    params.set("sort", sortKey);
    return `/shop?${params.toString()}`;
  }

  const startItem = result.total === 0 ? 0 : (result.page - 1) * 12 + 1;
  const endItem = Math.min(result.total, result.page * 12);

  return (
    <main className="mx-auto max-w-[1920px] px-3 py-4 sm:px-6 lg:px-[120px]">
      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="hidden lg:block lg:w-[260px] lg:shrink-0">
          <Suspense
            fallback={
              <div className="h-96 w-full shrink-0 rounded-lg border bg-card lg:w-[260px]" />
            }
          >
            <ShopFilters
              categories={result.categories}
              brands={result.brands}
            />
          </Suspense>
        </div>

        <div className="w-full min-w-0 flex-1 rounded-lg border border-border bg-card shadow-xs">
          {/* Top Bar: Breadcrumbs, Result Count, Mobile Filter Button, Sort Tabs */}
          <div className="border-b border-border px-4 pt-4 sm:px-5">
            <div className="flex items-center justify-between gap-2">
              <Breadcrumbs items={[{ label: "Shop" }]} />
              <Suspense fallback={null}>
                <MobileShopFilters
                  categories={result.categories}
                  brands={result.brands}
                />
              </Suspense>
            </div>
            <p className="mt-2 text-xs font-medium text-foreground sm:text-sm">
              Showing {startItem} &ndash; {endItem} of {result.total} results
              {activeQuery ? ` for "${activeQuery}"` : ""}
            </p>

            <div className="mt-3 flex items-center gap-4 overflow-x-auto whitespace-nowrap text-xs sm:gap-6 sm:text-sm">
              <span className="shrink-0 pb-2.5 font-semibold text-foreground">
                Sort By
              </span>
              {SORT_TABS.map((tab) => {
                const isActive = activeSort === tab.key;
                return (
                  <Link
                    key={tab.key}
                    href={buildSortHref(tab.key)}
                    className={`shrink-0 border-b-2 pb-2.5 transition-colors ${isActive
                        ? "border-foreground font-semibold text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {tab.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 4-Column Product Grid */}
          <div className="p-4 sm:p-5">
            {result.products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                  {result.products.map((product) => (
                    <ProductCard
                      key={product.id}
                      id={product.id}
                      slug={product.slug}
                      name={product.name}
                      brandName={product.brandName}
                      imageUrl={product.images[0]?.url}
                      imageAlt={product.images[0]?.alt}
                      regularPrice={product.regularPrice}
                      salePrice={product.salePrice}
                      stockQuantity={product.stockQuantity}
                      isHot={product.isFeatured}
                    />
                  ))}
                </div>

                {result.totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-3 border-t border-border pt-5">
                    {result.page > 1 && (
                      <Link
                        href={`/shop?page=${result.page - 1}`}
                        className="rounded-md border border-border bg-background px-4 py-1.5 text-sm font-medium hover:bg-secondary"
                      >
                        Previous
                      </Link>
                    )}
                    <span className="text-sm text-muted-foreground">
                      Page {result.page} of {result.totalPages}
                    </span>
                    {result.page < result.totalPages && (
                      <Link
                        href={`/shop?page=${result.page + 1}`}
                        className="rounded-md border border-border bg-background px-4 py-1.5 text-sm font-medium hover:bg-secondary"
                      >
                        Next
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                title="No matching products"
                description="Try clearing your filters or search query."
                action={
                  <Link
                    href="/shop"
                    className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium hover:bg-secondary"
                  >
                    Reset Filters
                  </Link>
                }
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
