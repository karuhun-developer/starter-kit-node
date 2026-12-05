# Deployment

Ada dua jalur resmi: PM2 di server biasa, atau Docker Compose dengan Caddy. Keduanya menjalankan proses yang sama: API, worker, dan web. Migrasi dijalankan sekali sebelum proses menerima trafik.

## Environment

| Variabel                            | Wajib    | Keterangan                          |
| ----------------------------------- | -------- | ----------------------------------- |
| `NODE_ENV`                          | Ya       | `production` saat deploy            |
| `APP_NAME`                          | Ya       | Nama aplikasi di health dan meta    |
| `APP_URL`                           | Ya       | Origin web, dipakai CORS            |
| `API_URL`                           | Ya       | URL API yang dipakai proses lokal   |
| `API_PORT`                          | Ya       | Default 3001                        |
| `DATABASE_CLIENT`                   | Ya       | `sqlite` atau `mysql`               |
| `DATABASE_PATH`                     | SQLite   | Path relatif dari root repo         |
| `MYSQL_HOST`                        | MySQL    | Host database                       |
| `MYSQL_PORT`                        | MySQL    | Default 3306                        |
| `MYSQL_USER`                        | MySQL    | User database                       |
| `MYSQL_PASSWORD`                    | MySQL    | Password database                   |
| `MYSQL_DATABASE`                    | MySQL    | Nama database                       |
| `SESSION_TTL_DAYS`                  | Ya       | Masa berlaku sesi                   |
| `COOKIE_SECURE`                     | Ya       | `true` di HTTPS                     |
| `CORS_ORIGIN`                       | Opsional | Daftar origin dipisah koma          |
| `LOG_LEVEL`                         | Ya       | `info` untuk produksi               |
| `SEED_ADMIN_*`                      | Sekali   | Kredensial admin awal               |
| `SCHEDULER_ENABLED`                 | Ya       | `true` di satu worker saja          |
| `WORKER_TICK_MS`                    | Ya       | Interval worker                     |
| `WORKER_STALE_AFTER_MS`             | Ya       | Batas job macet                     |
| `SITE_ADDRESS`                      | Docker   | Domain untuk Caddy                  |
| `NUXT_API_URL`                      | Web      | URL API dari sisi server Nuxt       |
| `NUXT_PUBLIC_API_DOCS_URL`          | Web      | Tautan dokumentasi, gunakan `/docs` |
| `NUXT_PUBLIC_SHOW_DEMO_CREDENTIALS` | Web      | `false` di produksi                 |

Salin `.env.example` menjadi `.env`, lalu isi nilai produksi. Jangan commit `.env`.

## PM2

Prasyarat: Node 24, npm, dan PM2.

