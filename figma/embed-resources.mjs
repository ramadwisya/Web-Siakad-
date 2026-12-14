/*
 * Menanam resource gambar (http://…) ke dalam JSON sebagai data URL base64.
 *
 * Plugin Figma berjalan tanpa akses jaringan (manifest: allowedDomains "none"),
 * jadi setiap resource gambar harus sudah berbentuk data URL di dalam JSON.
 *
 * Dipakai otomatis oleh capture-siakad.mjs. Bisa juga dijalankan manual:
 *   node embed-resources.mjs [folder-json]
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIR = 'D:/siakad-figma/json';

/** Ganti semua resource gambar ber-URL menjadi data URL base64. */
export async function embedResources(doc, cache = new Map()) {
  let changed = 0;
  for (const resource of Object.values(doc.resources || {})) {
    if (!resource || resource.type !== 'image') continue;
    let source = resource.source;
    if (typeof source !== 'string') continue;
    if (/^data:/i.test(source)) continue;
    if (!/^https?:\/\//i.test(source)) continue;

    let dataUrl = cache.get(source);
    if (!dataUrl) {
      const res = await fetch(source);
      if (!res.ok) throw new Error(`resource ${res.status} ${source}`);
      const mime = (res.headers.get('content-type') || resource.mimeType || 'application/octet-stream')
        .split(';')[0]
        .trim();
      const buf = Buffer.from(await res.arrayBuffer());
      dataUrl = `data:${mime};base64,${buf.toString('base64')}`;
      cache.set(source, dataUrl);
    }
    resource.source = dataUrl;
    if (!resource.mimeType || resource.mimeType === 'application/octet-stream') {
      resource.mimeType = /^data:([^;]+)/i.exec(dataUrl)?.[1] || resource.mimeType;
    }
    changed++;
  }
  return changed;
}

async function main() {
  const dir = process.argv[2] || DEFAULT_DIR;
  const entries = (await fs.readdir(dir)).filter(f => f.toLowerCase().endsWith('.json'));
  const cache = new Map();
  let files = 0, total = 0;
  for (const name of entries) {
    const file = path.join(dir, name);
    const doc = JSON.parse(await fs.readFile(file, 'utf8'));
    const changed = await embedResources(doc, cache);
    if (changed) {
      await fs.writeFile(file, JSON.stringify(doc));
      files++;
      total += changed;
    }
  }
  console.log(`Selesai: ${total} resource ditanam di ${files}/${entries.length} file (${dir})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
