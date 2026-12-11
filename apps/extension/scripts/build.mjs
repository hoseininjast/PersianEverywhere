// Builds the extension for Chrome and Firefox into dist/<target>/.
//
// Two Vite builds are needed because MV3 content scripts must be classic
// (non-module) scripts: the popup and options pages are built as normal ES
// module pages, the content script as a single self-contained IIFE.
//
// Workspace packages are aliased to their TypeScript sources, so the app
// always builds from the current package code (no separate package build).
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { manifestFor } from './manifest.mjs';

const appRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const r = (p) => appRoot + p;

const packages = {
  '@persian-everywhere/jalali-dates': `${repoRoot}packages/jalali-dates/src/index.ts`,
  '@persian-everywhere/text-fixer': `${repoRoot}packages/text-fixer/src/index.ts`,
  '@persian-everywhere/rtl-detect': `${repoRoot}packages/rtl-detect/src/index.ts`,
};

const fontBase64 = readFontBase64();

const TARGETS = ['chrome', 'firefox'];

rmSync(r('dist'), { recursive: true, force: true });

const common = {
  configFile: false,
  logLevel: 'warn',
  resolve: { alias: packages },
  define: { __VAZIRMATN_BASE64__: JSON.stringify(fontBase64) },
  build: { target: ['chrome111', 'firefox142'], minify: false },
};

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
    lib: { entry: r('src/content/index.ts'), formats: ['iife'], name: 'PersianEverywhere', fileName: () => 'content.js' },
  },
});

for (const target of TARGETS) {
  const out = r(`dist/${target}`);
  mkdirSync(out, { recursive: true });
  cpSync(r('dist/.pages'), out, { recursive: true });
  cpSync(r('dist/.content/content.js'), `${out}/content.js`);
  cpSync(r('src/content/content.css'), `${out}/content.css`);
  cpSync(`${repoRoot}LICENSE`, `${out}/LICENSE`);
  // The Vazirmatn font is embedded in content.js; its OFL licence must ship too.
  if (existsSync(r('assets/OFL.txt'))) cpSync(r('assets/OFL.txt'), `${out}/OFL-Vazirmatn.txt`);
  writeFileSync(`${out}/manifest.json`, JSON.stringify(manifestFor(target), null, 2) + '\n');
}
rmSync(r('dist/.pages'), { recursive: true, force: true });
rmSync(r('dist/.content'), { recursive: true, force: true });
console.log(`Built ${TARGETS.map((t) => `dist/${t}`).join(' and ')}`);

/**
 * Inline the Vazirmatn WOFF2 font as base64 so the content script can inject
 * it without any network request or web-accessible resource. When the font
 * file is absent, the constant is empty and the RTL module simply skips font
 * injection.
 */
function readFontBase64() {
  const font = `${appRoot}assets/Vazirmatn.woff2`;
  return existsSync(font) ? readFileSync(font).toString('base64') : '';
}
