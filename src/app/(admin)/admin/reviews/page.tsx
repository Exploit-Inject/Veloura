"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ReviewRow {
  id: string;
  productName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  status: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews")
      .then((r) => (r.ok ? (r.json() as Promise<{ reviews: ReviewRow[] }>) : null))
      .then((d) => {
        if (active && d) setReviews(d.reviews);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function moderate(id: string, status: "APPROVED" | "REJECTED") {
    const res = await fetch(`/api/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      toast.success(`Review ${status.toLowerCase()}.`);
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Review Moderation</h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-sm">
          {reviews.length === 0 ? (
            <p className="text-muted-foreground">No reviews submitted yet.</p>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3"
              >
                <div className="space-y-1">
                  <p className="font-medium">
                    {r.productName} &middot; {r.rating}/5{" "}
                    {r.isVerifiedPurchase && (
                      <Badge variant="secondary">Verified</Badge>
                    )}
                  </p>
                  <p className="text-muted-foreground">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{r.status}</Badge>
                  <Button
                    size="sm"
                    onClick={() => moderate(r.id, "APPROVED")}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => moderate(r.id, "REJECTED")}
                  >
                    Reject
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
