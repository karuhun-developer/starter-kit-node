# Testing

## Perintah

```bash
npm test
npm run test:watch
npm run check
```

`npm run check` menjalankan format check, lint, typecheck, dan test. Jalankan sebelum commit.

## Konfigurasi

`vitest.config.mts` memakai environment Node, mencakup `tests/**/*.test.ts` dan `packages/**/*.test.ts`, serta menjalankan file secara berurutan agar database test tidak bertabrakan.

Test tidak memakai database development. Setiap suite membuat database SQLite in-memory sendiri dan menjalankan migrasi.

## Cakupan saat ini

| File                                 | Isi                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------- |
| `packages/core/src/password.test.ts` | Hash dan verifikasi password, penolakan hash tidak valid               |
| `tests/queue.test.ts`                | Enqueue, klaim, selesai, backoff, gagal, idempotency, pemulihan stale  |
| `tests/api.test.ts`                  | Health, OpenAPI, auth, guard, CRUD pengguna, audit, dashboard, antrean |

Test API membuat aplikasi lewat `createApp` dengan `rateLimitEnabled: false`, lalu memakai `supertest`. Cookie sesi diambil dari header `set-cookie` dan dikirim manual pada request berikutnya. Cara ini lebih eksplisit daripada agent yang menyimpan cookie otomatis, dan tidak bergantung pada detail implementasi supertest.

## Menambah test

### Unit

Letakkan di samping file yang diuji, dengan akhiran `.test.ts`.

```ts
import { describe, expect, it } from "vitest";

describe("contoh", () => {
  it("bekerja", () => {
    expect(1 + 1).toBe(2);
  });
});
```

### Integrasi API

Tambahkan ke `tests/api.test.ts` atau buat file baru di `tests/`. Buat database dan app di `beforeAll`, tutup di `afterAll`.

Aturan:

- Jangan memakai database file.
- Jangan bergantung pada urutan test di luar satu `describe`.
- Bersihkan data yang memengaruhi hitungan, atau buat user baru dengan email unik per test.
- Untuk test yang mengubah role atau status admin, siapkan admin kedua supaya aturan admin terakhir tidak mengganggu test lain.

## Test UI

Belum ada test komponen otomatis. Untuk saat ini, verifikasi UI dilakukan manual dengan daftar periksa berikut:

1. Login dengan password salah menampilkan pesan error dan tidak mengarahkan ke dashboard.
2. Login benar mengarahkan ke dashboard dan cookie `tg_session` muncul dengan `HttpOnly`.
3. Tombol tambah pengguna membuka flyout, bukan form inline.
4. Submit dengan password pendek menampilkan error per field.
5. Submit dengan email duplikat menampilkan pesan 409 di dalam flyout.
6. Ubah pengguna memperbarui baris tabel dan menampilkan toast.
7. Hapus pengguna membuka modal, bukan dialog native. Tombol konfirmasi berwarna merah.
8. Hapus akun sendiri ditolak.
9. Filter status dan pencarian mengubah isi tabel dan hitungan tab.
10. Pagination berpindah halaman dan kembali ke halaman 1 saat filter berubah.
11. Matikan API, muat ulang halaman, pastikan error state muncul dengan tombol coba lagi.
12. Layar 375 piksel tidak memiliki overflow horizontal di luar tabel yang memang bisa discroll.
13. Semua kontrol bisa dicapai dengan Tab dan focus ring terlihat.
14. Escape menutup flyout dan modal.
15. Job `queue.heartbeat` berubah menjadi done setelah worker berjalan.

Jika menambah test UI otomatis, pilih satu alat dan dokumentasikan. Jangan menambah dua framework sekaligus.

## Batasan

- SQLite in-memory tidak menguji perilaku `SKIP LOCKED` MySQL.
- Rate limit tidak diuji karena dimatikan pada app test.
- Tidak ada test email karena handler `user.welcome` hanya mencatat log.
- Test tidak menguji HTTPS atau cookie `Secure`.

Untuk perubahan yang menyentuh MySQL, jalankan migrasi dan alur utama di instance MySQL lokal sebelum deploy.
