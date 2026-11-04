import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

import Header from './components/Header.jsx';
import Intro from './components/Intro.jsx';
import Cursor from './components/Cursor.jsx';
import Rail from './components/Rail.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import Readouts from './components/Readouts.jsx';
import Work from './components/Work.jsx';
import Defence from './components/Defence.jsx';
import Fieldwork from './components/Fieldwork.jsx';
import Radio from './components/Radio.jsx';
import Skills from './components/Skills.jsx';
import Notes from './components/Notes.jsx';
import About from './components/About.jsx';
import Contact from './components/Contact.jsx';
import { skills } from './data/skills.js';
import { MOTION_OK } from './motion.js';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function App() {
  const root = useRef(null);

  // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync.
  useEffect(() => {
    if (!window.matchMedia(MOTION_OK).matches) return;
    const lenis = new Lenis({ lerp: 0.11 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -48 });
    };
    document.addEventListener('click', onClick);

    return () => {
      gsap.ticker.remove(tick);
      document.removeEventListener('click', onClick);
      lenis.destroy();
    };
  }, []);

  // Shared reveals: headings slide up out of a mask, blocks fade up.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray('.line > span').forEach((el) => {
          gsap.from(el, {
            yPercent: 110,
            duration: 1,
            ease: 'power4.out',
            scrollTrigger: { trigger: el.parentElement, start: 'top 88%' },
          });
        });
        gsap.utils.toArray('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
          });
        });
      });
      // Web fonts and images change layout height after first paint; re-measure once they land.
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      if (document.readyState === 'complete') refresh();
      else window.addEventListener('load', refresh, { once: true });
    },
    { scope: root },
  );

  const sections = ['About', 'Work', 'Defence', 'Radio', 'Fieldwork', ...(skills.length ? ['Skills'] : []), 'Notes'];
  const num = (name) => String(sections.indexOf(name) + 1).padStart(2, '0');

  return (
    <div ref={root}>
      <Intro />
      <Cursor />
      <Header />
      <Rail />
      <main>
        <Hero />
        <Marquee />
        <Readouts />
        <About n={num('About')} />
        <Work n={num('Work')} />
        <Defence n={num('Defence')} />
        <Radio n={num('Radio')} />
        <Fieldwork n={num('Fieldwork')} />
        {skills.length > 0 && <Skills n={num('Skills')} />}
        <Notes n={num('Notes')} />
        <Contact />
      </main>
    </div>
  );
}
