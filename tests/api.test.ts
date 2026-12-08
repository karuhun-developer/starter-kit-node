import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Knex } from "knex";
import { pino } from "pino";
import { hashPassword } from "@app/core";
import { createDb, createUser, migrate } from "@app/db";
import { loadEnv } from "@app/shared";
import { createApp } from "../apps/api/src/http/app.ts";

let db: Knex;
let app: Express;

const env = loadEnv({
  NODE_ENV: "test",
  DATABASE_PATH: ":memory:",
  APP_NAME: "Template Test",
  APP_URL: "http://localhost:3000",
  API_URL: "http://localhost:3001",
  COOKIE_SECURE: "false",
  LOG_LEVEL: "fatal",
  SEED_ADMIN_EMAIL: "admin@test.dev",
  SEED_ADMIN_PASSWORD: "admin12345",
});

beforeAll(async () => {
  db = createDb({ client: "sqlite", filename: ":memory:" });
  await migrate(db);

  await createUser(db, {
    name: "Test Admin",
    email: "admin@test.dev",
    passwordHash: hashPassword("admin12345"),
    role: "superadmin",
    status: "active",
  });

  app = createApp({
    db,
    env,
    logger: pino({ level: "silent" }),
    rateLimitEnabled: false,
  });
});

afterAll(async () => {
  await db.destroy();
});

describe("system endpoints", () => {
  it("reports health and readiness", async () => {
    const health = await request(app).get("/api/health").expect(200);
    expect(health.body.data.status).toBe("ok");
    expect(health.body.data.name).toBe("Template Test");

    const ready = await request(app).get("/api/ready").expect(200);
    expect(ready.body.data.dependencies.database).toBe("up");
  });

  it("serves the OpenAPI document", async () => {
    const response = await request(app).get("/openapi.json").expect(200);
    expect(response.body.openapi).toBe("3.1.0");
    expect(response.body.paths["/api/users"]).toBeDefined();
  });
});

