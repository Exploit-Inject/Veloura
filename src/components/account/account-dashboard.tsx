"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  ChevronRight,
  Heart,
  HelpCircle,
  LayoutGrid,
  LifeBuoy,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShoppingBag,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChangePasswordForm } from "@/components/shared/change-password-form";
import { DistrictSelect } from "@/components/shared/district-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileForm } from "@/components/auth/profile-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatBDT } from "@/components/shared/price-display";

export type AccountTab =
  | "account"
  | "orders"
  | "addresses"
  | "profile"
  | "notifications"
  | "help";

interface OrderItem {
  id: string;
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  totalAmount: number;
  courierName?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
}

interface AddressItem {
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

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

interface AccountDashboardProps {
  user: {
    name: string;
    email: string;
    phone: string;
    role: string;
  };
  initialTab?: AccountTab;
}

const SIDEBAR_ITEMS: Array<{
  id: AccountTab;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: "account", label: "My Account", icon: LayoutGrid },
  { id: "orders", label: "My Order", icon: Package },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "profile", label: "My Profile", icon: UserIcon },
  { id: "notifications", label: "Notification", icon: Bell },
  { id: "help", label: "Help & Support", icon: HelpCircle },
];

export function AccountDashboard({
  user,
  initialTab = "account",
}: AccountDashboardProps) {
  const [profileUser, setProfileUser] = useState(user);
  const [activeTab, setActiveTab] = useState<AccountTab>(initialTab);

  function handleTabChange(tab: AccountTab) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const nextUrl = tab === "account" ? "/account" : `/account?tab=${tab}`;
      window.history.replaceState(null, "", nextUrl);
    }
  }
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [whatsapp, setWhatsapp] = useState("");

  // New Address Form
  const [label, setLabel] = useState("Home");
  const [fullName, setFullName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [area, setArea] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/orders?scope=mine").then((r) =>
        r.ok ? (r.json() as Promise<{ orders: OrderItem[] }>) : null
      ),
      fetch("/api/account/addresses").then((r) =>
        r.ok ? (r.json() as Promise<{ addresses: AddressItem[] }>) : null
      ),
      fetch("/api/notifications").then((r) =>
        r.ok
          ? (r.json() as Promise<{ notifications: NotificationItem[] }>)
          : null
      ),
      fetch("/api/settings/public").then((r) =>
        r.ok ? (r.json() as Promise<{ whatsappNumber?: string }>) : null
      ),
    ])
      .then(([ord, addr, notif, pub]) => {
        if (!active) return;
        if (ord) setOrders(ord.orders);
        if (addr) setAddresses(addr.addresses);
        if (notif) setNotifications(notif.notifications);
        if (pub?.whatsappNumber) setWhatsapp(pub.whatsappNumber);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleAddAddress(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          fullName,
          phone,
          addressLine,
          city,
          area,
          isDefault: addresses.length === 0,
        }),
      });
      const data = (await res.json()) as {
        address?: AddressItem;
        error?: string;
        details?: Record<string, string[]>;
      };
      if (!res.ok) {
        const firstFieldErr = data.details
          ? Object.entries(data.details)
              .map(([k, v]) => `${k}: ${v?.[0] ?? "invalid"}`)
              .find(Boolean)
          : null;
        toast.error(firstFieldErr ?? data.error ?? "Failed to save address.");
        return;
      }
      if (data.address) {
        setAddresses((prev) => [data.address!, ...prev]);
      }
      setAddressLine("");
      setArea("");
      toast.success("Address saved.");
    } finally {
      setSavingAddr(false);
    }
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.success("Address removed.");
    }
  }

  async function handleSetDefaultAddress(id: string) {
    const res = await fetch("/api/account/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === id }))
      );
      toast.success("Default address updated.");
    }
  }

  async function markNotificationRead(id: string) {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    }
  }

  const initials = profileUser.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const cleanWa = whatsapp.replace(/[^0-9]/g, "");

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-sans text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          My account
        </h1>
        <SignOutButton redirectTo="/login" variant="outline" />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr]">
        {/* Left Sidebar */}
        <aside className="rounded-2xl border border-border bg-card p-3 shadow-xs">
          <div className="flex items-center gap-3 rounded-xl p-2.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1B5E4A] text-sm font-semibold text-white">
              {initials || "V"}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Volerio Member
              </p>
              <p className="truncate text-sm font-semibold text-foreground">
                {profileUser.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profileUser.email}
              </p>
            </div>
          </div>

          <nav className="mt-3 space-y-1 border-t border-border pt-3">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleTabChange(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-[#1B5E4A]/10 font-semibold text-[#1B5E4A]"
                      : "text-foreground/80 hover:bg-secondary"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-50" />
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right Content */}
        <div className="space-y-6">
          {activeTab === "account" && (
            <>
              {/* 4 Quick Action Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => handleTabChange("orders")}
                  className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#1B5E4A]/40 hover:shadow-sm"
                >
                  <Package className="mb-2 h-5 w-5 text-[#1B5E4A]" />
                  <p className="text-sm font-semibold text-foreground">Orders</p>
                  <p className="text-xs text-muted-foreground">
                    Track &amp; manage
                  </p>
                </button>

                <Link
                  href="/account/wishlist"
                  className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#1B5E4A]/40 hover:shadow-sm"
                >
                  <Heart className="mb-2 h-5 w-5 text-[var(--color-veloura-rose)]" />
                  <p className="text-sm font-semibold text-foreground">
                    Wishlist
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Saved favourites
                  </p>
                </Link>

                <button
                  type="button"
                  onClick={() => handleTabChange("addresses")}
                  className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#1B5E4A]/40 hover:shadow-sm"
                >
                  <MapPin className="mb-2 h-5 w-5 text-[#1B5E4A]" />
                  <p className="text-sm font-semibold text-foreground">
                    Addresses
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Delivery locations
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleTabChange("help")}
                  className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-5 text-center shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#1B5E4A]/40 hover:shadow-sm"
                >
                  <MessageCircle className="mb-2 h-5 w-5 text-[#1B5E4A]" />
                  <p className="text-sm font-semibold text-foreground">Help</p>
                  <p className="text-xs text-muted-foreground">Talk to us</p>
                </button>
              </div>

              {/* Recent Orders */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-foreground">
                    Recent orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange("orders")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <Card className="rounded-2xl border-border bg-card">
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
                          <ShoppingBag className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            No orders here yet
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Your placed orders and delivery tracking will appear
                            here.
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        render={<Link href="/shop" />}
                      >
                        Explore products <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-2.5">
                    {orders.slice(0, 3).map((o) => (
                      <Card key={o.id} className="rounded-2xl">
                        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                          <div>
                            <p className="font-mono text-xs font-semibold">
                              {o.orderNumber}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(o.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {formatBDT(o.totalAmount)}
                            </span>
                            <Badge variant="outline">{o.orderStatus}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* We're here to help */}
              <Card className="rounded-2xl border-border bg-card">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base font-semibold">
                    <LifeBuoy className="h-4 w-4 text-[#1B5E4A]" />
                    We&apos;re here to help
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-2">
                  <Link
                    href="/contact"
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="h-4 w-4 text-[#1B5E4A]" />
                      <div>
                        <p className="text-sm font-medium">Support requests</p>
                        <p className="text-xs text-muted-foreground">
                          Send an inquiry to our team
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </Link>

                  <a
                    href={cleanWa ? `https://wa.me/${cleanWa}` : "/contact"}
                    target={cleanWa ? "_blank" : undefined}
                    rel={cleanWa ? "noreferrer" : undefined}
                    className="flex items-center justify-between rounded-xl border border-border bg-background p-4 transition-colors hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="h-4 w-4 text-[#1B5E4A]" />
                      <div>
                        <p className="text-sm font-medium">WhatsApp</p>
                        <p className="text-xs text-muted-foreground">
                          Message customer care
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  </a>

                  {whatsapp && (
                    <div className="flex items-center justify-between rounded-xl border border-border bg-background p-4">
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-[#1B5E4A]" />
                        <div>
                          <p className="text-sm font-medium">
                            Customer hotline
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {whatsapp}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "orders" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>My Orders ({orders.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    You have not placed any orders yet.
                  </p>
                ) : (
                  orders.map((o) => (
                    <div
                      key={o.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 text-sm"
                    >
                      <div>
                        <p className="font-mono text-xs font-semibold">
                          {o.orderNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(o.createdAt).toLocaleDateString()} &middot;{" "}
                          {formatBDT(o.totalAmount)}
                        </p>
                        {o.trackingNumber && (
                          <p className="mt-1 text-xs">
                            Courier: {o.courierName ?? "Assigned"} &middot;
                            Tracking:{" "}
                            <span className="font-semibold">
                              {o.trackingNumber}
                            </span>
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">{o.orderStatus}</Badge>
                        <Badge variant="secondary">{o.paymentStatus}</Badge>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "addresses" && (
            <div className="space-y-5">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>Saved Addresses ({addresses.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {addresses.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No saved delivery addresses yet.
                    </p>
                  ) : (
                    addresses.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border p-4 text-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{a.label}</span>
                            {a.isDefault && <Badge>Default</Badge>}
                          </div>
                          <p className="mt-1 text-muted-foreground">
                            {a.fullName} &middot; {a.phone}
                          </p>
                          <p className="text-muted-foreground">
                            {a.addressLine}, {a.area}, {a.city}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {!a.isDefault && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSetDefaultAddress(a.id)}
                            >
                              Set Default
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDeleteAddress(a.id)}
                            aria-label="Delete address"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>Add New Address</CardTitle>
                </CardHeader>
                <CardContent>
                  <form
                    onSubmit={handleAddAddress}
                    className="grid gap-4 sm:grid-cols-2"
                  >
                    <div className="space-y-1.5">
                      <Label>Label (e.g. Home / Office)</Label>
                      <Input
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Full Name</Label>
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Phone</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>City / District</Label>
                      <DistrictSelect
                        value={city}
                        onChange={setCity}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Area / Upazila</Label>
                      <Input
                        value={area}
                        onChange={(e) => setArea(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Street Address</Label>
                      <Input
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        required
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Button
                        type="submit"
                        disabled={savingAddr}
                        className="bg-[#1B5E4A] text-white hover:bg-[#144738]"
                      >
                        {savingAddr ? "Saving..." : "Save Address"}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="space-y-6">
              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>My Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <ProfileForm
                    initialName={profileUser.name}
                    initialPhone={profileUser.phone}
                    email={profileUser.email}
                    onProfileUpdated={(updated) => {
                      setProfileUser((prev) => ({
                        ...prev,
                        name: updated.name,
                        phone: updated.phone,
                      }));
                      setFullName(updated.name);
                      setPhone(updated.phone);
                    }}
                  />
                </CardContent>
              </Card>

              <Card className="rounded-2xl">
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChangePasswordForm />
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "notifications" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Notifications ({notifications.length})</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-border text-sm">
                {notifications.length === 0 ? (
                  <p className="text-muted-foreground">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-medium">{n.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {n.message}
                        </p>
                      </div>
                      {!n.isRead && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => markNotificationRead(n.id)}
                        >
                          Mark read
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === "help" && (
            <Card className="rounded-2xl">
              <CardHeader>
                <CardTitle>Help &amp; Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-muted-foreground">
                <p>
                  Need help with an order, delivery status, or product details?
                  Our team is ready to assist you.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Button
                    className="bg-[#1B5E4A] text-white hover:bg-[#144738]"
                    render={<Link href="/contact" />}
                  >
                    Contact Us
                  </Button>
                  <Button variant="outline" render={<Link href="/faq" />}>
                    Read FAQs
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
