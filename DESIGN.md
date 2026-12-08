# DESIGN.md

Arah visual untuk Starter Kit Node. File ini adalah sumber identitas. `.agents/antislop.md` dipakai sebagai filter, bukan pengganti arah di sini.

Arah ini mengikuti **shadcn/ui new-york**: kanvas putih, permukaan kartu dengan garis tipis, teks hampir hitam, dan aksen utama hampir hitam pekat. Tidak ada gradien dekoratif, glassmorphism, atau warna aksen yang dipakai hanya agar terlihat ramai. Referensi komponen diambil dari registry shadcn-vue, lalu isinya disesuaikan dengan data yang benar-benar dimiliki starter: pengguna, peran, audit, dan antrean job.

Tampilan default adalah mode terang. Mode gelap tersedia lewat tombol di topbar dan memakai token pasangan dari shadcn, bukan inversi warna otomatis. Tidak ada mode "system": pilihan pengguna disimpan di cookie `tg_theme` dengan nilai `light` atau `dark`.

Dial: **ENERGY 2 / RHYTHM 3 / MOTION 1**.

## Posisi desain

Ini console untuk tim yang memakai aplikasi setiap hari. Prioritasnya kecepatan memindai status. Satu layar punya satu titik fokus: grafik aktivitas di dashboard, tabel pengguna di halaman users, form login di halaman masuk.

Prinsipnya sederhana:

- Netral dulu, warna belakangan. Putih, abu terang, dan hampir hitam membentuk 95% antarmuka.
- Warna hanya menandai status dan aksi destruktif. Badge dan toast memakai tone terkontrol, bukan warna bebas.
- Garis tipis memisahkan permukaan. Shadow dipakai hemat untuk elemen yang benar-benar mengambang.
- Komponen memakai primitif `atoms/ui` hasil shadcn-vue. Varian dan ukuran mengikuti primitif itu, bukan utility acak per halaman.

## Palet

Nilai token disimpan sebagai OKLCH di `apps/web/app/assets/css/main.css`. Tabel ini menyebut nilai pendekatannya untuk memudahkan pembacaan.

| Token                | Nilai pendekatan | Peran                                |
| -------------------- | ---------------- | ------------------------------------ |
| `background`         | putih            | Kanvas halaman                       |
| `foreground`         | hampir hitam     | Teks utama                           |
| `card`               | putih            | Permukaan kartu, tabel, flyout       |
| `popover`            | putih            | Dropdown, tooltip, toast             |
| `muted`              | abu sangat tipis | Header tabel, area sekunder          |
| `muted-foreground`   | abu 0.556        | Teks pendukung, label, metadata      |
| `border`             | abu 0.922        | Garis pemisah dan border kontrol     |
| `input`              | abu 0.922        | Border input dan select              |
| `primary`            | hampir hitam     | Tombol utama dan item navigasi aktif |
| `primary-foreground` | putih            | Teks di atas tombol utama            |
| `secondary`          | abu 0.97         | Tombol sekunder dan chip netral      |
| `accent`             | abu 0.97         | Hover item menu dan baris interaktif |
| `destructive`        | merah            | Hapus, error, status ditangguhkan    |
| `ring`               | abu 0.708        | Focus ring                           |
| `sidebar`            | abu 0.985        | Latar sidebar                        |
| `chart-1..5`         | lima tone        | Grafik aktivitas                     |

Mode gelap memakai blok `.dark` di file yang sama: `background` oklch 0.145, `card` 0.205, `foreground` 0.985, dan border putih transparan 10 persen. Nilai light tetap menjadi default di `:root` supaya halaman auth tidak ikut berubah saat tema gelap dipilih.

Aturan pemakaian:

- Tombol utama memakai `primary` hampir hitam, bukan warna merek. Ini default shadcn dan menjaga fokus pada data.
- `destructive` hanya untuk aksi destruktif, error, dan status ditangguhkan. Jangan dipakai sebagai aksen dekoratif.
- Status sehat memakai pasangan `emerald` lembut, status menunggu `amber`, status netral `muted`. Semuanya lewat `AppBadge` atau `StatusBadge`, bukan class tersebar.
- Permukaan memakai `bg-card` atau `bg-popover`. Jangan mencampur keduanya dalam satu lapisan tanpa alasan hierarki.
- Teks sekunder wajib lolos kontras minimal 4.5:1 di atas `background` dan `card`. `muted-foreground` dipilih untuk itu.

