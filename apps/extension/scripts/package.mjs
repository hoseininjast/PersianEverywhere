// Zips dist/chrome and dist/firefox into <repo>/release/, plus a source archive
// (Mozilla asks for the source of bundled add-ons during review).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const appRoot = fileURLToPath(new URL('..', import.meta.url));
const repoRoot = fileURLToPath(new URL('../../../', import.meta.url));
const { version } = JSON.parse(readFileSync(join(appRoot, 'package.json'), 'utf8'));
const release = join(repoRoot, 'release');
mkdirSync(release, { recursive: true });

// Fixed timestamp so the same input gives byte-identical zips.
const MTIME = new Date('2026-01-01T00:00:00Z');

function filesUnder(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...filesUnder(p));
    else out.push(p);
  }
  return out;
}

function zipFiles(base, files, outName) {
  const entries = {};
  for (const f of files) entries[relative(base, f).split('\\').join('/')] = [readFileSync(f), { mtime: MTIME }];
  const data = zipSync(entries, { level: 9 });
  const out = join(release, outName);
  writeFileSync(out, data);
  console.log(`${relative(repoRoot, out)}  ${(data.length / 1024).toFixed(1)} KiB  (${files.length} files)`);
}

for (const target of ['chrome', 'firefox']) {
  const dir = join(appRoot, 'dist', target);
  if (!existsSync(join(dir, 'manifest.json'))) throw new Error(`Run "npm run build" first: ${dir} is missing`);
  zipFiles(dir, filesUnder(dir), `persian-everywhere-${target}-v${version}.zip`);
}

// Source archive: every git-visible file (tracked, plus new files that are not
// ignored), so a build from the archive matches the working tree even before
// the changes are committed. Planning notes are left out.
try {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
    cwd: repoRoot,
  })
    .toString()
    .split('\0')
    .filter((f) => f && f !== 'MIGRATION_PLAN.md');
  zipFiles(repoRoot, files.map((f) => join(repoRoot, f)).filter((f) => existsSync(f)), `persian-everywhere-source-v${version}.zip`);
} catch (err) {
  console.warn('Skipping source archive (not a git checkout?):', err.message);
}
