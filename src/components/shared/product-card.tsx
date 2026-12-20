"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatBDT,
  getDiscountPercentage,
} from "@/components/shared/price-display";
import { useCart } from "@/components/storefront/cart-provider";
import { authClient, useSession } from "@/lib/auth-client";

export interface ProductCardProps {
  id?: string;
  slug: string;
  name: string;
  brandName?: string;
  imageUrl?: string;
  imageAlt?: string;
  regularPrice: number;
  salePrice?: number | null;
  stockQuantity: number;
  isHot?: boolean;
  actions?: React.ReactNode;
}

export function ProductCard({
  id,
  slug,
  name,
  brandName,
  imageUrl,
  imageAlt,
  regularPrice,
  salePrice,
  stockQuantity,
  isHot,
  actions,
}: ProductCardProps) {
  const router = useRouter();
  const { addItem } = useCart();
  const { data: session, isPending } = useSession();
  const discountPct = getDiscountPercentage(regularPrice, salePrice);
  const hasDiscount =
    typeof salePrice === "number" && salePrice > 0 && salePrice < regularPrice;
  const effectivePrice = hasDiscount ? salePrice : regularPrice;
  const outOfStock = stockQuantity <= 0;

  async function handleAddToCart() {
    if (!id || outOfStock) return;
    let isLoggedIn = Boolean(session?.user);
    if (!isLoggedIn && isPending) {
      const res = await authClient.getSession().catch(() => null);
      isLoggedIn = Boolean(res?.data?.user);
    }
    if (!isLoggedIn) {
      toast.info("Please sign in to add items to your cart.");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    addItem(id, 1, effectivePrice);
    toast.success(`Added ${name} to cart.`);
  }

  async function handleWishlist(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    if (!id) return;
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: id }),
    });
    if (res.status === 401) {
      toast.info("Please sign in to save items to your wishlist.");
      router.push(`/login?redirect=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }
    const data = (await res.json()) as { message?: string };
    if (res.ok) {
      toast.success(data.message ?? "Wishlist updated.");
    }
  }

  return (
    <Card className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card p-2.5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-secondary/40">
          <Link href={`/products/${slug}`} className="block h-full w-full">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt={imageAlt || name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-muted-foreground">
                Volerio
              </div>
            )}
          </Link>

          {discountPct && (
            <span className="pointer-events-none absolute left-2 top-2 rounded-md bg-[#1B5E4A] px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              -{discountPct}%
            </span>
          )}

          {id && (
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Add to wishlist"
              className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border border-border/80 bg-white/95 text-foreground shadow-xs transition-colors hover:border-[var(--color-veloura-rose)] hover:text-[var(--color-veloura-rose)]"
            >
              <Heart className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-2.5 space-y-1.5 px-0.5">
          <div className="flex items-center justify-between gap-2">
            {brandName ? (
              <span className="inline-block truncate rounded border border-[#1B5E4A]/30 bg-[#1B5E4A]/5 px-2 py-0.5 text-[11px] font-medium text-[#1B5E4A]">
                {brandName}
              </span>
            ) : (
              <span />
            )}
            {isHot && (
              <span className="rounded bg-[#D93848] px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                HOT
              </span>
            )}
          </div>

          <Link href={`/products/${slug}`} className="block">
            <h3 className="line-clamp-2 min-h-[2.5rem] font-sans text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-[#1B5E4A]">
              {name}
            </h3>
          </Link>

          <div className="flex items-baseline justify-between gap-2 pt-0.5 font-sans tabular-nums">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <span className="text-base font-bold text-[#1B5E4A]">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatBDT(regularPrice)}
                </span>
              )}
            </div>
            <span
              className={`shrink-0 text-[11px] font-medium ${
                outOfStock ? "text-destructive" : "text-[#1B5E4A]"
              }`}
            >
              {outOfStock ? "Out of stock" : "In stock"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 px-0.5">
        {actions ? (
          actions
        ) : id ? (
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAddToCart}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#1B5E4A] px-3 text-xs font-medium text-white transition-colors hover:bg-[#144738] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? "Out of stock" : "Add to cart"}
          </button>
        ) : null}
      </div>
    </Card>
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-xl border-border/70 p-2.5">
      <Skeleton className="aspect-square w-full rounded-lg" />
      <div className="mt-2.5 space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    </Card>
  );
}
