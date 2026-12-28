# SI Warga

Sistem Informasi Pengelolaan Data Penduduk Tingkat RT. Tugas besar mata kuliah Sistem Informasi, Kelompok IV, Telkom University Jakarta.

Studi kasusnya RT 07/RW 04 Desa Mekar Harmoni (fiktif). Semua data adalah dummy; NIK dan nomor KK berawalan 99.

Dibuat dengan Next.js, TypeScript, Prisma, SQLite, dan Tailwind CSS.

## Yang diperlukan

- **Node.js LTS** versi 22.12 atau lebih baru.
- **Internet** saat memasang dan membangun aplikasi, untuk mengunduh paket dan fon.
- Ruang kosong sekitar 1 GB.

## Memasang

Jalankan perintah berikut di folder proyek.

1. Pasang paket:

   ```
   npm install
   ```

2. Salin `.env.example` menjadi `.env`:

   ```
   cp .env.example .env
   ```

3. Buat kunci acak, lalu tempelkan hasilnya ke `SESI_RAHASIA` di `.env`:

   ```
   node -p "require('crypto').randomBytes(32).toString('base64url')"
   ```

4. Buat basis data dan isi dengan data dummy awal:

   ```
   npm run db:reset
   ```

## Menjalankan

```
npm run dev
```

Buka http://localhost:3000. Untuk versi yang lebih cepat (produksi), jalankan `npm run build`, lalu `npm start`.

`npm run db:reset` bisa dijalankan kapan saja untuk mengembalikan data ke kondisi awal. **Semua perubahan data akan hilang.** Tombol "Kembalikan data dummy awal" di halaman masuk melakukan hal yang sama.

## Akun uji

| Nama pengguna | Kata sandi | Peran | Nama |
|---|---|---|---|
| `ketua.rt07` | `Ketua#2026` | Ketua RT | Hendra Wijaya |
| `sekretaris.rt07` | `Sekretaris#2026` | Sekretaris RT | Ratna Kusuma |
| `dimas.pratama` | `Warga#2026` | Warga | Dimas Pratama |
| `budi.santoso` | `Warga#2026` | Warga | Budi Santoso |

Lima kali salah kata sandi mengunci akun selama 15 menit. Sesi berakhir setelah 30 menit tanpa aktivitas.

## Menguji

Unduh peramban uji sekali saja:

```
npx playwright install chromium --only-shell
```

| Perintah | Yang dijalankan |
|---|---|
| `npm run test:unit` | Uji unit untuk rekap laporan, penyamaran nomor, dan peta blok |
| `npm run test:e2e` | **Satu putaran resmi**: 35 kasus uji dan uji tambahan, dicatat di `hasil-uji/` |
| `npm run test:e2e -- -g TC-06` | Kasus tertentu saja, tidak dicatat |

- Setiap putaran resmi membuat `hasil-uji/putaran-N/` (berisi `hasil.json` dan tangkapan layar) dan memperbarui `hasil-uji/RINGKASAN.md`. Jangan mengedit isinya secara manual.
- Uji memakai basis data sendiri di `.uji/`, jadi data di `prisma/siwarga.db` tidak berubah.
- Jam aplikasi selama uji diatur ke 28 Desember 2026, sehingga hasilnya sama kapan pun dijalankan.
- Uji memakai 4 server dan 4 peramban sekaligus. Bila RAM komputer 8 GB, tutup dulu aplikasi berat.

## Pengaturan (`.env`)

| Nama | Isi |
|---|---|
| `DATABASE_URL` | `file:./prisma/siwarga.db` untuk SQLite, atau URL PostgreSQL |
| `SESI_RAHASIA` | Penanda tangan cookie sesi, minimal 32 karakter acak. Bila diganti, semua pengguna harus masuk lagi |
| `SIWARGA_DEMO` | `1` menampilkan tombol "Kembalikan data dummy awal" |
| `SIWARGA_MODE_UJI` | Selalu `0`, kecuali saat uji otomatis |

## Memindahkan ke PostgreSQL saat dihosting

SQLite menyimpan data dalam satu berkas. Hosting serverless seperti Vercel, Netlify, dan Cloudflare tidak mempertahankan berkas itu antardeploy, jadi pakailah PostgreSQL (misalnya Neon atau Supabase). Pilihan lain adalah hosting dengan disk tetap, seperti Render, Railway, Fly.io, atau VPS, yang bisa tetap memakai SQLite.

1. Di `prisma/schema.prisma`, ganti `provider = "sqlite"` menjadi `provider = "postgresql"`.
2. Di `.env` atau pengaturan hosting, isi `DATABASE_URL` dengan URL PostgreSQL, misalnya `postgresql://pengguna:sandi@alamat:5432/siwarga`.
3. Buat ulang client dan tabelnya, lalu isi data awal:

   ```
   npx prisma generate
   npm run db:reset
   ```

4. Atur juga di hosting:
   - `SESI_RAHASIA` baru, berbeda dari yang dipakai di komputer lokal.
   - `SIWARGA_DEMO=0`. Bila tetap `1`, **siapa pun yang membuka halaman masuk bisa menghapus semua perubahan data**.
   - `SIWARGA_MODE_UJI=0`.
5. Ganti kata sandi keempat akun uji, karena kata sandinya tertulis di dokumen ini.

Catatan:

- Data lama di SQLite tidak ikut berpindah; `db:reset` mengisi data dummy awal.
- `npm run test:e2e` hanya berjalan dengan SQLite. Kembalikan `provider` sebelum menguji.

## Susunan folder

| Folder | Isi |
|---|---|
| `app/` | Halaman dan server action, satu folder per menu |
| `components/` | Komponen tampilan (`ui/`) dan kerangka halaman (`kerangka/`) |
| `lib/` | Aturan bisnis, validasi, sesi, hak akses, dan rekap laporan |
| `prisma/` | Skema basis data dan pengisi data awal |
| `tests/` | Uji unit dan uji e2e |
| `referensi/` | Data awal dan penomoran rumah yang dibaca pengisi basis data; tidak diubah |
| `perbandingan-figma/` | Tampilan Figma dan aplikasi yang disandingkan |

Keputusan rancangan dan perbedaannya dari prototipe lama tercatat di [RENCANA.md](RENCANA.md).
