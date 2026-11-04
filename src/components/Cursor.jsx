import { useEffect, useRef } from 'react';
import gsap from 'gsap';

// On mouse-driven screens: a crosshair cursor with a scope-style coordinate readout beside it,
// and buttons that lean toward the pointer.
export default function Cursor() {
  const tag = useRef(null);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    if (!fine.matches) return;
    document.documentElement.classList.add('has-cursor');

    const xTo = gsap.quickTo(tag.current, 'x', { duration: 0.25, ease: 'power3' });
    const yTo = gsap.quickTo(tag.current, 'y', { duration: 0.25, ease: 'power3' });
    const label = tag.current.querySelector('.cursor-text');
    const pad = (n) => String(Math.round(n)).padStart(4, '0');

    let last = { x: 0, y: 0 };
    const coords = () => `x ${pad(last.x)}  y ${pad(last.y + window.scrollY)}`;
    const onScroll = () => {
      if (!tag.current.classList.contains('on-link')) label.textContent = coords();
    };
    const onMove = (e) => {
      last = { x: e.clientX, y: e.clientY };
      tag.current.classList.add('seen');
      xTo(e.clientX);
      yTo(e.clientY);
      const link = e.target.closest('a, button');
      if (link) {
        const external = link.target === '_blank';
        label.textContent = external ? 'Open ↗' : link.tagName === 'BUTTON' ? 'Click' : 'Go';
        tag.current.classList.add('on-link');
      } else {
        label.textContent = coords();
        tag.current.classList.remove('on-link');
      }
    };
    const onLeave = () => gsap.to(tag.current, { opacity: 0, duration: 0.2 });
    const onEnter = () => gsap.to(tag.current, { opacity: 1, duration: 0.2 });

    // Magnetic buttons.
    const buttons = [...document.querySelectorAll('.btn, .contact-email button')];
    const pull = (e) => {
      const b = e.currentTarget;
      const r = b.getBoundingClientRect();
      gsap.to(b, {
        x: (e.clientX - r.left - r.width / 2) * 0.3,
        y: (e.clientY - r.top - r.height / 2) * 0.4,
        duration: 0.4,
        ease: 'power3.out',
      });
    };
    const release = (e) => gsap.to(e.currentTarget, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    buttons.forEach((b) => {
      b.addEventListener('pointermove', pull);
      b.addEventListener('pointerleave', release);
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('pointerenter', onEnter);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('pointerenter', onEnter);
      buttons.forEach((b) => {
        b.removeEventListener('pointermove', pull);
        b.removeEventListener('pointerleave', release);
      });
    };
  }, []);

  return (
    <div className="cursor" ref={tag} aria-hidden="true">
      <span className="cursor-text mono" />
    </div>
  );
}
