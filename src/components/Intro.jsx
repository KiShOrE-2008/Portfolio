import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MOTION_OK } from '../motion.js';

export const showIntro = window.matchMedia(MOTION_OK).matches;
export const INTRO_OPEN = 'kkv:intro-open';

// Progress follows real loading, but never finishes before MIN_MS and never blocks past MAX_MS.
const MIN_MS = 2400;
const MAX_MS = 5000;
// The Fieldwork photos load on their own as the visitor nears them (see Fieldwork.jsx).
const PRELOAD = ['/img/kishore.webp'];

const lines = [
  [0, '$', 'connect kishore-kv-portfolio.vercel.app:443'],
  [0.15, '→', 'SYN'],
  [0.3, '←', 'SYN, ACK'],
  [0.42, '→', 'ACK'],
  [0.6, '→', 'TLS 1.3 ClientHello'],
  [0.78, '←', 'ServerHello · certificate ok'],
  [1, '✓', 'Session established'],
];
const stages = ['Full-stack', 'Apps', 'Networks', 'Security', 'Radio'];

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    img.src = src;
  });

const pageLoaded = () =>
  new Promise((resolve) => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });

// Opening screen on every page load: a percentage driven by what has actually loaded,
// then the screen splits along the wire and opens onto the hero.
export default function Intro() {
  const root = useRef(null);
  const fill = useRef(null);
  const pct = useRef(null);
  const status = useRef(null);
  const [gone, setGone] = useState(!showIntro);

  // Swap out the plain dark screen from index.html as soon as React is ready.
  useLayoutEffect(() => {
    document.getElementById('boot')?.remove();
  }, []);

  useEffect(() => {
    if (gone) return undefined;
    const html = document.documentElement;
    html.style.overflow = 'hidden';

    const jobs = [document.fonts?.ready ?? Promise.resolve(), pageLoaded(), ...PRELOAD.map(loadImage)];
    let done = 0;
    jobs.forEach((job) => job.finally(() => { done += 1; }));

    const logRows = gsap.utils.toArray('.intro-line', root.current);
    const stageRows = gsap.utils.toArray('.intro-stage', root.current);
    const start = performance.now();
    let shown = 0;
    let exit = null;

    const open = () => {
      status.current.textContent = 'Connected';
      exit = gsap
        .timeline({
          delay: 0.2,
          onComplete: () => {
            html.style.overflow = '';
            setGone(true);
            ScrollTrigger.refresh();
          },
        })
        .to('.intro-content', { opacity: 0, duration: 0.25, ease: 'none' })
        .call(() => window.dispatchEvent(new Event(INTRO_OPEN)), null, 0.3)
        .to('.intro-panel.top', { yPercent: -101, duration: 1, ease: 'power4.inOut' }, 0.2)
        .to('.intro-panel.bottom', { yPercent: 101, duration: 1, ease: 'power4.inOut' }, 0.2);
    };

    const tick = () => {
      const elapsed = performance.now() - start;
      const real = elapsed >= MAX_MS ? 1 : done / jobs.length;
      const target = Math.min(real, elapsed / MIN_MS);
      shown += (target - shown) * 0.14;
      if (target === 1 && shown > 0.995) shown = 1;

      pct.current.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      fill.current.style.transform = `scaleX(${shown})`;
      logRows.forEach((row, i) => row.classList.toggle('on', shown >= lines[i][0]));
      stageRows.forEach((row, i) => row.classList.toggle('on', shown >= i / (stages.length - 1)));

      if (shown === 1) {
        gsap.ticker.remove(tick);
        open();
      }
    };
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      exit?.kill();
      html.style.overflow = '';
    };
  }, [gone]);

  if (gone) return null;
  return (
    <div className="intro" ref={root} data-lenis-prevent aria-hidden="true">
      <div className="intro-panel top" />
      <div className="intro-panel bottom" />
      <div className="intro-content">
        <div className="intro-top mono">
          <span>Kishore K V</span>
          <span ref={status}>Connecting</span>
        </div>
        <ol className="intro-lines mono">
          {lines.map(([, sym, text]) => (
            <li className={`intro-line${sym === '✓' ? ' ok' : ''}`} key={text}>
              <span className="intro-sym">{sym}</span>
              <span>{text}</span>
            </li>
          ))}
        </ol>
        <div className="intro-wire"><div className="intro-wire-fill" ref={fill} /></div>
        <ol className="intro-stages mono">
          {stages.map((s) => <li className="intro-stage" key={s}>{s}</li>)}
        </ol>
        <p className="intro-pct"><span ref={pct}>000</span><small>%</small></p>
      </div>
    </div>
  );
}
