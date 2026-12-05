import type { Knex } from "knex";
import { newId, nowIso } from "@app/shared";
import type { AuditLogRow } from "../schema.ts";

export type AddAuditInput = {
  actorId: string | null;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: unknown;
  ip?: string | null;
};

export async function addAudit(db: Knex, input: AddAuditInput): Promise<void> {
  await db<AuditLogRow>("audit_logs").insert({
    id: newId("aud"),
    actor_id: input.actorId,
    action: input.action,
    target_type: input.targetType,
    target_id: input.targetId,
    metadata: JSON.stringify(input.metadata ?? {}),
    ip: input.ip ?? null,
    created_at: nowIso(),
  });
}

export type AuditEntry = AuditLogRow & { metadata_parsed: unknown };

export async function listAudit(db: Knex, limit = 20): Promise<AuditEntry[]> {
  const rows = await db<AuditLogRow>("audit_logs")
    .select("*")
    .orderBy("created_at", "desc")
    .limit(Math.min(200, Math.max(1, limit)));

  return rows.map((row) => {
    let parsed: unknown = {};
    try {
      parsed = JSON.parse(row.metadata);
    } catch {
      parsed = row.metadata;
    }
    return { ...row, metadata_parsed: parsed };
  });
}
