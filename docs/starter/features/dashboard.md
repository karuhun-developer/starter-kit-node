# Fitur: Dashboard

## Tujuan

Memberi gambaran singkat kondisi workspace: jumlah pengguna per status, akun terbaru, aktivitas terakhir, dan kesehatan antrean.

Halaman ini juga menjadi contoh cara mengambil data terautentikasi di Nuxt dan cara menampilkan loading, error, serta kondisi kosong.

## Alur

1. Middleware global memastikan ada sesi. Jika tidak, pengguna diarahkan ke `/login`.
2. Halaman memanggil `GET /api/dashboard` lewat `useAsyncData`.
3. API menjalankan enam query secara paralel: hitungan pengguna, jumlah admin, lima pengguna terbaru, delapan audit terakhir, seri aktivitas tujuh hari, dan statistik antrean.
4. Halaman merender panel aktivitas, panel status pengguna, strip antrean, dan tabel pengguna terbaru.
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
    "activitySeries": [
      {
        "key": "2026-12-06",
        "label": "Min",
        "total": 0,
        "login": 0,
        "created": 0,
        "updated": 0,
        "deleted": 0
      }
    ],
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

`activitySeries` dihitung dari tabel `audit_logs` untuk tujuh hari terakhir dengan batas hari Waktu Indonesia Barat. Setiap titik menghitung total audit dan memecahnya menjadi login, pembuatan, perubahan, dan penghapusan pengguna. Dashboard tidak mengarang seri grafik.

## File

| File                                                  | Peran                                           |
| ----------------------------------------------------- | ----------------------------------------------- |
| `apps/web/app/pages/index.vue`                        | Halaman, fetch, state error dan loading         |
| `apps/web/app/components/molecules/ActivityChart.vue` | Grafik garis aktivitas tujuh hari               |
| `apps/web/app/components/organisms/ActivityFeed.vue`  | Daftar audit, tersedia untuk halaman lain       |
| `apps/web/app/components/organisms/StatsGrid.vue`     | Empat kartu metrik, tersedia untuk halaman lain |
| `apps/web/app/components/molecules/MetricCard.vue`    | Kartu angka                                     |
| `apps/web/app/components/molecules/ActivityItem.vue`  | Satu entri audit                                |
| `apps/web/app/components/molecules/PanelCard.vue`     | Panel dengan judul dan aksi                     |
| `apps/web/app/components/molecules/UserIdentity.vue`  | Avatar, nama, email                             |
| `apps/web/app/components/atoms/AppSkeleton.vue`       | Placeholder loading                             |
| `apps/web/app/types/dashboard.ts`                     | Tipe data respons dashboard                     |
| `packages/db/src/repositories/audit.ts`               | Query audit dan agregasi tujuh hari             |
| `apps/api/src/routes/dashboard.ts`                    | Endpoint                                        |
| `apps/api/src/openapi.ts`                             | Kontrak OpenAPI                                 |

## State

**Loading.** Jika data belum ada, halaman menampilkan skeleton berbentuk panel aktivitas, panel status, strip antrean, dan tabel. Skeleton tidak dipakai setelah data pertama tersedia, supaya refresh tidak membuat halaman berkedip.

**Error.** Jika API gagal dan belum ada data, halaman menampilkan panel error dengan tombol coba lagi. Jika refresh gagal saat data lama masih ada, banner error muncul di atas konten. Tidak ada angka nol palsu.

**Empty.** Grafik menampilkan empty state jika belum ada aktivitas tujuh hari. Tabel pengguna menampilkan arahan untuk menjalankan seeder jika belum ada akun.

**Non-admin.** Member tetap bisa membuka dashboard. Tautan ke manajemen pengguna disembunyikan. API dashboard tidak membatasi role, karena semua data yang dikembalikan bersifat ringkasan.

## Antrean

Strip antrean menampilkan jumlah pending, running, done, failed, dan status sehat. Badge berubah menjadi peringatan jika ada job gagal. Jika ada job pending, strip menyebutkan usia job tertua dalam bentuk waktu relatif.

Angka ini berasal dari `queueStats`, bukan nilai statis.

## Aksesibilitas

- Grafik punya `role="img"` dan ringkasan teks untuk screen reader.
- Badge status selalu punya teks, bukan hanya warna.
- Tombol muat ulang punya label dan state loading.
- Waktu relatif juga menyertakan timestamp lengkap lewat atribut `title` pada tabel pengguna. Untuk audit, waktu ditampilkan dalam bentuk relatif.
- Tautan aksi di tabel punya `aria-label` yang menyebut nama pengguna.

## Pengujian

- `tests/api.test.ts` memeriksa bentuk respons dashboard dan statistik antrean.
- Manual: login, buka `/`, matikan API, klik muat ulang, pastikan banner error muncul. Nyalakan API dan klik coba lagi.
- Manual: buka dashboard di lebar 360 piksel, pastikan tabel bisa discroll horizontal dan rail berubah menjadi sheet.

## Perluasan

- Filter rentang waktu pada aktivitas.
- Grafik pertumbuhan pengguna dari data nyata. Jangan menampilkan grafik contoh tanpa sumber.
- Status worker terakhir, misalnya waktu heartbeat terakhir.
- Tombol retry job langsung dari strip antrean untuk admin.
