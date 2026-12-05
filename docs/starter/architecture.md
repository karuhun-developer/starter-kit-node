# Arsitektur

## Gambaran

Template GW adalah monorepo npm workspaces dengan tiga aplikasi yang berjalan sebagai proses terpisah dan empat package yang dipakai bersama.

```text
Browser
  |
  v
Caddy (produksi) atau Nuxt dev proxy (development)
  |                                   |
  v                                   v
Nuxt web (3000)                   Express API (3001)
                                      |
                                Knex + database
                                      ^
                                      |
                          Worker + scheduler (proses sendiri)
```

Web tidak menyimpan data sendiri. Semua data berasal dari API. Pada development, Nuxt mem-proxy `/api` ke `http://localhost:3001`. Pada produksi, Caddy mengarahkan `/api`, `/docs`, dan `/openapi.json` ke API, sisanya ke web. Karena web dan API berbagi origin, cookie sesi bisa dipakai tanpa konfigurasi CORS tambahan. Untuk render di server, Nuxt memanggil API lewat `NUXT_API_URL`, yang bisa berbeda dari URL publik (misalnya `http://api:3001` di Docker).

## Struktur workspace

| Workspace         | Peran                                    | Dependensi utama             |
| ----------------- | ---------------------------------------- | ---------------------------- |
| `apps/api`        | HTTP API, auth, validasi, OpenAPI        | express, zod, pino, scalar   |
| `apps/web`        | UI admin, SSR, komponen                  | nuxt, vue, tailwindcss       |
| `apps/worker`     | Worker antrean, scheduler, handler job   | croner, pino                 |
| `packages/shared` | Env, error, schema Zod, util, konstanta  | zod, dotenv                  |
| `packages/core`   | Hash password dan token                  | node:crypto                  |
| `packages/db`     | Koneksi Knex, migrator, seed, repository | knex, better-sqlite3, mysql2 |
| `packages/queue`  | Repository job dan scheduler             | knex                         |

Aplikasi tidak saling mengimpor kode. Semua komunikasi lewat database atau HTTP. `packages/shared` punya subpath `@app/shared/browser` yang aman untuk bundle browser karena tidak menyentuh `node:fs` atau `dotenv`.

## Alur request

1. Request masuk ke Express.
2. `pino-http` memberi request id dan mencatat durasi.
3. `helmet` memasang header keamanan. CSP dimatikan karena Scalar memuat aset eksternal.
4. CORS memeriksa origin dari `APP_URL` atau `CORS_ORIGIN`.
5. Body JSON dan cookie di-parse.
6. Rate limit login berlaku untuk `POST /api/auth/login`.
7. Route memilih guard: publik, `requireAuth`, atau `requireAdmin`.
8. Schema Zod memvalidasi body, query, atau parameter.
9. Repository menjalankan query lewat Knex.
10. Error dilempar sebagai `AppError` dan diterjemahkan middleware error menjadi bentuk yang konsisten.

Bentuk respons:

```json
{ "data": {} }
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Input tidak valid.",
    "details": []
  }
}
```

## Autentikasi

Login memverifikasi password scrypt, membuat baris di `sessions`, dan mengirim cookie `tg_session` dengan `httpOnly`, `SameSite=Lax`, `path=/`, serta `Secure` mengikuti `COOKIE_SECURE`.

Database menyimpan hash token, bukan token asli. Setiap request memanggil `findSessionUser`, yang memeriksa hash token, masa berlaku, dan status user. Dengan begitu, menangguhkan user langsung mencabut akses tanpa menunggu cookie kedaluwarsa.

Logout menghapus baris sesi dan menulis audit. Menghapus user juga menghapus semua sesinya.

Frontend memakai `useAuth` sebagai state sesi. Saat SSR, `useApi` memanggil API langsung lewat `NUXT_API_URL` dan meneruskan cookie dari request masuk. Di browser, request memakai origin yang sama. Middleware global mengarahkan pengguna tanpa sesi ke `/login` dan menyimpan tujuan awal di query `redirect`.

## Database

Knex dipilih sebagai query builder. Skema didefinisikan lewat migrasi TypeScript, bukan sinkronisasi otomatis.

Tabel inti:

