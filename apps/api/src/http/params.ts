import type { Request } from "express";
import { errors } from "@app/shared";

export function pathParam(request: Request, key: string): string {
  const value = request.params[key];
  if (typeof value !== "string" || value.length === 0) {
    throw errors.validation([{ path: key, message: "Parameter URL tidak valid." }]);
  }
  return value;
}
