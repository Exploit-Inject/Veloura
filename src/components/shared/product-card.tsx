import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getDiscountPercentage,
  PriceDisplay,
} from "@/components/shared/price-display";

export interface ProductCardProps {
  slug: string;
  name: string;
  brandName?: string;
  imageUrl?: string;
  imageAlt?: string;
  regularPrice: number;
  salePrice?: number | null;
  stockQuantity: number;
  isBestSeller?: boolean;
  actions?: React.ReactNode;
}

export function ProductCard({
  slug,
  name,
  brandName,
  imageUrl,
  imageAlt,
  regularPrice,
  salePrice,
  stockQuantity,
  isBestSeller,
  actions,
}: ProductCardProps) {
  const discountPct = getDiscountPercentage(regularPrice, salePrice);
  const outOfStock = stockQuantity <= 0;

  return (
    <Card className="group overflow-hidden border-border/70 bg-card transition-shadow hover:shadow-md">
      <Link
        href={`/products/${slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-secondary"
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={imageAlt || name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-muted-foreground">
            Veloura
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct && (
            <Badge className="bg-[var(--color-veloura-rose)] text-white">
              -{discountPct}%
            </Badge>
          )}
          {isBestSeller && !discountPct && (
            <Badge variant="secondary" className="bg-background/90 backdrop-blur-xs">
              Best Seller
            </Badge>
          )}
          {outOfStock && (
            <Badge variant="destructive">Out of Stock</Badge>
          )}
        </div>
      </Link>
      <CardContent className="space-y-2 p-4">
        {brandName && (
          <p className="text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
            {brandName}
          </p>
        )}
        <Link href={`/products/${slug}`} className="block">
          <h3 className="line-clamp-2 font-serif text-lg font-medium leading-snug text-foreground transition-colors group-hover:text-[var(--color-veloura-rose)]">
            {name}
          </h3>
        </Link>
        <div className="flex items-center justify-between gap-2 pt-1">
          <PriceDisplay
            regularPrice={regularPrice}
            salePrice={salePrice}
            size="md"
          />
        </div>
        {actions && <div className="pt-2">{actions}</div>}
      </CardContent>
    </Card>
  );
}

export function ProductCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/70">
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <CardContent className="space-y-2 p-4">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-5 w-1/3" />
      </CardContent>
    </Card>
  );
}
