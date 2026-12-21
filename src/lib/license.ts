import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const PRIMARY_API_URL =
  process.env.LICENSE_API_URL || "https://license.exploitinject.dev/api/verify";
const FALLBACK_API_URL = "https://exploitinjectlicense.infinityfree.me/api/verify.php";
const PRODUCT_SLUG = process.env.LICENSE_PRODUCT_SLUG || "volerio";

const PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAtFQySUD6XK4RcrDVRN5N
Iqnq9OGM6DGULA4EennLv4wmEnGdJwsgouY7f6Qu3G6+mwzdYMlcpxNgBpWfAQWe
XaZ59U+tzkGACTiUx9/fcsbUrzZ69hJp22lEeQKJf1W6Go9ckwq0r7YRSTNN3i3D
eCVAQxCIGB3zE5kBsGB7+2kxAGoW3yUqds7X45p0N0z+xAOofpgthYlhSz/9mptW
pDglWV/3ZfB3EgYwL9meHAeKdRYR/GLgwWxAIJp0fKOQBqKVKRpfpzEcbXn/Uhj9
afh7i9zS1RXvACgFK62GgVttT+wGqMA08unOYYmeqzcMuwEHPlgsf+ichTTTVKgq
VwIDAQAB
-----END PUBLIC KEY-----`;

declare global {
  var _volerioVerifiedLicenseKey: string | undefined;
  var _volerioIfTestCookie: string | undefined;
}

export function getRequestDomain(hdrs: Headers): string {
  const raw = hdrs.get("x-forwarded-host") || hdrs.get("host") || "localhost";
  return raw.split(",")[0].trim().toLowerCase();
}

export interface LicenseCheckResult {
  valid: boolean;
  error?: string;
  isBlocked?: boolean;
}

function solveInfinityFreeChallenge(html: string): string | null {
  const match = html.match(
    /toNumbers\("([0-9a-fA-F]+)"\),\s*b\s*=\s*toNumbers\("([0-9a-fA-F]+)"\),\s*c\s*=\s*toNumbers\("([0-9a-fA-F]+)"\)/
  );
  if (!match) return null;
  try {
    const key = Buffer.from(match[1], "hex");
    const iv = Buffer.from(match[2], "hex");
    const enc = Buffer.from(match[3], "hex");
    const decipher = crypto.createDecipheriv("aes-128-cbc", key, iv);
    decipher.setAutoPadding(false);
    const decrypted = Buffer.concat([decipher.update(enc), decipher.final()]);
    return decrypted.toString("hex");
  } catch {
    return null;
  }
}

function verifySignature(
  data: Record<string, unknown>,
  licenseKey: string,
  domain: string
): boolean {
  const signature = String(data.signature || "");
  const timestamp = Number(data.timestamp || 0);
  const status = String(data.status || "invalid");

  if (!signature || !timestamp) return false;

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > 86400) return false;

  const payload = `${status}|${PRODUCT_SLUG}|${licenseKey}|${domain}|${timestamp}`;
  try {
    const verifier = crypto.createVerify("RSA-SHA256");
    verifier.update(payload);
    verifier.end();
    return verifier.verify(PUBLIC_KEY, Buffer.from(signature, "base64"));
  } catch {
    return false;
  }
}

async function callLicenseApi(
  licenseKey: string,
  domain: string
): Promise<{ status: string; message?: string }> {
  const executeFetch = async (url: string, cookie = "") => {
    const form = new URLSearchParams({
      product_slug: PRODUCT_SLUG,
      license_key: licenseKey,
      domain,
    });
    const headers: Record<string, string> = {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    };
    if (cookie) {
      headers["Cookie"] = `__test=${cookie}`;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: form.toString(),
      cache: "no-store",
    });
    return res.text();
  };

  const urls =
    PRIMARY_API_URL === FALLBACK_API_URL
      ? [PRIMARY_API_URL]
      : [PRIMARY_API_URL, FALLBACK_API_URL];

  for (const url of urls) {
    try {
      let raw = await executeFetch(url, global._volerioIfTestCookie || "");

      if (raw && (raw.includes("/aes.js") || raw.includes("toNumbers("))) {
        const solved = solveInfinityFreeChallenge(raw);
        if (solved) {
          global._volerioIfTestCookie = solved;
          raw = await executeFetch(url, solved);
        }
      }

      if (!raw) continue;

      let data: Record<string, unknown>;
      try {
        data = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        continue;
      }

      if (!verifySignature(data, licenseKey, domain)) {
        return {
          status: "invalid",
          message:
            "Security Warning: Signature verification failed. Server response may be forged or tampered with.",
        };
      }

      return {
        status: String(data.status || "invalid"),
        message: data.message ? String(data.message) : undefined,
      };
    } catch {
      // Try next licensing endpoint
    }
  }

  return {
    status: "error",
    message: "Cannot contact licensing server. Check your network connection.",
  };
}

export async function getStoredLicenseKey(): Promise<string> {
  if (process.env.LICENSE_KEY) {
    return process.env.LICENSE_KEY.trim();
  }
  try {
    const envPath = path.join(process.cwd(), ".env");
    const content = await fs.readFile(envPath, "utf8");
    const match = content.match(/^LICENSE_KEY\s*=\s*['"]?(.*?)['"]?\s*$/m);
    if (match && match[1]) {
      process.env.LICENSE_KEY = match[1].trim();
      return match[1].trim();
    }
  } catch {
    // .env not readable
  }
  if (process.env.MONGODB_URI) {
    try {
      const { getDatabase } = await import("@/lib/mongodb");
      const db = await getDatabase();
      const doc = await db.collection("site_settings").findOne({ key: "license" });
      if (typeof doc?.licenseKey === "string" && doc.licenseKey.trim()) {
        process.env.LICENSE_KEY = doc.licenseKey.trim();
        return process.env.LICENSE_KEY;
      }
    } catch {
      // MongoDB unavailable
    }
  }
  return "";
}

export async function saveLicenseKey(licenseKey: string): Promise<boolean> {
  let savedAnywhere = false;
  try {
    const envPath = path.join(process.cwd(), ".env");
    let content = "";
    try {
      content = await fs.readFile(envPath, "utf8");
    } catch {
      content = "";
    }

    if (/^LICENSE_KEY=/m.test(content)) {
      content = content.replace(/^LICENSE_KEY=.*$/m, `LICENSE_KEY=${licenseKey}`);
    } else {
      content = content.trimEnd() + `\nLICENSE_KEY=${licenseKey}\n`;
    }

    await fs.writeFile(envPath, content, "utf8");
    savedAnywhere = true;
  } catch {
    // Read-only filesystem (e.g. Vercel)
  }

  if (process.env.MONGODB_URI) {
    try {
      const { getDatabase } = await import("@/lib/mongodb");
      const db = await getDatabase();
      await db.collection("site_settings").updateOne(
        { key: "license" },
        { $set: { key: "license", licenseKey, updatedAt: new Date() } },
        { upsert: true }
      );
      savedAnywhere = true;
    } catch {
      // MongoDB unavailable
    }
  }

  if (savedAnywhere) {
    process.env.LICENSE_KEY = licenseKey;
  }
  return savedAnywhere;
}

export async function checkLicense(domain: string): Promise<LicenseCheckResult> {
  const licenseKey = await getStoredLicenseKey();
  if (!licenseKey) {
    return { valid: false, error: "", isBlocked: false };
  }

  if (global._volerioVerifiedLicenseKey === licenseKey) {
    return { valid: true };
  }

  const res = await callLicenseApi(licenseKey, domain);
  if (res.status === "valid") {
    global._volerioVerifiedLicenseKey = licenseKey;
    return { valid: true };
  }

  global._volerioVerifiedLicenseKey = undefined;
  return {
    valid: false,
    error: res.message || "License key is suspended or invalid.",
    isBlocked: true,
  };
}

export async function activateLicense(
  licenseKey: string,
  domain: string
): Promise<{ success: boolean; message: string }> {
  const trimmed = licenseKey.trim();
  if (!trimmed) {
    return { success: false, message: "License key cannot be empty." };
  }

  const res = await callLicenseApi(trimmed, domain);
  if (res.status === "valid") {
    const saved = await saveLicenseKey(trimmed);
    if (!saved) {
      return {
        success: false,
        message: "Failed to save license key. Check file or database permissions.",
      };
    }
    global._volerioVerifiedLicenseKey = trimmed;
    return { success: true, message: res.message || "License activated successfully!" };
  }

  return {
    success: false,
    message: res.message || "Activation failed. Please check your key.",
  };
}