```bash
npm ci
npm run build
npm run db:migrate
npm run db:seed
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

`ecosystem.config.js` menjalankan tiga proses:

| Proses               | Port | Catatan                                              |
| -------------------- | ---- | ---------------------------------------------------- |
| `template-gw-api`    | 3001 | `node --env-file-if-exists=../../.env src/server.ts` |
| `template-gw-worker` | -    | Scheduler aktif mengikuti env                        |
| `template-gw-web`    | 3000 | Menjalankan `.output/server/index.mjs`               |

Web tidak memuat `.env` otomatis lewat PM2. Variabel `NUXT_*` diatur di bagian `env` pada `ecosystem.config.js`. Ubah `NUXT_API_URL` jika API tidak berjalan di `127.0.0.1:3001`.

Letakkan reverse proxy di depan port 3000 dan 3001. Contoh Caddy:

```caddy
example.com {
    handle /api/* {
        reverse_proxy 127.0.0.1:3001
    }
    handle /openapi.json {
        reverse_proxy 127.0.0.1:3001
    }
    handle /docs* {
        reverse_proxy 127.0.0.1:3001
    }
    handle {
        reverse_proxy 127.0.0.1:3000
    }
}
```

Jika memakai Nginx, atur lokasi yang sama dan teruskan header `Host`, `X-Forwarded-For`, dan `X-Forwarded-Proto`. Express memakai `trust proxy` bernilai 1, jadi pastikan hanya satu proxy tepercaya di depan.

Perintah operasional:

```bash
pm2 status
pm2 logs template-gw-api
pm2 reload ecosystem.config.js
pm2 restart template-gw-worker
```

Reload API dan web tanpa memutus koneksi. Restart worker setelah mengubah handler atau jadwal.

## Docker

Compose utama memakai SQLite dengan volume bersama untuk API dan worker.

```bash
cp .env.example .env
docker compose up -d --build
```

Urutan start:

1. `migrate` menjalankan migrasi, lalu berhenti.
2. `api` menunggu migrasi selesai dan lolos healthcheck.
3. `worker` menunggu migrasi selesai.
4. `web` menunggu API sehat.
5. `caddy` menerima trafik di port 80 dan 443.

Periksa status dan log:

```bash
docker compose ps
docker compose logs -f api
docker compose logs -f worker
```

Seed admin di container:

```bash
docker compose run --rm migrate node packages/db/src/cli.ts seed
```

Ganti perintah itu dengan `seed` hanya pada deploy pertama. Jangan menjalankan `db:fresh` di produksi.

### MySQL

Compose menyediakan override MySQL:

```bash
docker compose -f docker-compose.yml -f docker-compose.mysql.yml up -d --build
```

Override mengisi `DATABASE_CLIENT=mysql` dan kredensial untuk service `migrate`, `api`, dan `worker`, serta menunggu MySQL sehat. Variabel `MYSQL_*` dibaca dari `.env`.

Data MySQL disimpan di volume `mysql-data`. Backup volume ini dengan `mysqldump`, bukan dengan menyalin folder saat MySQL berjalan.

### HTTPS

Caddy memakai `SITE_ADDRESS` dari `.env`. Untuk domain nyata, isi `SITE_ADDRESS=example.com` dan arahkan DNS ke server. Caddy mengurus sertifikat. Untuk lokal, `localhost` cukup.

Set `COOKIE_SECURE=true` setelah HTTPS aktif. Jika masih HTTP, biarkan `false` agar cookie tidak ditolak browser.

## GitHub Actions

Workflow yang tersedia:

| File                            | Pemicu                          | Isi                                           |
| ------------------------------- | ------------------------------- | --------------------------------------------- |
| `.github/workflows/ci.yml`      | Push ke `main` dan pull request | Format, lint, typecheck, test, migrasi, build |
| `.github/workflows/release.yml` | Tag `v*`                        | Build dan push image API, worker, web ke GHCR |
| `.github/workflows/deploy.yml`  | Manual                          | Deploy ke server lewat SSH                    |

Untuk deploy manual, siapkan environment `production` di GitHub dan secret berikut:

| Secret     | Isi                                    |
| ---------- | -------------------------------------- |
| `SSH_HOST` | Host server                            |
| `SSH_USER` | User SSH                               |
| `SSH_KEY`  | Private key dengan akses ke repository |
| `SSH_PORT` | Port SSH, opsional                     |
| `APP_DIR`  | Path repository di server              |

Server harus sudah memiliki Node 24, PM2, repository yang bisa di-pull, dan `.env` produksi. Workflow menjalankan `npm ci`, build web, migrasi, lalu `pm2 startOrReload`. Workflow tidak menjalankan seeder.

Image GHCR memakai nama `ghcr.io/<owner>/<repo>-api`, `-worker`, dan `-web`. Login ke GHCR diperlukan di server yang menarik image.

## Urutan deploy yang aman

1. Backup database.
2. Tarik kode baru.
3. `npm ci` (atau build image baru).
4. Jalankan migrasi.
5. Build web jika memakai PM2.
6. Reload API, worker, lalu web.
7. Cek `/api/ready`, login, dan satu halaman data.
8. Cek `npm run queue:stats` untuk memastikan worker memproses job.

Jangan menjalankan migrasi yang menghapus kolom sebelum kode lama benar-benar berhenti. Untuk perubahan besar, pakai dua langkah: tambah kolom dan tulis ke keduanya, deploy, lalu hapus kolom lama di deploy berikutnya.

## Scaling

- API bisa dijalankan lebih dari satu instance di belakang proxy. Sesi disimpan di database.
- Worker bisa dijalankan lebih dari satu dengan MySQL. SQLite tidak cocok untuk banyak penulis.
- Aktifkan scheduler hanya di satu worker dengan `SCHEDULER_ENABLED=false` pada worker lain, atau biarkan semua worker memakai klaim berbasis database. Klaim sudah aman, tetapi satu scheduler lebih mudah dipantau.
- Rate limit login disimpan di memori proses. Jika API punya banyak instance, pindahkan limiter ke penyimpanan bersama.

## Troubleshooting

**Login berhasil di API tetapi web menganggap belum login.** Periksa `COOKIE_SECURE`, domain, dan apakah web serta API berada di origin yang sama. Di Docker, `NUXT_API_URL` harus menunjuk ke `http://api:3001`, bukan `localhost`.

**SSR gagal memuat data, tetapi browser bisa.** Server Nuxt tidak bisa menjangkau API lewat URL publik. Set `NUXT_API_URL` ke alamat internal yang bisa diakses container web.

**Job menumpuk.** Pastikan worker berjalan, `SCHEDULER_ENABLED` benar, dan tabel `jobs` bisa ditulis. Cek `npm run queue:stats`.

**Migrasi gagal di MySQL.** MySQL tidak membungkus DDL dalam transaksi. Periksa migrasi yang berhenti, perbaiki urutannya, lalu jalankan ulang setelah memastikan state tabel.

**Caddy 502.** API atau web belum sehat. Cek `docker compose ps` dan log masing-masing service.
