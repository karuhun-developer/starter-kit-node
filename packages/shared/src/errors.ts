export type ErrorDetails = Record<string, unknown> | Array<{ path: string; message: string }>;

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ErrorDetails;

  constructor(status: number, code: string, message: string, details?: ErrorDetails) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export const errors = {
  unauthorized: (message = "Sesi tidak valid atau sudah berakhir.") =>
    new AppError(401, "UNAUTHORIZED", message),
  forbidden: (message = "Anda tidak punya akses ke tindakan ini.") =>
    new AppError(403, "FORBIDDEN", message),
  notFound: (message = "Data tidak ditemukan.") => new AppError(404, "NOT_FOUND", message),
  conflict: (message: string) => new AppError(409, "CONFLICT", message),
  validation: (details?: ErrorDetails) =>
    new AppError(400, "VALIDATION_ERROR", "Data yang dikirim tidak valid.", details),
  tooManyRequests: (message = "Terlalu banyak percobaan. Coba lagi nanti.") =>
    new AppError(429, "RATE_LIMITED", message),
};
