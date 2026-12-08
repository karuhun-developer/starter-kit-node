# Fitur: Profil pengguna

## Ringkasan

Halaman `/settings/profile` memberi setiap pengguna yang sudah login tempat untuk mengubah nama, email, dan password akunnya sendiri. Halaman memakai dua tab di sisi kiri: Profil dan Password. Tab Profil juga memuat bagian hapus akun. Halaman ini tidak membutuhkan akses superadmin karena hanya menyentuh akun yang sedang dipakai.

## Pengguna dan izin

| Role         | Boleh                                                 | Tidak boleh                         |
| ------------ | ----------------------------------------------------- | ----------------------------------- |
| `superadmin` | Mengubah profil, password, dan menghapus akun sendiri | Menghapus superadmin aktif terakhir |
| `user`       | Mengubah profil, password, dan menghapus akun sendiri | Membuka halaman pengguna dan peran  |
| Tanpa sesi   | Tidak ada akses                                       | Membuka halaman profil              |

Middleware auth mengarahkan pengunjung tanpa sesi ke `/login?redirect=/settings/profile`.

## Alur

1. Pengguna membuka menu identitas di topbar atau item Profil di sidebar.
2. Halaman memuat data dari `useAuth().user` yang sudah diisi saat layout dimuat, lalu menampilkan tab Profil.
3. Tab Profil mengirim `PATCH /api/auth/profile` berisi `name` dan/atau `email`.
4. Tab Password mengirim `POST /api/auth/change-password` berisi `currentPassword` dan `newPassword`.
5. Tombol Hapus akun membuka dialog konfirmasi. Dialog meminta password saat ini lalu mengirim `DELETE /api/auth/account`.
6. Setelah perubahan profil atau password berhasil, toast muncul dan state `auth.user` diperbarui tanpa memuat ulang halaman. Setelah akun dihapus, pengguna diarahkan ke `/login`.

## Aturan bisnis

- Nama minimal 2 karakter dan maksimal 80 karakter.
- Email harus valid, diubah ke huruf kecil, dan unik di antara semua akun.
- Mengirim payload profil tanpa `name` atau `email` ditolak sebagai validasi.
- Password baru minimal 8 karakter dan harus berbeda dari password saat ini.
- Password saat ini diverifikasi dengan `verifyPassword` sebelum hash baru disimpan.
- Setelah password berhasil diganti, semua sesi lain pada akun yang sama dicabut. Sesi yang sedang dipakai tetap aktif.
- Hapus akun juga memerlukan password saat ini dan menolak password yang salah.
- Superadmin aktif terakhir tidak bisa menghapus akunnya sendiri. Pengguna harus menjadikan akun lain superadmin lebih dulu.
- Penghapusan akun menghapus semua sesi lewat cascade dan mencatat audit log `user.account_deleted` sebelum data dihapus.
- Setiap perubahan profil dan password menulis audit log dengan aksi `user.profile_updated` atau `user.password_changed`.

## Data

Tabel `users`: `name`, `email`, `password_hash`, dan `updated_at`. Penghapusan akun menghapus baris `users` dan sesi terkait lewat `ON DELETE CASCADE` pada `sessions.user_id`. Baris `audit_logs` tetap tersimpan karena `actor_id` tidak memakai foreign key. Tidak ada perubahan skema khusus untuk fitur ini.

## API

| Method | Path                        | Akses | Keterangan                                    |
| ------ | --------------------------- | ----- | --------------------------------------------- |
| PATCH  | `/api/auth/profile`         | Login | Ubah nama atau email akun sendiri             |
| POST   | `/api/auth/change-password` | Login | Ganti password dan cabut sesi lain            |
| DELETE | `/api/auth/account`         | Login | Hapus akun sendiri dengan konfirmasi password |
| GET    | `/api/auth/me`              | Login | Sumber data awal setelah halaman dimuat       |

Kontrak lengkap ada di [docs/api.md](../api.md).

## State UI

**Loading.** Tombol simpan dan tombol hapus menampilkan spinner serta tidak bisa diklik ganda. Halaman memakai data pengguna yang sudah dimuat layout, jadi tidak ada skeleton penuh.

**Empty.** Tidak berlaku karena halaman hanya bisa dibuka oleh pengguna yang sudah login.

**Error.** Error per field tampil di bawah input terkait. Error umum tampil dalam kotak merah di atas form atau di dalam dialog dengan `role="alert"`. Password salah dan penolakan superadmin terakhir muncul di dialog tanpa menutupnya.

**Sukses.** Toast "Profil diperbarui", "Password diperbarui", atau "Akun dihapus" muncul. Field password dikosongkan setelah berhasil.

## Aksesibilitas

- Setiap input punya label eksplisit lewat `FormField` dan `PasswordField`.
- Tab memakai `Tabs` reka-ui dengan orientasi vertikal di desktop dan tetap bisa dioperasikan dengan panah kiri, kanan, atas, dan bawah.
- Pesan error terhubung ke input melalui `aria-invalid` pada input dan teks error di bawahnya.
- Tombol mata untuk menampilkan password adalah tombol asli dengan `aria-label`.
- Urutan fokus mengikuti urutan field: nama, email, simpan, lalu bagian hapus akun. Di tab Password: password saat ini, password baru, konfirmasi, simpan.
- Enter pada field mengirim form yang sedang aktif. Enter pada field password di dialog konfirmasi menjalankan hapus akun.
- Dialog konfirmasi menjelaskan dampak penghapusan dan memakai tombol destruktif.

## File

| File                                                  | Peran                                     |
| ----------------------------------------------------- | ----------------------------------------- |
| `apps/web/app/pages/settings/profile.vue`             | Halaman, dua tab, dan dialog hapus akun   |
| `apps/web/app/components/molecules/ConfirmDialog.vue` | Dialog konfirmasi dengan slot isi         |
| `apps/api/src/routes/auth.ts`                         | Endpoint profil, password, dan hapus akun |
| `packages/shared/src/schemas.ts`                      | Schema validasi input                     |
| `packages/db/src/repositories/users.ts`               | Update dan hapus pengguna                 |
| `packages/db/src/repositories/sessions.ts`            | Cabut sesi lain                           |

## Pengujian

- Otomatis: `tests/api.test.ts` menguji update nama, ganti password, penolakan password salah, penolakan hapus superadmin terakhir, dan hapus akun pengguna biasa.
- Manual: buka `/settings/profile`, ubah nama, simpan, lalu muat ulang. Ganti password, keluar, dan login dengan password baru. Buat pengguna biasa, login, lalu hapus akunnya dari tab Profil.

## Rollout

Tidak ada migrasi baru. Endpoint langsung tersedia setelah API dan web dideploy bersama.

## Pertanyaan terbuka

- Belum ada alur verifikasi email. Perubahan email langsung berlaku setelah disimpan.

## Referensi

- PRD: [../../PRD.md](../../PRD.md)
- API: [../api.md](../api.md)
- Database: [../database.md](../database.md)
