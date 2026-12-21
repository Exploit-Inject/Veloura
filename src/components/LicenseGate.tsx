"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export default function LicenseGate({
  initialError = "",
  isBlocked = false,
  companyName = "Volerio",
}: {
  initialError?: string;
  isBlocked?: boolean;
  companyName?: string;
}) {
  const router = useRouter();
  const [licenseKey, setLicenseKey] = useState("");
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ license_key: licenseKey }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(data.message || "License activated!");
        router.refresh();
        window.location.reload();
      } else {
        setError(data.message || "Activation failed.");
        toast.error(data.message || "Activation failed.");
      }
    } catch {
      setError("Network error contacting licensing server.");
      toast.error("Network error contacting licensing server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5 text-[#f3f4f6]"
      style={{
        background: "radial-gradient(circle at top right, #1e1b4b, #0b0f19)",
      }}
    >
      <div
        className="w-full max-w-[520px] rounded-3xl p-8 sm:p-10 text-center border border-white/10 shadow-2xl"
        style={{
          background: "rgba(17, 24, 39, 0.72)",
          backdropFilter: "blur(16px)",
        }}
      >
        <div
          className="w-[70px] h-[70px] rounded-[20px] mx-auto mb-6 flex items-center justify-center shadow-lg"
          style={{
            background: "linear-gradient(135deg, #3b82f6, #4f46e5)",
            boxShadow: "0 8px 24px rgba(59, 130, 246, 0.3)",
          }}
        >
          <ShieldCheck className="w-9 h-9 text-white" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
          {isBlocked ? "License Suspended / Invalid" : "License Activation Required"}
        </h1>
        <p className="text-sm text-[#9ca3af] mb-6 leading-relaxed">
          Enter your valid <strong className="text-white">{companyName}</strong> license key to
          unlock this application.
        </p>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs sm:text-sm text-left flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleActivate} className="space-y-4 text-left">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#9ca3af] mb-2">
              License Key
            </label>
            <input
              type="text"
              required
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              placeholder="XXXX-XXXX-XXXX-XXXX"
              className="w-full px-4 py-3.5 rounded-xl bg-[#0b0f19]/80 border border-white/10 text-white font-mono text-sm tracking-wider focus:outline-none focus:border-[#3b82f6]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl font-semibold text-white transition-all cursor-pointer disabled:opacity-60"
            style={{
              background: "linear-gradient(135deg, #3b82f6, #2563eb)",
              boxShadow: "0 6px 20px rgba(37, 99, 235, 0.35)",
            }}
          >
            {loading ? "Verifying License..." : "Activate License"}
          </button>
        </form>

        <p className="mt-6 text-xs text-[#9ca3af]">
          Protected by Exploit-Inject Central Licensing System
        </p>
      </div>
    </div>
  );
}
