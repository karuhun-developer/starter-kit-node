import { z } from "zod";

export const roleIdSchema = z
  .string()
  .trim()
  .min(2, "Nama peran minimal 2 karakter.")
  .max(32, "Nama peran maksimal 32 karakter.")
  .regex(/^[a-z0-9_-]+$/, "Nama peran hanya boleh huruf kecil, angka, minus, atau garis bawah.");

export const userRoleSchema = roleIdSchema;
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
  role: userRoleSchema.default("user"),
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

export const sortOrderSchema = z.enum(["asc", "desc"]);
export const userSortSchema = z.enum([
  "name",
  "email",
  "role",
  "status",
  "last_login_at",
  "created_at",
]);
export const roleSortSchema = z.enum([
  "name",
  "description",
  "is_system",
  "user_count",
  "created_at",
]);

export const listUsersQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  status: z
    .union([userStatusSchema, z.literal("all")])
    .optional()
    .default("all"),
  sort: userSortSchema.default("created_at"),
  order: sortOrderSchema.default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const listRolesQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  sort: roleSortSchema.default("created_at"),
  order: sortOrderSchema.default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(100),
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

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, "Nama peran minimal 2 karakter.").max(60),
  description: z.string().trim().max(200).optional().default(""),
});

export const updateRoleSchema = z.object({
  name: z.string().trim().min(2, "Nama peran minimal 2 karakter.").max(60).optional(),
  description: z.string().trim().max(200).optional(),
});

export const publicRoleSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  isSystem: z.boolean(),
  sortOrder: z.number(),
  userCount: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80).optional(),
    email: z
      .email({ message: "Email tidak valid." })
      .transform((value) => value.toLowerCase())
      .optional(),
  })
  .refine((value) => value.name !== undefined || value.email !== undefined, {
    message: "Tidak ada perubahan yang dikirim.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    newPassword: z
      .string()
      .min(8, "Password baru minimal 8 karakter.")
      .max(128, "Password baru maksimal 128 karakter."),
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    message: "Password baru harus berbeda dari password saat ini.",
    path: ["newPassword"],
  });

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password wajib diisi untuk menghapus akun."),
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
export type ListRolesQuery = z.infer<typeof listRolesQuerySchema>;
export type PublicUser = z.infer<typeof publicUserSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type PublicRole = z.infer<typeof publicRoleSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;
