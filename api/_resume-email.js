// Builds the email sent to anyone who asks for the résumé.
// Files starting with _ inside api/ are not deployed as routes.

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// A name appears inside mail sent from Kishore's address, so only plain names get through.
// Anything else (links, symbols, long text) is dropped, which stops the form carrying spam.
export const cleanName = (value) => {
  if (typeof value !== 'string') return '';
  const name = value.trim().replace(/\s+/g, ' ');
  return name.length <= 60 && /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u.test(name) ? name : '';
};

export const isEmail = (value) =>
  typeof value === 'string' && value.length <= 254 && /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/.test(value);

const PROJECTS = [
  ['iDAM', 'Two-sided parking marketplace, web and Android (React, Supabase, Razorpay)', 'https://github.com/KiShOrE-2008/iDAM'],
  ['NetScope', 'Network discovery and monitoring (Java 21, Spring Boot, PostgreSQL)', 'https://github.com/KiShOrE-2008/Netscope'],
  ['Netguard NOC', 'Predicts network device failures 12 hours ahead (Python, machine learning)', 'https://github.com/KiShOrE-2008/Netguard-NOC'],
  ['Tracex', 'Digital forensics workspace, built with two teammates (React, TypeScript)', 'https://github.com/KiShOrE-2008/Tracex'],
  ['RiskGuard AI', 'Payment fraud detection, Razorpay hackathon (FastAPI, XGBoost)', 'https://github.com/KiShOrE-2008/RiskGuard'],
];

const LINKS = [
  ['Portfolio', 'https://kishore-kv-portfolio.vercel.app/'],
  ['GitHub', 'https://github.com/KiShOrE-2008'],
  ['LinkedIn', 'https://www.linkedin.com/in/kishore-k-v-090491349/'],
  ['LeetCode', 'https://leetcode.com/u/Kishore2008/'],
];

const INTRO = 'I’m an IT student at Chennai Institute of Technology (B.Tech, 2025–2029). I build full-stack web and Android apps, tools that monitor networks, and software for security work. I’m open to internships.';
const FIELDWORK = 'In June 2026 I completed the Amroha Police Cyber Security Internship Program (APCSIP-2026), and from January to March 2026 I completed a 10-week ethical hacking internship with EduSkills.';

export function buildResumeEmail(name) {
  const greeting = name ? `Hi ${name},` : 'Hi,';
  const text = [
    greeting,
    '',
    'Thanks for asking. My résumé is attached, and here’s a short summary.',
    '',
    INTRO,
    '',
    'Selected projects:',
    ...PROJECTS.map(([title, what, url]) => `- ${title}: ${what}\n  ${url}`),
    '',
    FIELDWORK,
    '',
    ...LINKS.map(([label, url]) => `${label}: ${url}`),
    '',
    'Just reply to this email if you’d like to talk.',
    '',
    'Kishore K V',
  ].join('\n');

  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#15140f;max-width:560px">
<p>${escapeHtml(greeting)}</p>
<p>Thanks for asking. My résumé is attached, and here’s a short summary.</p>
<p>${INTRO}</p>
<p style="margin-bottom:6px"><strong>Selected projects</strong></p>
<ul style="margin-top:0;padding-left:20px">
${PROJECTS.map(([title, what, url]) => `<li><a href="${url}" style="color:#d9431a">${title}</a>: ${what}</li>`).join('\n')}
</ul>
<p>${FIELDWORK}</p>
<p>${LINKS.map(([label, url]) => `<a href="${url}" style="color:#d9431a">${label}</a>`).join(' · ')}</p>
<p>Just reply to this email if you’d like to talk.</p>
<p>Kishore K V</p>
</div>`;

  return { subject: 'Kishore K V: résumé and summary', text, html };
}
