# Spec: Grouping Periode & Detail Item di Tugas Jastip (Runner)

Perluasan atas simulasi `Absensi/simulation/localshop-tasks/` (lihat `DESIGN.md` dan
`docs-plan/2026-08-11-localshop-tasks-simulation.md` untuk konteks awal). Fokus perubahan ini:
runner belum bisa lihat **kapan** (periode/window pengiriman) dan **apa saja** (detail item)
yang harus dikerjakan tanpa membuka tiap task satu-satu.

## Masalah

- List tugas Jastip saat ini flat, tidak dikelompokkan berdasarkan periode pengiriman — runner
  harus buka satu-satu untuk tahu kapan harus kirim.
- Card & detail cuma menampilkan `itemCount` ("3 item"), bukan daftar item aktual — runner tidak
  tahu barang apa yang harus dibeli tanpa asumsi/tanya balik.
- Etalase (HK) memang tidak punya periode pengiriman (konfirmasi user) — jadi perubahan grouping
  ini **khusus role runner**, HK tidak berubah.

## Keputusan desain

1. **Yang ditonjolkan ke runner adalah delivery time window, bukan cutoff time.** Cutoff itu
   business rule back office, bukan informasi yang berguna buat runner di lapangan.
2. **Grouping 2 level: waktu → toko.** Runner kerja per-batch waktu, dan kalau ada >1 order dari
   toko yang sama pada window yang sama, dia bisa sekali jalan belanja untuk semuanya.
3. **Label window pakai jam saja** (`"06:00 – 09:00 WIB"`), tanpa nama periode dari back office
   (mis. "Pengiriman Pagi") — supaya tidak bergantung konsistensi penamaan grup di admin.
4. **Item preview dipotong di card**, daftar lengkap di detail. Card tetap ringkas untuk di-scan
   cepat; detail untuk saat runner benar-benar belanja.
5. Riwayat **tidak** ikut dikelompokkan — begitu task `terkirim`/`delivered`, urgensi waktu tidak
   relevan lagi.

## 1. Data (`lib/types.ts`, `lib/mockData.ts`)

`LocalShopTask` berubah:

- Hapus `itemCount: number`.
- Tambah `items: { name: string; quantity: number }[]` — sumber kebenaran untuk jumlah & isi item
  (jumlah item = `items.length` atau total qty, dihitung saat render, bukan field terpisah).
- Tambah `deliveryWindow: { start: string; end: string } | null` — format 24 jam `"HH:mm"`.
  `null` untuk semua task role `hk` (Etalase tidak punya periode). Wajib diisi untuk task role
  `runner`.

`INITIAL_TASKS` di-update: tiap task Jastip dapat `items` realistis (2-3 item per order) dan
`deliveryWindow` yang bervariasi (mis. `06:00–09:00`, `11:00–13:00`) supaya grouping kelihatan
saat demo. Task Etalase dapat `deliveryWindow: null` dan `items` tetap diisi (barang etalase
juga punya nama item, cuma tidak ada window).

## 2. List Tugas Jastip (`TaskListScreen`, `components/`)

Berlaku hanya saat `role === 'runner'`. Alur render per tab status:

1. Filter task sesuai tab aktif (sama seperti sekarang).
2. Group by `deliveryWindow.start`, urutkan section ascending berdasarkan jam mulai.
3. Di dalam tiap section window, sub-group by `storeName`, urutkan alfabetis.
4. Render: section header window (`"06:00 – 09:00 WIB"`) → sub-header nama toko → `TaskCard`
   per order di bawah toko tersebut.

Contoh:

```
── 06:00 – 09:00 WIB ──
  Warung Bu Tini
  [Card] #ORD-0001  Andi Wijaya · Kamar 204
         2x Nasi Goreng, 1x Es Teh · Rp 85.000

  Campagna
  [Card] #ORD-0002  Sinta Marlina · Kamar 112
         1x Pasta Carbonara · Rp 63.000

── 11:00 – 13:00 WIB ──
  Sate Klathak Pak Jede
  [Card] #ORD-0003  Budi Santoso · Kamar 305
         4x Sate Klathak · Rp 120.000
```

Role `hk` (Etalase) tidak berubah: list tetap flat, tanpa section, `TaskCard` tampil apa adanya
termasuk nama toko di card (karena tidak ada sub-header toko di jalur ini).

Nama toko pada card dihapus di jalur ini karena sudah jadi sub-header (section 3). Hal yang sama
berlaku untuk baris window: karena window sudah tampil sekali di section header `<h2>`, baris
window di tiap card di dalam section itu juga disembunyikan (lihat `showDeliveryWindow` di
section 3) supaya tidak diulang.

## 3. `TaskCard`

Tambah dua prop opsional, keduanya default `true` dan dikontrol oleh pemanggil (bukan oleh
`task.role`), supaya perilaku tetap benar di context manapun kartu ini dipakai:

- `showStoreName?: boolean`
- `showDeliveryWindow?: boolean`

Perilaku:

- Baris item berubah dari `"{itemCount} item"` jadi preview terpotong, mis. `"2x Nasi Goreng, 1x
  Es Teh"`, dipotong + `"dan N lainnya"` kalau kepanjangan. Berlaku untuk semua role.
- Kalau `task.deliveryWindow` tidak null, tampilkan baris window waktu (`"06:00 – 09:00 WIB"`).
  Untuk task `hk` baris ini otomatis tidak muncul karena `deliveryWindow`-nya `null`. Kalau
  `showDeliveryWindow` `false`, baris ini disembunyikan meski `task.deliveryWindow` tidak null
  (dipakai saat window sudah jadi section header, supaya tidak diulang).
- Kalau `showStoreName` `false`, baris nama toko disembunyikan (dipakai saat toko sudah jadi
  sub-header di section 2, supaya tidak diulang).

Pemanggil: `TaskListScreen` untuk role runner mengirim `showStoreName={false}` dan
`showDeliveryWindow={false}` bersamaan di dalam section grouping (karena nama toko dan window
masing-masing sudah tampil sekali sebagai sub-header/section-header di jalur itu). Semua pemakaian
lain (`TaskListScreen` role HK, `RiwayatScreen`, role apapun) memakai default `showStoreName={true}`
dan `showDeliveryWindow={true}`.

## 4. `TaskDetailScreen`

- Kartu info atas: tambah baris window waktu (`"06:00 – 09:00 WIB"`) di bawah nama toko, khusus
  role runner (skip kalau `deliveryWindow` null).
- Baris `"{itemCount} item"` diganti daftar item lengkap, satu baris per item (`"2x Nasi
  Goreng"`, `"1x Es Teh"`, dst). Ini daftar baca saja, **bukan** checklist interaktif.

## 5. `RiwayatScreen`

Tidak berubah — tetap flat list kronologis, `TaskCard` dipakai dengan `showStoreName` default
(`true`), jadi nama toko tetap tampil untuk semua role karena tidak ada sub-header pengelompokan
di riwayat.

## Di luar scope

- Checklist centang per item saat belanja di toko.
- Filter/pencarian toko terpisah dari grouping otomatis.
- Perubahan apapun di sisi HK/Etalase selain tidak menerapkan window (karena back office memang
  tidak punya periode pengiriman untuk Etalase).
- Penamaan periode dari back office (`LocalShopDeliveryPeriodGroup.name`) — tidak dipakai di UI,
  hanya window jam dari `LocalShopDeliverySlot`.
