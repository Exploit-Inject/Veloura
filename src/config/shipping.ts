import { getDatabase } from "@/lib/mongodb";

export interface ShippingConfig {
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  freeShippingThreshold: number | null;
}

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  insideDhakaCharge: 70,
  outsideDhakaCharge: 130,
  freeShippingThreshold: null,
};

export async function getShippingConfig(): Promise<ShippingConfig> {
  try {
    const db = await getDatabase();
    const doc = await db
      .collection("site_settings")
      .findOne({ key: "shipping" });
    if (!doc) return DEFAULT_SHIPPING_CONFIG;

    return {
      insideDhakaCharge:
        typeof doc.insideDhakaCharge === "number"
          ? doc.insideDhakaCharge
          : DEFAULT_SHIPPING_CONFIG.insideDhakaCharge,
      outsideDhakaCharge:
        typeof doc.outsideDhakaCharge === "number"
          ? doc.outsideDhakaCharge
          : DEFAULT_SHIPPING_CONFIG.outsideDhakaCharge,
      freeShippingThreshold:
        typeof doc.freeShippingThreshold === "number"
          ? doc.freeShippingThreshold
          : null,
    };
  } catch {
    return DEFAULT_SHIPPING_CONFIG;
  }
}

export function calculateDeliveryCharge(
  zone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA",
  subtotalAfterDiscount: number,
  config: ShippingConfig
): number {
  if (
    config.freeShippingThreshold !== null &&
    subtotalAfterDiscount >= config.freeShippingThreshold
  ) {
    return 0;
  }
  return zone === "INSIDE_DHAKA"
    ? config.insideDhakaCharge
    : config.outsideDhakaCharge;
}
