<!--
Template arsitektur proyek. Isi bagian bertanda TODO berdasarkan PRD dan kode nyata.

Baseline teknis starter ada di docs/starter/architecture.md. Baca file itu untuk memahami
Express, Nuxt, Knex, antrean, dan alur autentikasi bawaan sebelum mengubah bagian ini.
Hapus komentar ini setelah dokumen selesai.
-->

# Arsitektur

## Status

TODO: Sebut versi dokumen, tanggal pembaruan terakhir, dan siapa yang menyetujui perubahan arsitektur.

## Konteks

TODO: Ringkas masalah yang diselesaikan, pengguna utama, perkiraan beban, dan batasan yang memengaruhi desain.

## Topologi runtime

TODO: Ganti diagram di bawah dengan topologi proyek ini. Sebut setiap proses dan arah koneksinya.

```text
Pengguna
   |
Reverse proxy
   |-- /api, /docs --> API
   |-- sisanya     --> Web (Nuxt SSR)
                          |
                       Database
                          |
                       Worker (opsional)
```

## Workspace

| Workspace         | Peran                        | Catatan proyek |
| ----------------- | ---------------------------- | -------------- |
| `apps/api`        | HTTP API dan kontrak OpenAPI | TODO           |
| `apps/web`        | UI dan SSR Nuxt              | TODO           |
| `apps/worker`     | Job dan scheduler            | TODO           |
| `packages/shared` | Schema, env, error, util     | TODO           |
| `packages/core`   | Logika lintas aplikasi       | TODO           |
| `packages/db`     | Koneksi, migrasi, repository | TODO           |
| `packages/queue`  | Repository antrean           | TODO           |

## Alur request

TODO: Jelaskan alur dari browser sampai database untuk satu request penting.

1. TODO
2. TODO
3. TODO

## Autentikasi dan otorisasi

Login memakai cookie httpOnly bernama `SESSION_COOKIE` dengan masa berlaku dari env `SESSION_TTL_DAYS`. Token sesi disimpan sebagai hash di tabel `sessions`, bukan sebagai nilai mentah. Middleware `requireAuth` memuat pengguna aktif dari sesi, lalu `requireSuperadmin` menolak peran selain `superadmin` dengan 403.

Peran disimpan di tabel `roles` dan direferensikan oleh `users.role`. Dua peran bawaan adalah `superadmin` dan `user`. Hanya `superadmin` yang bisa membuka pengaturan pengguna, pengaturan peran, dan endpoint antrean admin. Semua pengguna yang sudah login bisa membaca daftar peran, mengubah profil sendiri, dan mengganti password sendiri.

Perubahan password mencabut semua sesi lain milik pengguna yang sama. Logout menghapus sesi aktif dan cookie. Guard di web memakai `requiresSuperadmin` pada meta halaman dan menyaring menu sidebar serta command palette dari sumber yang sama.

## Data

TODO: Sebut database yang dipakai per environment, tabel utama, dan aturan akses data. Detail kolom ada di `docs/database.md`.

## Antrean dan scheduler

TODO: Sebut job yang benar-benar dipakai proyek ini, pemicunya, dan akibat jika job gagal. Hapus bagian ini jika proyek tidak memakai worker.

## Integrasi eksternal

TODO: Untuk setiap layanan, tulis tujuan, arah data, autentikasi, timeout, retry, dan cara memantau kegagalan.

| Layanan | Tujuan | Arah data | Penanganan gagal |
| ------- | ------ | --------- | ---------------- |
| TODO    | TODO   | TODO      | TODO             |

## Keputusan arsitektur

TODO: Catat keputusan yang mahal untuk diubah. Satu baris per keputusan.

| Keputusan | Alasan | Alternatif yang ditolak |
| --------- | ------ | ----------------------- |
| TODO      | TODO   | TODO                    |

## Batasan

TODO: Sebut batas yang disengaja, misalnya satu worker, tanpa multi-tenant, atau tanpa realtime.

- TODO

## Kegagalan yang diperkirakan

TODO: Sebut mode kegagalan utama dan perilaku sistem saat itu terjadi.

| Kegagalan | Perilaku sistem | Pemulihan |
| --------- | --------------- | --------- |
| TODO      | TODO            | TODO      |

## Pertanyaan terbuka

- TODO

## Referensi

- Baseline starter: [starter/architecture.md](starter/architecture.md)
- Database: [database.md](database.md)
- API: [api.md](api.md)
- Deployment: [deployment.md](deployment.md)
