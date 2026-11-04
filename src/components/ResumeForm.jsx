import { useRef, useState } from 'react';
import gsap from 'gsap';
import { links } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

const ERRORS = {
  email: 'That email doesn’t look right. Please check it.',
  'too-fast': 'That was very quick. Please try again.',
  limit: 'That address already has a request from the last hour. Check your inbox and spam folder.',
};

const BUTTON_TEXT = 'Send it to me';
const HOPS = ['Form', 'Server', 'Gmail', 'Inbox'];
const GLYPHS = '01<>/#%$&*+=';
const TRAIL = 4;

async function post(body) {
  try {
    const res = await fetch('/api/request-resume', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && data.ok ? { ok: true } : { ok: false, error: data.error };
  } catch {
    return { ok: false };
  }
}

// Letters flicker through random glyphs, then settle left to right on the final text.
function scramble(el, to, duration) {
  const state = { p: 0 };
  return gsap.to(state, {
    p: 1,
    duration,
    ease: 'none',
    onUpdate: () => {
      const settled = Math.floor(state.p * to.length);
      el.textContent = [...to]
        .map((ch, i) => (i < settled || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
        .join('');
    },
  });
}

// Sparks thrown out from one point, falling under a little gravity.
function burst(canvas, x, y) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const sparks = Array.from({ length: 90 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 7;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1.5,
      size: 1.5 + Math.random() * 3,
      life: 1,
      fade: 0.012 + Math.random() * 0.018,
      light: Math.random() > 0.7,
    };
  });

  const tick = () => {
    ctx.clearRect(0, 0, rect.width, rect.height);
    let alive = false;
    sparks.forEach((s) => {
      if (s.life <= 0) return;
      alive = true;
      s.x += s.vx;
      s.y += s.vy;
      s.vx *= 0.975;
      s.vy = s.vy * 0.975 + 0.09;
      s.life -= s.fade;
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = s.light ? '#ebe7dc' : '#ff6b3d';
      ctx.fillRect(s.x, s.y, s.size, s.size);
    });
    if (!alive) {
      gsap.ticker.remove(tick);
      ctx.clearRect(0, 0, rect.width, rect.height);
    }
  };
  gsap.ticker.add(tick);
}

export default function ResumeForm() {
  const opened = useRef(Date.now());
  const form = useRef(null);
  const fields = useRef(null);
  const button = useRef(null);
  const buttonText = useRef(null);
  const tx = useRef(null);
  const track = useRef(null);
  const line = useRef(null);
  const sparks = useRef(null);
  const [state, setState] = useState('idle');
  const [message, setMessage] = useState('');

  const q = (selector) => gsap.utils.toArray(selector, form.current);
  const nodeX = (i) => (track.current.clientWidth * i) / (HOPS.length - 1);

  const setLine = (text) =>
    gsap
      .timeline()
      .to(line.current, { yPercent: -60, opacity: 0, duration: 0.14, ease: 'power2.in' })
      .call(() => { line.current.textContent = text; })
      .fromTo(line.current, { yPercent: 60 }, { yPercent: 0, opacity: 1, duration: 0.22, ease: 'power3.out' });

  const lightNode = (i) => {
    const node = q('.tx-node')[i];
    node.classList.add('on');
    gsap.fromTo(node.querySelector('i'), { scale: 1 }, { scale: 1.7, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' });
    gsap.fromTo(node.querySelector('u'), { scale: 0.4, opacity: 0.9 }, { scale: 3.4, opacity: 0, duration: 0.7, ease: 'power2.out' });
  };

  const hop = (i, duration, ease = 'power2.inOut') =>
    gsap
      .timeline()
      .to('.tx-dot', { x: nodeX(i), duration, ease, stagger: 0.035 }, 0)
      .to('.tx-fill', { scaleX: i / (HOPS.length - 1), duration, ease }, 0)
      .call(() => lightNode(i));

  // Stage one: the form dissolves, the button collapses, and a packet flies onto the wire.
  const launch = async () => {
    const width = button.current.offsetHeight;
    await gsap
      .timeline()
      .to('.resume-form-fields label', { opacity: 0, y: -14, duration: 0.28, stagger: 0.07, ease: 'power2.in' }, 0)
      .add(scramble(buttonText.current, 'TRANSMIT', 0.42), 0)
      .to(fields.current, { minHeight: 176, duration: 0.45, ease: 'power3.inOut' }, 0.1)
      .to(buttonText.current, { opacity: 0, duration: 0.14 }, 0.44)
      .to(button.current, { width, minWidth: width, paddingInline: 0, duration: 0.3, ease: 'back.in(2)' }, 0.44);

    gsap.set(tx.current, { display: 'grid' });
    const from = button.current.getBoundingClientRect();
    const base = track.current.getBoundingClientRect();
    const startX = from.left + from.width / 2 - base.left;
    const startY = from.top + from.height / 2 - base.top;
    gsap.set('.tx-dot', { x: startX, y: startY, opacity: 1 });
    gsap.set(button.current, { opacity: 0 });
    line.current.textContent = 'Checking your address';

    await gsap
      .timeline()
      .fromTo('.tx-rail', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.inOut' }, 0)
      .fromTo('.tx-node', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.07, ease: 'back.out(2)' }, 0.12)
      .fromTo(line.current, { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.25)
      .to('.tx-dot', { x: 0, duration: 0.55, ease: 'power2.inOut', stagger: 0.035 }, 0)
      .to('.tx-dot', { y: 0, duration: 0.55, ease: 'back.out(1.6)', stagger: 0.035 }, 0)
      .call(() => lightNode(0));

    setLine('Attaching my résumé');
    await hop(1, 0.6);
    setLine('Handing it to Gmail');
    await hop(2, 0.6);
  };

  // Stage two: success. The packet reaches the inbox and bursts.
  const deliver = async (email) => {
    await hop(3, 0.38, 'power2.in');
    const rect = form.current.getBoundingClientRect();
    const end = q('.tx-node')[3].querySelector('i').getBoundingClientRect();
    burst(sparks.current, end.left + end.width / 2 - rect.left, end.top + end.height / 2 - rect.top);
    gsap.to('.tx-dot', { scale: 0, opacity: 0, duration: 0.2 });
    gsap.fromTo(
      form.current,
      { boxShadow: '0 0 0 0 rgba(255, 107, 61, 0.7)' },
      { boxShadow: '0 0 0 22px rgba(255, 107, 61, 0)', duration: 0.8, ease: 'power2.out' },
    );
    setLine(`Delivered to ${email}`);
    await gsap
      .timeline({ delay: 0.15 })
      .fromTo('.tx-check', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)' }, 0)
      .fromTo('.tx-check path', { strokeDashoffset: 30 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, 0.05)
      .fromTo('.tx-again', { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.3);
  };

  const reset = () => {
    gsap.killTweensOf(['.tx-dot', '.tx-fill', line.current]);
    gsap.set(tx.current, { display: 'none' });
    q('.tx-node').forEach((n) => n.classList.remove('on'));
    gsap.set(
      [...q('.resume-form-fields label'), ...q('.tx-dot'), ...q('.tx-fill'), ...q('.tx-rail'), ...q('.tx-node'), ...q('.tx-check'), ...q('.tx-again'), button.current, buttonText.current, fields.current, form.current, line.current],
      { clearProps: 'all' },
    );
    buttonText.current.textContent = BUTTON_TEXT;
  };

  // Stage two: failure. The packet is rejected and falls back down the wire.
  const abort = async () => {
    q('.tx-node')[2].classList.add('bad');
    setLine('Not delivered');
    await gsap
      .timeline()
      .to('.tx-dot', { x: `+=7`, duration: 0.05, repeat: 7, yoyo: true, ease: 'none' })
      .to('.tx-dot', { x: 0, duration: 0.6, ease: 'power3.in', stagger: { each: 0.03, from: 'end' } })
      .to('.tx-fill', { scaleX: 0, duration: 0.6, ease: 'power3.in' }, '<')
      .to(tx.current, { opacity: 0, duration: 0.25 }, '+=0.1');
    q('.tx-node')[2].classList.remove('bad');
    reset();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const data = new FormData(e.currentTarget);
    const email = data.get('email').trim();
    const animated = window.matchMedia(MOTION_OK).matches;

    setState('sending');
    setMessage(animated ? '' : 'Sending…');
    const request = post({
      name: data.get('name'),
      email,
      website: data.get('website'),
      elapsed: Date.now() - opened.current,
    });

    let waiting = null;
    if (animated) {
      await launch();
      // The packet holds at Gmail, pulsing, until the server really answers.
      waiting = gsap.to('.tx-head', { scale: 1.5, duration: 0.45, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }

    const result = await request;
    if (waiting) {
      waiting.kill();
      gsap.set('.tx-dot', { scale: 1 });
    }

    if (result.ok) {
      if (animated) await deliver(email);
      setState('sent');
      setMessage('It can take a minute, and it may land in spam.');
      return;
    }
    if (animated) await abort();
    setState('error');
    setMessage(ERRORS[result.error] ?? 'fallback');
  };

  const again = () => {
    reset();
    form.current.reset();
    setState('idle');
    setMessage('');
  };

  return (
    <form className="resume-form" ref={form} onSubmit={onSubmit} data-reveal>
      <canvas className="tx-sparks" ref={sparks} aria-hidden="true" />
      <h3 className="resume-form-title">Get my résumé by email</h3>
      <p className="resume-form-kicker">Leave your email and I’ll send you a short summary about me, with my résumé attached.</p>

      <div className="resume-form-fields" ref={fields}>
        <label>
          <span className="mono">Name (optional)</span>
          <input name="name" type="text" maxLength={60} autoComplete="name" />
        </label>
        <label>
          <span className="mono">Email</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" />
        </label>
        <button type="submit" ref={button} className="btn btn-solid" disabled={state === 'sending' || state === 'sent'}>
          <span ref={buttonText}>{BUTTON_TEXT}</span>
        </button>

        <div className="tx" ref={tx} aria-hidden="true">
          <div className="tx-track" ref={track}>
            <span className="tx-rail" />
            <span className="tx-fill" />
            {HOPS.map((hop, i) => (
              <span className="tx-node mono" key={hop} style={{ left: `${(i / (HOPS.length - 1)) * 100}%` }}>
                <u />
                <i />
                <b>{hop}</b>
              </span>
            ))}
            {Array.from({ length: TRAIL }, (_, i) => (
              <span className={`tx-dot${i ? '' : ' tx-head'}`} key={i} style={{ '--i': i }} />
            ))}
          </div>
          <div className="tx-foot">
            <svg className="tx-check" viewBox="0 0 24 24">
              <path d="M4 13l5 5L20 7" />
            </svg>
            <p className="tx-line" ref={line} />
          </div>
          <button type="button" className="tx-again mono" onClick={again} tabIndex={state === 'sent' ? 0 : -1}>
            Send to another address
          </button>
        </div>
      </div>

      {/* Hidden from people; bots that fill every field reveal themselves here. */}
      <label className="resume-form-trap" aria-hidden="true">
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      <p className={`resume-form-status mono ${state}`} role="status">
        {message === 'fallback' ? (
          <>Couldn’t send that right now. You can <a href={links.resume} target="_blank" rel="noopener noreferrer">download the résumé here</a>.</>
        ) : message}
      </p>
      <p className="resume-form-note">
        I’ll send this one email and get a copy of your address so I can follow up. Your details aren’t stored on this site or shared.
      </p>
    </form>
  );
}
