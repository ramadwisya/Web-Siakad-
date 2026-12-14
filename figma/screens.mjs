// Daftar layar yang di-capture dari prototipe frontend/.
//
// role null  = belum masuk (halaman publik / auth)
// tab        = tombol sub-tab yang diklik setelah halaman terbuka
// data-k     = kunci tab milik halaman (kode MK untuk mahasiswa, "k"+kode untuk dosen)
//
// Semua rute mengikuti router di frontend/app.js (hash route).

export const ROLES = {
  mhs: '25083010007',
  dosen: '198503122010122001',
  admin: '198901152015041001',
  keuangan: '199002202016032002',
};

export const SCREENS = [
  // ---------- publik & auth ----------
  { slug: 'publik-pengumuman', group: '01 Publik', name: 'Pengumuman - Master Room', role: null, route: 'pengumuman', mobile: true },
  { slug: 'publik-pengumuman-detail', group: '01 Publik', name: 'Pengumuman - Detail', role: null, route: 'pengumuman-1' },
  { slug: 'masuk', group: '01 Publik', name: 'Masuk', role: null, route: 'masuk', mobile: true },
  { slug: 'aktivasi', group: '01 Publik', name: 'Aktivasi Akun', role: null, route: 'aktivasi' },
  { slug: 'lupa-password', group: '01 Publik', name: 'Lupa Password', role: null, route: 'lupa-password' },

  // ---------- mahasiswa ----------
  { slug: 'mhs-home', group: '02 Mahasiswa - Akademik', name: 'Home Mahasiswa', role: ROLES.mhs, route: 'home', mobile: true },
  { slug: 'mhs-akademik', group: '02 Mahasiswa - Akademik', name: 'Akademik - Beranda', role: ROLES.mhs, route: 'akademik' },
  { slug: 'mhs-mk-materi', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Materi', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'materi' } },
  { slug: 'mhs-mk-tugas', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Tugas', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'tugas' }, mobile: true },
  { slug: 'mhs-mk-kuis', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Kuis', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'kuis' } },
  { slug: 'mhs-mk-forum', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Forum', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'forum' } },
  { slug: 'mhs-mk-pengumuman', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Pengumuman', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'pengumuman' } },
  { slug: 'mhs-mk-presensi', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Presensi', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'presensi' } },
  { slug: 'mhs-mk-peserta', group: '02 Mahasiswa - Akademik', name: 'Mata Kuliah - Peserta', role: ROLES.mhs, route: 'mk-sd211115', tab: { k: 'SD211115', v: 'peserta' } },
  { slug: 'mhs-administrasi', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Dashboard', role: ROLES.mhs, route: 'administrasi' },
  { slug: 'mhs-krs', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - KRS', role: ROLES.mhs, route: 'krs' },
  { slug: 'mhs-hasil-studi', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Hasil Studi', role: ROLES.mhs, route: 'hasil-studi' },
  { slug: 'mhs-progres', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Progres Studi', role: ROLES.mhs, route: 'progres' },
  { slug: 'mhs-presensi', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Presensi', role: ROLES.mhs, route: 'presensi' },
  { slug: 'mhs-ujian', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Ujian', role: ROLES.mhs, route: 'ujian' },
  { slug: 'mhs-keuangan', group: '03 Mahasiswa - Administrasi', name: 'Administrasi - Keuangan', role: ROLES.mhs, route: 'keuangan' },
  { slug: 'mhs-notifikasi', group: '06 Lainnya', name: 'Notifikasi - Mahasiswa', role: ROLES.mhs, route: 'notifikasi' },
  { slug: 'akses-ditolak', group: '06 Lainnya', name: '403 - Akses Ditolak', role: ROLES.mhs, route: 'tidak-ada' },

  // ---------- dosen ----------
  { slug: 'dosen-home', group: '04 Dosen', name: 'Home Dosen', role: ROLES.dosen, route: 'home' },
  { slug: 'dosen-akademik', group: '04 Dosen', name: 'Akademik - Kelas Saya', role: ROLES.dosen, route: 'akademik' },
  { slug: 'dosen-kelas-presensi', group: '04 Dosen', name: 'Kelas - Presensi', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'presensi' } },
  { slug: 'dosen-kelas-risiko', group: '04 Dosen', name: 'Kelas - Mahasiswa Berisiko', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'risiko' } },
  { slug: 'dosen-kelas-tugas', group: '04 Dosen', name: 'Kelas - Tugas', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'tugas' } },
  { slug: 'dosen-kelas-kuis', group: '04 Dosen', name: 'Kelas - Kuis & Koreksi', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'kuis' } },
  { slug: 'dosen-kelas-nilai', group: '04 Dosen', name: 'Kelas - Input Nilai', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'nilai' } },
  { slug: 'dosen-kelas-peserta', group: '04 Dosen', name: 'Kelas - Peserta', role: ROLES.dosen, route: 'kelas-sd211115', tab: { k: 'kSD211115', v: 'peserta' } },
  { slug: 'dosen-perwalian', group: '04 Dosen', name: 'Perwalian - Daftar Bimbingan', role: ROLES.dosen, route: 'perwalian' },
  { slug: 'dosen-notifikasi', group: '06 Lainnya', name: 'Notifikasi - Dosen', role: ROLES.dosen, route: 'notifikasi' },

  // ---------- staf ----------
  { slug: 'admin-prodi-panel', group: '05 Staf', name: 'Panel Admin Prodi', role: ROLES.admin, route: 'panel' },
  { slug: 'keuangan-panel', group: '05 Staf', name: 'Panel Keuangan', role: ROLES.keuangan, route: 'panel' },
  { slug: 'staf-notifikasi', group: '06 Lainnya', name: 'Notifikasi - Staf', role: ROLES.admin, route: 'notifikasi' },
];
