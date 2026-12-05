import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("scheduled_tasks", (table) => {
    table.string("key", 80).primary();
    table.string("last_run_at", 32).nullable();
    table.string("next_run_at", 32).nullable();
    table.string("locked_at", 32).nullable();
    table.string("created_at", 32).notNullable();
    table.string("updated_at", 32).notNullable();

    table.index(["next_run_at"], "scheduled_tasks_next_run_index");
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("scheduled_tasks");
}
