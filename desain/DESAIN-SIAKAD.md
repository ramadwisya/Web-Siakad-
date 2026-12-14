# Desain UI/UX — SIAKAD Sains Data UPN “Veteran” Jawa Timur

Dokumen rujukan desain untuk impor/rekreasi di Figma. Sumber kebenaran visual: `siakad/static/css/siakad.css` (aplikasi Django) dan `frontend/index.html` (prototipe standalone).

## 1. Identitas & arah visual
- **Produk**: SIAKAD (Sistem Informasi Akademik) Program Studi Sains Data, UPN “Veteran” Jawa Timur. Menggabungkan modul Akademik (LMS) dan Administrasi (SIAMIK).
- **Nada**: aplikasi kampus sehari-hari — cerah, ramah, rapi, mudah dibaca.
- **Identitas data**: motif visual bernuansa data/sains data (jaringan/node, scatter + garis regresi, bar chart, kurva distribusi) pada banner/hero.
- **Logo/watermark**: logo Program Studi Sains Data + logo UPN Veteran Jawa Timur (lihat `siakad/static/img/` dan `siakad/templates/partials/logo.svg`).
- **Mode**: terang saja (light only).

## 2. Design tokens

### Warna
| Token | Nilai | Pakai |
|---|---|---|
| `--accent` | `#1AA898` | Tosca dominan: topbar, banner, tombol utama, elemen aktif |
| `--accent-2` | `#0D8375` | Tosca tua: teks link/ikon di atas putih (kontras AA) |
| `--accent-3` | `#138F81` | Hover tosca |
| `--accent-soft` | `#E3F5F2` | Latar lembut tosca |
| `--kuning` | `#F2BC1E` | Aksen: menu aktif, CTA sekunder/keluar, pintu Administrasi |
| `--kuning-2` | `#E0AA0C` | Hover kuning |
| `--kuning-soft` | `#FDF4D8` | Latar lembut kuning |
| `--bg` | `#F1F7F7` | Latar halaman |
| `--surface` | `#FFFFFF` | Kartu/permukaan |
| `--surface-2` | `#F1F7F7` | Permukaan sekunder |
| `--input` | `#DCDCDC` | Isian form (default) |
| `--input-fokus` | `#FFFFFF` | Isian form saat fokus |
| `--border` | `#E2EBEA` | Garis/border |
| `--text` | `#121A19` | Teks utama |
| `--text-2` | `#5A6968` | Teks sekunder/muted |
| `--good` / soft | `#0A7A52` / `#E1F5EC` | Sukses/aman |
| `--warning` / soft | `#8A5A00` / `#FDF1D3` | Peringatan |
| `--critical` / soft | `#C62828` / `#FDEAEA` | Kritis/bahaya |
| `--sian` / soft | `#0E7490` / `#DFF2F7` | Info/kategori (MK Rumpun Ilmu) |
| `--emas` / soft | `#9A6B00` / `#FDF1D3` | Keuangan/MKU |

### Tipografi
- **Font**: Inter (400, 500, 600, 700, 800), fallback `system-ui, -apple-system, Segoe UI, Roboto, sans-serif`.
- **Skala (token)**:
  - `--fs-xs`: 12px — meta, lencana, keterangan kecil, bottom nav
  - `--fs-sm`: 13px — teks kecil, label form, tabel, sub-menu, chip
  - `--fs-md`: 15px — teks utama, tombol, menu
  - `--fs-lg`: 17px — judul kartu/section
  - `--fs-xl`: 20px — merek, judul pintu modul
  - `--fs-2xl`: 28px — judul halaman, angka statistik
  - `--fs-3xl`: `clamp(28px, 3.4vw, 36px)` — nama/banner, judul halaman masuk
- **Gaya**: judul weight 700–800, letter-spacing rapat (-0.015em s/d -0.02em); body 15px/1.55.

### Radius, bayangan, motion
- Radius: kartu `16px`, kecil/input/tombol `12px`, pill `999px`.
- Shadow: `--shadow` (kartu putih lembut), `--shadow-angkat` (hover), `--shadow-tosca` / `--shadow-kuning` (blok berwarna) + varian angkat.
- Motion: `--cepat 160ms`, `--sedang 260ms`, easing `cubic-bezier(.2,.7,.2,1)`; transisi halus (muncul berurutan, modal/toast). Hormati `prefers-reduced-motion`.

### Layout
- Konten maks lebar `1120px`, padding `20px 16px`.
- Grid: 2/3/4 kolom pada >=768px / >=1024px; 1 kolom di HP.
- Breakpoint: `<768` HP, `768–1023` tablet, `>=1024` laptop.
- Navigasi: desktop = topbar tosca mengambang (sticky) + menu pill; HP = bottom nav fixed.

## 3. Komponen UI (untuk dijadikan Figma Components)

