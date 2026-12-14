import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

await build({
  entryPoints: [path.join(__dirname, 'plugin', 'main.js')],
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2017',
  outfile: path.join(__dirname, 'plugin', 'code.js'),
  logLevel: 'info',
});

console.log('\nPlugin siap. Di Figma Desktop: Plugins > Development > Import plugin from manifest…');
console.log(`Pilih: ${path.join(__dirname, 'plugin', 'manifest.json')}`);
