import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import nodemailer from 'nodemailer';
import { buildResumeEmail, cleanName, isEmail } from './_resume-email.js';

const RESUME = 'Kishore_KV_Resume.pdf';
const HOUR = 60 * 60 * 1000;
const MIN_FILL_MS = 1500;

// Best-effort limits. They reset when Vercel starts a fresh instance, so they slow abuse
// down rather than stop it completely; Gmail's own daily sending cap is the hard limit.
const hits = new Map();
const allow = (key, max) => {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= max) return false;
  hits.set(key, [...recent, now]);
  return true;
};

const sameOrigin = (req) => {
  try {
    return new URL(req.headers.origin).host === req.headers.host;
  } catch {
    return false;
  }
};

async function loadResume() {
  try {
    return await readFile(join(process.cwd(), 'public', RESUME));
  } catch {
    const res = await fetch(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}/${RESUME}`);
    if (!res.ok) throw new Error(`résumé fetch responded ${res.status}`);
    return Buffer.from(await res.arrayBuffer());
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method' });
  }
  if (!sameOrigin(req)) return res.status(403).json({ error: 'origin' });

  const { name, email, website, elapsed } = typeof req.body === 'object' && req.body ? req.body : {};

  // `website` is a hidden field only bots fill in; they get a success reply and no email.
  if (website) return res.status(200).json({ ok: true });
  if (!isEmail(email)) return res.status(400).json({ error: 'email' });
  if (!(Number(elapsed) >= MIN_FILL_MS)) return res.status(400).json({ error: 'too-fast' });

  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return res.status(503).json({ error: 'not-configured' });

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
  const address = email.toLowerCase();
  if (!allow(`ip:${ip}`, 3) || !allow(`to:${address}`, 1)) return res.status(429).json({ error: 'limit' });

  try {
    const content = await loadResume();
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
    });
    const from = { name: 'Kishore K V', address: GMAIL_USER };
    const clean = cleanName(name);

    await transport.sendMail({
      ...buildResumeEmail(clean),
      from,
      to: address,
      attachments: [{ filename: RESUME, content, contentType: 'application/pdf' }],
    });
    // A copy of who asked, so Kishore can follow up.
    await transport.sendMail({
      from,
      to: GMAIL_USER,
      subject: 'Portfolio: someone requested your résumé',
      text: `Name: ${clean || '(not given)'}\nEmail: ${address}`,
    }).catch(() => {});

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('request-resume failed:', err.message);
    hits.delete(`to:${address}`); // Nothing was delivered, so let them try again.
    return res.status(502).json({ error: 'send-failed' });
  }
}
