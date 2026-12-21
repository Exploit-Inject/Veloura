import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { activateLicense, getRequestDomain } from "@/lib/license";

const LOCK_PATH = path.join(process.cwd(), "installed.lock");

async function isInstalled(): Promise<boolean> {
  try {
    await fs.access(LOCK_PATH);
    return true;
  } catch {
    if (process.env.MONGODB_URI) {
      try {
        const { getDatabase } = await import("@/lib/mongodb");
        const db = await getDatabase();
        const doc = await db.collection("site_settings").findOne({ key: "installed" });
        if (doc?.installedAt) return true;
      } catch {
        // ignore
      }
    }
    return false;
  }
}

export async function GET() {
  const installed = await isInstalled();

  const nodeMajor = Number(process.versions.node.split(".")[0] || 0);
  let rootWritable = false;
  let publicWritable = false;
  try {
    const testFile = path.join(process.cwd(), ".write_test_tmp");
    await fs.writeFile(testFile, "ok", "utf8");
    await fs.unlink(testFile);
    rootWritable = true;
  } catch {}
  try {
    const pubDir = path.join(process.cwd(), "public");
    await fs.mkdir(pubDir, { recursive: true });
    const testPub = path.join(pubDir, ".write_test_tmp");
    await fs.writeFile(testPub, "ok", "utf8");
    await fs.unlink(testPub);
    publicWritable = true;
  } catch {}

  const isServerless = Boolean(process.env.VERCEL) || !rootWritable;

  const checks = [
    {
      label: `Node.js Version (v${process.versions.node})`,
      passed: nodeMajor >= 18,
      detail: "v18+ Required",
    },
    {
      label: "Node Crypto / OpenSSL RSA-SHA256",
      passed: typeof crypto.createVerify === "function",
      detail: "Enabled",
    },
    {
      label: "Environment & Config Storage",
      passed: rootWritable || Boolean(process.env.MONGODB_URI),
      detail: rootWritable
        ? "Writable (.env)"
        : process.env.MONGODB_URI
        ? "Serverless (MongoDB)"
        : "Not Writable",
    },
    {
      label: "Public & Media Directory Permission",
      passed: publicWritable || isServerless,
      detail: publicWritable ? "Writable (Disk)" : "Serverless Mode",
    },
  ];

  return NextResponse.json({
    installed,
    checks,
    hasServerMongoUri: Boolean(process.env.MONGODB_URI),
    defaultAppUrl: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    defaultDbName: process.env.MONGODB_DB_NAME || "volerio",
  });
}

