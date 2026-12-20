import test from "node:test";
import assert from "node:assert/strict";
import { hasPermission, isAdminPanelRole } from "../src/lib/permissions/rbac.ts";
import {
  isValidOrderTransition,
  shouldRestoreStockOnTransition,
} from "../src/modules/orders/order-state.ts";
import {
  getActivePaymentMethods,
  isValidPaymentStatusTransition,
} from "../src/modules/payments/payment-provider.ts";
import { checkRateLimit } from "../src/lib/security/rate-limit.ts";

test("RBAC enforces strict role boundaries", () => {
  assert.equal(isAdminPanelRole("SUPER_ADMIN"), true);
  assert.equal(isAdminPanelRole("ADMIN"), true);
  assert.equal(isAdminPanelRole("STAFF"), true);
  assert.equal(isAdminPanelRole("CUSTOMER"), false);

  assert.equal(hasPermission("SUPER_ADMIN", "admin_users:manage"), true);
  assert.equal(hasPermission("SUPER_ADMIN", "settings:manage"), true);
  assert.equal(hasPermission("ADMIN", "admin_users:manage"), true);
  assert.equal(hasPermission("ADMIN", "settings:manage"), false);
  assert.equal(hasPermission("ADMIN", "products:write"), true);
  assert.equal(hasPermission("STAFF", "admin_users:manage"), false);
  assert.equal(hasPermission("STAFF", "products:delete"), false);
  assert.equal(hasPermission("STAFF", "inventory:write"), true);
  assert.equal(hasPermission("CUSTOMER", "products:write"), false);
});

test("Order state machine validates transitions and stock restoration", () => {
  assert.equal(isValidOrderTransition("PENDING", "CONFIRMED"), true);
  assert.equal(isValidOrderTransition("PENDING", "DELIVERED"), false);
  assert.equal(isValidOrderTransition("SHIPPED", "CANCELLED"), false);
  assert.equal(isValidOrderTransition("DELIVERED", "RETURN_REQUESTED"), true);

  assert.equal(shouldRestoreStockOnTransition("PENDING", "CANCELLED"), true);
  assert.equal(
    shouldRestoreStockOnTransition("RETURN_REQUESTED", "RETURNED"),
    true
  );
  assert.equal(shouldRestoreStockOnTransition("PENDING", "CONFIRMED"), false);
});

test("Payment provider defaults to COD only and validates transitions", () => {
  const active = getActivePaymentMethods();
  assert.equal(active.length, 1);
  assert.equal(active[0]?.method, "COD");

  assert.equal(isValidPaymentStatusTransition("PENDING", "PAID"), true);
  assert.equal(isValidPaymentStatusTransition("PAID", "REFUNDED"), true);
  assert.equal(isValidPaymentStatusTransition("REFUNDED", "PAID"), false);
});

test("Rate limiter blocks requests exceeding threshold", () => {
  const key = `test-${Date.now()}`;
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true);
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, false);
});
