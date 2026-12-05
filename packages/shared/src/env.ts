import { config as loadDotenv } from "dotenv";
import { z } from "zod";

loadDotenv({ quiet: true });

const booleanFromString = z.preprocess((value) => {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string") return value;
  return value === "true" || value === "1";
}, z.boolean());

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_NAME: z.string().min(1).default("Template GW"),
  APP_URL: z.url().default("http://localhost:3000"),
  API_URL: z.url().default("http://localhost:3001"),
  API_PORT: z.coerce.number().int().positive().default(3001),

  DATABASE_CLIENT: z.enum(["sqlite", "mysql"]).default("sqlite"),
  DATABASE_PATH: z.string().min(1).default("./data/app.sqlite"),
  MYSQL_HOST: z.string().default("127.0.0.1"),
  MYSQL_PORT: z.coerce.number().int().positive().default(3306),
  MYSQL_USER: z.string().default("template_gw"),
  MYSQL_PASSWORD: z.string().default(""),
  MYSQL_DATABASE: z.string().default("template_gw"),
  MYSQL_POOL_MIN: z.coerce.number().int().min(0).default(1),
  MYSQL_POOL_MAX: z.coerce.number().int().min(1).default(10),
  MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL: booleanFromString.default(false),

  SESSION_TTL_DAYS: z.coerce.number().int().min(1).default(7),
  COOKIE_SECURE: booleanFromString.default(false),
  CORS_ORIGIN: z.string().default(""),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),

  SEED_ADMIN_NAME: z.string().min(1).default("Admin"),
  SEED_ADMIN_EMAIL: z.email().default("admin@example.com"),
  SEED_ADMIN_PASSWORD: z.string().min(8).default("admin12345"),

  SCHEDULER_ENABLED: booleanFromString.default(true),
  WORKER_TICK_MS: z.coerce.number().int().min(100).default(1500),
  WORKER_STALE_AFTER_MS: z.coerce.number().int().min(10_000).default(600_000),

  SITE_ADDRESS: z.string().default("localhost"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | null = null;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  if (source === process.env && cached) return cached;

  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${details}`);
  }

  if (source === process.env) cached = parsed.data;
  return parsed.data;
}