## Tipografi

Manrope Variable. Dipilih karena angka dan huruf kecilnya tetap jelas di ukuran 11 sampai 14 piksel, ukuran yang paling sering dipakai di tabel dan label console. Manrope juga tidak terasa seperti default Inter yang dipakai hampir semua dashboard.

| Peran         | Ukuran    | Berat          | Catatan                            |
| ------------- | --------- | -------------- | ---------------------------------- |
| Judul halaman | 16 piksel | 600            | tampil di topbar, tracking rapat   |
| Judul panel   | 16 piksel | 600            | `CardTitle`, tanpa uppercase       |
| Angka fokus   | 30 piksel | 600            | tabular numeral, dipakai di metrik |
| Body          | 14 piksel | 400 sampai 500 | line height 1.5                    |
| Metadata      | 12 piksel | 400 sampai 500 | warna muted                        |
| Label tabel   | 14 piksel | 500            | normal case, warna muted           |

Aturan:

- Uppercase berjarak lebar hanya untuk eyebrow kecil di halaman login. Bukan untuk judul section atau header tabel.
- Angka besar memakai tabular numeral agar lebar tidak berubah saat data dimuat ulang.
- Tidak ada heading monospace. Monospace hanya untuk email, kredensial demo, dan nilai teknis.

## Bentuk dan ruang

- Radius dasar `--radius: 0.625rem` atau 10 piksel. `rounded-md`, `rounded-lg`, dan `rounded-xl` diturunkan dari token itu lewat `@theme inline`.
- Spasi mengikuti kelipatan 4. Jarak antar panel 16, padding panel 20, gap dalam form 16.
- Shadow hanya dari primitif shadcn: `shadow` untuk kartu, `shadow-lg` untuk flyout, dialog, dan toast.
- Baris tabel tidak memakai shadow. Pemisahnya garis 1 piksel.
- Border selalu ada sebelum shadow. Shadow tidak menggantikan struktur.

## Tata letak

- Desktop memakai rail ikon selebar 76 piksel sebagai mode ringkas. Rail bisa diperluas menjadi 264 piksel lewat tombol di topbar. Mode terakhir disimpan di cookie `tg_sidebar_expanded`.
- Sidebar memakai `bg-sidebar` dengan border kanan. Saat ringkas, item navigasi memakai ikon dan tooltip lewat `aria-label` serta `title`.
- Topbar setinggi 64 piksel, sticky, dengan latar `bg-background/95` dan blur tipis. Isinya tombol menu, tombol lipat sidebar, judul halaman, pemicu command palette, tanggal, tombol mode gelap, dan menu identitas user. Tautan dokumentasi tidak lagi ditampilkan di topbar.
- Konten dibatasi 1440 piksel dengan padding 16 sampai 32 piksel sesuai breakpoint. Latar halaman memakai `bg-muted/30` agar kartu putih terbaca.
- Dashboard memakai grid dua kolom: panel aktivitas lebih lebar, panel status pengguna lebih sempit. Di bawahnya strip antrean dan tabel pengguna terbaru.
- Di mobile sidebar berubah menjadi sheet selebar 280 piksel dengan overlay. Topbar menampilkan tombol menu.
- Tabel lebar (minimal 840 sampai 920 piksel) discroll horizontal di layar sempit.

## Komponen

### Panel aktivitas

Panel fokus dashboard. Menampilkan total login, pembuatan, perubahan, dan penghapusan pengguna selama tujuh hari. Grafik garis memakai data audit nyata, bukan seri karangan. Tooltip hanya muncul pada titik tertinggi dan angkanya bisa dibaca. Area di bawah garis memakai gradasi `chart-2` yang sangat tipis.

- Legenda memakai titik warna kecil, label, dan angka besar.
- Grid horizontal tipis memakai `border`.
- Empty state menjelaskan bahwa aktivitas akan muncul setelah terjadi.

### Panel status pengguna

Empat baris status: aktif, diundang, ditangguhkan, dan superadmin. Setiap baris memakai kartu kecil berborder, titik status, label, persentase dari total, dan angka besar. Footer menyebut total akun dan tautan kelola.

### Strip antrean

Satu baris ringkas berisi status worker, jumlah menunggu, berjalan, selesai, dan gagal. Job tertua yang menunggu disebut dengan waktu relatif. Strip ini memakai data queue yang sama dengan API, bukan angka statis.

