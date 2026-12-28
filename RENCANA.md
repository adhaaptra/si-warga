# Rencana Kerja: SI Warga versi Next.js

**Tujuan:** membangun ulang SI Warga dengan perilaku prototipe lama, tampilan Figma, dan basis data sungguhan.

**Arsitektur:** halaman dirender di server dan membaca SQLite lewat Prisma. Semua penulisan lewat server action yang memeriksa peran, memvalidasi, mengubah data, dan mencatat log dalam satu transaksi. Komponen klien hanya untuk bagian yang butuh interaksi (peta blok, pratinjau lembar, pilihan KK, penjaga sesi).

**Spesifikasi:** PROMPT dan prototipe lama (keduanya tidak disertakan di repositori ini). Rencana ini hanya memuat keputusan yang belum tertulis di sana.

---

## 1. Hasil pemeriksaan bahan

| Yang diperiksa | Hasil |
|---|---|
| Jumlah data seed | Cocok: 150 KK, 516 warga (512/2/1/1), 8 mutasi, 4 pengguna, 21 log (+2 dari `dataBaru()` = 23) |
| Komposisi warga aktif | Cocok: 261 L / 251 P; usia 137/318/57 pada akhir Oktober, akhir November, dan 28 Desember 2026; 148 KK |
| `penomoran-rumah.json` | Cocok: 6 blok berisi tepat nomor 1–25; hanya KK 149 pindah blok; 11 nomor skenario tetap |
| Figma | Bisa diakses; ke-20 node sudah dilihat |
| Komputer | Node 24.15, npm 11.12. Drive C: hampir penuh |

Angka laporan Oktober–Desember belum dihitung lewat `rekap()`. Itu dibuktikan dengan uji unit di Tahap 2.

## 2. Keputusan yang perlu Anda ketahui

### Perlu persetujuan Anda

**"Buka KK" untuk Ketua RT.** Bagian 5 PROMPT melarang Ketua RT membuka `/kk/[id]`, tetapi bagian 7 meminta tombol "Buka KK (rincian dalam mode baca)" di dasbor Ketua. **Usulan:** Ketua RT boleh membuka `/kk/[id]` tanpa tombol Ubah. Daftar `/kk`, `/kk/baru`, dan `/kk/[id]/ubah` tetap 403, sehingga hitungan 21 kombinasi di TC-28 tidak berubah.

### Saya putuskan sendiri, silakan dikoreksi

