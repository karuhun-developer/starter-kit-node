# Dokumentasi starter

Folder ini menyimpan dokumentasi baseline untuk kode yang sudah ada di starter. Isinya menjelaskan cara kerja awal Express, Nuxt, Knex, antrean, autentikasi, deployment, dan pengujian.

Folder ini bukan dokumentasi proyek. Saat memakai template untuk proyek baru, dokumen proyek ada di:

- `PRD.md`
- `CHANGELOG.md`
- `docs/architecture.md`
- `docs/database.md`
- `docs/api.md`
- `docs/deployment.md`
- `docs/testing.md`
- `docs/features/`

Dokumen proyek tersebut berisi penanda `TODO:` yang wajib diisi sebelum fitur dikerjakan. Aturan lengkapnya ada di `AGENTS.md`.

## Isi

| Dokumen                                        | Isi                                                 |
| ---------------------------------------------- | --------------------------------------------------- |
| [prd.md](prd.md)                               | PRD starter dan alasan teknisnya                    |
| [changelog.md](changelog.md)                   | Riwayat versi starter                               |
| [architecture.md](architecture.md)             | Topologi runtime, auth, database, antrean, frontend |
| [api.md](api.md)                               | Endpoint dan format respons                         |
| [database.md](database.md)                     | Skema, migrator, seed, backup                       |
| [deployment.md](deployment.md)                 | PM2, Docker, CI/CD, scaling                         |
| [testing.md](testing.md)                       | Cakupan test dan checklist manual                   |
| [features/login.md](features/login.md)         | Contoh dokumen fitur login                          |
| [features/dashboard.md](features/dashboard.md) | Contoh dokumen dashboard                            |
| [features/users.md](features/users.md)         | Contoh CRUD pengguna                                |
| [features/queue.md](features/queue.md)         | Contoh antrean dan scheduler                        |

Anggap isi folder ini sebagai titik awal. Jika kode starter diubah untuk proyek baru, dokumen proyek yang harus diperbarui, bukan file di sini.
