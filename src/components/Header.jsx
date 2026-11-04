import { useEffect, useState } from 'react';
import { links } from '../data/profile.js';

const nav = [
  ['About', '#about'],
  ['Work', '#work'],
  ['Defence', '#defence'],
  ['Radio', '#radio'],
  ['Fieldwork', '#fieldwork'],
  ['Skills', '#skills'],
  ['Notes', '#notes'],
  ['Contact', '#contact'],
];

export default function Header() {
  const [pct, setPct] = useState(0);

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
      </div>
    </header>
  );
}
