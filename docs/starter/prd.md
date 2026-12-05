# PRD: Template GW

## Ringkasan

Template GW adalah starter kit untuk aplikasi internal berbasis web. Fokusnya satu: menyediakan fondasi yang sudah berjalan untuk login, dashboard admin, manajemen pengguna, antrean job, dan deployment, supaya tim bisa langsung mengerjakan fitur produk tanpa menyusun ulang lapisan dasar.

Template ini dipakai sebagai titik awal proyek baru, bukan produk jadi. Semua bagian yang ada harus bisa dibaca, diubah, dan diperluas tanpa bergantung pada layanan pihak ketiga.

## Masalah

Proyek admin baru biasanya mengulang pekerjaan yang sama: struktur monorepo, koneksi database, migrasi, sesi login, tabel pengguna, dokumentasi API, worker, dan pipeline deploy. Pekerjaan itu memakan waktu tetapi tidak membedakan produk. Saat dikerjakan asal-asalan, hasilnya justru menjadi utang teknis: form tanpa validasi, hapus data tanpa konfirmasi, error tidak terlihat, dan deploy yang tidak bisa diulang.

Template ini menyelesaikan bagian berulang tersebut dengan pola yang konsisten dan sudah diuji.

## Sasaran

1. Proyek baru bisa berjalan lokal dalam satu kali `npm install` dan `npm run db:fresh`.
2. Login, sesi, dan pembatasan role bekerja tanpa konfigurasi tambahan.
3. CRUD pengguna menjadi contoh lengkap untuk fitur berikutnya: validasi, audit, antrean, dan UI state.
4. Database bisa berpindah dari SQLite ke MySQL tanpa mengubah kode aplikasi.
5. API memiliki kontrak OpenAPI yang bisa dibaca lewat Scalar.
6. Deploy bisa diulang lewat PM2 atau Docker Compose.
7. Aturan desain dan aturan agent tertulis, sehingga kontribusi berikutnya tetap konsisten.

## Bukan sasaran

- Multi-tenant, organisasi, atau isolasi data per pelanggan.
- Pembayaran, langganan, atau billing.
- Fitur kolaborasi realtime.
- Aplikasi mobile native.
- Integrasi email transaksional nyata. Job `user.welcome` hanya mencatat log.
- SSO, OAuth, atau MFA. Struktur sesi disiapkan agar bisa ditambah nanti.

## Pengguna

**Admin.** Mengelola akun, role, status akses, dan melihat aktivitas. Satu-satunya role yang boleh membuka manajemen pengguna.

**Member.** Bisa login dan melihat dashboard. Tidak bisa mengubah pengguna.

**Pengembang.** Menyalin template, mengganti nama, menambah fitur, dan men-deploy. Berinteraksi lewat CLI, kode, dan dokumentasi.

## Alur utama

### Login

1. Pengguna membuka `/login`.
2. Pengguna mengisi email dan password.
3. API memverifikasi password, membuat sesi, dan mengirim cookie httpOnly.
4. Pengguna diarahkan ke dashboard atau ke halaman yang diminta sebelumnya.
5. Jika akun ditangguhkan, login ditolak dengan pesan yang jelas.

### Melihat dashboard

1. Pengguna yang sudah login membuka `/`.
2. Halaman menampilkan jumlah pengguna per status, admin aktif, lima pengguna terbaru, delapan aktivitas terakhir, dan ringkasan antrean.
3. Jika API gagal, halaman menampilkan pesan error dan tombol muat ulang. Halaman tidak menampilkan data palsu.

### Mengelola pengguna

1. Admin membuka `Settings > Users`.
2. Admin bisa mencari nama atau email, memfilter status, dan berpindah halaman.
3. Tombol tambah membuka flyout dari sisi kanan. Form tidak pernah dirender inline di tabel.
4. Tombol ubah membuka flyout yang sama dengan data terisi.
5. Tombol hapus membuka modal konfirmasi bergaya destruktif. Tidak ada `window.confirm`.
6. Setelah berhasil, tabel dimuat ulang dan toast muncul.
7. Penghapusan akun sendiri dan penghapusan admin aktif terakhir ditolak oleh API.

### Memproses job

1. Worker mengambil job dari tabel `jobs` secara berurutan.
2. Job yang gagal dicatat, lalu dijadwalkan ulang dengan backoff sampai batas percobaan.
3. Job yang berhenti mendadak dikembalikan ke antrean setelah melewati batas stale.
4. Scheduler membaca definisi cron dan memasukkan job sesuai jadwal.
5. Admin bisa melihat statistik antrean lewat API dan CLI.

## Kebutuhan fungsional

### FR-01 Autentikasi

- Login memakai email dan password.
- Password disimpan sebagai hash scrypt dengan salt.
- Sesi disimpan di database, token di-hash, cookie httpOnly, SameSite Lax, dan `Secure` mengikuti env.
- Logout mencabut sesi dan menghapus cookie.
- Setiap request terautentikasi memuat ulang user dari database, sehingga perubahan status langsung berlaku.
- Percobaan login dibatasi rate limit.

### FR-02 Otorisasi

- Route pengguna hanya untuk admin.
- Route dashboard dan profil sendiri untuk semua user aktif.
- API menolak request tanpa sesi dengan 401 dan request tanpa role dengan 403.
- UI menyembunyikan menu admin untuk member dan middleware menolak akses langsung ke halaman admin.

