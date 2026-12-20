"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Phone } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function StorefrontFooter() {
  const [companyName, setCompanyName] = useState("Volerio");
  const [whatsapp, setWhatsapp] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{
              companyName?: string;
              whatsappNumber?: string;
            }>)
          : null
      )
      .then((d) => {
        if (!active || !d) return;
        if (d.companyName?.trim()) setCompanyName(d.companyName.trim());
        if (d.whatsappNumber) setWhatsapp(d.whatsappNumber);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const cleanWa = whatsapp.replace(/[^0-9]/g, "");

  return (
    <footer className="mt-auto border-t border-border bg-secondary/45 text-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Brand & Hotline */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/images/logo/logo.png"
                alt="Volerio"
                width={200}
                height={64}
                className="h-14 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your everyday destination for makeup, skincare and beauty
              essentials.
            </p>
            {whatsapp && (
              <div className="space-y-1.5 pt-1 text-sm">
                <p className="flex items-center gap-2 font-medium text-foreground">
                  <Phone className="h-3.5 w-3.5 text-[var(--color-veloura-rose)]" />
                  <span>{whatsapp}</span>
                </p>
                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Chat on WhatsApp <ArrowRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Column 2: Shop */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Shop</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/shop" className="hover:text-foreground">
                  All products
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?sort=newest"
                  className="hover:text-foreground"
                >
                  New arrivals
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?inStock=true"
                  className="hover:text-foreground"
                >
                  In stock
                </Link>
              </li>
              <li>
                <Link href="/account/wishlist" className="hover:text-foreground">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-foreground">
                  Shopping cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Help & orders */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Help &amp; orders
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/account" className="hover:text-foreground">
                  My account
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-foreground">
                  My orders
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="hover:text-foreground">
                  Shipping policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  Contact us
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-foreground">
                  FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: About & policies */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              About &amp; policies
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About {companyName}
                </Link>
              </li>
              <li>
                <Link href="/return-policy" className="hover:text-foreground">
                  Returns &amp; refunds
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground">
                  Terms &amp; conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: Delivery & care */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Delivery &amp; care
            </h3>
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-veloura-rose)]" />
                <div>
                  <p className="font-medium text-foreground">
                    Dhaka &amp; Nationwide
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed">
                    Cash on Delivery across Inside Dhaka and Outside Dhaka
                    zones.
                  </p>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
              >
                Send an inquiry <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col items-center justify-between gap-3 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {companyName}. All rights
            reserved.
          </p>
          <p>Cash on Delivery &middot; BDT (৳)</p>
        </div>
      </div>
    </footer>
  );
}
