import { Cron } from "croner";

export type ScheduleDefinition = {
  key: string;
  cron: string;
  job: string;
  queue?: string;
  payload?: unknown;
  description: string;
};

export const schedules: ScheduleDefinition[] = [
  {
    key: "session-cleanup",
    cron: "0 3 * * *",
    job: "session.cleanup",
    description: "Delete expired login sessions every day at 03:00.",
  },
  {
    key: "queue-heartbeat",
    cron: "*/15 * * * *",
    job: "queue.heartbeat",
    description: "Emit a queue health heartbeat every 15 minutes.",
  },
];

export function nextRunAt(cron: string, from = new Date()): string | null {
  const next = new Cron(cron).nextRun(from);
  return next ? next.toISOString() : null;
}
