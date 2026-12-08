# Fitur: Mode terang dan gelap

## Ringkasan

Konsol admin punya dua mode warna: terang sebagai default dan gelap lewat tombol di topbar. Pilihan disimpan di cookie `tg_theme` selama satu tahun. Tidak ada opsi mengikuti preferensi sistem karena mode yang dipilih harus bisa diprediksi saat halaman dimuat.

## Pengguna dan izin

| Role         | Boleh                        | Tidak boleh                    |
| ------------ | ---------------------------- | ------------------------------ |
| `superadmin` | Mengganti mode tampilan      | Mengubah tema pengguna lain    |
| `user`       | Mengganti mode tampilan      | Mengubah tema pengguna lain    |
| Tanpa sesi   | Melihat halaman login terang | Mengganti tema di halaman auth |

Cookie tema bersifat preferensi tampilan, bukan data akun. Cookie tidak disimpan di database.

## Alur

1. `useTheme` membaca cookie `tg_theme`. Nilai selain `dark` dianggap `light`.
2. `app.vue` menambahkan class `dark` pada elemen `html` bila mode gelap aktif dan layout bukan `auth`.
3. Tombol di topbar memanggil `toggle()`, yang membalik mode dan menulis cookie.
4. Token warna di `main.css` langsung berubah karena selector `.dark` menimpa variabel di `:root`.

## Aturan bisnis

- Default selalu terang, termasuk saat cookie belum ada atau nilainya tidak dikenal.
- Halaman login selalu memakai token terang agar sesuai referensi dua panel.
- `theme-color` mengikuti mode: `#ffffff` untuk terang dan `#0a0a0a` untuk gelap.
- Ikon tombol menunjukkan aksi tujuan: bulan saat mode terang, matahari saat mode gelap.
- `aria-pressed` bernilai benar hanya saat mode gelap aktif.
- Preferensi tema tidak mengubah data pengguna dan tidak menulis audit log.

## Data

Tidak ada tabel database. Satu cookie `tg_theme` dengan nilai `light` atau `dark`, `sameSite=lax`, dan masa berlaku 365 hari.

## API

Tidak ada endpoint. Semua perubahan terjadi di klien.

## State UI

**Loading.** Tidak ada state loading karena tema dibaca dari cookie saat render.

**Empty.** Bila cookie tidak ada, mode terang dipakai.

**Error.** Tidak ada error yang bisa ditampilkan. Cookie yang gagal ditulis hanya membuat pilihan tidak bertahan setelah muat ulang.

**Sukses.** Seluruh permukaan, teks, border, badge, dan grafik berganti token tanpa memuat ulang halaman.

## Aksesibilitas

- Tombol tema punya `aria-label`, `title`, dan `aria-pressed`.
- Kontras teks diuji pada kedua mode, termasuk `muted-foreground` di atas `background` dan `card`.
- Perubahan warna tidak mengurangi indikator fokus. Focus ring tetap terlihat di atas kedua latar.
- Ikon dekoratif memakai `aria-hidden`.

## File

| File                                              | Peran                          |
| ------------------------------------------------- | ------------------------------ |
| `apps/web/app/composables/useTheme.ts`            | State, cookie, dan toggle      |
| `apps/web/app/app.vue`                            | Class `dark` dan `theme-color` |
| `apps/web/app/assets/css/main.css`                | Token light dan dark           |
| `apps/web/app/components/organisms/AppTopbar.vue` | Tombol tema                    |

## Pengujian

- Otomatis: `npm run typecheck` memastikan tipe `ThemeMode` dan cookie dipakai benar.
- Manual: aktifkan mode gelap, muat ulang halaman, lalu buka halaman lain. Pastikan mode tetap gelap dan halaman login tetap terang.

## Rollout

Tidak ada migrasi atau backfill. Pengguna yang belum punya cookie otomatis mendapat mode terang.

## Pertanyaan terbuka

- Belum ada pilihan tema per akun yang tersinkron antar perangkat karena preferensi hanya disimpan di cookie.

## Referensi

- PRD: [../../PRD.md](../../PRD.md)
- Desain: [../../DESIGN.md](../../DESIGN.md)
- API: [../api.md](../api.md)
