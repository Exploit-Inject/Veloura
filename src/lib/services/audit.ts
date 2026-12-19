import { ObjectId } from "mongodb";
import type { UserRole } from "@/constants/collections";
import { dbCollections } from "@/lib/db/collections";

export async function logAuditEvent(params: {
  actorId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    const auditLogs = await dbCollections.auditLogs();
    await auditLogs.insertOne({
      _id: new ObjectId(),
      actorId: new ObjectId(params.actorId),
      actorRole: params.actorRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      metadata: params.metadata,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("Audit log failed:", err);
  }
}
