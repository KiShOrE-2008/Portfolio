import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';

// A project's request path. As you scroll past it, the wire fills and each stage lights up in turn.
export default function Flow({ steps }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { motion: MOTION_OK, wide: '(min-width: 900px)' },
        ({ conditions }) => {
          if (!conditions.motion) return;
          const axis = conditions.wide ? 'scaleX' : 'scaleY';
          const tl = gsap.timeline({
            scrollTrigger: { trigger: root.current, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
          });
          tl.fromTo('.flow-wire-fill', { [axis]: 0 }, { [axis]: 1, ease: 'none', duration: steps.length - 1 });
          gsap.utils.toArray('.flow-step', root.current).forEach((step, i) => {
            tl.fromTo(step, { '--lit': 0 }, { '--lit': 1, duration: 0.3, ease: 'none' }, Math.max(0, i - 0.15));
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <div className="flow" ref={root} style={{ '--n': steps.length }}>
      <div className="flow-wire" aria-hidden="true"><div className="flow-wire-fill" /></div>
      <ol>
        {steps.map((s, i) => (
          <li className="flow-step" key={s}>
            <span className="flow-dot" aria-hidden="true" />
            <span className="flow-i mono">{String(i + 1).padStart(2, '0')}</span>
            <span className="flow-label">{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