### Tabel pengguna

Tabel adalah produk utamanya:

- Header memakai `bg-muted/50` dan label normal case berwarna muted.
- Baris setinggi sekitar 60 piksel, hover `bg-muted/50`, pemisah tipis.
- Identitas pengguna memakai avatar inisial berwarna turunan dari data, nama tebal, email muted.
- Role dan status memakai badge dengan teks, bukan warna saja.
- Aksi baris berupa tombol ikon `ghost` yang tetap bisa dijangkau keyboard.
- Skeleton mengikuti bentuk baris asli, bukan blok abu-abu generik.
- Empty state membedakan "tidak ada hasil filter" dari "belum ada data".

### Flyout

Semua form tambah dan ubah memakai `Sheet` dari kanan. Lebarnya `sm:max-w-md` untuk form pendek dan `sm:max-w-xl` untuk form pengguna, serta penuh di mobile. Alasan: tabel tetap terlihat, konteks tidak hilang, dan form panjang tidak memecah halaman.

- Header menjelaskan aksi dan akibatnya.
- Footer lengket berisi batal dan simpan.
- Escape menutup flyout. Klik latar juga menutup, kecuali sedang submit.
- Fokus berpindah ke field pertama saat dibuka.

### Modal konfirmasi

`Dialog` hanya untuk aksi destruktif. Tombol konfirmasi memakai varian `destructive`, menyebut objek yang dihapus, dan menjelaskan dampak sesi yang dicabut. Tidak ada dialog native.

### Navigasi

Sidebar terang dengan latar `sidebar`, bukan hitam pekat. Ada dua mode di desktop: ringkas 76 piksel dan lebar 264 piksel. Tombol di topbar mengganti mode dengan ikon panel dan label aksesibel. Saat ringkas, item memakai ikon saja dengan `aria-label`. Saat lebar, label, judul kelompok, nama user, dan tombol keluar tampil penuh. Di mobile sidebar menjadi sheet dengan label teks.

### Command palette

Tombol cari di topbar membuka dialog command palette, bukan kolom pencarian data. Isinya daftar menu aplikasi yang dikelompokkan menjadi "Ruang kerja" dan "Pengaturan", dengan ikon, deskripsi singkat, dan kata kunci pencarian. Pintasan `Ctrl+K` atau `Cmd+K` membuka dan menutup palette. Panah atas dan bawah memindahkan pilihan, Enter membuka menu, Escape menutup. Menu yang butuh akses superadmin tidak muncul untuk peran lain. Empty state menyebut contoh kata kunci yang bisa dicoba.

### Tema

Tombol bulan atau matahari di topbar berganti antara mode terang dan gelap. Ikon dan `aria-label` mengikuti mode tujuan, dan `aria-pressed` menandai keadaan gelap. Pilihan disimpan di cookie `tg_theme` selama satu tahun. Halaman login selalu memakai token terang agar cocok dengan referensi dua panel, meskipun cookie tema berisi `dark`.

### Halaman peran

Tabel peran menampilkan nama, ID mesin, deskripsi, jumlah pengguna, tipe bawaan atau kustom, dan tanggal dibuat. Kotak cari menyaring nama, deskripsi, dan ID peran, dengan pemilih jumlah baris 10, 25, 50, atau 100 dan pagination yang sama dengan tabel pengguna. Setiap judul kolom bisa diklik untuk mengurutkan naik atau turun, dengan ikon panah dan `aria-sort` yang menunjukkan arah aktif. Urutan awal memakai tanggal dibuat menurun. Peran bawaan `superadmin` dan `user` tidak bisa dihapus. Form tambah dan ubah memakai flyout yang sama dengan form pengguna. Dialog konfirmasi menjelaskan bahwa peran yang masih dipakai pengguna tidak bisa dihapus.

### Halaman profil

Halaman pengaturan memakai judul "Pengaturan" dengan garis pemisah, lalu dua kolom: daftar tab vertikal di kiri (Profil dan Password) serta panel isi di kanan. Tab aktif memakai latar `muted` tipis. Tab Profil berisi nama dan email dengan tombol Simpan, lalu bagian hapus akun bergaya destruktif. Tab Password berisi password saat ini, password baru, dan konfirmasi. Setiap field punya label dan pesan error sendiri. Dialog hapus akun meminta password saat ini dan menjelaskan bahwa akun, sesi, dan akses dihapus permanen. Perubahan email divalidasi unik di server. Setelah password berhasil diganti, sesi lain pada akun yang sama dicabut.

