/*
 * Capture UI prototipe (frontend/) menjadi:
 *   - json/<slug>.json        -> dipakai plugin Figma (layer editable)
 *   - preview/<slug>.png      -> referensi visual / QA
 *   - json/manifest.json      -> daftar layar + metadata
 *
 * Jalankan:  node capture.mjs
 * Opsi:      --only=mhs-home,masuk   --no-preview   --no-mobile
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { build } from 'esbuild';
import { SCREENS } from './screens.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const OUT_JSON = path.join(__dirname, 'json');
const OUT_PREVIEW = path.join(__dirname, 'preview');
const DIST = path.join(__dirname, 'dist');

const args = process.argv.slice(2);
const only = (args.find(a => a.startsWith('--only=')) || '').replace('--only=', '');
const onlySet = only ? new Set(only.split(',').map(s => s.trim()).filter(Boolean)) : null;
const withPreview = !args.includes('--no-preview');
const withMobile = !args.includes('--no-mobile');
const port = Number(process.env.PORT || 8137);
const base = `http://127.0.0.1:${port}`;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
};

function serve() {
  return new Promise(resolve => {
    const server = http.createServer(async (req, res) => {
      try {
        const url = new URL(req.url, base);
        if (url.pathname === '/__h2f.js') {
          const file = path.join(DIST, 'capture-browser.js');
          res.writeHead(200, { 'Content-Type': MIME['.js'] });
          res.end(await fs.readFile(file));
          return;
        }
        let rel = decodeURIComponent(url.pathname);
        if (rel === '/' || rel === '') rel = '/index.html';
        const file = path.join(FRONTEND, rel);
        if (!file.startsWith(FRONTEND)) throw new Error('outside root');
        const data = await fs.readFile(file);
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      } catch {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('not found');
      }
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    path.join(process.env.PROGRAMFILES || '', 'Google/Chrome/Application/chrome.exe'),
    path.join(process.env['PROGRAMFILES(X86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
  ].filter(Boolean);
  return candidates.find(p => existsSync(p));
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function waitReady(page) {
  await page.waitForFunction(() => {
    const app = document.querySelector('#app');
    return app && app.innerHTML.trim().length > 100;
  }, { timeout: 20000 });
  await page.evaluate(async () => {
    try { await document.fonts.ready; } catch { /* ignore */ }
    await Promise.all([...document.images].map(img => img.complete ? Promise.resolve() : new Promise(r => {
      img.addEventListener('load', r, { once: true });
      img.addEventListener('error', r, { once: true });
      setTimeout(r, 3000);
    })));
  });
  await sleep(250);
}

async function prepare(page) {
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  // Sembunyikan bar demo prototipe, toast, dan overlay agar layar bersih.
  await page.addStyleTag({
    content: `
      .demobar { display: none !important; }
      #lapis { display: none !important; }
      .toast, .toast__wadah { display: none !important; }
      * { caret-color: transparent !important; }
    `,
  });
}

async function captureOne(browser, screen, variant) {
  const viewport = variant === 'mobile'
    ? { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true }
    : { width: 1440, height: 1000, deviceScaleFactor: 1 };

  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport(viewport);

  try {
    if (screen.role) {
      await page.goto(`${base}/index.html`, { waitUntil: 'networkidle2' });
      await page.waitForSelector('#cepat');
      await page.select('#cepat', screen.role);
      await sleep(400);
      await page.evaluate(r => { location.hash = '#' + r; }, screen.route);
    } else {
      await page.goto(`${base}/index.html#${screen.route}`, { waitUntil: 'networkidle2' });
    }

    await page.waitForFunction(() => location.hash.length > 1, { timeout: 10000 });
    await waitReady(page);
    await prepare(page);

    if (screen.tab) {
      const selector = `button[data-act="tab"][data-k="${screen.tab.k}"][data-v="${screen.tab.v}"]`;
      await page.waitForSelector(selector, { timeout: 10000 });
      await page.click(selector);
      await waitReady(page);
      await prepare(page);
    }

    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      window.scrollTo(0, 0);
    });
    await sleep(300);

    const fileName = `${screen.slug}${variant === 'mobile' ? '-mobile' : ''}`;

    if (withPreview) {
      await fs.mkdir(OUT_PREVIEW, { recursive: true });
      await page.screenshot({ path: path.join(OUT_PREVIEW, `${fileName}.png`), fullPage: true });
    }

    await page.addScriptTag({ url: `${base}/__h2f.js` });
    const doc = await page.evaluate(() => window.__h2fConvert(document.body, { includeHidden: false }));

    doc.siakad = {
      slug: screen.slug,
      variant,
      name: screen.name + (variant === 'mobile' ? ' (HP)' : ''),
      group: screen.group,
      route: screen.route,
    };

    await fs.mkdir(OUT_JSON, { recursive: true });
    await fs.writeFile(path.join(OUT_JSON, `${fileName}.json`), JSON.stringify(doc));

    const root = doc.root?.bounds || {};
    console.log(`  ✓ ${fileName}  ${Math.round(root.width || 0)}×${Math.round(root.height || 0)}  (${doc.warnings?.length || 0} warning)`);

    return {
      slug: screen.slug,
      variant,
      name: screen.name + (variant === 'mobile' ? ' (HP)' : ''),
      group: screen.group,
      role: screen.role,
      route: screen.route,
      file: `${fileName}.json`,
      width: Math.round(root.width || 0),
      height: Math.round(root.height || 0),
      warnings: doc.warnings?.length || 0,
    };
  } finally {
    await context.close();
  }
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

  const chrome = findChrome();
  if (!chrome) throw new Error('Chrome/Edge tidak ditemukan. Set CHROME_PATH.');

  const server = await serve();
  console.log(`• Server prototipe: ${base}`);

  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars'],
  });

  const results = [];
  try {
    const targets = SCREENS.filter(s => !onlySet || onlySet.has(s.slug));
    console.log(`• ${targets.length} layar akan di-capture`);

    for (const screen of targets) {
      console.log(`\n▸ ${screen.name}  (#${screen.route})`);
      results.push(await captureOne(browser, screen, 'desktop'));
      if (screen.mobile && withMobile) results.push(await captureOne(browser, screen, 'mobile'));
    }
  } finally {
    await browser.close();
    server.close();
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    source: `${base}/index.html`,
    items: results,
  };
  await fs.writeFile(path.join(OUT_JSON, 'manifest.json'), JSON.stringify(manifest, null, 2));

  const totalWarn = results.reduce((s, r) => s + r.warnings, 0);
  console.log(`\nSelesai: ${results.length} layar, ${totalWarn} warning.`);
  console.log(`JSON    : ${path.relative(ROOT, OUT_JSON)}`);
  console.log(`Preview : ${path.relative(ROOT, OUT_PREVIEW)}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
