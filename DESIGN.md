# DESIGN.md

Arah visual untuk Starter Kit Node. File ini adalah sumber identitas. `.agents/antislop.md` dipakai sebagai filter, bukan pengganti arah di sini.

Arah ini adalah default starter. Setelah brief desain proyek jelas, sesuaikan nama produk, palet, dan tipografi di file ini sebelum membangun layar baru.

Dial: **ENERGY 2 / RHYTHM 2 / MOTION 1**.

## Posisi desain

Ini admin console untuk tim yang memakai aplikasi setiap hari, bukan landing page. Prioritasnya kecepatan memindai, kejelasan status, dan rasa tenang saat data banyak.

Satu layar punya satu titik fokus. Di dashboard, fokusnya ringkasan angka. Di halaman pengguna, fokusnya tabel dan aksi tambah. Panel lain meredup mengikuti hierarki itu.

Identitas diambil dari tiga hal: kanvas abu kebiruan yang lembut, satu aksen indigo, dan tabel yang terasa padat tetapi lapang. Bukan gradient ungu-biru sebagai dekorasi, bukan glassmorphism di semua permukaan.

## Palet

| Token              | Nilai     | Peran                             |
| ------------------ | --------- | --------------------------------- |
| `background`       | `#f5f6fa` | Kanvas halaman                    |
| `foreground`       | `#0f172a` | Teks utama                        |
| `card`             | `#ffffff` | Permukaan panel, tabel, form      |
| `muted`            | `#f1f4f9` | Header tabel, area sekunder       |
| `muted-foreground` | `#64748b` | Teks pendukung, label             |
| `border`           | `#e5e9f2` | Garis pemisah                     |
| `input`            | `#dfe5ef` | Garis input                       |
| `primary`          | `#4f46e5` | Aksi utama, tautan, fokus merek   |
| `accent`           | `#eef2ff` | Latar item aktif, highlight halus |
| `destructive`      | `#e11d48` | Hapus dan error                   |
| `success`          | `#047857` | Status aktif                      |
| `warning`          | `#b45309` | Status diundang                   |

Aturan pemakaian:

- Indigo hanya untuk aksi utama, item navigasi aktif, dan tautan penting. Bukan untuk semua ikon dan border.
- Merah hanya untuk aksi destruktif dan error. Jangan dipakai sebagai aksen dekoratif.
- Hijau dan amber hanya muncul sebagai status, bukan warna panel.
- Latar body memakai dua radial gradient tipis di sudut. Tujuannya memberi kedalaman pada kanvas kosong, bukan menarik perhatian. Intensitasnya di bawah 10 persen.
- Teks sekunder wajib lolos kontras minimal 4.5:1 di atas `background` dan `card`. `muted-foreground` dipilih untuk itu.

## Tipografi

Manrope Variable. Dipilih karena angka dan huruf kecilnya tetap jelas di ukuran 12 sampai 14 piksel, ukuran yang paling sering dipakai di tabel dan label admin. Manrope juga tidak terasa seperti default Inter yang dipakai hampir semua dashboard.

| Peran         | Ukuran    | Berat          | Catatan                                             |
| ------------- | --------- | -------------- | --------------------------------------------------- |
| Judul halaman | 24 piksel | 800            | tracking rapat `-0.02em`                            |
| Judul panel   | 14 piksel | 700            | tanpa uppercase                                     |
| Body          | 14 piksel | 400 sampai 500 | line height 1.5                                     |
| Metadata      | 12 piksel | 400 sampai 600 | warna muted                                         |
| Label tabel   | 11 piksel | 700            | uppercase, tracking lebar, hanya untuk header kolom |

Aturan:

- Uppercase berjarak lebar hanya untuk header kolom tabel dan label kelompok navigasi. Bukan untuk judul section.
- Angka besar di kartu metrik memakai tabular numeral agar lebar tidak berubah saat data dimuat ulang.
- Tidak ada heading monospace. Monospace hanya untuk email, kredensial demo, dan nilai teknis.

## Bentuk dan ruang

- Radius: 6, 8, 10, 12, dan 16 piksel. Tombol dan input 8, kartu 12, modal 16, badge pil penuh.
- Spasi mengikuti kelipatan 4. Jarak antar panel 16, padding panel 20 sampai 24, gap dalam form 16.
- Shadow hanya dua: `soft` untuk permukaan yang berdiri di atas kanvas, `pop` untuk elemen yang menutupi halaman (flyout, modal, toast).
- Baris tabel tidak memakai shadow. Pemisahnya garis 1 piksel.
- Border selalu ada sebelum shadow. Shadow tidak menggantikan struktur.

## Komponen

### Tabel pengguna

Tabel adalah produk utamanya, jadi diperlakukan sebagai komponen premium:

- Header lengket dengan latar muted dan label kecil uppercase.
- Baris setinggi 56 sampai 60 piksel, hover halus, pemisah tipis.
- Identitas pengguna memakai avatar inisial berwarna turunan dari id, nama tebal, email muted.
- Status memakai badge dengan titik, bukan teks polos.
- Aksi baris berupa tombol ikon yang muncul jelas saat hover, tetap bisa dijangkau keyboard.
- Skeleton mengikuti bentuk baris asli, bukan blok abu-abu generik.
- Di layar sempit, tabel discroll horizontal dengan indikator scroll tipis. Tidak ada kartu bertumpuk yang memotong data.

### Flyout

Semua form tambah dan ubah memakai flyout dari kanan dengan lebar 32 sampai 40 persen di desktop dan penuh di mobile. Alasan: tabel tetap terlihat, konteks tidak hilang, dan form panjang tidak memecah halaman.

- Header menjelaskan aksi dan akibatnya.
- Footer lengket berisi batal dan simpan.
- Escape menutup flyout. Klik latar juga menutup, kecuali sedang submit.
- Fokus berpindah ke field pertama saat dibuka.

### Modal konfirmasi

Hanya untuk aksi destruktif. Tombol konfirmasi memakai warna `destructive`, menyebut objek yang dihapus, dan menjelaskan dampak sesi yang dicabut. Tidak ada dialog native.

### Navigasi

Sidebar gelap muda dengan latar card, bukan hitam. Item aktif memakai latar `accent` dan teks indigo. Sidebar bisa ditutup di mobile lewat overlay. Topbar memuat judul halaman, tanggal, identitas user, dan tombol keluar.

### Kartu metrik

Empat kartu pada dashboard. Ikon kecil di kanan atas dengan latar lembut sesuai tone. Angka besar, label pendukung, dan satu kalimat konteks. Tidak ada sparkline palsu.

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

- Semua kontrol punya focus ring 2 piksel indigo dengan offset 2 piksel.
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

- Indigo sebagai satu aksen: memberi tanda aksi tanpa membuat dashboard penuh warna.
- Kartu putih di kanvas abu: memisahkan data dari latar tanpa bayangan berlebihan.
- Tabel padat: admin memindai banyak baris, bukan membaca satu kartu besar.
- Flyout, bukan halaman terpisah: konteks tabel tetap terlihat saat mengubah data.
- Manrope: angka dan huruf kecil tajam di ukuran kecil, dan tidak memakai typeface default dashboard.
- Gradient latar tipis: memberi kedalaman pada area kosong tanpa menjadi fokus.
