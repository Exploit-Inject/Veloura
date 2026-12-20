"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  isPublished: boolean;
}

const PRESET_CATEGORIES = [
  "Orders & Payment",
  "Delivery & Shipping",
  "Products & Authenticity",
  "Returns & Refunds",
  "General",
];

export function FaqManager() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [category, setCategory] = useState("Orders & Payment");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);

  async function refreshFaqs() {
    const res = await fetch("/api/faqs?scope=admin");
    if (!res.ok) return;
    const data = (await res.json()) as { faqs: FaqItem[] };
    setFaqs(data.faqs);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/faqs?scope=admin")
      .then((res) => (res.ok ? (res.json() as Promise<{ faqs: FaqItem[] }>) : null))
      .then((data) => {
        if (!active) return;
        if (data) setFaqs(data.faqs);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setQuestion("");
    setAnswer("");
    setCategory("Orders & Payment");
    setSortOrder(String(faqs.length + 1));
    setIsPublished(true);
  }

  function startEdit(item: FaqItem) {
    setEditingId(item.id);
    setQuestion(item.question);
    setAnswer(item.answer);
    setCategory(item.category);
    setSortOrder(String(item.sortOrder));
    setIsPublished(item.isPublished);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        question,
        answer,
        category,
        sortOrder: Number(sortOrder) || 0,
        isPublished,
      };
      const url = editingId ? `/api/faqs/${editingId}` : "/api/faqs";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save FAQ");
        return;
      }
      toast.success(editingId ? "FAQ updated" : "FAQ created");
      resetForm();
      await refreshFaqs();
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: FaqItem) {
    const res = await fetch(`/api/faqs/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    if (!res.ok) {
      toast.error("Failed to update status");
      return;
    }
    setFaqs((prev) =>
      prev.map((f) =>
        f.id === item.id ? { ...f, isPublished: !item.isPublished } : f
      )
    );
    toast.success(item.isPublished ? "Moved to draft" : "Published");
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/faqs/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete FAQ");
      return;
    }
    setFaqs((prev) => prev.filter((f) => f.id !== id));
    if (editingId === id) resetForm();
    toast.success("FAQ deleted");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="h-4 w-4" />
            {editingId ? "Edit FAQ" : "Add New FAQ"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="faq-category">Category</Label>
                <Input
                  id="faq-category"
                  list="faq-categories-list"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Orders & Payment"
                  required
                />
                <datalist id="faq-categories-list">
                  {PRESET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="faq-order">Display Order</Label>
                <Input
                  id="faq-order"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="faq-question">Question</Label>
              <Input
                id="faq-question"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., How can I track my order?"
                required
                minLength={5}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="faq-answer">Answer</Label>
              <textarea
                id="faq-answer"
                rows={4}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Write a clear, easy-to-read answer for customers..."
                required
                minLength={5}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-border"
              />
              Publish on Storefront FAQ Page
            </label>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update FAQ" : "Add FAQ"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Configured FAQs ({faqs.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading FAQs...</p>
          ) : faqs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No FAQs configured yet. Add one above.
            </p>
          ) : (
            faqs.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{item.category}</Badge>
                    <Badge variant={item.isPublished ? "default" : "secondary"}>
                      {item.isPublished ? "Published" : "Draft"}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Order #{item.sortOrder}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {item.question}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => startEdit(item)}
                  >
                    <Pencil className="mr-1.5 h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleTogglePublish(item)}
                  >
                    {item.isPublished ? "Unpublish" : "Publish"}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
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
