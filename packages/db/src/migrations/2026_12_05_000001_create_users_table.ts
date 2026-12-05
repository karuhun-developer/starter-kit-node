import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("users", (table) => {
    table.string("id", 64).primary();
    table.string("name", 120).notNullable();
    table.string("email", 191).notNullable().unique();
    table.string("password_hash", 255).notNullable();
    table.string("role", 16).notNullable().defaultTo("member");
    table.string("status", 16).notNullable().defaultTo("active");
    table.string("avatar_color", 16).notNullable().defaultTo("#5b57d1");
    table.string("last_login_at", 32).nullable();
    table.string("created_at", 32).notNullable();
    table.string("updated_at", 32).notNullable();

    table.index(["role"], "users_role_index");
    table.index(["status"], "users_status_index");
    table.index(["created_at"], "users_created_at_index");
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("users");
}
