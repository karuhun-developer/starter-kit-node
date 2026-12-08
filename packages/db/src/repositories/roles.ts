import type { Knex } from "knex";
import type { PublicRole } from "@app/shared";
import { nowIso } from "@app/shared";
import { slugify } from "../migrator.ts";
import type { RoleRow, RoleWithCountRow } from "../schema.ts";

export type CreateRoleRow = {
  name: string;
  description?: string;
  isSystem?: boolean;
  sortOrder?: number;
};

export function toPublicRole(row: RoleRow, userCount = 0): PublicRole {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    isSystem: Boolean(row.is_system),
    sortOrder: Number(row.sort_order),
    userCount,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type RoleSortField = "name" | "description" | "is_system" | "user_count" | "created_at";
type SortOrder = "asc" | "desc";

export type ListRolesInput = {
  q?: string;
  sort?: RoleSortField;
  order?: SortOrder;
  page?: number;
  limit?: number;
};

const ROLE_SORT_COLUMNS: Record<RoleSortField, string> = {
  name: "r.name",
  description: "r.description",
  is_system: "r.is_system",
  user_count: "user_count",
  created_at: "r.created_at",
};

export type ListRolesResult = {
  rows: Array<{ role: RoleRow; userCount: number }>;
  total: number;
};

export async function listRoles(db: Knex, input: ListRolesInput = {}): Promise<ListRolesResult> {
  const q = input.q?.trim().toLowerCase() ?? "";
  const page = input.page ?? 1;
  const limit = input.limit ?? 100;
  const sortColumn = ROLE_SORT_COLUMNS[input.sort ?? "created_at"];
  const order = input.order ?? "desc";

  const totalQuery = db<RoleRow>("roles as r");
  if (q) {
    const needle = `%${q}%`;
    totalQuery.where((builder) => {
      builder
        .whereRaw("LOWER(r.name) LIKE ?", [needle])
        .orWhereRaw("LOWER(r.description) LIKE ?", [needle])
        .orWhereRaw("LOWER(r.id) LIKE ?", [needle]);
    });
  }
  const totalRow = (await totalQuery.count({ count: "r.id" }).first()) as unknown as
    { count: string | number } | undefined;
  const total = Number(totalRow?.count ?? 0);

  const rowsQuery = db<RoleRow>("roles as r").leftJoin("users as u", "u.role", "r.id");
  if (q) {
    const needle = `%${q}%`;
    rowsQuery.where((builder) => {
      builder
        .whereRaw("LOWER(r.name) LIKE ?", [needle])
        .orWhereRaw("LOWER(r.description) LIKE ?", [needle])
        .orWhereRaw("LOWER(r.id) LIKE ?", [needle]);
    });
  }

  const rows = (await rowsQuery
    .select("r.*")
    .count({ user_count: "u.id" })
    .groupBy(
      "r.id",
      "r.name",
      "r.description",
      "r.is_system",
      "r.sort_order",
      "r.created_at",
      "r.updated_at",
    )
    .orderBy(sortColumn, order)
    .orderBy("r.name", "asc")
    .limit(limit)
    .offset((page - 1) * limit)) as unknown as RoleWithCountRow[];

  return {
    rows: rows.map((row) => ({
      role: row,
      userCount: Number(row.user_count ?? 0),
    })),
    total,
  };
}

export async function findRoleById(db: Knex, id: string): Promise<RoleRow | null> {
  const row = await db<RoleRow>("roles").where("id", id).first();
  return row ?? null;
}

export async function findRoleByName(db: Knex, name: string): Promise<RoleRow | null> {
  const row = await db<RoleRow>("roles").whereRaw("LOWER(name) = ?", [name.toLowerCase()]).first();
  return row ?? null;
}

async function uniqueRoleId(db: Knex, name: string): Promise<string> {
  const base = slugify(name) || "peran";
  let candidate = base.slice(0, 32);
  let suffix = 2;

  while (await findRoleById(db, candidate)) {
    const ending = `_${suffix}`;
    candidate = `${base.slice(0, 32 - ending.length)}${ending}`;
    suffix += 1;
  }

  return candidate;
}

export async function createRole(db: Knex, input: CreateRoleRow): Promise<RoleRow> {
  const now = nowIso();
  const row: RoleRow = {
    id: await uniqueRoleId(db, input.name),
    name: input.name,
    description: input.description ?? "",
    is_system: input.isSystem ?? false,
    sort_order: input.sortOrder ?? 100,
    created_at: now,
    updated_at: now,
  };
  await db<RoleRow>("roles").insert(row);
  return row;
}

export type UpdateRoleRow = Partial<Pick<RoleRow, "name" | "description" | "sort_order">>;

export async function updateRole(
  db: Knex,
  id: string,
  patch: UpdateRoleRow,
): Promise<RoleRow | null> {
  if (Object.keys(patch).length > 0) {
    await db<RoleRow>("roles")
      .where("id", id)
      .update({ ...patch, updated_at: nowIso() });
  }
  return findRoleById(db, id);
}

export async function deleteRole(db: Knex, id: string): Promise<number> {
  return db<RoleRow>("roles").where("id", id).delete();
}

export async function countUsersForRole(db: Knex, id: string): Promise<number> {
  const row = (await db("users").where("role", id).count({ count: "id" }).first()) as unknown as
    { count: string | number } | undefined;
  return Number(row?.count ?? 0);
}

export async function ensureDefaultRoles(db: Knex): Promise<void> {
  const defaults: Array<{ id: string; input: CreateRoleRow }> = [
    {
      id: "superadmin",
      input: {
        name: "Superadmin",
        description: "Akses penuh ke dashboard, pengguna, dan pengaturan peran.",
        isSystem: true,
        sortOrder: 0,
      },
    },
    {
      id: "user",
      input: {
        name: "User",
        description: "Akses standar ke dashboard dan profil sendiri.",
        isSystem: true,
        sortOrder: 10,
      },
    },
  ];

  const now = nowIso();
  for (const item of defaults) {
    if (await findRoleById(db, item.id)) continue;
    await db<RoleRow>("roles").insert({
      id: item.id,
      name: item.input.name,
      description: item.input.description ?? "",
      is_system: true,
      sort_order: item.input.sortOrder ?? 0,
      created_at: now,
      updated_at: now,
    });
  }
}
