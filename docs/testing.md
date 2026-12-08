<!--
Template dokumen pengujian. Perintah dan konvensi di bawah berasal dari starter.
Isi bagian bertanda TODO dengan strategi dan cakupan proyek.

Baseline lengkap ada di docs/starter/testing.md. Hapus komentar ini setelah dokumen selesai.
-->

# Testing

## Perintah

```bash
npm test
npm run test:watch
npm run check
npm run docs:check
```

`npm run check` menjalankan format check, lint, typecheck, dan test. Jalankan sebelum commit.

## Strategi

TODO: Sebut hal yang paling berisiko di proyek ini dan jenis test yang menjaganya. Jangan menulis "semua harus dites" tanpa prioritas.

| Lapisan       | Alat               | Yang diuji | Dijalankan kapan |
| ------------- | ------------------ | ---------- | ---------------- |
| Unit          | Vitest             | TODO       | TODO             |
| Integrasi API | Vitest + supertest | TODO       | TODO             |
| UI            | TODO               | TODO       | TODO             |
| End-to-end    | TODO               | TODO       | TODO             |

## Cakupan saat ini

TODO: Perbarui tabel ini setiap kali menambah atau menghapus test.

| File                                 | Isi                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------- |
| `packages/core/src/password.test.ts` | Hash dan verifikasi password                                                          |
| `tests/queue.test.ts`                | Enqueue, klaim, selesai, backoff, gagal, idempotency, pemulihan stale                 |
| `tests/api.test.ts`                  | Health, OpenAPI, auth, guard, CRUD pengguna, peran, profil, audit, dashboard, antrean |

## Menambah test

### Unit

Letakkan di samping file yang diuji dengan akhiran `.test.ts`.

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
- Bersihkan data yang memengaruhi hitungan atau pakai email unik per test.
- Untuk test yang mengubah role atau status superadmin, siapkan superadmin kedua.

## Test UI

Belum ada test UI otomatis di proyek ini. Verifikasi UI dilakukan manual di browser dengan daftar periksa di bawah. Menambah framework test UI baru memerlukan keputusan terpisah.

Daftar periksa manual minimal:

1. Login dengan password salah menampilkan error dan tidak mengarahkan ke dashboard.
2. Login benar mengarahkan ke dashboard dan cookie sesi muncul dengan `HttpOnly`.
3. Aksi tambah dan ubah membuka flyout, bukan form inline.
4. Submit dengan data tidak valid menampilkan error per field.
5. Aksi hapus membuka modal konfirmasi, bukan dialog native.
6. Setiap layar data punya loading, empty, dan error state.
7. Semua kontrol bisa dicapai dengan Tab dan focus ring terlihat.
8. Layar 375 piksel tidak memiliki overflow horizontal di luar tabel yang memang bisa discroll.
9. Escape menutup flyout dan modal.
10. Command palette terbuka dengan `Ctrl+K`, menyaring menu, dan membuka halaman dengan Enter.
11. Mode gelap bertahan setelah muat ulang, dan halaman login tetap terang.
12. Pengguna non-superadmin tidak melihat menu Pengguna dan Peran.
13. Profil menolak email duplikat dan password saat ini yang salah.
14. Tab Profil dan Password bisa dipindah dengan mouse dan panah keyboard.
15. Hapus akun membuka dialog password, menolak password salah, dan tidak mengizinkan superadmin aktif terakhir menghapus diri sendiri.
16. Tabel peran menyaring dengan kotak cari, jumlah baris bisa dipilih 10, 25, 50, atau 100, dan pagination berpindah halaman tanpa memuat ulang penuh.
17. Judul kolom tabel pengguna dan peran mengurutkan data saat diklik, menampilkan panah arah, dan nilai `aria-sort` yang benar.

## Data test

Test integrasi memakai SQLite in-memory yang dibuat di `beforeAll` dan dihancurkan di `afterAll`. Akun awal dibuat langsung lewat repository dengan email `admin@test.dev`. Setiap test memakai email unik atau membersihkan data yang memengaruhi hitungan. Tidak ada data produksi atau data pribadi nyata yang dipakai.

## Batasan

TODO: Sebut hal yang belum diuji dan risikonya. Jangan mengklaim cakupan yang belum ada.

## Referensi

- Baseline starter: [starter/testing.md](starter/testing.md)
- Arsitektur: [architecture.md](architecture.md)
