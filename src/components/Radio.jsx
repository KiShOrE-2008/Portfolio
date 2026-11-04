import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { radioLog } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

const stops = [
  { mhz: 98.4, name: 'FM broadcast', use: 'Music and news.' },
  { mhz: 125, name: 'Airband', use: 'Pilots talking to air traffic control.' },
  { mhz: 433.9, name: 'ISM 433', use: 'Key fobs and small wireless sensors.' },
  { mhz: 900, name: 'GSM 900', use: 'Mobile networks.' },
  { mhz: 1090, name: 'ADS-B', use: 'Aircraft broadcasting where they are.' },
  { mhz: 1575.42, name: 'GPS L1', use: 'Satellites telling your phone where it is.' },
  { mhz: 2450, name: 'Wi-Fi 2.4 GHz', use: 'Probably your router, right now.' },
];

// Wavelength in metres is about 300 / frequency in MHz.
const wavelength = (mhz) => 300 / mhz;
const formatFreq = (mhz) => (mhz >= 1000 ? `${(mhz / 1000).toFixed(3)} GHz` : `${mhz.toFixed(1)} MHz`);
const formatWave = (m) => (m >= 1 ? `${m.toFixed(2)} m` : `${(m * 100).toFixed(1)} cm`);

// Each stop holds for a moment, then eases across to the next one.
function tune(p) {
  const t = p * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(t));
  const f = Math.min(1, Math.max(0, (t - i - 0.3) / 0.4));
  const e = f * f * (3 - 2 * f);
  const a = Math.log(stops[i].mhz);
  const b = Math.log(stops[i + 1].mhz);
  return { mhz: Math.exp(a + (b - a) * e), index: e > 0.5 ? i + 1 : i };
}

export default function Radio({ n }) {
  const root = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const freq = useRef(null);
  const wave = useRef(null);
  const progress = useRef(0);
  const [motion] = useState(() => window.matchMedia(MOTION_OK).matches);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        ScrollTrigger.create({
          trigger: stage.current,
          start: 'top top',
          end: '+=300%',
          pin: true,
          scrub: 0.4,
          onUpdate: (self) => {
            progress.current = self.progress;
            setActive(tune(self.progress).index);
          },
        });
      });
    },
    { scope: root },
  );

  // The wave is to scale: the screen stands for a fixed distance, so what you see is the
  // real wavelength at that frequency, shown against a 1 m ruler.
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    let w = 0;
    let h = 0;
    let metres = 10;
    let raf = 0;
    let visible = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      metres = w < 700 ? 5 : 10;
    };

    const draw = (t) => {
      const { mhz } = tune(progress.current);
      const px = (wavelength(mhz) / metres) * w;
      const mid = h / 2;
      const amp = h * 0.38;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(21, 20, 15, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, Math.round(mid) + 0.5);
      ctx.lineTo(w, Math.round(mid) + 0.5);
      ctx.stroke();

      ctx.strokeStyle = '#15140f';
      ctx.lineWidth = w < 700 ? 2 : 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 0.5) {
        const y = mid - amp * Math.sin((x / px - t * 0.5) * Math.PI * 2);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      if (freq.current) freq.current.textContent = formatFreq(mhz);
      if (wave.current) wave.current.textContent = formatWave(wavelength(mhz));
    };

    const loop = (ms) => {
      if (visible) draw(ms / 1000);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const onResize = () => {
      resize();
      if (!motion) draw(0.2);
    };
    resize();
    window.addEventListener('resize', onResize);
    if (motion) {
      io.observe(cv);
      raf = requestAnimationFrame(loop);
    } else {
      draw(0.2);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [motion]);

  const stop = stops[active];

  return (
    <section className="radio" id="radio" data-section="Radio" ref={root}>
      <div className={`radio-stage${motion ? '' : ' is-static'}`} ref={stage}>
        <header className="radio-head">
          <p className="mono"><b>{n}</b> CH5 · just started</p>
          <h2>Radio, from zero</h2>
        </header>

        <div className="radio-wave">
          <canvas ref={canvas} aria-hidden="true" />
          <div className="radio-scale mono" aria-hidden="true">
            <i />
            <span>1 m, drawn to scale</span>
          </div>
        </div>

        {motion ? (
          <>
            <div className="radio-read">
              <p className="radio-freq mono" ref={freq} aria-hidden="true">98.4 MHz</p>
              <div className="radio-now" key={stop.name}>
                <p className="radio-name">{stop.name}</p>
                <p className="radio-use">{stop.use}</p>
                <p className="radio-len mono">One wave is <b ref={wave}>{formatWave(wavelength(stop.mhz))}</b> long</p>
              </div>
            </div>
            <ol className="radio-stops mono" aria-hidden="true">
              {stops.map((s, i) => (
                <li key={s.name} className={i === active ? 'on' : i < active ? 'done' : ''}><span>{s.name}</span></li>
              ))}
            </ol>
          </>
        ) : (
          <ul className="radio-table">
            {stops.map((s) => (
              <li key={s.name}>
                <span className="radio-name">{s.name}</span>
                <span className="mono">{formatFreq(s.mhz)} · {formatWave(wavelength(s.mhz))}</span>
                <span className="radio-use">{s.use}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="section radio-after">
        <p className="radio-intro" data-reveal>
          I’ve only just started learning radio technology, so this section is a log, not a showcase.
        </p>
        <div className="radio-log">
          <h3 className="mono small-head">Log</h3>
          <ol>
            {radioLog.map((e) => (
              <li key={e.when + e.entry} data-reveal>
                <span className="mono">{e.when}</span>
                <span>{e.entry}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
