## Ringkasan

Jelaskan perubahan dan alasan singkatnya.

## Jenis perubahan

- [ ] Fitur baru
- [ ] Perbaikan bug
- [ ] Refactor
- [ ] Dokumentasi
- [ ] Tooling atau CI

## Checklist

- [ ] `npm run check` lolos
- [ ] `npm run docs:check` lolos
- [ ] `npm run build` lolos jika menyentuh web
- [ ] `CHANGELOG.md` diperbarui
- [ ] Dokumentasi fitur diperbarui di `docs/features/`
- [ ] Dokumen proyek tidak menyisakan `TODO:`
- [ ] Endpoint baru masuk `apps/api/src/openapi.ts` dan `docs/api.md`
- [ ] Migrasi baru punya `up` dan `down`
- [ ] Tidak ada `window.confirm`, `alert`, atau form inline untuk tambah dan ubah
- [ ] Komponen baru mengikuti Atomic Design dan arah import
- [ ] Teks UI bebas em dash dan buzzword
- [ ] Tidak ada kredensial, token, atau data pribadi di diff

## Bukti

Tempelkan hasil test, screenshot, atau langkah manual yang sudah dijalankan. Untuk perubahan UI, sebutkan elemen yang diklik dan hasilnya.
