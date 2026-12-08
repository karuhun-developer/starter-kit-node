import type { Knex } from "knex";
import { hashToken } from "@app/core";
import { addDays, newToken, nowIso } from "@app/shared";
import type { SessionWithUserRow, UserRow } from "../schema.ts";

export type CreateSessionInput = {
  userId: string;
  ttlDays: number;
  ip?: string | null;
  userAgent?: string | null;
};

export async function createSession(
  db: Knex,
  input: CreateSessionInput,
): Promise<{ token: string; expiresAt: string }> {
  const token = newToken(32);
  const now = new Date();
  const expiresAt = addDays(now, input.ttlDays).toISOString();

  await db("sessions").insert({
    id: hashToken(token),
    user_id: input.userId,
    expires_at: expiresAt,
    ip: input.ip ?? null,
    user_agent: input.userAgent?.slice(0, 255) ?? null,
    created_at: nowIso(),
  });

  return { token, expiresAt };
}

export async function findSessionUser(
  db: Knex,
  token: string,
): Promise<{ user: UserRow; expiresAt: string } | null> {
  const row = await db<SessionWithUserRow>("sessions as s")
    .join("users as u", "s.user_id", "u.id")
    .select("u.*", "s.expires_at as session_expires_at")
    .where("s.id", hashToken(token))
    .where("s.expires_at", ">", nowIso())
    .where("u.status", "active")
    .first();

  if (!row) return null;
  const { session_expires_at, ...user } = row;
  return { user: user as UserRow, expiresAt: session_expires_at };
}

export async function deleteSession(db: Knex, token: string): Promise<void> {
  await db("sessions").where("id", hashToken(token)).delete();
}

export async function deleteExpiredSessions(db: Knex): Promise<number> {
  return db("sessions").where("expires_at", "<", nowIso()).delete();
}

export async function deleteUserSessions(db: Knex, userId: string): Promise<number> {
  return db("sessions").where("user_id", userId).delete();
}

export async function deleteOtherUserSessions(
  db: Knex,
  userId: string,
  keepToken: string,
): Promise<number> {
  return db("sessions").where("user_id", userId).whereNot("id", hashToken(keepToken)).delete();
}
