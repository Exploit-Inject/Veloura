"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { formatBDT } from "@/components/shared/price-display";
import { useCart } from "@/components/storefront/cart-provider";

interface ValidatedCartItem {
  productId: string;
  size?: string | null;
  available: boolean;
  inStock: boolean;
  availableStock: number;
  requestedQuantity: number;
  effectiveQuantity: number;
  unitPrice: number;
  lineTotal: number;
  name: string;
  slug: string;
  imageUrl: string | null;
}

export default function CartPage() {
  const { items, updateQuantity, removeItem } = useCart();
  const [validated, setValidated] = useState<ValidatedCartItem[]>([]);
  const [subtotal, setSubtotal] = useState(0);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    })
      .then((res) =>
        res.ok
          ? (res.json() as Promise<{
              items: ValidatedCartItem[];
              subtotal: number;
              warnings: string[];
            }>)
          : null
      )
      .then((data) => {
        if (!active || !data) return;
        setValidated(data.items);
        setSubtotal(data.subtotal);
        setWarnings(data.warnings);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [items]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Shopping Cart" }]} />
      <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight">
        Shopping Cart
      </h1>

      {loading ? (
        <p className="mt-8 text-sm text-muted-foreground">Validating cart...</p>
      ) : items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Explore our imported skincare and cosmetics to add items to your cart."
            action={
              <Button render={<Link href="/shop" />}>Browse Products</Button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {warnings.length > 0 && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                {warnings.map((w, i) => (
                  <p key={i}>{w}</p>
                ))}
              </div>
            )}

            {validated.map((item) => (
              <Card key={item.productId}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-16 overflow-hidden rounded-md bg-secondary">
                      {item.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <Link
                        href={item.slug ? `/products/${item.slug}` : "/shop"}
                        className="font-sans text-base font-semibold hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {item.size ? `Size: ${item.size} · ` : ""}
                        {formatBDT(item.unitPrice)} each
                      </p>
                      {!item.inStock && (
                        <p className="text-xs text-destructive">Out of stock</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center rounded-md border border-border">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.requestedQuantity - 1,
                            item.size ?? undefined
                          )
                        }
                        aria-label="Decrease"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {item.effectiveQuantity}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={item.effectiveQuantity >= item.availableStock}
                        onClick={() =>
                          updateQuantity(
                            item.productId,
                            item.requestedQuantity + 1,
                            item.size ?? undefined
                          )
                        }
                        aria-label="Increase"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <span className="w-24 text-right font-medium">
                      {formatBDT(item.lineTotal)}
                    </span>

                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() =>
                        removeItem(item.productId, item.size ?? undefined)
                      }
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="font-serif text-xl">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatBDT(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-muted-foreground">
                  Calculated at checkout
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <span>Estimated Total</span>
                <span>{formatBDT(subtotal)}</span>
              </div>
              <Button
                size="lg"
                className="w-full"
                disabled={subtotal <= 0}
                render={<Link href="/checkout" />}
              >
                Proceed to Checkout
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}
