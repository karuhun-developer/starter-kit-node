# DESIGN.md

Arah visual untuk Starter Kit Node. File ini adalah sumber identitas. `.agents/antislop.md` dipakai sebagai filter, bukan pengganti arah di sini.

Arah ini mengikuti console operasi bertema gelap: kanvas hampir hitam, panel grafit, garis tipis, dan satu aksen mint. Referensinya adalah dashboard aerospace supply chain, lalu diterjemahkan ke data yang benar-benar dimiliki starter: pengguna, audit, dan antrean job.

Dial: **ENERGY 3 / RHYTHM 3 / MOTION 1**.

## Posisi desain

Ini console untuk tim yang memakai aplikasi setiap hari. Prioritasnya kecepatan memindai status, bukan kesan ramai. Satu layar punya satu titik fokus: grafik aktivitas di dashboard, tabel pengguna di halaman users, form login di halaman masuk.

Identitas diambil dari tiga hal: kanvas gelap yang tenang, panel grafit yang lebih terang satu langkah, dan aksen mint yang hanya menandai aksi serta status sehat. Tidak ada gradient ungu-biru dekoratif, tidak ada glassmorphism di semua permukaan.

Tema gelap di sini adalah keputusan arah visual yang eksplisit, bukan default buta. Setiap permukaan tetap punya hierarki: kanvas, panel, elevated, dan rail dibedakan lewat nilai warna, bukan bayangan tebal.

## Palet

| Token                | Nilai     | Peran                                |
| -------------------- | --------- | ------------------------------------ |
| `background`         | `#070807` | Kanvas halaman                       |
| `shell`              | `#090b0a` | Latar topbar dan area form           |
| `rail`               | `#0a0d0b` | Rail navigasi dan header tabel       |
| `card`               | `#111412` | Permukaan panel, tabel, kartu        |
| `elevated`           | `#161b18` | Flyout, dialog, toast, tooltip       |
| `muted`              | `#1a201c` | Area sekunder dan chip netral        |
| `muted-foreground`   | `#9aa69f` | Teks pendukung, label, metadata      |
| `border`             | `#252c28` | Garis pemisah utama                  |
| `border-strong`      | `#35403a` | Border tombol outline dan kontrol    |
| `input`              | `#3b463f` | Garis input                          |
| `primary`            | `#38e0a5` | Aksi utama, tautan, status sehat     |
| `primary-foreground` | `#04130c` | Teks di atas tombol mint             |
| `accent`             | `#12281f` | Latar item aktif dan highlight halus |
| `destructive`        | `#fb6175` | Hapus, error, status ditangguhkan    |
| `warning`            | `#f4c152` | Status diundang dan perhatian        |
| `info`               | `#6ba8ff` | Status netral dan aktivitas login    |

Aturan pemakaian:

- Mint hanya untuk aksi utama, item navigasi aktif, tautan penting, dan status sehat. Bukan untuk semua ikon dan border.
- Merah hanya untuk aksi destruktif, error, dan status ditangguhkan. Jangan dipakai sebagai aksen dekoratif.
- Amber dan biru muncul sebagai status, bukan warna panel besar.
- Permukaan memakai `card` atau `elevated`. Jangan mencampur keduanya dalam satu lapisan tanpa alasan hierarki.
- Latar body memakai satu radial gradient mint sangat tipis di atas. Fungsinya memberi kedalaman pada kanvas kosong, bukan menarik perhatian.
- Teks sekunder wajib lolos kontras minimal 4.5:1 di atas `background` dan `card`. `muted-foreground` dipilih untuk itu.

## Tipografi

Manrope Variable. Dipilih karena angka dan huruf kecilnya tetap jelas di ukuran 11 sampai 14 piksel, ukuran yang paling sering dipakai di tabel dan label console. Manrope juga tidak terasa seperti default Inter yang dipakai hampir semua dashboard.

| Peran         | Ukuran    | Berat          | Catatan                                             |
| ------------- | --------- | -------------- | --------------------------------------------------- |
| Judul halaman | 18 piksel | 700            | tampil di topbar, tracking rapat                    |
| Judul panel   | 15 piksel | 700            | tanpa uppercase                                     |
| Angka fokus   | 24 piksel | 700            | tabular numeral, dipakai di metrik dan status       |
| Body          | 14 piksel | 400 sampai 500 | line height 1.5                                     |
| Metadata      | 11 piksel | 400 sampai 600 | warna muted                                         |
| Label tabel   | 10 piksel | 700            | uppercase, tracking lebar, hanya untuk header kolom |

Aturan:

- Uppercase berjarak lebar hanya untuk header kolom tabel dan label kelompok navigasi. Bukan untuk judul section.
- Angka besar memakai tabular numeral agar lebar tidak berubah saat data dimuat ulang.
- Tidak ada heading monospace. Monospace hanya untuk email, kredensial demo, dan nilai teknis.

## Bentuk dan ruang

- Radius: 6, 8, 10, 12, 16, dan 20 piksel. Tombol dan input 8, kartu metrik 12, panel utama 16, modal 16, badge pil penuh.
- Spasi mengikuti kelipatan 4. Jarak antar panel 16, padding panel 20, gap dalam form 16.
- Shadow hanya dua: `soft` untuk permukaan yang berdiri di atas kanvas, `pop` untuk elemen yang menutupi halaman (flyout, modal, toast).
- Baris tabel tidak memakai shadow. Pemisahnya garis 1 piksel.
- Border selalu ada sebelum shadow. Shadow tidak menggantikan struktur.

## Tata letak

