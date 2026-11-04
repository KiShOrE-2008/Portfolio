import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SectionHead from './SectionHead.jsx';
import Flow from './Flow.jsx';
import Schematic from './Schematic.jsx';
import { projects, smallerWork } from '../data/projects.js';
import { MOTION_OK } from '../motion.js';

const pad = (i) => String(i).padStart(2, '0');

// On large screens the project cards stick and stack: each new card slides over the last,
// which sinks back and dims.
const STACK = `${MOTION_OK} and (min-width: 1000px) and (min-height: 700px)`;

export default function Work({ n }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(STACK, () => {
        const cards = gsap.utils.toArray('.project', root.current);
        // A card taller than the screen can't stick without hiding its bottom, so it scrolls normally.
        cards.forEach((card) => {
          card.classList.toggle('no-stick', card.offsetHeight > window.innerHeight - 80);
        });
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next || card.classList.contains('no-stick')) return;
          gsap.to(card.querySelector('.project-inner'), {
            scale: 0.92,
            opacity: 0.35,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 64px', scrub: true },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="section work" id="work" data-section="Work" ref={root}>
      <SectionHead
        n={n}
        title="Things I’ve built"
        kicker="Each one crosses at least two of my channels. The diagram on each card is the path a request actually takes through it."
      />

      <div className="projects">
        {projects.map((p, i) => (
          <article className={`project${i % 2 ? ' invert' : ''}`} key={p.id} id={p.id}>
            <div className="project-inner">
              <header className="project-head">
                <p className="mono project-count">{pad(i + 1)} / {pad(projects.length)}</p>
                <h3 className="project-name">
                  {p.name}
                  {p.native && <span className="project-native" lang="ta">{p.native}</span>}
                </h3>
                <ul className="tags mono">
                  {p.channels.map((c) => <li key={c}>{c}</li>)}
                  <li className="tag-plain">{p.year}</li>
                  {p.team && <li className="tag-plain">{p.team}</li>}
                </ul>
                <a className="arrow-link project-repo" href={p.repo} target="_blank" rel="noopener noreferrer">
                  Source <span aria-hidden="true">↗</span>
                </a>
              </header>

              <div className="project-text">
                <p className="project-line">{p.line}</p>
                <p className="project-summary">{p.summary}</p>
                {p.status && <p className="status mono">{p.status}</p>}
                {p.result && <p className="project-result mono">{p.result}</p>}
                <p className="stack mono">{p.stack.join('  ·  ')}</p>
              </div>

              <div className="project-visual">
                <Schematic steps={p.flow} id={p.id} />
                <Flow steps={p.flow} />
                <ul className="notes">
                  {p.notes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="smaller" data-reveal>
        <h3 className="mono small-head">Smaller things</h3>
        <ul>
          {smallerWork.map((w) => (
            <li key={w.name}>
              <a href={w.repo} target="_blank" rel="noopener noreferrer">
                <span className="smaller-name">{w.name}</span>
                <span className="smaller-what">{w.what}</span>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
