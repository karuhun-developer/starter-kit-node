import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("audit_logs", (table) => {
    table.string("id", 64).primary();
    table.string("actor_id", 64).nullable();
    table.string("action", 80).notNullable();
    table.string("target_type", 48).notNullable();
    table.string("target_id", 80).notNullable();
    table.text("metadata").notNullable();
    table.string("ip", 64).nullable();
    table.string("created_at", 32).notNullable();

    table.index(["created_at"], "audit_logs_created_at_index");
    table.index(["actor_id"], "audit_logs_actor_id_index");
    table.index(["target_type", "target_id"], "audit_logs_target_index");
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("audit_logs");
}