| Hal | Keputusan | Alasan |
|---|---|---|
| Versi Prisma | `prisma` dan `@prisma/client` dikunci di 7.10.1 | `prisma` terbaru (8.0.1) belum punya `@prisma/client` yang setara |
| Halaman 403 | `forbidden()` dengan `experimental.authInterrupts` | Cara resmi Next 16 untuk status 403 di dalam kerangka, tetapi masih eksperimental. Versi Next dikunci |
| Nomor ID baru | `max(id) + 1` di dalam transaksi, seperti `idBaru()` lama | Sama setelah reset, dan aman untuk `id_log` BIGINT serta PostgreSQL |
| Antrean pengambilan ID (Tahap 7) | Di PostgreSQL, `idBaru()` memakai `pg_advisory_xact_lock` | Tanpa itu, transaksi serentak mengambil ID yang sama: 4 dari 20 berhasil, dengan kunci 20 dari 20 |
| Isi cookie sesi (setelah Tahap 7) | Selain `id_pengguna` dan `aktif_pada`, ada sidik pendek dari hash kata sandi | Disetujui: mengatur ulang kata sandi langsung memutus sesi lama, tanpa kolom atau tabel baru |
| Kata kunci pencarian | Disimpan di cookie httpOnly, bukan di URL. Filter, blok, dan halaman tetap di URL | NIK dan nomor KK lengkap tidak masuk riwayat peramban atau log server |
| Pindah ke PostgreSQL | `lib/db.ts` memilih adapter dari awalan `DATABASE_URL` | Prisma 7 mewajibkan adapter; tanpa ini, mengganti `provider` dan URL tidak cukup. Sudah dicoba di PostgreSQL 18 lokal (Tahap 7), belum di layanan hosting |
| Batas panjang kolom | `maxlength` di isian, ditambah pesan baru "Maksimal N karakter." di server | PROMPT mewajibkan batas panjang, tetapi `app-lama.js` tidak punya pesannya |
| Teks yang berbeda | Akses ditolak memakai kalimat PROMPT; placeholder NIK lahir memakai teks `app-lama.js`; jam di pesan kunci dan PDF tetap "17:15" | Mengikuti urutan sumber kebenaran |
| Cap mutasi di antrean | "MENUNGGU" untuk status Diajukan | Mengikuti Figma; nilai di basis data tetap Diajukan |
| Tombol "Desember 2026" di dasbor | Tautan ke laporan bulan berjalan | Sama dengan tombol laporan di dasbor lama |
| Alamat di luar Blok A–F | Tetap diterima dan tampil di Data KK, tetapi tidak di peta. Peta memberi catatan jumlahnya | Alamat berupa teks bebas di aturan lama |
| Rute internal `/sesi` | GET membaca sisa waktu tanpa memperpanjang; POST memperpanjang saat ada klik atau ketikan | Menyamai keluar otomatis di prototipe lama. Bukan halaman dan tidak ada di menu |
| Git | Repositori lokal dibuat setelah Tahap 7, atas permintaan Anda | Supaya bisa diunggah ke GitHub |
| `cacheComponents` dan `partialPrefetching` (Tahap 2) | Dimatikan, padahal bawaan `create-next-app` 16.5 | Kerangka halaman terkirim dengan status 200 sebelum `forbidden()` sempat memberi 403 |
| Isi URL daftar (Tahap 4) | Saringan dan nomor halaman terakhir diingat di cookie `siwarga_tempat_*`, tanpa data warga | Tombol Kembali tidak membuang saringan, sama seperti prototipe lama |
| Pencarian KK dan warga di formulir (Tahap 4) | Kotak pilihan buatan sendiri (`PilihCari`), bukan `<select>` | Figma meminta pilihan yang bisa dicari dengan mengetik; bisa dipakai dengan papan ketik |
| Server menolak pilihan yang tidak ditawarkan (Tahap 4) | KK Nonaktif, warga di bawah 17 tahun, dan nilai di luar pilihan ditolak dengan pesan kolom yang sudah ada | Di prototipe lama aturan ini hanya dijaga daftar pilihannya |
| Versi Playwright (Tahap 3) | 1.58.2, bukan 1.66 | Chromium untuk versi ini sudah terpasang; unduhan versi baru gagal karena drive C: penuh |
| Teks Akses ditolak di ponsel (Tahap 3) | "di bilah bawah" untuk Warga, "di bilah atas" untuk Ketua dan Sekretaris RT | Di bawah 900 px, menu Ketua dan Sekretaris RT memang ada di atas |
| Halaman tidak ditemukan (Tahap 3) | Halaman 404 sederhana berbahasa Indonesia | Bawaan Next berbahasa Inggris |
| Fungsi seed (Tahap 2) | `isiUlang()` ada di `lib/isi-ulang.ts`; `prisma/seed.ts` hanya CLI-nya | Halaman masuk bisa memanggilnya tanpa menjalankan CLI |

### Perbaikan yang Anda setujui

**Salah hitung di `rekap()` lama.** Warga yang lahir atau datang lalu meninggal atau pindah setelah bulan laporan ikut terhitung di bulan itu. Sejak Tahap 3, `lib/rekap.ts` memproses koreksi dari mutasi terbaru ke terlama. Angka data awal tidak berubah.

**Catatan waktu:** mulai Januari 2027, komposisi usia di dasbor bisa bergeser karena usia dihitung per hari ini. Laporan Oktober–Desember 2026 tidak terpengaruh. Uji e2e memakai cookie `siwarga_uji_geser` untuk mengunci tanggal di 28 Desember 2026, jadi hasilnya sama kapan pun dijalankan.

## 3. Versi paket

`next` 16.5.3 · `react` 19 · `typescript` 5 (bawaan `create-next-app`) · `tailwindcss` 4 · `prisma`, `@prisma/client`, `@prisma/adapter-better-sqlite3`, `@prisma/adapter-pg` 7.10.1 · `better-sqlite3` 12 · `@node-rs/argon2` 2 · `jose` 6 · `zod` 4 · `lucide-react` 1 · `jspdf` 4.2.1 · `tsx` 4 (menjalankan seed) · uji: `@playwright/test` 1.58.2, `better-sqlite3` 12 (menyalin templat uji), `vitest` 5

## 4. Struktur folder

