import { Router } from "express";
import type { Knex } from "knex";
import { hashPassword } from "@app/core";
import { enqueueJob } from "@app/queue";
import {
  addAudit,
  countAdmins,
  createUser,
  deleteUser,
  deleteUserSessions,
  findUserByEmail,
  findUserById,
  listUsers,
  toPublicUser,
  updateUser,
  type UpdateUserRow,
} from "@app/db";
import { createUserSchema, errors, listUsersQuerySchema, updateUserSchema } from "@app/shared";
import { requireAdmin } from "../http/middleware/auth.ts";
import { pathParam } from "../http/params.ts";

export function userRoutes(db: Knex): Router {
  const router = Router();

  router.get("/", requireAdmin(db), async (request, response) => {
    const query = listUsersQuerySchema.parse(request.query);
    const result = await listUsers(db, query);

    response.json({
      data: result.rows.map(toPublicUser),
      meta: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / query.limit)),
        counts: result.counts,
      },
    });
  });

  router.get("/:id", requireAdmin(db), async (request, response) => {
    const user = await findUserById(db, pathParam(request, "id"));
    if (!user) throw errors.notFound("Pengguna tidak ditemukan.");
    response.json({ data: toPublicUser(user) });
  });

  router.post("/", requireAdmin(db), async (request, response) => {
    const input = createUserSchema.parse(request.body);
    const existing = await findUserByEmail(db, input.email);
    if (existing) {
      throw errors.conflict("Email tersebut sudah terdaftar.");
    }

    const created = await createUser(db, {
      name: input.name,
      email: input.email,
      passwordHash: hashPassword(input.password),
      role: input.role,
      status: input.status,
    });

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "user.created",
      targetType: "user",
      targetId: created.id,
      metadata: { email: created.email, role: created.role, status: created.status },
      ip: request.ip ?? null,
    });

    try {
      await enqueueJob(db, {
        name: "user.welcome",
        payload: { email: created.email, name: created.name, userId: created.id },
        priority: 5,
      });
    } catch (error) {
      request.log?.warn({ error }, "failed to enqueue user.welcome");
    }

    response.status(201).json({ data: toPublicUser(created) });
  });

  router.patch("/:id", requireAdmin(db), async (request, response) => {
    const input = updateUserSchema.parse(request.body);
    const target = await findUserById(db, pathParam(request, "id"));
    if (!target) throw errors.notFound("Pengguna tidak ditemukan.");

    if (input.email && input.email !== target.email) {
      const existing = await findUserByEmail(db, input.email);
      if (existing && existing.id !== target.id) {
        throw errors.conflict("Email tersebut sudah terdaftar.");
      }
    }

    const losesAdmin =
      target.role === "admin" &&
      target.status === "active" &&
      ((input.role !== undefined && input.role !== "admin") ||
        (input.status !== undefined && input.status !== "active"));

    if (losesAdmin) {
      const remaining = await countAdmins(db, target.id);
      if (remaining === 0) {
        throw errors.conflict("Minimal harus ada satu admin aktif.");
      }
    }

    const patch: UpdateUserRow = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.email !== undefined) patch.email = input.email;
    if (input.role !== undefined) patch.role = input.role;
    if (input.status !== undefined) patch.status = input.status;
    if (input.password !== undefined) patch.password_hash = hashPassword(input.password);

    const updated = await updateUser(db, target.id, patch);
    if (!updated) throw errors.notFound("Pengguna tidak ditemukan.");

    if (target.status === "active" && updated.status !== "active") {
      await deleteUserSessions(db, updated.id);
    }

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "user.updated",
      targetType: "user",
      targetId: updated.id,
      metadata: {
        changed: Object.keys(patch).map((key) => (key === "password_hash" ? "password" : key)),
        email: updated.email,
        role: updated.role,
        status: updated.status,
      },
      ip: request.ip ?? null,
    });

    response.json({ data: toPublicUser(updated) });
  });

  router.delete("/:id", requireAdmin(db), async (request, response) => {
    const target = await findUserById(db, pathParam(request, "id"));
    if (!target) throw errors.notFound("Pengguna tidak ditemukan.");

    if (target.id === request.authUser?.id) {
      throw errors.conflict("Anda tidak bisa menghapus akun sendiri.");
    }

    if (target.role === "admin" && target.status === "active") {
      const remaining = await countAdmins(db, target.id);
      if (remaining === 0) {
        throw errors.conflict("Minimal harus ada satu admin aktif.");
      }
    }

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "user.deleted",
      targetType: "user",
      targetId: target.id,
      metadata: { email: target.email, role: target.role },
      ip: request.ip ?? null,
    });

    await deleteUser(db, target.id);
    response.status(204).end();
  });

  return router;
}
