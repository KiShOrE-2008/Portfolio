import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { projects } from '../data/projects.js';
import { certifications, internships, links } from '../data/profile.js';
import { MOTION_OK } from '../motion.js';

const CELL = 11;
const GAP = 3;
const WEEKS = 54;
const STEP = CELL + GAP;
const LABEL = 16;
const WIDTH = WEEKS * STEP - GAP;
const HEIGHT = LABEL + 7 * STEP - GAP;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null;
  return res.json();
};

// The cached function first; the build-time snapshot covers local dev and any failed source.
async function loadStats() {
  const live = await getJson('/api/stats').catch(() => null);
  if (live?.leetcode && live?.github) return live;
  const snapshot = await getJson('/stats.json').catch(() => null);
  return {
    leetcode: live?.leetcode ?? snapshot?.leetcode ?? null,
    github: live?.github ?? snapshot?.github ?? null,
    updatedAt: live?.updatedAt ?? snapshot?.updatedAt ?? null,
  };
}

// Lays days out in GitHub's grid: one column per week, Sunday at the top.
function layoutDays(days) {
  if (!days?.length) return { cells: [], months: [] };
  const startDay = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const months = [];
  let lastMonth = -1;
  const cells = days.map((day, i) => {
    const slot = i + startDay;
    const x = Math.floor(slot / 7);
    const y = slot % 7;
    const month = Number(day.date.slice(5, 7)) - 1;
    if (month !== lastMonth && y === 0) {
      months.push({ x, label: MONTHS[month] });
      lastMonth = month;
    }
    return { ...day, x, y };
  });
  return { cells, months };
}

export default function Readouts() {
  const root = useRef(null);
  const scroller = useRef(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let alive = true;
    loadStats().then((s) => alive && setStats(s));
    return () => { alive = false; };
  }, []);

  const lc = stats?.leetcode;
  const gh = stats?.github;
  const { cells, months } = useMemo(() => layoutDays(gh?.days), [gh]);

  // On phones the graph is wider than the screen, so start on the most recent weeks.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [cells]);

  const items = [
    { value: projects.length, label: 'Projects on this page', unit: 'PRJ' },
    { value: gh?.repos, label: 'Public repos on GitHub', unit: 'REPO', live: true },
    { value: lc?.solved, label: 'LeetCode problems solved', note: lc && `${lc.easy} easy · ${lc.medium} medium · ${lc.hard} hard`, unit: 'LC', live: true },
    { value: lc?.rating, label: 'LeetCode contest rating', note: lc?.contests && `${lc.contests} contests · top ${lc.topPercent}%`, unit: 'RATE', live: true },
    { value: internships.length, label: 'Security internships', unit: 'INT' },
    { value: certifications.length, label: 'Certifications', unit: 'CERT' },
  ];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray('.readout-value', root.current).forEach((el) => {
          const end = Number(el.dataset.value);
          if (!end) return;
          const o = { v: 0 };
          gsap.to(o, {
            v: end,
            duration: 1.6,
            ease: 'power2.out',
            onUpdate: () => { el.textContent = String(Math.round(o.v)).padStart(2, '0'); },
            scrollTrigger: { trigger: root.current, start: 'top 85%' },
          });
        });
        const days = gsap.utils.toArray('.activity-day', root.current);
        if (days.length) {
          gsap.fromTo(
            days,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.25,
              stagger: { amount: 1.4 },
              ease: 'none',
              scrollTrigger: { trigger: '.activity', start: 'top 85%' },
            },
          );
        }
      });
    },
    { scope: root, dependencies: [stats], revertOnUpdate: true },
  );

  const refreshed = stats?.updatedAt
    ? new Date(stats.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : null;

  return (
    <div className="stats" ref={root}>
      <div className="readouts">
        {items.map((it) => (
          <div className="readout" key={it.unit}>
            <div className="readout-top mono">
              <span>{it.unit}</span>
              {it.live && <span className="readout-live">live</span>}
            </div>
            <span className="readout-value" data-value={it.value ?? ''}>
              {it.value === undefined || it.value === null ? '--' : String(it.value).padStart(2, '0')}
            </span>
            <span className="readout-label">{it.label}</span>
            <span className="readout-note mono">{it.note || '\u00a0'}</span>
          </div>
        ))}
      </div>

      <div className="activity">
        <div className="activity-head mono">
          <span>{gh ? `${gh.total} GitHub contributions in the last year` : 'GitHub activity'}</span>
          <a href={links.github} target="_blank" rel="noopener noreferrer">KiShOrE-2008 ↗</a>
        </div>
        <div className="activity-scroll" ref={scroller}>
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={gh ? `GitHub activity graph: ${gh.total} contributions in the last year` : 'GitHub activity graph'}>
            {months.map((m) => (
              <text key={`${m.x}-${m.label}`} className="activity-month" x={m.x * STEP} y={9}>{m.label}</text>
            ))}
            {cells.map((d) => (
              <rect
                key={d.date}
                className={`activity-day l${d.level}`}
                x={d.x * STEP}
                y={LABEL + d.y * STEP}
                width={CELL}
                height={CELL}
              >
                <title>{`${d.date}: ${d.count} contribution${d.count === 1 ? '' : 's'}`}</title>
              </rect>
            ))}
          </svg>
        </div>
        <p className="activity-foot mono">
          <span>{refreshed ? `Refreshed ${refreshed}` : 'Loading'} · updates about every 6 hours</span>
          <span className="activity-key" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`l${l}`} />)}
            More
          </span>
        </p>
      </div>
    </div>
  );
}
