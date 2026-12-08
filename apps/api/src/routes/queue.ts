import { Router } from "express";
import type { Knex } from "knex";
import { listFailedJobs, queueStats, retryJob } from "@app/queue";
import { errors } from "@app/shared";
import { requireSuperadmin } from "../http/middleware/auth.ts";
import { pathParam } from "../http/params.ts";

export function queueRoutes(db: Knex): Router {
  const router = Router();

  router.get("/stats", requireSuperadmin(db), async (_request, response) => {
    const [stats, failed] = await Promise.all([queueStats(db), listFailedJobs(db, 10)]);
    response.json({ data: { stats, failed } });
  });

  router.post("/:id/retry", requireSuperadmin(db), async (request, response) => {
    const id = pathParam(request, "id");
    const ok = await retryJob(db, id);
    if (!ok) throw errors.notFound("Job tidak ditemukan atau tidak bisa diulang.");
    response.json({ data: { id, status: "pending" } });
  });

  return router;
}
