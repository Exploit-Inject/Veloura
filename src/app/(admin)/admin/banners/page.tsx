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
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  placement: string;
  isActive: boolean;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("/shop");
  const [placement, setPlacement] = useState("HERO");
  const [uploading, setUploading] = useState(false);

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

  async function reload() {
    const res = await fetch("/api/banners");
    if (res.ok) {
      setBanners(((await res.json()) as { banners: BannerRow[] }).banners);
    }
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Upload failed. You can paste an image URL.");
        return;
      }
      if (data.url) {
        setImageUrl(data.url);
        toast.success("Image uploaded.");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        subtitle: subtitle || null,
        imageUrl,
        linkUrl: linkUrl || "/shop",
        placement,
        sortOrder: banners.length,
        isActive: true,
      }),
    });
    if (!res.ok) {
      toast.error("Failed to create banner.");
      return;
    }
    toast.success("Banner slide added.");
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    await reload();
  }

  async function toggleBanner(b: BannerRow) {
    const res = await fetch("/api/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: b.id, isActive: !b.isActive }),
    });
    if (res.ok) {
      toast.success(b.isActive ? "Slide paused." : "Slide activated.");
      await reload();
    }
  }

  async function deleteBanner(id: string) {
    const res = await fetch(`/api/banners?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Slide deleted.");
      await reload();
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">
          Hero Slider &amp; Promotional Banners
        </h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add Hero Slide / Banner</CardTitle>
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
                  <SelectItem value="HERO">HERO (Auto-Sliding)</SelectItem>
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
              <Label>Button Link URL</Label>
              <Input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="/shop"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Image URL (or upload file when Cloudinary is configured)</Label>
              <div className="flex flex-wrap gap-2">
                <Input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... or /images/..."
                  className="flex-1"
                />
                <label className="inline-flex h-9 cursor-pointer items-center rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-secondary">
                  {uploading ? "Uploading..." : "Upload Image"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Add Slide</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-sm">
          {banners.length === 0 ? (
            <p className="text-muted-foreground">No banners created yet.</p>
          ) : (
            banners.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">{b.title}</p>
                  {b.imageUrl && (
                    <p className="font-mono text-xs text-muted-foreground">
                      {b.imageUrl}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{b.placement}</Badge>
                  <Badge variant={b.isActive ? "default" : "secondary"}>
                    {b.isActive ? "Active" : "Paused"}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleBanner(b)}
                  >
                    {b.isActive ? "Pause" : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteBanner(b.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
