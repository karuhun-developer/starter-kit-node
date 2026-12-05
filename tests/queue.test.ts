import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Knex } from "knex";
import { createDb } from "@app/db";
import { migrate } from "@app/db";
import {
  completeJob,
  enqueueJob,
  claimJob,
  failJob,
  queueStats,
  recoverStaleJobs,
  retryJob,
} from "@app/queue";
import { nowIso } from "@app/shared";

let db: Knex;

beforeEach(async () => {
  db = createDb({ client: "sqlite", filename: ":memory:" });
  await migrate(db);
});

afterEach(async () => {
  await db.destroy();
});

describe("queue repository", () => {
  it("enqueues, claims and completes a job", async () => {
    const id = await enqueueJob(db, {
      name: "queue.heartbeat",
      payload: { hello: "world" },
    });

    const claimed = await claimJob(db);
    expect(claimed?.id).toBe(id);
    expect(claimed?.status).toBe("running");
    expect(claimed?.attempts).toBe(1);
    expect(claimed?.data).toEqual({ hello: "world" });

    await completeJob(db, id);
    const stats = await queueStats(db);
    expect(stats.done).toBe(1);
    expect(stats.pending).toBe(0);
  });

  it("does not claim jobs scheduled in the future", async () => {
    await enqueueJob(db, {
      name: "session.cleanup",
      runAt: new Date(Date.now() + 60_000).toISOString(),
    });

    expect(await claimJob(db)).toBeNull();
  });

  it("reschedules a failed job with backoff and eventually marks it failed", async () => {
    const id = await enqueueJob(db, { name: "queue.heartbeat", maxAttempts: 1 });
    const claimed = await claimJob(db);
    expect(claimed).not.toBeNull();

    const status = await failJob(db, claimed!, new Error("boom"));
    expect(status).toBe("failed");

    const row = await db("jobs").where("id", id).first();
    expect(row.status).toBe("failed");
    expect(row.last_error).toBe("boom");

    expect(await retryJob(db, id)).toBe(true);
    const retried = await db("jobs").where("id", id).first();
    expect(retried.status).toBe("pending");
    expect(retried.attempts).toBe(0);
  });

  it("deduplicates idempotency keys", async () => {
    const first = await enqueueJob(db, { name: "queue.heartbeat", idempotencyKey: "once" });
    const second = await enqueueJob(db, { name: "queue.heartbeat", idempotencyKey: "once" });
    expect(second).toBe(first);

    const count = await db("jobs").count({ count: "id" }).first();
    expect(Number(count?.count)).toBe(1);
  });

  it("recovers stale running jobs", async () => {
    const id = await enqueueJob(db, { name: "queue.heartbeat" });
    const claimed = await claimJob(db);
    expect(claimed?.id).toBe(id);

    await db("jobs")
      .where("id", id)
      .update({ locked_at: new Date(Date.now() - 3_600_000).toISOString() });
    const recovered = await recoverStaleJobs(db, nowIso());
    expect(recovered).toBe(1);

    const row = await db("jobs").where("id", id).first();
    expect(row.status).toBe("pending");
    expect(row.locked_at).toBeNull();
  });
});
