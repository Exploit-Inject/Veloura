import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { logAuditEvent } from "@/lib/services/audit";

const updateCustomerSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
  isActive: z.boolean().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export async function GET(request: Request) {
  const { errorResponse } = await requireApiPermission("customers:read");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  const [usersCol, ordersCol] = await Promise.all([
    dbCollections.users(),
    dbCollections.orders(),
  ]);

  const escapedQ = q ? q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : "";
  const filter = escapedQ
    ? {
        role: "CUSTOMER" as const,
        $or: [
          { name: { $regex: escapedQ, $options: "i" } },
          { email: { $regex: escapedQ, $options: "i" } },
          { phone: { $regex: escapedQ, $options: "i" } },
        ],
      }
    : { role: "CUSTOMER" as const };

  const [customers, orderStats] = await Promise.all([
    usersCol.find(filter).sort({ createdAt: -1 }).limit(100).toArray(),
    ordersCol
      .aggregate<{
        _id: ObjectId | null;
        orderCount: number;
        totalSpent: number;
      }>([
        { $match: { userId: { $ne: null }, orderStatus: { $ne: "CANCELLED" } } },
        {
          $group: {
            _id: "$userId",
            orderCount: { $sum: 1 },
            totalSpent: { $sum: "$totalAmount" },
          },
        },
      ])
      .toArray(),
  ]);

  const statsMap = new Map(
    orderStats
      .filter((s) => s._id !== null)
      .map((s) => [s._id!.toString(), s])
  );

  return NextResponse.json({
    customers: customers.map((c) => {
      const id = c._id.toString();
      const st = statsMap.get(id);
      return {
        id,
        name: c.name,
        email: c.email,
        phone: c.phone ?? null,
        isActive: c.isActive ?? true,
        notes: c.notes ?? null,
        orderCount: st?.orderCount ?? 0,
        totalSpent: st?.totalSpent ?? 0,
        createdAt: c.createdAt,
      };
    }),
  });
}

export async function PATCH(request: Request) {
  const { session, errorResponse } = await requireApiPermission("customers:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateCustomerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed" }, { status: 400 });
  }

  const usersCol = await dbCollections.users();
  const updateSet: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof parsed.data.isActive === "boolean") {
    updateSet.isActive = parsed.data.isActive;
  }
  if (parsed.data.notes !== undefined) {
    updateSet.notes = parsed.data.notes;
  }

  await usersCol.updateOne(
    { _id: new ObjectId(parsed.data.id), role: "CUSTOMER" },
    { $set: updateSet }
  );

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "UPDATE_CUSTOMER",
    entityType: "user",
    entityId: parsed.data.id,
  });

  return NextResponse.json({ message: "Customer updated" });
}
