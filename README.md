# Template GW

Starter kit monorepo untuk aplikasi admin: API Express, frontend Nuxt, database lewat Knex, antrean job di database, scheduler, dan dashboard admin yang sudah terhubung ke API yang sama.

Template ini bukan mockup. Login, sesi cookie, CRUD pengguna, audit log, dan job worker berjalan dengan data asli di SQLite saat development dan MySQL saat produksi.

## Isi

- npm workspaces: `apps/api`, `apps/web`, `apps/worker`, `packages/shared`, `packages/core`, `packages/db`, `packages/queue`
- Node.js 24, ESM, TypeScript strict
- Express 5, Zod 4, pino, Scalar untuk API reference
- Nuxt 4, Vue 3, Tailwind v4, komponen mengikuti Atomic Design
- Knex dengan migrator bergaya Laravel: file bertimestamp, batch, `up` dan `down`
- Antrean job di tabel `jobs` plus scheduler cron di tabel `scheduled_tasks`
- Sesi login httpOnly di tabel `sessions`, password di-hash dengan scrypt
- ESLint, Prettier, Vitest, lint-staged, commitlint, Husky
- Docker multi-stage, Docker Compose, Caddy, PM2, GitHub Actions

## Kebutuhan

- Node.js 24 atau lebih baru
- npm 11 atau lebih baru

## Mulai cepat

```bash
npm install
# salin .env.example menjadi .env
npm run db:fresh
npm run dev
```

Buka:

- Web: http://localhost:3000
- API: http://localhost:3001
- API reference: http://localhost:3001/docs

Akun seed dari `.env.example`:

```text
admin@example.com
admin12345
```

Ganti `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD` sebelum deploy pertama, lalu jalankan ulang `npm run db:seed` pada database baru. Set `NUXT_PUBLIC_SHOW_DEMO_CREDENTIALS=false` di produksi supaya kredensial demo tidak tampil di halaman login.

## Perintah

| Perintah                          | Kegunaan                                     |
| --------------------------------- | -------------------------------------------- |
| `npm run dev`                     | Jalankan API, web, dan worker sekaligus      |
| `npm run dev:api`                 | Hanya API                                    |
| `npm run dev:web`                 | Hanya Nuxt                                   |
| `npm run dev:worker`              | Hanya worker dan scheduler                   |
| `npm run build`                   | Build Nuxt untuk produksi                    |
| `npm run start:api`               | Jalankan API tanpa watch                     |
| `npm run start:web`               | Jalankan hasil build Nuxt                    |
| `npm run start:worker`            | Jalankan worker tanpa watch                  |
| `npm run check`                   | Format check, lint, typecheck, dan test      |
| `npm test`                        | Vitest sekali jalan                          |
| `npm run db:make -- nama_migrasi` | Buat file migrasi baru                       |
| `npm run db:migrate`              | Jalankan migrasi yang belum masuk batch      |
| `npm run db:rollback`             | Rollback batch terakhir                      |
| `npm run db:fresh`                | Hapus semua tabel, migrasi, lalu seed        |
| `npm run db:seed`                 | Jalankan seeder                              |
| `npm run queue:stats`             | Lihat isi antrean dan job gagal              |
| `npm run queue:enqueue -- <nama>` | Masukkan job baru                            |
| `npm run queue:retry -- <id>`     | Kembalikan job gagal ke antrean              |
| `npm run queue:schedule`          | Lihat jadwal cron dan waktu jalan berikutnya |

## Struktur

```text
apps/
  api/        Express app, route, middleware, service, OpenAPI
  web/        Nuxt app, Atomic Design components, pages, layouts
  worker/     Worker loop, handler job, definisi jadwal
packages/
  shared/     Env schema, error, schema Zod, util browser-safe
  core/       Hash password dan token
  db/         Koneksi Knex, migrator, seed, repository
  queue/      Repository antrean dan scheduler
docs/         Arsitektur, fitur, API, deployment, testing
.agents/      Skill anti-slop dan Atomic Design untuk agent
```

## Dokumentasi

- [PRD](PRD.md)
- [Arsitektur](docs/architecture.md)
- [Feature: login](docs/features/login.md)
- [Feature: dashboard](docs/features/dashboard.md)
- [Feature: manajemen pengguna](docs/features/users.md)
- [Feature: antrean dan scheduler](docs/features/queue.md)
- [API](docs/api.md)
- [Database dan migrasi](docs/database.md)
- [Deployment](docs/deployment.md)
- [Testing](docs/testing.md)
- [Design system](DESIGN.md)
- [Aturan agent](AGENTS.md)
- [Changelog](CHANGELOG.md)

## Deploy singkat

PM2:

```bash
npm ci
npm run build
npm run db:migrate
npm run db:seed
pm2 start ecosystem.config.js
```

Docker:

```bash
cp .env.example .env
docker compose up -d --build
```

Compose menjalankan migrasi lebih dulu, lalu API, worker, web, dan Caddy. Untuk MySQL, pakai `docker-compose.mysql.yml` sebagai override. Detailnya ada di [docs/deployment.md](docs/deployment.md).

## Ganti nama

Jalankan:

```bash
node scripts/rename.mjs "Nama Produk" nama-produk
```

Script mengganti nama package, judul aplikasi, dan cookie prefix. Setelah itu jalankan `npm install` ulang dan periksa `README.md`, `PRD.md`, serta `DESIGN.md`.
