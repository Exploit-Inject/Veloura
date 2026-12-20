import test from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { escapeCsvCell } from "../src/lib/security/csv.ts";
import {
  checkRateLimit,
  evaluateDistributedRateLimit,
  getClientIp,
} from "../src/lib/security/rate-limit.ts";
import {
  sanitizeAndReencodeImage,
  validateImageMagicBytes,
} from "../src/lib/services/image-storage.ts";
import {
  getPermissionsForRole,
  hasPermission,
} from "../src/lib/permissions/rbac.ts";

test("getClientIp ignores spoofed proxy headers unless trusted environment is enabled", () => {
  const origProxy = process.env.TRUST_PROXY;
  const origVercel = process.env.VERCEL;
  const origProvider = process.env.TRUST_PROXY_PROVIDER;
  try {
    process.env.TRUST_PROXY = "false";
    delete process.env.VERCEL;
    delete process.env.TRUST_PROXY_PROVIDER;

    const spoofedReq = new Request("https://example.com/api/contact", {
      headers: {
        "x-forwarded-for": "1.2.3.4",
        "cf-connecting-ip": "198.51.100.7",
        "x-vercel-forwarded-for": "203.0.113.5",
      },
    });
    assert.equal(getClientIp(spoofedReq), "direct-client");

    process.env.TRUST_PROXY_PROVIDER = "cloudflare";
    assert.equal(getClientIp(spoofedReq), "198.51.100.7");

    delete process.env.TRUST_PROXY_PROVIDER;
    process.env.TRUST_PROXY = "true";
    const proxyReq = new Request("https://example.com/api/contact", {
      headers: { "x-forwarded-for": "1.2.3.4, 203.0.113.10" },
    });
    assert.equal(getClientIp(proxyReq), "203.0.113.10");
  } finally {
    process.env.TRUST_PROXY = origProxy;
    if (origVercel === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = origVercel;
    if (origProvider === undefined) delete process.env.TRUST_PROXY_PROVIDER;
    else process.env.TRUST_PROXY_PROVIDER = origProvider;
  }
});

test("escapeCsvCell neutralizes formula injection with whitespace and control chars", () => {
  assert.equal(escapeCsvCell("=CMD()"), "'=CMD()");
  assert.equal(escapeCsvCell("  =SUM(A1:A2)"), "'  =SUM(A1:A2)");
  assert.equal(escapeCsvCell("\t=1+1"), "'\t=1+1");
  assert.equal(escapeCsvCell("\n+1"), `"'` + "\n+1" + `"`);
  assert.equal(escapeCsvCell("|calc"), "'|calc");
  assert.equal(escapeCsvCell("@SUM(1,2)"), `"'@SUM(1,2)"`);
  assert.equal(escapeCsvCell("\0=CMD()"), "'=CMD()");
  assert.equal(escapeCsvCell("Normal Product"), "Normal Product");
});

test("validateImageMagicBytes rejects SVG, polyglots, and malformed images", async () => {
  // 1. SVG rejected
  const svgFile = new File(["<svg><script>alert(1)</script></svg>"], "x.svg", {
    type: "image/svg+xml",
  });
  assert.ok(await validateImageMagicBytes(svgFile));

  // 2. Spoofed .svg extension with image/png MIME rejected
  const spoofExt = new File(["not-a-png"], "evil.svg", { type: "image/png" });
  assert.ok(await validateImageMagicBytes(spoofExt));

  // 3. Polyglot PNG magic bytes + <script> payload rejected
  const polyglotBytes = new Uint8Array(64);
  polyglotBytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const scriptBytes = new TextEncoder().encode("<script>alert(1)</script>");
  polyglotBytes.set(scriptBytes, 12);
  const polyglotFile = new File([polyglotBytes], "poly.png", {
    type: "image/png",
  });
  assert.ok(await validateImageMagicBytes(polyglotFile));

  // 4. Valid minimal PNG header with IHDR 100x100 accepted
  const validPng = new Uint8Array(40);
  validPng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  validPng.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8); // len=13 + IHDR
  const view = new DataView(validPng.buffer);
  view.setUint32(16, 100, false);
  view.setUint32(20, 100, false);
  const validPngFile = new File([validPng], "ok.png", { type: "image/png" });
  assert.equal(await validateImageMagicBytes(validPngFile), null);

  // 5. Valid minimal JPEG SOI + SOF0 200x150 accepted
  const validJpeg = new Uint8Array([
    0xff, 0xd8, // SOI
    0xff, 0xc0, // SOF0
    0x00, 0x0b, // length 11
    0x08, // precision
    0x00, 0x96, // height 150
    0x00, 0xc8, // width 200
    0x03, 0x01, 0x11, 0x00,
    0xff, 0xd9, // EOI
  ]);
  const validJpegFile = new File([validJpeg], "ok.jpg", { type: "image/jpeg" });
  assert.equal(await validateImageMagicBytes(validJpegFile), null);

  // 6. Oversized PNG dimensions (> 10000px) rejected
  const hugePng = new Uint8Array(40);
  hugePng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  hugePng.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
  const hugeView = new DataView(hugePng.buffer);
  hugeView.setUint32(16, 15000, false);
  hugeView.setUint32(20, 100, false);
  assert.ok(
    await validateImageMagicBytes(
      new File([hugePng], "huge.png", { type: "image/png" })
    )
  );
});

