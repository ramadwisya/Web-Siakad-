/*
 * Capture UI SIAKAD (Django) menjadi JSON html2figma + PNG referensi.
 *
 * Server Django harus sudah berjalan di http://127.0.0.1:8000 dengan data seed.
 * Jalankan: node capture-siakad.mjs [--only=slug1,slug2] [--no-preview]
 * Output  : D:\siakad-tmp\capture\{json,png}
 */

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build } from 'esbuild';
import { embedResources } from './embed-resources.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = 'D:/siakad-figma';
const OUT_JSON = path.join(OUT, 'json');
const OUT_PNG = path.join(OUT, 'png');
const DIST = path.join(OUT, 'dist');
const BASE = 'http://127.0.0.1:8000';

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith('--only=')) || '').replace('--only=', '');
const onlySet = only ? new Set(only.split(',').map(s => s.trim()).filter(Boolean)) : null;
const withPreview = !args.includes('--no-preview');

const sleep = ms => new Promise(r => setTimeout(r, ms));

const ROLE = {
  publik: null,
  mahasiswa: { id: '25083010118', pw: 'SiakadDemo#2026' },
  dosen: { id: '197604172019012734', pw: 'SiakadDemo#2026' },
  superadmin: { id: 'superadmin', pw: 'SiakadDemo#2026' },
};

const GROUP = {
  publik: '01 Publik',
  mahasiswa: '02 Mahasiswa',
  dosen: '03 Dosen',
  superadmin: '04 Superadmin',
};

