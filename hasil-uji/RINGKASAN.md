# Ringkasan pengujian SI Warga

Berkas ini dibuat otomatis oleh `npm run test:e2e`. Jangan diedit manual.

Setiap kasus dimulai dari data awal yang bersih, dengan jam aplikasi diatur ke 28 Desember 2026 pukul 09.12 WIB.

## Putaran

| Putaran | Dijalankan | Lulus | Gagal | Durasi | Peramban |
|---|---|---|---|---|---|
| 1 | 28 Desember 2026 pukul 15.54 | 35 dari 35 | 0 | 60 detik | Chromium (Playwright 1.58.2) |
| 2 | 28 Desember 2026 pukul 15.56 | 35 dari 35 | 0 | 60 detik | Chromium (Playwright 1.58.2) |
| 3 | 28 Desember 2026 pukul 16.06 | 35 dari 35 | 0 | 57 detik | Chromium (Playwright 1.58.2) |
| 4 | 28 Desember 2026 pukul 16.24 | 35 dari 35 | 0 | 58 detik | Chromium (Playwright 1.58.2) |
| 5 | 28 Desember 2026 pukul 17.22 | 13 dari 35 | 22 | 123 detik | Chromium (Playwright 1.58.2) |
| 6 | 28 Desember 2026 pukul 17.34 | 35 dari 35 | 0 | 139 detik | Chromium (Playwright 1.58.2) |

## Hasil per kasus

| Kode | Kebutuhan | Jenis | Skenario | Putaran 1 | Putaran 2 | Putaran 3 | Putaran 4 | Putaran 5 | Putaran 6 |
|---|---|---|---|---|---|---|---|---|---|
| TC-01 | FR-01 | Normal | Sekretaris RT masuk dengan nama pengguna dan kata sandi yang benar | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-02 | FR-01 | Input tidak valid | Masuk dengan kata sandi salah | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-03 | FR-02 | Normal | Ketua RT menambah akun untuk Reza Wijaya (peran Warga), lalu akun baru dipakai masuk | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-04 | FR-02 | Alternatif | Ketua RT menonaktifkan akun budi.santoso, lalu Budi mencoba masuk dengan kata sandi benar | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-05 | FR-02 | Normal | Ketua RT mengatur ulang kata sandi dimas.pratama menjadi Dimas2027baru | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-06 | FR-03 | Normal | Sekretaris RT menambah KK 9900000000001151, Blok F No. 40 | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-07 | FR-03 | Input tidak valid | Menyimpan KK dengan nomor 15 digit, lalu dengan nomor 9900000000001003 yang sudah terdaftar | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-08 | FR-04 | Normal | Sekretaris RT menambah data awal warga Lukman Hakim (NIK 9900000000000600) dengan semua kolom wajib terisi | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-09 | FR-04 | Input tidak valid | Menyimpan data warga dengan NIK 15 digit dan nama lengkap kosong | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-10 | FR-04 | Input tidak valid | Menyimpan data warga dengan NIK 9900000000000007 yang sudah dipakai Dimas Pratama | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-11 | FR-05 | Normal | Mencari "Dimas", NIK 9900000000000006, nomor KK 9900000000001001, filter status Pindah, serta filter Menunggu + Perempuan | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-12 | FR-05 | Alternatif | Mencari kata kunci "Zulkarnaen" yang tidak ada pada data | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-13 | FR-06 | Normal | Sekretaris RT mencatat mutasi lahir Kenzo Santoso (KK 9900000000001001) tanpa NIK, tanggal 20-12-2026 | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-14 | FR-06 | Input tidak valid | Mencatat mutasi pindah Agus Setiadi dengan tanggal 15-01-2027 (masa depan) | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-15 | FR-07 | Normal | Sekretaris RT mencatat mutasi pindah Agus Setiadi (26-12-2026), lalu Ketua RT menyetujuinya | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-16 | FR-07 | Input tidak valid | Ketua RT memilih Tolak pada mutasi datang Rina Amelia tanpa mengisi catatan | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-17 | FR-07 | Alternatif | Ketua RT menolak mutasi Rina Amelia dengan catatan, lalu Sekretaris RT mengajukan ulang dengan tanggal datang 03-11-2026 | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-18 | FR-08 | Normal | Membuka laporan Oktober 2026 dan membandingkannya dengan perhitungan manual dari data uji | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-19 | FR-08 | Normal | Mengunduh laporan Oktober 2026 dalam format PDF | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-20 | FR-08 | Alternatif | Membuka laporan November 2026 yang tidak memiliki mutasi disetujui, lalu memeriksa pilihan bulan | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-21 | FR-09 | Normal | Dimas Pratama (Warga) membuka Data KK Saya | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-22 | FR-10 | Normal | Dimas mengajukan perbaikan pekerjaan dirinya menjadi Wiraswasta beserta alasan | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-23 | FR-10 | Input tidak valid | Dimas mengirim pengajuan perbaikan dengan alasan kosong | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-24 | FR-10, NFR-01 | Alternatif | Nilai pilihan anggota diubah lewat alat pengembang menjadi Budi Santoso (KK lain), lalu formulir dikirim | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-25 | FR-11 | Normal | Sekretaris RT menyetujui pengajuan perbaikan pekerjaan Maya Lestari menjadi Pedagang, lalu Dimas memeriksa hasilnya | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-26 | FR-11 | Input tidak valid | Sekretaris RT menolak pengajuan tanpa catatan, lalu menolak dengan catatan | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-27 | FR-12 | Normal | Ketua RT membuka Log Aktivitas setelah masuk | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-28 | NFR-01 | Hak akses | Membuka setiap halaman di luar menu peran lewat URL langsung (21 kombinasi) dan membuka 12 halaman tanpa login | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-29 | NFR-02 | Kinerja | Data warga ditambah menjadi 1.000 baris dummy, lalu dilakukan 20 pencarian nama, NIK, dan nomor KK | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-30 | NFR-03 | Keamanan | Memeriksa isi penyimpanan data setelah login dan setelah akun baru dibuat | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-31 | NFR-03 | Keamanan | Lima kali login gagal untuk sekretaris.rt07, mencoba kata sandi benar 14 menit kemudian, lalu mencoba lagi setelah 15 menit | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-32 | NFR-03 | Keamanan | Ketua RT masuk dan diam 29 menit, lalu mengklik halaman dan diam 31 menit | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-33 | NFR-04 | Privasi | Memeriksa setiap sel NIK dan nomor KK pada daftar Data Warga, Data KK, dan antrean verifikasi | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |
| TC-34 | NFR-05 | Keterlacakan | Menjalankan delapan aksi berurutan: login, tambah KK, ubah warga, catat mutasi, login Ketua, setujui mutasi, login Sekretaris, dan proses pengajuan | Lulus | Lulus | Lulus | Lulus | Lulus | Lulus |
| TC-35 | NFR-07 | Responsif | Membuka halaman utama setiap peran pada lebar 360, 768, 1024, dan 1366 px di Chromium | Lulus | Lulus | Lulus | Lulus | Gagal | Lulus |

