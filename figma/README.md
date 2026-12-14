# SIAKAD UI → Figma (81 frame, layer editable)

Tujuan: memasukkan **81 layar** UI final SIAKAD ke Figma sebagai **81 frame terpisah**
di 4 halaman, dengan **teks/tombol/kartu sebagai layer Figma asli** (bukan gambar).

Caranya: aplikasi Django asli dijalankan lokal → setiap halaman di-capture DOM-nya
menjadi JSON (`html2figma`) → plugin Figma menggambar ulang JSON itu menjadi layer.

| Kelompok | Halaman Figma | Frame |
|---|---|---|
| Publik | `01 Publik` | 4 |
| Mahasiswa | `02 Mahasiswa` | 22 |
| Dosen | `03 Dosen` | 14 |
| Superadmin | `04 Superadmin` | 41 |

Nama frame persis seperti screenshot, mis. `01 · Login`, `17 · Administrasi Progres`,
`12 · Perwalian Detail KRS`, `41 · Admin Ubah Akun`.

> **Figma Desktop wajib** untuk langkah impor. Plugin development tidak bisa
> dijalankan di Figma web.

---

## 1. Hasil capture yang sudah siap

Kalau tidak perlu capture ulang, lewati ke bagian 3. File yang dipakai:

```
D:\siakad-figma\json\        81 file JSON (59 MB)  ← diimpor ke plugin
D:\siakad-figma\preview\     81 PNG hasil capture  ← untuk cek visual
D:\siakad-figma\manifest.json daftar layar + ukuran + warning
```

JSON di folder itu sudah dibuat dari aplikasi Django asli (bukan prototipe lama),
jadi tampilannya mengikuti UI final.

## 2. Capture ulang (opsional)

Hanya perlu kalau UI/aplikasi berubah.

### 2a. Jalankan MySQL portabel + Django

Database seed ada di `D:\siakad-tmp\mysql` (port **3307**), supaya tidak bentrok
dengan MySQL80 di port 3306 dan tidak perlu password root yang tidak diketahui.

```powershell
# 1) MySQL portabel (sekali per reboot)
Start-Process "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" `
  -ArgumentList '--basedir="C:\Program Files\MySQL\MySQL Server 8.0" --datadir="D:\siakad-tmp\mysql\data" --port=3307 --mysqlx=0 --skip-log-bin --log-error="D:\siakad-tmp\mysql\err.log"' `
  -WindowStyle Hidden

# 2) Django
cd C:\Users\user\Downloads\siakad\siakad
$env:DB_PORT='3307'; $env:DB_USER='siakad'; $env:DB_PASSWORD='siakad'; $env:DB_HOST='127.0.0.1'
$env:DJANGO_SETTINGS_MODULE='config.settings_capture'
D:\siakad-tmp\venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000 --noreload
```

Cek: <http://127.0.0.1:8000/akun/masuk/> harus terbuka.

### 2b. Capture 81 layar

```powershell
cd C:\Users\user\Downloads\siakad\figma
node capture-siakad.mjs                 # semua 81 layar
node capture-siakad.mjs --only=mhs-home # satu/beberapa layar saja
```

Butuh Chrome/Edge terpasang. Output ditulis ke `D:\siakad-figma` (drive C: hampir penuh).

Akun demo yang dipakai capture (semua password `SiakadDemo#2026`):

| Peran | ID |
|---|---|
| Mahasiswa | `25083010118` |
| Dosen | `197604172019012734` |
| Superadmin | `superadmin` |

## 3. Pasang plugin di Figma Desktop

Sekali saja:

```powershell
cd C:\Users\user\Downloads\siakad\figma
npm install
npm run build:plugin      # menghasilkan plugin\code.js
```

Lalu di Figma Desktop: **Plugins → Development → Import plugin from manifest…**
pilih `C:\Users\user\Downloads\siakad\figma\plugin\manifest.json`.

## 4. Impor 81 JSON

