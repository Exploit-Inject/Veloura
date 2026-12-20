"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatBDT } from "@/components/shared/price-display";

interface ReportSummary {
  totalOrders: number;
  deliveredCount: number;
  cancelledCount: number;
  totalOrderValue: number;
  collectedRevenue: number;
  pendingCollection: number;
}

export default function AdminReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<ReportSummary | null>(null);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    fetch(`/api/reports?${params.toString()}`)
      .then((r) => (r.ok ? (r.json() as Promise<ReportSummary>) : null))
      .then((d) => {
        if (active && d) setReport(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [from, to]);

  const exportParams = new URLSearchParams({ export: "csv" });
  if (from) exportParams.set("from", from);
  if (to) exportParams.set("to", to);
  const exportHref = `/api/reports?${exportParams.toString()}`;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-medium">
          Sales &amp; COD Revenue Reports
        </h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label>From Date</Label>
          <Input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="bg-card"
          />
        </div>
        <div className="space-y-1.5">
          <Label>To Date</Label>
          <Input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="bg-card"
          />
        </div>
        <Button
          variant="outline"
          nativeButton={false}
          render={<a href={exportHref} download />}
          className="gap-1.5"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {report && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Collected COD Revenue (Paid)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {formatBDT(report.collectedRevenue)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Active Order Value (Excl. Cancelled)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {formatBDT(report.totalOrderValue)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Pending Collection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {formatBDT(report.pendingCollection)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Total Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {report.totalOrders}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Delivered
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {report.deliveredCount}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase text-muted-foreground">
                Cancelled
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-serif text-2xl font-semibold">
                {report.cancelledCount}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
