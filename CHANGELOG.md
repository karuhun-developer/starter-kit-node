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

### Changed

- Arah visual dashboard, login, dan halaman pengguna diganti penuh ke tampilan shadcn/ui terang: kanvas putih, kartu berborder tipis, dan aksen utama hampir hitam.
- Komponen shadcn-vue new-york ditambahkan di `apps/web/app/components/atoms/ui/` untuk button, card, badge, input, label, avatar, skeleton, separator, table, textarea, dialog, sheet, dropdown-menu, select, dan tabs.
- Seluruh atom, molekul, organism, layout, dan halaman ditulis ulang di atas primitif shadcn tanpa mengubah kontrak data atau perilaku.
- Flyout memakai `Sheet`, konfirmasi hapus memakai `Dialog`, dropdown identitas memakai `DropdownMenu`, filter status memakai `Tabs`, dan form peran/status memakai `Select`.
- Sidebar berubah menjadi rail ikon 76 piksel dengan sheet di mobile.
- Logo memakai SVG baru pada layout dan favicon, menggantikan huruf M.
- Topbar memuat pencarian pengguna, tanggal, dan tautan dokumentasi API.
- Halaman login memakai komposisi dua panel tanpa daftar teknologi di footer.
- Status ditangguhkan memakai badge destruktif agar tidak terlihat seperti status netral.
- Label antarmuka diseragamkan ke bahasa Indonesia, termasuk peran, anggota, nama menu, dan judul panel.
- Halaman `/docs` memakai tema gelap `deepSpace` dengan aksen mint agar selaras dengan console admin.

### Fixed

- Proxy `/api` di Nuxt dev mengarah ke prefix API yang benar, sehingga login dan fetch dari browser tidak lagi mendapat 404.
- Nuxt memuat variabel publik dari `.env` di root monorepo, sehingga `NUXT_PUBLIC_*` dan kredensial demo mengikuti konfigurasi.
- Border input form pengguna dan login berubah merah saat validasi gagal.
