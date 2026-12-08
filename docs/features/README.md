# Dokumen fitur

Setiap fitur yang terlihat pengguna punya satu dokumen di folder ini. Dokumen ditulis sebelum implementasi dimulai, lalu diperbarui saat perilaku berubah.

## Aturan

- Nama file `kebab-case`, mengikuti nama fitur. Contoh: `reset-password.md`.
- Salin kerangka dari [`_template.md`](_template.md).
- Isi semua penanda `TODO:` sebelum fitur dianggap selesai.
- Tulis alur, aturan bisnis, state UI, dan cara pengujian. Jangan hanya menyalin nama komponen.
- Jangan memakai data pribadi nyata, angka tanpa sumber, atau klaim keamanan tanpa bukti.
- Perbarui dokumen yang sama dalam commit yang mengubah fitur.

## Indeks

| Fitur                 | Status  | Dokumen                                  |
| --------------------- | ------- | ---------------------------------------- |
| Profil pengguna       | selesai | [profile.md](profile.md)                 |
| Pengelolaan peran     | selesai | [roles.md](roles.md)                     |
| Mode terang dan gelap | selesai | [theme.md](theme.md)                     |
| Command palette       | selesai | [command-palette.md](command-palette.md) |

Status yang dipakai: `rencana`, `dikerjakan`, `selesai`, `ditunda`.

## Contoh dari starter

Dokumentasi fitur bawaan starter disimpan sebagai referensi di folder terpisah:

- [Login](../starter/features/login.md)
- [Dashboard](../starter/features/dashboard.md)
- [Manajemen pengguna](../starter/features/users.md)
- [Antrean dan scheduler](../starter/features/queue.md)

Jangan menyalin dokumen itu apa adanya. Sesuaikan dengan fitur proyek ini.
