# KaPro Frontend (Tim 3-A)

Antarmuka web Modul 3: Katalog Proyek Mitra dan Penugasan Kelompok Capstone.
Dibangun dengan React, TypeScript, dan Vite. Kontrak API: `docs/openapi.yaml`.

Tahap ini mencakup **setup + klien API** dan **katalog proyek** (filter, kata kunci, paginasi kursor, detail).

## Menjalankan

Anda tidak perlu menjalankan backend sendiri. Cukup arahkan ke API yang sudah terdeploy.

```bash
npm install
cp .env.example .env        # salin lalu sesuaikan bila perlu
npm run dev                 # http://localhost:5173
```

Saat `npm run dev`, permintaan `/api` dan `/healthz` diteruskan oleh proxy Vite ke `VITE_PROXY_TARGET`
(bawaan `http://77.216.195.90:8105`), jadi tidak ada masalah CORS. Biarkan `VITE_API_URL` kosong.

Untuk memeriksa koneksi, buka `http://localhost:5173/#/cek-api` lalu tekan "Periksa /healthz".
Login memakai akun dari data seed backend (username = NRP, kode dosen, kode mitra, atau `koordinator`).

### Memakai backend lokal

Clone repo backend, isi `.env`-nya, jalankan `docker compose up -d --build --wait`, lalu set
`VITE_PROXY_TARGET=http://localhost:8105`.

## Skrip

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan dengan proxy |
| `npm run build` | Cek tipe lalu build ke `dist/` |
| `npm run preview` | Menyajikan hasil build secara lokal |
| `npm test` | Tes Vitest |
| `npm run gen:api` | Bangkitkan ulang `src/api/schema.d.ts` dari `docs/openapi.yaml` |

## Build untuk deploy

```bash
VITE_API_URL=http://77.216.195.90:8105 npm run build
```

Hasil build memanggil API langsung, jadi `CORS_ALLOWED_ORIGINS` backend harus memuat asal frontend
(mis. `http://77.216.195.90:3105`). Router memakai hash (`/#/katalog`) karena nginx tanpa fallback ke `index.html`.

## Struktur

```
src/api        klien API (client.ts), fungsi endpoint, tipe dari kontrak
src/auth       sesi (Context) dan penjaga rute
src/hooks      useApi (memuat/galat/reload) dan useDebounced
src/components Layout, kartu proyek, kotak galat
src/pages      Login, Katalog, ProyekDetail, CekApi
docs           openapi.yaml (acuan kontrak)
```

## Perilaku penting

- Envelope `{success,status,message,data,meta,error}` dibuka di `src/api/client.ts`; galat dilempar sebagai `ApiError` (`code`, `fields`, `rows`).
- Respons 401 (selain login) menghapus sesi dan mengarahkan ke `/login`.
- `error.fields` (422) dipetakan ke kolom formulir; `error.rows` (CSV) tersedia di `ApiError.rows`.
- Filter `teknologi` bersifat "salah satu" (OR), sesuai backend. Menekan Reset atau mengubah filter mengosongkan tumpukan kursor.
- Token disimpan di `sessionStorage` (hilang saat tab ditutup).
