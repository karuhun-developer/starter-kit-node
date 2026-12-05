import { randomBytes, randomUUID } from "node:crypto";

export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().replaceAll("-", "")}`;
}

export function newToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}
