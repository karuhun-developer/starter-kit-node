import { loadEnv } from "@app/shared";
import { createDbFromEnv } from "./client.ts";
import { makeMigration, migrate, migrationStatus, rollback, rollbackAll } from "./migrator.ts";
import { seed } from "./seeds/index.ts";

function flag(name: string): string | undefined {
  const prefix = `--${name}=`;
  const hit = process.argv.find((arg) => arg.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : undefined;
}

function positional(): string[] {
  return process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
}

async function main(): Promise<void> {
  const [command, argument] = positional();
  const env = loadEnv();

  if (!command) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  if (command === "make") {
    if (!argument) throw new Error("Usage: pnpm db:make create_notes_table");
    const file = await makeMigration(argument);
    console.log(`Created migration packages/db/src/migrations/${file}`);
    return;
  }

  if (command === "fresh" && env.NODE_ENV === "production" && flag("force") !== "true") {
    throw new Error("db:fresh is blocked in production. Pass --force=true if you really mean it.");
  }

  const db = createDbFromEnv(env);
  try {
    if (command === "migrate") {
      const result = await migrate(db);
      if (result.applied.length === 0) {
        console.log("Nothing to migrate. Database is up to date.");
      } else {
        console.log(`Migrated batch ${result.batch}:`);
        for (const file of result.applied) console.log(`  + ${file}`);
      }
      return;
    }

    if (command === "rollback") {
      const steps = Number(flag("step") ?? 1);
      const result = await rollback(db, Number.isFinite(steps) && steps > 0 ? steps : 1);
      if (result.reverted.length === 0) {
        console.log("Nothing to roll back.");
      } else {
        console.log(`Rolled back batch ${result.batches.join(", ")}:`);
        for (const file of result.reverted) console.log(`  - ${file}`);
      }
      return;
    }

    if (command === "status") {
      const rows = await migrationStatus(db);
      if (rows.length === 0) {
        console.log("No migration files found.");
        return;
      }
      for (const row of rows) {
        const batch = row.batch === null ? "-" : String(row.batch);
        console.log(`${row.status === "applied" ? "[x]" : "[ ]"} ${row.name}  batch=${batch}`);
      }
      return;
    }

    if (command === "seed") {
      const result = await seed(db);
      console.log(
        `Seed complete. Created: ${result.created.length}, skipped: ${result.skipped.length}`,
      );
      for (const email of result.created) console.log(`  + ${email}`);
      return;
    }

    if (command === "fresh") {
      await rollbackAll(db);
      const result = await migrate(db);
      const seeded = await seed(db);
      console.log(
        `Fresh database ready. Migrations: ${result.applied.length}, seeds: ${seeded.created.length}`,
      );
      return;
    }

    printUsage();
    process.exitCode = 1;
  } finally {
    await db.destroy();
  }
}

function printUsage(): void {
  console.log(`Database commands

  pnpm db:make <name>        Create a timestamped migration file
  pnpm db:migrate            Run pending migrations in a new batch
  pnpm db:rollback           Roll back the last batch
  pnpm db:rollback --step=2  Roll back the last two batches
  pnpm db:status             Show applied and pending migrations
  pnpm db:seed               Insert the admin account and demo data
  pnpm db:fresh              Roll back everything, migrate, then seed
`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
