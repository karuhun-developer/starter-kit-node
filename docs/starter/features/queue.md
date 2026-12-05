# Fitur: Antrean dan scheduler

## Tujuan

Menjalankan pekerjaan di luar request HTTP tanpa menambah layanan eksternal. Antrean dan jadwal disimpan di database yang sama dengan data aplikasi.

Cocok untuk pengiriman email, pembersihan data, pembuatan laporan, dan tugas terjadwal lain pada aplikasi kecil sampai menengah. Untuk beban tinggi, ganti backend antrean tanpa mengubah handler.

## Komponen

| Bagian      | Lokasi                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------- |
| Skema tabel | `packages/db/src/migrations/*_create_jobs_table.ts` dan `*_create_scheduled_tasks_table.ts` |
| Repository  | `packages/queue/src/repository.ts`                                                          |
| Tipe        | `packages/queue/src/types.ts`                                                               |
| Worker loop | `apps/worker/src/worker.ts`                                                                 |
| Handler     | `apps/worker/src/jobs/index.ts`                                                             |
| Jadwal      | `apps/worker/src/schedule.ts`                                                               |
| CLI         | `apps/worker/src/cli.ts`                                                                    |
| API admin   | `apps/api/src/routes/queue.ts`                                                              |

## Tabel `jobs`

| Kolom                      | Arti                                         |
| -------------------------- | -------------------------------------------- |
| `id`                       | ID job, prefix `job_`                        |
| `queue`                    | Nama antrean, default `default`              |
| `name`                     | Nama handler                                 |
| `payload`                  | JSON yang dikirim ke handler                 |
| `status`                   | `pending`, `running`, `done`, `failed`       |
| `priority`                 | Angka lebih besar diambil lebih dulu         |
| `run_at`                   | Waktu paling awal job boleh diambil          |
| `attempts`                 | Jumlah percobaan yang sudah dimulai          |
| `max_attempts`             | Batas percobaan, default 5                   |
| `locked_at`                | Waktu job diklaim worker                     |
| `idempotency_key`          | Kunci unik untuk mencegah duplikat           |
| `last_error`               | Pesan error terakhir, maksimal 2000 karakter |
| `created_at`, `updated_at` | Jejak waktu                                  |

## Siklus job

```text
pending -> running -> done
              |
              +--> pending (backoff, jika percobaan belum habis)
              |
              +--> failed (jika percobaan habis)
```

- Klaim memakai transaksi. Di MySQL, baris dikunci dengan `FOR UPDATE SKIP LOCKED`.
- SQLite tidak mendukung `SKIP LOCKED`. Worker berjalan satu proses, jadi konflik klaim tidak terjadi.
- Backoff: `2^(attempts-1)` menit, dibatasi 60 menit.
- Job `running` yang lebih lama dari `WORKER_STALE_AFTER_MS` dikembalikan ke `pending` saat worker start.
- Job gagal bisa dikembalikan manual lewat API atau CLI. Attempts direset ke 0.

## Handler

Handler adalah fungsi `async (job) => void`. Jika handler melempar error, job dianggap gagal dan backoff berjalan.

Handler yang tersedia:

| Nama              | Peran                                                                 |
| ----------------- | --------------------------------------------------------------------- |
| `session.cleanup` | Menghapus sesi kedaluwarsa                                            |
| `queue.heartbeat` | Mencatat log heartbeat                                                |
| `user.welcome`    | Mencatat job selamat datang. Placeholder untuk pengiriman email nyata |

Menambah handler:

```ts
// apps/worker/src/jobs/index.ts
"report.daily": async (job) => {
  const { date } = job.data as { date: string };
  logger.info({ date }, "building daily report");
},
```

Nama job harus sama dengan yang dipakai saat enqueue. Job tanpa handler akan ditandai gagal dengan pesan yang menyebut nama job.

## Scheduler

Definisi di `apps/worker/src/schedule.ts`:

```ts
{
  key: "session-cleanup",
  cron: "0 3 * * *",
  job: "session.cleanup",
  description: "Delete expired login sessions every day at 03:00.",
}
```

Setiap tick, worker memanggil `claimScheduledTask`. Jika `next_run_at` sudah lewat, worker menghitung jadwal berikutnya dan memasukkan job dengan idempotency key `key:waktu`. State disimpan di `scheduled_tasks`, sehingga restart tidak menghilangkan jadwal.

`SCHEDULER_ENABLED=false` mematikan bagian ini tanpa mematikan pemrosesan job.

## Konfigurasi

| Env                     | Arti                     | Default |
| ----------------------- | ------------------------ | ------- |
| `WORKER_TICK_MS`        | Interval tick            | 1500    |
| `WORKER_STALE_AFTER_MS` | Batas job dianggap macet | 600000  |
| `SCHEDULER_ENABLED`     | Aktifkan scheduler       | true    |

## CLI

```bash
npm run queue:stats
npm run queue:enqueue -- queue.heartbeat
npm run queue:retry -- job_abc123
npm run queue:schedule
npm run queue:work
```

Payload JSON lewat CLI perlu quoting yang benar sesuai shell. Di PowerShell, tulis payload ke variabel dulu atau gunakan tanda kutip tunggal di sekitar JSON.

## API

| Method | Path                         | Akses | Hasil                               |
| ------ | ---------------------------- | ----- | ----------------------------------- |
| GET    | `/api/admin/queue/stats`     | Admin | Statistik dan 10 job gagal terakhir |
| POST   | `/api/admin/queue/:id/retry` | Admin | Job dikembalikan ke pending         |

## Pengujian

`tests/queue.test.ts` mencakup:

- Enqueue, klaim, dan selesai.
- Job dengan `run_at` di masa depan tidak diambil.
- Backoff dan status gagal setelah percobaan habis.
- Idempotency key tidak membuat duplikat.
- Pemulihan job running yang stale.

Manual:

```bash
npm run queue:enqueue -- queue.heartbeat
npm run queue:work
```

Di terminal lain, `npm run queue:stats` harus menunjukkan `done 1`.

## Batasan

- Satu worker memproses satu job pada satu waktu. Naikkan konkurensi dengan menjalankan beberapa proses worker dan antrean terpisah.
- SQLite tidak cocok untuk banyak worker yang menulis bersamaan. Gunakan MySQL.
- Tidak ada dead letter queue terpisah. Job gagal tetap di tabel `jobs` dengan status `failed`.
- Tidak ada timeout per job. Handler harus menangani timeout internalnya sendiri.
