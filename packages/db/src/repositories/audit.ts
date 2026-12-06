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

export type AuditDailyPoint = {
  key: string;
  label: string;
  total: number;
  login: number;
  created: number;
  updated: number;
  deleted: number;
};

const DAY_MS = 86_400_000;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function wibDateKey(value: Date): string {
  return new Date(value.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

export async function auditDailySeries(db: Knex, days = 7): Promise<AuditDailyPoint[]> {
  const span = Math.min(31, Math.max(1, days));
  const today = new Date(Date.now() + WIB_OFFSET_MS);
  today.setUTCHours(0, 0, 0, 0);

  const points = new Map<string, AuditDailyPoint>();
  for (let offset = span - 1; offset >= 0; offset -= 1) {
    const day = new Date(today.getTime() - offset * DAY_MS);
    const key = day.toISOString().slice(0, 10);
    points.set(key, {
      key,
      label: WEEKDAYS[day.getUTCDay()] ?? "",
      total: 0,
      login: 0,
      created: 0,
      updated: 0,
      deleted: 0,
    });
  }

  const since = new Date(today.getTime() - (span - 1) * DAY_MS - WIB_OFFSET_MS).toISOString();
  const rows = await db<AuditLogRow>("audit_logs")
    .select("action", "created_at")
    .where("created_at", ">=", since);

  for (const row of rows) {
    const point = points.get(wibDateKey(new Date(row.created_at)));
    if (!point) continue;
    point.total += 1;
    if (row.action === "auth.login") point.login += 1;
    else if (row.action === "user.created") point.created += 1;
    else if (row.action === "user.updated") point.updated += 1;
    else if (row.action === "user.deleted") point.deleted += 1;
  }

  return [...points.values()];
}
