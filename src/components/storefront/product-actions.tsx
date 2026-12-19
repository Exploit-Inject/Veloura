"use client";

import { useState } from "react";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ProductActionsProps {
  productName: string;
  stockQuantity: number;
}

export function ProductActions({
  productName,
  stockQuantity,
}: ProductActionsProps) {
  const [qty, setQty] = useState(1);
  const outOfStock = stockQuantity <= 0;
  const maxQty = Math.max(1, stockQuantity);

  function handleAddToCart() {
    toast.success(`Added ${qty} × ${productName} to cart.`);
  }

  function handleBuyNow() {
    toast.info("Checkout flow will be enabled in Phase 08.");
  }

  function handleWishlist() {
    toast.success(`${productName} saved to wishlist.`);
  }

  return (
    <div className="space-y-4">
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
