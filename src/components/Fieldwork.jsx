import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import SectionHead from './SectionHead.jsx';
import { internships, photos } from '../data/profile.js';
import previews from '../data/photo-previews.json';
import { MOTION_OK } from '../motion.js';

// scripts/photo-sizes.py writes, next to each <name>.webp: <name>-800.webp (phone size) and AVIF
// copies of both (<name>.avif, <name>-800.avif), which most browsers pick because they are smaller.
const PHONE_W = 800;
const variant = (src, ext, phone) => src.replace(/\.webp$/, `${phone ? `-${PHONE_W}` : ''}.${ext}`);
const srcSetFor = (p, ext) =>
  p.w > PHONE_W ? `${variant(p.src, ext, true)} ${PHONE_W}w, ${variant(p.src, ext, false)} ${p.w}w` : variant(p.src, ext, false);

// How wide each photo is drawn, so the browser can pick the right file. Mirrors the strip's
// figure heights in styles.css: 58vw on phones, 46vh from 600px, 62vh from 900px.
const sizesFor = (ar) =>
  `(min-width: 900px) ${Math.round(62 * ar)}vh, (min-width: 600px) ${Math.round(46 * ar)}vh, ${Math.round(58 * ar)}vw`;

export default function Fieldwork({ n }) {
  const root = useRef(null);
  const strip = useRef(null);
  const track = useRef(null);

  // The strip slides sideways, so lazy photos would only be fetched the moment they slide in,
  // which shows empty frames on slow connections. Start all of them once the visitor is about
  // two screens away from Fieldwork instead.
  useEffect(() => {
    const imgs = [...track.current.querySelectorAll('img')];
    const reveal = (img) => img.closest('.frame')?.classList.add('is-loaded');
    imgs.forEach((img) => {
      if (img.complete && img.naturalWidth) reveal(img);
      else img.addEventListener('load', () => reveal(img), { once: true });
    });
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        imgs.forEach((img) => { img.loading = 'eager'; });
        io.disconnect();
      },
      { rootMargin: '200% 0px' },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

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
    <section className="fieldwork invert" id="fieldwork" data-section="Fieldwork" ref={root}>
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
                {/* A blurred preview shows at once; the photo fades in over it when it arrives. */}
                <div className="frame" style={previews[p.src] ? { '--preview': `url(${previews[p.src]})` } : undefined}>
                  {/* AVIF where the browser supports it, WebP everywhere else. */}
                  <picture>
                    <source type="image/avif" srcSet={srcSetFor(p, 'avif')} sizes={sizesFor(p.w / p.h)} />
                    <img
                      src={p.src}
                      srcSet={srcSetFor(p, 'webp')}
                      sizes={sizesFor(p.w / p.h)}
                      width={p.w}
                      height={p.h}
                      alt={p.caption}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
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
