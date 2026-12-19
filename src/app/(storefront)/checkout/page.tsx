"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { EmptyState } from "@/components/shared/empty-state";
import { formatBDT } from "@/components/shared/price-display";
import { useCart } from "@/components/storefront/cart-provider";

interface ShippingConfig {
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  freeShippingThreshold: number | null;
}

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState<ShippingConfig>({
    insideDhakaCharge: 70,
    outsideDhakaCharge: 130,
    freeShippingThreshold: null,
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [area, setArea] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [shippingZone, setShippingZone] = useState<
    "INSIDE_DHAKA" | "OUTSIDE_DHAKA"
  >("INSIDE_DHAKA");
  const [couponCode, setCouponCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState<{
    orderNumber: string;
    totalAmount: number;
  } | null>(null);

  const [idempotencyKey] = useState(() =>
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : "veloura-checkout-key"
  );

  useEffect(() => {
    fetch("/api/checkout")
      .then((r) => (r.ok ? (r.json() as Promise<{ shipping: ShippingConfig }>) : null))
      .then((d) => {
        if (d?.shipping) setShipping(d.shipping);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length === 0) return;
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    })
      .then((r) => (r.ok ? (r.json() as Promise<{ subtotal: number }>) : null))
      .then((d) => {
        if (d) setSubtotal(d.subtotal);
      })
      .catch(() => {});
  }, [items]);

  const deliveryCharge =
    shippingZone === "INSIDE_DHAKA"
      ? shipping.insideDhakaCharge
      : shipping.outsideDhakaCharge;
  const estimatedTotal = subtotal + deliveryCharge;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          addressLine,
          city,
          area,
          postalCode,
          deliveryInstructions,
          shippingZone,
          paymentMethod: "COD",
          couponCode,
          idempotencyKey,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = (await res.json()) as {
        orderNumber?: string;
        totalAmount?: number;
        error?: string;
      };
      if (!res.ok) {
        toast.error(data.error ?? "Checkout failed.");
        return;
      }

      clearCart();
      setOrderConfirmation({
        orderNumber: data.orderNumber ?? "",
        totalAmount: data.totalAmount ?? estimatedTotal,
      });
      toast.success("Order placed successfully!");
    } finally {
      setSubmitting(false);
    }
  }

  if (orderConfirmation) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Card>
          <CardContent className="space-y-4 p-8">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="font-serif text-3xl font-medium">
              Thank You for Your Order
            </h1>
            <p className="text-sm text-muted-foreground">
              Order Number:{" "}
              <span className="font-mono font-semibold text-foreground">
                {orderConfirmation.orderNumber}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              Payable on Delivery (COD):{" "}
              <span className="font-semibold text-foreground">
                {formatBDT(orderConfirmation.totalAmount)}
              </span>
            </p>
            <div className="pt-2">
              <Button render={<Link href="/shop" />}>Continue Shopping</Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          title="Your cart is empty"
          description="Add products to your cart before proceeding to checkout."
          action={<Button render={<Link href="/shop" />}>Go to Shop</Button>}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[{ label: "Cart", href: "/cart" }, { label: "Checkout" }]}
      />
      <h1 className="mt-4 font-serif text-3xl font-medium tracking-tight">
        Checkout (Cash on Delivery)
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]"
      >
        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-xl">
              Delivery Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="co-name">Full Name</Label>
                <Input
                  id="co-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-phone">Phone Number</Label>
                <Input
                  id="co-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-email">Email Address</Label>
              <Input
                id="co-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-address">Delivery Address</Label>
              <Input
                id="co-address"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House, Road, Block"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="co-city">City / District</Label>
                <Input
                  id="co-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-area">Area / Upazila</Label>
                <Input
                  id="co-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="co-postal">Postal Code (optional)</Label>
                <Input
                  id="co-postal"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Shipping Zone</Label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-between rounded-md border border-border p-3 text-sm">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shippingZone"
                      checked={shippingZone === "INSIDE_DHAKA"}
                      onChange={() => setShippingZone("INSIDE_DHAKA")}
                    />
                    Inside Dhaka
                  </span>
                  <span className="font-medium">
                    {formatBDT(shipping.insideDhakaCharge)}
                  </span>
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-md border border-border p-3 text-sm">
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="shippingZone"
                      checked={shippingZone === "OUTSIDE_DHAKA"}
                      onChange={() => setShippingZone("OUTSIDE_DHAKA")}
                    />
                    Outside Dhaka
                  </span>
                  <span className="font-medium">
                    {formatBDT(shipping.outsideDhakaCharge)}
                  </span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="co-notes">
                Delivery Instructions (optional)
              </Label>
              <Input
                id="co-notes"
                value={deliveryInstructions}
                onChange={(e) => setDeliveryInstructions(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="space-y-1.5">
              <Label htmlFor="co-coupon">Coupon Code (optional)</Label>
              <Input
                id="co-coupon"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="VELOURA10"
              />
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Charge</span>
              <span>{formatBDT(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="font-medium">Cash on Delivery</span>
            </div>
            <Separator />
            <div className="flex justify-between text-base font-semibold">
              <span>Total Payable</span>
              <span>{formatBDT(estimatedTotal)}</span>
            </div>
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting ? "Placing Order..." : "Place COD Order"}
            </Button>
          </CardContent>
        </Card>
      </form>
    </main>
  );
}
