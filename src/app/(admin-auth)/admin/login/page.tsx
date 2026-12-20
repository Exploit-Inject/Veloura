"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient, signIn, signOut } from "@/lib/auth-client";
import { isAdminPanelRole } from "@/lib/permissions/rbac";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn.email({ email, password });

      if (result.error) {
        setError(result.error.message ?? "Invalid administrator credentials.");
        return;
      }

      const sessionRes = await authClient.getSession();
      const role = (sessionRes.data?.user as { role?: string } | undefined)
        ?.role;

      if (!isAdminPanelRole(role)) {
        await signOut();
        setError("Access denied. Administrator or staff role required.");
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Unable to authenticate. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-[#DFD7CC] bg-white shadow-[0_24px_60px_-18px_rgba(28,25,23,0.18)] lg:grid-cols-2">
        {/* Left Executive Panel */}
        <div className="relative hidden min-h-[520px] flex-col justify-between overflow-hidden bg-[#14241F] p-10 text-white lg:flex">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#1B5E4A]/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#B5945B]/20 blur-3xl" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white/90">
              <ShieldCheck className="h-4 w-4 text-[#E2C285]" />
              Admin Control Center
            </div>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="font-serif text-4xl font-medium leading-tight">
              Manage Store, Inventory &amp; Orders.
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              Authorized administrators and staff can manage products, Flash
              Sales, customer orders, COD payment confirmations, FAQs, and
              analytics from one secure workspace.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-white/80">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-white">Role-Based Access</p>
                <p className="mt-0.5 text-white/65">
                  SUPER_ADMIN, ADMIN &amp; STAFF
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-white">Audit Logged</p>
                <p className="mt-0.5 text-white/65">
                  Protected server verification
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="mb-6">
            <Image
              src="/images/logo/logo.png"
              alt="Volerio"
              width={160}
              height={52}
              className="h-11 w-auto object-contain"
              priority
            />
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1B5E4A]">
              Restricted Access
            </p>
            <h1 className="font-sans text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              Admin Portal Sign In
            </h1>
            <p className="text-sm text-[#4A4A4A]">
              Sign in with your authorized administrator or staff credentials.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email">Email Address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@veloura.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 pr-10 pl-9"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-2.5 right-3 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="h-10 w-full bg-[#1B5E4A] text-white hover:bg-[#144738]"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Sign in to Admin"}
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
