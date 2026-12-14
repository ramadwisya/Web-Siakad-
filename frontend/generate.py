#!/usr/bin/env python3
from pathlib import Path

base = Path('.')
css = 'style-app.css'
font = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">'
logo = '<svg viewBox="0 0 40 40" class="brand__logo" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#f2bc1e"/><rect x="8" y="23" width="5" height="9" rx="1.3" fill="#0b4a43" fill-opacity=".35"/><rect x="17.5" y="19" width="5" height="13" rx="1.3" fill="#0b4a43" fill-opacity=".35"/><rect x="27" y="13" width="5" height="19" rx="1.3" fill="#0b4a43" fill-opacity=".35"/><path d="M8 25l9.5-6 6 3 9-11" fill="none" stroke="#0b4a43" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="25" r="2.6" fill="#0b4a43"/><circle cx="17.5" cy="19" r="2.6" fill="#0b4a43"/><circle cx="23.5" cy="22" r="2.6" fill="#0b4a43"/><circle cx="32.5" cy="11" r="3.2" fill="#fff" stroke="#0b4a43" stroke-width="2.2"/></svg>'
logo_kecil = logo.replace(' class="brand__logo"', '', 1)
motif = '<svg class="hero__motif" viewBox="0 0 400 200" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><line x1="140" y1="0" x2="140" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="166" y1="0" x2="166" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="192" y1="0" x2="192" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="218" y1="0" x2="218" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="244" y1="0" x2="244" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="270" y1="0" x2="270" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="296" y1="0" x2="296" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="322" y1="0" x2="322" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="348" y1="0" x2="348" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="374" y1="0" x2="374" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="400" y1="0" x2="400" y2="200" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="10" x2="400" y2="10" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="36" x2="400" y2="36" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="62" x2="400" y2="62" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="88" x2="400" y2="88" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="114" x2="400" y2="114" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="140" x2="400" y2="140" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="166" x2="400" y2="166" stroke="#fff" stroke-opacity=".06"/><line x1="140" y1="192" x2="400" y2="192" stroke="#fff" stroke-opacity=".06"/><line x1="162.6" y1="33.7" x2="164.8" y2="92.8" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="162.6" y1="33.7" x2="218.4" y2="37.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="164.8" y1="92.8" x2="162.3" y2="134.2" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="164.8" y1="92.8" x2="215.8" y2="83.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="218.4" y1="37.9" x2="215.8" y2="83.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="218.4" y1="37.9" x2="266.8" y2="32.8" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="218.4" y1="37.9" x2="249.0" y2="90.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="215.8" y1="83.5" x2="228.8" y2="143.7" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="215.8" y1="83.5" x2="249.0" y2="90.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="215.8" y1="83.5" x2="246.8" y2="133.8" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="228.8" y1="143.7" x2="249.0" y2="90.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="228.8" y1="143.7" x2="290.9" y2="127.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="266.8" y1="32.8" x2="249.0" y2="90.5" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="266.8" y1="32.8" x2="290.6" y2="25.0" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="266.8" y1="32.8" x2="311.5" y2="72.4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="249.0" y1="90.5" x2="246.8" y2="133.8" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="249.0" y1="90.5" x2="311.5" y2="72.4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="249.0" y1="90.5" x2="290.9" y2="127.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="246.8" y1="133.8" x2="290.9" y2="127.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="290.6" y1="25.0" x2="311.5" y2="72.4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="290.6" y1="25.0" x2="339.9" y2="18.7" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="311.5" y1="72.4" x2="290.9" y2="127.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="311.5" y1="72.4" x2="339.9" y2="18.7" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="311.5" y1="72.4" x2="351.1" y2="88.3" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="290.9" y1="127.9" x2="353.7" y2="123.4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="339.9" y1="18.7" x2="397.3" y2="38.9" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="351.1" y1="88.3" x2="353.7" y2="123.4" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="351.1" y1="88.3" x2="378.8" y2="77.2" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="353.7" y1="123.4" x2="378.8" y2="77.2" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="397.3" y1="38.9" x2="378.8" y2="77.2" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><line x1="378.8" y1="77.2" x2="388.1" y2="130.6" stroke="#fff" stroke-opacity=".4" stroke-width="1.3"/><circle cx="162.6" cy="33.7" r="4.7" fill="#fff" fill-opacity=".85"/><circle cx="164.8" cy="92.8" r="8" fill="#f2bc1e"/><circle cx="164.8" cy="92.8" r="13" fill="none" stroke="#f2bc1e" stroke-opacity=".5"/><circle cx="162.3" cy="134.2" r="4.6" fill="#fff" fill-opacity=".85"/><circle cx="218.4" cy="37.9" r="4.9" fill="#fff" fill-opacity=".85"/><circle cx="215.8" cy="83.5" r="5.9" fill="#fff" fill-opacity=".85"/><circle cx="228.8" cy="143.7" r="8" fill="#f2bc1e"/><circle cx="228.8" cy="143.7" r="13" fill="none" stroke="#f2bc1e" stroke-opacity=".5"/><circle cx="266.8" cy="32.8" r="5.6" fill="#fff" fill-opacity=".85"/><circle cx="249.0" cy="90.5" r="3.7" fill="#fff" fill-opacity=".85"/><circle cx="246.8" cy="133.8" r="5.7" fill="#fff" fill-opacity=".85"/><circle cx="290.6" cy="25.0" r="8" fill="#f2bc1e"/><circle cx="290.6" cy="25.0" r="13" fill="none" stroke="#f2bc1e" stroke-opacity=".5"/><circle cx="311.5" cy="72.4" r="4.0" fill="#fff" fill-opacity=".85"/><circle cx="290.9" cy="127.9" r="5.5" fill="#fff" fill-opacity=".85"/><circle cx="339.9" cy="18.7" r="4.2" fill="#fff" fill-opacity=".85"/><circle cx="351.1" cy="88.3" r="8" fill="#f2bc1e"/><circle cx="351.1" cy="88.3" r="13" fill="none" stroke="#f2bc1e" stroke-opacity=".5"/><circle cx="353.7" cy="123.4" r="4.2" fill="#fff" fill-opacity=".85"/><circle cx="397.3" cy="38.9" r="3.8" fill="#fff" fill-opacity=".85"/><circle cx="378.8" cy="77.2" r="3.6" fill="#fff" fill-opacity=".85"/><circle cx="388.1" cy="130.6" r="8" fill="#f2bc1e"/><circle cx="388.1" cy="130.6" r="13" fill="none" stroke="#f2bc1e" stroke-opacity=".5"/></svg>'
icons = {
'ipk':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>',
'ips':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8M15 7h6v6"/></svg>',
'ukt':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h18v12H3zM3 11h18M7 15h3"/></svg>',
'krs':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6v3H9zM6 6h12v15H6zM9 12h6M9 16h4"/></svg>',
'akad':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v14H4zM8 9h8M8 13h5"/></svg>',
'adm':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
'bel':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/></svg>',
'home':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21H3z"/></svg>',
'umum':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l6 4V5L8 9zM18 9a4 4 0 0 1 0 6"/></svg>',
'panel':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
'orang':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg>',
}