/** Daftar 81 layar: slug, group, role, path, label */
const SCREENS = [
  // ---------- publik ----------
  { slug: 'publik-login', role: 'publik', path: '/akun/masuk/', label: '01 · Login' },
  { slug: 'publik-lupa-password', role: 'publik', path: '/akun/lupa-password/', label: '02 · Lupa Password' },
  { slug: 'publik-pengumuman', role: 'publik', path: '/', label: '03 · Pengumuman' },
  { slug: 'publik-pengumuman-detail', role: 'publik', path: '/pengumuman/1/', label: '04 · Pengumuman Detail' },

  // ---------- mahasiswa ----------
  { slug: 'mhs-home', role: 'mahasiswa', path: '/home/', label: '01 · Home' },
  { slug: 'mhs-notifikasi', role: 'mahasiswa', path: '/notifikasi/', label: '02 · Notifikasi' },
  { slug: 'mhs-akademik', role: 'mahasiswa', path: '/akademik/', label: '03 · Akademik' },
  { slug: 'mhs-kelas-materi', role: 'mahasiswa', path: '/akademik/kelas/99/materi/', label: '04 · Kelas Tab Materi' },
  { slug: 'mhs-kelas-presensi', role: 'mahasiswa', path: '/akademik/kelas/99/presensi/', label: '05 · Kelas Tab Presensi' },
  { slug: 'mhs-kelas-peserta', role: 'mahasiswa', path: '/akademik/kelas/99/peserta/', label: '06 · Kelas Tab Peserta' },
  { slug: 'mhs-kelas-tugas', role: 'mahasiswa', path: '/akademik/kelas/99/tugas/', label: '07 · Kelas Tab Tugas' },
  { slug: 'mhs-tugas-detail', role: 'mahasiswa', path: '/akademik/tugas/33/', label: '08 · Tugas Detail' },
  { slug: 'mhs-adm-dashboard', role: 'mahasiswa', path: '/administrasi/', label: '09 · Administrasi Dashboard' },
  { slug: 'mhs-adm-krs', role: 'mahasiswa', path: '/administrasi/krs/', label: '10 · Administrasi KRS' },
  { slug: 'mhs-cetak-krs', role: 'mahasiswa', path: '/administrasi/krs/532/cetak/', label: '11 · Cetak KRS' },
  { slug: 'mhs-adm-hasil-studi', role: 'mahasiswa', path: '/administrasi/hasil-studi/', label: '12 · Administrasi Hasil Studi' },
  { slug: 'mhs-cetak-khs', role: 'mahasiswa', path: '/administrasi/hasil-studi/20251/khs/cetak/', label: '13 · Cetak KHS' },
  { slug: 'mhs-cetak-nilai-tugas', role: 'mahasiswa', path: '/administrasi/hasil-studi/20251/tugas/cetak/', label: '14 · Cetak Nilai Tugas' },
  { slug: 'mhs-cetak-transkrip', role: 'mahasiswa', path: '/administrasi/hasil-studi/transkrip/', label: '15 · Cetak Transkrip' },
  { slug: 'mhs-cetak-ipk', role: 'mahasiswa', path: '/administrasi/hasil-studi/ipk/cetak/', label: '16 · Cetak Grafik IPK' },
  { slug: 'mhs-adm-progres', role: 'mahasiswa', path: '/administrasi/progres/', label: '17 · Administrasi Progres' },
  { slug: 'mhs-adm-presensi', role: 'mahasiswa', path: '/administrasi/presensi/?kelas=99', label: '18 · Administrasi Presensi' },
  { slug: 'mhs-adm-keuangan', role: 'mahasiswa', path: '/administrasi/keuangan/', label: '19 · Administrasi Keuangan' },
  { slug: 'mhs-cetak-bukti', role: 'mahasiswa', path: '/administrasi/keuangan/856/bukti/', label: '20 · Cetak Bukti Registrasi' },
  { slug: 'mhs-pengumuman', role: 'mahasiswa', path: '/', label: '21 · Pengumuman' },
  { slug: 'mhs-pengumuman-detail', role: 'mahasiswa', path: '/pengumuman/1/', label: '22 · Pengumuman Detail' },

  // ---------- dosen ----------
  { slug: 'dsn-home', role: 'dosen', path: '/home/', label: '01 · Home' },
  { slug: 'dsn-notifikasi', role: 'dosen', path: '/notifikasi/', label: '02 · Notifikasi' },
  { slug: 'dsn-akademik', role: 'dosen', path: '/akademik/', label: '03 · Akademik' },
  { slug: 'dsn-kelas-baru', role: 'dosen', path: '/akademik/kelas/buat/', label: '04 · Buka Kelas Baru' },
  { slug: 'dsn-kelas-presensi', role: 'dosen', path: '/akademik/kelas/99/presensi/', label: '05 · Kelas Tab Presensi' },
  { slug: 'dsn-kelas-materi', role: 'dosen', path: '/akademik/kelas/99/materi/', label: '06 · Kelas Tab Materi' },
  { slug: 'dsn-kelas-peserta', role: 'dosen', path: '/akademik/kelas/99/peserta/', label: '07 · Kelas Tab Peserta' },
  { slug: 'dsn-kelas-tugas', role: 'dosen', path: '/akademik/kelas/99/tugas/', label: '08 · Kelas Tab Tugas' },
  { slug: 'dsn-kelas-nilai', role: 'dosen', path: '/akademik/kelas/99/nilai/', label: '09 · Kelas Tab Nilai' },
  { slug: 'dsn-tugas-detail', role: 'dosen', path: '/akademik/tugas/33/', label: '10 · Tugas Detail Penilaian' },
  { slug: 'dsn-perwalian', role: 'dosen', path: '/administrasi/perwalian/', label: '11 · Perwalian' },
  { slug: 'dsn-perwalian-krs', role: 'dosen', path: '/administrasi/perwalian/krs/669/', label: '12 · Perwalian Detail KRS' },
  { slug: 'dsn-pengumuman', role: 'dosen', path: '/', label: '13 · Pengumuman' },
  { slug: 'dsn-pengumuman-detail', role: 'dosen', path: '/pengumuman/1/', label: '14 · Pengumuman Detail' },

  // ---------- superadmin ----------
  { slug: 'adm-home', role: 'superadmin', path: '/home/', label: '01 · Home' },
  { slug: 'adm-notifikasi', role: 'superadmin', path: '/notifikasi/', label: '02 · Notifikasi' },
  { slug: 'adm-pengumuman', role: 'superadmin', path: '/', label: '03 · Pengumuman' },
  { slug: 'adm-pengumuman-detail', role: 'superadmin', path: '/pengumuman/1/', label: '04 · Pengumuman Detail' },
  { slug: 'adm-panel', role: 'superadmin', path: '/admin/', label: '05 · Panel Admin' },
  { slug: 'adm-adm-bobot', role: 'superadmin', path: '/admin/administrasi/bobotkomponen/', label: '06 · Admin Administrasi Bobot Komponen' },
  { slug: 'adm-adm-krs', role: 'superadmin', path: '/admin/administrasi/krs/', label: '07 · Admin Administrasi KRS' },
  { slug: 'adm-adm-nilai', role: 'superadmin', path: '/admin/administrasi/nilai/', label: '08 · Admin Administrasi Nilai' },
  { slug: 'adm-adm-nilaikomponen', role: 'superadmin', path: '/admin/administrasi/nilaikomponen/', label: '09 · Admin Administrasi Nilai Komponen' },
  { slug: 'adm-akd-aturan', role: 'superadmin', path: '/admin/akademik/aturanpengingat/', label: '10 · Admin Akademik Aturan Pengingat' },
  { slug: 'adm-akd-notiftugas', role: 'superadmin', path: '/admin/akademik/notifikasitugas/', label: '11 · Admin Akademik Notifikasi Tugas' },
  { slug: 'adm-akd-pengumpulan', role: 'superadmin', path: '/admin/akademik/pengumpulantugas/', label: '12 · Admin Akademik Pengumpulan Tugas' },
  { slug: 'adm-akd-pertemuan', role: 'superadmin', path: '/admin/akademik/pertemuan/', label: '13 · Admin Akademik Pertemuan' },
  { slug: 'adm-akd-presensi', role: 'superadmin', path: '/admin/akademik/presensi/', label: '14 · Admin Akademik Presensi' },
  { slug: 'adm-akd-topik', role: 'superadmin', path: '/admin/akademik/topik/', label: '15 · Admin Akademik Topik' },
  { slug: 'adm-akd-tugas', role: 'superadmin', path: '/admin/akademik/tugas/', label: '16 · Admin Akademik Tugas' },
  { slug: 'adm-akun', role: 'superadmin', path: '/admin/akun/akun/', label: '17 · Admin Akun' },
  { slug: 'adm-blokirip', role: 'superadmin', path: '/admin/akun/blokirip/', label: '18 · Admin Blokir IP' },
  { slug: 'adm-otp', role: 'superadmin', path: '/admin/akun/otptoken/', label: '19 · Admin OTP Token' },
  { slug: 'adm-grup', role: 'superadmin', path: '/admin/auth/group/', label: '20 · Admin Auth Group' },
  { slug: 'adm-dosen', role: 'superadmin', path: '/admin/master/dosen/', label: '21 · Admin Master Dosen' },
  { slug: 'adm-kelas', role: 'superadmin', path: '/admin/master/kelas/', label: '22 · Admin Master Kelas' },
  { slug: 'adm-kelompokukt', role: 'superadmin', path: '/admin/master/kelompokukt/', label: '23 · Admin Master Kelompok UKT' },
  { slug: 'adm-mahasiswa', role: 'superadmin', path: '/admin/master/mahasiswa/', label: '24 · Admin Master Mahasiswa' },
  { slug: 'adm-matakuliah', role: 'superadmin', path: '/admin/master/matakuliah/', label: '25 · Admin Master Mata Kuliah' },
  { slug: 'adm-pengaturan', role: 'superadmin', path: '/admin/master/pengaturanakademik/', label: '26 · Admin Master Pengaturan Akademik' },
  { slug: 'adm-prodi', role: 'superadmin', path: '/admin/master/prodi/', label: '27 · Admin Master Prodi' },
  { slug: 'adm-semester', role: 'superadmin', path: '/admin/master/semesterakademik/', label: '28 · Admin Master Semester Akademik' },
  { slug: 'adm-skala', role: 'superadmin', path: '/admin/master/skalanilai/', label: '29 · Admin Master Skala Nilai' },
  { slug: 'adm-auditlog', role: 'superadmin', path: '/admin/core/auditlog/', label: '30 · Admin Core Audit Log' },
  { slug: 'adm-pembayaran', role: 'superadmin', path: '/admin/keuangan/pembayaran/', label: '31 · Admin Keuangan Pembayaran' },
  { slug: 'adm-tagihan', role: 'superadmin', path: '/admin/keuangan/tagihanukt/', label: '32 · Admin Keuangan Tagihan UKT' },
  { slug: 'adm-antrean', role: 'superadmin', path: '/admin/notifikasi/antreanemail/', label: '33 · Admin Notifikasi Antrean Email' },
  { slug: 'adm-notifikasi-admin', role: 'superadmin', path: '/admin/notifikasi/notifikasi/', label: '34 · Admin Notifikasi' },
  { slug: 'adm-pengumuman-admin', role: 'superadmin', path: '/admin/pengumuman/pengumuman/', label: '35 · Admin Pengumuman' },
  { slug: 'adm-catat-pembayaran', role: 'superadmin', path: '/admin/keuangan/pembayaran/add/', label: '36 · Admin Catat Pembayaran' },
  { slug: 'adm-tulis-pengumuman', role: 'superadmin', path: '/admin/pengumuman/pengumuman/add/', label: '37 · Admin Tulis Pengumuman' },
  { slug: 'adm-ubah-mahasiswa', role: 'superadmin', path: '/admin/master/mahasiswa/1/change/', label: '38 · Admin Ubah Mahasiswa' },
  { slug: 'adm-ubah-dosen', role: 'superadmin', path: '/admin/master/dosen/115/change/', label: '39 · Admin Ubah Dosen' },
  { slug: 'adm-ubah-kelas', role: 'superadmin', path: '/admin/master/kelas/6/change/', label: '40 · Admin Ubah Kelas' },
  { slug: 'adm-ubah-akun', role: 'superadmin', path: '/admin/akun/akun/1/change/', label: '41 · Admin Ubah Akun' },
];

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    path.join(process.env.PROGRAMFILES || '', 'Google/Chrome/Application/chrome.exe'),
    path.join(process.env['PROGRAMFILES(X86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
  ].filter(Boolean);
  return candidates.find(p => existsSync(p));
}

