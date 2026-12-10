// Builds the extension for Chrome and Firefox into dist/<target>/.
//
// Two Vite builds are needed because MV3 content scripts must be classic
// (non-module) scripts: the popup and options pages are built as normal ES
// module pages, the content script as a single self-contained IIFE.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { manifestFor } from './manifest.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const r = (p) => root + p;
const TARGETS = ['chrome', 'firefox'];

rmSync(r('dist'), { recursive: true, force: true });

const common = { configFile: false, logLevel: 'warn', build: { target: ['chrome111', 'firefox142'], minify: false } };

// Readable output (no minification) makes store review easier and costs
// little: the whole extension is a few dozen kilobytes.
await build({
  ...common,
  root: r('src'),
  base: './',
  publicDir: r('public'),
  build: {
    ...common.build,
    outDir: r('dist/.pages'),
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: { input: { popup: r('src/popup/index.html'), options: r('src/options/index.html') } },
  },
});

await build({
  ...common,
  publicDir: false,
  build: {
    ...common.build,
    outDir: r('dist/.content'),
    emptyOutDir: true,
    lib: { entry: r('src/content/index.ts'), formats: ['iife'], name: 'ShamsiDator', fileName: () => 'content.js' },
  },
});

for (const target of TARGETS) {
  const out = r(`dist/${target}`);
  mkdirSync(out, { recursive: true });
  cpSync(r('dist/.pages'), out, { recursive: true });
  cpSync(r('dist/.content/content.js'), `${out}/content.js`);
  cpSync(r('src/content/content.css'), `${out}/content.css`);
  cpSync(r('LICENSE'), `${out}/LICENSE`);
  writeFileSync(`${out}/manifest.json`, JSON.stringify(manifestFor(target), null, 2) + '\n');
}
rmSync(r('dist/.pages'), { recursive: true, force: true });
rmSync(r('dist/.content'), { recursive: true, force: true });
console.log(`Built ${TARGETS.map((t) => `dist/${t}`).join(' and ')}`);

