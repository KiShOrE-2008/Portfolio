import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SectionHead from './SectionHead.jsx';
import { notes } from '../data/notes.js';

const tags = ['All', ...new Set(notes.map((note) => note.tag))];
const EXPAND_MS = 350;

export default function Notes({ n }) {
  const [tag, setTag] = useState('All');
  const [open, setOpen] = useState(null);
  const first = useRef(true);

  // Opening a note changes the page height, so everything below needs re-measuring.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const timer = setTimeout(() => ScrollTrigger.refresh(), EXPAND_MS + 20);
    return () => clearTimeout(timer);
  }, [tag, open]);

  return (
    <section className="section notes-section" id="notes" data-section="Notes">
      <SectionHead
        n={n}
        title="Notes"
        kicker="Short write-ups on what I build, break and learn. New ones land here as I go."
      />

      <div className="note-filters mono" role="group" aria-label="Filter notes">
        {tags.map((t) => (
          <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>{t}</button>
        ))}
      </div>

      <ol className="note-list">
        {notes.map((note) => {
          const isOpen = open === note.id;
          return (
            <li key={note.id} className={`note${isOpen ? ' open' : ''}`} hidden={tag !== 'All' && tag !== note.tag} data-reveal>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`note-${note.id}`}
                  onClick={() => setOpen(isOpen ? null : note.id)}
                >
                  <span className="note-meta mono">{note.date} · {note.tag}</span>
                  <span className="note-title">{note.title}</span>
                  <span className="note-summary">{note.summary}</span>
                  <span className="note-toggle" aria-hidden="true">+</span>
                </button>
              </h3>
              <div className="note-panel" id={`note-${note.id}`}>
                <div>
                  {note.body.map((p) => <p key={p}>{p}</p>)}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