async function login(page, role) {
  const cred = ROLE[role];
  if (!cred) return;
  await page.goto(`${BASE}/akun/masuk/`, { waitUntil: 'networkidle2' });
  await page.waitForSelector('#id_identitas', { timeout: 15000 });
  await page.type('#id_identitas', cred.id, { delay: 8 });
  await page.type('#id_password', cred.pw, { delay: 8 });
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 20000 }).catch(() => {}),
    page.click('button[type=submit]'),
  ]);
  const url = page.url();
  if (url.includes('/akun/masuk/')) throw new Error(`login ${role} gagal (masih di ${url})`);
}

async function waitReady(page) {
  await page.evaluate(async () => {
    try { await document.fonts.ready; } catch { /* ignore */ }
    await Promise.all([...document.images].map(img => img.complete ? Promise.resolve() : new Promise(r => {
      img.addEventListener('load', r, { once: true });
      img.addEventListener('error', r, { once: true });
      setTimeout(r, 4000);
    })));
  });
  await sleep(350);
}

async function prepare(page, screen) {
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.addStyleTag({
    content: `
      * { caret-color: transparent !important; }
      .toast, .toast__wadah, .messages { animation: none !important; }
      html { scroll-behavior: auto !important; }
    `,
  });

  // body::before (foto gedung) tidak terbaca html2figma, jadi ganti dengan <img> nyata.
  if (!screen.path.startsWith('/admin')) {
    await page.evaluate(() => {
      if (document.getElementById('__latar')) return;
      document.body.insertAdjacentHTML(
        'afterbegin',
        `<div id="__latar" style="position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden">
           <img src="/static/img/latar-gedung-upn.jpg" alt=""
                style="width:100%;height:100%;object-fit:cover;object-position:center 35%;opacity:.38;filter:saturate(.9);-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 70%,rgba(0,0,0,.55) 100%)">
         </div>`
      );
    });
    await page.addStyleTag({ content: 'body::before{display:none !important}' });
    await page.evaluate(async () => {
      const img = document.querySelector('#__latar img');
      if (img && !img.complete) {
        await new Promise(r => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 4000);
        });
      }
    });
  }
}

