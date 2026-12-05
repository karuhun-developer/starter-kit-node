# Changelog

Semua perubahan penting dicatat di file ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versi mengikuti [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-06

### Added

- Monorepo npm workspaces dengan aplikasi API, web, worker, dan package shared, core, db, serta queue.
- Konfigurasi TypeScript strict, ESM, Prettier, ESLint, Vitest, lint-staged, commitlint, dan Husky.
- Schema environment berbasis Zod dengan dukungan `.env` dan validasi saat start.
- Koneksi Knex untuk SQLite dan MySQL, termasuk WAL, busy timeout, dan pool.
- Migrator bergaya Laravel: file bertimestamp, batch, `migrate`, `rollback`, `status`, `fresh`, dan `make`.
- Migrasi tabel `users`, `sessions`, `jobs`, `scheduled_tasks`, dan `audit_logs`.
- Seeder admin dari environment dan data demo untuk development.
- Hash password scrypt, hash token sesi, dan test unit.
- Repository pengguna, sesi, dan audit log.
- Antrean job berbasis database dengan prioritas, idempotency key, retry, backoff, dan pemulihan job stale.
- Scheduler cron dengan tabel state dan dua jadwal contoh.
- Worker terpisah dengan handler `session.cleanup`, `queue.heartbeat`, dan `user.welcome`.
- API Express 5 dengan health, readiness, meta, login, logout, profil, pengguna, dashboard, dan statistik antrean.
- Sesi cookie httpOnly, rate limit login, guard admin, dan error handler terpusat.
- Dokumen OpenAPI 3.1 dan API reference Scalar di `/docs`.
- Frontend Nuxt 4 dengan Tailwind v4, token desain, dan font Manrope.
- Komponen Atomic Design: atom, molecule, dan organism untuk form, tabel, flyout, modal, toast, dan navigasi.
- Halaman login, dashboard, dan manajemen pengguna di `settings/users`.
- Flyout untuk tambah dan ubah pengguna, modal konfirmasi destruktif untuk hapus.
- Pencarian, filter status, pagination, skeleton, empty state, dan error state pada tabel pengguna.
- Middleware autentikasi global dan middleware admin.
- Dokumentasi: README, PRD, arsitektur, fitur, API, database, deployment, testing, design system, dan aturan agent.
- Skill anti-slop dan Atomic Design di `.agents`.
- Dockerfile multi-stage untuk API, worker, web, dan migrasi.
- Docker Compose dengan SQLite, override MySQL, dan Caddy sebagai reverse proxy.
- Konfigurasi PM2 di `ecosystem.config.js`.
- Workflow GitHub Actions untuk CI, rilis image GHCR, dan deploy manual lewat SSH.
- Template pull request dan script rename proyek.
