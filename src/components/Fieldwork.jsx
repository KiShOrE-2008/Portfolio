import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SectionHead from './SectionHead.jsx';
import { internships, photos } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

export default function Fieldwork({ n }) {
  const strip = useRef(null);
  const track = useRef(null);

  // On wide screens the photo strip pins and scrolls sideways; on phones it is a swipeable row.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MOTION_OK} and (min-width: 900px)`, () => {
      const distance = () => track.current.scrollWidth - window.innerWidth;
      const slide = gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: strip.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      // Each photo drifts inside its frame as it crosses the screen.
      gsap.utils.toArray('figure', track.current).forEach((fig) => {
        gsap.fromTo(
          fig.querySelector('img'),
          { xPercent: -6 },
          {
            xPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: fig, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
          },
        );
      });
    });
  });

  return (
    <section className="fieldwork invert" id="fieldwork" data-section="Fieldwork">
      <div className="section fieldwork-inner">
        <SectionHead
          n={n}
          title="Fieldwork"
          kicker="Two cybersecurity internships: one in person with a police cyber programme in Uttar Pradesh, one remote."
        />

        <div className="interns">
          {internships.map((x) => (
            <article className="intern" key={x.role}>
              <div className="intern-head" data-reveal>
                <p className="mono intern-when">{x.when} · {x.where}</p>
                <h3 className="intern-role">{x.role}</h3>
                <p className="intern-org">{x.org}</p>
                <p className="intern-program">{x.program}</p>
                <p className="mono intern-cred">{x.credential}</p>
              </div>
              <dl className="intern-covered">
                {x.covered.map(([k, v]) => (
                  <div key={k} data-reveal>
                    <dt className="mono">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      </div>

      {/* The wrapper carries the bleed margins, so the pinned strip keeps its full width. */}
      <div className="strip-bleed">
        <div className="strip" ref={strip}>
          <div className="strip-track" ref={track}>
            <p className="strip-intro mono">APCSIP-2026<br />Moradabad, June</p>
            {photos.map((p, i) => (
              <figure key={p.src} style={{ '--ar': p.w / p.h }}>
                <div className="frame">
                  <img src={p.src} width={p.w} height={p.h} alt={p.caption} loading="lazy" decoding="async" />
                </div>
                <figcaption className="mono">
                  <span>Fig. {i + 1}</span> {p.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