async function captureOne(page, screen) {
  const res = await page.goto(`${BASE}${screen.path}`, { waitUntil: 'networkidle2', timeout: 45000 });
  if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()} ${screen.path}`);
  await waitReady(page);
  await prepare(page, screen);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(200);

  const title = await page.title();
  const height = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
  const width = await page.evaluate(() => document.documentElement.scrollWidth);

  if (withPreview) {
    await fs.mkdir(OUT_PNG, { recursive: true });
    await page.screenshot({ path: path.join(OUT_PNG, `${screen.slug}.png`), fullPage: true });
  }

  await page.addScriptTag({ url: `${BASE.replace('8000', '8138')}/__h2f.js` }).catch(() => {});
  const doc = await page.evaluate(() => {
    if (!window.__h2fConvert) throw new Error('converter tidak termuat');
    return window.__h2fConvert(document.body, { includeHidden: false });
  });

  doc.siakad = {
    slug: screen.slug,
    name: screen.label,
    group: GROUP[screen.role],
    role: screen.role,
    route: screen.path,
    title,
  };

  // Tanam gambar (logo, foto gedung, ikon admin) supaya plugin tidak butuh jaringan.
  const embedded = await embedResources(doc);

  await fs.mkdir(OUT_JSON, { recursive: true });
  await fs.writeFile(path.join(OUT_JSON, `${screen.slug}.json`), JSON.stringify(doc));

  const b = doc.root?.bounds || {};
  console.log(`  ✓ ${screen.slug}  ${Math.round(b.width || width)}×${Math.round(b.height || height)}  warn=${doc.warnings?.length || 0}  img=${embedded}`);
  return {
    slug: screen.slug,
    label: screen.label,
    group: GROUP[screen.role],
    role: screen.role,
    path: screen.path,
    file: `${screen.slug}.json`,
    width: Math.round(b.width || width),
    height: Math.round(b.height || height),
    warnings: doc.warnings?.length || 0,
  };
}

async function main() {
  await fs.mkdir(OUT_JSON, { recursive: true });
  await fs.mkdir(DIST, { recursive: true });

  console.log('• Bundling converter browser…');
  await build({
    entryPoints: [path.join(__dirname, 'browser-entry.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    outfile: path.join(DIST, 'capture-browser.js'),
    logLevel: 'warning',
  });

  // Server kecil untuk menyajikan bundle converter ke halaman Django.
  const http = await import('node:http');
  const server = http.createServer(async (req, res) => {
    if (req.url === '/__h2f.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      res.end(await fs.readFile(path.join(DIST, 'capture-browser.js')));
      return;
    }
    res.writeHead(404);
    res.end('x');
  });
  await new Promise(r => server.listen(8138, '127.0.0.1', r));

  const chrome = findChrome();
  if (!chrome) throw new Error('Chrome/Edge tidak ditemukan. Set CHROME_PATH.');

  const targets = SCREENS.filter(s => !onlySet || onlySet.has(s.slug));
  console.log(`• ${targets.length} layar`);

  const results = [];
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars'],
  });

  try {
    const byRole = new Map();
    for (const s of targets) {
      if (!byRole.has(s.role)) byRole.set(s.role, []);
      byRole.get(s.role).push(s);
    }

    for (const [role, screens] of byRole) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
      try {
        console.log(`\n▸ ${role} (${screens.length} layar)`);
        await login(page, role);
        for (const s of screens) {
          try {
            results.push(await captureOne(page, s));
          } catch (err) {
            console.error(`  ✗ ${s.slug}: ${err.message}`);
            results.push({ slug: s.slug, label: s.label, group: GROUP[s.role], role, path: s.path, error: err.message });
          }
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  const manifestFile = path.join(OUT, 'manifest.json');
  let items = results;
  if (onlySet) {
    // Jangan hapus hasil capture sebelumnya saat memakai --only.
    try {
      const prev = JSON.parse(await fs.readFile(manifestFile, 'utf8'));
      const map = new Map((prev.items || []).map(it => [it.slug, it]));
      for (const it of results) map.set(it.slug, it);
      items = SCREENS.map(s => map.get(s.slug)).filter(Boolean);
    } catch {
      items = results;
    }
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: BASE,
    items,
  };
  await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2));

  const ok = items.filter(r => !r.error).length;
  console.log(`\nSelesai: ${ok}/${items.length} layar. Output: ${OUT}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
