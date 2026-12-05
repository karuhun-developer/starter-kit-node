import { Router } from "express";
import type { Knex } from "knex";
import type { Env } from "@app/shared";
import { appVersion, nowIso } from "@app/shared";

export function healthRoutes(db: Knex, env: Env): Router {
  const router = Router();

  router.get("/health", (_request, response) => {
    response.json({
      data: {
        status: "ok",
        name: env.APP_NAME,
        version: appVersion(),
        time: nowIso(),
      },
    });
  });

  router.get("/ready", async (_request, response) => {
    try {
      await db.raw("select 1");
      response.json({ data: { status: "ready", dependencies: { database: "up" } } });
    } catch (error) {
      response.status(503).json({
        error: {
          code: "NOT_READY",
          message: "Database belum siap.",
          details: { database: error instanceof Error ? error.message : String(error) },
        },
      });
    }
  });

  router.get("/meta", (_request, response) => {
    response.json({
      data: {
        name: env.APP_NAME,
        version: appVersion(),
        environment: env.NODE_ENV,
        apiUrl: env.API_URL,
        appUrl: env.APP_URL,
      },
    });
  });

  return router;
}
