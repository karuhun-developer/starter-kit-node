import type { Knex } from "knex";

const DEFAULT_ROLES = [
  {
    id: "superadmin",
    name: "Superadmin",
    description: "Akses penuh ke dashboard, pengguna, dan pengaturan peran.",
    is_system: true,
    sort_order: 0,
  },
  {
    id: "user",
    name: "User",
    description: "Akses standar ke dashboard dan profil sendiri.",
    is_system: true,
    sort_order: 10,
  },
];

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("roles", (table) => {
    table.string("id", 32).primary();
    table.string("name", 80).notNullable();
    table.string("description", 255).notNullable().defaultTo("");
    table.boolean("is_system").notNullable().defaultTo(false);
    table.integer("sort_order").notNullable().defaultTo(0);
    table.string("created_at", 32).notNullable();
    table.string("updated_at", 32).notNullable();

    table.index(["sort_order"], "roles_sort_order_index");
  });

  const now = new Date().toISOString();
  await db("roles").insert(
    DEFAULT_ROLES.map((role) => ({ ...role, created_at: now, updated_at: now })),
  );

  await db("users").where("role", "admin").update({ role: "superadmin" });
  await db("users").where("role", "member").update({ role: "user" });
}

export async function down(db: Knex): Promise<void> {
  await db("users").where("role", "superadmin").update({ role: "admin" });
  await db("users").whereNotIn("role", ["admin", "member"]).update({ role: "member" });
  await db("users").where("role", "user").update({ role: "member" });
  await db.schema.dropTableIfExists("roles");
}