export async function POST(req: NextRequest) {
  if (await isInstalled()) {
    return NextResponse.json(
      { success: false, message: "Application is already installed." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const action = String(body.action || "install");
    const mongodbUri = String(body.mongodb_uri || process.env.MONGODB_URI || "").trim();
    const dbName = String(body.db_name || process.env.MONGODB_DB_NAME || "").trim();

    if (action === "test_db") {
      if (!mongodbUri) {
        return NextResponse.json({ success: false, message: "MongoDB URI is required." }, { status: 400 });
      }
      const client = new MongoClient(mongodbUri, { serverSelectionTimeoutMS: 6000 });
      try {
        await client.connect();
        const db = dbName ? client.db(dbName) : client.db();
        await db.command({ ping: 1 });
        return NextResponse.json({ success: true, message: "MongoDB connection successful!" });
      } catch (err) {
        return NextResponse.json(
          { success: false, message: `Connection failed: ${(err as Error).message}` },
          { status: 400 }
        );
      } finally {
        await client.close().catch(() => {});
      }
    }

    const licenseKey = String(body.license_key || "").trim();
    const appUrl = String(body.app_url || "http://localhost:3000").trim().replace(/\/+$/, "");
    const companyName = String(body.company_name || "Volerio").trim();
    const adminName = String(body.admin_name || "Super Admin").trim();
    const adminEmail = String(body.admin_email || "").trim().toLowerCase();
    const adminPassword = String(body.admin_password || "");
    const domain = getRequestDomain(req.headers);

    if (!mongodbUri || !licenseKey || !adminEmail || adminPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "MongoDB URI, License Key, Admin Email, and Password (8+ chars) are required.",
        },
        { status: 400 }
      );
    }

    const testClient = new MongoClient(mongodbUri, { serverSelectionTimeoutMS: 8000 });
    try {
      await testClient.connect();
      const db = dbName ? testClient.db(dbName) : testClient.db();
      await db.command({ ping: 1 });
    } catch (err) {
      return NextResponse.json(
        { success: false, message: `MongoDB connection failed: ${(err as Error).message}` },
        { status: 400 }
      );
    }

    process.env.MONGODB_URI = mongodbUri;
    if (dbName) process.env.MONGODB_DB_NAME = dbName;
    process.env.BETTER_AUTH_URL = appUrl;

    // Verify & Activate License Key
    const licRes = await activateLicense(licenseKey, domain);
    if (!licRes.success) {
      await testClient.close().catch(() => {});
      return NextResponse.json({ success: false, message: licRes.message }, { status: 400 });
    }

    const secret = process.env.BETTER_AUTH_SECRET || crypto.randomBytes(24).toString("hex");
    process.env.BETTER_AUTH_SECRET = secret;
    process.env.LICENSE_KEY = licenseKey;

    // Write .env on writable filesystems
    try {
      const envLines = [
        `MONGODB_URI=${mongodbUri}`,
        dbName ? `MONGODB_DB_NAME=${dbName}` : null,
        `BETTER_AUTH_SECRET=${secret}`,
        `BETTER_AUTH_URL=${appUrl}`,
        `LICENSE_KEY=${licenseKey}`,
        "",
      ].filter((x): x is string => x !== null);
      await fs.writeFile(path.join(process.cwd(), ".env"), envLines.join("\n"), "utf8");
    } catch {
      // Read-only filesystem (Vercel)
    }

    const db = dbName ? testClient.db(dbName) : testClient.db();

    // Upsert Store Settings & Installation Flag
    await db.collection("site_settings").updateOne(
      { key: "support" },
      {
        $set: {
          key: "support",
          companyName,
          supportEmail: adminEmail,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );
    await db.collection("site_settings").updateOne(
      { key: "installed" },
      { $set: { key: "installed", installedAt: new Date().toISOString(), updatedAt: new Date() } },
      { upsert: true }
    );

    // Bootstrap SUPER_ADMIN via BetterAuth
    const localAuth = betterAuth({
      secret,
      baseURL: appUrl,
      database: mongodbAdapter(db, { client: testClient, usePlural: true }),
      emailAndPassword: { enabled: true, minPasswordLength: 8 },
      user: {
        additionalFields: {
          role: { type: "string", required: false, defaultValue: "CUSTOMER", input: false },
          isActive: { type: "boolean", required: false, defaultValue: true, input: false },
          phone: { type: "string", required: false, input: true },
        },
      },
    });

    const users = db.collection("users");
    const existingUser = await users.findOne({ email: adminEmail });
    if (!existingUser) {
      await localAuth.api.signUpEmail({
        body: { email: adminEmail, password: adminPassword, name: adminName },
      });
    } else {
      const ctx = await localAuth.$context;
      const hashed = await ctx.password.hash(adminPassword);
      await db.collection("accounts").updateOne(
        { userId: existingUser._id, providerId: "credential" },
        { $set: { password: hashed, updatedAt: new Date() } }
      );
    }

    await users.updateOne(
      { email: adminEmail },
      {
        $set: {
          name: adminName,
          role: "SUPER_ADMIN",
          isActive: true,
          emailVerified: true,
          updatedAt: new Date(),
        },
      }
    );

    await testClient.close().catch(() => {});

    try {
      await fs.writeFile(LOCK_PATH, `Installed at ${new Date().toISOString()}\n`, "utf8");
    } catch {
      // Read-only filesystem (Vercel)
    }

    return NextResponse.json({
      success: true,
      message: "Installation completed successfully!",
    });
  } catch (error) {
    console.error("Install error:", error);
    return NextResponse.json(
      { success: false, message: "Installation failed. Check server logs." },
      { status: 500 }
    );
  }
}
