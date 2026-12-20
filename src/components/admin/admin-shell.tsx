"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Boxes,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Package,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Ticket,
  Truck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { UserRole } from "@/constants/collections";
import type { Permission } from "@/lib/permissions/rbac";

interface AdminShellProps {
  userName: string;
  userRole: UserRole;
  customRoleTitle?: string | null;
  permissions: readonly Permission[];
  children: React.ReactNode;
}

const ADMIN_NAV: Array<{
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  permission?: Permission;
}> = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package, permission: "products:read" },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart, permission: "orders:read" },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes, permission: "inventory:read" },
  { label: "Suppliers", href: "/admin/suppliers", icon: Truck, permission: "inventory:read" },
  { label: "Customers", href: "/admin/customers", icon: Users, permission: "customers:read" },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket, permission: "coupons:manage" },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon, permission: "content:manage" },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquare, permission: "reviews:moderate" },
  { label: "Messages", href: "/admin/messages", icon: Mail, permission: "content:manage" },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle, permission: "settings:manage" },
  { label: "Reports", href: "/admin/reports", icon: BarChart3, permission: "reports:read" },
  { label: "Team & Roles", href: "/admin/users", icon: ShieldCheck, permission: "admin_users:manage" },
  { label: "Settings", href: "/admin/settings", icon: Settings, permission: "settings:manage" },
  { label: "Categories", href: "/admin/categories", icon: FolderTree, permission: "categories:manage" },
  { label: "Brands", href: "/admin/brands", icon: Tags, permission: "brands:manage" },
];

export function AdminShell({
  userName,
  userRole,
  customRoleTitle,
  permissions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [companyName, setCompanyName] = useState("Volerio");
  const visibleNav = ADMIN_NAV.filter(
    (item) => !item.permission || permissions.includes(item.permission)
  );
  const activeNav = visibleNav.find((item) => pathname.startsWith(item.href));

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((r) =>
        r.ok ? (r.json() as Promise<{ companyName?: string }>) : null
      )
      .then((d) => {
        if (active && d?.companyName?.trim()) {
          setCompanyName(d.companyName.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-card p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin/dashboard" className="inline-block">
            <Image
              src="/images/logo/logo.png"
              alt="Volerio Admin"
              width={180}
              height={58}
              className="h-12 w-auto object-contain"
            />
          </Link>
          <p className="text-xs uppercase tracking-widest text-muted-foreground lg:mt-1">
            Admin Portal
          </p>
        </div>

        <nav
          aria-label="Admin navigation"
          className="mt-6 flex flex-wrap gap-1.5 lg:flex-col"
        >
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#1B5E4A] text-white"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-border pt-4">
          <Link
            href="/"
            className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            View Storefront &rarr;
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card/90 px-6 py-4 backdrop-blur-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1B5E4A]">
              {companyName} Admin
            </p>
            <h2 className="font-serif text-xl font-medium tracking-tight">
              {activeNav?.label ?? "Admin Portal"}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {userName}
            </span>
            <Badge>{customRoleTitle || userRole}</Badge>
            <SignOutButton redirectTo="/admin/login" />
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
