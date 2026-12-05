export type JobStatus = "pending" | "running" | "done" | "failed";

export interface JobRow {
  id: string;
  queue: string;
  name: string;
  payload: string;
  status: JobStatus;
  priority: number;
  run_at: string;
  attempts: number;
  max_attempts: number;
  locked_at: string | null;
  idempotency_key: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export type EnqueueInput = {
  name: string;
  queue?: string;
  payload?: unknown;
  runAt?: string;
  priority?: number;
  maxAttempts?: number;
  idempotencyKey?: string;
};

export type ClaimedJob = Omit<JobRow, "payload"> & {
  data: unknown;
  rawPayload: string;
};

export type QueueStats = {
  pending: number;
  running: number;
  done: number;
  failed: number;
  total: number;
  oldestPendingAt: string | null;
  queues: Array<{ queue: string; pending: number }>;
};

export type JobHandler = (job: ClaimedJob) => Promise<void>;
