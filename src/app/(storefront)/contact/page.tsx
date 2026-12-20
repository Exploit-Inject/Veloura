"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

const SOCIAL_ITEMS = [
  {
    key: "instagramUrl" as const,
    name: "Instagram",
    fallback: "https://instagram.com",
    bgClass:
      "bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#515BD4] shadow-[0_10px_20px_-6px_rgba(221,42,123,0.55),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_6px_rgba(0,0,0,0.22)]",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: "facebookUrl" as const,
    name: "Facebook",
    fallback: "https://facebook.com",
    bgClass:
      "bg-gradient-to-br from-[#3B82F6] via-[#1877F2] to-[#0D47A1] shadow-[0_10px_20px_-6px_rgba(24,119,242,0.55),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_6px_rgba(0,0,0,0.22)]",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2z" />
      </svg>
    ),
  },
  {
    key: "tiktokUrl" as const,
    name: "TikTok",
    fallback: "https://tiktok.com",
    bgClass:
      "bg-gradient-to-br from-[#2B2B2B] via-[#141414] to-[#000000] shadow-[0_10px_20px_-6px_rgba(0,0,0,0.55),inset_0_2px_4px_rgba(255,255,255,0.28),inset_0_-4px_6px_rgba(0,0,0,0.45)]",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M19.6 6.7a4.8 4.8 0 0 1-3.4-4.5h-3v13a2.6 2.6 0 1 1-1.8-2.5V9.6a5.7 5.7 0 1 0 4.8 5.6V8.6a7.7 7.7 0 0 0 4.4 1.4V6.9c-.3 0-.7-.1-1-.2z" />
      </svg>
    ),
  },
  {
    key: "youtubeUrl" as const,
    name: "YouTube",
    fallback: "https://youtube.com",
    bgClass:
      "bg-gradient-to-br from-[#FF4E4E] via-[#FF0000] to-[#B70000] shadow-[0_10px_20px_-6px_rgba(255,0,0,0.5),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-4px_6px_rgba(0,0,0,0.25)]",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
        <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.2V8.8l5.2 3.2-5.2 3.2z" />
      </svg>
    ),
  },
];

interface PublicSocialSettings {
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
}

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [socialUrls, setSocialUrls] = useState<PublicSocialSettings>({
    instagramUrl: "",
    facebookUrl: "",
    tiktokUrl: "",
    youtubeUrl: "",
  });

  useEffect(() => {
    let active = true;
    fetch("/api/settings/public")
      .then((r) => (r.ok ? (r.json() as Promise<PublicSocialSettings>) : null))
      .then((d) => {
        if (active && d) setSocialUrls(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Unable to send message.");
        return;
      }
      toast.success(data.message ?? "Message received.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Contact Us" }]} />

      <div className="mt-4 space-y-2">
        <Badge
          variant="secondary"
          className="border border-border bg-card text-xs uppercase tracking-widest"
        >
          Customer Care
        </Badge>
        <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
          Get in Touch with Volerio
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Have a question about an order, product ingredients, or delivery
          across Bangladesh? Our team is here to help.
        </p>
      </div>

      <Separator className="my-8" />

      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
        {/* Left Side: About + Connect with Us */}
        <div className="space-y-6">
          <Card className="border-border/70 bg-card">
            <CardHeader>
              <CardTitle className="font-serif text-2xl font-medium">
                About Volerio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                Volerio is a dedicated single-vendor beauty and cosmetics
                boutique serving Bangladesh with curated skincare, lip care, and
                sun protection imported from around the world.
              </p>
              <div className="space-y-2.5 pt-1 text-foreground">
                <div className="flex items-center gap-2.5 text-sm">
                  <MapPin className="h-4 w-4 text-[var(--color-veloura-gold)]" />
                  <span>Dhaka, Bangladesh (Nationwide COD Delivery)</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Clock className="h-4 w-4 text-[var(--color-veloura-gold)]" />
                  <span>Saturday – Thursday, 10:00 AM – 8:00 PM BST</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <Mail className="h-4 w-4 text-[var(--color-veloura-gold)]" />
                  <span>Direct inquiry support via this form</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-secondary/40">
            <CardHeader>
              <CardTitle className="font-serif text-xl font-medium">
                Connect with Us
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Follow Volerio for new arrivals, skincare tips, and restock
                announcements.
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-1">
                {SOCIAL_ITEMS.map((social) => {
                  const href = socialUrls[social.key] || social.fallback;
                  return (
                    <a
                      key={social.name}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.name}
                      className="group flex flex-col items-center gap-2"
                    >
                      <span
                        className={`relative flex h-12 w-12 items-center justify-center rounded-full text-white transition-all duration-300 group-hover:-translate-y-1.5 group-hover:scale-105 group-active:translate-y-0 ${social.bgClass}`}
                      >
                        <span className="pointer-events-none absolute inset-x-2 top-1 h-3 rounded-full bg-white/30 blur-[1px]" />
                        {social.icon}
                      </span>
                      <span className="text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                        {social.name}
                      </span>
                    </a>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pt-1 text-xs text-muted-foreground">
                <MessageCircle className="h-3.5 w-3.5 text-[var(--color-veloura-gold)]" />
                <span>
                  WhatsApp support number can be configured anytime in Admin
                  Settings.
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Contact Form */}
        <Card className="h-fit border-border/70 bg-card shadow-xs">
          <CardHeader>
            <CardTitle className="font-serif text-2xl font-medium">
              Send a Message
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="ct-name">Your Name</Label>
                  <Input
                    id="ct-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayesha Rahman"
                    required
                    minLength={2}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="ct-email">Email</Label>
                  <Input
                    id="ct-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ct-subject">Subject</Label>
                <Input
                  id="ct-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Order inquiry or product question"
                  required
                  minLength={3}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ct-msg">Message</Label>
                <textarea
                  id="ct-msg"
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  required
                  minLength={10}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full"
              >
                {submitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
