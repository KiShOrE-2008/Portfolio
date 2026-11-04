import { getStats } from './_stats.js';

// Vercel's edge cache serves this for 6 hours, so visitors never hit LeetCode or GitHub directly.
// A partial result is cached briefly so a failed source is retried soon.
export default async function handler(req, res) {
  const stats = await getStats();
  const complete = stats.leetcode && stats.github;
  res.setHeader(
    'Cache-Control',
    complete ? 'public, s-maxage=21600, stale-while-revalidate=86400' : 'public, s-maxage=300',
  );
  res.status(200).json(stats);
}
