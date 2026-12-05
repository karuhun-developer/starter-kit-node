# Database dan migrasi

## Pilihan database

Development memakai SQLite lewat `better-sqlite3`. Produksi disarankan MySQL 8 lewat `mysql2`. Kode aplikasi tidak bercabang selain di `packages/db/src/client.ts` dan beberapa query khusus.

```env
DATABASE_CLIENT=sqlite
DATABASE_PATH=./data/app.sqlite
```

```env
DATABASE_CLIENT=mysql
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=template_gw
MYSQL_PASSWORD=isi_disini
MYSQL_DATABASE=template_gw
MYSQL_POOL_MIN=1
MYSQL_POOL_MAX=10
```

Path SQLite relatif dihitung dari root repository, bukan dari folder proses. Jadi `./data/app.sqlite` tetap menunjuk ke `data/app.sqlite` meskipun perintah dijalankan dari `apps/api`.

## Skema

| Tabel             | Kunci | Catatan                                           |
| ----------------- | ----- | ------------------------------------------------- |
| `users`           | `id`  | Email unik, role, status, hash password           |
| `sessions`        | `id`  | Hash token unik, user, expires_at, IP, user agent |
| `jobs`            | `id`  | Antrean, status, prioritas, retry                 |
| `scheduled_tasks` | `key` | Cron state                                        |
| `audit_logs`      | `id`  | Aktor, aksi, target, metadata JSON, IP            |
| `migrations`      | `id`  | Nama file unik, batch, waktu eksekusi             |

Relasi:

- `sessions.user_id` mengarah ke `users.id` dengan `onDelete CASCADE`.
- `audit_logs.actor_id` mengarah ke `users.id` dengan `onDelete SET NULL`, sehingga jejak aksi tetap ada setelah user dihapus.

## Migrasi

Migrasi berada di `packages/db/src/migrations/` dengan nama `YYYY_MM_DD_HHMMSS_nama.ts`. Setiap file mengekspor `up` dan `down`.

```bash
npm run db:make -- create_notes_table
```

Perintah membuat file dari template. Isi `up` dan `down`, lalu jalankan:

```bash
npm run db:migrate
npm run db:status
```

Semua migrasi yang belum tercatat dijalankan dalam satu batch. Rollback mengembalikan batch terakhir:

```bash
npm run db:rollback
```

`db:fresh` menjalankan `down` untuk semua batch, lalu migrasi ulang dan seed. Perintah ini menghapus data. Jangan dipakai di produksi.

Di SQLite, setiap migrasi dijalankan dalam transaksi bersama pencatatan batch, sehingga kegagalan tidak meninggalkan setengah perubahan. Di MySQL, DDL melakukan commit otomatis, jadi migrasi harus ditulis dengan urutan yang aman: buat tabel baru, isi data, baru hapus tabel lama.

## Menulis migrasi

- Jangan mengubah migrasi yang sudah pernah dijalankan. Buat migrasi baru.
- `down` harus benar-benar membalik `up`.
- Gunakan tipe yang kompatibel dengan SQLite dan MySQL: string, integer, text, boolean, timestamp sebagai string ISO.
- Untuk kolom JSON, simpan sebagai `text` dan parse di repository. Kedua driver memperlakukannya sama.
- Beri nama index secara eksplisit jika melibatkan lebih dari satu kolom.
- Jangan memakai fungsi SQL khusus satu dialek tanpa cabang.

Contoh:

```ts
import type { Knex } from "knex";

export async function up(db: Knex): Promise<void> {
  await db.schema.createTable("notes", (table) => {
    table.string("id", 64).primary();
    table.string("user_id", 64).notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("title", 200).notNullable();
    table.text("body").notNullable();
    table.string("created_at", 32).notNullable();
    table.string("updated_at", 32).notNullable();
  });
  await db.schema.alterTable("notes", (table) => {
    table.index(["user_id", "created_at"]);
  });
}

export async function down(db: Knex): Promise<void> {
  await db.schema.dropTableIfExists("notes");
}
```

## Seed

`npm run db:seed` menjalankan `packages/db/src/seeds/index.ts`.

- Admin dibuat dari `SEED_ADMIN_NAME`, `SEED_ADMIN_EMAIL`, dan `SEED_ADMIN_PASSWORD`.
- Jika admin dengan email tersebut sudah ada, seed tidak membuat duplikat.
- Data demo hanya dibuat jika `NODE_ENV` bukan `production`.
- Seed aman dijalankan berulang.

Ganti kredensial seed sebelum deploy pertama. Setelah database produksi berisi admin nyata, seeder tidak perlu dijalankan lagi.

## Repository

Query aplikasi berada di `packages/db/src/repositories/`:

- `users.ts`: pencarian, filter, pagination, hitungan, create, update, delete, cari berdasarkan email atau id.
- `sessions.ts`: buat, cari, hapus, hapus semua sesi user, hapus sesi kedaluwarsa.
- `audit.ts`: tambah entri dan daftar terbaru.

Route tidak menulis query sendiri kecuali untuk kasus yang sangat spesifik dan terdokumentasi.

## Backup

SQLite:

```bash
sqlite3 data/app.sqlite ".backup 'backup/app-$(date +%F).sqlite'"
```

Salin file biasa saat aplikasi berhenti, atau pakai `.backup`, karena mode WAL menulis ke `app.sqlite-wal`.

MySQL:

```bash
mysqldump --single-transaction --routines --triggers template_gw > backup/template_gw.sql
```

Uji restore sebelum mengandalkan backup. Backup yang belum pernah direstore belum terbukti.

## Inspeksi cepat

```bash
npm run db:status
npm run queue:stats
```

Untuk melihat isi tabel langsung, gunakan `sqlite3 data/app.sqlite` atau client MySQL. Jangan menjalankan query manual yang mengubah data produksi tanpa backup.
