"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BannerRow {
  id: string;
  title: string;
  placement: string;
  isActive: boolean;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [placement, setPlacement] = useState("HERO");

  useEffect(() => {
    let active = true;
    fetch("/api/banners")
      .then((r) => (r.ok ? (r.json() as Promise<{ banners: BannerRow[] }>) : null))
      .then((d) => {
        if (active && d) setBanners(d.banners);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle: subtitle || null,
        imageUrl,
        placement,
        sortOrder: banners.length,
        isActive: true,
      }),
    });
    if (!res.ok) {
      toast.error("Failed to create banner.");
      return;
    }
    toast.success("Banner created.");
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    const refreshed = await fetch("/api/banners");
    if (refreshed.ok) {
      setBanners(((await refreshed.json()) as { banners: BannerRow[] }).banners);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Promotional Banners</h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Banner</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Placement</Label>
              <Select
                value={placement}
                onValueChange={(v) => setPlacement(v ?? "HERO")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HERO">HERO</SelectItem>
                  <SelectItem value="PROMO">PROMO</SelectItem>
                  <SelectItem value="ANNOUNCEMENT">ANNOUNCEMENT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subtitle (optional)</Label>
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Image URL (optional for announcement)</Label>
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Create Banner</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-sm">
          {banners.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2.5">
              <span className="font-medium">{b.title}</span>
              <Badge variant="outline">{b.placement}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
