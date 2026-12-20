"use client";

import { useEffect, useState } from "react";
import { Pencil, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Permission } from "@/lib/permissions/rbac";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "SUPER_ADMIN" | "ADMIN" | "STAFF";
  customRoleTitle: string | null;
  customPermissions: Permission[] | null;
  isActive: boolean;
}

const PERMISSION_GROUPS: Array<{
  group: string;
  items: Array<{ key: Permission; label: string }>;
}> = [
  {
    group: "Products & Catalog",
    items: [
      { key: "products:read", label: "View Products" },
      { key: "products:write", label: "Create / Edit Products" },
      { key: "products:delete", label: "Delete / Archive Products" },
      { key: "categories:manage", label: "Manage Categories" },
      { key: "brands:manage", label: "Manage Brands" },
    ],
  },
  {
    group: "Orders & Refunds",
    items: [
      { key: "orders:read", label: "View Orders" },
      { key: "orders:update", label: "Update Status & Courier" },
      { key: "orders:refund", label: "Refunds & COD Payment" },
    ],
  },
  {
    group: "Inventory & Suppliers",
    items: [
      { key: "inventory:read", label: "View Stock & Suppliers" },
      { key: "inventory:write", label: "Adjust Stock & Batches" },
    ],
  },
  {
    group: "Customers & Moderation",
    items: [
      { key: "customers:read", label: "View Customers" },
      { key: "customers:manage", label: "Manage Customers" },
      { key: "reviews:moderate", label: "Moderate Reviews" },
    ],
  },
  {
    group: "Marketing & Content",
    items: [
      { key: "coupons:manage", label: "Manage Coupons" },
      { key: "content:manage", label: "Banners & Messages" },
    ],
  },
  {
    group: "Reports, Settings & Team",
    items: [
      { key: "reports:read", label: "View Reports & Exports" },
      { key: "settings:manage", label: "Store Settings & FAQs" },
      { key: "admin_users:manage", label: "Manage Team & Roles" },
      { key: "audit_logs:read", label: "View Audit Logs" },
    ],
  },
];

const WORK_PRESETS: Array<{
  title: string;
  role: "ADMIN" | "STAFF";
  permissions: Permission[];
}> = [
  {
    title: "Store Manager",
    role: "STAFF",
    permissions: [
      "products:read",
      "products:write",
      "orders:read",
      "orders:update",
      "inventory:read",
      "inventory:write",
      "customers:read",
      "reviews:moderate",
    ],
  },
  {
    title: "Order & Delivery Manager",
    role: "STAFF",
    permissions: ["orders:read", "orders:update", "customers:read"],
  },
  {
    title: "Inventory & Import Manager",
    role: "STAFF",
    permissions: ["products:read", "inventory:read", "inventory:write"],
  },
  {
    title: "Content & Marketing Manager",
    role: "STAFF",
    permissions: [
      "products:read",
      "coupons:manage",
      "content:manage",
      "reviews:moderate",
    ],
  },
];

