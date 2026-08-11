# Simulasi Tugas Local Shop (Runner & HK) — MyRDL

This project is a Next.js (App Router, mobile-viewport) UI and logic prototype of a new "Local Shop"
Jastip/Etalase task feature for MyRDL's Utilitas tab. It simulates the full task lifecycle for both the
Runner role (Jastip: `menunggu_konfirmasi` → `sedang_disiapkan` → `proses_pengiriman` → `terkirim`) and the
HK role (Etalase: `confirmed` → `delivered`), end to end, as a handoff artifact for the dev team. There is
no real backend — all data is mocked and persisted only to `localStorage` in the browser.

## Setup & run

```bash
npm install
npm run dev     # start the dev server
npm test        # run the Vitest unit/component test suite
npm run build   # production build
```

## What's mocked

- No real API calls — everything runs client-side against local state.
- Task data is static, defined in `lib/mockData.ts`, and persisted to `localStorage` for the session.
- Photo upload is a fake button that stores a mock URL — there is no real file picker or upload.
- Auth/role is a manual `RoleSwitcher` toggle (Runner/HK) — there is no real login or session.