### FR-03 Manajemen pengguna

- Daftar mendukung pencarian `q`, filter `status`, `page`, dan `limit`.
- Respons menyertakan total, total halaman, dan hitungan per status.
- Create memvalidasi nama, email unik, password minimal 8 karakter, role, dan status.
- Update mendukung perubahan sebagian, termasuk password opsional.
- Delete mencabut semua sesi pengguna tersebut.
- Setiap create, update, dan delete menulis audit log.
- Create pengguna memasukkan job `user.welcome` tanpa menggagalkan request jika antrean bermasalah.

### FR-04 Audit

- Audit menyimpan aktor, aksi, tipe target, id target, metadata, IP, dan waktu.
- Aksi login dan logout juga dicatat.
- Dashboard menampilkan entri terbaru beserta waktu relatif.

### FR-05 Antrean

- Job memiliki nama, payload JSON, status, prioritas, jadwal jalan, batas percobaan, lock, dan pesan error terakhir.
- Klaim job memakai transaksi dan `FOR UPDATE SKIP LOCKED` di MySQL.
- Job mendukung idempotency key.
- Job gagal dijadwalkan ulang dengan backoff eksponensial.
- Job berstatus running yang melewati batas stale dikembalikan ke pending.
- Statistik tersedia per antrean.

### FR-06 Scheduler

- Definisi jadwal berada di `apps/worker/src/schedule.ts`.
- Setiap jadwal punya key, ekspresi cron, nama job, dan deskripsi.
- Waktu jalan berikutnya disimpan di `scheduled_tasks`.
- Job terjadwal memakai idempotency key agar tidak dobel dalam satu waktu.

### FR-07 Database

- Development memakai SQLite lewat `better-sqlite3`.
- Produksi mendukung MySQL lewat `mysql2`.
- Migrasi memakai file bertimestamp dengan `up` dan `down`.
- Migrasi dicatat per batch, rollback mengembalikan satu batch.
- Seeder membuat admin dari env dan data demo hanya di luar produksi.

### FR-08 Dokumentasi API

- Dokumen OpenAPI 3.1 ditulis tangan di `apps/api/src/openapi.ts`.
- Scalar dirender di `/docs`.
- Spesifikasi JSON tersedia di `/openapi.json`.
- Validasi runtime memakai schema Zod yang sama dengan tipe TypeScript.

## Kebutuhan non-fungsional

**Keamanan.** Password tidak pernah disimpan atau dicatat dalam bentuk asli. Cookie httpOnly. Query memakai parameter Knex. Error produksi tidak membocorkan stack trace. Rate limit aktif di route login.

**Keterbacaan.** Nama file dan folder menjelaskan perannya. Komponen UI mengikuti Atomic Design. Setiap fitur punya dokumen singkat.

**Konsistensi.** Prettier dan ESLint wajib lolos. Commit mengikuti Conventional Commits. Setiap perubahan menambah entri `CHANGELOG.md`.

**Portabilitas.** Aplikasi berjalan di Windows, Linux, dan macOS. Tidak ada dependensi pada layanan cloud tertentu.

**Aksesibilitas.** Kontrol bisa dijangkau keyboard, punya focus ring, punya label, dan target sentuh memadai di mobile.

**Ketahanan.** API menutup koneksi database saat shutdown. Worker menyelesaikan tick yang sedang berjalan sebelum berhenti. Docker healthcheck memakai endpoint kesiapan.

## Kriteria penerimaan

1. `npm run check` lolos tanpa error.
2. `npm run db:fresh` membuat semua tabel dan admin seed.
3. Login dengan akun seed berhasil dan cookie sesi terbentuk.
4. CRUD pengguna berhasil dari UI dan API.
5. Hapus pengguna memakai modal konfirmasi, bukan dialog native.
6. Tambah dan ubah pengguna memakai flyout.
7. Job `queue.heartbeat` berubah dari pending menjadi done setelah worker berjalan.
8. `/docs` menampilkan API reference dan `/openapi.json` valid.
9. `npm run build` menghasilkan output Nuxt tanpa error.
10. `docker compose config` valid dan image API, worker, serta web bisa dibangun.

## Risiko

**SQLite dan penulisan bersamaan.** SQLite memakai WAL dan busy timeout, tetapi tetap bukan database untuk beban tulis tinggi. Untuk produksi dengan banyak worker, pakai MySQL.

**Job tanpa handler.** Worker menandai job sebagai gagal jika nama job tidak terdaftar. Ini disengaja agar kesalahan konfigurasi terlihat, bukan hilang.

**Ketergantungan pada cookie.** Frontend dan API harus berada di origin yang sama, atau CORS dan kredensial harus diatur dengan benar. Compose menyatukan keduanya di belakang Caddy.

**Data demo.** Seeder demo hanya jalan di luar produksi. Jangan mengaktifkan `NUXT_PUBLIC_SHOW_DEMO_CREDENTIALS` di produksi.

## Rencana berikutnya

- Reset password lewat email dengan token sekali pakai.
- Undangan pengguna dengan masa berlaku.
- Manajemen role dan permission yang bisa dikonfigurasi.
- Halaman audit log lengkap dengan filter.
- Retensi data dan backup terjadwal.
- Dark mode dengan token yang sudah disiapkan.

Fitur di atas belum dikerjakan. Daftar ini menjelaskan arah, bukan janji rilis.
