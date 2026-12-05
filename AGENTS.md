# AGENTS.md

Aturan kerja untuk agent dan kontributor di repository ini. Baca file ini sebelum mengubah kode.

## Urutan baca

1. `AGENTS.md` (file ini)
2. `PRD.md` untuk ruang lingkup proyek
3. `DESIGN.md` untuk arah visual
4. `docs/architecture.md` dan dokumen fitur yang terkait
5. `.agents/antislop.md` dan skill anti-slop yang relevan
6. `.agents/skills/atomic-design/SKILL.md` sebelum menyentuh komponen web
7. `docs/starter/` sebagai referensi baseline

Untuk pekerjaan UI, arah desain wajib diambil dari `DESIGN.md`. Anti-slop adalah filter, bukan sumber arah.

## Fase awal proyek (wajib)

Repository ini adalah template, bukan produk jadi. Dokumen proyek sengaja berisi penanda `TODO:`.

Sebelum menulis fitur pada proyek baru:

1. Baca brief pengguna, `PRD.md`, `DESIGN.md`, dan `docs/starter/README.md`.
2. Isi `PRD.md` lebih dulu. Jika brief kurang, tanya maksimal lima pertanyaan spesifik. Jangan mengarang pengguna, angka, nama, atau klaim.
3. Isi `docs/architecture.md`, `docs/database.md`, `docs/api.md`, `docs/deployment.md`, dan `docs/testing.md` sesuai ruang lingkup.
4. Buat `docs/features/<fitur>.md` dari `docs/features/_template.md` untuk setiap fitur sebelum implementasi.
5. Catat pekerjaan di `CHANGELOG.md` bagian `Unreleased`.
6. Jalankan `npm run docs:check`. Dokumen proyek tidak boleh menyisakan `TODO:` sebelum fitur dinyatakan selesai.
7. Baru implementasi kode. Jika ruang lingkup berubah, perbarui dokumen pada commit yang sama.

Jika dokumen sudah pernah diisi dan hanya ada perubahan kecil, lewati langkah yang tidak berubah. Jangan mengosongkan kembali dokumen yang sudah benar.

## Dokumen proyek dan referensi

| Path                   | Jenis     | Perlakuan                                                     |
| ---------------------- | --------- | ------------------------------------------------------------- |
| `PRD.md`               | Proyek    | Isi dan perbarui saat ruang lingkup berubah                   |
| `CHANGELOG.md`         | Proyek    | Tambah entri untuk setiap perubahan                           |
| `docs/architecture.md` | Proyek    | Isi dan perbarui saat arsitektur berubah                      |
| `docs/database.md`     | Proyek    | Isi dan perbarui saat skema berubah                           |
| `docs/api.md`          | Proyek    | Isi dan perbarui saat kontrak API berubah                     |
| `docs/deployment.md`   | Proyek    | Isi dan perbarui saat environment berubah                     |
| `docs/testing.md`      | Proyek    | Isi dan perbarui saat strategi test berubah                   |
| `docs/features/`       | Proyek    | Satu dokumen per fitur, dibuat dari `_template.md`            |
| `docs/starter/`        | Referensi | Baca untuk memahami baseline, jangan dijadikan dokumen proyek |

Jangan memakai `docs/starter/` sebagai jawaban atas kebutuhan dokumentasi proyek. Salin polanya, lalu sesuaikan isinya.

## Anti-slop wajib

Semua pekerjaan UI, copy, dan komponen web wajib mengikuti `.agents/antislop.md`.

- Muat skill yang relevan dari `.agents/skills/`: `antislop`, `antislop-ui`, `antislop-human`, `antislop-layoutmobile`, dan `antislop-copywriting`.
- Teks yang ditulis agent tidak boleh memakai em dash. Ganti dengan titik, koma, titik dua, atau tanda kurung.
- Jangan memakai buzzword seperti seamless, powerful, next generation, revolutionary, atau effortless.
- Jangan membuat angka, testimoni, nama, atau klaim keamanan tanpa sumber nyata.
- Setiap teknik visual harus punya alasan yang bisa ditulis dalam satu baris.
- Setiap layar data wajib punya empty state, loading state, dan error state.
- Semua kontrol wajib bisa dijangkau keyboard dan punya focus ring.
- Jangan memakai `window.confirm`, `alert`, atau dialog native lain untuk aksi aplikasi.
- Jangan membuat aset gambar, logo, atau avatar tanpa instruksi. Avatar inisial sudah tersedia.

Jika sebuah permintaan bertabrakan dengan aturan anti-slop, sebut aturannya dan tanyakan mana yang dipakai. Jangan diam-diam melanggar.

## Atomic Design

Komponen web hanya berada di:

```text
apps/web/app/components/atoms/
apps/web/app/components/molecules/
apps/web/app/components/organisms/
```

Arah import:

- Atom boleh memakai util dan tipe.
- Molecule boleh memakai atom dan util.
- Organism boleh memakai molecule, atom, dan composable.
- Page dan layout boleh memakai organism, molecule, atom, serta composable.

Larangan:

- Atom mengimpor molecule atau organism.
- Molecule mengimpor organism.
- Organism mengimpor page atau layout.
- Page mengimpor kode `apps/api` atau `apps/worker`.

