"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { ProductCard } from "@/components/shared/product-card";
import { useCart } from "@/components/storefront/cart-provider";

interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  regularPrice: number;
  salePrice?: number | null;
  stockQuantity: number;
  imageUrl?: string | null;
}

export default function WishlistPage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [unauth, setUnauth] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/wishlist")
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          setUnauth(true);
          setLoading(false);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { products: WishlistProduct[] };
          setProducts(data.products);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function removeFromWishlist(productId: string) {
    const res = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      toast.success("Removed from wishlist.");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: "Account", href: "/account" }, { label: "Wishlist" }]}
      />
      <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight">
        My Wishlist
      </h1>

      <div className="mt-8">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading wishlist...</p>
        ) : unauth ? (
          <EmptyState
            icon={Heart}
            title="Sign in to view your wishlist"
            description="Save your favorite beauty products to your account wishlist."
            action={<Button render={<Link href="/login" />}>Sign In</Button>}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Tap the heart icon on any product to save it for later."
            action={<Button render={<Link href="/shop" />}>Browse Shop</Button>}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                slug={p.slug}
                name={p.name}
                imageUrl={p.imageUrl ?? undefined}
                regularPrice={p.regularPrice}
                salePrice={p.salePrice}
                stockQuantity={p.stockQuantity}
                actions={
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={p.stockQuantity <= 0}
                      onClick={() => {
                        addItem(p.id, 1, p.salePrice ?? p.regularPrice);
                        toast.success(`Added ${p.name} to cart.`);
                      }}
                    >
                      Add to Cart
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeFromWishlist(p.id)}
                    >
                      Remove
                    </Button>
                  </div>
                }
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
