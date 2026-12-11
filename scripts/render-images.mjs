// Renders the README and store images from docs/scenes/*.html with headless
// Chrome. The scenes load the *built* extension, so run `npm run build` first
// (npm run images does both).
//
//   CHROME=/path/to/chrome npm run images
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 5179;
const base = `http://127.0.0.1:${PORT}`;

const CHROME =
  process.env.CHROME ||
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find(existsSync);
if (!CHROME) throw new Error('Chrome not found; set CHROME=/path/to/chrome');

// [output, url path, width, height, scale, dark?]
const SHOTS = [
  ['docs/images/banner.png', '/docs/scenes/banner.html', 1280, 640, 2],
  ['docs/images/before-after.png', '/docs/scenes/before-after.html', 1280, 640, 2],
  ['docs/images/popup-light.png', '/popup/index.html?tab=https://github.com/', 364, 724, 2],
  ['docs/images/popup-dark.png', '/popup/index.html?tab=https://github.com/', 364, 724, 2, true],
  ['docs/images/options.png', '/options/index.html', 820, 1846, 2],
  ['store/images/screenshot-1-pages.png', '/docs/scenes/store-1.html', 1280, 800, 1],
  ['store/images/screenshot-2-popup.png', '/docs/scenes/store-2.html', 1280, 800, 1],
  ['store/images/screenshot-3-options.png', '/docs/scenes/store-3.html', 1280, 800, 1],
  ['store/images/promo-small-440x280.png', '/docs/scenes/promo-small.html', 440, 280, 1],
  ['store/images/marquee-1400x560.png', '/docs/scenes/marquee.html', 1400, 560, 1],
];

const server = spawn(process.execPath, [join(root, 'scripts/demo-server.mjs')], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: ['ignore', 'pipe', 'inherit'],
});
await new Promise((resolve) => server.stdout.once('data', resolve));

try {
  for (const [out, path, w, h, scale, dark] of SHOTS) {
    const profile = mkdtempSync(join(tmpdir(), 'shamsi-shot-'));
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      `--user-data-dir=${profile}`,
      `--window-size=${w},${h}`,
      `--force-device-scale-factor=${scale}`,
      '--virtual-time-budget=5000',
      `--screenshot=${join(root, out)}`,
      // Don't follow the OS theme: 0 = dark, 1 = light.
      `--blink-settings=preferredColorScheme=${dark ? 0 : 1}`,
      base + path,
    ];
    const r = spawnSync(CHROME, args, { stdio: ['ignore', 'ignore', 'pipe'], timeout: 60_000 });
    rmSync(profile, { recursive: true, force: true });
    if (r.status !== 0 || !existsSync(join(root, out))) {
      throw new Error(`Failed to render ${out}: ${r.stderr?.toString().slice(-500)}`);
    }
    console.log(`${out}  ${w}×${h} @${scale}x`);
  }
} finally {
  server.kill();
}
