import { Router } from "express";
import type { Knex } from "knex";
import {
  addAudit,
  countUsersForRole,
  createRole,
  deleteRole,
  findRoleById,
  findRoleByName,
  listRoles,
  toPublicRole,
  updateRole,
  type UpdateRoleRow,
} from "@app/db";
import { createRoleSchema, errors, listRolesQuerySchema, updateRoleSchema } from "@app/shared";
import { requireAuth, requireSuperadmin } from "../http/middleware/auth.ts";
import { pathParam } from "../http/params.ts";

export function roleRoutes(db: Knex): Router {
  const router = Router();

  router.get("/", requireAuth(db), async (request, response) => {
    const query = listRolesQuerySchema.parse(request.query);
    const result = await listRoles(db, query);

    response.json({
      data: result.rows.map((row) => toPublicRole(row.role, row.userCount)),
      meta: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.max(1, Math.ceil(result.total / query.limit)),
      },
    });
  });

  router.post("/", requireSuperadmin(db), async (request, response) => {
    const input = createRoleSchema.parse(request.body);
    if (await findRoleByName(db, input.name)) {
      throw errors.conflict("Nama peran tersebut sudah dipakai.");
    }

    const created = await createRole(db, {
      name: input.name,
      description: input.description,
    });

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "role.created",
      targetType: "role",
      targetId: created.id,
      metadata: { name: created.name },
      ip: request.ip ?? null,
    });

    response.status(201).json({ data: toPublicRole(created) });
  });

  router.patch("/:id", requireSuperadmin(db), async (request, response) => {
    const input = updateRoleSchema.parse(request.body);
    const target = await findRoleById(db, pathParam(request, "id"));
    if (!target) throw errors.notFound("Peran tidak ditemukan.");

    if (input.name && input.name.toLowerCase() !== target.name.toLowerCase()) {
      const existing = await findRoleByName(db, input.name);
      if (existing && existing.id !== target.id) {
        throw errors.conflict("Nama peran tersebut sudah dipakai.");
      }
    }

    const patch: UpdateRoleRow = {};
    if (input.name !== undefined) patch.name = input.name;
    if (input.description !== undefined) patch.description = input.description;

    const updated = await updateRole(db, target.id, patch);
    if (!updated) throw errors.notFound("Peran tidak ditemukan.");

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "role.updated",
      targetType: "role",
      targetId: updated.id,
      metadata: { name: updated.name, changed: Object.keys(patch) },
      ip: request.ip ?? null,
    });

    response.json({ data: toPublicRole(updated, await countUsersForRole(db, updated.id)) });
  });

  router.delete("/:id", requireSuperadmin(db), async (request, response) => {
    const target = await findRoleById(db, pathParam(request, "id"));
    if (!target) throw errors.notFound("Peran tidak ditemukan.");

    if (target.is_system) {
      throw errors.conflict("Peran bawaan tidak bisa dihapus.");
    }

    const users = await countUsersForRole(db, target.id);
    if (users > 0) {
      throw errors.conflict(
        "Peran masih dipakai pengguna. Pindahkan pengguna ke peran lain terlebih dahulu.",
      );
    }

    await addAudit(db, {
      actorId: request.authUser?.id ?? null,
      action: "role.deleted",
      targetType: "role",
      targetId: target.id,
      metadata: { name: target.name },
      ip: request.ip ?? null,
    });

    await deleteRole(db, target.id);
    response.status(204).end();
  });

  return router;
}
