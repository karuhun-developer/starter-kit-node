import type { Knex } from "knex";
import { hashPassword } from "@app/core";
import { loadEnv, newId, nowIso, type UserRole, type UserStatus } from "@app/shared";
import { ensureDefaultRoles } from "../repositories/roles.ts";
import { createUser, findUserByEmail } from "../repositories/users.ts";

type SeedUser = {
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  password: string;
};

const DEMO_USERS: SeedUser[] = [
  {
    name: "Rani Puspita",
    email: "rani@example.com",
    role: "superadmin",
    status: "active",
    password: "demo12345",
  },
  {
    name: "Bagas Prakoso",
    email: "bagas@example.com",
    role: "user",
    status: "active",
    password: "demo12345",
  },
  {
    name: "Sinta Maharani",
    email: "sinta@example.com",
    role: "user",
    status: "invited",
    password: "demo12345",
  },
  {
    name: "Yoga Pratama",
    email: "yoga@example.com",
    role: "user",
    status: "active",
    password: "demo12345",
  },
  {
    name: "Nadia Kusuma",
    email: "nadia@example.com",
    role: "user",
    status: "suspended",
    password: "demo12345",
  },
  {
    name: "Fajar Ramadhan",
    email: "fajar@example.com",
    role: "user",
    status: "active",
    password: "demo12345",
  },
  {
    name: "Ayu Lestari",
    email: "ayu@example.com",
    role: "user",
    status: "invited",
    password: "demo12345",
  },
];

const DEMO_AUDIT = [
  {
    action: "auth.login",
    targetType: "user",
    targetId: "rani@example.com",
    metadata: { source: "seed" },
  },
  {
    action: "user.created",
    targetType: "user",
    targetId: "bagas@example.com",
    metadata: { source: "seed" },
  },
  {
    action: "user.updated",
    targetType: "user",
    targetId: "nadia@example.com",
    metadata: { status: "suspended" },
  },
  {
    action: "user.created",
    targetType: "user",
    targetId: "sinta@example.com",
    metadata: { source: "seed" },
  },
];

export type SeedResult = {
  created: string[];
  skipped: string[];
};

export async function seed(db: Knex): Promise<SeedResult> {
  const env = loadEnv();
  const result: SeedResult = { created: [], skipped: [] };

  await ensureDefaultRoles(db);

  const admin = {
    name: env.SEED_ADMIN_NAME,
    email: env.SEED_ADMIN_EMAIL.toLowerCase(),
    role: "superadmin" as const,
    status: "active" as const,
    password: env.SEED_ADMIN_PASSWORD,
  };

  const accounts: SeedUser[] = [admin];
  if (env.NODE_ENV !== "production") {
    accounts.push(...DEMO_USERS);
  }

  let adminId: string | null = null;

  for (const account of accounts) {
    const existing = await findUserByEmail(db, account.email);
    if (existing) {
      result.skipped.push(account.email);
      if (account.email === admin.email) adminId = existing.id;
      continue;
    }

    const created = await createUser(db, {
      name: account.name,
      email: account.email,
      passwordHash: hashPassword(account.password),
      role: account.role,
      status: account.status,
    });

    if (account.email === admin.email) adminId = created.id;
    result.created.push(account.email);
  }

  if (env.NODE_ENV !== "production") {
    const row = (await db("audit_logs").count({ count: "id" }).first()) as
      { count: string | number } | undefined;

    if (Number(row?.count ?? 0) === 0) {
      const createdAt = nowIso();
      await db("audit_logs").insert(
        DEMO_AUDIT.map((entry, index) => ({
          id: newId("aud"),
          actor_id: adminId,
          action: entry.action,
          target_type: entry.targetType,
          target_id: entry.targetId,
          metadata: JSON.stringify(entry.metadata),
          ip: "127.0.0.1",
          created_at: new Date(Date.parse(createdAt) - index * 3_600_000).toISOString(),
        })),
      );
    }
  }

  return result;
}
