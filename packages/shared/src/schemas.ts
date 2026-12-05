import { z } from "zod";

export const userRoleSchema = z.enum(["admin", "member"]);
export const userStatusSchema = z.enum(["active", "invited", "suspended"]);

export type UserRole = z.infer<typeof userRoleSchema>;
export type UserStatus = z.infer<typeof userStatusSchema>;

export const loginSchema = z.object({
  email: z.email({ message: "Email tidak valid." }).transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Password wajib diisi."),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.email({ message: "Email tidak valid." }).transform((value) => value.toLowerCase()),
  role: userRoleSchema.default("member"),
  status: userStatusSchema.default("active"),
  password: z.string().min(8, "Password minimal 8 karakter.").max(128),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80).optional(),
  email: z
    .email({ message: "Email tidak valid." })
    .transform((value) => value.toLowerCase())
    .optional(),
  role: userRoleSchema.optional(),
  status: userStatusSchema.optional(),
  password: z
    .union([z.string().min(8, "Password minimal 8 karakter.").max(128), z.literal("")])
    .optional()
    .transform((value) => (value === "" ? undefined : value)),
});

export const listUsersQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  status: z
    .union([userStatusSchema, z.literal("all")])
    .optional()
    .default("all"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const publicUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: userRoleSchema,
  status: userStatusSchema,
  avatarColor: z.string(),
  lastLoginAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginationMetaSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
  counts: z.object({
    all: z.number(),
    active: z.number(),
    invited: z.number(),
    suspended: z.number(),
  }),
});

export const userListSchema = z.object({
  data: z.array(publicUserSchema),
  meta: paginationMetaSchema,
});

export type LoginInput = z.infer<typeof loginSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