### Login

Halaman masuk memakai komposisi dua kolom di desktop: panel kiri gelap berisi identitas produk, satu pernyataan posisi, dan garis gelombang biru tipis sebagai latar. Panel kanan berisi form di atas kanvas abu sangat terang. Di mobile hanya form yang tampil. Tidak ada daftar teknologi di footer. Kredensial demo hanya muncul jika env mengizinkan. Halaman auth tidak mengikuti mode gelap konsol, sehingga tetap sama dengan referensi.

Form memakai `FormField`, `AppInput`, `PasswordField`, dan `AppButton`. Tombol masuk memakai aksen biru untuk menandai satu aksi utama di halaman auth, sementara sisa konsol tetap netral. Pesan error tampil per field.

### Toast

Muncul dari bawah di mobile dan kanan bawah di desktop, memakai `bg-popover`, border, dan `shadow-lg`. Setiap toast punya ikon status, judul, deskripsi singkat, dan tombol tutup berlabel.

## State

Setiap layar data wajib punya:

- Loading: skeleton yang menyerupai konten akhir.
- Empty: penjelasan kenapa kosong dan aksi yang relevan.
- Error: pesan yang bisa ditindaklanjuti plus tombol coba lagi.
- Partial: saat filter tidak menemukan hasil, bedakan dari data yang memang belum ada.

Tombol submit menampilkan spinner dan tidak bisa diklik ganda. Tombol hapus menampilkan state loading sampai request selesai.

## Motion

Motion level 1: hanya transisi hover, fokus, buka-tutup panel, dan toast. Durasi 150 sampai 200 milidetik. Animasi shadcn (`animate-in`, `fade-in`, `zoom-in`, `slide-in`) dipakai hanya untuk dialog, sheet, dan dropdown. Hormati `prefers-reduced-motion`.

## Aksesibilitas

- Semua kontrol punya focus ring dari `ring` dengan offset.
- Tombol ikon punya `aria-label` dan `title`.
- Dialog menutup dengan Escape dan mengembalikan fokus.
- Target sentuh minimal 44 piksel di mobile.
- Status tidak disampaikan lewat warna saja. Badge selalu punya teks.
- Kontras teks diuji terhadap latar tempat teks itu berada.

## Suara copy

- Bahasa Indonesia, kalimat pendek, kata kerja jelas.
- Sebut akibat aksi, bukan pujian. Contoh: "Sesi pengguna dicabut" lebih baik daripada "Berhasil!".
- Hindari em dash, buzzword, dan tanda seru berlebihan.
- Kredensial demo hanya muncul jika env mengizinkan.

## Keputusan dan alasan

- shadcn new-york sebagai dasar: primitif sudah menangani aksesibilitas, state, dan fokus. Tim tidak perlu menulis ulang dialog dan sheet.
- Netral hampir hitam sebagai aksen utama: data lebih menonjol daripada warna merek, dan kontras teks mudah dijaga.
- Kartu putih di kanvas abu tipis: memisahkan panel dari latar tanpa bayangan berlebihan.
- Rail ikon sempit memberi ruang lebih besar untuk data. Mode lebar dipakai saat pengguna butuh label langsung tanpa hover. Preferensi disimpan agar tidak berubah setiap muat halaman.
- Grafik dari audit nyata: dashboard tidak menampilkan seri karangan hanya agar terlihat ramai.
- Tabel padat: admin memindai banyak baris, bukan membaca satu kartu besar.
- Flyout, bukan halaman terpisah: konteks tabel tetap terlihat saat mengubah data.
- Manrope: angka dan huruf kecil tajam di ukuran kecil, dan tidak memakai typeface default dashboard.
- Command palette untuk menu, bukan pencarian data: pengguna berpindah halaman lebih cepat tanpa menambah endpoint pencarian baru.
- Tema disimpan per pengguna lewat cookie: tidak ada flash mode salah setelah muat ulang, dan tidak bergantung pada preferensi sistem yang tidak diminta.
- Peran disimpan di tabel sendiri dengan ID stabil: nama tampilan bisa diubah tanpa memutus data pengguna, dan peran kustom bisa ditambah tanpa migrasi.
