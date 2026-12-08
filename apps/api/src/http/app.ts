import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import cors from "cors";
import express, { Router } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import type { Knex } from "knex";
import type { Logger } from "pino";
import { pino } from "pino";
import { pinoHttp } from "pino-http";
import { Scalar } from "@scalar/express-api-reference";
import type { Env } from "@app/shared";
import { API_PREFIX, errors } from "@app/shared";
import { errorHandler, notFoundHandler } from "./errors.ts";
import { authRoutes } from "../routes/auth.ts";
import { dashboardRoutes } from "../routes/dashboard.ts";
import { healthRoutes } from "../routes/health.ts";
import { queueRoutes } from "../routes/queue.ts";
import { roleRoutes } from "../routes/roles.ts";
import { userRoutes } from "../routes/users.ts";
import { openApiDocument } from "../openapi.ts";

export type AppOptions = {
  db: Knex;
  env: Env;
  logger?: Logger;
  rateLimitEnabled?: boolean;
};

const docsCustomCss = `
:root,
.dark-mode,
.light-mode {
  --scalar-color-accent: #38e0a5 !important;
  --scalar-background-1: #070807 !important;
  --scalar-background-2: #0c0f0d !important;
  --scalar-background-3: #111412 !important;
  --scalar-background-accent: #38e0a51f !important;
  --scalar-color-1: #e8f0ec !important;
  --scalar-color-2: #9aa6a0 !important;
  --scalar-color-3: #6b7772 !important;
  --scalar-color-blue: #38e0a5 !important;
  --scalar-border-color: #252c28 !important;
  --scalar-sidebar-background-1: #0c0f0d !important;
  --scalar-sidebar-color-1: #e8f0ec !important;
  --scalar-sidebar-color-2: #9aa6a0 !important;
  --scalar-sidebar-color-active: #38e0a5 !important;
  --scalar-sidebar-border-color: #252c28 !important;
  --scalar-sidebar-item-hover-background: #141a16 !important;
  --scalar-sidebar-item-active-background: #38e0a514 !important;
  --scalar-sidebar-search-background: #111412 !important;
  --scalar-sidebar-search-border-color: #252c28 !important;
  --scalar-sidebar-search-color: #9aa6a0 !important;
  --scalar-button-1: #38e0a5 !important;
  --scalar-button-1-color: #04120c !important;
  --scalar-button-1-hover: #5eeab8 !important;
  --scalar-font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
}
`;

export function createApp(options: AppOptions): express.Express {
  const { db, env } = options;
  const logger = options.logger ?? pino({ level: env.LOG_LEVEL });
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(
    pinoHttp({
      logger,
      genReqId: (request, response) => {
        const id = request.headers["x-request-id"] ?? randomUUID();
        const value = Array.isArray(id) ? id[0] : id;
        response.setHeader("x-request-id", value ?? randomUUID());
        return value ?? randomUUID();
      },
    }),
  );

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );

  const allowedOrigins = (env.CORS_ORIGIN ? env.CORS_ORIGIN.split(",") : [env.APP_URL])
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(errors.forbidden(`Origin ${origin} tidak diizinkan.`));
      },
      credentials: true,
    }),
  );

  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  if (options.rateLimitEnabled !== false) {
    const loginLimiter = rateLimit({
      windowMs: 10 * 60 * 1000,
      limit: 20,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_request, _response, next) => {
        next(errors.tooManyRequests());
      },
    });
    app.use(`${API_PREFIX}/auth/login`, loginLimiter);
  }

  const api = Router();
  api.use(healthRoutes(db, env));
  api.use("/auth", authRoutes(db, env));
  api.use("/dashboard", dashboardRoutes(db));
  api.use("/roles", roleRoutes(db));
  api.use("/users", userRoutes(db));
  api.use("/admin/queue", queueRoutes(db));
  app.use(API_PREFIX, api);

  app.get("/openapi.json", (_request, response) => {
    response.json(openApiDocument);
  });

  app.use(
    "/docs",
    Scalar({
      url: "/openapi.json",
      theme: "deepSpace",
      darkMode: true,
      forceDarkModeState: "dark",
      hideDarkModeToggle: true,
      showDeveloperTools: "never",
      hideClientButton: true,
      mcp: { disabled: true },
      telemetry: false,
      customCss: docsCustomCss,
      pageTitle: `${env.APP_NAME} API Reference`,
    }),
  );

  app.get("/", (_request, response) => {
    response.redirect("/docs");
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
