# Fitur: Pengelolaan peran

## Ringkasan

Halaman `/settings/roles` menampilkan daftar peran yang bisa diberikan ke pengguna. Superadmin dapat menambah peran kustom, mengubah nama dan deskripsi, serta menghapus peran kustom yang belum dipakai. Peran bawaan `superadmin` dan `user` disediakan oleh migrasi dan tidak bisa dihapus.

## Pengguna dan izin

| Role         | Boleh                                        | Tidak boleh                      |
| ------------ | -------------------------------------------- | -------------------------------- |
| `superadmin` | Melihat, menambah, mengubah, menghapus peran | Menghapus peran bawaan           |
| `user`       | Melihat daftar peran lewat API               | Membuka halaman pengaturan peran |
| Tanpa sesi   | Tidak ada akses                              | Membaca atau mengubah peran      |

Halaman memakai `definePageMeta({ requiresSuperadmin: true })`. Middleware mengarahkan peran lain ke dashboard.

## Alur

1. Superadmin membuka menu Peran dari sidebar atau command palette.
2. Halaman memuat `GET /api/roles?q=&sort=created_at&order=desc&page=1&limit=10` lewat `useAsyncData`, lalu menampilkan tabel peran dan jumlah pengguna.
3. Kotak cari menyaring nama, deskripsi, dan ID peran setelah jeda 300 ms. Setiap pencarian baru kembali ke halaman pertama.
4. Pemilih ukuran halaman di samping kotak cari mengubah jumlah baris menjadi 10, 25, 50, atau 100 dan kembali ke halaman pertama.
5. Setiap judul kolom yang bisa diurutkan membuka tombol. Klik pertama memakai urutan awal kolom (naik untuk teks, turun untuk tanggal dan jumlah), klik berikutnya membalik arah. Urutan default halaman adalah `created_at` menurun.
6. Tombol Tambah peran membuka flyout. Submit mengirim `POST /api/roles`.
7. Tombol pensil membuka flyout yang sama dengan data peran. Submit mengirim `PATCH /api/roles/:id`.
8. Tombol hapus membuka `ConfirmDialog`. Konfirmasi mengirim `DELETE /api/roles/:id`.
9. Setelah setiap perubahan, halaman memuat ulang daftar dan cache `useRoles` di web.

## Aturan bisnis

- Nama peran minimal 2 karakter, maksimal 60 karakter, dan unik tanpa membedakan huruf besar kecil.
- Deskripsi maksimal 200 karakter dan boleh kosong.
- ID peran dibuat dari slug nama dan dijaga unik. ID tidak berubah saat nama peran diubah, sehingga data pengguna tetap valid.
- Peran dengan `is_system` benar tidak bisa dihapus. Nama dan deskripsinya masih bisa diubah.
- Peran yang masih dipakai minimal satu pengguna tidak bisa dihapus.
- Menyimpan pengguna dengan ID peran yang tidak ada ditolak sebagai validasi.
- Halaman menampilkan 10 peran per halaman secara default. Ukuran halaman bisa diubah menjadi 10, 25, 50, atau 100 baris. Pencarian dan pengurutan tidak memakai wildcard dari input pengguna.
- Kolom yang bisa diurutkan: nama, deskripsi, jumlah pengguna, tipe, dan tanggal dibuat. Urutan default adalah `created_at` menurun dan kolom Dibuat menampilkan arah tersebut.
- Daftar peran untuk pilihan form memakai `limit=100` agar semua peran tetap tersedia di luar tabel.
- Setiap aksi tulis peran mencatat audit log: `role.created`, `role.updated`, atau `role.deleted`.

## Data

Tabel `roles` berisi `id`, `name`, `description`, `is_system`, `sort_order`, `created_at`, dan `updated_at`. Jumlah pengguna dihitung dari `users.role` melalui left join. Tabel `users` tidak diubah saat peran diganti nama karena yang disimpan adalah ID.

## API