```
app/
  layout.tsx, globals.css          fon, token warna dan tipografi
  (publik)/masuk/                  page.tsx, aksi.ts (masuk, keluar, kembalikan data)
  (aplikasi)/
    layout.tsx, forbidden.tsx      kerangka per peran, halaman Akses ditolak
    dasbor/  kk/  warga/  mutasi/  verifikasi/  pengajuan/
    laporan/ (+ [periode]/pdf/route.ts)  akun/  log/
    kk-saya/  ajukan/  status-pengajuan/
      tiap modul: page.tsx per rute, aksi.ts untuk penulisan, komponen khusus modul
  sesi/route.ts
proxy.ts                           cek kedaluwarsa, lalu perbarui aktif_pada
components/ui/                     Tombol, CapStatus, Isian, PilihCari, KartuAngka, PetakRumah,
                                   Tabel, Halaman, TabBlok, Lembar, Spanduk
components/kerangka/               MenuSamping, BilahAtas, BilahTab, TautanMenu, PenjagaSesi
lib/                               db, sesi, akses, waktu, samar, rekap, log, kilat, konstanta, isi-ulang
lib/validasi/                      kk, warga, mutasi, pengajuan, akun
prisma/schema.prisma, prisma/seed.ts, prisma.config.ts
scripts/uji.mjs                    menjalankan satu putaran uji penuh
tests/unit/, tests/e2e/
hasil-uji/                         dibuat otomatis
referensi/                         tidak diubah
```

## 5. Skema

Nama model dan kolom langsung snake_case, persis bagian 3 PROMPT: `kartu_keluarga`, `warga`, `mutasi`, `pengajuan_perbaikan`, `pengguna`, `log_aktivitas`. Tidak ada tabel atau kolom tambahan.

| Jenis kolom | Tipe Prisma | Aturan |
|---|---|---|
| ID | `Int @id`; `id_log` memakai `BigInt @id` | Diisi lewat `idBaru()` |
| CHAR, VARCHAR, TEXT, ENUM | `String` | Panjang dan pilihan ditegakkan zod dengan `lib/konstanta.ts` |
| DATE | `DateTime`, tengah malam UTC | Dibaca dan ditulis sebagai `YYYY-MM-DD` |
| DATETIME | `DateTime`, UTC | Ditampilkan dalam WIB |
| Unik | `no_kk`, `nik`, `username`, `pengguna.id_warga` | `nik` boleh NULL |
| Relasi | Semua FK `onDelete: Restrict` | `mutasi` dan `pengajuan_perbaikan` masing-masing punya dua relasi ke `pengguna` |

## 6. Rute

K = Ketua RT, S = Sekretaris RT, W = Warga. Peran lain mendapat 403; tanpa sesi diarahkan ke `/masuk`.

| Rute | Peran | Server action atau keluaran |
|---|---|---|
| `/masuk` | publik | `masuk`, `kembalikanData` (hanya bila `SIWARGA_DEMO=1`) |
| `/dasbor` | K, S | baca |
| `/kk`, `/kk/baru`, `/kk/[id]/ubah` | S | `simpanKK` |
| `/kk/[id]` | S, **K baca saja (usulan)** | baca |
| `/warga`, `/warga/[id]` | K baca saja, S | baca |
| `/warga/baru`, `/warga/[id]/ubah` | S | `simpanWarga` |
| `/mutasi?jenis=`, `/mutasi/riwayat`, `/mutasi/[id]/ulang` | S | `ajukanMutasi` |
| `/verifikasi?id=` | K | `putuskanMutasi` |
| `/pengajuan?id=` | S | `putuskanPengajuan` |
| `/laporan?bulan=`, `/laporan/[yyyy-mm]/pdf` | K, S | PDF; periode tidak valid atau belum tiba → 404 |
| `/akun`, `/akun/baru`, `/akun/[id]/sandi` | K | `tambahAkun`, `ubahStatusAkun`, `aturUlangSandi` |
| `/log?aksi=&hal=` | K | baca |
| `/kk-saya`, `/ajukan`, `/status-pengajuan` | W | `kirimPengajuan` |

## 7. Antarmuka bersama