export function AdminUsersManager({
  currentUserId,
  actorPermissions,
}: {
  currentUserId: string;
  actorPermissions: readonly Permission[];
}) {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "STAFF">("STAFF");
  const [customRoleTitle, setCustomRoleTitle] = useState("Store Manager");
  const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>(
    () =>
      WORK_PRESETS[0].permissions.filter((p) => actorPermissions.includes(p))
  );

  async function refreshMembers() {
    const res = await fetch("/api/admin/users");
    if (!res.ok) return;
    const data = (await res.json()) as { users: TeamMember[] };
    setMembers(data.users);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users")
      .then((res) =>
        res.ok ? (res.json() as Promise<{ users: TeamMember[] }>) : null
      )
      .then((data) => {
        if (active && data) setMembers(data.users);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setName("");
    setEmail("");
    setPassword("");
    setRole("STAFF");
    setCustomRoleTitle("Store Manager");
    setSelectedPermissions(
      WORK_PRESETS[0].permissions.filter((p) => actorPermissions.includes(p))
    );
  }

  function applyPreset(preset: (typeof WORK_PRESETS)[number]) {
    setRole(preset.role);
    setCustomRoleTitle(preset.title);
    setSelectedPermissions(
      preset.permissions.filter((p) => actorPermissions.includes(p))
    );
  }

  function togglePermission(perm: Permission) {
    setSelectedPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  }

  function startEdit(member: TeamMember) {
    if (member.role === "SUPER_ADMIN") return;
    setEditingId(member.id);
    setName(member.name);
    setEmail(member.email);
    setPassword("");
    setRole(member.role);
    setCustomRoleTitle(member.customRoleTitle ?? "");
    setSelectedPermissions(
      (member.customPermissions ?? []).filter((p) =>
        actorPermissions.includes(p)
      )
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (selectedPermissions.length === 0) {
      toast.error("Please select at least one work permission.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const res = await fetch(`/api/admin/users/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role,
            customRoleTitle: customRoleTitle.trim() || null,
            customPermissions: selectedPermissions,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          toast.error(data.error ?? "Failed to update team member.");
          return;
        }
        toast.success("Team member role & work updated.");
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            password,
            role,
            customRoleTitle: customRoleTitle.trim(),
            customPermissions: selectedPermissions,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          toast.error(data.error ?? "Failed to add team member.");
          return;
        }
        toast.success("Team member added!");
      }

      resetForm();
      await refreshMembers();
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(member: TeamMember) {
    const res = await fetch(`/api/admin/users/${member.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !member.isActive }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to update status.");
      return;
    }
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id ? { ...m, isActive: !member.isActive } : m
      )
    );
    toast.success(member.isActive ? "Account suspended" : "Account activated");
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserPlus className="h-4 w-4" />
            {editingId
              ? `Edit Role & Work (${name})`
              : "Add Manager or Admin"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            {!editingId && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="tm-name">Full Name</Label>
                  <Input
                    id="tm-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Rahim Manager"
                    required
                    minLength={2}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tm-email">Email Address</Label>
                  <Input
                    id="tm-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="manager@volerio.com"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tm-pass">Password</Label>
                  <Input
                    id="tm-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    required
                    minLength={8}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Account Type</Label>
                <Select
                  value={role}
                  onValueChange={(v) =>
                    setRole(v === "ADMIN" ? "ADMIN" : "STAFF")
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {role === "ADMIN" ? "Admin (ADMIN)" : "Manager / Staff (STAFF)"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STAFF">
                      Manager / Staff (STAFF)
                    </SelectItem>
                    <SelectItem value="ADMIN">Admin (ADMIN)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tm-role-title">Custom Role Title</Label>
                <Input
                  id="tm-role-title"
                  value={customRoleTitle}
                  onChange={(e) => setCustomRoleTitle(e.target.value)}
                  placeholder="e.g., Store Manager, Order Coordinator"
                />
              </div>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Quick Work Presets
              </Label>
              <div className="flex flex-wrap gap-2">
                {WORK_PRESETS.map((preset) => (
                  <Button
                    key={preset.title}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => applyPreset(preset)}
                  >
                    {preset.title}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Work / Permissions Checkboxes */}
            <div className="space-y-3">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                Assigned Work &amp; Module Permissions (
                {selectedPermissions.length} selected)
              </Label>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PERMISSION_GROUPS.map((grp) => {
                  const availableItems = grp.items.filter((i) =>
                    actorPermissions.includes(i.key)
                  );
                  if (availableItems.length === 0) return null;
                  return (
                    <div
                      key={grp.group}
                      className="space-y-2 rounded-xl border border-border p-3.5"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
                        {grp.group}
                      </p>
                      <div className="space-y-1.5">
                        {availableItems.map((item) => (
                          <label
                            key={item.key}
                            className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                          >
                            <input
                              type="checkbox"
                              checked={selectedPermissions.includes(item.key)}
                              onChange={() => togglePermission(item.key)}
                              className="h-4 w-4 rounded border-border"
                            />
                            {item.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Save Role & Work"
                    : "Create Team Member"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-4 w-4" />
            Admin &amp; Manager Team ({members.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading team...</p>
          ) : (
            members.map((member) => (
              <div
                key={member.id}
                className="flex flex-col gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-foreground">
                      {member.name}
                    </span>
                    <Badge>{member.role}</Badge>
                    {member.customRoleTitle && (
                      <Badge variant="outline">{member.customRoleTitle}</Badge>
                    )}
                    <Badge variant={member.isActive ? "secondary" : "destructive"}>
                      {member.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                  {member.role === "SUPER_ADMIN" ? (
                    <p className="text-xs text-muted-foreground">
                      Full system access (all permissions)
                    </p>
                  ) : member.customPermissions &&
                    member.customPermissions.length > 0 ? (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {member.customPermissions.map((p) => (
                        <Badge key={p} variant="outline" className="text-[11px]">
                          {p}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Default {member.role} permissions
                    </p>
                  )}
                </div>

                {member.role !== "SUPER_ADMIN" && member.id !== currentUserId && (
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => startEdit(member)}
                    >
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Edit Work
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={member.isActive ? "destructive" : "outline"}
                      onClick={() => handleToggleActive(member)}
                    >
                      {member.isActive ? "Suspend" : "Activate"}
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
