import { useEffect, useRef } from 'react';
import { channels } from '../data/profile.js';
import { THEME_CHANGE } from '../theme.js';
import { useVisits } from '../visits.js';

// The hero shows the visit count once it reaches this; the footer always shows it.
const VISITS_FROM = 100;

// Each channel gets its own waveform, roughly what that kind of work "looks like" on a wire.
// x is 0–1 across the screen, t is seconds. Return roughly -1..1.
const noise = (x) => {
  const s = Math.sin(x * 12.9898) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
};
const waves = {
  // Full-stack: a clean digital clock.
  CH1: (x, t) => Math.tanh(7 * Math.sin((x * 9 - t * 0.9) * Math.PI)),
  // Apps: a triangle wave, steady and repeating like a UI frame loop.
  CH2: (x, t) => (2 / Math.PI) * Math.asin(Math.sin((x * 14 + t * 1.2) * Math.PI)),
  // Networking: bursts of packets with gaps between them.
  CH3: (x, t) => {
    const gate = Math.sin((x * 3 - t * 0.5) * Math.PI) > 0.25 ? 1 : 0.06;
    return gate * Math.tanh(9 * Math.sin((x * 40 - t * 5) * Math.PI));
  },
  // Security: a noise floor and the occasional anomaly moving through it.
  CH4: (x, t) => {
    const p = ((t * 0.12) % 1.4) - 0.2;
    const spike = Math.exp(-((x - p) ** 2) / 0.0004) * Math.sin(x * 400);
    return 0.16 * noise(x * 300 + Math.floor(t * 20)) + 0.95 * spike;
  },
  // Radio: an AM carrier, still tuning in.
  CH5: (x, t) => (0.45 + 0.55 * Math.sin((x * 2.2 - t * 0.4) * Math.PI)) * Math.sin((x * 60 - t * 7) * Math.PI),
};

// `level.current` (0–1) is driven by scroll: at 1 there are five lanes, at 0 they
// have collapsed into one flat line.
export default function Scope({ level }) {
  const canvas = useRef(null);
  const clock = useRef(null);
  const visits = useVisits();

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    const still = !window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let hover = -1;
    let lastClock = 0;

    const css = getComputedStyle(cv);
    let c = {};
    const readColors = () => {
      c = {
        ink: css.getPropertyValue('--ink').trim(),
        dim: css.getPropertyValue('--ink-3').trim(),
        accent: css.getPropertyValue('--accent').trim(),
        grid: css.getPropertyValue('--grid').trim(),
        rule: css.getPropertyValue('--rule').trim(),
      };
    };
    readColors();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (ms) => {
      const t = ms / 1000;
      const lv = level.current;
      ctx.clearRect(0, 0, w, h);

      // Graticule.
      ctx.lineWidth = 1;
      ctx.strokeStyle = c.grid;
      ctx.beginPath();
      for (let i = 1; i < 12; i++) {
        const x = Math.round((w / 12) * i) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let i = 1; i < 8; i++) {
        const y = Math.round((h / 8) * i) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Without a pointer (phones), the highlight walks through the channels on its own.
      const active = hover >= 0 ? hover : Math.floor(t / 2.4) % channels.length;
      const lane = h / channels.length;
      const mid = h / 2;

      channels.forEach((ch, i) => {
        const fn = waves[ch.ch];
        const base = mid + (i + 0.5 - channels.length / 2) * lane * lv;
        const amp = lane * 0.34 * lv;
        const on = i === active;
        ctx.strokeStyle = on ? c.accent : c.ink;
        ctx.globalAlpha = on ? 1 : 0.28 + 0.5 * (1 - lv);
        ctx.lineWidth = on ? 2 : 1.25;
        ctx.beginPath();
        for (let px = 0; px <= w; px += 2) {
          const y = base - amp * fn(px / w, t);
          if (px === 0) ctx.moveTo(px, y);
          else ctx.lineTo(px, y);
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      if (clock.current && ms - lastClock > 500) {
        lastClock = ms;
        clock.current.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false }) + ' IST';
      }
    };

    const loop = (ms) => {
      if (visible) draw(ms);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e) => {
      const r = cv.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) { hover = -1; return; }
      hover = Math.min(channels.length - 1, Math.floor(((e.clientY - r.top) / r.height) * channels.length));
    };
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });

    // Re-read the palette when the theme switches; a still scope also needs one redraw.
    const onTheme = () => {
      readColors();
      if (still) draw(1200);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener(THEME_CHANGE, onTheme);
    if (still) {
      draw(1200);
    } else {
      io.observe(cv);
      window.addEventListener('pointermove', onMove, { passive: true });
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener(THEME_CHANGE, onTheme);
      window.removeEventListener('pointermove', onMove);
    };
  }, [level]);

  return (
    <div className="scope">
      <canvas ref={canvas} aria-hidden="true" />
      <ul className="scope-lanes mono" aria-label="Areas I work in">
        {channels.map((c) => (
          <li key={c.ch} className={c.state}>
            <span className="lane-tag">
              <span className="scope-ch">{c.ch}</span> {c.name}
              {c.state === 'tuning' && <span className="tuning"> · just started</span>}
            </span>
          </li>
        ))}
      </ul>
      <div className="scope-chrome mono" aria-hidden="true">
        <span>
          KKV · 5 CH
          {visits?.total >= VISITS_FROM && ` · ${visits.total.toLocaleString('en-IN')} visits`}
        </span>
        <span ref={clock}>--:--:-- IST</span>
        <span>Hover a channel</span>
        <span>Trig ▲ scroll</span>
      </div>
    </div>
  );
}
