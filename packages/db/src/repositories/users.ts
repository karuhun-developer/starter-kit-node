import type { Knex } from "knex";
import { newId, nowIso, type UserRole, type UserStatus } from "@app/shared";
import type { UserRow } from "../schema.ts";

const AVATAR_COLORS = ["#5b57d1", "#2f7d6d", "#b4552d", "#7a4bb3", "#2f6f9f", "#8a6a1f"];

function avatarColor(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] ?? AVATAR_COLORS[0]!;
}

export async function findUserByEmail(db: Knex, email: string): Promise<UserRow | null> {
  const row = await db<UserRow>("users")
    .whereRaw("LOWER(email) = ?", [email.toLowerCase()])
    .first();
  return row ?? null;
}

export async function findUserById(db: Knex, id: string): Promise<UserRow | null> {
  const row = await db<UserRow>("users").where("id", id).first();
  return row ?? null;
}

export type CreateUserRow = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  lastLoginAt?: string | null;
  createdAt?: string;
};

export async function createUser(db: Knex, input: CreateUserRow): Promise<UserRow> {
  const now = nowIso();
  const id = newId("usr");
  const row: UserRow = {
    id,
    name: input.name,
    email: input.email.toLowerCase(),
    password_hash: input.passwordHash,
    role: input.role,
    status: input.status,
    avatar_color: avatarColor(input.email),
    last_login_at: input.lastLoginAt ?? null,
    created_at: input.createdAt ?? now,
    updated_at: now,
  };
  await db<UserRow>("users").insert(row);
  return row;
}

export type UpdateUserRow = Partial<
  Pick<UserRow, "name" | "email" | "password_hash" | "role" | "status" | "last_login_at">
>;

export async function updateUser(
  db: Knex,
  id: string,
  patch: UpdateUserRow,
): Promise<UserRow | null> {
  if (Object.keys(patch).length > 0) {
    await db<UserRow>("users")
      .where("id", id)
      .update({ ...patch, updated_at: nowIso() });
  }
  return findUserById(db, id);
}

export async function deleteUser(db: Knex, id: string): Promise<number> {
  return db<UserRow>("users").where("id", id).delete();
}

export type UserCounts = {
  all: number;
  active: number;
  invited: number;
  suspended: number;
};

export async function userCounts(db: Knex): Promise<UserCounts> {
  const rows = (await db<UserRow>("users")
    .select("status")
    .count({ count: "id" })
    .groupBy("status")) as unknown as Array<{ status: UserStatus; count: string | number }>;

  const counts: UserCounts = { all: 0, active: 0, invited: 0, suspended: 0 };
  for (const row of rows) {
    const value = Number(row.count);
    counts[row.status] = value;
    counts.all += value;
  }
  return counts;
}

export type UserSortField = "name" | "email" | "role" | "status" | "last_login_at" | "created_at";
type SortOrder = "asc" | "desc";

export type ListUsersInput = {
  q: string;
  status: UserStatus | "all";
  sort?: UserSortField;
  order?: SortOrder;
  page: number;
  limit: number;
};

const USER_SORT_COLUMNS: Record<UserSortField, string> = {
  name: "name",
  email: "email",
  role: "role",
  status: "status",
  last_login_at: "last_login_at",
  created_at: "created_at",
};

export async function listUsers(
  db: Knex,
  input: ListUsersInput,
): Promise<{ rows: UserRow[]; total: number; counts: UserCounts }> {
  const base = db<UserRow>("users");
  if (input.status !== "all") base.where("status", input.status);
  if (input.q) {
    const needle = `%${input.q.toLowerCase()}%`;
    base.where((builder) => {
      builder.whereRaw("LOWER(name) LIKE ?", [needle]).orWhereRaw("LOWER(email) LIKE ?", [needle]);
    });
  }

  const countQuery = base.clone().clearSelect().clearOrder().count({ count: "id" }).first();
  const totalRow = (await countQuery) as unknown as { count: string | number } | undefined;
  const total = Number(totalRow?.count ?? 0);

  const sortColumn = USER_SORT_COLUMNS[input.sort ?? "created_at"];
  const order = input.order ?? "desc";

  const rows = await base
    .clone()
    .select("*")
    .orderBy(sortColumn, order)
    .orderBy("id", "asc")
    .limit(input.limit)
    .offset((input.page - 1) * input.limit);

  return { rows, total, counts: await userCounts(db) };
}

export async function countSuperadmins(db: Knex, excludeId?: string): Promise<number> {
  const query = db<UserRow>("users").where("role", "superadmin").where("status", "active");
  if (excludeId) query.whereNot("id", excludeId);
  const row = (await query.count({ count: "id" }).first()) as unknown as
    { count: string | number } | undefined;
  return Number(row?.count ?? 0);
}
