"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getDiscountPercentage,
  PriceDisplay,
} from "@/components/shared/price-display";
import { useCart } from "@/components/storefront/cart-provider";
import { authClient, useSession } from "@/lib/auth-client";

interface SizeVariant {
  size: string;
  regularPrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  imageUrls?: string[];
}

interface ProductActionsProps {
  productId: string;
  productSlug?: string;
  productName: string;
  productSize?: string;
  regularPrice: number;
  salePrice?: number | null;
  unitPrice: number;
  stockQuantity: number;
  sizeVariants?: SizeVariant[];
}

export function ProductActions({
  productId,
  productSlug,
  productName,
  productSize,
  regularPrice,
  salePrice,
  unitPrice,
  stockQuantity,
  sizeVariants = [],
}: ProductActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { addItem } = useCart();
  const { data: session, isPending } = useSession();
  const [qty, setQty] = useState(1);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const outOfStock = stockQuantity <= 0;
  const maxQty = Math.max(1, stockQuantity);

  const allSizeOptions: SizeVariant[] = (() => {
    const baseSize = productSize?.trim();
    if (sizeVariants.length === 0) {
      return baseSize
        ? [{ size: baseSize, regularPrice: unitPrice, salePrice: null }]
        : [];
    }
    if (
      baseSize &&
      !sizeVariants.some(
        (v) => v.size.trim().toLowerCase() === baseSize.toLowerCase()
      )
    ) {
      return [
        { size: baseSize, regularPrice: unitPrice, salePrice: null },
        ...sizeVariants,
      ];
    }
    return sizeVariants;
  })();

  const activeVariant = allSizeOptions[selectedSizeIndex];
  const activeUnitPrice = activeVariant
    ? activeVariant.salePrice ?? activeVariant.regularPrice
    : unitPrice;
  const displayName = activeVariant
    ? `${productName} (${activeVariant.size})`
    : productName;

  const productPath = productSlug ? `/products/${productSlug}` : pathname || "/";

  async function ensureSignedIn(message: string): Promise<boolean> {
    if (session?.user) return true;
    if (isPending) {
      const res = await authClient.getSession().catch(() => null);
      if (res?.data?.user) return true;
    }
    toast.info(message);
    router.push(`/login?redirect=${encodeURIComponent(productPath)}`);
    return false;
  }

  async function handleAddToCart() {
    if (!(await ensureSignedIn("Please sign in to add items to your cart."))) {
      return;
    }
    addItem(productId, qty, activeUnitPrice, activeVariant?.size);
    toast.success(`Added ${qty} × ${displayName} to cart.`);
  }

  async function handleBuyNow() {
    if (!(await ensureSignedIn("Please sign in to continue with your purchase."))) {
      return;
    }
    addItem(productId, qty, activeUnitPrice, activeVariant?.size);
    router.push("/checkout");
  }

  async function handleWishlist() {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.status === 401) {
      toast.info("Please sign in to save items to your wishlist.");
      router.push(`/login?redirect=${encodeURIComponent(productPath)}`);
      return;
    }
    const data = (await res.json()) as { saved?: boolean; message?: string };
    if (res.ok) {
      toast.success(data.message ?? "Wishlist updated.");
    } else {
      toast.error("Unable to update wishlist.");
    }
  }

  const activeRegularPrice = activeVariant
    ? activeVariant.regularPrice
    : regularPrice;
  const activeSalePrice = activeVariant
    ? activeVariant.salePrice ?? null
    : salePrice ?? null;
  const discountPct = getDiscountPercentage(activeRegularPrice, activeSalePrice);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <PriceDisplay
          regularPrice={activeRegularPrice}
          salePrice={activeSalePrice}
          size="lg"
        />
        {discountPct && (
          <Badge className="bg-[var(--color-veloura-rose)] text-white">
            Save {discountPct}%
          </Badge>
        )}
        <Badge variant={stockQuantity > 0 ? "secondary" : "destructive"}>
          {stockQuantity > 0
            ? `In Stock (${stockQuantity})`
            : "Out of Stock"}
        </Badge>
      </div>

      {allSizeOptions.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">Select Size</span>
            {activeVariant && (
              <span className="font-semibold text-primary">
                ৳{activeUnitPrice.toLocaleString("en-BD")}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {allSizeOptions.map((variant, idx) => {
              const price = variant.salePrice ?? variant.regularPrice;
              const isSelected = idx === selectedSizeIndex;
              return (
                <button
                  key={`${variant.size}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedSizeIndex(idx);
                    if (typeof window !== "undefined") {
                      const urls = variant.imageUrls?.length
                        ? variant.imageUrls
                        : variant.imageUrl
                        ? [variant.imageUrl]
                        : null;
                      window.dispatchEvent(
                        new CustomEvent("veloura:variant-image", {
                          detail: urls,
                        })
                      );
                    }
                  }}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:border-primary/50"
                  }`}
                >
                  {variant.size} · ৳{price.toLocaleString("en-BD")}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-foreground">Quantity</span>
        <div className="inline-flex items-center rounded-md border border-border bg-card">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={outOfStock || qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </Button>
          <span className="w-10 text-center text-sm font-medium">{qty}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={outOfStock || qty >= maxQty}
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            aria-label="Increase quantity"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          size="lg"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="flex-1 gap-2"
        >
          <ShoppingBag className="h-4 w-4" />
          {outOfStock ? "Out of Stock" : "Add to Cart"}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="secondary"
          disabled={outOfStock}
          onClick={handleBuyNow}
          className="flex-1"
        >
          Buy Now
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          onClick={handleWishlist}
          aria-label="Add to wishlist"
        >
          <Heart className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
