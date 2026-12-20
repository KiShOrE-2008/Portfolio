import { useEffect } from 'react';
import gsap from 'gsap';

// On mouse-driven screens: a crosshair cursor, and buttons that lean toward the pointer.
export default function Cursor() {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    if (!fine.matches) return;
    document.documentElement.classList.add('has-cursor');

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

    return () => {
      document.documentElement.classList.remove('has-cursor');
      buttons.forEach((b) => {
        b.removeEventListener('pointermove', pull);
        b.removeEventListener('pointerleave', release);
      });
    };
  }, []);

  return null;
}
