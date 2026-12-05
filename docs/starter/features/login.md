# Fitur: Login

## Tujuan

Memberi akses ke dashboard hanya untuk akun yang aktif, dengan sesi yang bisa dicabut dari server.

## Alur

1. Pengguna membuka `/login`. Layout `auth` dipakai, bukan layout admin.
2. `LoginForm` menampilkan email, password, dan pesan error.
3. Submit mengirim `POST /api/auth/login`.
4. API memvalidasi body, mencari user berdasarkan email, dan memverifikasi password scrypt.
5. Jika user tidak ada, password salah, atau status bukan `active`, API membalas 401 dengan pesan yang sama. Detail tidak dibocorkan.
6. Jika valid, API membuat sesi, menyimpan hash token, memperbarui `last_login_at`, menulis audit `auth.login`, dan mengirim cookie `tg_session`.
7. Frontend menyimpan user di state, lalu mengarahkan ke query `redirect` jika ada, atau ke `/`.
8. Logout mengirim `POST /api/auth/logout`, mencabut sesi, menghapus cookie, dan menulis audit `auth.logout`.

## File

| File                                              | Peran                                 |
| ------------------------------------------------- | ------------------------------------- |
| `apps/web/app/pages/login.vue`                    | Halaman, submit, redirect             |
| `apps/web/app/layouts/auth.vue`                   | Panel branding dan kartu form         |
| `apps/web/app/components/organisms/LoginForm.vue` | Form, validasi klien, kredensial demo |
| `apps/web/app/middleware/auth.global.ts`          | Redirect berdasarkan state sesi       |
| `apps/web/app/composables/useAuth.ts`             | Login, logout, `fetchMe`              |
| `apps/api/src/routes/auth.ts`                     | Endpoint login, logout, profil        |
| `apps/api/src/services/auth.ts`                   | Verifikasi, sesi, audit               |
| `apps/api/src/http/middleware/auth.ts`            | Guard request                         |
| `packages/db/src/repositories/sessions.ts`        | Simpan dan cari sesi                  |
| `packages/core/src/password.ts`                   | Hash dan verifikasi password          |

## Endpoint

### `POST /api/auth/login`

Body:

```json
{ "email": "admin@example.com", "password": "admin12345" }
```

Respons 200:

```json
{
  "data": {
    "user": {
      "id": "usr_...",
      "name": "Admin",
      "email": "admin@example.com",
      "role": "admin",
      "status": "active"
    },
    "expiresAt": "2026-12-13T00:00:00.000Z"
  }
}
```

Cookie yang dikirim:

```text
tg_session=<token>; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800
```

Error:

- 400 untuk body tidak valid.
- 401 untuk kredensial salah atau akun tidak aktif.
- 429 jika rate limit login terlampaui.

### `POST /api/auth/logout`

Mencabut sesi dari cookie. Respons 204. Tetap 204 jika cookie tidak ada atau sudah tidak valid.

### `GET /api/auth/me`

Mengembalikan user dari sesi aktif. Dipakai middleware global untuk memulihkan state setelah reload dan saat SSR.

## Sesi

- TTL mengikuti `SESSION_TTL_DAYS`, default 7 hari.
- Database menyimpan hash SHA-256 dari token, bukan token asli.
- Setiap request memuat ulang user, sehingga penangguhan akun langsung berlaku.
- Cookie `Secure` mengikuti `COOKIE_SECURE`. Set ke `true` di produksi.
- `SameSite=Lax` cukup karena web dan API berbagi origin. Jika dipisah, gunakan `CORS_ORIGIN` dan pertimbangkan `SameSite=None` plus `Secure`.

## Kredensial demo

`LoginForm` menampilkan kotak kredensial hanya jika `NUXT_PUBLIC_SHOW_DEMO_CREDENTIALS=true`. Nilainya diatur di `.env`. Matikan di produksi.

Jangan mengubah teks demo menjadi klaim keamanan. Kotak itu hanya mengingatkan untuk mengganti kredensial seed.

## Validasi

Klien memeriksa format email dan password tidak kosong. Server tetap memvalidasi ulang dengan Zod. Validasi klien hanya untuk kecepatan umpan balik, bukan pengaman.

## Rate limit

Login dibatasi 20 percobaan per 10 menit per IP. Pengaturan ada di `apps/api/src/http/app.ts`. Untuk pengujian, `createApp` menerima `rateLimitEnabled: false`.

## Pengujian

- `tests/api.test.ts` menguji penolakan tanpa sesi, password salah, login berhasil, profil, logout, dan sesi tidak valid setelah logout.
- Untuk manual: jalankan `npm run dev`, buka `/login`, coba password salah, lalu login dengan akun seed. Periksa cookie di devtools dan pastikan `HttpOnly` aktif.

## Perluasan

- Reset password: tambah tabel token, endpoint permintaan dan konsumsi, serta job email.
- MFA: tambah kolom secret dan langkah verifikasi setelah password valid.
- Ingat perangkat: tambah durasi sesi terpisah dan UI pilihan.