def page(title, nav_html, user_name, user_role, content, active=''):
    return f'''<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · SIAKAD Sains Data UPN</title>
  {font}
  <link rel="stylesheet" href="{css}">
</head>
<body>
  <header class="topbar">
    <div class="topbar__inner">
      <a class="brand" href="index.html">
        <span class="brand__ubin">{logo}</span>
        <span class="brand__teks">
          <span class="brand__nama">SIAKAD</span>
          <span class="brand__sub">Sains Data UPN Veteran Jawa Timur</span>
        </span>
      </a>
      <nav class="nav" aria-label="Navigasi utama">{nav_html}</nav>
      <div class="topbar__kanan">
        <a class="lonceng" href="#" aria-label="Notifikasi" title="Notifikasi">{icons['bel']}</a>
        <div class="pengguna">
          <div class="pengguna__nama">{user_name}</div>
          <div class="pengguna__peran">{user_role}</div>
        </div>
        <a class="tombol tombol--kecil" href="login-app.html">Keluar</a>
      </div>
    </div>
  </header>
  <main class="konten" id="konten">
{content}
  </main>
</body>
</html>'''

def nav(items, active):
    out=[]
    for href,label,key in items:
        cls=' class="aktif"' if key==active else ''
        out.append(f'<a href="{href}"{cls}>{label}</a>')
    return ''.join(out)

mhs_nav = [('home-mahasiswa.html','Home','home'),('akademik-mahasiswa.html','Akademik','akademik'),('administrasi-mahasiswa.html','Administrasi','administrasi'),('pengumuman.html','Pengumuman','pengumuman')]
dsn_nav = [('home-dosen.html','Home','home'),('akademik-dosen.html','Akademik','akademik'),('perwalian-dosen.html','Perwalian','perwalian'),('pengumuman.html','Pengumuman','pengumuman')]
adm_nav = [('home-admin.html','Home','home'),('pengumuman.html','Pengumuman','pengumuman')]

