import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import ResumeForm from './ResumeForm.jsx';
import Terminal from './Terminal.jsx';
import Visits from './Visits.jsx';
import { links, socials } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

const opensNewTab = (url) => url.startsWith('http') || url.endsWith('.pdf');

export default function Contact() {
  const root = useRef(null);
  const [copied, setCopied] = useState(false);
  const [terminal, setTerminal] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  // The scan prints one row at a time when it comes into view, like results arriving.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: '.scan', start: 'top 80%' } })
          .fromTo('.scan-cmd', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'steps(28)' })
          .fromTo('.scan-row', { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.12 }, '+=0.15')
          .fromTo('.scan-done', { opacity: 0 }, { opacity: 1, duration: 0.01 }, '+=0.15');
      });
    },
    { scope: root },
  );

  return (
    <section className="contact" id="contact" data-section="Contact" ref={root}>
      <div className="contact-inner">
        <p className="mono sec-n">Contact</p>
        <h2 className="contact-title">
          <span className="line"><span>Open ports.</span></span>
        </h2>
        <p className="contact-kicker" data-reveal>
          Internships, projects, or a question about something above. Every way to reach me is
          listed below; email is the fastest.
        </p>

        <div className="contact-email" data-reveal>
          <a href={`mailto:${links.email}`}>{links.email}</a>
          <button type="button" className="mono" onClick={copy} aria-live="polite">
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="scan mono">
          <p className="scan-cmd" aria-hidden="true">$ nmap --open kishore-kv</p>
          <div className="scan-row scan-head" aria-hidden="true">
            <span>Service</span>
            <span>State</span>
            <span>Address</span>
          </div>
          <ul aria-label="All my links">
            {socials.map((s) => (
              <li key={s.service} className="scan-row">
                <a href={s.url} {...(opensNewTab(s.url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  <span className="scan-service">{s.label}</span>
                  <span className="scan-state" aria-hidden="true">open</span>
                  <span className="scan-handle">{s.handle}</span>
                  <span className="scan-go" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            <li className="scan-row">
              <button type="button" className="scan-filtered" onClick={() => setTerminal(true)}>
                <span className="scan-service">unknown</span>
                <span className="scan-state">filtered</span>
                <span className="scan-handle">1337/tcp, something is listening</span>
                <span className="scan-go" aria-hidden="true">›</span>
              </button>
            </li>
          </ul>
          <p className="scan-done" aria-hidden="true">Done: 1 host up, {socials.length} services open, 1 filtered.</p>
        </div>

        <ResumeForm />

        {terminal && <Terminal onClose={() => setTerminal(false)} />}

        <Visits />

        <footer className="footer mono">
          <span>© {new Date().getFullYear()} Kishore K V</span>
          <span>Chennai, India</span>
          <a href="#top">Back to top ↑</a>
        </footer>
      </div>
    </section>
  );
}