| Tabel             | Isi                                                     |
| ----------------- | ------------------------------------------------------- |
| `users`           | Akun, role, status, hash password, waktu login terakhir |
| `sessions`        | Hash token, user, masa berlaku, IP, user agent          |
| `jobs`            | Antrean job, status, prioritas, jadwal, lock, error     |
| `scheduled_tasks` | State jadwal cron dan waktu jalan berikutnya            |
| `audit_logs`      | Jejak aksi, aktor, target, metadata, IP                 |
| `migrations`      | Batch migrasi yang sudah dijalankan                     |

SQLite memakai WAL dan busy timeout agar API dan worker bisa membaca dan menulis bergantian. MySQL memakai pool, `utf8mb4`, dan `dateStrings`.

Detail ada di [database.md](database.md).

## Antrean

Job disimpan di tabel `jobs`. Worker mengambil job dengan transaksi:

1. Pilih satu job `pending` yang `run_at` sudah lewat, urut prioritas lalu waktu.
2. Di MySQL, kunci baris dengan `FOR UPDATE SKIP LOCKED` supaya beberapa worker tidak mengambil job yang sama.
3. Ubah status menjadi `running`, naikkan `attempts`, isi `locked_at`.
4. Jalankan handler.
5. Sukses: status `done`. Gagal: status `pending` dengan `run_at` mundur, atau `failed` jika percobaan habis.

Backoff memakai `2^(attempts-1)` menit dengan batas 60 menit. Job yang `running` lebih lama dari `WORKER_STALE_AFTER_MS` dikembalikan ke `pending` saat worker start.

Handler terdaftar di `apps/worker/src/jobs/index.ts`. Nama job yang tidak punya handler ditandai gagal, bukan diabaikan.

## Scheduler

`apps/worker/src/schedule.ts` menyimpan definisi cron. Saat worker start, setiap jadwal memastikan baris `scheduled_tasks` ada. Pada setiap tick, scheduler mengklaim jadwal yang sudah lewat, menghitung waktu berikutnya, lalu memasukkan job dengan idempotency key `key:waktu`.

Karena state disimpan di database, beberapa worker tidak membuat job yang sama dua kali.

## Frontend

Nuxt memakai struktur:

```text
app/
  components/
    atoms/
    molecules/
    organisms/
  composables/
  layouts/
  middleware/
  pages/
  utils/
```

- `layouts/default.vue` adalah Template untuk area admin.
- `layouts/auth.vue` adalah Template untuk halaman login.
- `pages/` adalah Page.
- Komponen diimpor eksplisit, bukan auto-import, agar arah dependensi terlihat dan ESLint bisa memeriksanya.

State sesi, API client, dan toast berada di composable. Tidak ada store global tambahan. Data halaman diambil lewat `useAsyncData` supaya SSR dan navigasi klien konsisten.

## Keamanan

- Password scrypt dengan salt acak dan perbandingan waktu konstan.
- Token sesi di-hash sebelum disimpan.
- Cookie httpOnly, SameSite Lax, dan Secure di produksi.
- Rate limit login 20 percobaan per 10 menit per IP.
- Guard admin di API dan middleware di web.
- Zod memvalidasi semua input yang masuk.
- Query memakai binding Knex.
- Error 500 tidak mengirim stack trace di produksi.
- Admin aktif terakhir tidak bisa dihapus atau diturunkan.
- User tidak bisa menghapus akunnya sendiri lewat API pengguna.

## Titik perluasan

- Fitur baru: tambah migrasi, repository, schema, route, entri OpenAPI, halaman, dan dokumen fitur.
- Job baru: tambah handler dan daftarkan di `jobs/index.ts`. Tambah jadwal jika perlu.
- Notifikasi email: ganti log di handler `user.welcome` dengan adapter email.
- Role baru: perluas schema role, guard, dan UI. Saat ini hanya `admin` dan `member`.
- Database lain: tambah cabang di `packages/db/src/client.ts` dan uji migrasi.

## Batasan

- Tidak ada multi-tenant.
- Tidak ada realtime. Data dimuat ulang lewat refresh atau navigasi.
- Tidak ada lampiran file atau object storage.
- Scheduler berjalan di proses worker, bukan layanan terpisah.
