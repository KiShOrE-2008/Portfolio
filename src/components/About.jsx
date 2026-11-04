import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SectionHead from './SectionHead.jsx';
import Scan from './Scan.jsx';
import { certifications, education } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

const lead =
  'I’m Kishore, an IT student at Chennai Institute of Technology. I like knowing how a thing works all the way down: how a booking becomes a payment, how a ping becomes a latency number, how a file stays admissible as evidence.';

export default function About({ n }) {
  const root = useRef(null);

  // The opening paragraph lights up word by word as it scrolls through the screen.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          '.about-lead .w',
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: '.about-lead', start: 'top 80%', end: 'bottom 45%', scrub: true },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section className="section about" id="about" data-section="About" ref={root}>
      <SectionHead n={n} title="About" />

      <div className="about-grid">
        <Scan />

        <div className="about-text">
          <p className="about-lead" aria-label={lead}>
            {lead.split(' ').map((w, i) => (
              <span className="w" key={i} aria-hidden="true">{w} </span>
            ))}
          </p>
          <p data-reveal>
            Most of what I build sits where software meets networks and security. Kali Linux is my
            daily driver. I practise problems on LeetCode and build with friends at hackathons.
          </p>
        </div>
      </div>

      <div className="ledgers">
        <div className="ledger" data-reveal>
          <h3 className="mono small-head">Education</h3>
          <ul>
            {education.map((e) => (
              <li key={e.what}>
                <span className="ledger-what">{e.what}</span>
                <span className="ledger-who">{e.where}</span>
                <span className="mono ledger-when">{e.when}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="ledger" data-reveal>
          <h3 className="mono small-head">Certifications</h3>
          <ul>
            {certifications.map((c) => (
              <li key={c.what}>
                <span className="ledger-what">
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">{c.what} <span aria-hidden="true">↗</span></a>
                  ) : c.what}
                </span>
                <span className="ledger-who">{c.who}</span>
                <span className="mono ledger-when">{c.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
