import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { Knex } from "knex";
import { errors, SESSION_COOKIE } from "@app/shared";
import { findSessionUser } from "@app/db";

export function requireAuth(db: Knex): RequestHandler {
  return async (request: Request, _response: Response, next: NextFunction) => {
    const token = (request.cookies as Record<string, string> | undefined)?.[SESSION_COOKIE];
    if (!token) {
      next(errors.unauthorized());
      return;
    }

    const session = await findSessionUser(db, token);
    if (!session) {
      next(errors.unauthorized());
      return;
    }

    request.authUser = session.user;
    request.sessionToken = token;
    next();
  };
}

export function requireSuperadmin(db: Knex): RequestHandler {
  const auth = requireAuth(db);
  return (request: Request, response: Response, next: NextFunction) => {
    auth(request, response, (error?: unknown) => {
      if (error) {
        next(error);
        return;
      }
      if (request.authUser?.role !== "superadmin") {
        next(errors.forbidden("Hanya superadmin yang bisa mengakses pengaturan ini."));
        return;
      }
      next();
    });
  };
}
