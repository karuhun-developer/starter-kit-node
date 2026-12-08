import { Router } from "express";
import type { Knex } from "knex";
import {
  auditDailySeries,
  countSuperadmins,
  listAudit,
  listUsers,
  toPublicUser,
  userCounts,
} from "@app/db";
import { queueStats } from "@app/queue";
import { requireAuth } from "../http/middleware/auth.ts";

export function dashboardRoutes(db: Knex): Router {
  const router = Router();

  router.get("/", requireAuth(db), async (_request, response) => {
    const [counts, superadmins, recent, activity, activitySeries, queue] = await Promise.all([
      userCounts(db),
      countSuperadmins(db),
      listUsers(db, { q: "", status: "all", page: 1, limit: 5 }),
      listAudit(db, 8),
      auditDailySeries(db, 7),
      queueStats(db),
    ]);

    response.json({
      data: {
        stats: {
          totalUsers: counts.all,
          activeUsers: counts.active,
          invitedUsers: counts.invited,
          suspendedUsers: counts.suspended,
          superadmins,
        },
        recentUsers: recent.rows.map(toPublicUser),
        activity,
        activitySeries,
        queue,
      },
    });
  });

  return router;
}
