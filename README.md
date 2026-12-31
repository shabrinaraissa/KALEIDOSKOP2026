# Kaleidoskop DMR 2026

Majalah web 32 halaman. Situs statis, dibuka dari `index.html`.

## Mengisi slot foto

1. Unggah foto ke folder `foto/`.
2. Di `foto/slot.json`, tulis nama slot (`data-key` di `index.html`) dan nama filenya, misalnya:

```json
{
  "gfo-cup": "gfo.jpg",
  "momen-candid": "candid.jpg"
}
```

## Password (Cloudflare Workers)

`worker.js` dan `functions/_middleware.js` meminta password sebelum semua file. Password tidak disimpan di repo, tetapi di Cloudflare: **Settings > Variables and Secrets**, jenis **Secret**, nama `PASSWORD`, minimal 7 karakter. Tanpa itu web tetap terkunci. Pengaturan deploy ada di `wrangler.jsonc`.