```ts
// lib/waktu.ts
jam(geser?: string): Date                 // dipakai proxy; geser diabaikan bila SIWARGA_MODE_UJI ≠ 1
sekarang(): Promise<Date>                 // membaca cookie, lalu memanggil jam()
tglWib(d: Date): string                   // 'YYYY-MM-DD'
// lib/akses.ts
wajibPeran(peran: Peran[]): Promise<PenggunaAktif>   // redirect ke /masuk atau forbidden()
beranda(peran: Peran): '/dasbor' | '/kk-saya'
// lib/db.ts, lib/log.ts
idBaru(tx: Tx, tabel: NamaTabel): Promise<number>
catatLog(tx: Tx, log: { id_pengguna: number; aksi: Aksi; entitas: Entitas; id_entitas: number; waktu: Date }): Promise<void>
// lib/samar.ts, lib/rekap.ts: fungsi murni
samar(nomor: string | null): string
usia(lahir: string, acuan: string): number
rekap(data: DataRekap, tahun: number, bulan: number, hariIni: string): Rekap
daftarBulan(hariIni: string): { y: number; m: number }[]
// hasil semua server action formulir
type HasilAksi = { galat?: Record<string, string>; pesan?: string; nilai?: Record<string, string> }
```

Daftar warga dan KK disaring dan diurutkan di memori server, sama seperti prototipe lama (`localeCompare` 'id'). Ini cukup untuk skala satu RT dan tetap sama saat pindah ke PostgreSQL.

## 8. Tahap kerja

Setiap modul dimulai dari ujinya, lalu kodenya. Tahap 1 adalah rencana ini.

### Tahap 2: Kerangka proyek, skema, dan seed (selesai 28 Desember 2026)
- [x] Buat proyek Next.js di folder sementara (nama folder "SISTEM INFORMASI" tidak sah sebagai nama paket), lalu pindahkan ke sini. Pasang paket bagian 3.
- [x] Tulis `schema.prisma`, `lib/db.ts`, `lib/konstanta.ts`, `lib/waktu.ts`, `.env.example`.
- [x] Tulis uji unit dan pastikan gagal dulu: `samar()` (NIK biasa, NIK kosong) dan `rekap()` Oktober–Desember 2026 dengan waktu dibekukan di 28 Desember 2026.
- [x] Tulis `lib/samar.ts` dan `lib/rekap.ts` sampai uji lulus.
- [x] Tulis `prisma/seed.ts` dengan `isiUlang(db, waktu)`, dipakai `npm run db:reset` dan tombol di halaman masuk.
- **Gerbang:** tabel perbandingan seluruh angka bagian 4 PROMPT dengan isi basis data, hash keempat akun terverifikasi, dan uji unit lulus.

### Tahap 3: Masuk, sesi, dan kerangka per peran (selesai 28 Desember 2026)
- [x] Siapkan Playwright: basis data templat dan 4 server uji paralel, masing-masing dengan basis datanya sendiri. Tiap kasus dimulai dengan menyalin isi templat dalam satu transaksi, karena di Windows berkas SQLite yang sedang dibuka tidak bisa ditimpa.
- [x] Tulis TC-01, 02, 28, 31, 32 dan pastikan gagal dulu.
- [x] Token Figma di `globals.css`, tiga fon, komponen `Tombol`, `Isian`, `Spanduk`, `CapStatus`.
- [x] `lib/sesi.ts`, `proxy.ts`, `/sesi`, `PenjagaSesi`, `lib/akses.ts`, halaman masuk, kerangka, dan `forbidden.tsx`.
- [x] Rute yang modulnya belum jadi diberi halaman kosong dengan `wajibPeran`, supaya TC-28 sudah bermakna.
- **Gerbang:** kelima TC lulus, status HTTP 403 diperiksa langsung, dan tinjauan keamanan bagian login.

### Tahap 4: Fitur per modul (selesai 28 Desember 2026)
Laporan singkat diberikan setelah tiap modul. Persetujuan diminta sekali di akhir tahap.

| Urutan | Modul | Uji |
|---|---|---|
| 4.1 | Data KK, tab blok, paginasi | TC-06, 07 |
| 4.2 | Data Warga, pencarian, formulir | TC-08 – 12, 29 |
| 4.3 | Mutasi: catat, riwayat, ajukan ulang, pratinjau lembar | TC-13, 14 |
| 4.4 | Verifikasi mutasi, cap, "Selesai hari ini" | TC-15 – 17, 33 |
| 4.5 | Pengajuan perbaikan: Warga dan Sekretaris RT, KK Saya | TC-21 – 26 |
| 4.6 | Laporan dan PDF | TC-18 – 20 |
| 4.7 | Dasbor dan peta blok | angka seed, papan ketik, KK baru di Blok F No. 40 |
| 4.8 | Akun pengguna | TC-03 – 05, 30 |
| 4.9 | Log aktivitas | TC-27, 34 |

