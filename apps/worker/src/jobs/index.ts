import type { Knex } from "knex";
import type { Logger } from "pino";
import { deleteExpiredSessions } from "@app/db";
import type { ClaimedJob, JobHandler } from "@app/queue";

export function createHandlers(input: { db: Knex; logger: Logger }): Record<string, JobHandler> {
  const { db, logger } = input;

  const handlers: Record<string, JobHandler> = {
    "session.cleanup": async () => {
      const removed = await deleteExpiredSessions(db);
      logger.info({ removed }, "session.cleanup finished");
    },

    "queue.heartbeat": async (job: ClaimedJob) => {
      logger.info({ jobId: job.id, payload: job.data }, "queue.heartbeat received");
    },

    "user.welcome": async (job: ClaimedJob) => {
      const data = job.data as { email?: string; name?: string } | null;
      if (!data?.email) {
        throw new Error("user.welcome requires an email payload.");
      }
      logger.info({ email: data.email, name: data.name }, "welcome message queued for delivery");
    },
  };

  return handlers;
}
