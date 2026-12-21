"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Database,
  Gauge,
  Rocket,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

interface EnvCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export default function InstallPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [installed, setInstalled] = useState<boolean | null>(null);
  const [hasServerMongoUri, setHasServerMongoUri] = useState(false);
  const [checks, setChecks] = useState<EnvCheck[]>([]);
  const [testingDb, setTestingDb] = useState(false);
  const [installing, setInstalling] = useState(false);

  const [form, setForm] = useState({
    mongodb_uri: "",
    db_name: "volerio",
    app_url: "http://localhost:3000",
    license_key: "",
    company_name: "Volerio",
    admin_name: "Volerio Super Admin",
    admin_email: "admin@volerio.com",
    admin_password: "",
  });

  useEffect(() => {
    fetch("/api/install")
      .then((r) => r.json())
      .then((d) => {
        setInstalled(Boolean(d.installed));
        setHasServerMongoUri(Boolean(d.hasServerMongoUri));
        setChecks(Array.isArray(d.checks) ? d.checks : []);
        setForm((prev) => ({
          ...prev,
          db_name: d.defaultDbName || prev.db_name,
          app_url:
            typeof window !== "undefined"
              ? window.location.origin
              : d.defaultAppUrl || prev.app_url,
        }));
      })
      .catch(() => setInstalled(false));
  }, []);

  const allChecksPassed = checks.length > 0 && checks.every((c) => c.passed);

  const handleTestDb = async () => {
    setTestingDb(true);
    try {
      const res = await fetch("/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "test_db",
          mongodb_uri: form.mongodb_uri,
          db_name: form.db_name,
        }),
      });
      const data = await res.json();
      if (data.success) toast.success(data.message);
      else toast.error(data.message);
    } catch {
      toast.error("Failed to test database connection.");
    } finally {
      setTestingDb(false);
    }
  };

  const handleInstall = async (e: React.FormEvent) => {
    e.preventDefault();
    setInstalling(true);
    try {
      const res = await fetch("/api/install", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "install", ...form }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Installation completed successfully!");
        setStep(3);
      } else {
        toast.error(data.message || "Installation failed.");
      }
    } catch {
      toast.error("Network error during installation.");
    } finally {
      setInstalling(false);
    }
  };

  if (installed === null) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)" }}
      >
        <div className="text-sm font-semibold text-slate-500">
          Checking environment &amp; installation status...
        </div>
      </div>
    );
  }

  if (installed && step !== 3) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-6"
        style={{ background: "linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)" }}
      >
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-xl">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Already Installed</h1>
          <p className="text-sm text-slate-500 mb-6">
            The installer is locked by <code>installed.lock</code> for security.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
            >
              Go to Storefront
            </Link>
            <Link
              href="/admin/login"
              className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
            >
              Admin Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center py-10 px-4"
      style={{ background: "linear-gradient(135deg, #f0fdfa 0%, #e0f2fe 100%)" }}
    >
      <div className="w-full max-w-[1040px] rounded-3xl shadow-2xl bg-white/95 backdrop-blur-md overflow-hidden border border-white/80 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Sidebar Pane (Matching Cleaning-service split wizard) */}
        <div
          className="lg:col-span-4 text-white p-8 sm:p-10 flex flex-col justify-between"
          style={{
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #0284c7 145%)",
          }}
        >
          <div>
            <div className="w-14 h-14 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center mb-5">
              <Sparkles className="w-7 h-7 text-sky-300" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Volerio</h1>
            <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
              Professional Installation Wizard for your Next.js, MongoDB &amp; BetterAuth E-Commerce Platform.
            </p>

            <ul className="mt-8 space-y-5 list-none p-0">
              <li className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <Database className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h6 className="text-sm font-bold text-white m-0">MongoDB Atlas Ready</h6>
                  <p className="text-xs text-white/70 m-0 mt-0.5">
                    Live connection verification &amp; store settings initialization.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h6 className="text-sm font-bold text-white m-0">RSA-2048 Licensing</h6>
                  <p className="text-xs text-white/70 m-0 mt-0.5">
                    Cryptographically signed license activation bound to your domain.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
                  <Gauge className="w-4 h-4 text-sky-300" />
                </div>
                <div>
                  <h6 className="text-sm font-bold text-white m-0">SUPER_ADMIN Bootstrap</h6>
                  <p className="text-xs text-white/70 m-0 mt-0.5">
                    Configures .env, BetterAuth Super Admin, and security lock.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="pt-6 border-t border-white/10 text-xs text-white/60">
            &copy; 2026 Volerio Platform Installer
          </div>
        </div>

        {/* Right Content Pane */}
        <div className="lg:col-span-8 p-6 sm:p-10">
          {/* 3-Step Indicators */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 mb-8">
            {[
              { num: 1, label: "System Check" },
              { num: 2, label: "Configuration" },
              { num: 3, label: "Finish" },
            ].map((s, idx) => {
              const isCompleted = step > s.num;
              const isActive = step === s.num;
              return (
                <React.Fragment key={s.num}>
                  <div
                    className={`flex items-center gap-2 text-xs sm:text-sm font-semibold ${
                      isCompleted
                        ? "text-emerald-600"
                        : isActive
                        ? "text-sky-600"
                        : "text-slate-400"
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                        isCompleted
                          ? "bg-emerald-600"
                          : isActive
                          ? "bg-sky-600"
                          : "bg-slate-300"
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </span>
                    <span className="hidden sm:inline">{s.label}</span>
                  </div>
                  {idx < 2 && <div className="h-[2px] flex-1 mx-3 bg-slate-200" />}
                </React.Fragment>
              );
            })}
          </div>

          {/* Step 1: System Check */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">
                  Server Environment Check
                </h2>
                <p className="text-sm text-slate-500">
                  Verifying Node.js runtime, cryptographic support, and storage permissions.
                </p>
              </div>

              <div className="space-y-3">
                {checks.map((c, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/70"
                  >
                    <div className="flex items-center gap-3">
                      {c.passed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                      )}
                      <span className="text-sm font-semibold text-slate-800">{c.label}</span>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        c.passed
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {c.detail}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  disabled={!allChecksPassed}
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer"
                >
                  Continue to Configuration <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Configuration */}
          {step === 2 && (
            <form onSubmit={handleInstall} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-1">
                  Database, License &amp; Super Admin Setup
                </h2>
                <p className="text-sm text-slate-500">
                  Provide your MongoDB URI, License Key, and initial SUPER_ADMIN credentials.
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    MongoDB Connection
                  </span>
                  <button
                    type="button"
                    onClick={handleTestDb}
                    disabled={testingDb}
                    className="text-xs font-semibold text-sky-600 hover:underline cursor-pointer"
                  >
                    {testingDb ? "Testing..." : "Test Connection"}
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    MongoDB URI {hasServerMongoUri ? "(Optional — Server Env Configured)" : "*"}
                  </label>
                  <input
                    type="text"
                    required={!hasServerMongoUri}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-mono text-xs text-slate-900 focus:outline-none focus:border-sky-500"
                    placeholder={
                      hasServerMongoUri
                        ? "Using server MONGODB_URI (or paste a new one to override)"
                        : "mongodb+srv://user:pass@cluster.mongodb.net/..."
                    }
                    value={form.mongodb_uri}
                    onChange={(e) => setForm({ ...form, mongodb_uri: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Database Name
                    </label>
                    <input
                      type="text"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      value={form.db_name}
                      onChange={(e) => setForm({ ...form, db_name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Application URL *
                    </label>
                    <input
                      type="url"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                      value={form.app_url}
                      onChange={(e) => setForm({ ...form, app_url: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    License Key *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white font-mono text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    placeholder="XXXX-XXXX-XXXX-XXXX"
                    value={form.license_key}
                    onChange={(e) => setForm({ ...form, license_key: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Store / Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Super Admin Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    value={form.admin_name}
                    onChange={(e) => setForm({ ...form, admin_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Super Admin Email *
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    value={form.admin_email}
                    onChange={(e) => setForm({ ...form, admin_email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Password (8+ chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-sky-500"
                    value={form.admin_password}
                    onChange={(e) => setForm({ ...form, admin_password: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={installing}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
                >
                  {installing ? "Installing..." : "Install & Activate"}
                  <Rocket className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Finish */}
          {step === 3 && (
            <div className="text-center py-6 space-y-6">
              <div className="w-20 h-20 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">
                  Installation Complete!
                </h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Your database is configured, license is activated, and{" "}
                  <code>installed.lock</code> has been created.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left max-w-md mx-auto text-sm space-y-2">
                <div>
                  <strong>Store Name:</strong> {form.company_name}
                </div>
                <div>
                  <strong>Super Admin Email:</strong> {form.admin_email}
                </div>
                <div>
                  <strong>Admin Login:</strong> /admin/login
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/"
                  className="px-7 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition"
                >
                  Visit Storefront
                </Link>
                <Link
                  href="/admin/login"
                  className="px-7 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition"
                >
                  Open Admin Panel
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