- Desktop memakai rail ikon selebar 76 piksel sebagai mode ringkas. Rail bisa diperluas menjadi 264 piksel lewat tombol di topbar. Mode terakhir disimpan di cookie `tg_sidebar_expanded`.
- Topbar setinggi 72 piksel memuat judul halaman, pencarian, tanggal, tautan dokumentasi API, dan identitas user.
- Konten dibatasi 1440 piksel dengan padding 16 sampai 32 piksel sesuai breakpoint.
- Dashboard memakai grid dua kolom: panel aktivitas lebih lebar, panel status pengguna lebih sempit. Di bawahnya strip antrean dan tabel pengguna terbaru.
- Di mobile rail berubah menjadi sheet selebar 280 piksel dengan overlay. Topbar menampilkan tombol menu.

## Komponen

### Panel aktivitas

Panel fokus dashboard. Menampilkan total login, pembuatan, perubahan, dan penghapusan pengguna selama tujuh hari. Grafik garis memakai data audit nyata, bukan seri karangan. Tooltip hanya muncul pada titik tertinggi dan angkanya bisa dibaca.

- Legenda memakai titik warna kecil, label, dan angka besar.
- Grid horizontal tipis dan putus-putus.
- Empty state menjelaskan bahwa aktivitas akan muncul setelah terjadi.

### Panel status pengguna

Empat baris status: aktif, diundang, ditangguhkan, dan admin. Setiap baris memakai latar tipis sesuai tone, titik status, label, persentase dari total, dan angka besar. Footer menyebut total akun dan tautan kelola.

### Strip antrean

Satu baris ringkas berisi status worker, jumlah menunggu, berjalan, selesai, dan gagal. Job tertua yang menunggu disebut dengan waktu relatif. Strip ini memakai data queue yang sama dengan API, bukan angka statis.

### Tabel pengguna

Tabel adalah produk utamanya:

- Header memakai latar rail dan label kecil uppercase.
- Baris setinggi 56 sampai 60 piksel, hover halus, pemisah tipis.
- Identitas pengguna memakai avatar inisial berwarna turunan dari data, nama tebal, email muted.
- Role dan status memakai badge dengan teks, bukan warna saja.
- Aksi baris berupa tombol ikon yang tetap bisa dijangkau keyboard.
- Skeleton mengikuti bentuk baris asli, bukan blok abu-abu generik.
- Di layar sempit, tabel discroll horizontal dengan indikator scroll tipis.

### Flyout

Semua form tambah dan ubah memakai flyout dari kanan dengan lebar 32 sampai 40 persen di desktop dan penuh di mobile. Alasan: tabel tetap terlihat, konteks tidak hilang, dan form panjang tidak memecah halaman.

- Header menjelaskan aksi dan akibatnya.
- Footer lengket berisi batal dan simpan.
- Escape menutup flyout. Klik latar juga menutup, kecuali sedang submit.
- Fokus berpindah ke field pertama saat dibuka.

### Modal konfirmasi

Hanya untuk aksi destruktif. Tombol konfirmasi memakai warna `destructive`, menyebut objek yang dihapus, dan menjelaskan dampak sesi yang dicabut. Tidak ada dialog native.

### Navigasi

Rail gelap dengan latar `rail`, bukan hitam pekat. Ada dua mode di desktop: ringkas 76 piksel dan lebar 264 piksel. Tombol di topbar mengganti mode dengan ikon panel dan label aksesibel. Saat ringkas, item aktif memakai latar `accent`, teks mint, penanda titik, dan tooltip saat hover atau fokus. Saat lebar, label, judul kelompok, nama user, dan tombol keluar tampil penuh. Di mobile rail menjadi sheet dengan label teks.

### Login

Halaman masuk memakai komposisi dua kolom di desktop: panel kiri berisi identitas produk dan tiga kemampuan nyata, panel kanan berisi form. Di mobile hanya form yang tampil. Tidak ada daftar teknologi di footer. Kredensial demo hanya muncul jika env mengizinkan.

### Toast

Muncul dari bawah di mobile dan kanan bawah di desktop. Maksimal tiga pesan terlihat. Setiap toast punya ikon status, judul, deskripsi singkat, dan tombol tutup.

## State

Setiap layar data wajib punya:

- Loading: skeleton yang menyerupai konten akhir.
- Empty: penjelasan kenapa kosong dan aksi yang relevan.
- Error: pesan yang bisa ditindaklanjuti plus tombol coba lagi.
- Partial: saat filter tidak menemukan hasil, bedakan dari data yang memang belum ada.

Tombol submit menampilkan spinner dan tidak bisa diklik ganda. Tombol hapus menampilkan state loading sampai request selesai.

## Motion

Motion level 1: hanya transisi hover, fokus, buka-tutup panel, dan toast. Durasi 150 sampai 200 milidetik. Tidak ada animasi masuk untuk setiap section. Hormati `prefers-reduced-motion`.

## Aksesibilitas

- Semua kontrol punya focus ring 2 piksel mint dengan offset 2 piksel.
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

- Mint sebagai satu aksen: memberi tanda aksi dan status sehat tanpa membuat console penuh warna.
- Panel grafit di kanvas hampir hitam: memisahkan data dari latar tanpa bayangan berlebihan.
- Rail ikon sempit memberi ruang lebih besar untuk data. Mode lebar dipakai saat pengguna butuh label langsung tanpa hover. Preferensi disimpan agar tidak berubah setiap muat halaman.
- Grafik dari audit nyata: dashboard tidak menampilkan seri karangan hanya agar terlihat ramai.
- Tabel padat: admin memindai banyak baris, bukan membaca satu kartu besar.
- Flyout, bukan halaman terpisah: konteks tabel tetap terlihat saat mengubah data.
- Manrope: angka dan huruf kecil tajam di ukuran kecil, dan tidak memakai typeface default dashboard.
