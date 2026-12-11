// Serves dist/chrome plus demo/ and docs/ on http://localhost:5178 with a chrome.* shim
// injected into every page, so the extension can be tried without installing.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT || 5178);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };
const SHIM = '<script src="/demo/chrome-shim.js"></script>';

function resolve(urlPath) {
  const p = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  if (p === '/' || p === '\\') return join(root, 'demo/index.html');
  if (p.startsWith('/demo/') || p.startsWith('/docs/')) return join(root, p);
  return join(root, 'apps/extension/dist/chrome', p);
}

if (!existsSync(join(root, 'apps/extension/dist/chrome/manifest.json'))) {
  console.error('Run "npm run build" first.');
  process.exit(1);
}

createServer((req, res) => {
  const file = resolve(new URL(req.url, 'http://x').pathname);
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404).end('Not found');
    return;
  }
  const type = TYPES[extname(file)] || 'application/octet-stream';
  let body = readFileSync(file);
  if (type === 'text/html') body = Buffer.from(body.toString().replace('<head>', `<head>\n    ${SHIM}`));
  res.writeHead(200, { 'content-type': type, 'cache-control': 'no-store' }).end(body);
}).listen(PORT, '127.0.0.1', () => console.log(`Demo: http://localhost:${PORT}/`));
