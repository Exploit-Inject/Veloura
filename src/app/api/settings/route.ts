import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_SHIPPING_CONFIG } from "@/config/shipping";
import { requireApiPermission } from "@/lib/auth-server";
import { getDatabase } from "@/lib/mongodb";
import { logAuditEvent } from "@/lib/services/audit";

const settingsSchema = z.object({
  insideDhakaCharge: z.number().min(0),
  outsideDhakaCharge: z.number().min(0),
  freeShippingThreshold: z.number().positive().nullable().optional(),
  whatsappNumber: z.string().trim().max(30).optional().or(z.literal("")),
  supportEmail: z.string().email().optional().or(z.literal("")),
});

export async function GET() {
  const { errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  const db = await getDatabase();
  const [shippingDoc, supportDoc] = await Promise.all([
    db.collection("site_settings").findOne({ key: "shipping" }),
    db.collection("site_settings").findOne({ key: "support" }),
  ]);

  return NextResponse.json({
    insideDhakaCharge:
      typeof shippingDoc?.insideDhakaCharge === "number"
        ? shippingDoc.insideDhakaCharge
        : DEFAULT_SHIPPING_CONFIG.insideDhakaCharge,
    outsideDhakaCharge:
      typeof shippingDoc?.outsideDhakaCharge === "number"
        ? shippingDoc.outsideDhakaCharge
        : DEFAULT_SHIPPING_CONFIG.outsideDhakaCharge,
    freeShippingThreshold:
      typeof shippingDoc?.freeShippingThreshold === "number"
        ? shippingDoc.freeShippingThreshold
        : null,
    whatsappNumber: (supportDoc?.whatsappNumber as string | undefined) ?? "",
    supportEmail: (supportDoc?.supportEmail as string | undefined) ?? "",
  });
}

export async function PUT(request: Request) {
  const { session, errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const db = await getDatabase();
  const now = new Date();
  await Promise.all([
    db.collection("site_settings").updateOne(
      { key: "shipping" },
      {
        $set: {
          key: "shipping",
          insideDhakaCharge: parsed.data.insideDhakaCharge,
          outsideDhakaCharge: parsed.data.outsideDhakaCharge,
          freeShippingThreshold: parsed.data.freeShippingThreshold ?? null,
          updatedAt: now,
        },
      },
      { upsert: true }
    ),
    db.collection("site_settings").updateOne(
      { key: "support" },
      {
        $set: {
          key: "support",
          whatsappNumber: parsed.data.whatsappNumber ?? "",
          supportEmail: parsed.data.supportEmail ?? "",
          updatedAt: now,
        },
      },
      { upsert: true }
    ),
  ]);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_SITE_SETTINGS",
    entityType: "site_settings",
  });

  return NextResponse.json({ message: "Settings saved" });
}
