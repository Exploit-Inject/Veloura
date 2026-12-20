import Link from "next/link";
import { ArrowRight, Flame, Sparkles, Zap } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import { AnimatedSection } from "@/components/storefront/animated-section";
import { HeroSlider } from "@/components/storefront/hero-slider";
import { getServerSession } from "@/lib/auth-server";
import {
  getStorefrontHomeData,
  type StorefrontProduct,
} from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

function ProductSection({
  eyebrow,
  title,
  subtitle,
  href,
  products,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  href: string;
  products: StorefrontProduct[];
}) {
  return (
    <AnimatedSection className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-veloura-rose)]">
            {eyebrow}
          </p>
          <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium uppercase tracking-wider text-foreground shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-veloura-gold)] hover:shadow-sm"
        >
          View all{" "}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
            {products.map((product) => (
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
          <div className="mt-7 flex justify-center">
            <Link
              href={href}
              className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground shadow-xs transition-all hover:-translate-y-0.5 hover:border-[var(--color-veloura-gold)] hover:bg-secondary/60"
            >
              Show All {title}
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </>
      ) : (
        <EmptyState
          title={`No ${title.toLowerCase()} yet`}
          description="Products published in the Volerio admin dashboard will appear here automatically."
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
    </AnimatedSection>
  );
}

export default async function HomePage() {
  const session = await getServerSession();
  const data = await getStorefrontHomeData(session?.user?.id);
  const heroSlides = data.banners.filter((b) => b.placement === "HERO");

  return (
    <div className="overflow-x-hidden">
      {/* 1. Full-Viewport Auto-Sliding Hero Section */}
      <HeroSlider slides={heroSlides} />

      {/* 2. Animated 3D Shop Now CTA Banner */}
      <AnimatedSection className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="veloura-animated-bg relative overflow-hidden rounded-3xl px-6 py-10 text-white shadow-[0_24px_60px_-18px_rgba(28,25,23,0.45)] sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[var(--color-veloura-rose)]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-14 left-12 h-48 w-48 rounded-full bg-[var(--color-veloura-gold)]/20 blur-3xl" />

          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[var(--color-veloura-gold)]" />
                Explore Full Collection
              </span>
              <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                Find Your Next Beauty Essential
              </h2>
              <p className="max-w-xl text-sm text-white/80">
                Browse by category, brand, skin type, or BDT price range —
                delivered nationwide with Cash on Delivery.
              </p>
            </div>

            <Link
              href="/shop"
              className="group relative inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-white to-[#EDE4D8] px-8 py-4 text-sm font-semibold uppercase tracking-wider text-[#1C1917] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.45),inset_0_2px_4px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.12)] transition-all duration-300 hover:-translate-y-1 hover:scale-105 active:translate-y-0"
            >
              <span>Shop Now</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </AnimatedSection>

      {/* 3. Flash Sale */}
      <ProductSection
        eyebrow="Limited Time Offers"
        title="Flash Sale"
        subtitle="Special discounted prices on selected beauty favorites."
        href="/shop?filter=flash-sale"
        products={data.flashSale}
      />

      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="h-px flex-1 bg-border" />
        <Zap className="h-4 w-4 text-[var(--color-veloura-rose)]" />
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* 4. New Arrivals */}
      <ProductSection
        eyebrow="Just Landed"
        title="New Arrivals"
        subtitle="Freshly stocked international beauty additions."
        href="/shop?sort=newest"
        products={data.newArrivals}
      />

      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <div className="h-px flex-1 bg-border" />
        <Flame className="h-4 w-4 text-[var(--color-veloura-gold)]" />
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* 5. Hot Sale */}
      <ProductSection
        eyebrow="Trending Now"
        title="Hot Sale"
        subtitle="Customer-favorite picks curated for your routine."
        href="/shop?filter=hot-sale"
        products={data.hotSale}
      />

      {/* 6. For You (ONLY when user is logged in) */}
      {session && data.forYou.length > 0 && (
        <>
          <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
            <div className="h-px flex-1 bg-border" />
            <Sparkles className="h-4 w-4 text-[var(--color-veloura-rose)]" />
            <div className="h-px flex-1 bg-border" />
          </div>
          <ProductSection
            eyebrow={`Picked for ${session.user.name}`}
            title="For You"
            subtitle="Similar products, discounted picks, and alternatives tailored to your searches and orders."
            href="/shop"
            products={data.forYou}
          />
        </>
      )}
    </div>
  );
}
