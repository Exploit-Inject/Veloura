import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import { ShopFilters } from "@/components/storefront/shop-filters";
import { getShopProducts } from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Browse USA-imported skincare, makeup, and beauty products at Veloura.",
};

interface ShopPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getStr(val: string | string[] | undefined): string | undefined {
  return typeof val === "string" ? val : undefined;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams;
  const minRaw = getStr(sp.minPrice);
  const maxRaw = getStr(sp.maxPrice);
  const pageRaw = getStr(sp.page);

  const result = await getShopProducts({
    q: getStr(sp.q),
    category: getStr(sp.category),
    brand: getStr(sp.brand),
    skinType: getStr(sp.skinType),
    inStock: getStr(sp.inStock) === "true",
    sort: getStr(sp.sort),
    minPrice: minRaw ? Number(minRaw) : undefined,
    maxPrice: maxRaw ? Number(maxRaw) : undefined,
    page: pageRaw ? Number(pageRaw) : 1,
    limit: 12,
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Shop" }]} />

      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            Shop Beauty &amp; Cosmetics
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.total} {result.total === 1 ? "product" : "products"} found
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <Suspense fallback={<div className="h-96 rounded-lg border bg-card" />}>
          <ShopFilters
            categories={result.categories}
            brands={result.brands}
          />
        </Suspense>

        <div>
          {result.products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {result.products.map((product) => (
                  <ProductCard
                    key={product.id}
                    slug={product.slug}
                    name={product.name}
                    brandName={product.brandName}
                    imageUrl={product.images[0]?.url}
                    imageAlt={product.images[0]?.alt}
                    regularPrice={product.regularPrice}
                    salePrice={product.salePrice}
                    stockQuantity={product.stockQuantity}
                    isBestSeller={product.isBestSeller}
                  />
                ))}
              </div>

              {result.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                  {result.page > 1 && (
                    <Link
                      href={`/shop?page=${result.page - 1}`}
                      className="rounded-md border border-border bg-card px-4 py-2 text-sm hover:bg-secondary"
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
                      className="rounded-md border border-border bg-card px-4 py-2 text-sm hover:bg-secondary"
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
              description="Try clearing your filters or check back once products are published in the catalog."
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
    </main>
  );
}
