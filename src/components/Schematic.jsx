import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';

// Six stages drawn as a wiring diagram: top row left→right, drop down, bottom row right→left.
// Scrolling draws each wire and powers up the next box; packets then loop along the whole path.
const W = 640;
const H = 300;
const BOX_W = 160;
const BOX_H = 64;
const COLS = [16, 240, 464];
const ROWS = [40, 196];

const slots = [
  [COLS[0], ROWS[0]], [COLS[1], ROWS[0]], [COLS[2], ROWS[0]],
  [COLS[2], ROWS[1]], [COLS[1], ROWS[1]], [COLS[0], ROWS[1]],
];

const cy = (y) => y + BOX_H / 2;
const wires = [
  `M${COLS[0] + BOX_W} ${cy(ROWS[0])} H${COLS[1]}`,
  `M${COLS[1] + BOX_W} ${cy(ROWS[0])} H${COLS[2]}`,
  `M${COLS[2] + BOX_W / 2} ${ROWS[0] + BOX_H} V${ROWS[1]}`,
  `M${COLS[2]} ${cy(ROWS[1])} H${COLS[1] + BOX_W}`,
  `M${COLS[1]} ${cy(ROWS[1])} H${COLS[0] + BOX_W}`,
];
const route =
  `M${COLS[0] + BOX_W / 2} ${cy(ROWS[0])} H${COLS[2] + BOX_W / 2} V${cy(ROWS[1])} H${COLS[0] + BOX_W / 2}`;

// Break a label into lines of about 18 characters for SVG text.
const wrap = (s, max = 18) => {
  const lines = [];
  let cur = '';
  for (const word of s.split(' ')) {
    if ((cur + ' ' + word).trim().length > max && cur) {
      lines.push(cur);
      cur = word;
    } else cur = (cur + ' ' + word).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
};

export default function Schematic({ steps, id }) {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top 85%', end: 'center 40%', scrub: 0.6 },
        });
        const boxes = gsap.utils.toArray('.sch-box', root.current);
        const segs = gsap.utils.toArray('.sch-wire-on', root.current);
        tl.fromTo(boxes[0], { '--lit': 0 }, { '--lit': 1, duration: 0.5 });
        segs.forEach((seg, i) => {
          const len = seg.getTotalLength();
          tl.fromTo(seg, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1, ease: 'none' });
          tl.fromTo(boxes[i + 1], { '--lit': 0 }, { '--lit': 1, duration: 0.5 });
        });
        tl.fromTo('.sch-packets', { opacity: 0 }, { opacity: 1, duration: 0.5 });
      });
    },
    { scope: root },
  );

  return (
    <svg ref={root} className="schematic" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`How it works: ${steps.join(', then ')}`}>
      <path id={`route-${id}`} d={route} fill="none" stroke="none" />
      {wires.map((d) => (
        <g key={d}>
          <path d={d} className="sch-wire" />
          <path d={d} className="sch-wire-on" />
        </g>
      ))}
      <g className="sch-packets">
        {[0, 1.3, 2.6].map((begin) => (
          <circle key={begin} r="4" className="sch-packet">
            <animateMotion dur="3.9s" begin={`-${begin}s`} repeatCount="indefinite" rotate="auto">
              <mpath href={`#route-${id}`} />
            </animateMotion>
          </circle>
        ))}
      </g>
      {steps.slice(0, 6).map((s, i) => {
        const [x, y] = slots[i];
        const lines = wrap(s);
        return (
          <g key={s} className="sch-box" transform={`translate(${x} ${y})`}>
            <rect width={BOX_W} height={BOX_H} rx="3" />
            <text className="sch-i" x="10" y="-8">{String(i + 1).padStart(2, '0')}</text>
            <circle className="sch-led" cx={BOX_W - 12} cy="-11" r="3.5" />
            <text className="sch-label" x={BOX_W / 2} y={BOX_H / 2 - (lines.length - 1) * 7.5 + 4.5} textAnchor="middle">
              {lines.map((l, j) => (
                <tspan key={j} x={BOX_W / 2} dy={j ? 15 : 0}>{l}</tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
