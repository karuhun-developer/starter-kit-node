# Fitur: Command palette menu

## Ringkasan

Tombol cari di topbar membuka command palette berisi daftar menu aplikasi. Pengguna mengetik kata kunci, memilih dengan panah, lalu menekan Enter untuk berpindah halaman. Palette tidak mencari data pengguna dan tidak memanggil endpoint pencarian baru.

## Pengguna dan izin

| Role         | Boleh                          | Tidak boleh                     |
| ------------ | ------------------------------ | ------------------------------- |
| `superadmin` | Melihat dan membuka semua menu | Membuka menu di luar izinnya    |
| `user`       | Melihat Dashboard dan Profil   | Melihat menu Pengguna dan Peran |
| Tanpa sesi   | Tidak ada akses                | Membuka palette                 |

Daftar menu berasal dari `useNavigation`, sumber yang sama dengan sidebar. Menu dengan `requiresSuperadmin` disaring sebelum ditampilkan.

## Alur

1. Pengguna menekan tombol Cari menu, ikon cari di mobile, atau pintasan `Ctrl+K` / `Cmd+K`.
2. Dialog terbuka, query dikosongkan, pilihan kembali ke item pertama, dan input langsung fokus.
3. Setiap ketikan menyaring item berdasarkan label, deskripsi, dan kata kunci.
4. Panah atas dan bawah memindahkan pilihan. Enter membuka item terpilih. Escape menutup dialog.
5. Klik item juga membuka halaman dan menutup palette.

## Aturan bisnis

- Pintasan `Ctrl+K` dan `Cmd+K` berfungsi di seluruh halaman admin, termasuk saat dialog tertutup.
- Pintasan tidak menangkap tombol K biasa dan tidak berjalan saat kombinasi tombol lain dipakai.
- Pencarian tidak membedakan huruf besar kecil.
- Group kosong tidak ditampilkan. Bila semua group kosong, empty state muncul dengan contoh kata kunci.
- Urutan item mengikuti urutan sidebar: Ruang kerja lalu Pengaturan.
- Item yang tidak boleh diakses tidak muncul sama sekali, bukan ditampilkan lalu ditolak.

## Data

Sumber data adalah konstanta menu di `useNavigation` yang berisi label, path, ikon, deskripsi, kata kunci, dan penanda akses. Tidak ada tabel database atau endpoint baru.

## API

Tidak ada endpoint khusus palette. Navigasi memakai router Nuxt dan halaman tujuan tetap memakai guard aksesnya sendiri.

## State UI

**Loading.** Tidak ada loading karena daftar menu tersedia di klien.

**Empty.** Bila query tidak cocok, dialog menampilkan "Menu tidak ditemukan" dan saran kata kunci seperti dashboard, pengguna, peran, atau profil.

**Error.** Tidak ada error jaringan. Bila halaman tujuan gagal dimuat, error ditangani halaman tersebut.

**Sukses.** Dialog tertutup dan halaman tujuan terbuka. Item aktif di sidebar mengikuti path baru.

## Aksesibilitas

- Dialog memakai `DialogTitle` dan `DialogDescription` tersembunyi agar nama dialog tetap dibacakan.
- Input punya `aria-label="Cari menu"`.
- Daftar memakai `role="listbox"` per group dan `role="option"` per item dengan `aria-selected`.
- Item dapat difokuskan dan diaktifkan dengan keyboard.
- Tombol pemicu punya `aria-label` dan `title`. Petunjuk `Ctrl K` terlihat di tombol desktop.
- Escape menutup dialog. Fokus kembali ke tombol pemicu lewat perilaku dialog.

## File

| File                                                   | Peran                              |
| ------------------------------------------------------ | ---------------------------------- |
| `apps/web/app/components/organisms/CommandPalette.vue` | Dialog, pencarian, dan navigasi    |
| `apps/web/app/composables/useNavigation.ts`            | Sumber daftar menu dan filter role |
| `apps/web/app/components/organisms/AppTopbar.vue`      | Tombol pemicu dan pintasan         |
| `apps/web/app/components/organisms/AppSidebar.vue`     | Konsumen daftar menu yang sama     |

## Pengujian

- Otomatis: `npm run typecheck` memastikan tipe `NavItem` dan `NavGroup` dipakai konsisten.
- Manual: buka palette dengan tombol dan `Ctrl+K`, cari "profil", tekan Enter, lalu ulangi dengan "peran" sebagai pengguna non-superadmin dan pastikan menu Peran tidak muncul.

## Rollout

Tidak ada migrasi. Palette memakai komponen Dialog yang sudah ada dan tidak menambah dependency baru.

## Pertanyaan terbuka

- Belum ada pencarian aksi cepat seperti tema atau keluar di dalam palette.

## Referensi

- PRD: [../../PRD.md](../../PRD.md)
- Desain: [../../DESIGN.md](../../DESIGN.md)
- API: [../api.md](../api.md)