test("RBAC customPermissions restrict STAFF/ADMIN and cannot elevate SUPER_ADMIN", () => {
  const custom = ["orders:read", "orders:update"] as const;
  assert.equal(hasPermission("STAFF", "orders:read", custom), true);
  assert.equal(hasPermission("STAFF", "inventory:write", custom), false);
  assert.equal(hasPermission("ADMIN", "products:write", custom), false);
  assert.equal(hasPermission("SUPER_ADMIN", "settings:manage", custom), true);
  assert.deepEqual(getPermissionsForRole("STAFF", custom), [
    "orders:read",
    "orders:update",
  ]);
});

test("checkRateLimit returns retryAfterSeconds when exceeded", () => {
  const key = `reg-${Date.now()}`;
  assert.equal(checkRateLimit(key, 1, 5_000).allowed, true);
  const blocked = checkRateLimit(key, 1, 5_000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds >= 1);
});

test("sanitizeAndReencodeImage decodes, re-encodes, strips metadata, and rejects corrupt pixel streams", async () => {
  // Real 16x16 PNG with EXIF/comment metadata
  const rawPngWithMeta = await sharp({
    create: {
      width: 16,
      height: 16,
      channels: 3,
      background: { r: 220, g: 180, b: 190 },
    },
  })
    .withMetadata({ exif: { IFD0: { ImageDescription: "secret-exif-gps" } } })
    .png()
    .toBuffer();

  const file = new File([new Uint8Array(rawPngWithMeta)], "real.png", {
    type: "image/png",
  });
  const sanitized = await sanitizeAndReencodeImage(file);
  assert.equal(sanitized.mimeType, "image/png");
  assert.equal(sanitized.width, 16);
  assert.equal(sanitized.height, 16);

  const outMeta = await sharp(sanitized.buffer).metadata();
  assert.equal(outMeta.exif, undefined);

  // Header-only corrupt PNG (passes magic bytes, fails Sharp pixel decode)
  const corruptPng = new Uint8Array(40);
  corruptPng.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  corruptPng.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8);
  const v = new DataView(corruptPng.buffer);
  v.setUint32(16, 16, false);
  v.setUint32(20, 16, false);
  await assert.rejects(
    () =>
      sanitizeAndReencodeImage(
        new File([corruptPng], "corrupt.png", { type: "image/png" })
      ),
    /corrupt|unsupported image format|bad seek|premature/i
  );
});

test("evaluateDistributedRateLimit enforces fail-closed and fallback-memory outage policies and E11000 retry", async () => {
  const failingDb = async () => {
    throw new Error("MongoNetworkError: connection refused");
  };

  const closed = await evaluateDistributedRateLimit(
    failingDb,
    `outage-closed-${Date.now()}`,
    5,
    60_000,
    "fail-closed"
  );
  assert.equal(closed.allowed, false);
  assert.equal(closed.mode, "fail-closed");

  const fallbackKey = `outage-fallback-${Date.now()}`;
  const fb1 = await evaluateDistributedRateLimit(
    failingDb,
    fallbackKey,
    1,
    60_000,
    "fallback-memory"
  );
  assert.equal(fb1.allowed, true);
  assert.equal(fb1.mode, "in-memory-fallback");

  const fb2 = await evaluateDistributedRateLimit(
    failingDb,
    fallbackKey,
    1,
    60_000,
    "fallback-memory"
  );
  assert.equal(fb2.allowed, false);
  assert.equal(fb2.mode, "in-memory-fallback");

  // E11000 concurrent upsert race retry
  let calls = 0;
  const racingDb = async () => ({
    collection: () => ({
      createIndex: async () => "ok",
      findOneAndUpdate: async () => {
        calls++;
        if (calls === 1) {
          const err = new Error("E11000 duplicate key") as Error & {
            code: number;
          };
          err.code = 11000;
          throw err;
        }
        return { count: 2 };
      },
    }),
  });

  const raced = await evaluateDistributedRateLimit(
    racingDb,
    `race-${Date.now()}`,
    5,
    60_000,
    "fail-closed",
    { ready: true }
  );
  assert.equal(raced.allowed, true);
  assert.equal(raced.mode, "distributed");
  assert.equal(calls, 2);
});
