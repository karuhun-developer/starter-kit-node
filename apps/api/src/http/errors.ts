import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { errors, isAppError } from "@app/shared";

export const notFoundHandler: RequestHandler = (request, _response, next) => {
  next(errors.notFound(`Route ${request.method} ${request.originalUrl} tidak ditemukan.`));
};

type ErrorBody = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

function body(code: string, message: string, details?: unknown): ErrorBody {
  return details === undefined
    ? { error: { code, message } }
    : { error: { code, message, details } };
}

function isUniqueViolation(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = (error as { code?: string }).code;
  return code === "SQLITE_CONSTRAINT_UNIQUE" || code === "ER_DUP_ENTRY" || code === "23505";
}

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  if (error instanceof ZodError) {
    response.status(400).json(
      body(
        "VALIDATION_ERROR",
        "Data yang dikirim tidak valid.",
        error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      ),
    );
    return;
  }

  if (isAppError(error)) {
    response.status(error.status).json(body(error.code, error.message, error.details));
    return;
  }

  if (isUniqueViolation(error)) {
    response.status(409).json(body("CONFLICT", "Data dengan nilai unik tersebut sudah dipakai."));
    return;
  }

  request.log?.error({ error }, "unhandled request error");
  const message =
    process.env.NODE_ENV === "production"
      ? "Terjadi kesalahan pada server."
      : error instanceof Error
        ? error.message
        : String(error);
  response.status(500).json(body("INTERNAL_ERROR", message));
};
