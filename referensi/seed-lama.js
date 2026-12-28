/* SI Warga - data dummy awal.
   Semua nama, NIK (awalan 99), dan nomor KK (awalan 99) adalah fiktif.
   Komposisi mengikuti profil simulasi RT 07/RW 04 per 31 Oktober 2026:
   148 KK, 512 warga aktif (261 L, 251 P), usia 0-17: 137, 18-59: 318, 60+: 57. */
(function (root) {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const LAKI = ['Agus', 'Ahmad', 'Arif', 'Asep', 'Bambang', 'Bayu', 'Dedi', 'Deni', 'Dian', 'Eko', 'Fajar', 'Farhan', 'Gilang', 'Hadi', 'Hendro', 'Irfan', 'Iwan', 'Joko', 'Kurnia', 'Lukman', 'Made', 'Mulyadi', 'Nanda', 'Nur', 'Oki', 'Pandu', 'Rahmat', 'Rendi', 'Rudi', 'Sandi', 'Setiawan', 'Taufik', 'Teguh', 'Ujang', 'Wahyu', 'Yogi', 'Yudi', 'Zainal', 'Galih', 'Hilman'];
  const PEREMPUAN = ['Ani', 'Ayu', 'Citra', 'Dewi', 'Dina', 'Eka', 'Euis', 'Fitri', 'Gita', 'Hana', 'Indah', 'Intan', 'Lina', 'Lilis', 'Mega', 'Nina', 'Nurul', 'Oktavia', 'Putri', 'Rani', 'Ratih', 'Rini', 'Sinta', 'Siti', 'Tari', 'Tuti', 'Utami', 'Vina', 'Wati', 'Widya', 'Yanti', 'Yuli', 'Zahra', 'Nisa', 'Laras', 'Mira', 'Salsa', 'Anisa', 'Desi'];
  const MARGA = ['Saputra', 'Hidayat', 'Kurniawan', 'Permana', 'Setiadi', 'Gunawan', 'Wibowo', 'Santoso', 'Nugraha', 'Pratama', 'Ramadhan', 'Firmansyah', 'Maulana', 'Suryana', 'Hermawan', 'Sutisna', 'Wijaya', 'Purnama'];
  const NAMA_P = ['Rahayu', 'Lestari', 'Puspita', 'Anggraini', 'Wulandari', 'Kusumawati', 'Handayani', 'Safitri', 'Rahmawati', 'Maharani', 'Pertiwi', 'Susanti'];
  const KOTA = ['Bandung', 'Bogor', 'Jakarta', 'Cianjur', 'Sukabumi', 'Garut', 'Tasikmalaya', 'Bekasi', 'Karawang', 'Purwakarta', 'Subang', 'Majalengka', 'Semarang', 'Surabaya', 'Yogyakarta', 'Cirebon'];
  const KERJA = ['Karyawan swasta', 'Wiraswasta', 'Pedagang', 'Buruh harian', 'Guru', 'Pegawai negeri', 'Pengemudi', 'Petani', 'Perawat', 'Mengurus rumah tangga'];

  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function tgl(y, m, d) { return y + '-' + pad(m, 2) + '-' + pad(d, 2); }

  function buat() {
    const r = rng(20261031);
    const pick = a => a[Math.floor(r() * a.length)];
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    // Bulan lahir dibatasi Januari-Oktober agar kelompok usia sama pada Oktober-Desember 2026.
    const lahirUsia = (min, max) => tgl(2026 - int(min, max) - 1, int(1, 10), int(1, 28));

    const kk = [], warga = [];
    let nikNo = 10;
    const nextNik = () => '99' + pad(nikNo++, 14);
    const blok = ['A', 'B', 'C', 'D', 'E', 'F'];

    function tambahKK(id, alamat, nomor, status, dibuat) {
      const row = { id_kk: id, no_kk: '990000000000' + (1000 + id), alamat: alamat, nomor_rumah: nomor, status_kk: status || 'Aktif', dibuat_pada: dibuat || '2026-09-20T09:00' };
      kk.push(row); return row;
    }
    function tambahWarga(o) {
      const row = Object.assign({
        id_warga: warga.length + 1, nik: null, tempat_lahir: pick(KOTA), status_perkawinan: 'Belum kawin',
        pekerjaan: '', no_hp: '', status_warga: 'Aktif', dibuat_pada: '2026-09-20T09:00'
      }, o);
      if (row.nik === undefined) row.nik = null;
      warga.push(row); return row;
    }
    const W = (id_kk, nik, nama, jk, lahir, hub, extra) => tambahWarga(Object.assign({ id_kk: id_kk, nik: nik, nama_lengkap: nama, jenis_kelamin: jk, tanggal_lahir: lahir, hubungan_keluarga: hub }, extra || {}));

    // KK dan warga yang disebut dalam laporan (Lampiran A)
    tambahKK(1, 'Blok A', '5');
    W(1, '9900000000000001', 'Budi Santoso', 'L', '1980-03-12', 'Kepala Keluarga', { tempat_lahir: 'Bandung', status_perkawinan: 'Kawin', pekerjaan: 'Karyawan swasta' });
    W(1, '9900000000000002', 'Sari Wulandari', 'P', '1983-07-25', 'Istri', { tempat_lahir: 'Garut', status_perkawinan: 'Kawin', pekerjaan: 'Guru' });
    W(1, '9900000000000003', 'Raka Santoso', 'L', '2012-01-09', 'Anak', { tempat_lahir: 'Bandung', pekerjaan: 'Pelajar' });
    W(1, '9900000000000004', 'Nadia Santoso', 'P', '2016-04-20', 'Anak', { tempat_lahir: 'Bandung', pekerjaan: 'Pelajar' });
    tambahKK(2, 'Blok A', '9', 'Nonaktif');
    W(2, '9900000000000005', 'Andi Nugroho', 'L', '1975-11-30', 'Kepala Keluarga', { tempat_lahir: 'Semarang', status_perkawinan: 'Cerai hidup', pekerjaan: 'Wiraswasta', status_warga: 'Pindah' });
    tambahKK(3, 'Blok C', '12');
    W(3, '9900000000000006', 'Maya Lestari', 'P', '1970-05-18', 'Kepala Keluarga', { tempat_lahir: 'Cianjur', status_perkawinan: 'Cerai mati', pekerjaan: 'Mengurus rumah tangga' });
    W(3, '9900000000000007', 'Dimas Pratama', 'L', '1999-02-02', 'Anak', { tempat_lahir: 'Cianjur', pekerjaan: 'Pegawai swasta' });
    tambahKK(4, 'Blok B', '3');
    W(4, '9900000000000008', 'Intan Permata', 'P', '1996-06-14', 'Istri', { tempat_lahir: 'Bogor', status_perkawinan: 'Kawin', pekerjaan: 'Perawat' });
    W(4, nextNik(), 'Fajar Ramadhan', 'L', '1994-02-21', 'Kepala Keluarga', { tempat_lahir: 'Bogor', status_perkawinan: 'Kawin', pekerjaan: 'Pengemudi' });
    W(4, null, 'Bayi Kirana', 'P', '2026-10-30', 'Anak', { tempat_lahir: 'Bogor', status_warga: 'Menunggu', dibuat_pada: '2026-10-31T19:10' });
    tambahKK(5, 'Blok F', '21', 'Aktif', '2026-11-02T08:40');
    W(5, '9900000000000009', 'Rina Amelia', 'P', '1995-08-14', 'Kepala Keluarga', { tempat_lahir: 'Surabaya', pekerjaan: 'Karyawan swasta', status_warga: 'Menunggu', dibuat_pada: '2026-11-02T08:45' });
    tambahKK(6, 'Blok B', '1');
    W(6, nextNik(), 'Hendra Wijaya', 'L', '1972-04-03', 'Kepala Keluarga', { tempat_lahir: 'Bandung', status_perkawinan: 'Kawin', pekerjaan: 'Karyawan swasta' });
    W(6, nextNik(), 'Wulan Sari', 'P', '1975-09-17', 'Istri', { tempat_lahir: 'Sumedang', status_perkawinan: 'Kawin', pekerjaan: 'Wiraswasta' });
    W(6, nextNik(), 'Reza Wijaya', 'L', '2005-01-26', 'Anak', { tempat_lahir: 'Bandung', pekerjaan: 'Mahasiswa' });
    W(6, nextNik(), 'Salma Wijaya', 'P', '2010-03-08', 'Anak', { tempat_lahir: 'Bandung', pekerjaan: 'Pelajar' });
    tambahKK(7, 'Blok D', '7');
    W(7, nextNik(), 'Yusuf Hakim', 'L', '1985-08-30', 'Kepala Keluarga', { tempat_lahir: 'Cirebon', status_perkawinan: 'Kawin', pekerjaan: 'Pegawai negeri' });
    W(7, nextNik(), 'Ratna Kusuma', 'P', '1988-02-11', 'Istri', { tempat_lahir: 'Bandung', status_perkawinan: 'Kawin', pekerjaan: 'Karyawan swasta' });
    W(7, nextNik(), 'Aira Hakim', 'P', '2015-10-05', 'Anak', { tempat_lahir: 'Bandung', pekerjaan: 'Pelajar' });
    tambahKK(8, 'Blok E', '16');
    W(8, nextNik(), 'Galang Saputra', 'L', '1996-07-19', 'Kepala Keluarga', { tempat_lahir: 'Karawang', status_perkawinan: 'Kawin', pekerjaan: 'Buruh harian' });
    W(8, nextNik(), 'Melati Ayu', 'P', '1998-05-02', 'Istri', { tempat_lahir: 'Karawang', status_perkawinan: 'Kawin', pekerjaan: 'Pedagang' });
    W(8, null, 'Arka Saputra', 'L', '2026-10-12', 'Anak', { tempat_lahir: 'Karawang', dibuat_pada: '2026-10-12T20:15' });
    tambahKK(9, 'Blok C', '4');
    W(9, nextNik(), 'Sri Lestari', 'P', '1959-06-22', 'Kepala Keluarga', { tempat_lahir: 'Garut', status_perkawinan: 'Cerai mati', pekerjaan: 'Tidak bekerja' });
    W(9, nextNik(), 'Agus Setiadi', 'L', '1988-03-15', 'Anak', { tempat_lahir: 'Garut', pekerjaan: 'Wiraswasta' });
    tambahKK(10, 'Blok D', '11');
    W(10, nextNik(), 'Slamet Riyadi', 'L', '1970-01-28', 'Kepala Keluarga', { tempat_lahir: 'Yogyakarta', status_perkawinan: 'Kawin', pekerjaan: 'Pedagang' });
    W(10, nextNik(), 'Endang Rahayu', 'P', '1972-09-09', 'Istri', { tempat_lahir: 'Yogyakarta', status_perkawinan: 'Kawin', pekerjaan: 'Mengurus rumah tangga' });
    W(10, nextNik(), 'Karto Wiyono', 'L', '1938-05-01', 'Lainnya', { tempat_lahir: 'Yogyakarta', status_perkawinan: 'Cerai mati', pekerjaan: 'Tidak bekerja', status_warga: 'Meninggal' });

    // KK yang dibangkitkan: 139 KK, 487 warga aktif
    const rumah = [];
    for (let i = 0; i < 139; i++) rumah.push({ id: 11 + i, anggota: [] });
    rumah.forEach((h, i) => tambahKK(h.id, 'Blok ' + blok[i % 6], String(30 + Math.floor(i / 6))));

    const L = (usia) => ({ jk: 'L', usia: usia }), P = (usia) => ({ jk: 'P', usia: usia });
    // 20 KK lansia berpasangan, 8 KK lansia tunggal
    for (let i = 0; i < 20; i++) rumah[i].anggota.push(Object.assign(L('lansia'), { hub: 'Kepala Keluarga', kawin: 'Kawin' }), Object.assign(P('lansia'), { hub: 'Istri', kawin: 'Kawin' }));
    for (let i = 20; i < 28; i++) rumah[i].anggota.push(Object.assign(P('lansia'), { hub: 'Kepala Keluarga', kawin: 'Cerai mati' }));
    // 111 KK keluarga: 95 pasangan, 9 laki-laki tunggal, 7 perempuan tunggal
    for (let i = 28; i < 123; i++) rumah[i].anggota.push(Object.assign(L('dewasa'), { hub: 'Kepala Keluarga', kawin: 'Kawin' }), Object.assign(P('dewasa'), { hub: 'Istri', kawin: 'Kawin' }));
    for (let i = 123; i < 132; i++) rumah[i].anggota.push(Object.assign(L('dewasa'), { hub: 'Kepala Keluarga', kawin: i % 2 ? 'Belum kawin' : 'Cerai hidup' }));
    for (let i = 132; i < 139; i++) rumah[i].anggota.push(Object.assign(P('dewasa'), { hub: 'Kepala Keluarga', kawin: 'Cerai hidup' }));
    const keluarga = rumah.slice(28);
    const pasangan = rumah.slice(28, 123);
    const isi = (arr, list) => list.forEach(a => arr[Math.floor(r() * arr.length)].anggota.push(a));
    const lainnya = [];
    for (let i = 0; i < 4; i++) lainnya.push(Object.assign(L('lansia'), { hub: 'Lainnya', kawin: 'Cerai mati' }), Object.assign(P('lansia'), { hub: 'Lainnya', kawin: 'Cerai mati' }));
    lainnya.forEach((a, i) => pasangan[i * 11].anggota.push(a));
    const anakDewasa = [], anak = [];
    for (let i = 0; i < 50; i++) anakDewasa.push(Object.assign(L('muda'), { hub: 'Anak' }));
    for (let i = 0; i < 44; i++) anakDewasa.push(Object.assign(P('muda'), { hub: 'Anak' }));
    for (let i = 0; i < 70; i++) anak.push(Object.assign(L('anak'), { hub: 'Anak' }));
    for (let i = 0; i < 61; i++) anak.push(Object.assign(P('anak'), { hub: 'Anak' }));
    isi(pasangan, anakDewasa);
    isi(keluarga, anak);

    const usiaPada = b => { const [y, m, d] = b.split('-').map(Number); let a = 2026 - y; if (10 < m || (10 === m && 31 < d)) a--; return a; };
    const rentang = { lansia: [60, 84], dewasa: [24, 58], muda: [18, 26], anak: [0, 16] };
    const dipakai = new Set(warga.map(w => w.nama_lengkap));
    rumah.forEach(h => {
      const punyaDewasaMuda = h.anggota.some(a => a.usia === 'muda');
      const marga = pick(MARGA);
      let tahunKepala = null;
      h.anggota.forEach(a => {
        let lahir;
        if (a.hub === 'Istri' && tahunKepala) {
          const [mn, mx] = rentang[a.usia];
          let u = 2026 - tahunKepala - int(0, 5);
          u = Math.max(mn, Math.min(mx, u));
          lahir = tgl(2026 - u - 1, int(1, 10), int(1, 28));
        } else if (a.usia === 'dewasa' && punyaDewasaMuda) lahir = lahirUsia(45, 58);
        else lahir = lahirUsia(rentang[a.usia][0], rentang[a.usia][1]);
        if (a.hub === 'Kepala Keluarga') tahunKepala = Number(lahir.slice(0, 4));
        let nama;
        do {
          const depan = a.jk === 'L' ? pick(LAKI) : pick(PEREMPUAN);
          const belakang = a.jk === 'L' ? marga : (a.hub === 'Anak' && r() < 0.6 ? marga : pick(NAMA_P));
          nama = depan + ' ' + belakang;
        } while (dipakai.has(nama));
        dipakai.add(nama);
        const kerja = a.usia === 'anak' ? (lahir > '2021' ? 'Belum bekerja' : 'Pelajar') : a.usia === 'lansia' ? pick(['Pensiunan', 'Tidak bekerja', 'Pedagang']) : a.usia === 'muda' ? pick(['Mahasiswa', 'Karyawan swasta', 'Belum bekerja', 'Wiraswasta']) : pick(KERJA);
        W(h.id, nextNik(), nama, a.jk, lahir, a.hub, { status_perkawinan: a.kawin || 'Belum kawin', pekerjaan: kerja });
      });
    });

    // Warga datang Oktober 2026 dengan KK baru
    tambahKK(150, 'Blok F', '18', 'Aktif', '2026-10-20T10:05');
    const d1 = W(150, nextNik(), 'Rizky Hidayat', 'L', '1990-04-12', 'Kepala Keluarga', { tempat_lahir: 'Bekasi', status_perkawinan: 'Kawin', pekerjaan: 'Karyawan swasta', dibuat_pada: '2026-10-20T10:10' });
    const d2 = W(150, nextNik(), 'Putri Nuraini', 'P', '1992-02-27', 'Istri', { tempat_lahir: 'Bekasi', status_perkawinan: 'Kawin', pekerjaan: 'Wiraswasta', dibuat_pada: '2026-10-20T10:14' });
    const d3 = W(150, nextNik(), 'Alif Hidayat', 'L', '2019-06-03', 'Anak', { tempat_lahir: 'Bekasi', pekerjaan: 'Pelajar', dibuat_pada: '2026-10-20T10:17' });

    const id = n => warga.find(w => w.nama_lengkap === n).id_warga;
    const mutasi = [];
    const M = (idw, jenis, tanggal, ket, status, dibuat, diverif, catatan) => mutasi.push({
      id_mutasi: mutasi.length + 1, id_warga: idw, id_pencatat: 2, id_verifikator: status === 'Diajukan' ? null : 1,
      jenis_mutasi: jenis, tanggal_peristiwa: tanggal, keterangan: ket, status_verifikasi: status,
      catatan_verifikasi: catatan || '', dibuat_pada: dibuat, diverifikasi_pada: diverif || null
    });
    M(id('Andi Nugroho'), 'Pindah', '2026-10-05', 'Pindah ke Kota Bandung', 'Disetujui', '2026-10-05T19:30', '2026-10-06T07:10');
    M(id('Karto Wiyono'), 'Meninggal', '2026-10-08', 'Surat keterangan kematian dari rumah sakit sudah diperiksa', 'Disetujui', '2026-10-08T16:20', '2026-10-08T20:05');
    M(id('Arka Saputra'), 'Lahir', '2026-10-12', 'Surat keterangan lahir sudah diperiksa', 'Disetujui', '2026-10-12T20:15', '2026-10-13T06:45');
    M(d1.id_warga, 'Datang', '2026-10-20', 'Datang dari Kota Bekasi', 'Disetujui', '2026-10-20T10:10', '2026-10-21T19:00');
    M(d2.id_warga, 'Datang', '2026-10-20', 'Datang dari Kota Bekasi', 'Disetujui', '2026-10-20T10:14', '2026-10-21T19:01');
    M(d3.id_warga, 'Datang', '2026-10-20', 'Datang dari Kota Bekasi', 'Disetujui', '2026-10-20T10:17', '2026-10-21T19:02');
    M(id('Bayi Kirana'), 'Lahir', '2026-10-30', 'Surat keterangan lahir sudah diperiksa', 'Diajukan', '2026-10-31T19:10');
    M(id('Rina Amelia'), 'Datang', '2026-11-01', 'Datang dari Kota Surabaya, surat pindah sudah diperiksa', 'Diajukan', '2026-11-02T08:45');

    const pengguna = [
      { id_pengguna: 1, id_warga: id('Hendra Wijaya'), username: 'ketua.rt07', peran: 'Ketua RT', status_akun: 'Aktif', gagal_login: 0, dikunci_sampai: null, dibuat_pada: '2026-09-18T08:00' },
      { id_pengguna: 2, id_warga: id('Ratna Kusuma'), username: 'sekretaris.rt07', peran: 'Sekretaris RT', status_akun: 'Aktif', gagal_login: 0, dikunci_sampai: null, dibuat_pada: '2026-09-18T08:05' },
      { id_pengguna: 3, id_warga: id('Dimas Pratama'), username: 'dimas.pratama', peran: 'Warga', status_akun: 'Aktif', gagal_login: 0, dikunci_sampai: null, dibuat_pada: '2026-09-28T19:00' },
      { id_pengguna: 4, id_warga: id('Budi Santoso'), username: 'budi.santoso', peran: 'Warga', status_akun: 'Aktif', gagal_login: 0, dikunci_sampai: null, dibuat_pada: '2026-09-28T19:05' }
    ];

    const log = [];
    const G = (u, aksi, ent, idEnt, waktu) => log.push({ id_log: log.length + 1, id_pengguna: u, aksi: aksi, entitas: ent, id_entitas: idEnt, waktu: waktu });
    G(1, 'Tambah', 'PENGGUNA', 3, '2026-09-28T19:00');
    G(1, 'Tambah', 'PENGGUNA', 4, '2026-09-28T19:05');
    G(2, 'Login', 'PENGGUNA', 2, '2026-10-05T19:25');
    G(2, 'Tambah', 'MUTASI', 1, '2026-10-05T19:30');
    G(1, 'Login', 'PENGGUNA', 1, '2026-10-06T07:05');
    G(1, 'Setujui', 'MUTASI', 1, '2026-10-06T07:10');
    G(2, 'Tambah', 'MUTASI', 2, '2026-10-08T16:20');
    G(1, 'Setujui', 'MUTASI', 2, '2026-10-08T20:05');
    G(2, 'Tambah', 'MUTASI', 3, '2026-10-12T20:15');
    G(1, 'Setujui', 'MUTASI', 3, '2026-10-13T06:45');
    G(2, 'Tambah', 'KARTU_KELUARGA', 150, '2026-10-20T10:05');
    G(2, 'Tambah', 'MUTASI', 4, '2026-10-20T10:10');
    G(2, 'Tambah', 'MUTASI', 5, '2026-10-20T10:14');
    G(2, 'Tambah', 'MUTASI', 6, '2026-10-20T10:17');
    G(1, 'Setujui', 'MUTASI', 4, '2026-10-21T19:00');
    G(1, 'Setujui', 'MUTASI', 5, '2026-10-21T19:01');
    G(1, 'Setujui', 'MUTASI', 6, '2026-10-21T19:02');
    G(2, 'Ubah', 'KARTU_KELUARGA', 2, '2026-10-22T18:30');
    G(2, 'Tambah', 'MUTASI', 7, '2026-10-31T19:10');
    G(2, 'Tambah', 'KARTU_KELUARGA', 5, '2026-11-02T08:40');
    G(2, 'Tambah', 'MUTASI', 8, '2026-11-02T08:45');

    return { kartu_keluarga: kk, warga: warga, mutasi: mutasi, pengajuan_perbaikan: [], pengguna: pengguna, log_aktivitas: log };
  }

  root.SIWargaSeed = { buat: buat };
  if (typeof module !== 'undefined') module.exports = root.SIWargaSeed;
})(typeof window !== 'undefined' ? window : globalThis);
