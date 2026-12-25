import type { OrderStatus } from "@/constants/collections";

export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: ["RETURN_REQUESTED"],
  RETURN_REQUESTED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};

export function isValidOrderTransition(
  current: OrderStatus,
  next: OrderStatus
): boolean {
  if (current === next) return true;
  return ORDER_TRANSITIONS[current].includes(next);
}

export function shouldRestoreStockOnTransition(
  current: OrderStatus,
  next: OrderStatus
): boolean {
  if (current === next) return false;
  return next === "CANCELLED" || next === "RETURNED";
}
