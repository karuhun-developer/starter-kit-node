import type { Knex } from "knex";
import type { Env, LoginInput } from "@app/shared";
import { errors, nowIso } from "@app/shared";
import { verifyPassword } from "@app/core";
import {
  addAudit,
  createSession,
  deleteSession,
  findUserByEmail,
  findSessionUser,
  updateUser,
} from "@app/db";

export type RequestContext = {
  ip?: string | null;
  userAgent?: string | null;
};

export async function authenticate(
  db: Knex,
  env: Env,
  input: LoginInput,
  context: RequestContext,
): Promise<{ token: string; expiresAt: string; userId: string }> {
  const user = await findUserByEmail(db, input.email);
  const passwordOk = user ? verifyPassword(input.password, user.password_hash) : false;

  if (!user || !passwordOk || user.status !== "active") {
    throw errors.unauthorized("Email atau password salah.");
  }

  const session = await createSession(db, {
    userId: user.id,
    ttlDays: env.SESSION_TTL_DAYS,
    ip: context.ip ?? null,
    userAgent: context.userAgent ?? null,
  });

  await updateUser(db, user.id, { last_login_at: nowIso() });
  await addAudit(db, {
    actorId: user.id,
    action: "auth.login",
    targetType: "user",
    targetId: user.id,
    metadata: { email: user.email },
    ip: context.ip ?? null,
  });

  return { token: session.token, expiresAt: session.expiresAt, userId: user.id };
}

export async function revokeSession(
  db: Knex,
  token: string,
  context: RequestContext,
): Promise<void> {
  const session = await findSessionUser(db, token);
  await deleteSession(db, token);

  if (session) {
    await addAudit(db, {
      actorId: session.user.id,
      action: "auth.logout",
      targetType: "user",
      targetId: session.user.id,
      metadata: {},
      ip: context.ip ?? null,
    });
  }
}
