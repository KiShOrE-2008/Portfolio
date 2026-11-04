import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';

const words = ['Full-stack', 'Android', 'Networks', 'Security', 'Radio'];

// Two rows of oversized words that slide in opposite directions as you scroll past.
export default function Marquee() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const st = { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.4 };
        gsap.fromTo('.marquee-row:nth-child(1)', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: st });
        gsap.fromTo('.marquee-row:nth-child(2)', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: st });
      });
    },
    { scope: root },
  );

  const row = (offset) =>
    [...words, ...words, ...words].map((w, i) => (
      <span key={i} className={(i + offset) % 2 ? 'outline' : ''}>
        {w}<i aria-hidden="true">/</i>
      </span>
    ));

  return (
    <div className="marquee" ref={root} aria-hidden="true">
      <div className="marquee-row">{row(0)}</div>
      <div className="marquee-row">{row(1)}</div>
    </div>
  );
}
