/*
 * Membuat halaman galeri HTML dari folder screenshot UI_SIAKAD.
 * Dipakai untuk impor ke Figma web lewat ekstensi html.to.design (Chrome/Edge).
 *
 * Jalankan: node build-gallery.mjs
 */

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = 'C:/Users/user/Downloads/UI_SIAKAD/UI_SIAKAD';
const OUT = __dirname;
const IMG = path.join(OUT, 'img');

const GROUPS = [
  { folder: '1_publik', slug: '01-publik', title: 'Publik & Auth', page: '01 Publik' },
  { folder: '2_mahasiswa', slug: '02-mahasiswa', title: 'Mahasiswa', page: '02 Mahasiswa' },
  { folder: '3_dosen', slug: '03-dosen', title: 'Dosen', page: '03 Dosen' },
  { folder: '4_superadmin', slug: '04-superadmin', title: 'Superadmin', page: '04 Superadmin' },
];

function pretty(file) {
  const base = file.replace(/\.png$/i, '');
  const m = base.match(/^(\d+)[_\- ]+(.*)$/);
  const num = m ? m[1] : '';
  const rest = (m ? m[2] : base).replace(/[_\-]+/g, ' ').trim();
  const title = rest.replace(/\b\w/g, c => c.toUpperCase());
  return num ? `${num} · ${title}` : title;
}

function pngSize(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function linkOrCopy(from, to) {
  await fs.mkdir(path.dirname(to), { recursive: true });
  try {
    await fs.link(from, to);
  } catch {
    await fs.copyFile(from, to);
  }
}

const css = `
  * { box-sizing: border-box; }
  :root { color-scheme: light; }
  html, body { margin: 0; }
  body {
    font: 14px/1.5 Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    color: #121a19; background: #f1f7f7;
    padding: 48px 56px 72px;
  }
  .kepala { display: flex; align-items: end; justify-content: space-between; gap: 24px; margin-bottom: 32px; }
  .kepala .pra { display: inline-flex; align-items: center; gap: 8px; background: #f2bc1e; color: #10302d; border-radius: 999px; padding: 4px 12px; font-size: 12px; font-weight: 700; margin-bottom: 10px; }
  .kepala h1 { margin: 0 0 4px; font-size: 34px; line-height: 1.15; letter-spacing: -.02em; }
  .kepala p { margin: 0; color: #5a6968; font-size: 14px; }
  .kepala .jumlah { text-align: right; color: #5a6968; font-size: 12px; white-space: nowrap; }
  .kepala .jumlah b { display: block; font-size: 34px; line-height: 1; color: #0d8375; letter-spacing: -.02em; }
  .grid { display: grid; grid-template-columns: repeat(4, 720px); gap: 44px 32px; align-items: start; }
  .layar { margin: 0; }
  .layar figcaption {
    display: flex; align-items: baseline; justify-content: space-between; gap: 16px;
    padding: 10px 2px; margin-bottom: 8px;
  }
  .layar figcaption b { font-size: 16px; letter-spacing: -.01em; }
  .layar figcaption span { color: #5a6968; font-size: 11px; }
  .layar img {
    display: block; width: 720px; height: auto;
    background: #fff; border-radius: 16px;
    box-shadow: 0 1px 3px rgba(18,26,25,.06), 0 10px 28px rgba(18,26,25,.08);
  }
  .catatan { margin-top: 40px; color: #5a6968; font-size: 12px; }
`;

const head = (title) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · SIAKAD UI</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<style>${css}</style>
</head>`;

const foot = `</body></html>`;

async function main() {
  await fs.mkdir(IMG, { recursive: true });
  const totals = [];

  for (const g of GROUPS) {
    const dir = path.join(SRC, g.folder);
    const files = (await fs.readdir(dir)).filter(f => f.toLowerCase().endsWith('.png')).sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));

    const cards = [];
    for (const file of files) {
      const from = path.join(dir, file);
      const to = path.join(IMG, g.folder, file);
      if (!existsSync(to)) await linkOrCopy(from, to);
      const { width, height } = pngSize(await fs.readFile(from));
      const name = pretty(file);
      cards.push(`    <figure class="layar" id="${esc(file.replace(/\.png$/i, ''))}">
      <figcaption><b>${esc(name)}</b><span>${esc(g.folder)}/${esc(file)} · ${width}×${height}</span></figcaption>
      <img src="img/${g.folder}/${encodeURIComponent(file)}" width="${Math.round(width / 2)}" height="${Math.round(height / 2)}" alt="${esc(name)}">
    </figure>`);
    }

    const html = `${head(g.page)}
<body>
  <header class="kepala">
    <div>
      <span class="pra">SIAKAD · Sains Data UPN Veteran Jatim</span>
      <h1>${esc(g.title)}</h1>
      <p>${esc(g.page)} · impor halaman ini ke Figma web (html.to.design).</p>
    </div>
    <div class="jumlah"><b>${files.length}</b>layar</div>
  </header>
  <main class="grid">
${cards.join('\n')}
  </main>
  <p class="catatan">Halaman ${esc(g.page)} — ${files.length} layar, gambar tampil 720 px (sumber 1440 px, tetap tajam saat di-zoom).</p>
</body>
</html>`;

    await fs.writeFile(path.join(OUT, `${g.slug}.html`), html);
    totals.push({ ...g, count: files.length });
    console.log(`✓ ${g.slug}.html  (${files.length} gambar)`);
  }

  const total = totals.reduce((s, g) => s + g.count, 0);
  const index = `${head('Galeri UI')}
<body>
  <header class="kepala">
    <div>
      <span class="pra">SIAKAD · Sains Data UPN Veteran Jatim</span>
      <h1>Galeri UI Final</h1>
      <p>${total} layar · 4 kelompok · sumber <code>UI_SIAKAD</code></p>
    </div>
    <div class="jumlah"><b>${total}</b>layar</div>
  </header>
  <main class="grid">
${totals.map(g => `    <figure class="layar" id="${g.slug}">
      <figcaption><b><a href="${g.slug}.html">${esc(g.page)}</a></b><span>${g.count} layar</span></figcaption>
      <div style="display:flex;align-items:center;justify-content:center;width:720px;height:300px;background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(18,26,25,.06),0 10px 28px rgba(18,26,25,.08);font-size:18px;font-weight:700;color:#0d8375">Buka ${esc(g.page)} →</div>
    </figure>`).join('\n')}
  </main>
  <p class="catatan">Buka salah satu halaman peran, lalu impor ke Figma web dengan ekstensi html.to.design. Satu halaman = satu impor.</p>
</body>
</html>`;
  await fs.writeFile(path.join(OUT, 'index.html'), index);
  console.log(`✓ index.html (${total} gambar total)`);
}

main().catch(e => { console.error(e); process.exit(1); });
