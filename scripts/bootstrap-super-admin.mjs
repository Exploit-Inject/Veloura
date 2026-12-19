/**
 * Controlled server-side SUPER_ADMIN bootstrap script.
 *
 * Usage:
 *   SUPER_ADMIN_EMAIL=admin@veloura.com SUPER_ADMIN_PASSWORD=StrongPassword123! SUPER_ADMIN_NAME="Veloura Super Admin" npm run bootstrap:admin
 *
 * Security:
 * - Never hardcodes credentials.
 * - Refuses to run if a SUPER_ADMIN already exists.
 * - Uses Better Auth's signUpEmail API to hash credentials compatibly.
 */
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

async function main() {
  const mongoUri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB_NAME;
  const authSecret = process.env.BETTER_AUTH_SECRET;
  const authUrl = process.env.BETTER_AUTH_URL;

  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;
  const name = process.env.SUPER_ADMIN_NAME?.trim() || "Veloura Super Admin";

  if (!mongoUri || !authSecret) {
    throw new Error("MONGODB_URI and BETTER_AUTH_SECRET must be configured.");
  }
  if (!email || !password) {
    throw new Error(
      "Set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD environment variables before running."
    );
  }
  if (password.length < 8) {
    throw new Error("SUPER_ADMIN_PASSWORD must be at least 8 characters.");
  }

  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();

  try {
    const db = dbName ? client.db(dbName) : client.db();
    const users = db.collection("users");

    const existingSuperAdmin = await users.findOne({ role: "SUPER_ADMIN" });
    if (existingSuperAdmin) {
      console.log("A SUPER_ADMIN account already exists. Bootstrap aborted.");
      return;
    }

    const auth = betterAuth({
      secret: authSecret,
      baseURL: authUrl,
      database: mongodbAdapter(db, { client, usePlural: true }),
      emailAndPassword: { enabled: true, minPasswordLength: 8 },
      user: {
        additionalFields: {
          role: { type: "string", required: false, defaultValue: "CUSTOMER", input: false },
          isActive: { type: "boolean", required: false, defaultValue: true, input: false },
          phone: { type: "string", required: false, input: true },
        },
      },
    });

    const existingUser = await users.findOne({ email });
    if (!existingUser) {
      await auth.api.signUpEmail({
        body: { email, password, name },
      });
    }

    await users.updateOne(
      { email },
      { $set: { role: "SUPER_ADMIN", isActive: true, emailVerified: true, updatedAt: new Date() } }
    );

    console.log(`SUPER_ADMIN bootstrapped successfully for ${email}.`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error("Bootstrap failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
