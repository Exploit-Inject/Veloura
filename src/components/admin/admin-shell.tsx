import Link from "next/link";
import {
  BarChart3,
  Boxes,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  Tags,
  Ticket,
  Truck,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { UserRole } from "@/constants/collections";

interface AdminShellProps {
  title: string;
  subtitle?: string;
  userName: string;
  userRole: UserRole;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Inventory", href: "/admin/inventory", icon: Boxes },
  { label: "Suppliers", href: "/admin/suppliers", icon: Truck },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Coupons", href: "/admin/coupons", icon: Ticket },
  { label: "Banners", href: "/admin/banners", icon: ImageIcon },
  { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
  { label: "Reports", href: "/admin/reports", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Categories", href: "/admin/categories", icon: FolderTree },
  { label: "Brands", href: "/admin/brands", icon: Tags },
];

export function AdminShell({
  title,
  subtitle,
  userName,
  userRole,
  children,
}: AdminShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-card p-5 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block">
          <Link
            href="/admin/dashboard"
            className="font-serif text-2xl font-semibold tracking-wider"
          >
            VELOURA
          </Link>
          <p className="text-xs uppercase tracking-widest text-muted-foreground lg:mt-1">
            Admin Portal
          </p>
        </div>

        <nav aria-label="Admin navigation" className="mt-6 flex flex-wrap gap-1.5 lg:flex-col">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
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

      <div className="flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card/60 px-6 py-4">
          <div>
            <h1 className="font-serif text-2xl font-medium tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {userName}
            </span>
            <Badge>{userRole}</Badge>
            <SignOutButton redirectTo="/admin/login" />
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
