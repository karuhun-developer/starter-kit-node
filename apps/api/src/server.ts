import { pino } from "pino";
import { createDbFromEnv } from "@app/db";
import { loadEnv } from "@app/shared";
import { createApp } from "./http/app.ts";

const env = loadEnv();
const logger = pino({ level: env.LOG_LEVEL, base: { service: "api", pid: process.pid } });
const db = createDbFromEnv(env);
const app = createApp({ db, env, logger });

const server = app.listen(env.API_PORT, () => {
  logger.info({ port: env.API_PORT, env: env.NODE_ENV }, "api listening");
  logger.info({ docs: `http://localhost:${env.API_PORT}/docs` }, "api reference ready");
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info({ signal }, "api shutting down");
  server.close(() => {
    void db.destroy().then(() => {
      process.exit(0);
    });
  });
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
