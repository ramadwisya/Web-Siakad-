# Frontend Prototipe SIAKAD Sains Data

Folder ini adalah **front-end prototipe standalone** (dipisah dari proyek Django) untuk keperluan desain/UI.

## Isi
- `index.html` — struktur halaman (markup)
- `style.css` — styling/design system
- `app.js` — interaksi & data contoh (prototipe)
- `assets/` — logo, motif, ikon (salinan dari proyek)

## Cara membuka
1. Double-click `index.html`, atau
2. Jalankan server lokal lalu buka `http://localhost:8001`:
   ```powershell
   python -m http.server 8001
   ```

## Catatan
- Prototipe ini **tidak terhubung database** (data contoh).
- Gunakan menu “Masuk cepat sebagai” untuk berpindah peran (Mahasiswa/Dosen/Admin Prodi/Staf Keuangan).
- Untuk spesifikasi desain (warna, tipografi, komponen, daftar layar), lihat `../desain/DESAIN-SIAKAD.md`.
- Sumber asli di proyek: `siakad/docs/prototipe/index.html` dan `siakad/static/css/siakad.css`.
