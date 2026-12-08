import type { PublicUser, UserRole, UserStatus } from "@app/shared";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: UserStatus;
  avatar_color: string;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RoleRow {
  id: string;
  name: string;
  description: string;
  is_system: boolean | number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface RoleWithCountRow extends RoleRow {
  user_count: number | string;
}

export interface SessionRow {
  id: string;
  user_id: string;
  expires_at: string;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface SessionWithUserRow extends UserRow {
  session_expires_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  metadata: string;
  ip: string | null;
  created_at: string;
}

export interface MigrationRow {
  id: number;
  name: string;
  batch: number;
  executed_at: string;
}

export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    status: row.status,
    avatarColor: row.avatar_color,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