1. Buka file Figma tujuan, jalankan **Plugins → Development → SIAKAD UI ke Figma**.
2. Tab **UI Asli (editable)** sudah aktif.
3. Klik **Pilih file…** → buka `D:\siakad-figma\json` → **Ctrl+A** pilih 81 file → Open.
4. Plugin menampilkan 81 layar / 4 halaman. Atur kolom (default 2) dan jarak (default 80 px).
5. Klik **Render layer ke Figma (81)**.

Hasil: halaman `01 Publik` … `04 Superadmin`, tiap layar satu frame dengan layer
teks, tombol, kartu, ikon SVG, dan gambar yang bisa diedit.

Tips: render per kelompok kalau Figma terasa berat — pilih hanya file JSON satu
kelompok, render, lalu ulangi untuk kelompok lain.

## 5. Mode screenshot (arsip)

Tab **Screenshot (arsip)** masih ada untuk memasukkan 81 PNG dari
`C:\Users\user\Downloads\UI_SIAKAD\UI_SIAKAD` sebagai frame bergambar 1:1.
Cepat dan persis secara visual, tetapi **tidak editable per elemen**.
Gunakan hanya untuk referensi/arsip, bukan hasil akhir.

## 6. Batasan yang perlu diketahui

- `html2figma` tidak mendukung **CSS Grid** penuh; sebagian layout memakai posisi
  absolut hasil ukur. Secara visual tetap sama, tetapi bukan auto-layout.
- Beberapa dekorasi latar (`body::before`, `background-image`) tidak terbaca;
  capture sudah menggantinya dengan `<img>` nyata untuk foto gedung.
- **Data berbeda dari screenshot**: database dibuat ulang dari perintah seed, jadi
  isi tabel/angka bisa beda (mis. status KRS, jumlah tugas). Layout, warna, dan
  komponen sama; state data asli tidak bisa direproduksi tanpa database aslinya.
- Tinggi frame mengikuti tinggi halaman (bisa > 1000 px); gunakan zoom-to-fit.
- Frame dibuat di halaman baru bernama `01 Publik` … `04 Superadmin`. Kalau halaman
  itu sudah ada, plugin memakai/menambahnya; hapus dulu kalau ingin mulai bersih.

## 7. Figma web?

Plugin development tidak bisa jalan di web. Alternatif di web hanya impor gambar
(ekstensi **html.to.design** atau drag PNG), yang otomatis mengorbankan syarat
"layer editable". Jadi untuk 81 frame editable + tampilan persis, jalur Desktop
di atas adalah satu-satunya yang memenuhi ketiganya.

---

## Struktur folder

```
figma/
├─ plugin/
│  ├─ manifest.json     # didaftarkan ke Figma Desktop
│  ├─ main.js           # logika plugin (sumber)
│  ├─ code.js           # hasil build (dipakai Figma)
│  └─ ui.html           # tampilan plugin
├─ capture-siakad.mjs   # capture Django -> JSON + PNG (81 layar)
├─ browser-entry.js     # converter browser (html2figma)
├─ build-plugin.mjs     # bundler plugin
├─ capture.mjs          # (lama) capture prototipe frontend/
├─ screens.mjs          # (lama) daftar layar prototipe
└─ gallery/             # (arsip) galeri HTML untuk html.to.design
```

## Troubleshooting

| Masalah | Solusi |
|---|---|
| Plugin tidak muncul | Pastikan **Figma Desktop**, lalu import ulang `plugin/manifest.json`. |
| `code.js` tidak ada / plugin error | Jalankan `npm run build:plugin`. |
| Capture gagal login | Pastikan server Django hidup dan database port 3307 sudah di-seed. |
| Capture error 500 di admin | Zona waktu MySQL belum terpasang; jalankan `D:\siakad-tmp\tz.sql`. |
| Frame berantakan / teks meluber | Cek `D:\siakad-figma\preview\<slug>.png`; kalau preview benar, masalah ada di render plugin. |
| Render terasa berat | Impor per kelompok (4–22 file), bukan 81 sekaligus. |
| Ingin mulai bersih | Hapus halaman `01 Publik`…`04 Superadmin`, render ulang. |
