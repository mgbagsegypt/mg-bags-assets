/* MG Bags: the «وصل حديثًا» order, worked out here instead of in the browser.

   The site used to ask the GitHub API from the visitor's browser which commits
   touched which product folder: one list call plus up to ten commit-detail calls
   per page load, against 60 requests an hour per IP. After a handful of visits
   the calls failed and the section quietly fell back to code order.

   This script walks git history once, on every push, and writes
   data/newest.json: every product folder, newest first.

     node scripts/newest.mjs

   Nothing here is specific to one machine: it reads the working tree and git. */

import { execFileSync } from 'node:child_process';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'newest.json');
const IMG = /\.(jpe?g|png|webp|avif)$/i;
const SCAN = 80;          /* how many commits back the ranking looks */

function isDir(p) {
  try { return statSync(p).isDirectory(); } catch (e) { return false; }
}

/* every folder that holds product photos: brands/<brand>/<category>/<product>
   and brands/<brand>/<product>, the same rule assets/products.js uses. */
function productDirs() {
  const out = [];
  const brandsDir = join(ROOT, 'brands');
  for (const brand of readdirSync(brandsDir)) {
    const bd = join(brandsDir, brand);
    if (!isDir(bd)) continue;
    if (readdirSync(bd).some((f) => IMG.test(f))) out.push(`brands/${brand}`);
    for (const second of readdirSync(bd)) {
      const sd = join(bd, second);
      if (!isDir(sd)) continue;
      if (readdirSync(sd).some((f) => IMG.test(f))) { out.push(`brands/${brand}/${second}`); continue; }
      for (const third of readdirSync(sd)) {
        const td = join(sd, third);
        if (!isDir(td)) continue;
        if (readdirSync(td).some((f) => IMG.test(f))) out.push(`brands/${brand}/${second}/${third}`);
      }
    }
  }
  return out;
}

/* git log, newest first: for every commit, the paths it changed. quotePath off so
   Arabic folder names come back as they are. */
function commitsNewestFirst() {
  const raw = execFileSync(
    'git',
    ['-c', 'core.quotePath=false', 'log', `-n${SCAN}`, '--name-only', '--pretty=format:@@%H', '--', 'brands'],
    { cwd: ROOT, encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 }
  );
  const commits = [];
  let current = null;
  for (const line of raw.split('\n')) {
    if (line.startsWith('@@')) {
      current = { sha: line.slice(2).trim(), paths: [] };
      commits.push(current);
    } else if (current && line.trim()) {
      current.paths.push(line.trim());
    }
  }
  return commits;
}

const dirs = productDirs();
const known = new Set(dirs);
const rank = new Map();          /* dir -> index of the newest commit that touched it */

const commits = commitsNewestFirst();

commits.forEach((commit, index) => {
  for (const p of commit.paths) {
    const dir = p.split('/').slice(0, -1).join('/');
    if (known.has(dir) && !rank.has(dir)) rank.set(dir, index);
  }
});

const order = dirs
  .filter((d) => rank.has(d))
  .sort((a, b) => rank.get(a) - rank.get(b))
  .concat(dirs.filter((d) => !rank.has(d)).sort());

const data = {
  generated_at: new Date().toISOString(),
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(),
  commits_scanned: commits.length,
  products: order.length,
  order
};

writeFileSync(OUT, JSON.stringify(data, null, 1) + '\n', 'utf8');
console.log(`wrote ${order.length} products, ${rank.size} ranked by commit, to data/newest.json`);