describe("auth and user management", () => {
  let cookie = "";

  function withAuth(test: request.Test): request.Test {
    return cookie ? test.set("Cookie", cookie) : test;
  }

  it("rejects unauthenticated access", async () => {
    await request(app).get("/api/users").expect(401);
    await request(app).get("/api/auth/me").expect(401);
  });

  it("rejects a wrong password", async () => {
    await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.dev", password: "wrong-password" })
      .expect(401);
  });

  it("logs in and returns the current user", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@test.dev", password: "admin12345" })
      .expect(200);

    expect(login.body.data.user.role).toBe("superadmin");

    const setCookie = login.headers["set-cookie"];
    const raw = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    cookie = raw ? (raw.split(";")[0] ?? "") : "";
    expect(cookie).toContain("tg_session=");

    const me = await withAuth(request(app).get("/api/auth/me")).expect(200);
    expect(me.body.data.user.email).toBe("admin@test.dev");
  });

  it("creates, updates and deletes a user through the API", async () => {
    const created = await withAuth(
      request(app).post("/api/users").send({
        name: "Rani Puspita",
        email: "rani@test.dev",
        password: "demo12345",
        role: "user",
        status: "active",
      }),
    ).expect(201);

    const id = created.body.data.id as string;
    expect(created.body.data.email).toBe("rani@test.dev");
    expect(created.body.data.avatarColor).toMatch(/^#/);

    const welcomeJobs = await db("jobs").where("name", "user.welcome");
    expect(welcomeJobs).toHaveLength(1);

    const list = await withAuth(request(app).get("/api/users?q=rani&status=active")).expect(200);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.meta.counts.all).toBe(2);

    const sorted = await withAuth(
      request(app).get("/api/users?sort=name&order=asc&limit=10"),
    ).expect(200);
    expect(sorted.body.data[0].name).toBe("Rani Puspita");
    expect(sorted.body.meta.total).toBe(2);

    const updated = await withAuth(
      request(app).patch(`/api/users/${id}`).send({ name: "Rani P.", status: "suspended" }),
    ).expect(200);
    expect(updated.body.data.name).toBe("Rani P.");
    expect(updated.body.data.status).toBe("suspended");

    await withAuth(request(app).delete(`/api/users/${id}`)).expect(204);

    const after = await withAuth(request(app).get("/api/users")).expect(200);
    expect(after.body.data).toHaveLength(1);
  });

  it("rejects duplicate emails", async () => {
    await withAuth(
      request(app).post("/api/users").send({
        name: "Duplicate Admin",
        email: "admin@test.dev",
        password: "demo12345",
        role: "user",
        status: "active",
      }),
    ).expect(409);
  });

  it("keeps at least one active superadmin", async () => {
    const me = await withAuth(request(app).get("/api/auth/me")).expect(200);
    const id = me.body.data.user.id as string;

    await withAuth(request(app).patch(`/api/users/${id}`).send({ role: "user" })).expect(409);
    await withAuth(request(app).delete(`/api/users/${id}`)).expect(409);
  });

  it("returns dashboard data and queue stats", async () => {
    const dashboard = await withAuth(request(app).get("/api/dashboard")).expect(200);
    expect(dashboard.body.data.stats.totalUsers).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(dashboard.body.data.activity)).toBe(true);
    expect(dashboard.body.data.queue.pending).toBeGreaterThanOrEqual(0);

    const queue = await withAuth(request(app).get("/api/admin/queue/stats")).expect(200);
    expect(queue.body.data.stats).toBeDefined();
  });

  it("manages roles and the current profile", async () => {
    const roles = await withAuth(request(app).get("/api/roles")).expect(200);
    const roleIds = (roles.body.data as Array<{ id: string }>).map((role) => role.id);
    expect(roleIds).toContain("superadmin");
    expect(roleIds).toContain("user");

    const created = await withAuth(
      request(app).post("/api/roles").send({ name: "Editor Konten", description: "Tim konten." }),
    ).expect(201);
    const roleId = created.body.data.id as string;
    expect(created.body.data.userCount).toBe(0);

    const updatedRole = await withAuth(
      request(app).patch(`/api/roles/${roleId}`).send({ name: "Editor" }),
    ).expect(200);
    expect(updatedRole.body.data.name).toBe("Editor");

    const searched = await withAuth(request(app).get("/api/roles?q=editor&page=1&limit=10")).expect(
      200,
    );
    expect(searched.body.meta.total).toBe(1);
    expect(searched.body.data[0].id).toBe(roleId);

    const sortedRoles = await withAuth(
      request(app).get("/api/roles?sort=name&order=asc&limit=10"),
    ).expect(200);
    expect(sortedRoles.body.data[0].name).toBe("Editor");
    expect(sortedRoles.body.data.at(-1).name).toBe("User");

    await withAuth(request(app).delete(`/api/roles/${roleId}`)).expect(204);

    const profile = await withAuth(
      request(app).patch("/api/auth/profile").send({ name: "Test Superadmin" }),
    ).expect(200);
    expect(profile.body.data.user.name).toBe("Test Superadmin");

    const password = await withAuth(
      request(app)
        .post("/api/auth/change-password")
        .send({ currentPassword: "admin12345", newPassword: "admin123456" }),
    ).expect(200);
    expect(password.body.data.user.email).toBe("admin@test.dev");

    await withAuth(
      request(app)
        .post("/api/auth/change-password")
        .send({ currentPassword: "wrong-password", newPassword: "admin1234567" }),
    ).expect(400);
  });

  it("deletes the current account with password confirmation", async () => {
    await withAuth(
      request(app).delete("/api/auth/account").send({ password: "wrong-password" }),
    ).expect(400);

    await withAuth(
      request(app).delete("/api/auth/account").send({ password: "admin123456" }),
    ).expect(409);

    const email = "delete-me@test.dev";
    const password = "delete12345";
    await withAuth(
      request(app).post("/api/users").send({ name: "Delete Me", email, password }),
    ).expect(201);

    const login = await request(app).post("/api/auth/login").send({ email, password }).expect(200);
    const setCookie = login.headers["set-cookie"];
    const raw = Array.isArray(setCookie) ? setCookie[0] : setCookie;
    const userCookie = raw ? (raw.split(";")[0] ?? "") : "";

    await request(app)
      .delete("/api/auth/account")
      .set("Cookie", userCookie)
      .send({ password: "wrong-password" })
      .expect(400);

    await request(app)
      .delete("/api/auth/account")
      .set("Cookie", userCookie)
      .send({ password })
      .expect(204);

    await request(app).get("/api/auth/me").set("Cookie", userCookie).expect(401);
    await request(app).post("/api/auth/login").send({ email, password }).expect(401);

    const me = await withAuth(request(app).get("/api/auth/me")).expect(200);
    expect(me.body.data.user.email).toBe("admin@test.dev");
  });

  it("logs out and invalidates the session", async () => {
    await withAuth(request(app).post("/api/auth/logout")).expect(204);
    await withAuth(request(app).get("/api/auth/me")).expect(401);
  });
});
