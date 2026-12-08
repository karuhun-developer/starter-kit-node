import type { Request } from "express";
import { Router } from "express";
import type { Knex } from "knex";
import { hashPassword, verifyPassword } from "@app/core";
import type { Env } from "@app/shared";
import {
  changePasswordSchema,
  deleteAccountSchema,
  errors,
  loginSchema,
  SESSION_COOKIE,
  updateProfileSchema,
} from "@app/shared";
import {
  addAudit,
  countSuperadmins,
  deleteOtherUserSessions,
  deleteUser,
  findUserByEmail,
  findUserById,
  toPublicUser,
  updateUser,
  type UpdateUserRow,
} from "@app/db";
import { authenticate, revokeSession } from "../services/auth.ts";
import { requireAuth } from "../http/middleware/auth.ts";

function requestContext(request: Request) {
  return {
    ip: request.ip ?? null,
    userAgent: request.get("user-agent") ?? null,
  };
}

function cookieSettings(env: Env) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: env.COOKIE_SECURE,
    path: "/",
  };
}

export function authRoutes(db: Knex, env: Env): Router {
  const router = Router();

  router.post("/login", async (request, response) => {
    const input = loginSchema.parse(request.body);
    const result = await authenticate(db, env, input, requestContext(request));
    const user = await findUserById(db, result.userId);
    if (!user) throw errors.notFound("Akun tidak ditemukan.");

    response.cookie(SESSION_COOKIE, result.token, {
      ...cookieSettings(env),
      maxAge: env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
    });

    response.json({
      data: {
        user: toPublicUser(user),
        expiresAt: result.expiresAt,
      },
    });
  });

  router.post("/logout", async (request, response) => {
    const token = (request.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE];
    if (token) {
      await revokeSession(db, token, requestContext(request));
    }
    response.clearCookie(SESSION_COOKIE, cookieSettings(env));
    response.status(204).end();
  });

  router.get("/me", requireAuth(db), (request, response) => {
    if (!request.authUser) {
      throw errors.unauthorized();
    }
    response.json({ data: { user: toPublicUser(request.authUser) } });
  });

  router.patch("/profile", requireAuth(db), async (request, response) => {
    const input = updateProfileSchema.parse(request.body);
    const current = request.authUser;
    if (!current) throw errors.unauthorized();

    if (input.email && input.email !== current.email) {
      const existing = await findUserByEmail(db, input.email);
      if (existing && existing.id !== current.id) {
        throw errors.conflict("Email tersebut sudah terdaftar.");
      }
    }

    const patch: UpdateUserRow = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.email !== undefined) patch.email = input.email;

    const updated = await updateUser(db, current.id, patch);
    if (!updated) throw errors.notFound("Akun tidak ditemukan.");

    await addAudit(db, {
      actorId: updated.id,
      action: "user.profile_updated",
      targetType: "user",
      targetId: updated.id,
      metadata: { changed: Object.keys(patch), email: updated.email },
      ip: request.ip ?? null,
    });

    response.json({ data: { user: toPublicUser(updated) } });
  });

  router.post("/change-password", requireAuth(db), async (request, response) => {
    const input = changePasswordSchema.parse(request.body);
    const current = request.authUser;
    if (!current) throw errors.unauthorized();

    if (!verifyPassword(input.currentPassword, current.password_hash)) {
      throw errors.validation([
        { path: "currentPassword", message: "Password saat ini tidak cocok." },
      ]);
    }

    const updated = await updateUser(db, current.id, {
      password_hash: hashPassword(input.newPassword),
    });
    if (!updated) throw errors.notFound("Akun tidak ditemukan.");

    const token = (request.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE];
    if (token) {
      await deleteOtherUserSessions(db, updated.id, token);
    }

    await addAudit(db, {
      actorId: updated.id,
      action: "user.password_changed",
      targetType: "user",
      targetId: updated.id,
      metadata: { email: updated.email },
      ip: request.ip ?? null,
    });

    response.json({ data: { user: toPublicUser(updated) } });
  });

  router.delete("/account", requireAuth(db), async (request, response) => {
    const input = deleteAccountSchema.parse(request.body);
    const current = request.authUser;
    if (!current) throw errors.unauthorized();

    if (!verifyPassword(input.password, current.password_hash)) {
      throw errors.validation([{ path: "password", message: "Password tidak cocok." }]);
    }

    if (current.role === "superadmin" && current.status === "active") {
      const remaining = await countSuperadmins(db, current.id);
      if (remaining === 0) {
        throw errors.conflict(
          "Minimal harus ada satu superadmin aktif. Jadikan pengguna lain superadmin terlebih dahulu.",
        );
      }
    }

    await addAudit(db, {
      actorId: current.id,
      action: "user.account_deleted",
      targetType: "user",
      targetId: current.id,
      metadata: { email: current.email, role: current.role },
      ip: request.ip ?? null,
    });

    await deleteUser(db, current.id);
    response.clearCookie(SESSION_COOKIE, cookieSettings(env));
    response.status(204).end();
  });

  return router;
}
