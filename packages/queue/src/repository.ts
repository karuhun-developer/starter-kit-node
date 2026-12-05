import type { Knex } from "knex";
import { newId, nowIso } from "@app/shared";
import type { ClaimedJob, EnqueueInput, JobRow, JobStatus, QueueStats } from "./types.ts";

function isSqlite(db: Knex): boolean {
  return String(db.client.config.client).startsWith("better-sqlite3");
}

export function parsePayload(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return raw;
  }
}

export async function enqueueJob(db: Knex, input: EnqueueInput): Promise<string> {
  if (input.idempotencyKey) {
    const existing = await db<JobRow>("jobs")
      .where("idempotency_key", input.idempotencyKey)
      .first();
    if (existing) return existing.id;
  }

  const now = new Date();
  const id = newId("job");
  await db<JobRow>("jobs").insert({
    id,
    queue: input.queue ?? "default",
    name: input.name,
    payload: JSON.stringify(input.payload ?? {}),
    status: "pending",
    priority: input.priority ?? 0,
    run_at: input.runAt ?? now.toISOString(),
    attempts: 0,
    max_attempts: input.maxAttempts ?? 5,
    locked_at: null,
    idempotency_key: input.idempotencyKey ?? null,
    last_error: null,
    created_at: nowIso(),
    updated_at: nowIso(),
  });

  return id;
}

export async function claimJob(db: Knex, queue = "default"): Promise<ClaimedJob | null> {
  const now = nowIso();

  return db.transaction(async (trx) => {
    const query = trx<JobRow>("jobs")
      .where("status", "pending")
      .andWhere("run_at", "<=", now)
      .andWhere("queue", queue)
      .orderBy([
        { column: "priority", order: "desc" },
        { column: "run_at", order: "asc" },
      ])
      .limit(1);

    if (!isSqlite(db)) {
      query.forUpdate().skipLocked();
    }

    const candidate = await query.first();
    if (!candidate) return null;

    const attempts = candidate.attempts + 1;
    const updated = await trx<JobRow>("jobs")
      .where("id", candidate.id)
      .where("status", "pending")
      .update({
        status: "running",
        attempts,
        locked_at: now,
        updated_at: now,
      });

    if (updated === 0) return null;

    return {
      ...candidate,
      status: "running" as JobStatus,
      attempts,
      locked_at: now,
      updated_at: now,
      data: parsePayload(candidate.payload),
      rawPayload: candidate.payload,
    };
  });
}

export async function completeJob(db: Knex, id: string): Promise<void> {
  await db<JobRow>("jobs").where("id", id).update({
    status: "done",
    locked_at: null,
    last_error: null,
    updated_at: nowIso(),
  });
}

export async function failJob(
  db: Knex,
  job: Pick<JobRow, "id" | "attempts" | "max_attempts">,
  error: unknown,
): Promise<JobStatus> {
  const message = error instanceof Error ? error.message : String(error);
  const now = new Date();
  const exhausted = job.attempts >= job.max_attempts;

  if (exhausted) {
    await db<JobRow>("jobs")
      .where("id", job.id)
      .update({
        status: "failed",
        locked_at: null,
        last_error: message.slice(0, 2000),
        updated_at: now.toISOString(),
      });
    return "failed";
  }

  const backoffMinutes = Math.min(60, 2 ** Math.max(0, job.attempts - 1));
  await db<JobRow>("jobs")
    .where("id", job.id)
    .update({
      status: "pending",
      locked_at: null,
      run_at: new Date(now.getTime() + backoffMinutes * 60_000).toISOString(),
      last_error: message.slice(0, 2000),
      updated_at: now.toISOString(),
    });
  return "pending";
}

export async function recoverStaleJobs(db: Knex, staleBefore: string): Promise<number> {
  return db<JobRow>("jobs")
    .where("status", "running")
    .andWhere("locked_at", "<", staleBefore)
    .update({
      status: "pending",
      locked_at: null,
      updated_at: nowIso(),
    });
}

export async function retryJob(db: Knex, id: string): Promise<boolean> {
  const updated = await db<JobRow>("jobs")
    .where("id", id)
    .whereIn("status", ["failed", "pending"])
    .update({
      status: "pending",
      attempts: 0,
      locked_at: null,
      last_error: null,
      run_at: nowIso(),
      updated_at: nowIso(),
    });
  return updated > 0;
}

export async function queueStats(db: Knex): Promise<QueueStats> {
  const statusRows = (await db<JobRow>("jobs")
    .select("status")
    .count({ count: "id" })
    .groupBy("status")) as unknown as Array<{ status: JobStatus; count: string | number }>;

  const stats: QueueStats = {
    pending: 0,
    running: 0,
    done: 0,
    failed: 0,
    total: 0,
    oldestPendingAt: null,
    queues: [],
  };

  for (const row of statusRows) {
    const value = Number(row.count);
    stats[row.status] = value;
    stats.total += value;
  }

  const oldest = (await db<JobRow>("jobs")
    .where("status", "pending")
    .min("run_at as run_at")
    .first()) as { run_at: string | null } | undefined;
  stats.oldestPendingAt = oldest?.run_at ?? null;

  const queueRows = (await db<JobRow>("jobs")
    .select("queue")
    .where("status", "pending")
    .count({ count: "id" })
    .groupBy("queue")) as unknown as Array<{ queue: string; count: string | number }>;
  stats.queues = queueRows.map((row) => ({ queue: row.queue, pending: Number(row.count) }));

  return stats;
}

export async function listFailedJobs(db: Knex, limit = 20): Promise<JobRow[]> {
  return db<JobRow>("jobs")
    .where("status", "failed")
    .orderBy("updated_at", "desc")
    .limit(Math.min(100, Math.max(1, limit)));
}

export async function listScheduledTasks(db: Knex): Promise<
  Array<{
    key: string;
    last_run_at: string | null;
    next_run_at: string | null;
    locked_at: string | null;
  }>
> {
  return db("scheduled_tasks").select("key", "last_run_at", "next_run_at", "locked_at");
}

export async function ensureScheduleRow(db: Knex, key: string, nextRunAt: string): Promise<void> {
  const existing = await db("scheduled_tasks").where("key", key).first();
  if (existing) return;

  const now = nowIso();
  await db("scheduled_tasks").insert({
    key,
    last_run_at: null,
    next_run_at: nextRunAt,
    locked_at: null,
    created_at: now,
    updated_at: now,
  });
}

export async function claimScheduledTask(
  db: Knex,
  key: string,
  now: string,
  nextRunAt: string,
): Promise<boolean> {
  const updated = await db("scheduled_tasks")
    .where("key", key)
    .andWhere((builder) => {
      builder.whereNull("next_run_at").orWhere("next_run_at", "<=", now);
    })
    .update({
      last_run_at: now,
      next_run_at: nextRunAt,
      locked_at: now,
      updated_at: now,
    });

  return updated > 0;
}
