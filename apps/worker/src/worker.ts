import { pino } from "pino";
import { createDbFromEnv } from "@app/db";
import {
  claimJob,
  claimScheduledTask,
  completeJob,
  ensureScheduleRow,
  enqueueJob,
  failJob,
  queueStats,
  recoverStaleJobs,
} from "@app/queue";
import { loadEnv, nowIso } from "@app/shared";
import { createHandlers } from "./jobs/index.ts";
import { nextRunAt, schedules } from "./schedule.ts";

const BATCH_SIZE = 25;

export async function runWorker(): Promise<void> {
  const env = loadEnv();
  const db = createDbFromEnv(env);
  const logger = pino({ level: env.LOG_LEVEL, base: { service: "worker", pid: process.pid } });
  const handlers = createHandlers({ db, logger });

  const staleBefore = new Date(Date.now() - env.WORKER_STALE_AFTER_MS).toISOString();
  const recovered = await recoverStaleJobs(db, staleBefore);
  if (recovered > 0) logger.warn({ recovered }, "recovered stale running jobs");

  for (const definition of schedules) {
    const next = nextRunAt(definition.cron);
    if (next) await ensureScheduleRow(db, definition.key, next);
  }

  logger.info(
    { tickMs: env.WORKER_TICK_MS, scheduler: env.SCHEDULER_ENABLED, schedules: schedules.length },
    "worker started",
  );

  let stopped = false;
  let current: Promise<void> | null = null;

  async function processJobs(): Promise<void> {
    for (let index = 0; index < BATCH_SIZE; index += 1) {
      const job = await claimJob(db, "default");
      if (!job) return;

      const handler = handlers[job.name];
      if (!handler) {
        const status = await failJob(
          db,
          job,
          new Error(`No handler registered for "${job.name}".`),
        );
        logger.error({ jobId: job.id, name: job.name, status }, "unhandled job");
        continue;
      }

      try {
        await handler(job);
        await completeJob(db, job.id);
        logger.info({ jobId: job.id, name: job.name }, "job completed");
      } catch (error) {
        const status = await failJob(db, job, error);
        logger.error(
          {
            jobId: job.id,
            name: job.name,
            attempts: job.attempts,
            maxAttempts: job.max_attempts,
            status,
            error: error instanceof Error ? error.message : String(error),
          },
          "job failed",
        );
      }
    }
  }

  async function runScheduler(): Promise<void> {
    if (!env.SCHEDULER_ENABLED) return;

    for (const definition of schedules) {
      const now = nowIso();
      const next = nextRunAt(definition.cron);
      if (!next) continue;

      const claimed = await claimScheduledTask(db, definition.key, now, next);
      if (!claimed) continue;

      const jobId = await enqueueJob(db, {
        name: definition.job,
        queue: definition.queue ?? "default",
        payload: {
          ...(typeof definition.payload === "object" ? definition.payload : {}),
          schedule: definition.key,
        },
        idempotencyKey: `${definition.key}:${now}`,
      });
      logger.info({ schedule: definition.key, jobId }, "scheduled job enqueued");
    }
  }

  async function tick(): Promise<void> {
    await processJobs();
    await runScheduler();
  }

  function scheduleTick(): void {
    if (current) return;
    current = tick()
      .catch((error: unknown) => {
        logger.error(
          { error: error instanceof Error ? error.message : String(error) },
          "worker tick failed",
        );
      })
      .finally(() => {
        current = null;
      });
  }

  const interval = setInterval(scheduleTick, env.WORKER_TICK_MS);
  scheduleTick();

  await new Promise<void>((resolve) => {
    const shutdown = (signal: NodeJS.Signals) => {
      if (stopped) return;
      stopped = true;
      clearInterval(interval);
      logger.info({ signal }, "worker shutting down");
      resolve();
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  });

  if (current) await current;

  const stats = await queueStats(db);
  logger.info({ stats }, "worker stopped");
  await db.destroy();
}
