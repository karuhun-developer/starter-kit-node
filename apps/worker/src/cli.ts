import { createDbFromEnv } from "@app/db";
import { enqueueJob, listFailedJobs, listScheduledTasks, queueStats, retryJob } from "@app/queue";
import { loadEnv } from "@app/shared";
import { schedules } from "./schedule.ts";
import { runWorker } from "./worker.ts";

function positional(): string[] {
  return process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
}

async function main(): Promise<void> {
  const [command, argument, third] = positional();

  if (command === "work") {
    await runWorker();
    return;
  }

  const env = loadEnv();
  const db = createDbFromEnv(env);

  try {
    if (command === "stats") {
      const stats = await queueStats(db);
      console.log("Queue stats");
      console.log(
        `  pending ${stats.pending}  running ${stats.running}  done ${stats.done}  failed ${stats.failed}`,
      );
      console.log(`  total   ${stats.total}`);
      console.log(`  oldest pending: ${stats.oldestPendingAt ?? "-"}`);
      for (const row of stats.queues) console.log(`  queue ${row.queue}: ${row.pending} pending`);

      const failed = await listFailedJobs(db, 10);
      if (failed.length > 0) {
        console.log("\nRecent failed jobs");
        for (const job of failed) {
          console.log(
            `  ${job.id}  ${job.name}  attempts=${job.attempts}  ${job.last_error ?? ""}`,
          );
        }
      }
      return;
    }

    if (command === "retry") {
      if (!argument) throw new Error("Usage: npm run queue:retry -- <job-id>");
      const ok = await retryJob(db, argument);
      console.log(
        ok
          ? `Job ${argument} queued for retry.`
          : `Job ${argument} was not found or cannot be retried.`,
      );
      process.exitCode = ok ? 0 : 1;
      return;
    }

    if (command === "enqueue") {
      if (!argument) throw new Error("Usage: npm run queue:enqueue -- <job-name> [json-payload]");
      let payload: unknown = {};
      if (third) {
        try {
          payload = JSON.parse(third) as unknown;
        } catch {
          throw new Error("Payload must be valid JSON.");
        }
      }
      const id = await enqueueJob(db, { name: argument, payload });
      console.log(`Enqueued ${argument} as ${id}.`);
      return;
    }

    if (command === "schedule") {
      const rows = await listScheduledTasks(db);
      const byKey = new Map(rows.map((row) => [row.key, row]));
      console.log("Schedules");
      for (const definition of schedules) {
        const row = byKey.get(definition.key);
        console.log(`  ${definition.key}`);
        console.log(`    cron      ${definition.cron}`);
        console.log(`    job       ${definition.job}`);
        console.log(`    last run  ${row?.last_run_at ?? "-"}`);
        console.log(`    next run  ${row?.next_run_at ?? "-"}`);
        console.log(`    ${definition.description}`);
      }
      return;
    }

    console.log(`Worker commands

  npm run queue:work                 Start the worker and scheduler
  npm run queue:stats                Show queue counters and failed jobs
  npm run queue:retry -- <job-id>    Reset a failed job back to pending
  npm run queue:enqueue -- <name> [json]
  npm run queue:schedule             Show schedule definitions and next run
`);
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
