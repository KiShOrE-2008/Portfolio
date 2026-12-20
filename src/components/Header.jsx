import { useEffect, useState } from 'react';
import { links } from '../data/profile.js';
import { useTheme } from '../theme.js';

const nav = [
  ['About', '#about'],
  ['Work', '#work'],
  ['Fieldwork', '#fieldwork'],
  ['Skills', '#skills'],
  ['Notes', '#notes'],
  ['Contact', '#contact'],
];

export default function Header() {
  const [pct, setPct] = useState(0);
  const [theme, toggleTheme] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setPct(max > 0 ? Math.round((window.scrollY / max) * 100) : 0);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="topbar">
      <a href="#top" className="topbar-name">Kishore K V</a>
      <nav aria-label="Sections">
        <ul>
          {nav.map(([label, href]) => (
            <li key={href}><a href={href}>{label}</a></li>
          ))}
        </ul>
      </nav>
      <div className="topbar-end mono">
        <span className="topbar-pct" aria-hidden="true">{String(pct).padStart(3, '0')}%</span>
        <a className="topbar-gh" href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={links.resume} target="_blank" rel="noopener noreferrer">Résumé</a>
        <button
          type="button"
          className="theme-toggle"
          onClick={(e) => toggleTheme(e.currentTarget)}
          aria-label={`Switch to ${next} theme`}
          title={`Switch to ${next} theme`}
        >
          {/* One icon that morphs: a moon in the light theme, a sun in the dark theme (CSS drives it). */}
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <mask id="theme-toggle-cut">
              <rect width="24" height="24" fill="#fff" />
              <circle className="tt-cut" cx="17" cy="7" r="6" fill="#000" />
            </mask>
            <circle className="tt-body" cx="12" cy="12" r="8" fill="currentColor" mask="url(#theme-toggle-cut)" />
            <g className="tt-rays" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7" />
            </g>
          </svg>
        </button>
      </div>
    </header>
  );
}
