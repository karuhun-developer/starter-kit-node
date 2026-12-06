import { SESSION_COOKIE } from "@app/shared";

const userSchema = {
  type: "object",
  required: ["id", "name", "email", "role", "status", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", example: "usr_9f1c2d3e4b5a" },
    name: { type: "string", example: "Rani Puspita" },
    email: { type: "string", format: "email", example: "rani@example.com" },
    role: { type: "string", enum: ["admin", "member"] },
    status: { type: "string", enum: ["active", "invited", "suspended"] },
    avatarColor: { type: "string", example: "#5b57d1" },
    lastLoginAt: { type: ["string", "null"], format: "date-time" },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

const errorSchema = {
  type: "object",
  required: ["error"],
  properties: {
    error: {
      type: "object",
      required: ["code", "message"],
      properties: {
        code: { type: "string", example: "VALIDATION_ERROR" },
        message: { type: "string", example: "Data yang dikirim tidak valid." },
        details: { description: "Validation issues or extra context." },
      },
    },
  },
};

function json(body: unknown) {
  return { "application/json": { schema: body } };
}

function envelope(data: unknown) {
  return {
    type: "object",
    required: ["data"],
    properties: { data },
  };
}

function errorResponse(description: string) {
  return { description, content: json(errorSchema) };
}

const countsSchema = {
  type: "object",
  properties: {
    all: { type: "integer" },
    active: { type: "integer" },
    invited: { type: "integer" },
    suspended: { type: "integer" },
  },
};

const queueStatsSchema = {
  type: "object",
  properties: {
    pending: { type: "integer" },
    running: { type: "integer" },
    done: { type: "integer" },
    failed: { type: "integer" },
    total: { type: "integer" },
    oldestPendingAt: { type: ["string", "null"], format: "date-time" },
    queues: {
      type: "array",
      items: {
        type: "object",
        properties: { queue: { type: "string" }, pending: { type: "integer" } },
      },
    },
  },
};

const auditSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    actor_id: { type: ["string", "null"] },
    action: { type: "string", example: "user.created" },
    target_type: { type: "string" },
    target_id: { type: "string" },
    metadata_parsed: {},
    ip: { type: ["string", "null"] },
    created_at: { type: "string", format: "date-time" },
  },
};

const usersQueryParameters = [
  { name: "q", in: "query", schema: { type: "string" }, description: "Search name or email." },
  {
    name: "status",
    in: "query",
    schema: { type: "string", enum: ["all", "active", "invited", "suspended"] },
  },
  { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
  {
    name: "limit",
    in: "query",
    schema: { type: "integer", minimum: 1, maximum: 100, default: 10 },
  },
];

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: { type: "string" },
};

