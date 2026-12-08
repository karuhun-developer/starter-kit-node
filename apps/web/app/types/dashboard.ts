import type { PublicUser } from "@app/shared/browser";

export type DashboardStats = {
  totalUsers: number;
  activeUsers: number;
  invitedUsers: number;
  suspendedUsers: number;
  superadmins: number;
};

export type AuditEntry = {
  id: string;
  action: string;
  target_id: string;
  created_at: string;
  metadata_parsed?: unknown;
};

export type ActivityPoint = {
  key: string;
  label: string;
  total: number;
  login: number;
  created: number;
  updated: number;
  deleted: number;
};

export type QueueStats = {
  pending: number;
  running: number;
  done: number;
  failed: number;
  total: number;
  oldestPendingAt: string | null;
};

export type DashboardData = {
  stats: DashboardStats;
  recentUsers: PublicUser[];
  activity: AuditEntry[];
  activitySeries: ActivityPoint[];
  queue: QueueStats;
};

export type DashboardResponse = { data: DashboardData };
