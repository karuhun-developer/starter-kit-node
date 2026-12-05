import { mkdirSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type Database from "better-sqlite3";
import knex, { type Knex } from "knex";
import { loadEnv, type Env } from "@app/shared";

const projectRoot = fileURLToPath(new URL("../../../", import.meta.url));

function resolveSqlitePath(filename: string): string {
  if (filename === ":memory:" || isAbsolute(filename)) return filename;
  return resolve(projectRoot, filename);
}

export type SqliteDbConfig = {
  client: "sqlite";
  filename: string;
};

export type MysqlDbConfig = {
  client: "mysql";
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  poolMin?: number;
  poolMax?: number;
  allowPublicKeyRetrieval?: boolean;
};

export type DbConfig = SqliteDbConfig | MysqlDbConfig;

function sqlitePool(filename: string) {
  const isMemory = filename === ":memory:";
  if (!isMemory) {
    mkdirSync(dirname(filename), { recursive: true });
  }

  return {
    min: 1,
    max: 1,
    afterCreate: (
      connection: Database.Database,
      done: (error: Error | null, conn: Database.Database) => void,
    ) => {
      try {
        connection.pragma("busy_timeout = 5000");
        connection.pragma("foreign_keys = ON");
        if (!isMemory) {
          connection.pragma("journal_mode = WAL");
          connection.pragma("synchronous = NORMAL");
        }
        done(null, connection);
      } catch (error) {
        done(error instanceof Error ? error : new Error(String(error)), connection);
      }
    },
  };
}

export function createDb(config: DbConfig): Knex {
  if (config.client === "sqlite") {
    const filename = resolveSqlitePath(config.filename);
    return knex({
      client: "better-sqlite3",
      connection: { filename },
      useNullAsDefault: true,
      pool: sqlitePool(filename),
    });
  }

  return knex({
    client: "mysql2",
    connection: {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      charset: "utf8mb4",
      timezone: "Z",
      dateStrings: true,
      supportBigNumbers: true,
      bigNumberStrings: false,
      allowPublicKeyRetrieval: config.allowPublicKeyRetrieval ?? false,
    } as unknown as Knex.Config["connection"],
    pool: {
      min: config.poolMin ?? 1,
      max: config.poolMax ?? 10,
    },
  });
}

export function createDbFromEnv(env: Env = loadEnv()): Knex {
  if (env.DATABASE_CLIENT === "mysql") {
    return createDb({
      client: "mysql",
      host: env.MYSQL_HOST,
      port: env.MYSQL_PORT,
      user: env.MYSQL_USER,
      password: env.MYSQL_PASSWORD,
      database: env.MYSQL_DATABASE,
      poolMin: env.MYSQL_POOL_MIN,
      poolMax: env.MYSQL_POOL_MAX,
      allowPublicKeyRetrieval: env.MYSQL_ALLOW_PUBLIC_KEY_RETRIEVAL,
    });
  }

  return createDb({ client: "sqlite", filename: env.DATABASE_PATH });
}

export function dialectOf(db: Knex): "sqlite" | "mysql" {
  return String(db.client.config.client).startsWith("better-sqlite3") ? "sqlite" : "mysql";
}
