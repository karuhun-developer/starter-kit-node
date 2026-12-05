import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Knex } from "knex";
import { nowIso } from "@app/shared";
import { dialectOf } from "./client.ts";
import type { MigrationRow } from "./schema.ts";

const migrationsDir = fileURLToPath(new URL("./migrations/", import.meta.url));
const MIGRATIONS_TABLE = "migrations";

type MigrationModule = {
  up: (db: Knex) => Promise<void>;
  down: (db: Knex) => Promise<void>;
};

export async function ensureMigrationsTable(db: Knex): Promise<void> {
  const exists = await db.schema.hasTable(MIGRATIONS_TABLE);
  if (exists) return;

  await db.schema.createTable(MIGRATIONS_TABLE, (table) => {
    table.increments("id").primary();
    table.string("name", 191).notNullable().unique();
    table.integer("batch").notNullable();
    table.string("executed_at", 32).notNullable();
  });
}

export async function listMigrationFiles(): Promise<string[]> {
  const entries = await readdir(migrationsDir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /^\d{4}_\d{2}_\d{2}_\d{6}_.+\.ts$/.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

async function loadMigration(name: string): Promise<MigrationModule> {
  const url = pathToFileURL(join(migrationsDir, name)).href;
  const module = (await import(url)) as Partial<MigrationModule>;
  if (typeof module.up !== "function" || typeof module.down !== "function") {
    throw new Error(`Migration ${name} must export up() and down().`);
  }
  return module as MigrationModule;
}

async function appliedNames(db: Knex): Promise<Set<string>> {
  const rows = (await db<MigrationRow>(MIGRATIONS_TABLE).select("name")) as Array<{
    name: string;
  }>;
  return new Set(rows.map((row) => row.name));
}

export type MigrateResult = {
  batch: number;
  applied: string[];
};

export async function migrate(db: Knex): Promise<MigrateResult> {
  await ensureMigrationsTable(db);
  const files = await listMigrationFiles();
  const applied = await appliedNames(db);
  const pending = files.filter((file) => !applied.has(file));

  if (pending.length === 0) return { batch: 0, applied: [] };

  const last = (await db<MigrationRow>(MIGRATIONS_TABLE).max("batch as batch").first()) as
    { batch: number | null } | undefined;
  const batch = Number(last?.batch ?? 0) + 1;
  const isSqlite = dialectOf(db) === "sqlite";

  for (const file of pending) {
    const migration = await loadMigration(file);
    if (isSqlite) {
      await db.transaction(async (trx) => {
        await migration.up(trx);
        await trx<MigrationRow>(MIGRATIONS_TABLE).insert({
          name: file,
          batch,
          executed_at: nowIso(),
        });
      });
    } else {
      await migration.up(db);
      await db<MigrationRow>(MIGRATIONS_TABLE).insert({
        name: file,
        batch,
        executed_at: nowIso(),
      });
    }
  }

  return { batch, applied: pending };
}

export type RollbackResult = {
  batches: number[];
  reverted: string[];
};

export async function rollback(db: Knex, steps = 1): Promise<RollbackResult> {
  await ensureMigrationsTable(db);
  const isSqlite = dialectOf(db) === "sqlite";
  const rows = (await db<MigrationRow>(MIGRATIONS_TABLE).orderBy(
    "batch",
    "desc",
  )) as MigrationRow[];
  const batches = [...new Set(rows.map((row) => row.batch))].slice(0, Math.max(1, steps));
  if (batches.length === 0) return { batches: [], reverted: [] };

  const selected = rows.filter((row) => batches.includes(row.batch));
  const reverted: string[] = [];

  for (const row of selected) {
    const migration = await loadMigration(row.name);
    if (isSqlite) {
      await db.transaction(async (trx) => {
        await migration.down(trx);
        await trx<MigrationRow>(MIGRATIONS_TABLE).where("name", row.name).delete();
      });
    } else {
      await migration.down(db);
      await db<MigrationRow>(MIGRATIONS_TABLE).where("name", row.name).delete();
    }
    reverted.push(row.name);
  }

  return { batches, reverted };
}

export async function rollbackAll(db: Knex): Promise<RollbackResult> {
  await ensureMigrationsTable(db);
  const rows = (await db<MigrationRow>(MIGRATIONS_TABLE).select("batch")) as Array<{
    batch: number;
  }>;
  const batches = new Set(rows.map((row) => row.batch));
  return rollback(db, batches.size);
}

export type MigrationStatusRow = {
  name: string;
  status: "applied" | "pending";
  batch: number | null;
  executedAt: string | null;
};

export async function migrationStatus(db: Knex): Promise<MigrationStatusRow[]> {
  await ensureMigrationsTable(db);
  const files = await listMigrationFiles();
  const rows = (await db<MigrationRow>(MIGRATIONS_TABLE).select("*")) as MigrationRow[];
  const byName = new Map(rows.map((row) => [row.name, row]));

  return files.map((file) => {
    const row = byName.get(file);
    return {
      name: file,
      status: row ? "applied" : "pending",
      batch: row?.batch ?? null,
      executedAt: row?.executed_at ?? null,
    };
  });
}

function timestamp(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate()),
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds()),
  ].join("_");
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function makeMigration(name: string): Promise<string> {
  const slug = slugify(name);
  if (!slug) throw new Error("Migration name is required, for example: create_notes_table");

  const file = `${timestamp()}_${slug}.ts`;
  const content = `import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("table_name", (table) => {
    table.string("id", 64).primary();
    table.string("created_at", 32).notNullable();
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("table_name");
}
`;
  const { writeFile, access } = await import("node:fs/promises");
  const target = join(migrationsDir, file);
  try {
    await access(target);
    throw new Error(`Migration file already exists: ${file}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes("already exists")) throw error;
  }
  await writeFile(target, content, "utf8");
  return file;
}
