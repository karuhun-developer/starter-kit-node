import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("sessions", (table) => {
    table.string("id", 64).primary();
    table.string("user_id", 64).notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("expires_at", 32).notNullable();
    table.string("ip", 64).nullable();
    table.string("user_agent", 255).nullable();
    table.string("created_at", 32).notNullable();

    table.index(["user_id"], "sessions_user_id_index");
    table.index(["expires_at"], "sessions_expires_at_index");
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("sessions");
}
