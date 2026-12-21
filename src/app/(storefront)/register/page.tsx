"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Phone, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp } from "@/lib/auth-client";

function getSafeRedirect(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.startsWith("/\\")) {
    return "/account";
  }
  return raw;
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = getSafeRedirect(searchParams.get("redirect"));
  const loginHref =
    redirectTarget !== "/account"
      ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
      : "/login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signUp.email({
        name,
        email,
        password,
        ...(phone.trim() ? { phone: phone.trim() } : {}),
      });

      if (result.error) {
        setError(result.error.message ?? "Registration failed.");
        return;
      }

      router.push(redirectTarget);
      router.refresh();
    } catch {
      setError("Unable to create account right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_60px_-18px_rgba(28,25,23,0.18)] lg:grid-cols-2">
        {/* Left Editorial Panel */}
        <div className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden bg-[#1C1917] p-10 text-white lg:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/hero/slide-5.jpg"
            alt="Volerio Radiance"
            className="absolute inset-0 h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/45" />

          <div className="relative z-10 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-white/85">
            <Sparkles className="h-4 w-4 text-[var(--color-veloura-gold)]" />
            Join Volerio
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="font-serif text-4xl font-medium leading-tight">
              Elevated Beauty, Delivered to You.
            </h2>
            <p className="text-sm leading-relaxed text-white/80">
              Create your account to enjoy faster Cash on Delivery checkout,
              order tracking, wishlist saving, and tailored picks.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1B5E4A]">
              Create Account
            </p>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground">
              Get Started
            </h1>
            <p className="text-sm text-muted-foreground">
              Fill in your details to join Volerio.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ayesha Rahman"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10 pl-9"
                  required
                  minLength={2}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10 pl-9"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number (optional)</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+880 1XXX-XXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 pl-9 pr-10"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground"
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
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
                {error}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="h-11 w-full bg-[#1B5E4A] text-white hover:bg-[#144738]"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-[#1B5E4A] underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[calc(100vh-10rem)] max-w-5xl items-center justify-center px-4 py-10 text-sm text-muted-foreground">
          Loading registration...
        </main>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