### Tahap 5: Penyelarasan dengan Figma dan responsif (selesai 28 Desember 2026)
- [x] Bandingkan tiap layar dengan tangkapan Figma pada 1440 px (390 px untuk layar Warga), lalu perbaiki selisihnya.
- [x] Periksa layar yang tidak digambar, keadaan kosong, `prefers-reduced-motion`, dan TC-35.
- **Gerbang:** pasangan gambar Figma dan aplikasi per layar, beserta selisih yang tersisa.

Pasangan gambar ada di `perbandingan-figma/`. Selisih yang sengaja dibiarkan:

| Layar | Selisih | Alasan |
|---|---|---|
| Semua yang memakai ikon rumah-plus | Tanda plus di kanan bawah, di Figma di kanan atas | Bentuk ikon Lucide berubah di versi yang terpasang |
| Verifikasi disetujui | Cap tampil utuh, di Figma terpotong di bagian bawah | Pemotongan di Figma tampak seperti kekeliruan bingkai |
| Data KK, Data Warga | Tombol Sebelumnya redup di halaman pertama | Tombolnya memang tidak bisa dipakai, seperti prototipe lama |
| Semua tabel | Lebar kolom mengikuti isi, jadi bergeser beberapa piksel | Supaya nama panjang dan layar sempit tetap muat |
| Akses ditolak, isian NIK dan pencarian | Kalimat berbeda | Mengikuti PROMPT dan `app-lama.js` |
| Isian tanggal | Ada ikon kalender peramban | PROMPT meminta pemilih tanggal bawaan |

### Tahap 6: Pengujian penuh (selesai 28 Desember 2026)
- [x] `npm run test:e2e` membangun aplikasi, menjalankan 34 kasus secara paralel, lalu TC-29 sendirian supaya ukuran waktunya tidak terganggu.
- [x] Hasil tiap putaran penuh ditulis otomatis ke `hasil-uji/putaran-N/` dan `RINGKASAN.md`, termasuk putaran yang gagal. Uji satuan selama pengembangan tidak dihitung sebagai putaran.
- [x] Bila ada yang gagal, perbaiki penyebabnya dan jalankan putaran baru.
- **Gerbang:** 35/35 lulus dan laporan semua putaran.

Putaran 1 dan 2 sama-sama 35/35. Putaran 2 dijalankan untuk menambah gambar bukti TC-28 dan TC-35, bukan karena ada yang gagal. Kegagalan selama pengembangan (Tahap 3–5) sudah diperbaiki sebelum putaran 1 dan tidak dihitung sebagai putaran.

### Tahap 7: README dan pemeriksaan akhir (selesai 28 Desember 2026)
- [x] `README.md` sesuai bagian 10 PROMPT, termasuk menyalin `.env.example` dan mengunduh peramban Playwright.
- [x] Coba langkah README dari salinan folder yang bersih; `npm run build` tanpa galat; tinjauan kode akhir.

Putaran 3 (35/35) dijalankan setelah perbaikan dari tinjauan terakhir. Putaran 4 (35/35) dijalankan setelah sesi diikat ke kata sandi akun, dan memakai kode akhir.

## 9. Fokus pemeriksaan

Lima hal ini tidak tercakup di 35 kasus uji, tetapi paling mungkin mengganggu pengguna. Ujinya ditaruh di `tests/e2e/tambahan.spec.ts` dan tidak dihitung dalam 35 kasus.

| Kondisi | Yang diharapkan | Tahap |
|---|---|---|
| Next memuat halaman di latar belakang (prefetch) atau tab lain memeriksa sesi | `aktif_pada` tidak diperbarui, sehingga sesi tetap berakhir setelah 30 menit | 3 |
| Pengguna keluar bersamaan dengan perpanjangan sesi oleh proxy | Cookie sesi benar-benar terhapus | 3 |
| Validasi gagal, lalu React mengosongkan formulir | Semua isian, termasuk pilihan, tetap terisi | 4.1 |
| Dua tab memutuskan mutasi atau pengajuan yang sama | Hanya keputusan pertama berlaku dan hanya satu log tercatat | 4.4, 4.5 |
| Nomor rumah "12A" atau alamat "Jl. Melati" | Daftar dan peta tetap tampil dan urut | 4.7 |

## 10. Batasan yang diketahui

- Tanpa tabel sesi, cookie yang sempat disalin orang lain tetap berlaku setelah pengguna keluar, selama terus dipakai dan tidak menganggur lebih dari 30 menit. Menonaktifkan akun atau mengatur ulang kata sandinya langsung memutusnya.
- Fon Google diunduh saat aplikasi dibangun, jadi proses itu memerlukan internet.
