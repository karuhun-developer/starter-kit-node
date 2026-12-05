# Fitur: Dashboard

## Tujuan

Memberi gambaran singkat kondisi workspace: jumlah pengguna per status, akun terbaru, aktivitas terakhir, dan kesehatan antrean.

Halaman ini juga menjadi contoh cara mengambil data terautentikasi di Nuxt dan cara menampilkan loading, error, serta kondisi kosong.

## Alur

1. Middleware global memastikan ada sesi. Jika tidak, pengguna diarahkan ke `/login`.
2. Halaman memanggil `GET /api/dashboard` lewat `useAsyncData`.
3. API menjalankan lima query secara paralel: hitungan pengguna, jumlah admin, lima pengguna terbaru, delapan audit terakhir, dan statistik antrean.
4. Halaman merender kartu metrik, panel pengguna terbaru, panel antrean, aktivitas, dan pintasan.
5. Tombol muat ulang memanggil ulang endpoint tanpa reload halaman.

## Data

Respons `GET /api/dashboard`:

```json
{
  "data": {
    "stats": {
      "totalUsers": 8,
      "activeUsers": 6,
      "invitedUsers": 1,
      "suspendedUsers": 1,
      "admins": 1
    },
    "recentUsers": [],
    "activity": [],
    "queue": {
      "pending": 0,
      "running": 0,
      "done": 0,
      "failed": 0,
      "total": 0,
      "oldestPendingAt": null,
      "queues": []
    }
  }
}
```

Angka di atas adalah bentuk respons, bukan data yang dijamin ada. Isi sebenarnya berasal dari database.

## File

| File                                                 | Peran                                   |
| ---------------------------------------------------- | --------------------------------------- |
| `apps/web/app/pages/index.vue`                       | Halaman, fetch, state error dan loading |
| `apps/web/app/components/organisms/StatsGrid.vue`    | Empat kartu metrik                      |
| `apps/web/app/components/organisms/ActivityFeed.vue` | Daftar audit                            |
| `apps/web/app/components/molecules/MetricCard.vue`   | Kartu angka                             |
| `apps/web/app/components/molecules/ActivityItem.vue` | Satu entri audit                        |
| `apps/web/app/components/molecules/PanelCard.vue`    | Panel dengan judul dan aksi             |
| `apps/web/app/components/molecules/UserIdentity.vue` | Avatar, nama, email                     |
| `apps/web/app/components/atoms/AppSkeleton.vue`      | Placeholder loading                     |
| `apps/api/src/routes/dashboard.ts`                   | Endpoint                                |
| `apps/api/src/openapi.ts`                            | Kontrak OpenAPI                         |

## State

**Loading.** Jika data belum ada, halaman menampilkan skeleton berbentuk kartu metrik dan dua panel. Skeleton tidak dipakai setelah data pertama tersedia, supaya refresh tidak membuat halaman berkedip.

**Error.** Jika API gagal, banner error muncul dengan tombol coba lagi. Bagian data tidak dirender dengan angka nol palsu.

**Empty.** Jika belum ada pengguna, panel pengguna terbaru menampilkan arahan untuk menjalankan seeder. Activity feed menampilkan empty state sendiri.

**Non-admin.** Member tetap bisa membuka dashboard. Tautan ke manajemen pengguna dan pintasan admin disembunyikan. API dashboard tidak membatasi role, karena semua data yang dikembalikan bersifat ringkasan.

## Antrean

Panel antrean menampilkan jumlah pending, running, failed, dan total. Badge berubah menjadi peringatan jika ada job gagal. Jika ada job pending, panel menyebutkan usia job tertua dalam bentuk waktu relatif.

Angka ini berasal dari `queueStats`, bukan nilai statis.

## Aksesibilitas

- Kartu metrik memakai heading dan definisi yang bisa dibaca screen reader.
- Badge status selalu punya teks, bukan hanya warna.
- Tombol muat ulang punya label dan state loading.
- Waktu relatif juga menyertakan timestamp lengkap lewat atribut `title` pada tabel pengguna. Untuk audit, waktu ditampilkan dalam bentuk relatif.

## Pengujian

- `tests/api.test.ts` memeriksa bentuk respons dashboard dan statistik antrean.
- Manual: login, buka `/`, matikan API, klik muat ulang, pastikan banner error muncul. Nyalakan API dan klik coba lagi.

## Perluasan

- Filter rentang waktu pada aktivitas.
- Grafik pertumbuhan pengguna dari data nyata. Jangan menampilkan grafik contoh tanpa sumber.
- Status worker terakhir, misalnya waktu heartbeat terakhir.
- Tombol retry job langsung dari panel antrean untuk admin.
