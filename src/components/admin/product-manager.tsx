"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Plus, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatBDT } from "@/components/shared/price-display";

interface AdminProductRow {
  id: string;
  name: string;
  slug: string;
  sku: string;
  brandId: string;
  brandName: string;
  categoryId: string;
  categoryName: string;
  regularPrice: number;
  salePrice?: number | null;
  stockQuantity: number;
  lowStockThreshold: number;
  productSize: string;
  sizeVariants?: Array<{
    size: string;
    regularPrice: number;
    salePrice?: number | null;
    imageUrl?: string | null;
    imageUrls?: string[];
  }>;
  countryOfOrigin: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  benefits: string[];
  usageInstructions: string;
  skinTypes: string[];
  batchInformation?: string | null;
  images: Array<{ url: string; alt: string; order: number }>;
  isFeatured: boolean;
  isFlashSale?: boolean;
  isPublished: boolean;
  isArchived: boolean;
}

interface OptionItem {
  id: string;
  name: string;
}

export function ProductManager() {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [brands, setBrands] = useState<OptionItem[]>([]);
  const [categories, setCategories] = useState<OptionItem[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [csvErrors, setCsvErrors] = useState<Array<{ row: number; message: string }>>([]);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sku, setSku] = useState("");
  const [brandId, setBrandId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [productSize, setProductSize] = useState("");
  const [sizeVariants, setSizeVariants] = useState<
    Array<{ size: string; regularPrice: string; salePrice: string; imageUrlsText: string }>
  >([]);
  const [countryOfOrigin, setCountryOfOrigin] = useState("USA");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [usageInstructions, setUsageInstructions] = useState("");
  const [imageUrlsText, setImageUrlsText] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isFlashSale, setIsFlashSale] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const loadData = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status !== "all") params.set("status", status);

    const [pRes, bRes, cRes] = await Promise.all([
      fetch(`/api/products?${params.toString()}`),
      fetch("/api/brands"),
      fetch("/api/categories"),
    ]);

    if (pRes.ok) {
      const pData = (await pRes.json()) as { products: AdminProductRow[] };
      setProducts(pData.products);
    }
    if (bRes.ok) {
      const bData = (await bRes.json()) as { brands: OptionItem[] };
      setBrands(bData.brands);
    }
    if (cRes.ok) {
      const cData = (await cRes.json()) as { categories: OptionItem[] };
      setCategories(cData.categories);
    }
    setLoading(false);
  }, [q, status]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status !== "all") params.set("status", status);

    Promise.all([
      fetch(`/api/products?${params.toString()}`).then((r) =>
        r.ok ? (r.json() as Promise<{ products: AdminProductRow[] }>) : null
      ),
      fetch("/api/brands").then((r) =>
        r.ok ? (r.json() as Promise<{ brands: OptionItem[] }>) : null
      ),
      fetch("/api/categories").then((r) =>
        r.ok ? (r.json() as Promise<{ categories: OptionItem[] }>) : null
      ),
    ])
      .then(([pData, bData, cData]) => {
        if (!active) return;
        if (pData) setProducts(pData.products);
        if (bData) setBrands(bData.brands);
        if (cData) setCategories(cData.categories);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    async function handleProductImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/uploads", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          toast.error(data.error ?? `Failed to upload ${file.name}`);
          continue;
        }
        uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        setImageUrlsText((prev) => {
          const existing = prev.trim();
          return existing
            ? `${existing}\n${uploadedUrls.join("\n")}`
            : uploadedUrls.join("\n");
        });
        toast.success(`Uploaded ${uploadedUrls.length} image(s).`);
      }
    } finally {
      setUploadingImages(false);
    }
  }

  return () => {
      active = false;
    };
  }, [q, status]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setSku("");
    setBrandId(brands[0]?.id ?? "");
    setCategoryId(categories[0]?.id ?? "");
    setRegularPrice("");
    setSalePrice("");
    setStockQuantity("0");
    setProductSize("");
    setSizeVariants([]);
    setCountryOfOrigin("USA");
    setShortDescription("");
    setDescription("");
    setIngredients("");
    setUsageInstructions("");
    setImageUrlsText("");
    setIsFeatured(false);
    setIsFlashSale(false);
    setIsPublished(false);
  }

  function openEdit(p: AdminProductRow) {
    setEditingId(p.id);
    setName(p.name);
    setSlug(p.slug);
    setSku(p.sku);
    setBrandId(p.brandId);
    setCategoryId(p.categoryId);
    setRegularPrice(String(p.regularPrice));
    setSalePrice(p.salePrice ? String(p.salePrice) : "");
    setStockQuantity(String(p.stockQuantity));
    setProductSize(p.productSize);
    setSizeVariants(
      (p.sizeVariants ?? []).map((v) => ({
        size: v.size,
        regularPrice: String(v.regularPrice),
        salePrice: v.salePrice ? String(v.salePrice) : "",
        imageUrlsText: (v.imageUrls?.length ? v.imageUrls : v.imageUrl ? [v.imageUrl] : []).join("\n"),
      }))
    );
    setCountryOfOrigin(p.countryOfOrigin);
    setShortDescription(p.shortDescription);
    setDescription(p.description);
    setIngredients(p.ingredients);
    setUsageInstructions(p.usageInstructions);
    setImageUrlsText(p.images.map((i) => i.url).join("\n"));
    setIsFeatured(p.isFeatured);
    setIsFlashSale(Boolean(p.isFlashSale));
    setIsPublished(p.isPublished);
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const urls = imageUrlsText
        .split("\n")
        .map((u) => u.trim())
        .filter(Boolean);

      const payload = {
        name,
        slug:
          slug ||
          name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
        sku,
        brandId,
        categoryId,
        regularPrice: Number(regularPrice),
        salePrice: salePrice ? Number(salePrice) : null,
        stockQuantity: Number(stockQuantity),
        lowStockThreshold: 5,
        productSize,
        sizeVariants: sizeVariants
          .filter((v) => v.size.trim() && Number(v.regularPrice) > 0)
          .map((v) => {
            const urls = v.imageUrlsText
              .split("\n")
              .map((u) => u.trim())
              .filter(Boolean);
            return {
              size: v.size.trim(),
              regularPrice: Number(v.regularPrice),
              salePrice: v.salePrice ? Number(v.salePrice) : null,
              imageUrl: urls[0] ?? null,
              imageUrls: urls,
            };
          }),
        countryOfOrigin,
        shortDescription,
        description,
        ingredients,
        usageInstructions,
        images: urls.map((url, idx) => ({
          url,
          alt: name,
          order: idx,
        })),
        isFeatured,
        isFlashSale,
        isPublished,
      };

      const res = await fetch(
        editingId ? `/api/products/${editingId}` : "/api/products",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save product.");
        return;
      }

      toast.success(editingId ? "Product updated." : "Product created.");
      setDialogOpen(false);
      resetForm();
      await loadData();
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(p: AdminProductRow) {
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) {
      toast.success(p.isPublished ? "Product unpublished." : "Product published.");
      await loadData();
    }
  }

  async function archiveProduct(id: string) {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Product archived.");
      await loadData();
    } else {
      toast.error("Unable to archive product.");
    }
  }

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvErrors([]);

    const fd = new FormData();
    fd.append("file", file);

    const res = await fetch("/api/products/csv", {
      method: "POST",
      body: fd,
    });
    const data = (await res.json()) as {
      message?: string;
      error?: string;
      errors?: Array<{ row: number; message: string }>;
    };

    if (!res.ok) {
      toast.error(data.error ?? "CSV import failed.");
      if (data.errors) setCsvErrors(data.errors);
      return;
    }

    toast.success(data.message ?? "CSV imported.");
    await loadData();
  }

  async function handleProductImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/uploads", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          toast.error(data.error ?? `Failed to upload ${file.name}`);
          continue;
        }
        uploadedUrls.push(data.url);
      }

      if (uploadedUrls.length > 0) {
        setImageUrlsText((prev) => {
          const existing = prev.trim();
          return existing
            ? `${existing}\n${uploadedUrls.join("\n")}`
            : uploadedUrls.join("\n");
        });
        toast.success(`Uploaded ${uploadedUrls.length} image(s).`);
      }
    } finally {
      setUploadingImages(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            placeholder="Search name, SKU, slug..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-64 bg-card"
          />
          <Select value={status} onValueChange={(v) => setStatus(v ?? "all")}>
            <SelectTrigger className="w-40 bg-card">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Active</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<a href="/api/products/csv?template=1" download />}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            CSV Template
          </Button>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<a href="/api/products/csv" download />}
            className="gap-1.5"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-secondary">
            <Upload className="h-3.5 w-3.5" />
            Import CSV
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleCsvUpload}
              className="hidden"
            />
          </label>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger
              render={
                <Button onClick={resetForm} className="gap-1.5">
                  <Plus className="h-4 w-4" />
                  Add Product
                </Button>
              }
            />
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingId ? "Edit Product" : "Create Product"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Product Name</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Slug</Label>
                    <Input
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="auto-generated-if-empty"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>SKU</Label>
                    <Input
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Product Size(s) (comma-separated)</Label>
                    <Input
                      value={productSize}
                      onChange={(e) => setProductSize(e.target.value)}
                      placeholder="e.g. 30ml, 50ml, 100ml"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Brand</Label>
                    <Select
                      value={brandId}
                      onValueChange={(v) => setBrandId(v ?? "")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select brand">
                          {brands.find((b) => b.id === brandId)?.name ??
                            "Select brand"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {brands.map((b) => (
                          <SelectItem key={b.id} value={b.id}>
                            {b.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Select
                      value={categoryId}
                      onValueChange={(v) => setCategoryId(v ?? "")}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category">
                          {categories.find((c) => c.id === categoryId)?.name ??
                            "Select category"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Regular Price (BDT)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={regularPrice}
                      onChange={(e) => setRegularPrice(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Sale Price (BDT, optional)</Label>
                    <Input
                      type="number"
                      min={1}
                      value={salePrice}
                      onChange={(e) => setSalePrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Stock Quantity</Label>
                    <Input
                      type="number"
                      min={0}
                      value={stockQuantity}
                      onChange={(e) => setStockQuantity(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Country of Origin</Label>
                    <Input
                      value={countryOfOrigin}
                      onChange={(e) => setCountryOfOrigin(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2 rounded-lg border border-border/70 bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">
                        Size &amp; Price Variants (optional)
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Set different prices per size (e.g., 100ml = 250 BDT, 355ml = 500 BDT).
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSizeVariants((prev) => [
                          ...prev,
                          { size: "", regularPrice: "", salePrice: "", imageUrlsText: "" },
                        ])
                      }
                    >
                      + Add Size Price
                    </Button>
                  </div>
                  {sizeVariants.map((variant, idx) => (
                    <div
                      key={idx}
                      className="space-y-2 rounded-md border border-border/60 bg-background/60 p-2.5"
                    >
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
                        <Input
                          placeholder="Size (e.g. 100ml)"
                          value={variant.size}
                          onChange={(e) =>
                            setSizeVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, size: e.target.value } : item
                              )
                            )
                          }
                        />
                        <Input
                          type="number"
                          min={1}
                          placeholder="Regular Price (BDT)"
                          value={variant.regularPrice}
                          onChange={(e) =>
                            setSizeVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, regularPrice: e.target.value }
                                  : item
                              )
                            )
                          }
                        />
                        <Input
                          type="number"
                          min={1}
                          placeholder="Sale Price (optional)"
                          value={variant.salePrice}
                          onChange={(e) =>
                            setSizeVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, salePrice: e.target.value }
                                  : item
                              )
                            )
                          }
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setSizeVariants((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                        <textarea
                          rows={2}
                          placeholder="Variant Image URLs (one per line, optional)"
                          value={variant.imageUrlsText}
                          onChange={(e) =>
                            setSizeVariants((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, imageUrlsText: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="flex-1 rounded-md border border-input bg-background px-3 py-1.5 text-xs"
                        />
                        <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent">
                          Upload Images
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={async (e) => {
                              const files = e.target.files;
                              if (!files?.length) return;
                              const uploaded: string[] = [];
                              for (const file of Array.from(files)) {
                                const fd = new FormData();
                                fd.append("file", file);
                                const res = await fetch("/api/uploads", {
                                  method: "POST",
                                  body: fd,
                                });
                                if (res.ok) {
                                  const data = (await res.json()) as { url?: string };
                                  if (data.url) uploaded.push(data.url);
                                }
                              }
                              if (uploaded.length > 0) {
                                setSizeVariants((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? {
                                          ...item,
                                          imageUrlsText: [
                                            item.imageUrlsText.trim(),
                                            ...uploaded,
                                          ]
                                            .filter(Boolean)
                                            .join("\n"),
                                        }
                                      : item
                                  )
                                );
                                toast.success(`Uploaded ${uploaded.length} image(s) for ${variant.size || "variant"}.`);
                              } else {
                                toast.error("Failed to upload variant image(s).");
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <Label>Short Description</Label>
                  <Input
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    required
                    minLength={5}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Full Description</Label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    minLength={10}
                    rows={3}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Ingredients (optional)</Label>
                  <Input
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Usage Instructions (optional)</Label>
                  <Input
                    value={usageInstructions}
                    onChange={(e) => setUsageInstructions(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Label>Image URLs (one URL per line, ordered)</Label>
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 text-xs font-medium hover:bg-secondary">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImages ? "Uploading..." : "Upload Image(s)"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={uploadingImages}
                        onChange={handleProductImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    value={imageUrlsText}
                    onChange={(e) => setImageUrlsText(e.target.value)}
                    required
                    rows={3}
                    placeholder="https://... or click Upload Image(s)"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-5 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                    />
                    Published
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                    />
                    Featured (Hot Sale)
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isFlashSale}
                      onChange={(e) => setIsFlashSale(e.target.checked)}
                    />
                    Flash Sale
                  </label>
                </div>

                <Button type="submit" disabled={saving} className="w-full">
                  {saving ? "Saving..." : "Save Product"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {csvErrors.length > 0 && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              CSV Import Validation Errors
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {csvErrors.map((err, idx) => (
              <p key={idx}>
                Row {err.row}: {err.message}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <p className="p-6 text-sm text-muted-foreground">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No products found. Create a brand &amp; category first, then add a
              product.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/40 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {p.brandName} &middot; {p.categoryName}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                      <td className="px-4 py-3">
                        {formatBDT(p.salePrice ?? p.regularPrice)}
                      </td>
                      <td className="px-4 py-3">{p.stockQuantity}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <Badge
                            variant={p.isPublished ? "default" : "secondary"}
                          >
                            {p.isArchived
                              ? "Archived"
                              : p.isPublished
                                ? "Published"
                                : "Draft"}
                          </Badge>
                          {p.isFlashSale && (
                            <Badge variant="outline">Flash Sale</Badge>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const res = await fetch(`/api/products/${p.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  isFlashSale: !p.isFlashSale,
                                }),
                              });
                              if (res.ok) {
                                toast.success(
                                  p.isFlashSale
                                    ? "Removed from Flash Sale."
                                    : "Added to Flash Sale."
                                );
                                await loadData();
                              }
                            }}
                          >
                            {p.isFlashSale ? "End Flash" : "Flash Sale"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(p)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => togglePublish(p)}
                          >
                            {p.isPublished ? "Unpublish" : "Publish"}
                          </Button>
                          <ConfirmDialog
                            trigger={
                              <Button size="sm" variant="destructive">
                                Archive
                              </Button>
                            }
                            title="Archive product?"
                            description={`"${p.name}" will be unpublished and hidden from the storefront.`}
                            confirmLabel="Archive"
                            destructive
                            onConfirm={() => archiveProduct(p.id)}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
