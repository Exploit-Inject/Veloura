"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { DistrictSelect } from "@/components/shared/district-select";

export default function AdminSettingsPage() {
  const [companyName, setCompanyName] = useState("Volerio");
  const [logoUrl, setLogoUrl] = useState("/images/logo/logo.png");
  const [faviconUrl, setFaviconUrl] = useState("/icon.svg");
  const [baseDistrict, setBaseDistrict] = useState("Dhaka");
  const [insideDhaka, setInsideDhaka] = useState("70");
  const [outsideDhaka, setOutsideDhaka] = useState("130");
  const [freeThreshold, setFreeThreshold] = useState("");
  const [showDeliveryChargeOnProduct, setShowDeliveryChargeOnProduct] =
    useState(true);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/settings")
      .then((r) =>
        r.ok
          ? (r.json() as Promise<{
              companyName?: string;
              logoUrl?: string;
              faviconUrl?: string;
              baseDistrict?: string;
              insideDhakaCharge: number;
              outsideDhakaCharge: number;
              freeShippingThreshold: number | null;
              showDeliveryChargeOnProduct?: boolean;
              whatsappNumber: string;
              supportEmail: string;
              instagramUrl: string;
              facebookUrl: string;
              tiktokUrl: string;
              youtubeUrl: string;
            }>)
          : null
      )
      .then((d) => {
        if (!active || !d) return;
        setCompanyName(d.companyName?.trim() || "Volerio");
        setLogoUrl(d.logoUrl?.trim() || "/images/logo/logo.png");
        setFaviconUrl(d.faviconUrl?.trim() || "/icon.svg");
        setBaseDistrict(d.baseDistrict?.trim() || "Dhaka");
        setInsideDhaka(String(d.insideDhakaCharge));
        setOutsideDhaka(String(d.outsideDhakaCharge));
        setFreeThreshold(
          d.freeShippingThreshold ? String(d.freeShippingThreshold) : ""
        );
        setShowDeliveryChargeOnProduct(
          d.showDeliveryChargeOnProduct ?? true
        );
        setWhatsappNumber(d.whatsappNumber ?? "");
        setSupportEmail(d.supportEmail ?? "");
        setInstagramUrl(d.instagramUrl ?? "");
        setFacebookUrl(d.facebookUrl ?? "");
        setTiktokUrl(d.tiktokUrl ?? "");
        setYoutubeUrl(d.youtubeUrl ?? "");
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
          companyName: companyName.trim() || "Volerio",
          logoUrl: logoUrl.trim() || "/images/logo/logo.png",
          faviconUrl: faviconUrl.trim() || "/icon.svg",
          baseDistrict: baseDistrict.trim() || "Dhaka",
          insideDhakaCharge: Number(insideDhaka),
          outsideDhakaCharge: Number(outsideDhaka),
          freeShippingThreshold: freeThreshold ? Number(freeThreshold) : null,
          showDeliveryChargeOnProduct,
          whatsappNumber,
          supportEmail,
          instagramUrl,
          facebookUrl,
          tiktokUrl,
          youtubeUrl,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to save settings. Check that URLs are valid.");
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
          <CardTitle>Company, Shipping, Support &amp; Social Media Links</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Volerio"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Website Logo</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="/images/logo/logo.png"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-xs font-medium hover:bg-accent">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/uploads", {
                          method: "POST",
                          body: fd,
                        });
                        if (res.ok) {
                          const data = (await res.json()) as { url?: string };
                          if (data.url) {
                            setLogoUrl(data.url);
                            toast.success("Logo uploaded. Click Save Settings to apply.");
                          }
                        } else {
                          toast.error("Failed to upload logo.");
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Browser Tab Icon (Favicon)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={faviconUrl}
                    onChange={(e) => setFaviconUrl(e.target.value)}
                    placeholder="/icon.svg"
                  />
                  <label className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-3 py-2 text-xs font-medium hover:bg-accent">
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/uploads", {
                          method: "POST",
                          body: fd,
                        });
                        if (res.ok) {
                          const data = (await res.json()) as { url?: string };
                          if (data.url) {
                            setFaviconUrl(data.url);
                            toast.success("Favicon uploaded. Click Save Settings to apply.");
                          }
                        } else {
                          toast.error("Failed to upload favicon.");
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Base Delivery District (Your Store Location)</Label>
              <DistrictSelect
                value={baseDistrict}
                onChange={setBaseDistrict}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Inside {baseDistrict || "Base District"} (BDT)</Label>
                <Input
                  type="number"
                  min={0}
                  value={insideDhaka}
                  onChange={(e) => setInsideDhaka(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Outside {baseDistrict || "Base District"} (BDT)</Label>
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

            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={showDeliveryChargeOnProduct}
                onChange={(e) =>
                  setShowDeliveryChargeOnProduct(e.target.checked)
                }
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span>Show delivery charge estimate on product pages</span>
            </label>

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
                  placeholder="support@volerio.com"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Instagram URL</Label>
                <Input
                  type="url"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/volerio"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Facebook URL</Label>
                <Input
                  type="url"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="https://facebook.com/volerio"
                />
              </div>
              <div className="space-y-1.5">
                <Label>TikTok URL</Label>
                <Input
                  type="url"
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="https://tiktok.com/@volerio"
                />
              </div>
              <div className="space-y-1.5">
                <Label>YouTube URL</Label>
                <Input
                  type="url"
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://youtube.com/@volerio"
                />
              </div>
            </div>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Admin Password</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (newPassword.length < 8) {
                toast.error("New password must be at least 8 characters.");
                return;
              }
              if (newPassword !== confirmPassword) {
                toast.error("New passwords do not match.");
                return;
              }
              setChangingPassword(true);
              try {
                const { error } = await authClient.changePassword({
                  currentPassword,
                  newPassword,
                  revokeOtherSessions: true,
                });
                if (error) {
                  toast.error(error.message ?? "Failed to change password.");
                  return;
                }
                toast.success("Password updated successfully.");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
              } finally {
                setChangingPassword(false);
              }
            }}
            className="space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Current Password</Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>New Password</Label>
                <Input
                  type="password"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Confirm New Password</Label>
                <Input
                  type="password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <Button type="submit" disabled={changingPassword}>
              {changingPassword ? "Updating..." : "Update Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