- **Topbar**: kartu mengambang tosca, brand (ubin logo putih + nama “SIAKAD” + sub “Sains Data UPN Veteran Jawa Timur”), nav pill (aktif = kuning), lonceng notifikasi + dot, info pengguna, tombol keluar/masuk.
- **Bottom nav (HP)**: ikon + label (Home, Akademik, Administrasi/Perwalian, Pengumuman), state aktif tosca.
- **Hero/Banner**: gradient/tosca solid, motif SVG data di kanan, pra-label kuning, judul besar putih, subteks, chip/aksi, watermark logo; varian warna (`tosca`, `emas/kuning`).
- **Kartu (card)**: putih, radius 16, shadow lembut; varian klik/hover angkat.
- **Tombol**: utama (tosca, teks putih), kuning (aksen), bahaya/merah, teks/ghost, kecil, penuh; tinggi min 44px.
- **Lencana/badge**: pill; varian status (good/warn/crit/aksen) dan kategori (AKADEMIK/UJIAN/KEUANGAN/UMUM, MKR/MKU).
- **Form**: label bold, input abu-abu `#DCDCDC` radius 12, fokus border tosca + ring; input sandi dengan toggle mata; helper/error text.
- **Tabel**: header kecil muted, angka rata kanan tabular-nums, scroll horizontal di layar kecil.
- **Chip/filter & sub-tab**: pill, state aktif tosca.
- **Stat/angka**: ikon kotak tosca + label + nilai besar (2xl) + delta naik/turun.
- **Kartu mata kuliah**: header berwarna + nama/kode + badan meta.
- **Pintu modul**: kartu besar tosca/kuning dengan ikon (navigasi ke Akademik/Administrasi).
- **Modal/dialog konfirmasi**: overlay blur, kartu radius 20, ikon peringatan, aksi Batal/Merah.
- **Toast/pesan**: sukses/info/error/warning (border kiri warna status), bisa ditutup.
- **Indikator akademik**: meter progres SKS, legenda, daftar MK per semester, peringatan kehadiran (kiri warna warn/crit), skor risiko, grafik garis (SVG) + tooltip, sparkline, tren naik/turun.
- **Halaman login**: kartu split 2 kolom (sisi merek tosca + motif, sisi form putih).

## 4. Inventaris layar (frame yang perlu ada di Figma)

### Umum / Auth
- Masuk (login)
- Aktivasi akun / mulai
- Verifikasi OTP
- 403 / 404

### Mahasiswa
- Home mahasiswa (ringkasan: status UKT, IPK/IPS/SKS, pengumuman, pintu modul)
- Akademik — beranda daftar kelas
- Akademik — detail kelas (tab: Materi, Tugas, Presensi, Forum, Peserta)
- Akademik — detail/submit tugas
- Administrasi — dashboard
- Administrasi — KRS (lihat/ambil)
- Administrasi — Hasil studi (KHS/nilai)
- Administrasi — Presensi
- Administrasi — Keuangan/UKT
- Administrasi — Progres studi
- Administrasi — Segera/deadline
- Cetak: KRS, KHS, IPK, Transkrip, Bukti, Tugas
- Pengumuman (master room) + detail
- Notifikasi

### Dosen
- Home dosen
- Akademik — beranda kelas ampu
- Akademik — detail kelas (tab: Materi, Tugas dosen/nilai, Presensi dosen, Forum, Peserta, Risiko)
- Perwalian — daftar mahasiswa bimbingan
- Perwalian — detail KRS mahasiswa bimbingan
- Pengumuman + detail
- Notifikasi

### Staf / Superadmin
- Home staf / home superadmin (panel)
- Pengumuman + detail
- Notifikasi
- (Admin Django panel — di luar cakupan desain custom)

## 5. Aset
- `siakad/static/img/logo-sains-data.svg` — logo prodi
- `siakad/static/img/logo-upn.png` — logo UPN
- `siakad/static/img/logo-prodi.png` — logo prodi (png)
- `siakad/static/img/latar-gedung-upn.jpg` — foto latar
- `siakad/templates/partials/motif/` — `jaringan.svg`, `sebar.svg`, `batang.svg`, `kurva.svg`
- `siakad/templates/partials/ikon/` — ikon navigasi/fitur (`home, akad, adm, bel, ipk, ips, krs, orang, panel, sem, sks, ukt, umum`)
- `siakad/templates/partials/logo.svg`, `logo_kecil.svg`

## 6. Catatan untuk handoff Figma
- Buat **Color Styles** dan **Text Styles** persis sesuai token di atas agar konsisten dengan implementasi CSS.
- Gunakan **Auto Layout** untuk kartu, list, form, topbar, bottom nav.
- Siapkan varian komponen (state): tombol (default/hover/disabled), input (default/focus/error), lencana (good/warn/crit/info), nav (aktif/nonaktif), kartu (default/hover).
- Pastikan kontras teks mengikuti token (`--accent-2` untuk teks tosca di atas putih, bukan `--accent`).
- Referensi perilaku interaktif/state nyata: buka `frontend/index.html` (prototipe) di browser.
