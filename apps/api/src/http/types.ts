import type { UserRow } from "@app/db";

declare global {
  namespace Express {
    interface Request {
      authUser?: UserRow;
      sessionToken?: string;
    }
  }
}

export {};
