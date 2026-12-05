# Fitur: Manajemen pengguna

## Tujuan

Memberi admin satu tempat untuk menambah akun, mengubah profil dan akses, serta mencabut akses. Halaman ini adalah contoh lengkap pola CRUD yang dipakai fitur berikutnya.

Lokasi: `Settings > Users` (`/settings/users`).

## Alur

1. Admin membuka menu Settings lalu Users.
2. Halaman memuat daftar dengan query pencarian, filter status, dan pagination.
3. Tombol tambah membuka flyout dari kanan.
4. Tombol ubah pada baris membuka flyout yang sama dengan data terisi.
5. Tombol hapus membuka modal konfirmasi bergaya destruktif.
6. Setelah aksi berhasil, daftar dimuat ulang dan toast muncul.

Member yang membuka URL langsung diarahkan ke dashboard oleh middleware. API tetap menolak dengan 403 jika dipanggil langsung.

## Daftar dan filter

`GET /api/users?q=&status=all&page=1&limit=10`

| Parameter | Nilai                                   | Default |
| --------- | --------------------------------------- | ------- |
| `q`       | Nama atau email, maksimal 120 karakter  | kosong  |
| `status`  | `all`, `active`, `invited`, `suspended` | `all`   |
| `page`    | Angka mulai 1                           | 1       |
| `limit`   | 1 sampai 100                            | 10      |

Respons menyertakan `meta.counts` untuk jumlah per status, sehingga tab filter tidak perlu request tambahan.

Pencarian di UI memakai debounce 300 milidetik. Setiap perubahan filter mengembalikan halaman ke 1.

## Membuat pengguna

`POST /api/users`

```json
{
  "name": "Rani Puspita",
  "email": "rani@example.com",
  "password": "rahasia123",
  "role": "member",
  "status": "active"
}
```

- Nama minimal 2 karakter.
- Email harus valid dan unik. Duplikat menghasilkan 409.
- Password minimal 8 karakter.
- Role `admin` atau `member`.
- Status `active`, `invited`, atau `suspended`.
- API menulis audit `user.created`.
- API memasukkan job `user.welcome`. Jika antrean gagal, request tetap berhasil dan kegagalan dicatat di log.

## Mengubah pengguna

`PATCH /api/users/:id`

Semua field opsional. Password hanya diubah jika dikirim dan memenuhi panjang minimal.

Aturan pengaman:

- Email baru tidak boleh dipakai akun lain.
- Admin aktif terakhir tidak boleh diturunkan menjadi member atau ditangguhkan. API membalas 409.
- Jika status berubah dari aktif ke nonaktif, semua sesi pengguna dicabut.
- Audit mencatat daftar field yang berubah, tanpa nilai password.

## Menghapus pengguna

`DELETE /api/users/:id`

- Admin tidak bisa menghapus akunnya sendiri. API membalas 409 dan UI menampilkan toast sebelum modal dibuka.
- Admin aktif terakhir tidak bisa dihapus.
- Audit `user.deleted` ditulis sebelum baris dihapus.
- Semua sesi pengguna ikut terhapus karena foreign key.

## UI

| File                                                       | Peran                                |
| ---------------------------------------------------------- | ------------------------------------ |
| `apps/web/app/pages/settings/users.vue`                    | State halaman, fetch, submit, delete |
| `apps/web/app/components/organisms/UsersTable.vue`         | Tabel, skeleton, empty, error        |
| `apps/web/app/components/organisms/UserFormSheet.vue`      | Form tambah dan ubah di flyout       |
| `apps/web/app/components/molecules/FlyoutSheet.vue`        | Panel samping                        |
| `apps/web/app/components/molecules/ConfirmDialog.vue`      | Modal hapus                          |
| `apps/web/app/components/molecules/StatusBadge.vue`        | Badge status                         |
| `apps/web/app/components/molecules/UserIdentity.vue`       | Avatar dan identitas                 |
| `apps/web/app/components/molecules/PaginationControls.vue` | Navigasi halaman                     |
| `apps/web/app/components/molecules/SearchField.vue`        | Input pencarian                      |
| `apps/web/app/components/atoms/AppBadge.vue`               | Badge role dan hitungan              |

Aturan UI yang tidak boleh dilanggar:

- Form tidak dirender inline. Selalu flyout.
- Hapus selalu modal konfirmasi. Tidak ada `window.confirm`.
- Tombol simpan menampilkan loading dan tidak bisa diklik dua kali.
- Error server ditampilkan di dalam flyout, bukan hanya toast.
- Tabel punya skeleton, empty state, dan error state dengan tombol coba lagi.

## Tabel

Kolom: pengguna, role, status, login terakhir, bergabung, aksi.

- Avatar memakai warna turunan dari id, sehingga stabil antar sesi.
- Login terakhir memakai waktu relatif dengan timestamp lengkap di `title`.
- Baris memakai hover halus. Aksi tetap terlihat saat fokus keyboard.
- Di layar sempit, tabel discroll horizontal. Lebar minimum 920 piksel.

## Endpoint

| Method | Path             | Akses |
| ------ | ---------------- | ----- |
| GET    | `/api/users`     | Admin |
| GET    | `/api/users/:id` | Admin |
| POST   | `/api/users`     | Admin |
| PATCH  | `/api/users/:id` | Admin |
| DELETE | `/api/users/:id` | Admin |

## Kode error

- 400: validasi input gagal.
- 401: tidak ada sesi valid.
- 403: bukan admin.
- 404: pengguna tidak ditemukan.
- 409: email duplikat, pelanggaran admin terakhir, atau hapus akun sendiri.

## Pengujian

`tests/api.test.ts` mencakup:

- Penolakan akses tanpa sesi.
- Create, list, update, dan delete.
- Job `user.welcome` masuk antrean.
- Email duplikat.
- Admin terakhir tidak bisa diturunkan atau dihapus.
- Sesi tidak valid setelah logout.

Manual:

1. Login sebagai admin.
2. Tambah pengguna, coba password pendek, pastikan pesan validasi muncul.
3. Coba email yang sudah ada, pastikan error 409 tampil di flyout.
4. Ubah nama, pastikan tabel dan toast berubah.
5. Hapus pengguna, pastikan modal muncul dan tombol hapus berwarna merah.
6. Coba hapus akun sendiri, pastikan ditolak dengan pesan.

## Perluasan

- Undangan lewat email dengan token dan masa berlaku.
- Reset password dari sisi admin dengan tampilan password sementara.
- Bulk suspend.
- Export CSV dengan filter yang sama.
- Riwayat perubahan per pengguna dari audit log.
