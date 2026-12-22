"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImage {
  url: string;
  alt?: string;
}

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

/**
 * Interactive product image gallery with auto-slide, thumbnail/arrow navigation,
 * and Amazon/Flipkart-style cursor-tracking hover zoom.
 */
export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [variantImages, setVariantImages] = useState<ProductImage[] | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  const displayImages =
    variantImages && variantImages.length > 0 ? variantImages : images;
  const hasMultiple = displayImages.length > 1;
  const safeIndex = activeIndex < displayImages.length ? activeIndex : 0;
  const activeImage = displayImages[safeIndex];

  useEffect(() => {
    const handleVariantImage = (e: Event) => {
      const customEvent = e as CustomEvent<string[] | string | null>;
      const detail = customEvent.detail;
      if (Array.isArray(detail) && detail.length > 0) {
        setVariantImages(detail.map((url) => ({ url, alt: productName })));
        setActiveIndex(0);
      } else if (typeof detail === "string" && detail.trim()) {
        setVariantImages([{ url: detail, alt: productName }]);
        setActiveIndex(0);
      } else {
        setVariantImages(null);
        setActiveIndex(0);
      }
    };
    window.addEventListener("veloura:variant-image", handleVariantImage);
    return () => {
      window.removeEventListener("veloura:variant-image", handleVariantImage);
    };
  }, [productName]);

  useEffect(() => {
    if (!hasMultiple || isHovered) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % displayImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [hasMultiple, isHovered, displayImages.length]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    });
  };

  const goPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev - 1 + displayImages.length) % displayImages.length);
  };

  const goNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev + 1) % displayImages.length);
  };

  if (!activeImage?.url) {
    return (
      <div className="aspect-[4/5] overflow-hidden rounded-xl border border-border bg-secondary">
        <div className="flex h-full items-center justify-center text-sm uppercase tracking-widest text-muted-foreground">
          Volerio
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden rounded-xl border border-border bg-secondary"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeImage.url}
          alt={activeImage.alt || productName}
          className="h-full w-full object-cover transition-transform duration-200 ease-out"
          style={{
            transform: isHovered ? "scale(2)" : "scale(1)",
            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
          }}
        />

        {!isHovered && (
          <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-sm">
            <ZoomIn className="h-3.5 w-3.5" />
            <span>Hover to zoom</span>
          </div>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product image"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-background/85 p-2 text-foreground shadow-sm backdrop-blur-sm transition hover:bg-background"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product image"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-background/85 p-2 text-foreground shadow-sm backdrop-blur-sm transition hover:bg-background"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="grid grid-cols-5 gap-3">
          {displayImages.map((img, i) => (
            <button
              key={`${img.url}-${i}`}
              type="button"
              onClick={() => {
                setActiveIndex(i);
              }}
              aria-label={`View image ${i + 1}`}
              className={cn(
                "aspect-square overflow-hidden rounded-lg border bg-secondary transition",
                i === safeIndex
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-border opacity-75 hover:opacity-100"
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt || productName}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
