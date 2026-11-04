import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

// A thin line down the left margin that fills as you scroll, with a tick for each section.
export default function Rail() {
  const fill = useRef(null);
  const [marks, setMarks] = useState([]);
  const [active, setActive] = useState('');

  // Whichever section crosses the middle of the screen is the active one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.section)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('[data-section]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useGSAP(() => {
    gsap.fromTo(
      fill.current,
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } },
    );

    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      setMarks(
        gsap.utils.toArray('[data-section]').map((el) => ({
          label: el.dataset.section,
          at: (el.getBoundingClientRect().top + window.scrollY) / max,
        })),
      );
    };
    ScrollTrigger.addEventListener('refresh', measure);
    measure();
    return () => ScrollTrigger.removeEventListener('refresh', measure);
  });

  return (
    <div className="rail" aria-hidden="true">
      <div className="rail-fill" ref={fill} />
      {marks.map((m) => (
        <span key={m.label} className={`rail-mark${m.label === active ? ' active' : ''}`} style={{ top: `${Math.min(m.at, 1) * 100}%` }}>
          <span className="mono">{m.label}</span>
        </span>
      ))}
    </div>
  );
}
