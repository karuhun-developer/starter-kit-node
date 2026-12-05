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

TODO: Daftar tabel yang benar-benar dipakai proyek. Jangan menyertakan tabel yang belum ada.

| Tabel | Isi  | Kunci utama | Catatan |
| ----- | ---- | ----------- | ------- |
| TODO  | TODO | TODO        | TODO    |

## Relasi

TODO: Jelaskan relasi antar tabel dan perilaku saat data induk dihapus.

- TODO

## Data sensitif

TODO: Sebut kolom yang berisi data pribadi atau rahasia, siapa yang boleh membacanya, dan berapa lama disimpan.

| Kolom | Klasifikasi | Akses | Retensi |
| ----- | ----------- | ----- | ------- |
| TODO  | TODO        | TODO  | TODO    |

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

TODO: Sebut data awal yang dibuat proyek ini, sumber nilainya, dan apakah aman dijalankan berulang.

- Admin awal: TODO
- Data contoh: TODO

Seeder produksi tidak boleh membuat akun demo.

## Repository

Query aplikasi berada di `packages/db/src/repositories/` atau `packages/queue/`. Route tidak menulis query mentah kecuali untuk kasus khusus yang terdokumentasi.

TODO: Daftar repository proyek dan tanggung jawabnya.

| Repository | Tanggung jawab |
| ---------- | -------------- |
| TODO       | TODO           |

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
