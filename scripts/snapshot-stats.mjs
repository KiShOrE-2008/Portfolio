// Refreshes public/stats.json before a build. If a source is down, the last good value is
// kept and the build carries on: stats must never be the reason a deploy fails.
import { readFile, writeFile } from 'node:fs/promises';
import { getStats } from '../api/_stats.js';

const file = new URL('../public/stats.json', import.meta.url);
const old = await readFile(file, 'utf8').then(JSON.parse).catch(() => ({}));

try {
  const fresh = await getStats();
  const merged = {
    leetcode: fresh.leetcode ?? old.leetcode ?? null,
    github: fresh.github ?? old.github ?? null,
    updatedAt: fresh.updatedAt,
  };
  await writeFile(file, JSON.stringify(merged));
  console.log(`stats snapshot: leetcode ${merged.leetcode ? 'ok' : 'missing'}, github ${merged.github ? 'ok' : 'missing'}`);
} catch (err) {
  console.warn(`stats snapshot skipped: ${err.message}`);
}
