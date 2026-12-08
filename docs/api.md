<!--
Template dokumen API. Endpoint bawaan starter sudah dicatat. Tambahkan endpoint proyek
dan perbarui tabel saat kontrak berubah.

Sumber kebenaran runtime ada di apps/api/src/openapi.ts. Dokumen ini menjelaskan cara pakai,
bukan menggantikan schema OpenAPI. Baseline lengkap ada di docs/starter/api.md.
Hapus komentar ini setelah dokumen selesai.
-->

# API

## Dokumentasi interaktif

- `http://localhost:3001/docs` untuk Scalar
- `http://localhost:3001/openapi.json` untuk dokumen OpenAPI 3.1

Dokumen ditulis di `apps/api/src/openapi.ts`. Saat menambah endpoint, tambahkan path, schema, dan contoh di file itu. Validasi runtime memakai schema Zod dari `@app/shared`.

## Format respons

Sukses:

```json
{ "data": {} }
```

Gagal:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input tidak valid.",
    "details": [{ "path": "email", "message": "Format email tidak valid." }]
  }
}
```

Kode error:

| HTTP | Code                | Arti                                    |
| ---- | ------------------- | --------------------------------------- |
| 400  | `VALIDATION_ERROR`  | Body, query, atau parameter tidak valid |
| 401  | `UNAUTHORIZED`      | Sesi tidak ada, kedaluwarsa, atau salah |
| 403  | `FORBIDDEN`         | Role tidak cukup                        |
| 404  | `NOT_FOUND`         | Resource tidak ada                      |
| 409  | `CONFLICT`          | Duplikat atau aturan bisnis dilanggar   |
| 429  | `TOO_MANY_REQUESTS` | Rate limit terlampaui                   |
| 500  | `INTERNAL_ERROR`    | Kesalahan tak terduga                   |

## Autentikasi

Login mengirim cookie httpOnly. Semua endpoint privat membaca cookie itu. Tidak ada bearer token.

```bash
curl -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin12345"}'

curl -b cookies.txt http://localhost:3001/api/auth/me
```

Cookie sesi bernama `SESSION_COOKIE` (default `tg_session`) dan bersifat httpOnly. Masa berlakunya mengikuti `SESSION_TTL_DAYS`. Peran `superadmin` diperlukan untuk seluruh endpoint pengguna, peran, dan antrean admin. Peran `user` hanya bisa membaca daftar peran dan mengelola profilnya sendiri.

## Endpoint bawaan starter

| Method | Path                         | Akses      | Keterangan                                   |
| ------ | ---------------------------- | ---------- | -------------------------------------------- |
| GET    | `/api/health`                | Publik     | Liveness, nama, versi, waktu                 |
| GET    | `/api/ready`                 | Publik     | Cek koneksi database, 503 jika gagal         |
| GET    | `/api/meta`                  | Publik     | Nama, versi, environment, URL                |
| POST   | `/api/auth/login`            | Publik     | Login, rate limit 20 per 10 menit            |
| POST   | `/api/auth/logout`           | Publik     | Cabut sesi, selalu 204                       |
| GET    | `/api/auth/me`               | Login      | User saat ini                                |
| PATCH  | `/api/auth/profile`          | Login      | Ubah nama atau email akun sendiri            |
| POST   | `/api/auth/change-password`  | Login      | Ganti password, cabut sesi lain              |
| GET    | `/api/dashboard`             | Login      | Statistik, pengguna terbaru, audit, antrean  |
| GET    | `/api/roles`                 | Login      | Daftar peran beserta jumlah pengguna         |
| POST   | `/api/roles`                 | Superadmin | Buat peran baru                              |
| PATCH  | `/api/roles/:id`             | Superadmin | Ubah nama atau deskripsi peran               |
| DELETE | `/api/roles/:id`             | Superadmin | Hapus peran kustom yang tidak dipakai        |
| GET    | `/api/users`                 | Superadmin | Daftar dengan `q`, `status`, `page`, `limit` |
| POST   | `/api/users`                 | Superadmin | Buat pengguna                                |
| GET    | `/api/users/:id`             | Superadmin | Detail pengguna                              |
| PATCH  | `/api/users/:id`             | Superadmin | Ubah sebagian                                |
| DELETE | `/api/users/:id`             | Superadmin | Hapus dan cabut sesi                         |
| GET    | `/api/admin/queue/stats`     | Superadmin | Statistik dan job gagal terbaru              |
| POST   | `/api/admin/queue/:id/retry` | Superadmin | Kembalikan job gagal ke antrean              |

## Endpoint proyek

Endpoint profil dan peran sudah tersedia dan tercatat di OpenAPI. Tabel di atas menjadi rujukan aksesnya. Peran disimpan di tabel `roles`; nilai `role` pada pengguna adalah ID peran, bukan enum tertutup.

## Contoh

Buat pengguna:

```bash
curl -b cookies.txt -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Rani","email":"rani@example.com","password":"rahasia123","role":"user","status":"active"}'
```

TODO: Ganti contoh dengan data proyek. Jangan memakai data pribadi nyata.

## Menambah endpoint

1. Tambah schema Zod di `packages/shared/src/schemas.ts` jika input baru.
2. Tambah repository di `packages/db/src/repositories/` jika perlu query baru.
3. Tambah route dengan guard yang sesuai.
4. Tambah path dan schema di `apps/api/src/openapi.ts`.
5. Tambah test di `tests/api.test.ts`.
6. Perbarui dokumen ini, dokumen fitur terkait, dan `CHANGELOG.md`.

## Catatan proyek

TODO: Sebut kebijakan khusus proyek, misalnya versi API, batas ukuran upload, atau endpoint yang tidak publik.

## Referensi

- Baseline starter: [starter/api.md](starter/api.md)
- Arsitektur: [architecture.md](architecture.md)
