import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("jobs", (table) => {
    table.string("id", 64).primary();
    table.string("queue", 64).notNullable();
    table.string("name", 80).notNullable();
    table.text("payload").notNullable();
    table.string("status", 16).notNullable().defaultTo("pending");
    table.integer("priority").notNullable().defaultTo(0);
    table.string("run_at", 32).notNullable();
    table.integer("attempts").notNullable().defaultTo(0);
    table.integer("max_attempts").notNullable().defaultTo(5);
    table.string("locked_at", 32).nullable();
    table.string("idempotency_key", 191).nullable().unique();
    table.text("last_error").nullable();
    table.string("created_at", 32).notNullable();
    table.string("updated_at", 32).notNullable();

    table.index(["status", "run_at"], "jobs_claim_index");
    table.index(["queue"], "jobs_queue_index");
    table.index(["locked_at"], "jobs_locked_at_index");
    table.index(["name"], "jobs_name_index");
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("jobs");
}
