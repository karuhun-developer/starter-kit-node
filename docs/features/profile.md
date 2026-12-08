# Fitur: Profil pengguna

## Ringkasan

Halaman `/settings/profile` memberi setiap pengguna yang sudah login tempat untuk mengubah nama, email, dan password akunnya sendiri. Halaman ini tidak membutuhkan akses superadmin karena hanya menyentuh akun yang sedang dipakai.

## Pengguna dan izin

| Role         | Boleh                                | Tidak boleh                        |
| ------------ | ------------------------------------ | ---------------------------------- |
| `superadmin` | Mengubah profil dan password sendiri | Mengubah profil pengguna lain      |
| `user`       | Mengubah profil dan password sendiri | Membuka halaman pengguna dan peran |
| Tanpa sesi   | Tidak ada akses                      | Membuka halaman profil             |

Middleware auth mengarahkan pengunjung tanpa sesi ke `/login?redirect=/settings/profile`.

## Alur

1. Pengguna membuka menu identitas di topbar atau item Profil di sidebar.
2. Halaman memuat data dari `useAuth().user` yang sudah diisi saat layout dimuat.
3. Form profil mengirim `PATCH /api/auth/profile` berisi `name` dan/atau `email`.
4. Form password mengirim `POST /api/auth/change-password` berisi `currentPassword` dan `newPassword`.
5. Setelah berhasil, toast muncul dan state `auth.user` diperbarui tanpa memuat ulang halaman.

## Aturan bisnis

- Nama minimal 2 karakter dan maksimal 80 karakter.
- Email harus valid, diubah ke huruf kecil, dan unik di antara semua akun.
- Mengirim payload profil tanpa `name` atau `email` ditolak sebagai validasi.
- Password baru minimal 8 karakter dan harus berbeda dari password saat ini.
- Password saat ini diverifikasi dengan `verifyPassword` sebelum hash baru disimpan.
- Setelah password berhasil diganti, semua sesi lain pada akun yang sama dicabut. Sesi yang sedang dipakai tetap aktif.
- Setiap perubahan profil dan password menulis audit log dengan aksi `user.profile_updated` atau `user.password_changed`.

## Data

Tabel `users`: `name`, `email`, `password_hash`, dan `updated_at`. Sesi lain dihapus dari tabel `sessions` berdasarkan `user_id` sambil mempertahankan sesi aktif. Tidak ada perubahan skema khusus untuk fitur ini.

## API

| Method | Path                        | Akses | Keterangan                              |
| ------ | --------------------------- | ----- | --------------------------------------- |
| PATCH  | `/api/auth/profile`         | Login | Ubah nama atau email akun sendiri       |
| POST   | `/api/auth/change-password` | Login | Ganti password dan cabut sesi lain      |
| GET    | `/api/auth/me`              | Login | Sumber data awal setelah halaman dimuat |

Kontrak lengkap ada di [docs/api.md](../api.md).

## State UI

**Loading.** Tombol simpan menampilkan spinner dan tidak bisa diklik ganda. Halaman memakai data pengguna yang sudah dimuat layout, jadi tidak ada skeleton penuh.

**Empty.** Tidak berlaku karena halaman hanya bisa dibuka oleh pengguna yang sudah login. Bila nama kosong, avatar memakai label "Akun".

**Error.** Error per field tampil di bawah input terkait. Error umum tampil dalam kotak merah di atas form dengan `role="alert"`.

**Sukses.** Toast "Profil diperbarui" atau "Password diperbarui" muncul, dan field password dikosongkan.

## Aksesibilitas

- Setiap input punya label eksplisit lewat `FormField` dan `PasswordField`.
- Pesan error terhubung ke input melalui `aria-invalid` pada input dan teks error di bawahnya.
- Tombol mata untuk menampilkan password adalah tombol asli dengan `aria-label`.
- Urutan fokus mengikuti urutan field: nama, email, simpan, password saat ini, password baru, konfirmasi, ganti password.
- Enter pada field mengirim form yang sedang aktif.

## File

| File                                       | Peran                        |
| ------------------------------------------ | ---------------------------- |
| `apps/web/app/pages/settings/profile.vue`  | Halaman dan dua form         |
| `apps/api/src/routes/auth.ts`              | Endpoint profil dan password |
| `packages/shared/src/schemas.ts`           | Schema validasi input        |
| `packages/db/src/repositories/users.ts`    | Update pengguna              |
| `packages/db/src/repositories/sessions.ts` | Cabut sesi lain              |

## Pengujian

- Otomatis: `tests/api.test.ts` menguji update nama, ganti password, dan penolakan password saat ini yang salah.
- Manual: buka `/settings/profile`, ubah nama, simpan, lalu muat ulang. Ganti password, keluar, dan login dengan password baru.

## Rollout

Tidak ada migrasi baru. Endpoint langsung tersedia setelah API dan web dideploy bersama.

## Pertanyaan terbuka

- Belum ada alur verifikasi email. Perubahan email langsung berlaku setelah disimpan.

## Referensi

- PRD: [../../PRD.md](../../PRD.md)
- API: [../api.md](../api.md)
- Database: [../database.md](../database.md)
