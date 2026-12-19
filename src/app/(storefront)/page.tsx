import Link from "next/link";
import { ArrowRight, Sparkles, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import {
  getStorefrontHomeData,
  type StorefrontProduct,
} from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

function ProductSection({
  title,
  subtitle,
  href,
  products,
}: {
  title: string;
  subtitle: string;
  href: string;
  products: StorefrontProduct[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-medium tracking-tight text-foreground">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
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
      ) : (
        <EmptyState
          title={`No ${title.toLowerCase()} yet`}
          description="Products published in the Veloura admin dashboard will appear here automatically."
          action={
            <Link
              href="/shop"
              className="inline-flex h-9 items-center justify-center rounded-md border border-border bg-card px-4 text-sm font-medium hover:bg-secondary"
            >
              Browse Shop
            </Link>
          }
        />
      )}
    </section>
  );
}

export default async function HomePage() {
  const data = await getStorefrontHomeData();
  const announcement = data.banners.find((b) => b.placement === "ANNOUNCEMENT");
  const hero = data.banners.find((b) => b.placement === "HERO");
  const promo = data.banners.find((b) => b.placement === "PROMO");

  return (
    <div>
      {/* Promotional Announcement Bar */}
      <div className="bg-primary px-4 py-2 text-center text-xs tracking-wide text-primary-foreground">
        {announcement ? (
          <span>{announcement.title}</span>
        ) : (
          <span>
            USA-Imported Beauty &amp; Cosmetics &middot; Cash on Delivery
            Across Bangladesh
          </span>
        )}
      </div>

      {/* Main Hero Banner */}
      <section className="border-b border-border bg-gradient-to-b from-secondary/70 to-background">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <Badge
              variant="secondary"
              className="border border-border bg-card text-xs uppercase tracking-widest"
            >
              Imported from the USA
            </Badge>
            <h1 className="font-serif text-4xl font-medium leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {hero?.title ?? "Elevated Beauty, Curated for Bangladesh."}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {hero?.subtitle ??
                "Discover skincare, makeup, and daily beauty essentials sourced from the United States and delivered with Cash on Delivery."}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                size="lg"
                render={<Link href={hero?.linkUrl ?? "/shop"} />}
              >
                Shop Collection
              </Button>
              <Button
                size="lg"
                variant="outline"
                render={<Link href="/about" />}
              >
                Our Story
              </Button>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary">
            {hero?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={hero.imageUrl}
                alt={hero.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <Sparkles className="mb-3 h-8 w-8 text-[var(--color-veloura-gold)]" />
                <p className="font-serif text-2xl text-foreground">VELOURA</p>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  Hero banner imagery can be uploaded and scheduled anytime from
                  the Admin Dashboard.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-serif text-3xl font-medium tracking-tight">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Explore curated beauty essentials by category.
            </p>
          </div>
        </div>

        {data.categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {data.categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="group rounded-lg border border-border bg-card p-5 text-center transition-colors hover:border-[var(--color-veloura-gold)] hover:bg-secondary/40"
              >
                <p className="font-serif text-lg font-medium text-foreground">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Categories coming soon"
            description="Categories created by the administrator will appear here."
          />
        )}
      </section>

      {/* Featured Products */}
      <ProductSection
        title="Featured Products"
        subtitle="Handpicked highlights from our current collection."
        href="/shop"
        products={data.featuredProducts}
      />

      {/* Best Sellers */}
      <ProductSection
        title="Best Sellers"
        subtitle="Most-loved beauty staples across Bangladesh."
        href="/shop?sort=bestsellers"
        products={data.bestSellers}
      />

      {/* New Arrivals */}
      <ProductSection
        title="New Arrivals"
        subtitle="Freshly stocked additions imported from the USA."
        href="/shop?sort=newest"
        products={data.newArrivals}
      />

      {/* Promotional Campaign Section */}
      <section className="border-y border-border bg-secondary/50 py-14">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 lg:flex-row lg:px-8 lg:text-left">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-veloura-rose)]">
              Nationwide Delivery
            </p>
            <h2 className="font-serif text-3xl font-medium text-foreground">
              {promo?.title ?? "Pay Conveniently with Cash on Delivery"}
            </h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              {promo?.subtitle ??
                "Order online with confidence across Dhaka and all districts of Bangladesh."}
            </p>
          </div>
          <Button size="lg" render={<Link href={promo?.linkUrl ?? "/shop"} />}>
            <Truck className="mr-2 h-4 w-4" />
            Explore Store
          </Button>
        </div>
      </section>

      {/* Popular Brands */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="font-serif text-3xl font-medium tracking-tight">
          Popular Brands
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Brands managed in the Veloura catalog.
        </p>
        {data.brands.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {data.brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/shop?brand=${encodeURIComponent(brand.slug)}`}
                className="flex items-center justify-center rounded-lg border border-border bg-card px-4 py-6 text-center font-serif text-lg font-medium transition-colors hover:bg-secondary/40"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="Brands directory empty"
              description="Brands added via the admin dashboard will be showcased here."
            />
          </div>
        )}
      </section>
    </div>
  );
}