| Method | Path             | Akses      | Keterangan                                                                     |
| ------ | ---------------- | ---------- | ------------------------------------------------------------------------------ |
| GET    | `/api/roles`     | Login      | Daftar peran dengan `q`, `sort`, `order`, `page`, `limit`, dan jumlah pengguna |
| POST   | `/api/roles`     | Superadmin | Buat peran baru                                                                |
| PATCH  | `/api/roles/:id` | Superadmin | Ubah nama atau deskripsi                                                       |
| DELETE | `/api/roles/:id` | Superadmin | Hapus peran kustom yang tidak dipakai                                          |

Kontrak lengkap ada di [docs/api.md](../api.md).

## State UI

**Loading.** Tabel menampilkan tiga baris skeleton yang menyerupai kolom peran, deskripsi, jumlah, tipe, dan aksi.

**Empty.** Bila belum ada peran, `EmptyState` menjelaskan bahwa peran baru dipakai untuk mengelompokkan akses. Bila pencarian tidak menemukan hasil, pesan menyebut kata kunci yang dipakai dan menyarankan kata kunci lain.

**Error.** Tabel menampilkan pesan error dan tombol Coba lagi. Error submit tampil di dalam flyout. Error hapus muncul sebagai toast.

**Sukses.** Toast menyebut nama peran. Flyout atau dialog ditutup, lalu tabel dimuat ulang. Pagination menampilkan rentang dan total peran yang cocok.

## Aksesibilitas

- Tombol ikon ubah dan hapus punya `aria-label` dan `title`.
- Tombol hapus peran bawaan dinonaktifkan dan `title` menjelaskan alasannya.
- Flyout memakai `Sheet` dengan judul dan deskripsi yang dibacakan.
- Dialog konfirmasi menjelaskan dampak penghapusan dan memakai tombol destruktif.
- Escape menutup flyout atau dialog. Fokus kembali ke tombol pemicu.

## File

| File                                                       | Peran                              |
| ---------------------------------------------------------- | ---------------------------------- |
| `apps/web/app/pages/settings/roles.vue`                    | Halaman, pencarian, dan pagination |
| `apps/web/app/components/organisms/RolesTable.vue`         | Tabel, skeleton, empty, error      |
| `apps/web/app/components/molecules/SearchField.vue`        | Input pencarian                    |
| `apps/web/app/components/molecules/SortableTableHead.vue`  | Judul kolom dengan tombol urut     |
| `apps/web/app/components/molecules/PageSizeSelect.vue`     | Pemilih jumlah baris per halaman   |
| `apps/web/app/components/molecules/PaginationControls.vue` | Navigasi halaman                   |
| `apps/web/app/components/organisms/RoleFormSheet.vue`      | Form tambah dan ubah               |
| `apps/web/app/composables/useRoles.ts`                     | Cache daftar peran                 |
| `apps/api/src/routes/roles.ts`                             | Endpoint peran                     |
| `packages/db/src/repositories/roles.ts`                    | Query, filter, dan ID peran        |

## Pengujian

- Otomatis: `tests/api.test.ts` membuat peran, mencari berdasarkan kata kunci, mengurutkan berdasarkan nama, mengubah nama, menghapusnya, dan memastikan `superadmin` serta `user` ada.
- Manual: buka `/settings/roles`, cari "editor", tambah peran, ubah nama, lalu hapus. Kosongkan pencarian dan pastikan tabel kembali memuat halaman pertama. Klik judul kolom Nama dan pastikan urutan berubah dengan ikon panah serta `aria-sort`. Ubah ukuran halaman ke 25 dan pastikan jumlah baris serta teks pagination ikut berubah. Coba hapus peran bawaan dan pastikan tombolnya tidak aktif.

## Rollout

Migrasi `2026_12_08_000006_create_roles_table.ts` membuat tabel, mengisi dua peran bawaan, dan memetakan peran lama `admin` menjadi `superadmin` serta `member` menjadi `user`. Jalankan `npm run db:migrate` sebelum API versi baru dideploy.

## Pertanyaan terbuka

- Belum ada pengaturan izin granular per peran. Saat ini hanya `superadmin` yang membuka pengaturan.

## Referensi

- PRD: [../../PRD.md](../../PRD.md)
- API: [../api.md](../api.md)
- Database: [../database.md](../database.md)
