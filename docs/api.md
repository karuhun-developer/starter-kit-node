# API

## Dokumentasi interaktif

Jalankan API, lalu buka:

- `http://localhost:3001/docs` untuk Scalar
- `http://localhost:3001/openapi.json` untuk dokumen OpenAPI 3.1

Dokumen ditulis di `apps/api/src/openapi.ts`. Saat menambah endpoint, tambahkan path, schema, dan contoh di file itu. Validasi runtime tetap memakai schema Zod dari `@app/shared`, jadi dokumentasi dan validasi harus diperbarui bersama.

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

Kode error yang dipakai:

| HTTP | Code                | Arti                                               |
| ---- | ------------------- | -------------------------------------------------- |
| 400  | `VALIDATION_ERROR`  | Body, query, atau parameter tidak valid            |
| 401  | `UNAUTHORIZED`      | Sesi tidak ada, kedaluwarsa, atau kredensial salah |
| 403  | `FORBIDDEN`         | Role tidak cukup                                   |
| 404  | `NOT_FOUND`         | Resource tidak ada                                 |
| 409  | `CONFLICT`          | Duplikat atau aturan bisnis dilanggar              |
| 429  | `TOO_MANY_REQUESTS` | Rate limit terlampaui                              |
| 500  | `INTERNAL_ERROR`    | Kesalahan tak terduga                              |

## Autentikasi

Login mengirim cookie `tg_session`. Semua endpoint privat membaca cookie itu. Tidak ada bearer token.

Dengan `curl`, simpan cookie ke file:

```bash
curl -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin12345"}'
```

Lalu sertakan file cookie pada request berikutnya:

```bash
curl -b cookies.txt http://localhost:3001/api/auth/me
```

## Endpoint

### System

| Method | Path          | Akses  | Keterangan                           |
| ------ | ------------- | ------ | ------------------------------------ |
| GET    | `/api/health` | Publik | Liveness, nama, versi, waktu         |
| GET    | `/api/ready`  | Publik | Cek koneksi database, 503 jika gagal |
| GET    | `/api/meta`   | Publik | Nama, versi, environment, URL        |

### Auth

| Method | Path               | Akses  | Keterangan                        |
| ------ | ------------------ | ------ | --------------------------------- |
| POST   | `/api/auth/login`  | Publik | Login, rate limit 20 per 10 menit |
| POST   | `/api/auth/logout` | Publik | Cabut sesi, selalu 204            |
| GET    | `/api/auth/me`     | Login  | User saat ini                     |

### Dashboard

| Method | Path             | Akses | Keterangan                                  |
| ------ | ---------------- | ----- | ------------------------------------------- |
| GET    | `/api/dashboard` | Login | Statistik, pengguna terbaru, audit, antrean |

### Users

| Method | Path             | Akses | Keterangan                                   |
| ------ | ---------------- | ----- | -------------------------------------------- |
| GET    | `/api/users`     | Admin | Daftar dengan `q`, `status`, `page`, `limit` |
| POST   | `/api/users`     | Admin | Buat pengguna                                |
| GET    | `/api/users/:id` | Admin | Detail pengguna                              |
| PATCH  | `/api/users/:id` | Admin | Ubah sebagian                                |
| DELETE | `/api/users/:id` | Admin | Hapus dan cabut sesi                         |

Query daftar:

```text
GET /api/users?q=rani&status=active&page=1&limit=10
```

Respons daftar menyertakan `meta.page`, `meta.limit`, `meta.total`, `meta.totalPages`, dan `meta.counts`.

Body create:

```json
{
  "name": "Rani Puspita",
  "email": "rani@example.com",
  "password": "rahasia123",
  "role": "member",
  "status": "active"
}
```

Body update menerima subset dari field di atas. Password opsional.

### Queue

| Method | Path                         | Akses | Keterangan                      |
| ------ | ---------------------------- | ----- | ------------------------------- |
| GET    | `/api/admin/queue/stats`     | Admin | Statistik dan job gagal terbaru |
| POST   | `/api/admin/queue/:id/retry` | Admin | Kembalikan job gagal ke antrean |

## Contoh

Login:

```bash
curl -i -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin12345"}'
```

Buat pengguna:

```bash
curl -b cookies.txt -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Rani","email":"rani@example.com","password":"rahasia123","role":"member","status":"active"}'
```

Cari pengguna:

```bash
curl -b cookies.txt "http://localhost:3001/api/users?q=rani&status=active&page=1&limit=10"
```

## Catatan

- `POST /api/auth/logout` tetap 204 meskipun cookie tidak ada, supaya klien tidak perlu menangani kasus ganda.
- `DELETE /api/users/:id` membalas 204 tanpa body.
- Rate limit bisa dimatikan hanya untuk pengujian lewat opsi `createApp`.
- Header `x-request-id` dikembalikan di setiap respons dan dipakai di log.

## Menambah endpoint

1. Tambah schema Zod di `packages/shared/src/schemas.ts` jika input baru.
2. Tambah repository di `packages/db/src/repositories/` jika perlu query baru.
3. Tambah route dengan guard yang sesuai.
4. Tambah path dan schema di `apps/api/src/openapi.ts`.
5. Tambah test di `tests/api.test.ts`.
6. Perbarui dokumen ini dan `CHANGELOG.md`.
