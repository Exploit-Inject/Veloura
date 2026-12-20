"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StorefrontBanner } from "@/lib/services/storefront";

interface HeroSliderProps {
  slides: StorefrontBanner[];
}

export function HeroSlider({ slides }: HeroSliderProps) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = slides.length;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1) return;
    // Automatically slide right-to-left every 5–7 seconds randomly
    const delayMs = 5000 + Math.floor(Math.random() * 2001);
    const timer = window.setTimeout(goNext, delayMs);
    return () => window.clearTimeout(timer);
  }, [index, count, goNext]);

  function handleTouchStart(e: React.TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLElement>) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (diff > 40) goNext();
    else if (diff < -40) goPrev();
    touchStartX.current = null;
  }

  if (count === 0) {
    return (
      <section className="relative flex h-[60vh] min-h-[380px] w-full items-center justify-center overflow-hidden bg-secondary text-center sm:h-[75vh] lg:h-[calc(100vh-4rem)] lg:min-h-[500px]">
        <div className="space-y-4 px-4">
          <h1 className="font-serif text-5xl font-medium tracking-tight sm:text-6xl">
            VOLERIO
          </h1>
          <p className="mx-auto max-w-md text-sm text-muted-foreground">
            Upload full-width HERO slides from the Admin Dashboard
            (/admin/banners).
          </p>
          <Button size="lg" render={<Link href="/shop" />}>
            Shop Collection
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Hero showcase"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative h-[62vh] min-h-[400px] w-full overflow-hidden bg-secondary select-none sm:h-[75vh] lg:h-[calc(100vh-4rem)] lg:min-h-[520px]"
    >
      {/* Horizontal sliding track: moves right-to-left as index increases */}
      <div
        className="flex h-full w-full transition-transform duration-700 ease-in-out"
        style={{ transform: `translateX(-${(index % count) * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-full w-full shrink-0">
            {slide.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={slide.imageUrl}
                alt={slide.title}
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-10 mx-auto max-w-7xl px-12 text-white sm:bottom-12 sm:px-14">
              <h2 className="max-w-2xl font-serif text-2xl font-medium leading-tight sm:text-4xl lg:text-6xl">
                {slide.title}
              </h2>
              {slide.subtitle && (
                <p className="mt-2 line-clamp-2 max-w-xl text-xs text-white/90 sm:mt-3 sm:line-clamp-none sm:text-base">
                  {slide.subtitle}
                </p>
              )}
              <div className="mt-4 sm:mt-5">
                <Button
                  size="default"
                  className="bg-white text-black hover:bg-white/90 sm:h-10 sm:px-6"
                  render={<Link href={slide.linkUrl ?? "/shop"} />}
                >
                  Shop Now
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={goPrev}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-xs transition-colors hover:bg-black/65 sm:left-4 sm:p-3"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={goNext}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white backdrop-blur-xs transition-colors hover:bg-black/65 sm:right-4 sm:p-3"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index % count ? "w-8 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
