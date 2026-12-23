import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import {
  getDiscountPercentage,
  PriceDisplay,
} from "@/components/shared/price-display";
import { ProductCard } from "@/components/shared/product-card";
import { ProductActions } from "@/components/storefront/product-actions";
import { ProductDeliveryEstimate } from "@/components/storefront/product-delivery-estimate";
import { ProductGallery } from "@/components/storefront/product-gallery";
import { DEFAULT_SHIPPING_CONFIG } from "@/config/shipping";
import { getDatabase } from "@/lib/mongodb";
import { getProductBySlug } from "@/lib/services/storefront";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) {
    return { title: "Product Not Found" };
  }

  return {
    title: data.product.name,
    description: data.product.shortDescription,
    alternates: { canonical: `/products/${data.product.slug}` },
    openGraph: {
      title: data.product.name,
      description: data.product.shortDescription,
      images: data.product.images[0]?.url
        ? [{ url: data.product.images[0].url, alt: data.product.name }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: data.product.name,
      description: data.product.shortDescription,
      images: data.product.images[0]?.url ? [data.product.images[0].url] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [data, shippingDoc] = await Promise.all([
    getProductBySlug(slug),
    getDatabase()
      .then((db) => db.collection("site_settings").findOne({ key: "shipping" }))
      .catch(() => null),
  ]);
  if (!data) {
    notFound();
  }

  const baseDistrict =
    typeof shippingDoc?.baseDistrict === "string" && shippingDoc.baseDistrict.trim()
      ? shippingDoc.baseDistrict.trim()
      : "Dhaka";
  const insideCharge =
    typeof shippingDoc?.insideDhakaCharge === "number"
      ? shippingDoc.insideDhakaCharge
      : DEFAULT_SHIPPING_CONFIG.insideDhakaCharge;
  const outsideCharge =
    typeof shippingDoc?.outsideDhakaCharge === "number"
      ? shippingDoc.outsideDhakaCharge
      : DEFAULT_SHIPPING_CONFIG.outsideDhakaCharge;
  const freeShippingThreshold =
    typeof shippingDoc?.freeShippingThreshold === "number"
      ? shippingDoc.freeShippingThreshold
      : null;
  const showDeliveryChargeOnProduct =
    typeof shippingDoc?.showDeliveryChargeOnProduct === "boolean"
      ? shippingDoc.showDeliveryChargeOnProduct
      : true;

  const { product, relatedProducts, reviews } = data;
  const discountPct = getDiscountPercentage(
    product.regularPrice,
    product.salePrice
  );
  const effectivePrice =
    product.salePrice && product.salePrice < product.regularPrice
      ? product.salePrice
      : product.regularPrice;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.images.map((img) => img.url),
    sku: product.sku,
    brand: product.brandName
      ? { "@type": "Brand", name: product.brandName }
      : undefined,
    aggregateRating:
      reviews.length > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: Number(
              (
                reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
              ).toFixed(1)
            ),
            reviewCount: reviews.length,
          }
        : undefined,
    offers: {
      "@type": "Offer",
      priceCurrency: product.currency,
      price: effectivePrice,
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Breadcrumbs
        items={[
          { label: "Shop", href: "/shop" },
          ...(product.categoryName
            ? [{ label: product.categoryName }]
            : []),
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        {/* Product Gallery */}
        <ProductGallery images={product.images} productName={product.name} />

        {/* Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            {product.brandName && (
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                {product.brandName}
              </p>
            )}
            <h1 className="font-sans text-2xl font-semibold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              {product.shortDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <PriceDisplay
              regularPrice={product.regularPrice}
              salePrice={product.salePrice}
              size="lg"
            />
            {discountPct && (
              <Badge className="bg-[var(--color-veloura-rose)] text-white">
                Save {discountPct}%
              </Badge>
            )}
            <Badge variant={product.stockQuantity > 0 ? "secondary" : "destructive"}>
              {product.stockQuantity > 0
                ? `In Stock (${product.stockQuantity})`
                : "Out of Stock"}
            </Badge>
          </div>

          <ProductActions
            productId={product.id}
            productSlug={product.slug}
            productName={product.name}
            unitPrice={effectivePrice}
            stockQuantity={product.stockQuantity}
            sizeVariants={product.sizeVariants}
          />

          <ProductDeliveryEstimate
            baseDistrict={baseDistrict}
            insideCharge={insideCharge}
            outsideCharge={outsideCharge}
            freeShippingThreshold={freeShippingThreshold}
            showDeliveryChargeOnProduct={showDeliveryChargeOnProduct}
          />

          <Separator />

          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">Product Size(s)</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5 font-medium">
                {product.productSize
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((size) => (
                    <span
                      key={size}
                      className="rounded-md border border-border/70 bg-muted/40 px-2.5 py-0.5 text-xs font-medium"
                    >
                      {size}
                    </span>
                  ))}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Country of Origin</dt>
              <dd className="font-medium">{product.countryOfOrigin}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">SKU</dt>
              <dd className="font-mono text-xs">{product.sku}</dd>
            </div>
            {product.skinTypes.length > 0 && (
              <div>
                <dt className="text-muted-foreground">Skin Types</dt>
                <dd className="font-medium">{product.skinTypes.join(", ")}</dd>
              </div>
            )}
          </dl>

          <Separator />

          <div className="space-y-4 text-sm leading-relaxed">
            <div>
              <h2 className="font-serif text-xl font-medium">Description</h2>
              <p className="mt-1 whitespace-pre-line text-muted-foreground">
                {product.description}
              </p>
            </div>
            {product.benefits.length > 0 && (
              <div>
                <h2 className="font-serif text-xl font-medium">Benefits</h2>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-muted-foreground">
                  {product.benefits.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            )}
            {product.ingredients && (
              <div>
                <h2 className="font-serif text-xl font-medium">Ingredients</h2>
                <p className="mt-1 text-muted-foreground">
                  {product.ingredients}
                </p>
              </div>
            )}
            {product.usageInstructions && (
              <div>
                <h2 className="font-serif text-xl font-medium">
                  Usage Instructions
                </h2>
                <p className="mt-1 whitespace-pre-line text-muted-foreground">
                  {product.usageInstructions}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="font-serif text-2xl font-medium">Customer Reviews</h2>
        {reviews.length > 0 ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[var(--color-veloura-gold)]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  {rev.isVerifiedPurchase && (
                    <Badge variant="secondary">Verified Purchase</Badge>
                  )}
                </div>
                {rev.title && (
                  <p className="mt-2 font-medium text-foreground">{rev.title}</p>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No approved reviews yet for this product.
          </p>
        )}
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="mb-6 font-serif text-2xl font-medium">
            Related Products
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rp) => (
              <ProductCard
                key={rp.id}
                id={rp.id}
                slug={rp.slug}
                name={rp.name}
                brandName={rp.brandName}
                imageUrl={rp.images[0]?.url}
                imageAlt={rp.images[0]?.alt}
                regularPrice={rp.regularPrice}
                salePrice={rp.salePrice}
                stockQuantity={rp.stockQuantity}
                isHot={rp.isFeatured}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
