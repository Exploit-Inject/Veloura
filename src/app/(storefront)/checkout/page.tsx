"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, MapPin, Plus } from "lucide-react";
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
import { DistrictSelect } from "@/components/shared/district-select";

interface ShippingConfig {
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  freeShippingThreshold: number | null;
}

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  area: string;
  postalCode?: string | null;
  isDefault: boolean;
}

interface ProfileUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
}

export default function CheckoutPage() {
  const { items, clearCart } = useCart();
  const [subtotal, setSubtotal] = useState(0);
  const [shipping, setShipping] = useState<ShippingConfig>({
    insideDhakaCharge: 70,
    outsideDhakaCharge: 130,
    freeShippingThreshold: null,
  });

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileInfo, setProfileInfo] = useState<ProfileUser | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("new");
  const [saveNewAddress, setSaveNewAddress] = useState(true);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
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

  function applySavedAddress(addr: SavedAddress, userEmail?: string) {
    setSelectedAddressId(addr.id);
    setFullName(addr.fullName);
    setPhone(addr.phone);
    if (userEmail) setEmail(userEmail);
    setAddressLine(addr.addressLine);
    setCity(addr.city);
    setArea(addr.area);
    setPostalCode(addr.postalCode ?? "");
    setShippingZone(
      addr.city.trim().toLowerCase().includes("dhaka")
        ? "INSIDE_DHAKA"
        : "OUTSIDE_DHAKA"
    );
  }

  function switchToManualAddress() {
    setSelectedAddressId("new");
    if (profileInfo) {
      setFullName(profileInfo.name);
      setEmail(profileInfo.email);
      setPhone(profileInfo.phone ?? "");
    }
    setAddressLine("");
    setCity("Dhaka");
    setArea("");
    setPostalCode("");
    setShippingZone("INSIDE_DHAKA");
  }

  useEffect(() => {
    let active = true;
    fetch("/api/checkout")
      .then((r) => (r.ok ? (r.json() as Promise<{ shipping: ShippingConfig }>) : null))
      .then((d) => {
        if (active && d?.shipping) setShipping(d.shipping);
      })
      .catch(() => {});

    Promise.all([
      fetch("/api/account/profile").then((r) =>
        r.ok ? (r.json() as Promise<{ user: ProfileUser }>) : null
      ),
      fetch("/api/account/addresses").then((r) =>
        r.ok ? (r.json() as Promise<{ addresses: SavedAddress[] }>) : null
      ),
    ])
      .then(([prof, addr]) => {
        if (!active || !prof?.user) return;
        setIsLoggedIn(true);
        setProfileInfo(prof.user);
        setFullName(prof.user.name);
        setEmail(prof.user.email);
        setPhone(prof.user.phone ?? "");

        const list = addr?.addresses ?? [];
        setSavedAddresses(list);
        if (list.length > 0) {
          const defaultAddr = list.find((a) => a.isDefault) ?? list[0];
          setSelectedAddressId(defaultAddr.id);
          setFullName(defaultAddr.fullName);
          setPhone(defaultAddr.phone);
          setAddressLine(defaultAddr.addressLine);
          setCity(defaultAddr.city);
          setArea(defaultAddr.area);
          setPostalCode(defaultAddr.postalCode ?? "");
          setShippingZone(
            defaultAddr.city.trim().toLowerCase().includes("dhaka")
              ? "INSIDE_DHAKA"
              : "OUTSIDE_DHAKA"
          );
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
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

      if (isLoggedIn && selectedAddressId === "new" && saveNewAddress) {
        await fetch("/api/account/addresses", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: savedAddresses.length === 0 ? "Home" : "Other",
            fullName,
            phone,
            addressLine,
            city,
            area,
            postalCode: postalCode || undefined,
            isDefault: savedAddresses.length === 0,
          }),
        }).catch(() => {});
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
            {isLoggedIn && (
              <div className="space-y-3 rounded-xl border border-border bg-secondary/25 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    Saved Addresses
                  </p>
                  <button
                    type="button"
                    onClick={switchToManualAddress}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      selectedAddressId === "new"
                        ? "bg-foreground text-background"
                        : "border border-border bg-background text-foreground hover:bg-secondary"
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add / Enter Manually
                  </button>
                </div>

                {savedAddresses.length > 0 ? (
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {savedAddresses.map((addr) => {
                      const active = selectedAddressId === addr.id;
                      return (
                        <button
                          key={addr.id}
                          type="button"
                          onClick={() =>
                            applySavedAddress(addr, profileInfo?.email)
                          }
                          className={`rounded-xl border p-3 text-left transition-colors ${
                            active
                              ? "border-[#1B5E4A] bg-[#EEF4F1]/60 ring-1 ring-[#1B5E4A]"
                              : "border-border bg-background hover:border-foreground/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                              <MapPin className="h-3.5 w-3.5 text-[#1B5E4A]" />
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="rounded bg-[#1B5E4A] px-1.5 py-0.5 text-[10px] font-medium text-white">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-sm font-medium text-foreground">
                            {addr.fullName} &middot; {addr.phone}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {addr.addressLine}, {addr.area}, {addr.city}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Your account name, email, and phone are pre-filled. Enter
                    your delivery address below to save it for future orders.
                  </p>
                )}
              </div>
            )}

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

            <div className="grid gap-4 sm:grid-cols-2">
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
                <Label htmlFor="co-whatsapp">WhatsApp Number (optional)</Label>
                <Input
                  id="co-whatsapp"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX"
                />
              </div>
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
                <DistrictSelect
                  id="co-city"
                  value={city}
                  onChange={setCity}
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

            {isLoggedIn && selectedAddressId === "new" && (
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={saveNewAddress}
                  onChange={(e) => setSaveNewAddress(e.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                Save this address to my account for future orders
              </label>
            )}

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
                placeholder="VOLERIO10"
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
