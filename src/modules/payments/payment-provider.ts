import type { PaymentMethod, PaymentStatus } from "@/constants/collections";

export type ProviderStatus = "ACTIVE" | "NOT_CONFIGURED";

export interface PaymentMethodDescriptor {
  method: PaymentMethod;
  label: string;
  status: ProviderStatus;
  description: string;
}

export const PAYMENT_PROVIDERS: readonly PaymentMethodDescriptor[] = [
  {
    method: "COD",
    label: "Cash on Delivery",
    status: "ACTIVE",
    description: "Pay in BDT upon delivery anywhere in Bangladesh.",
  },
  {
    method: "SSLCOMMERZ",
    label: "SSLCommerz",
    status: "NOT_CONFIGURED",
    description: "Bangladesh online payment gateway (future integration).",
  },
  {
    method: "STRIPE",
    label: "Stripe",
    status: "NOT_CONFIGURED",
    description: "International card gateway (future integration).",
  },
] as const;

export function getActivePaymentMethods(): PaymentMethodDescriptor[] {
  return PAYMENT_PROVIDERS.filter((p) => p.status === "ACTIVE");
}

export function isValidPaymentStatusTransition(
  current: PaymentStatus,
  next: PaymentStatus
): boolean {
  if (current === next) return true;
  const allowed: Record<PaymentStatus, readonly PaymentStatus[]> = {
    PENDING: ["PAID", "FAILED"],
    PAID: ["REFUNDED", "PARTIALLY_REFUNDED"],
    FAILED: ["PENDING", "PAID"],
    PARTIALLY_REFUNDED: ["REFUNDED"],
    REFUNDED: [],
  };
  return allowed[current].includes(next);
}