export const openApiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Template GW API",
    version: "0.1.0",
    description:
      "Session-based API untuk admin dashboard. Semua endpoint berada di bawah prefix /api. Dokumentasi ini adalah kontrak resmi; validasi runtime memakai Zod.",
  },
  servers: [{ url: "/", description: "Same origin" }],
  tags: [
    { name: "System" },
    { name: "Auth" },
    { name: "Dashboard" },
    { name: "Users" },
    { name: "Queue" },
  ],
  components: {
    securitySchemes: {
      sessionCookie: { type: "apiKey", in: "cookie", name: SESSION_COOKIE },
    },
    schemas: {
      Error: errorSchema,
      User: userSchema,
      UserCounts: countsSchema,
      QueueStats: queueStatsSchema,
      AuditEntry: auditSchema,
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["System"],
        summary: "Liveness check",
        responses: {
          200: {
            description: "Process is running.",
            content: json(
              envelope({
                type: "object",
                properties: {
                  status: { type: "string", example: "ok" },
                  name: { type: "string" },
                  version: { type: "string" },
                  time: { type: "string", format: "date-time" },
                },
              }),
            ),
          },
        },
      },
    },
    "/api/ready": {
      get: {
        tags: ["System"],
        summary: "Readiness check including database",
        responses: {
          200: { description: "Database reachable." },
          503: errorResponse("Database unreachable."),
        },
      },
    },
    "/api/meta": {
      get: {
        tags: ["System"],
        summary: "Application metadata",
        responses: { 200: { description: "Name, version and environment." } },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Sign in with email and password",
        requestBody: {
          required: true,
          content: json({
            type: "object",
            required: ["email", "password"],
            properties: {
              email: { type: "string", format: "email" },
              password: { type: "string", minLength: 1 },
            },
          }),
        },
        responses: {
          200: {
            description: "Session cookie set.",
            content: json(
              envelope({
                type: "object",
                properties: {
                  user: userSchema,
                  expiresAt: { type: "string", format: "date-time" },
                },
              }),
            ),
          },
          400: errorResponse("Invalid payload."),
          401: errorResponse("Wrong credentials or inactive account."),
          429: errorResponse("Too many attempts."),
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Clear the current session",
        responses: { 204: { description: "Session removed." } },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Current authenticated user",
        security: [{ sessionCookie: [] }],
        responses: {
          200: {
            description: "Authenticated user.",
            content: json(envelope({ type: "object", properties: { user: userSchema } })),
          },
          401: errorResponse("No valid session."),
        },
      },
    },
    "/api/dashboard": {
      get: {
        tags: ["Dashboard"],
        summary: "Admin dashboard summary",
        security: [{ sessionCookie: [] }],
        responses: {
          200: {
            description: "Aggregated stats, recent users, audit trail and queue counters.",
            content: json(
              envelope({
                type: "object",
                properties: {
                  stats: {
                    type: "object",
                    properties: {
                      totalUsers: { type: "integer" },
                      activeUsers: { type: "integer" },
                      invitedUsers: { type: "integer" },
                      suspendedUsers: { type: "integer" },
                      admins: { type: "integer" },
                    },
                  },
                  recentUsers: { type: "array", items: userSchema },
                  activity: { type: "array", items: auditSchema },
                  activitySeries: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        key: { type: "string", description: "Tanggal WIB, format YYYY-MM-DD." },
                        label: { type: "string" },
                        total: { type: "integer" },
                        login: { type: "integer" },
                        created: { type: "integer" },
                        updated: { type: "integer" },
                        deleted: { type: "integer" },
                      },
                    },
                  },
                  queue: queueStatsSchema,
                },
              }),
            ),
          },
          401: errorResponse("No valid session."),
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "List users with search, status filter and pagination",
        security: [{ sessionCookie: [] }],
        parameters: usersQueryParameters,
        responses: {
          200: {
            description: "Paginated users.",
            content: json({
              type: "object",
              properties: {
                data: { type: "array", items: userSchema },
                meta: {
                  type: "object",
                  properties: {
                    page: { type: "integer" },
                    limit: { type: "integer" },
                    total: { type: "integer" },
                    totalPages: { type: "integer" },
                    counts: countsSchema,
                  },
                },
              },
            }),
          },
          401: errorResponse("No valid session."),
          403: errorResponse("Admin role required."),
        },
      },
      post: {
        tags: ["Users"],
        summary: "Create a user",
        security: [{ sessionCookie: [] }],
        requestBody: {
          required: true,
          content: json({
            type: "object",
            required: ["name", "email", "password"],
            properties: {
              name: { type: "string", minLength: 2, maxLength: 80 },
              email: { type: "string", format: "email" },
              password: { type: "string", minLength: 8, maxLength: 128 },
              role: { type: "string", enum: ["admin", "member"], default: "member" },
              status: {
                type: "string",
                enum: ["active", "invited", "suspended"],
                default: "active",
              },
            },
          }),
        },
        responses: {
          201: {
            description: "User created.",
            content: json({ type: "object", properties: { data: userSchema } }),
          },
          400: errorResponse("Invalid payload."),
          409: errorResponse("Email already registered."),
        },
      },
    },
    "/api/users/{id}": {
      get: {
        tags: ["Users"],
        summary: "Get one user",
        security: [{ sessionCookie: [] }],
        parameters: [idParameter],
        responses: {
          200: {
            description: "User detail.",
            content: json({ type: "object", properties: { data: userSchema } }),
          },
          404: errorResponse("User not found."),
        },
      },
      patch: {
        tags: ["Users"],
        summary: "Update a user",
        security: [{ sessionCookie: [] }],
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: json({
            type: "object",
            properties: {
              name: { type: "string", minLength: 2, maxLength: 80 },
              email: { type: "string", format: "email" },
              password: { type: "string", minLength: 8, maxLength: 128 },
              role: { type: "string", enum: ["admin", "member"] },
              status: { type: "string", enum: ["active", "invited", "suspended"] },
            },
          }),
        },
        responses: {
          200: {
            description: "Updated user.",
            content: json({ type: "object", properties: { data: userSchema } }),
          },
          404: errorResponse("User not found."),
          409: errorResponse("Email conflict or last admin guard."),
        },
      },
      delete: {
        tags: ["Users"],
        summary: "Delete a user",
        security: [{ sessionCookie: [] }],
        parameters: [idParameter],
        responses: {
          204: { description: "User deleted." },
          404: errorResponse("User not found."),
          409: errorResponse("Cannot delete self or the last active admin."),
        },
      },
    },
    "/api/admin/queue/stats": {
      get: {
        tags: ["Queue"],
        summary: "Queue counters and recent failures",
        security: [{ sessionCookie: [] }],
        responses: {
          200: {
            description: "Queue stats.",
            content: json(
              envelope({
                type: "object",
                properties: {
                  stats: queueStatsSchema,
                  failed: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        attempts: { type: "integer" },
                        last_error: { type: ["string", "null"] },
                      },
                    },
                  },
                },
              }),
            ),
          },
        },
      },
    },
    "/api/admin/queue/{id}/retry": {
      post: {
        tags: ["Queue"],
        summary: "Retry a failed job",
        security: [{ sessionCookie: [] }],
        parameters: [idParameter],
        responses: {
          200: { description: "Job reset to pending." },
          404: errorResponse("Job not found."),
        },
      },
    },
  },
};