pages = {}

# Mahasiswa pages - generated in batch loop
mhs_pages = {
'akademik-mahasiswa.html': ('Akademik', '<p>2026/2027 Ganjil · Semester 3 · 7 mata kuliah</p>'),
'administrasi-mahasiswa.html': ('Administrasi', '<p>KRS, hasil studi, presensi, keuangan, dan progres studi.</p>'),
'krs-mahasiswa.html': ('KRS', '<p>2026/2027 Ganjil · Semester 3 · Status: Disetujui</p>'),
'khs-mahasiswa.html': ('Hasil Studi', '<p>IPK 3.62 · 40 SKS lulus</p>'),
'presensi-mahasiswa.html': ('Presensi', '<p>2026/2027 Ganjil · Semester 3</p>'),
'keuangan-mahasiswa.html': ('Keuangan', '<p>Informasi tagihan UKT per semester.</p>'),
'progres-mahasiswa.html': ('Progres Studi', '<p>Pantau capaian SKS dan perjalanan studi kamu.</p>'),
'pengumuman.html': ('Pengumuman', '<p>Informasi resmi akademik dan administrasi Program Studi Sains Data.</p>'),
}

for fname, (title, h2content) in mhs_pages.items():
    pages[fname] = page(title, nav(mhs_nav,'akademik'), 'Rizky Ananda Putra', 'Mahasiswa · 25083010007', f'''
    <section class="hero hero--laut">
      {motif}
      <div class="hero__isi">
        <span class="hero__pra">Akademik</span>
        <h1>Mata Kuliah Semester Ini</h1>
        <p>{h2content}</p>
      </div>
      <span class="hero__wm">{logo_kecil}<span>Sains Data · UPN Veteran Jawa Timur</span></span>
    </section>
    <div class="chips" style="margin-bottom:16px">
      <a class="chip on" href="#">Materi</a><a class="chip" href="#">Tugas</a><a class="chip" href="#">Presensi</a><a class="chip" href="#">Forum</a><a class="chip" href="#">Peserta</a>
    </div>
    <section class="kartu"><div class="kartu__judul"><h2>{title}</h2><span class="small muted">data contoh</span></div><p class="muted small">Data contoh mahasiswa 25083010007</p></section>
''')

# Dosen pages
dsn_pages = {
'home-dosen.html': ('Home Dosen', '2026/2027 Ganjil · Dosen pengampu & wali'),
'akademik-dosen.html': ('Akademik Dosen', 'Kelas yang Diampu'),
'perwalian-dosen.html': ('Perwalian', 'Mahasiswa Bimbingan'),
}

for fname, (title, h2content) in dsn_pages.items():
    pages[fname] = page(title, nav(dsn_nav,'home'), 'Dr. Sari Wulandari, S.Kom., M.Kom.', 'Dosen · 198503122010122001', f'''
    <section class="hero">
      {motif}
      <div class="hero__isi">
        <span class="hero__pra">{title}</span>
        <h1>{h2content}</h1>
      </div>
      <span class="hero__wm">{logo_kecil}<span>Sains Data · UPN Veteran Jawa Timur</span></span>
    </section>
    <section class="kartu"><div class="kartu__judul"><h2>{title}</h2><span class="small muted">data contoh</span></div><p class="muted small">Data contoh dosen</p></section>
''')

# Admin pages
pages['home-admin.html'] = page('Home Admin', nav(adm_nav,'home'), 'Dewi Lestari', 'Superadmin · 198901152015041001', f'''
    <section class="hero">
      {motif}
      <div class="hero__isi">
        <span class="hero__pra">Selamat datang</span>
        <h1>Dewi Lestari</h1>
        <p>Panel pengelola SIAKAD Sains Data</p>
      </div>
      <span class="hero__wm">{logo_kecil}<span>Sains Data · UPN Veteran Jawa Timur</span></span>
    </section>
    <section class="kartu"><div class="kartu__judul"><h2>Home Admin</h2><span class="small muted">panel pengelola</span></div><p class="muted small">Data mahasiswa, dosen, kelas, dan administrasi lengkap.</p></section>
''')

# Write all pages
for name, html in pages.items():
    (base / name).write_text(html, encoding='utf-8')
    print('wrote', name)
