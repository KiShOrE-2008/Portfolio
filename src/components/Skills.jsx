import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SectionHead from './SectionHead.jsx';
import { skills } from '../data/skills.js';
import { MOTION_OK } from '../motion.js';

const pad = (i) => String(i).padStart(2, '0');

export default function Skills({ n }) {
  const root = useRef(null);

  // Each row draws its top rule, then its skills drop in one after another.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray('.skill-row', root.current).forEach((row) => {
          gsap
            .timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } })
            .fromTo(row.querySelector('.skill-rule'), { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power3.inOut' })
            .fromTo(row.querySelector('.skill-label'), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.4 }, 0.15)
            .fromTo(
              row.querySelectorAll('.skill-chip'),
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.35, stagger: 0.035, ease: 'power2.out' },
              0.2,
            );
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="section skills" id="skills" data-section="Skills" ref={root}>
      <SectionHead
        n={n}
        title="Skills"
        kicker="Tagged with the project that shows each one in use, where there is one."
      />

      <div className="skill-table">
        {skills.map((g, i) => (
          <div className="skill-row" key={g.group}>
            <span className="skill-rule" aria-hidden="true" />
            <h3 className="skill-label mono">
              <span>{pad(i + 1)}</span> {g.group}
            </h3>
            <ul className="skill-chips">
              {g.items.map((s) => (
                <li className="skill-chip" key={s.name}>
                  {s.name}
                  {s.usedIn && <span className="used-in mono">{s.usedIn}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
