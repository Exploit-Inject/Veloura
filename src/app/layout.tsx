import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import fs from "node:fs";
import path from "node:path";
import { Cormorant_Garamond, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { getPublicStoreSettings } from "@/lib/services/store-settings";
import { checkLicense, getRequestDomain } from "@/lib/license";
import LicenseGate from "@/components/LicenseGate";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-veloura-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-veloura-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicStoreSettings();
  return {
    title: {
      default: settings.companyName,
      template: `%s | ${settings.companyName}`,
    },
    description: "Premium Beauty & Cosmetics E-commerce Platform.",
    icons: {
      icon: settings.faviconUrl || "/icon.svg",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let licenseValid = true;
  let licenseError = "";
  let licenseBlocked = false;
  let companyName = "Volerio";

  if (process.env.NEXT_PHASE !== "phase-production-build") {
    const hdrs = await headers();
    const pathname = hdrs.get("x-pathname") || "";
    let lockExists = fs.existsSync(path.join(process.cwd(), "installed.lock"));

    if (!lockExists && process.env.MONGODB_URI) {
      try {
        const { getDatabase } = await import("@/lib/mongodb");
        const db = await getDatabase();
        const flag = await db.collection("site_settings").findOne({ key: "installed" });
        if (flag?.installedAt) {
          lockExists = true;
        } else {
          const existingUser = await db
            .collection("users")
            .findOne({}, { projection: { _id: 1 } });
          if (existingUser) {
            lockExists = true;
          }
        }
      } catch {
        // ignore
      }
    }

    if (!lockExists && pathname !== "/install") {
      redirect("/install");
    }

    if (pathname !== "/install") {
      try {
        const domain = getRequestDomain(hdrs);
        const res = await checkLicense(domain);
        licenseValid = res.valid;
        licenseError = res.error || "";
        licenseBlocked = Boolean(res.isBlocked);
        if (!licenseValid) {
          const settings = await getPublicStoreSettings().catch(() => ({ companyName: "Volerio" }));
          companyName = settings.companyName || "Volerio";
        }
      } catch {
        // Allow static prerendering when headers() is unavailable
      }
    }
  }

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${cormorantGaramond.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        {licenseValid ? (
          children
        ) : (
          <LicenseGate
            initialError={licenseError}
            isBlocked={licenseBlocked}
            companyName={companyName}
          />
        )}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
