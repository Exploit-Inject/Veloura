"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProfileFormProps {
  initialName: string;
  initialPhone: string;
  email: string;
  onProfileUpdated?: (updated: { name: string; phone: string }) => void;
}

export function ProfileForm({
  initialName,
  initialPhone,
  email,
  onProfileUpdated,
}: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setMessage({
          type: "error",
          text: data.error ?? "Failed to update profile",
        });
        return;
      }

      setMessage({ type: "success", text: "Profile updated successfully." });
      onProfileUpdated?.({ name: name.trim(), phone: phone.trim() });
      router.refresh();
    } catch {
      setMessage({
        type: "error",
        text: "Network error while updating profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} disabled />
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+880 1XXX-XXXXXX"
        />
      </div>
      {message && (
        <p
          className={
            message.type === "success"
              ? "text-sm text-emerald-600"
              : "text-sm text-destructive"
          }
        >
          {message.text}
        </p>
      )}
      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
