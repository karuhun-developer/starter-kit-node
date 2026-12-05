import type { Request } from "express";
import { Router } from "express";
import type { Knex } from "knex";
import type { Env } from "@app/shared";
import { errors, loginSchema, SESSION_COOKIE } from "@app/shared";
import { findUserById, toPublicUser } from "@app/db";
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

  return router;
}