## Rincian putaran 6

| Kode | Hasil yang diharapkan | Hasil aktual | Status | Durasi |
|---|---|---|---|---|
| TC-01 | Dasbor terbuka dengan menu Sekretaris RT dan login tercatat di log | Halaman "Dasbor" terbuka; menu: Dasbor, Data KK, Data Warga, Mutasi, Pengajuan Perbaikan, Laporan; log terakhir: Login oleh id_pengguna 2 | Lulus | 2.1 detik |
| TC-02 | Akses ditolak dengan pesan umum yang tidak menyebut kolom yang keliru | Sandi salah: "Nama pengguna atau kata sandi salah."; nama pengguna tidak terdaftar: "Nama pengguna atau kata sandi salah."; tetap di halaman login | Lulus | 2.6 detik |
| TC-03 | Akun tersimpan berstatus Aktif dan dapat masuk ke Data KK Saya | Akun reza.wijaya dibuat. Status akun Aktif, hash diawali $argon2id; login akun baru membuka "Data KK Saya" | Lulus | 9.5 detik |
| TC-04 | Akun nonaktif tidak dapat masuk | "Akun budi.santoso sekarang Nonaktif." Percobaan masuk: "Akun ini tidak aktif. Hubungi Ketua RT." | Lulus | 7.6 detik |
| TC-05 | Kata sandi lama ditolak dan kata sandi baru diterima | Sandi lama: "Nama pengguna atau kata sandi salah."; sandi baru membuka "Data KK Saya" | Lulus | 8.2 detik |
| TC-06 | KK tersimpan dan tampil pada daftar dengan nomor tersamar | "KK 9900********1151 ditambahkan." Daftar menampilkan 1 baris: 9900********1151 Blok F No. 40; jumlah KK 151 | Lulus | 3.2 detik |
| TC-07 | Kedua percobaan ditolak dengan pesan validasi dan tidak tersimpan | Pesan 1: "Nomor KK harus 16 digit angka."; pesan 2: "Nomor KK sudah terdaftar."; jumlah KK tetap 150 | Lulus | 2.3 detik |
| TC-08 | Data tersimpan berstatus Aktif dan tampil pada daftar | "Data Lukman Hakim tersimpan dan tampil pada daftar." Baris daftar: Lukman Hakim \| 9900********0600 \| 9900********1011 \| Blok A No. 1 \| L \| Aktif; jumlah data warga 517 | Lulus | 3.5 detik |
| TC-09 | Kolom ditandai, pesan validasi muncul, dan data tidak tersimpan | Kolom ditandai: f-nama, f-nik; pesan: "NIK harus 16 digit angka." dan "Nama lengkap wajib diisi."; fokus di f-nama; jumlah data tetap 516 | Lulus | 3.6 detik |
| TC-10 | Sistem menolak NIK ganda dan data tidak tersimpan | Pesan: "NIK sudah terdaftar pada data warga lain."; jumlah data tetap 516 | Lulus | 3.2 detik |
| TC-11 | Hanya data yang cocok yang tampil | "Dimas": Dimas Pratama; NIK: Maya Lestari; nomor KK: Budi Santoso, Nadia Santoso, Raka Santoso, Sari Wulandari; Pindah: Andi Nugroho; Menunggu + P: Bayi Kirana, Rina Amelia | Lulus | 7.9 detik |
| TC-12 | Muncul pesan data tidak ditemukan | Pesan: "Data tidak ditemukan."; tabel tidak ditampilkan | Lulus | 2.7 detik |
| TC-13 | Mutasi berstatus Diajukan, warga baru berstatus Menunggu, dan masuk antrean Ketua RT | "Mutasi lahir atas nama Kenzo Santoso tersimpan berstatus Diajukan dan masuk antrean Ketua RT." Status mutasi Diajukan, status warga Menunggu, NIK kosong, antrean Diajukan 3 | Lulus | 4.9 detik |
| TC-14 | Sistem menolak tanggal masa depan dan mutasi tidak tersimpan | Pesan: "Tanggal peristiwa tidak boleh di masa depan."; jumlah mutasi tetap 8 | Lulus | 4.2 detik |
| TC-15 | Status mutasi Disetujui dan status warga menjadi Pindah | "Mutasi pindah Agus Setiadi disetujui. Status warga menjadi Pindah." Mutasi Disetujui oleh id_pengguna 1, status warga Pindah | Lulus | 6.7 detik |
| TC-16 | Tindakan ditolak sistem dan status tetap Diajukan | Pesan: "Catatan wajib diisi jika mutasi ditolak."; status mutasi Diajukan | Lulus | 3.2 detik |
| TC-17 | Mutasi lama Ditolak dan tetap tersimpan, warga tetap Menunggu, mutasi baru berstatus Diajukan | "Mutasi datang Rina Amelia ditolak. Status warga tetap Menunggu." Riwayat mutasi Rina: #8 Ditolak (2026-11-01), #9 Diajukan (2026-11-03); status warga Menunggu | Lulus | 5.5 detik |
| TC-18 | Angka laporan sama dengan perhitungan manual; mutasi Diajukan (Bayi Kirana) tidak dihitung | Laporan: awal 510, lahir +1, datang +3, meninggal −1, pindah −1, akhir 512, L 261, P 251, usia 137/318/57, KK 148. Perhitungan manual sama untuk 12 angka | Lulus | 2.3 detik |
| TC-19 | Berkas PDF terunduh, angkanya sama dengan layar, dan tidak memuat NIK atau nomor KK | Berkas laporan-rt07-2026-10.pdf (8211 byte); warga akhir bulan 512; 12 angka sama dengan layar; tidak ada angka 16 digit maupun awalan 9900 | Lulus | 5.8 detik |
| TC-20 | Laporan tetap tampil dengan mutasi bernilai nol; bulan setelah bulan berjalan tidak tersedia | November: Warga awal bulan 512, Lahir 0, Datang 0, Meninggal 0, Pindah 0, Warga akhir bulan 512; pilihan bulan: Oktober 2026, November 2026, Desember 2026 | Lulus | 2.7 detik |
| TC-21 | Hanya anggota KK sendiri yang tampil; NIK anggota lain tersamar | Baris: Maya Lestari 9900********0006; Dimas Pratama 9900000000000007 | Lulus | 3.2 detik |
| TC-22 | Pengajuan berstatus Diajukan dengan tenggat 3 x 24 jam; data asli belum berubah | Status Diajukan, diajukan 2026-12-28T02:12:01.775Z, tenggat 2026-12-31T02:12:01.775Z (72 jam); pekerjaan di data warga tetap "Pegawai swasta" | Lulus | 4.2 detik |
| TC-23 | Muncul validasi dan pengajuan tidak tersimpan | Pesan: "Alasan wajib diisi."; jumlah pengajuan tetap 1 | Lulus | 2.7 detik |
| TC-24 | Sistem menolak akses dan pengajuan tidak tersimpan | Pesan: "Akses ditolak. Anda hanya dapat mengajukan perbaikan untuk anggota KK sendiri."; jumlah pengajuan tetap 1 | Lulus | 2.5 detik |
| TC-25 | Status Disetujui, data warga berubah, dan warga dapat melihat hasilnya | "Pengajuan disetujui dan data Maya Lestari diperbarui." Pekerjaan Maya di Data KK Saya: Pedagang; status yang dilihat warga: Disetujui | Lulus | 3.4 detik |
| TC-26 | Penolakan tanpa catatan ditolak sistem; penolakan dengan catatan berstatus Ditolak dan catatannya terlihat oleh warga | Tanpa catatan: "Catatan wajib diisi jika pengajuan ditolak." (status Diajukan); dengan catatan: warga melihat status Ditolak dan catatan "Mohon datang membawa keterangan usaha dari kelurahan." | Lulus | 3.8 detik |
| TC-27 | Log memuat waktu, pengguna, aksi, entitas, dan ID entitas tanpa NIK lengkap | Kolom: Waktu, Pengguna, Aksi, Entitas, ID entitas; baris teratas: 28 Des 2026, 09.12 \| ketua.rt07 (Ketua RT) \| Login \| PENGGUNA \| 1; tidak ada angka 16 digit | Lulus | 7.0 detik |
| TC-28 | Semua percobaan lintas peran ditolak; tanpa login selalu diarahkan ke halaman login | 21 dari 21 percobaan lintas peran ditolak; 15 dari 15 halaman sesuai peran tetap terbuka; 12 dari 12 halaman tanpa login diarahkan ke login | Lulus | 17.4 detik |
| TC-29 | Minimal 19 dari 20 pencarian tampil paling lama 2 detik | Jumlah data 1000; 20 dari 20 pencarian ≤ 2 detik; median 228 ms, terlama 328 ms | Lulus | 8.3 detik |
| TC-30 | Semua kata sandi tersimpan sebagai hash Argon2id dan tidak ada kata sandi teks asli | 5 akun, semua hash berformat $argon2id$v=19$m=19456,t=2,p=1; kata sandi teks asli ditemukan: tidak ada | Lulus | 4.1 detik |
| TC-31 | Login dikunci 15 menit; kata sandi benar ditolak selama terkunci dan diterima setelah masa kunci berakhir | Percobaan ke-5: "Login dikunci selama 15 menit karena 5 kali gagal. Coba lagi setelah pukul 09:27."; menit ke-14 dengan sandi benar: "Login untuk akun ini dikunci sementara karena 5 kali gagal. Coba lagi setelah pukul 09:27."; setelah 15 menit: halaman "Dasbor" terbuka | Lulus | 4.3 detik |
| TC-32 | Sesi masih berlaku pada menit ke-29 dan berakhir setelah 30 menit tidak aktif | Menit ke-29: sesi masih aktif; setelah 31 menit tanpa aktivitas: "Sesi berakhir karena tidak aktif selama 30 menit. Silakan masuk kembali." | Lulus | 2.6 detik |
| TC-33 | Semua nomor pada daftar tersamar dengan pola 9900********0001 | 142 sel nomor diperiksa; semua tersamar (contoh: 9900********0181) | Lulus | 5.1 detik |
| TC-34 | Setiap aksi menambah tepat satu baris log, dan log tidak memuat NIK lengkap | Pertambahan log: login +1, tambah KK +1, ubah warga +1, catat mutasi +1, login Ketua +1, setujui mutasi +1, login +1, proses pengajuan +1; log tidak memuat angka 16 digit | Lulus | 10.6 detik |
| TC-35 | Tidak ada gulir horizontal pada semua lebar | 60 dari 60 kombinasi halaman dan lebar tanpa gulir horizontal | Lulus | 10.4 detik |
