# Veylune
Aplikasi streaming musik oleh MkdirCup. Next.js 14 · React 18 · TypeScript · Tailwind · Zustand · IndexedDB · PWA.

    npm install
    npm run dev          # http://localhost:3000
    npm run typecheck
    npm run build && npm start

## Konfigurasi SaavnX
Semua path endpoint ada di `lib/saavnx/config.ts`. Semua komunikasi ke SaavnX lewat `lib/saavnx/client.ts` dan
dinormalisasi di `lib/saavnx/normalize.ts`. Request dari browser diteruskan lewat proxy `app/api/saavnx/[...path]`
agar tidak terkena CORS. Jika SaavnX mengubah format/path, cukup ubah dua file itu.

Copyright © 2026 MkdirCup. All Rights Reserved.

## Status verifikasi (jujur)
Proyek ini ditulis di sandbox tanpa akses jaringan, jadi BELUM dijalankan end-to-end:
- Belum diuji: `npm install`, `npm run typecheck`, `npm run build`, API SaavnX asli, playback, PWA di perangkat.
- Sudah diuji: logika normalizer/parser lirik (data sintetis) dan typecheck parsial modul `lib/` murni.
- Path endpoint SaavnX di `lib/saavnx/config.ts` adalah dugaan berdasarkan pola API JioSaavn. Verifikasi dengan:
  `node scripts/probe-saavnx.mjs` lalu sesuaikan `config.ts` dan `normalize.ts` bila perlu.
