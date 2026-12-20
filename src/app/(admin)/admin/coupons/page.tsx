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

interface CouponRow {
  id: string;
  code: string;
  discountType: string;
  discountValue: number;
  usedCount: number;
  isActive: boolean;
  expirationDate: string;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [startDate, setStartDate] = useState("");
  const [expirationDate, setExpirationDate] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/coupons")
      .then((r) => (r.ok ? (r.json() as Promise<{ coupons: CouponRow[] }>) : null))
      .then((d) => {
        if (active && d) setCoupons(d.coupons);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        discountType,
        discountValue: Number(discountValue),
        minimumOrderAmount: Number(minOrder),
        startDate,
        expirationDate,
        isActive: true,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to create coupon.");
      return;
    }
    toast.success("Coupon created.");
    setCode("");
    const refreshed = await fetch("/api/coupons");
    if (refreshed.ok) {
      setCoupons(((await refreshed.json()) as { coupons: CouponRow[] }).coupons);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Coupons &amp; Discounts</h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Coupon</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Code</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="VOLERIO10"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={discountType}
                onValueChange={(v) => setDiscountType(v ?? "PERCENTAGE")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                  <SelectItem value="FIXED">Fixed (BDT)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Value</Label>
              <Input
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Min Order (BDT)</Label>
              <Input
                type="number"
                min={0}
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Expiration Date</Label>
              <Input
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit">Create Coupon</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="divide-y divide-border p-4 text-sm">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-mono font-semibold">{c.code}</span>{" "}
                <span className="text-muted-foreground">
                  ({c.discountType}: {c.discountValue})
                </span>
              </div>
              <Badge variant={c.isActive ? "default" : "secondary"}>
                Used: {c.usedCount}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
