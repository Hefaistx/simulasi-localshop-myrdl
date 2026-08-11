# Spec: Simulasi Tugas Local Shop di MyRDL (Runner & HK)

Dokumen ini adalah spec/simulasi UI + logic integrasi untuk fitur "Tugas Local Shop" di dalam
app MyRDL (repo `Absensi`). Ini **bukan implementasi final** — tujuannya adalah simulasi yang
bisa dipakai dev untuk membangun fitur sungguhan (auth, API, push notification) di app MyRDL asli.

## Konteks

- **Local Shop** (back office di repo `dparagon-new`, `Modules/LocalShop`) mengelola order F&B
  (Jastip) dan barang etalase dari tamu D'Paragon, lewat mini-app pemesanan (`fitur-pemesanan`).
- Setiap order (`LocalShopOrder`) di-assign ke salah satu:
  - `assigned_runner_id` → **Runner**, untuk order tipe **Jastip**
  - `assigned_hk_id` → **HK** (Housekeeper), untuk order tipe **Etalase**
- Saat ini belum ada cara bagi Runner/HK menerima & memproses tugas ini selain lewat back office.
  Task ini perlu masuk ke **MyRDL**, app yang sudah dipakai Runner/HK sehari-hari untuk absen,
  checklist, linen, dll.

## Penempatan di MyRDL

Fitur ini **bukan** entry point baru di home screen. Ia masuk sebagai tile baru di tab
**Utilitas** (`src/screen/dashboard/Aktivitas.js`), mengikuti pola tile-existing seperti
Linen/Reservasi/Breakfast/Pengaduan:

- Tile baru **"Local Shop"** (`DashboardMenu`, icon `bike-fast`/`shopping-outline`) membuka
  `GlobalBottomSheet` berisi 2 sub-menu:
  - **Tugas Jastip** → task list untuk Runner
  - **Tugas Etalase** → task list untuk HK

Di simulasi ini (tanpa auth sungguhan), disediakan role-switcher di atas supaya kedua alur bisa
dipreview bergantian.

## Status lifecycle (sumber: `app/Models/LocalShopOrder.php`)

**Jastip (Runner)** — 4 status:
```
menunggu_konfirmasi → (runner konfirmasi) →
sedang_disiapkan → (runner upload foto belanja di toko) →
proses_pengiriman → (runner upload bukti kirim) →
terkirim
```

**Etalase (HK)** — 2 status:
```
confirmed → (HK upload bukti serah terima) → delivered
```

Setiap task hanya punya **satu tombol aksi utama** yang memajukan status ke tahap berikutnya —
tidak ada multi-aksi per screen, konsisten dengan pola single-primary-CTA di MyRDL.

## Layar (screens)

1. **Role switcher** (khusus simulasi) — pilih preview sebagai Runner atau HK.
2. **Utilitas tab** — tile "Local Shop" baru, badge jumlah task pending, membuka bottom sheet
   2 sub-menu (Tugas Jastip / Tugas Etalase).
3. **Task list** — tab status sesuai `TAB_STATUS_MAP` di `OrderController`
   (menunggu_konfirmasi / sedang_disiapkan / proses_pengiriman / terkirim untuk Runner;
   confirmed / delivered untuk HK). Tiap card: kode order, toko, properti + kamar, jumlah item,
   total.
4. **Task detail** — daftar item, info tamu/kamar, status saat ini, dan tombol aksi utama yang
   memajukan status (termasuk mock upload foto untuk step "upload bukti").
5. **Riwayat** — daftar task yang sudah `terkirim`/`delivered`.

## Tech & styling

- Next.js (App Router) + Tailwind, folder berdiri sendiri: `Absensi/simulation/localshop-tasks/`.
  Tidak terhubung ke build React Native — murni untuk demo/handoff ke dev.
- Layout mobile-only, phone-frame shell (mengikuti pola `fitur-pemesanan/complaint-mobile-sim.html`).
- State mock di client (in-memory / localStorage), tidak ada API call sungguhan.
- Palet warna diambil dari `src/constants/Colors.js` MyRDL asli (Primary `#3EB9EF`,
  background `#F6F6F6`, GreenSoft/RedSoft/YellowSoft untuk status chip), supaya terasa
  seperti bagian dari MyRDL, bukan mockup generik.

## Di luar scope

- Auth/login sungguhan, role-based access (`RuleTypes`) — role "Runner" belum ada di
  `RuleTypes` MyRDL saat ini, jadi definisi role akhir menyusul dari dev.
- API/backend endpoint sungguhan untuk assignment & update status — akan dibuat terpisah oleh
  dev di `Modules/LocalShop` (Laravel).
- Push notification sungguhan — di simulasi cukup direpresentasikan sebagai badge/banner in-app.
