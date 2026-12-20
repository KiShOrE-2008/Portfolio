import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import Scope from './Scope.jsx';
import { links, socials } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';
import { INTRO_OPEN, showIntro } from './Intro.jsx';

export default function Hero() {
  const root = useRef(null);
  const level = useRef(1);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Held back until the opening screen starts to split.
        const entrance = gsap
          .timeline({ defaults: { ease: 'power4.out' }, paused: showIntro })
          .from('.hero-name .char', { yPercent: 115, duration: 1.3, stagger: 0.04 })
          .from('.scope', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power3.inOut' }, 0.2)
          .from('.hero-meta > *, .scope-lanes li, .hero-lede, .hero-ctas > *, .hero-links li', { opacity: 0, y: 14, duration: 0.8, stagger: 0.05 }, 0.7);

        // Scroll: the five channels collapse into one flat line and the name lifts away.
        const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
        gsap.to(level, { current: 0, ease: 'power1.in', scrollTrigger: st });
        gsap.to('.hero-name .mask:first-child', { xPercent: -8, ease: 'none', scrollTrigger: st });
        gsap.to('.hero-name .mask:last-child', { xPercent: 8, ease: 'none', scrollTrigger: st });
        gsap.to('.scope-lanes, .scope-chrome', { opacity: 0, ease: 'none', scrollTrigger: { ...st, end: '45% top' } });
        // The intro text stays put until it has nearly reached the top bar, so the hero never looks blank.
        gsap.to('.hero-foot', {
          opacity: 0,
          y: -40,
          ease: 'power1.in',
          scrollTrigger: { trigger: '.hero-foot', start: 'top 30%', end: 'bottom top', scrub: true },
        });

        const play = () => entrance.play();
        window.addEventListener(INTRO_OPEN, play, { once: true });
        return () => window.removeEventListener(INTRO_OPEN, play);
      });
    },
    { scope: root },
  );

  const split = (word) =>
    [...word].map((ch, i) => (
      <span className="char" key={i}>{ch === ' ' ? ' ' : ch}</span>
    ));

  return (
    <section className="hero" id="top" ref={root}>
      <p className="hero-meta mono">
        <span>Chennai, India</span>
        <span>B.Tech IT · Chennai Institute of Technology · 2025–29</span>
        <span className="hero-open">Open to internships</span>
      </p>

      <h1 className="hero-name" aria-label="Kishore K V">
        <span className="mask" aria-hidden="true">{split('Kishore')}</span>
        <span className="mask" aria-hidden="true">{split('K V')}</span>
      </h1>

      <Scope level={level} />

      <div className="hero-foot">
        <p className="hero-lede">
          I build full-stack web and Android apps, tools that watch networks, and software for
          security work. Radio is the newest thing I’m learning.
        </p>
        <div className="hero-actions">
          <div className="hero-ctas">
            <a className="btn btn-solid" href="#work">See the work <span aria-hidden="true">↓</span></a>
            <a className="btn" href={links.resume} target="_blank" rel="noopener noreferrer">Résumé (PDF)</a>
          </div>
          <ul className="hero-links mono" aria-label="Find me online">
            {socials.filter((s) => s.service !== 'resume').map((s) => (
              <li key={s.service}>
                <a href={s.url} {...(s.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {s.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
