"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ShopFilters } from "@/components/storefront/shop-filters";
import type {
  StorefrontBrand,
  StorefrontCategory,
} from "@/lib/services/storefront";

interface MobileShopFiltersProps {
  categories: StorefrontCategory[];
  brands: StorefrontBrand[];
}

export function MobileShopFilters({
  categories,
  brands,
}: MobileShopFiltersProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button variant="outline" size="sm" className="gap-1.5" />
          }
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
        </SheetTrigger>
        <SheetContent side="left" className="w-80 overflow-y-auto bg-background p-3">
          <SheetHeader className="pb-2">
            <SheetTitle className="font-serif text-xl">Filter Products</SheetTitle>
          </SheetHeader>
          <ShopFilters categories={categories} brands={brands} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
