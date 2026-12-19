import type { UserRole } from "@/constants/collections";

export const PERMISSIONS = [
  "products:read",
  "products:write",
  "products:delete",
  "categories:manage",
  "brands:manage",
  "orders:read",
  "orders:update",
  "orders:refund",
  "inventory:read",
  "inventory:write",
  "customers:read",
  "customers:manage",
  "coupons:manage",
  "reviews:moderate",
  "content:manage",
  "reports:read",
  "settings:manage",
  "admin_users:manage",
  "audit_logs:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ALL_PERMISSIONS: readonly Permission[] = PERMISSIONS;

const ADMIN_PERMISSIONS: readonly Permission[] = [
  "products:read",
  "products:write",
  "products:delete",
  "categories:manage",
  "brands:manage",
  "orders:read",
  "orders:update",
  "orders:refund",
  "inventory:read",
  "inventory:write",
  "customers:read",
  "customers:manage",
  "coupons:manage",
  "reviews:moderate",
  "content:manage",
  "reports:read",
];

const STAFF_PERMISSIONS: readonly Permission[] = [
  "products:read",
  "orders:read",
  "orders:update",
  "inventory:read",
  "inventory:write",
  "reviews:moderate",
];

export const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  SUPER_ADMIN: ALL_PERMISSIONS,
  ADMIN: ADMIN_PERMISSIONS,
  STAFF: STAFF_PERMISSIONS,
  CUSTOMER: [],
};

export function isAdminPanelRole(role: string | undefined | null): role is Exclude<UserRole, "CUSTOMER"> {
  return role === "SUPER_ADMIN" || role === "ADMIN" || role === "STAFF";
}

export function hasPermission(
  role: UserRole | string | undefined | null,
  permission: Permission
): boolean {
  if (!role || !(role in ROLE_PERMISSIONS)) {
    return false;
  }
  return ROLE_PERMISSIONS[role as UserRole].includes(permission);
}

export function getPermissionsForRole(role: UserRole): readonly Permission[] {
  return ROLE_PERMISSIONS[role] ?? [];
}
