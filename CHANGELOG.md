# Changelog

Semua perubahan penting dicatat di file ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versi mengikuti [Semantic Versioning](https://semver.org/).

<!--
Template changelog. Setiap perubahan yang terlihat pengguna atau mengubah perilaku wajib punya entri.
Saat merilis versi, pindahkan entri ke heading versi dengan tanggal.
Riwayat starter ada di docs/starter/changelog.md.
-->

## [Unreleased]

### Added

- Grafik aktivitas tujuh hari di dashboard dari agregasi audit nyata.
- Seri `activitySeries` pada respons `GET /api/dashboard` dan kontrak OpenAPI.
- Mode sidebar lebar 264 piksel di samping mode ringkas 76 piksel, dengan tombol di topbar dan preferensi tersimpan di cookie.
- Halaman profil di `/settings/profile` untuk mengubah nama, email, dan password akun sendiri.
- Tab Profil dan Password di halaman pengaturan, dengan bagian hapus akun di tab Profil.
- Endpoint `DELETE /api/auth/account` untuk menghapus akun sendiri setelah konfirmasi password, dengan penolakan untuk superadmin aktif terakhir.
- Pencarian dan pagination pada tabel peran, memakai query `q`, `page`, dan `limit` di `GET /api/roles`.
- Pemilih jumlah baris 10, 25, 50, atau 100 di samping kotak cari pada tabel pengguna dan peran.
- Judul kolom tabel pengguna dan peran bisa diklik untuk mengurutkan naik atau turun, dengan urutan awal `created_at` menurun dan indikator arah pada kolom aktif.
- Endpoint `PATCH /api/auth/profile` dan `POST /api/auth/change-password`, dengan pencabutan sesi lain setelah password diganti.
- Pengelolaan peran di `/settings/roles` beserta tabel `roles`, repository, dan endpoint `GET/POST/PATCH/DELETE /api/roles`.
- Peran bawaan `superadmin` dan `user`, dengan migrasi yang memindahkan peran `admin` dan `member` lama.
- Command palette untuk mencari dan membuka menu aplikasi, dengan pintasan `Ctrl+K` atau `Cmd+K`.
- Tombol mode gelap dan terang di topbar dengan preferensi cookie `tg_theme`, default terang tanpa mode system.
- Token warna mode gelap shadcn di `main.css` dan penyesuaian tone badge, metrik, aktivitas, serta toast.

### Changed

- Arah visual dashboard, login, dan halaman pengguna diganti penuh ke tampilan shadcn/ui terang: kanvas putih, kartu berborder tipis, dan aksen utama hampir hitam.
- Komponen shadcn-vue new-york ditambahkan di `apps/web/app/components/atoms/ui/` untuk button, card, badge, input, label, avatar, skeleton, separator, table, textarea, dialog, sheet, dropdown-menu, select, dan tabs.
- Seluruh atom, molekul, organism, layout, dan halaman ditulis ulang di atas primitif shadcn tanpa mengubah kontrak data atau perilaku.
- Flyout memakai `Sheet`, konfirmasi hapus memakai `Dialog`, dropdown identitas memakai `DropdownMenu`, filter status memakai `Tabs`, dan form peran/status memakai `Select`.
- Sidebar berubah menjadi rail ikon 76 piksel dengan sheet di mobile, dan daftar menu dipakai bersama oleh sidebar serta command palette.
- Logo memakai SVG baru pada layout dan favicon, menggantikan huruf M.
- Topbar memuat judul halaman, pemicu command palette, tanggal, tombol tema, dan menu identitas. Pencarian data dan tautan dokumentasi dihapus dari topbar.
- Tombol tambah pengguna dan akses pengaturan memakai peran `superadmin`, bukan `admin`.
- Pilihan peran pada form pengguna dimuat dari `GET /api/roles` sehingga peran kustom langsung tersedia.
- Halaman profil memakai navigasi tab vertikal di kiri dan panel isi di kanan, mengikuti pola halaman pengaturan shadcn.
- Tabel peran memakai kotak pencarian, status kosong khusus pencarian, dan kontrol pagination yang sama dengan tabel pengguna.
- Halaman login memakai komposisi dua panel tanpa daftar teknologi di footer dan tetap terang meskipun tema gelap dipilih.
- Status ditangguhkan memakai badge destruktif agar tidak terlihat seperti status netral.
- Label antarmuka diseragamkan ke bahasa Indonesia, termasuk peran, anggota, nama menu, dan judul panel.
- Halaman `/docs` memakai tema gelap `deepSpace` dengan aksen mint agar selaras dengan console admin.

### Fixed

- Proxy `/api` di Nuxt dev mengarah ke prefix API yang benar, sehingga login dan fetch dari browser tidak lagi mendapat 404.
- Nuxt memuat variabel publik dari `.env` di root monorepo, sehingga `NUXT_PUBLIC_*` dan kredensial demo mengikuti konfigurasi.
- Border input form pengguna dan login berubah merah saat validasi gagal.
