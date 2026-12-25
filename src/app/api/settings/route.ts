import { NextResponse } from "next/server";
import { z } from "zod";
import { DEFAULT_SHIPPING_CONFIG } from "@/config/shipping";
import { requireApiPermission } from "@/lib/auth-server";
import { getDatabase } from "@/lib/mongodb";
import { logAuditEvent } from "@/lib/services/audit";

import { DEFAULT_COMPANY_NAME } from "@/lib/services/store-settings";

const settingsSchema = z.object({
  companyName: z.string().trim().min(1).max(80).optional().or(z.literal("")),
  logoUrl: z.string().trim().max(1000).optional().or(z.literal("")),
  faviconUrl: z.string().trim().max(1000).optional().or(z.literal("")),
  baseDistrict: z.string().trim().min(1).max(60).optional().or(z.literal("")),
  insideDhakaCharge: z.number().min(0),
  outsideDhakaCharge: z.number().min(0),
  freeShippingThreshold: z.number().positive().nullable().optional(),
  showDeliveryChargeOnProduct: z.boolean().optional(),
  whatsappNumber: z.string().trim().max(30).optional().or(z.literal("")),
  supportEmail: z.string().email().optional().or(z.literal("")),
  instagramUrl: z.string().trim().url().optional().or(z.literal("")),
  facebookUrl: z.string().trim().url().optional().or(z.literal("")),
  tiktokUrl: z.string().trim().url().optional().or(z.literal("")),
  youtubeUrl: z.string().trim().url().optional().or(z.literal("")),
});

export async function GET() {
  const { errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  const db = await getDatabase();
  const [shippingDoc, supportDoc] = await Promise.all([
    db.collection("site_settings").findOne({ key: "shipping" }),
    db.collection("site_settings").findOne({ key: "support" }),
  ]);

  const rawCompanyName =
    typeof supportDoc?.companyName === "string"
      ? supportDoc.companyName.trim()
      : "";

  return NextResponse.json({
    companyName: rawCompanyName || DEFAULT_COMPANY_NAME,
    logoUrl:
      typeof supportDoc?.logoUrl === "string" && supportDoc.logoUrl.trim()
        ? supportDoc.logoUrl.trim()
        : "/images/logo/logo.png",
    faviconUrl:
      typeof supportDoc?.faviconUrl === "string" && supportDoc.faviconUrl.trim()
        ? supportDoc.faviconUrl.trim()
        : "/icon.svg",
    baseDistrict:
      typeof shippingDoc?.baseDistrict === "string" && shippingDoc.baseDistrict.trim()
        ? shippingDoc.baseDistrict.trim()
        : "Dhaka",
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
    showDeliveryChargeOnProduct:
      typeof shippingDoc?.showDeliveryChargeOnProduct === "boolean"
        ? shippingDoc.showDeliveryChargeOnProduct
        : true,
    whatsappNumber: (supportDoc?.whatsappNumber as string | undefined) ?? "",
    supportEmail: (supportDoc?.supportEmail as string | undefined) ?? "",
    instagramUrl: (supportDoc?.instagramUrl as string | undefined) ?? "",
    facebookUrl: (supportDoc?.facebookUrl as string | undefined) ?? "",
    tiktokUrl: (supportDoc?.tiktokUrl as string | undefined) ?? "",
    youtubeUrl: (supportDoc?.youtubeUrl as string | undefined) ?? "",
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
          baseDistrict: parsed.data.baseDistrict?.trim() || "Dhaka",
          insideDhakaCharge: parsed.data.insideDhakaCharge,
          outsideDhakaCharge: parsed.data.outsideDhakaCharge,
          freeShippingThreshold: parsed.data.freeShippingThreshold ?? null,
          showDeliveryChargeOnProduct:
            parsed.data.showDeliveryChargeOnProduct ?? true,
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
          companyName:
            parsed.data.companyName?.trim() || DEFAULT_COMPANY_NAME,
          logoUrl: parsed.data.logoUrl?.trim() || "/images/logo/logo.png",
          faviconUrl: parsed.data.faviconUrl?.trim() || "/icon.svg",
          whatsappNumber: parsed.data.whatsappNumber ?? "",
          supportEmail: parsed.data.supportEmail ?? "",
          instagramUrl: parsed.data.instagramUrl ?? "",
          facebookUrl: parsed.data.facebookUrl ?? "",
          tiktokUrl: parsed.data.tiktokUrl ?? "",
          youtubeUrl: parsed.data.youtubeUrl ?? "",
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
