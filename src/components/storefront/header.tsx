"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Phone,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { useCart } from "@/components/storefront/cart-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function StorefrontHeader() {
  const [logoUrl, setLogoUrl] = useState("/images/logo/logo.png");
  const router = useRouter();
  const { itemCount } = useCart();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hotline, setHotline] = useState("");
  const [supportEmail, setSupportEmail] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{
              whatsappNumber?: string;
              supportEmail?: string;
              logoUrl?: string;
            }>)
          : null
      )
      .then((d) => {
        if (!active || !d) return;
        if (d.whatsappNumber) setHotline(d.whatsappNumber);
        if (d.supportEmail) setSupportEmail(d.supportEmail);
        if (d.logoUrl) setLogoUrl(d.logoUrl);
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card shadow-xs">
      {/* Top Utility Bar */}
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px] sm:px-6 lg:px-8">
          {hotline ? (
            <a
              href={`https://wa.me/${hotline.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium tracking-wide hover:underline"
            >
              WhatsApp: {hotline}
            </a>
          ) : (
            <span className="font-medium tracking-wide">
              Your beauty. Your choice.
            </span>
          )}
          <div className="flex items-center gap-3">
            {supportEmail ? (
              <a
                href={`mailto:${supportEmail}`}
                className="font-medium hover:underline"
              >
                {supportEmail}
              </a>
            ) : (
              <>
                <Link href="/contact" className="hover:underline">
                  Contact us
                </Link>
                <span className="opacity-40">|</span>
                <Link href="/faq" className="hover:underline">
                  Help &amp; FAQs
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:gap-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 sm:gap-4">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="flex w-80 flex-col bg-background p-0">
              <SheetHeader className="border-b border-border px-5 py-4 text-left">
                <SheetTitle className="flex items-center">
                  <Link href="/" className="inline-flex items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt="Volerio"
                      className="h-12 w-auto object-contain"
                    />
                  </Link>
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
                <form
                  onSubmit={(e) => {
                    handleSearch(e);
                    setMobileOpen(false);
                  }}
                  className="relative"
                >
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search products or brands..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-9 bg-card pl-9 text-sm"
                    aria-label="Mobile search products"
                  />
                </form>

                <nav className="flex flex-col gap-1">
                  <Link
                    href="/shop"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    Shop All Products
                  </Link>
                  <Link
                    href="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    Contact Us
                  </Link>
                  <Link
                    href="/faq"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
                  >
                    Help &amp; FAQs
                  </Link>
                </nav>

                <div className="mt-auto space-y-1 border-t border-border pt-4">
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <User className="h-4 w-4" />
                    My Account
                  </Link>
                  <Link
                    href="/account/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Heart className="h-4 w-4" />
                    Wishlist
                  </Link>
                  <Link
                    href="/cart"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Cart {itemCount > 0 ? `(${itemCount})` : ""}
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex shrink-0 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt="Volerio"
              style={{ height: "90px", width: "auto" }}
              className="object-contain"
            />
          </Link>
        </div>

        {/* Wide Search Bar */}
        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-xl flex-1 md:flex"
        >
          <div className="flex w-full items-center overflow-hidden rounded-lg border border-border bg-secondary/45 transition-colors focus-within:border-[var(--color-veloura-gold)] focus-within:bg-background">
            <Search className="ml-3.5 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              type="search"
              placeholder="Search products or brands..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full bg-transparent px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              aria-label="Search products or brands"
            />
            <button
              type="submit"
              className="h-10 shrink-0 border-l border-border bg-secondary/70 px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Search
            </button>
          </div>
        </form>

        {/* Right Utility: Customer Hotline + Account + Wishlist + Cart */}
        <div className="flex items-center gap-2 sm:gap-4">
          {hotline && (
            <a
              href={`https://wa.me/${hotline.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Chat on WhatsApp"
              className="hidden items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-accent xl:flex"
            >
              <Phone className="h-4 w-4 text-[var(--color-veloura-rose)]" />
              <div className="leading-tight">
                <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  WhatsApp Hotline
                </p>
                <p className="text-xs font-semibold text-foreground">
                  {hotline}
                </p>
              </div>
            </a>
          )}

          <Link
            href="/account"
            aria-label="Account"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
          >
            <User className="h-5 w-5" />
          </Link>
          <Link
            href="/account/wishlist"
            aria-label="Wishlist"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
          >
            <Heart className="h-5 w-5" />
          </Link>
          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--color-veloura-rose)] px-1 text-[10px] font-semibold text-white">
              {itemCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
