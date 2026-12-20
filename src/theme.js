import { useEffect, useState } from 'react';

// Light or dark, light by default. The choice is applied before first paint by the inline script in
// index.html; this module keeps it in step afterwards and tells canvases to recolour.
const KEY = 'theme';
export const THEME_CHANGE = 'themechange';
const META = { light: '#f1eee6', dark: '#121110' };

export const currentTheme = () => document.documentElement.dataset.theme || 'light';

function swap(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[theme]);
  window.dispatchEvent(new CustomEvent(THEME_CHANGE, { detail: theme }));
}

// `origin` is where the switch was pressed, in viewport pixels; the new theme grows from there.
function apply(theme, animate, origin) {
  const root = document.documentElement;
  if (root.dataset.theme === theme) return;
  const motion = animate && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  if (!motion) {
    swap(theme);
    return;
  }

  // Circle reveal: the browser snapshots the old page, and the new one grows out of the button.
  if (document.startViewTransition) {
    const x = origin?.x ?? window.innerWidth - 40;
    const y = origin?.y ?? 24;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => swap(theme));
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => {});
    return;
  }

  // Browsers without view transitions: colours ease across instead.
  root.classList.add('theme-anim');
  swap(theme);
  setTimeout(() => root.classList.remove('theme-anim'), 350);
}

export function useTheme() {
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const onChange = (e) => setTheme(e.detail);
    window.addEventListener(THEME_CHANGE, onChange);
    return () => window.removeEventListener(THEME_CHANGE, onChange);
  }, []);

  // Pass the button (or any element) so the reveal starts from its centre.
  const toggle = (from) => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch { /* private mode: still switch for this visit */ }
    const r = from?.getBoundingClientRect?.();
    apply(next, true, r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : undefined);
  };

  return [theme, toggle];
}
