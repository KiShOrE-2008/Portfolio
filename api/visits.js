// Counts visits in Upstash Redis over its REST API. GET returns the total; POST adds one first.
// The browser only POSTs once a day (see src/components/Visits.jsx). Nothing about the visitor
// is stored, only the total and the day counting began.
const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 30; // Per connection. Generous, because a whole college can share one address.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse/i;

// Best effort: this resets when Vercel starts a fresh instance.
const hits = new Map();
const allow = (ip) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= MAX_PER_HOUR) return false;
  hits.set(ip, [...recent, now]);
  return true;
};

const sameOrigin = (req) => {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
};

async function redis(commands) {
  // Vercel's integration sets the KV_ names; a database made on upstash.com uses the others.
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const res = await fetch(`${url.replace(/\/$/, '')}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`redis responded ${res.status}`);
  const replies = await res.json();
  const failed = replies.find((r) => r.error);
  if (failed) throw new Error(failed.error);
  return replies.map((r) => r.result);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  }

  let count = false;
  if (req.method === 'POST') {
    if (!sameOrigin(req)) return res.status(403).json({ error: 'origin' });
    const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
    // Preview deployments, bots and repeat senders see the total without adding to it.
    count = process.env.VERCEL_ENV === 'production' && !BOT.test(req.headers['user-agent'] ?? '') && allow(ip);
  }

  try {
    const today = new Date().toISOString().slice(0, 10);
    const add = count ? [['INCR', 'visits:total'], ['SETNX', 'visits:since', today]] : [];
    const replies = await redis([...add, ['GET', 'visits:total'], ['GET', 'visits:since']]);
    if (!replies) return res.status(503).json({ error: 'not-configured' });
    const [total, since] = replies.slice(-2);
    return res.status(200).json({ total: Number(total) || 0, since });
  } catch (err) {
    console.error('visits failed:', err.message);
    return res.status(502).json({ error: 'unavailable' });
  }
}
