export function formatBDT(amount: number): string {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function getDiscountPercentage(
  regularPrice: number,
  salePrice?: number | null
): number | null {
  if (!salePrice || salePrice >= regularPrice || regularPrice <= 0) {
    return null;
  }
  return Math.round(((regularPrice - salePrice) / regularPrice) * 100);
}

interface PriceDisplayProps {
  regularPrice: number;
  salePrice?: number | null;
  size?: "sm" | "md" | "lg";
}

export function PriceDisplay({
  regularPrice,
  salePrice,
  size = "md",
}: PriceDisplayProps) {
  const hasDiscount =
    typeof salePrice === "number" && salePrice > 0 && salePrice < regularPrice;
  const effectivePrice = hasDiscount ? salePrice : regularPrice;

  const sizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-2xl",
  }[size];

  return (
    <div className="flex flex-wrap items-baseline gap-2 font-sans tabular-nums">
      <span className={`font-semibold text-foreground ${sizeClasses}`}>
        {formatBDT(effectivePrice)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-muted-foreground line-through">
          {formatBDT(regularPrice)}
        </span>
      )}
    </div>
  );
}
