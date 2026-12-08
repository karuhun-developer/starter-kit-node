<!--
Template dokumen database. Isi bagian bertanda TODO sesuai skema proyek.

Perintah migrasi, seed, dan konvensi di bawah berasal dari starter dan tetap berlaku
sampai proyek mengubahnya. Baseline lengkap ada di docs/starter/database.md.
Hapus komentar ini setelah dokumen selesai.
-->

# Database

## Ringkasan

TODO: Sebut database yang dipakai, alasan pemilihannya, dan hal yang paling penting diketahui tim tentang data proyek ini.

## Engine per environment

| Environment | Engine           | Lokasi            | Catatan |
| ----------- | ---------------- | ----------------- | ------- |
| Development | SQLite           | `data/app.sqlite` | TODO    |
| Test        | SQLite in-memory | Proses test       | TODO    |
| Production  | TODO             | TODO              | TODO    |

Konfigurasi dibaca dari `.env`. Jangan menaruh kredensial di dokumen ini.

## Skema proyek

| Tabel             | Isi                                              | Kunci utama | Catatan                                  |
| ----------------- | ------------------------------------------------ | ----------- | ---------------------------------------- |
| `users`           | Akun, email, hash password, peran, status        | `id`        | `role` menyimpan ID dari tabel `roles`   |
| `roles`           | Daftar peran, deskripsi, penanda bawaan          | `id`        | Seed awal: `superadmin` dan `user`       |
| `sessions`        | Sesi login, masa berlaku, IP, user agent         | `id`        | Menyimpan hash token, bukan token mentah |
| `jobs`            | Antrean job, payload JSON, status, percobaan     | `id`        | `payload` disimpan sebagai text JSON     |
| `scheduled_tasks` | Kunci tugas terjadwal dan waktu jalan berikutnya | `key`       | Dipakai worker scheduler                 |
| `audit_logs`      | Jejak aksi, aktor, target, metadata, IP          | `id`        | Sumber grafik aktivitas dashboard        |

## Relasi

- `users.role` mengacu ke `roles.id`. Penghapusan peran ditolak selama masih ada pengguna yang memakainya.
- `sessions.user_id` mengacu ke `users.id` dengan `ON DELETE CASCADE`.
- `audit_logs.actor_id` bersifat nullable agar aksi sistem tetap tercatat setelah akun dihapus.
- `jobs` dan `scheduled_tasks` tidak bergantung pada tabel pengguna.
- Peran bawaan tidak bisa dihapus lewat API; peran kustom hanya bisa dihapus saat jumlah penggunanya nol.

## Data sensitif

TODO: Sebut kolom yang berisi data pribadi atau rahasia, siapa yang boleh membacanya, dan berapa lama disimpan.

| Kolom                       | Klasifikasi  | Akses                         | Retensi                         |
| --------------------------- | ------------ | ----------------------------- | ------------------------------- |
| `users.password_hash`       | Rahasia      | Tidak pernah dikirim ke klien | Sampai akun dihapus             |
| `sessions.id`               | Rahasia      | Hanya server                  | Sampai kedaluwarsa atau dicabut |
| `users.email`               | Data pribadi | Superadmin dan pemilik akun   | Sampai akun dihapus             |
| `audit_logs.ip`             | Data pribadi | Superadmin lewat database     | Mengikuti retensi audit         |
| `sessions.ip`, `user_agent` | Data pribadi | Superadmin lewat database     | Sampai sesi dihapus             |

## Migrasi

Migrasi berada di `packages/db/src/migrations/` dengan nama `YYYY_MM_DD_HHMMSS_nama.ts`. Setiap file mengekspor `up` dan `down`.

```bash
npm run db:make -- nama_migrasi
npm run db:migrate
npm run db:status
npm run db:rollback
```

Aturan:

- Jangan mengubah migrasi yang sudah pernah dijalankan.
- `down` harus benar-benar membalik `up`.
- Gunakan tipe yang kompatibel dengan SQLite dan MySQL: string, integer, text, boolean, dan timestamp ISO sebagai string.
- Simpan JSON sebagai `text` lalu parse di repository.
- Beri nama index secara eksplisit jika melibatkan lebih dari satu kolom.
- Uji migrasi di MySQL jika memakai fitur khusus MySQL.

`npm run db:fresh` menghapus semua data. Jangan jalankan di produksi.

## Seed

```bash
npm run db:seed
```

Seeder membuat peran bawaan `superadmin` dan `user` lebih dulu, lalu akun superadmin dari nilai `SEED_ADMIN_*`. Data pengguna contoh hanya dibuat saat `NODE_ENV` bukan `production`. Seeder aman dijalankan berulang karena memeriksa email yang sudah ada dan tidak menimpa akun lama.

- Admin awal: `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, dengan peran `superadmin`
- Data contoh: akun demo dari `SEED_DEMO_*` bila diaktifkan, semuanya peran `user`

Seeder produksi tidak boleh membuat akun demo.

## Repository

Query aplikasi berada di `packages/db/src/repositories/` atau `packages/queue/`. Route tidak menulis query mentah kecuali untuk kasus khusus yang terdokumentasi.

| Repository                     | Tanggung jawab                                                        |
| ------------------------------ | --------------------------------------------------------------------- |
| `users.ts`                     | Cari, buat, ubah, hapus pengguna, hitung status, hitung superadmin    |
| `roles.ts`                     | Daftar peran, hitung pengguna per peran, buat, ubah, hapus peran      |
| `sessions.ts`                  | Buat, cari, dan cabut sesi, termasuk sesi lain setelah ganti password |
| `audit.ts`                     | Tulis audit log dan agregasi aktivitas harian                         |
| `packages/queue/repository.ts` | Klaim job, tandai selesai atau gagal, reset job gagal                 |

## Backup dan retensi

TODO: Tulis jadwal backup, lokasi penyimpanan, masa simpan, dan langkah restore yang sudah diuji.

```bash
# SQLite
sqlite3 data/app.sqlite ".backup 'backup/app-$(date +%F).sqlite'"

# MySQL
mysqldump --single-transaction --routines --triggers nama_database > backup/nama_database.sql
```

Backup yang belum pernah direstore belum terbukti. Catat tanggal uji restore terakhir.

## Inspeksi

```bash
npm run db:status
npm run queue:stats
```

## Pertanyaan terbuka

- TODO

## Referensi

- Baseline starter: [starter/database.md](starter/database.md)
- Arsitektur: [architecture.md](architecture.md)