Aturan ini ditegakkan oleh ESLint lewat `no-restricted-imports`. Komponen diimpor eksplisit dengan path `~/components/...`, bukan auto-import, supaya arah dependensi terlihat dan bisa diperiksa.

Jangan menaruh Template atau Page di folder komponen. Layout Nuxt ada di `app/layouts/`, halaman ada di `app/pages/`.

## Konvensi UI

- Aksi tambah dan ubah selalu membuka `FlyoutSheet`. Form tidak dirender inline di tabel atau halaman.
- Aksi hapus selalu memakai `ConfirmDialog` dengan gaya destruktif dan menjelaskan dampaknya.
- Tombol ikon wajib punya `aria-label` dan `title`.
- Form wajib punya label, pesan error per field, dan state loading pada tombol submit.
- Toast dipakai untuk hasil aksi, bukan `alert`.
- Warna, radius, shadow, dan tipografi mengikuti token di `apps/web/app/assets/css/main.css` dan `DESIGN.md`.
- Jangan menambah pustaka komponen UI baru tanpa alasan kuat. Komponen yang ada sudah menjadi contoh pola.

## Konvensi API

- Validasi input memakai schema Zod dari `@app/shared`.
- Error dilempar lewat helper `errors` dan ditangani middleware error. Jangan mengirim bentuk error sendiri.
- Route privat memakai `requireAuth` atau `requireAdmin`.
- Ambil parameter URL lewat `pathParam`, bukan `request.params` langsung.
- Setiap aksi yang mengubah data pengguna wajib menulis audit log.
- Job baru didaftarkan di `apps/worker/src/jobs/index.ts` dan, jika terjadwal, di `apps/worker/src/schedule.ts`.
- Endpoint baru wajib ditambahkan ke `apps/api/src/openapi.ts`.
- Jangan mencatat password, token sesi, atau cookie di log.

## Database

- Perubahan schema hanya lewat migrasi baru. Jangan mengedit migrasi yang sudah pernah dijalankan.
- Buat file dengan `npm run db:make -- nama_migrasi`.
- Setiap migrasi wajib punya `up` dan `down` yang benar-benar membalik perubahan.
- Query aplikasi berada di `packages/db/src/repositories` atau `packages/queue`. Route tidak menulis query mentah kecuali untuk kasus khusus.
- Seeder produksi tidak boleh membuat akun demo.
- Jangan menganggap SQLite dan MySQL identik. Uji fitur yang memakai fitur khusus database di MySQL bila memungkinkan.

## Commit dan changelog

- Commit mengikuti Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `build:`, `ci:`, `perf:`.
- Satu commit berisi satu perubahan logis.
- Setiap perubahan yang terlihat pengguna atau mengubah perilaku wajib menambah entri di `CHANGELOG.md` pada bagian `Unreleased`.
- Jangan menulis pesan commit generik seperti `update files`.

## Verifikasi

Sebelum menyatakan pekerjaan selesai:

```bash
npm run check
npm run docs:check
npm run build
```

`npm run docs:check` gagal jika dokumen proyek masih berisi `TODO:`. Jangan mematikan pemeriksaan ini untuk melewati dokumentasi.

Untuk perubahan API atau database, jalankan juga:

```bash
npm run db:fresh
```

Untuk perubahan UI, jalankan aplikasi dan klik alur yang berubah. Laporkan bukti per elemen: tombol membuka flyout, form menampilkan validasi, hapus membuka modal, toast muncul, dan tidak ada error di console.

Jangan mengklaim hasil yang belum dijalankan. Jika tidak bisa menjalankan aplikasi, katakan itu dan verifikasi lewat inspeksi kode.

## Dokumentasi

- Fitur baru wajib punya dokumen di `docs/features/` yang dibuat dari `docs/features/_template.md`.
- Perubahan arsitektur wajib memperbarui `docs/architecture.md`.
- Perubahan skema atau data wajib memperbarui `docs/database.md`.
- Endpoint baru wajib memperbarui `docs/api.md` dan `apps/api/src/openapi.ts`.
- Perubahan desain wajib memperbarui `DESIGN.md`.
- Perubahan environment wajib memperbarui `.env.example` dan `docs/deployment.md`.
- Perubahan strategi atau cakupan test wajib memperbarui `docs/testing.md`.
- Dokumen proyek tidak boleh menyisakan `TODO:` saat fitur dinyatakan selesai.
- `docs/starter/` hanya referensi baseline. Jangan menambahkan dokumentasi fitur proyek ke folder itu.

## Keamanan

- Jangan commit `.env`, database lokal, atau kredensial.
- Jangan menonaktifkan guard, rate limit, atau validasi hanya untuk mempermudah testing.
- Jangan menambah dependency tanpa memeriksa ukuran, lisensi, dan apakah fungsinya bisa diselesaikan dengan kode yang ada.
- Perlakukan input pengguna sebagai tidak tepercaya, termasuk query pencarian dan parameter pagination.

## Gaya kode

- TypeScript strict. Hindari `any`. Gunakan tipe eksplisit di batas modul.
- ESM dengan ekstensi `.ts` eksplisit pada import relatif.
- Nama file `kebab-case`, nama tipe `PascalCase`, fungsi `camelCase`.
- Komentar hanya untuk alasan yang tidak terlihat dari kode. Jangan menulis komentar yang mengulang nama fungsi.
- Prettier menentukan format. Jangan merapikan format secara manual jika Prettier bisa melakukannya.
