<!--
Template dokumen deployment. Perintah PM2 dan Docker di bawah berasal dari starter.
Isi bagian bertanda TODO dengan kondisi server, domain, dan kebijakan proyek.

Baseline lengkap ada di docs/starter/deployment.md. Hapus komentar ini setelah dokumen selesai.
-->

# Deployment

## Ringkasan

TODO: Sebut target deploy proyek ini, penyedia server, dan siapa yang boleh melakukan deploy.

## Environment

| Environment | Host  | Domain      | Database | Tujuan |
| ----------- | ----- | ----------- | -------- | ------ |
| Development | Lokal | `localhost` | SQLite   | TODO   |
| Staging     | TODO  | TODO        | TODO     | TODO   |
| Production  | TODO  | TODO        | MySQL    | TODO   |

## Variabel environment

Salin `.env.example` menjadi `.env`, lalu isi nilai produksi. Jangan commit `.env`.

| Variabel            | Wajib    | Keterangan                             |
| ------------------- | -------- | -------------------------------------- |
| `NODE_ENV`          | Ya       | `production` saat deploy               |
| `APP_NAME`          | Ya       | Nama aplikasi di health dan meta       |
| `APP_URL`           | Ya       | Origin web, dipakai CORS               |
| `API_URL`           | Ya       | URL API untuk proses lokal             |
| `API_PORT`          | Ya       | Default 3001                           |
| `DATABASE_CLIENT`   | Ya       | `sqlite` atau `mysql`                  |
| `DATABASE_PATH`     | SQLite   | Path relatif dari root repo            |
| `MYSQL_*`           | MySQL    | Host, port, user, password, database   |
| `SESSION_TTL_DAYS`  | Ya       | Masa berlaku sesi                      |
| `COOKIE_SECURE`     | Ya       | `true` di HTTPS                        |
| `CORS_ORIGIN`       | Opsional | Daftar origin dipisah koma             |
| `LOG_LEVEL`         | Ya       | `info` untuk produksi                  |
| `SEED_ADMIN_*`      | Sekali   | Kredensial admin awal                  |
| `SCHEDULER_ENABLED` | Ya       | `true` di satu worker saja             |
| `NUXT_API_URL`      | Web      | URL API dari sisi server Nuxt          |
| `NUXT_PUBLIC_*`     | Web      | Nilai publik yang aman dilihat browser |
| `SITE_ADDRESS`      | Docker   | Domain untuk Caddy                     |

TODO: Tambahkan variabel baru yang dipakai proyek. Setiap variabel baru wajib masuk `.env.example`.

## Menjalankan lokal

```bash
npm install
npm run db:fresh
npm run dev
```

## PM2

```bash
npm ci
npm run build
npm run db:migrate
npm run db:seed
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

Perintah operasional:

```bash
pm2 status
pm2 logs
pm2 reload ecosystem.config.js
pm2 restart starter-kit-node-worker
```

TODO: Sesuaikan nama proses dengan proyek setelah rename.

## Docker

```bash
cp .env.example .env
docker compose up -d --build
```

Untuk MySQL:

```bash
docker compose -f docker-compose.yml -f docker-compose.mysql.yml up -d --build
```

TODO: Catat registry image, tag yang dipakai, dan cara menarik image di server.

## Domain dan HTTPS

TODO: Tulis domain, penyedia DNS, cara sertifikat diperbarui, dan siapa pemiliknya. Set `COOKIE_SECURE=true` setelah HTTPS aktif.

## Migrasi dan seed

```bash
npm run db:migrate
npm run db:seed
```

Seed admin hanya pada deploy pertama. Jangan menjalankan `npm run db:fresh` di produksi.

## Backup

TODO: Tulis jadwal backup, lokasi, retensi, dan tanggal uji restore terakhir. Detail perintah ada di `docs/database.md`.

## Monitoring dan log

TODO: Sebut alat yang dipakai, metrik yang dipantau, ambang peringatan, dan siapa yang menerima notifikasi.

- Health check: TODO
- Log: TODO
- Metrik: TODO
- Alert: TODO

## Rollback

TODO: Tulis langkah rollback kode dan database. Sebut batas aman rollback migrasi.

1. TODO
2. TODO

## Urutan deploy

1. Backup database.
2. Tarik kode baru atau image baru.
3. Jalankan migrasi.
4. Build web jika memakai PM2.
5. Reload API, worker, lalu web.
6. Cek `/api/ready`, login, dan satu halaman data.
7. Cek `npm run queue:stats` jika memakai worker.

## Scaling

TODO: Sebut perkiraan beban dan cara menambah instance. Ingat bahwa rate limit login disimpan di memori proses.

## Troubleshooting

**Login berhasil di API tetapi web menganggap belum login.** Periksa `COOKIE_SECURE`, domain, dan origin. Di Docker, `NUXT_API_URL` harus menunjuk ke alamat internal API.

**SSR gagal memuat data, tetapi browser bisa.** Server Nuxt tidak bisa menjangkau API lewat URL publik. Set `NUXT_API_URL` ke alamat internal.

**Job menumpuk.** Pastikan worker berjalan dan tabel `jobs` bisa ditulis.

TODO: Tambahkan masalah khas proyek dan cara memeriksanya.

## Referensi

- Baseline starter: [starter/deployment.md](starter/deployment.md)
- Database: [database.md](database.md)
