"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminSettingsPage() {
  const [insideDhaka, setInsideDhaka] = useState("70");
  const [outsideDhaka, setOutsideDhaka] = useState("130");
  const [freeThreshold, setFreeThreshold] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{
              insideDhakaCharge: number;
              outsideDhakaCharge: number;
              freeShippingThreshold: number | null;
              whatsappNumber: string;
              supportEmail: string;
            }>)
          : null
      )
      .then((d) => {
        if (!active || !d) return;
        setInsideDhaka(String(d.insideDhakaCharge));
        setOutsideDhaka(String(d.outsideDhakaCharge));
        setFreeThreshold(
          d.freeShippingThreshold ? String(d.freeShippingThreshold) : ""
        );
        setWhatsappNumber(d.whatsappNumber ?? "");
        setSupportEmail(d.supportEmail ?? "");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          insideDhakaCharge: Number(insideDhaka),
          outsideDhakaCharge: Number(outsideDhaka),
          freeShippingThreshold: freeThreshold ? Number(freeThreshold) : null,
          whatsappNumber,
          supportEmail,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to save settings.");
        return;
      }
      toast.success("Settings saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-medium">Store Settings</h1>
        <a
          href="/admin/dashboard"
          className="text-sm underline underline-offset-4"
        >
          &larr; Dashboard
        </a>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Shipping &amp; Support Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Inside Dhaka (BDT)</Label>
                <Input
                  type="number"
                  min={0}
                  value={insideDhaka}
                  onChange={(e) => setInsideDhaka(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Outside Dhaka (BDT)</Label>
                <Input
                  type="number"
                  min={0}
                  value={outsideDhaka}
                  onChange={(e) => setOutsideDhaka(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Free Shipping Over (BDT)</Label>
                <Input
                  type="number"
                  min={1}
                  value={freeThreshold}
                  onChange={(e) => setFreeThreshold(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>WhatsApp Contact Number</Label>
                <Input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+880..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Support Email</Label>
                <Input
                  type="email"
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  placeholder="support@veloura.com"
                />
              </div>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
