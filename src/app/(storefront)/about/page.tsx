import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover Volerio — curated international beauty and skincare delivered across Bangladesh with Cash on Delivery.",
};

export default function AboutPage() {
  return (
    <div className="bg-background text-foreground">
      {/* 1. Top Breadcrumb & Editorial Hero Split */}
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: "About Volerio" }]} />

        <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Our Story
            </p>
            <h1 className="font-sans text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
              Curated beauty.{" "}
              <span className="block text-[#B86B77]">Within reach.</span>
            </h1>
            <p className="text-base font-medium text-foreground/90">
              You should feel good about what you buy—and what you pay for it.
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Volerio brings together globally sourced skincare, lip care, and
              daily beauty essentials with transparent pricing in BDT and a
              dedicated team you can reach directly—making beauty shopping
              dependable for customers across Bangladesh.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Button
                size="lg"
                className="bg-[#1B5E4A] text-white hover:bg-[#144738]"
                render={<a href="#vision" />}
              >
                What we stand for
              </Button>
              <Link
                href="/shop"
                className="text-sm font-medium text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
              >
                Explore our catalog
              </Link>
            </div>
          </div>

          {/* Right Dark Emerald Editorial Card */}
          <div className="relative">
            <div className="flex min-h-[320px] flex-col justify-between rounded-2xl bg-[#1B5E4A] p-8 text-white shadow-lg sm:p-10">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-white/75">
                <span className="font-serif text-base font-semibold tracking-wider text-white">
                  VOLERIO
                </span>
                <span className="text-right leading-tight">
                  Your everyday
                  <br />
                  beauty destination
                </span>
              </div>

              <div className="my-8 space-y-3">
                <h2 className="font-sans text-3xl font-bold leading-tight sm:text-4xl">
                  Your beauty.
                  <br />
                  Your choice.
                </h2>
                <div className="space-y-0.5 text-sm text-white/80">
                  <p>Curated global brands.</p>
                  <p>Thoughtful BDT prices.</p>
                  <p>People behind every order.</p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/15 pt-4 text-[10px] uppercase tracking-widest text-white/70">
                <span>Nationwide COD</span>
                <span>Made for your routine</span>
              </div>
            </div>

            {/* Tilted Floating Trust Note */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-medium text-foreground shadow-md sm:absolute sm:-bottom-4 sm:right-6 sm:mt-0 sm:-rotate-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1B5E4A]" />
              <span>
                Confidence starts with
                <br />
                <strong>careful batch tracking.</strong>
              </span>
            </div>
          </div>
        </div>

        {/* 3-Column Highlights Strip */}
        <div className="mt-14 grid gap-6 border-y border-border py-7 sm:grid-cols-3">
          <div>
            <p className="font-sans text-lg font-bold text-foreground">
              Imported Worldwide
            </p>
            <p className="text-xs text-muted-foreground">
              Curated global beauty &amp; skincare
            </p>
          </div>
          <div>
            <p className="font-sans text-lg font-bold text-foreground">
              Dhaka &amp; Nationwide
            </p>
            <p className="text-xs text-muted-foreground">
              Cash on Delivery across Bangladesh
            </p>
          </div>
          <div>
            <p className="font-sans text-lg font-bold text-foreground">
              Direct Store Care
            </p>
            <p className="text-xs text-muted-foreground">
              Single-vendor quality &amp; support
            </p>
          </div>
        </div>
      </section>

      {/* 2. Our Vision */}
      <section
        id="vision"
        className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Our Vision
        </p>
        <div className="mt-3 grid items-end gap-6 lg:grid-cols-2">
          <h2 className="font-sans text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Less doubt.
            <br />
            More confidence in every choice.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Our vision is simple: make international beauty accessible at fair
            BDT prices, with clear product details and real support before and
            after you shop.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-[#F4F8F6] p-6">
            <div>
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-[#1B5E4A]">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                Batch &amp; expiry tracked
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Knowing how stock is stored and rotated matters. Every import
                batch is logged with expiry tracking inside our inventory system.
              </p>
            </div>
            <Link
              href="/shop"
              className="mt-5 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              Explore our products
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-[#F4F8F6] p-6">
            <div>
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-[#1B5E4A]">
                <Wallet className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                Beauty within your budget
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Great skincare should feel within reach. Our aim is to offer
                transparent BDT pricing, flash deals, and thoughtful choices for
                everyday routines.
              </p>
            </div>
            <Link
              href="/shop?filter=flash-sale"
              className="mt-5 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              View current offers
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-border/70 bg-[#F4F8F6] p-6">
            <div>
              <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-white text-[#1B5E4A]">
                <MessageCircle className="h-4 w-4" />
              </div>
              <h3 className="text-base font-bold text-foreground">
                Help from real people
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                A question about ingredients, skin types, or an order deserves
                direct attention. Reach our team anytime via our Contact page.
              </p>
            </div>
            <Link
              href="/contact"
              className="mt-5 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              Talk to the Volerio team
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Our Journey */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Our Journey
        </p>
        <div className="mt-3 grid items-end gap-6 lg:grid-cols-2">
          <h2 className="font-sans text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            An online beginning.
            <br />A store built on clarity.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Volerio is built around one everyday need: helping customers across
            Bangladesh discover beauty products with greater confidence.
          </p>
        </div>

        <div className="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              01 &middot; Foundation
            </p>
            <h3 className="mt-2 text-base font-bold text-foreground">
              Where our story started
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Volerio began as a dedicated online beauty destination in
              Bangladesh, bringing curated international skincare and cosmetics
              into one dependable store.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              02 &middot; Today
            </p>
            <h3 className="mt-2 text-base font-bold text-foreground">
              Direct single-vendor fulfillment
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Shop effortlessly from mobile or desktop with real-time stock,
              tracked batches, and Cash on Delivery across Dhaka and all
              districts.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              03 &middot; Our Direction
            </p>
            <h3 className="mt-2 text-base font-bold text-foreground">
              Keep making shopping better
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Clearer product details, faster order updates, and responsive
              customer care that stays easy to reach.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Here When You Need Us */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Here When You Need Us
        </p>
        <div className="mt-3 grid items-end gap-6 lg:grid-cols-2">
          <h2 className="font-sans text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
            Good shopping includes
            <br />
            what happens afterwards.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Need help choosing, checking an order, or raising a concern? There
            is always a clear next step.
          </p>
        </div>

        <div className="mt-8 grid gap-6 border-y border-border py-8 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              Before You Buy
            </p>
            <h3 className="mt-1.5 text-base font-bold text-foreground">
              Ask about a product
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Talk to our team about product details, stock availability, or your
              routine.
            </p>
            <Link
              href="/contact"
              className="mt-3 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              Contact our team
            </Link>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              After You Order
            </p>
            <h3 className="mt-1.5 text-base font-bold text-foreground">
              Check your order
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Sign in to view your orders and follow courier &amp; delivery
              updates in your account.
            </p>
            <Link
              href="/account"
              className="mt-3 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              My account
            </Link>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
              If Something Is Wrong
            </p>
            <h3 className="mt-1.5 text-base font-bold text-foreground">
              Know your next step
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Read our returns policy and contact us with your order number and
              details.
            </p>
            <Link
              href="/return-policy"
              className="mt-3 inline-block text-xs font-semibold text-foreground underline underline-offset-4 hover:text-[#1B5E4A]"
            >
              Returns &amp; support
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Dark Green Banner */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-2xl bg-[#1B5E4A] p-8 text-white sm:p-10 lg:grid-cols-3">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
              Beyond The Screen
            </p>
            <h2 className="font-sans text-3xl font-bold">Come say hello.</h2>
            <p className="text-xs leading-relaxed text-white/80">
              Delivering across Dhaka and all districts of Bangladesh with Cash
              on Delivery and dedicated customer care.
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
              Dhaka Zone
            </p>
            <h3 className="text-lg font-bold">Inside Dhaka</h3>
            <p className="text-xs text-white/80">
              Fast doorstep Cash on Delivery across Dhaka city.
            </p>
            <Link
              href="/shipping-policy"
              className="inline-block pt-1 text-xs font-medium text-white underline underline-offset-4"
            >
              Shipping details
            </Link>
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/70">
              Nationwide
            </p>
            <h3 className="text-lg font-bold">Outside Dhaka</h3>
            <p className="text-xs text-white/80">
              Reliable courier delivery to every district in Bangladesh.
            </p>
            <Link
              href="/contact"
              className="inline-block pt-1 text-xs font-medium text-white underline underline-offset-4"
            >
              Contact support
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Bottom Centered CTA */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Your Beauty. Your Choice.
        </p>
        <h2 className="mt-2 font-sans text-3xl font-bold tracking-tight sm:text-4xl">
          Find your next favourite.
          <br />
          Feel good about the choice.
        </h2>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            className="bg-[#1B5E4A] text-white hover:bg-[#144738]"
            render={<Link href="/shop" />}
          >
            Explore VOLERIO
          </Button>
          <Button size="lg" variant="outline" render={<Link href="/contact" />}>
            Chat with our team
          </Button>
        </div>
      </section>
    </div>
  );
}
