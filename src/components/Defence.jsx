import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';

const chapters = [
  {
    word: 'Find',
    line: 'Every device on the network, mapped.',
    detail: 'NetScope reads the routing table, scans the subnet and builds the inventory. Its first version found 22 devices on a test network, 20 of them online.',
    from: 'NetScope',
  },
  {
    word: 'Watch',
    line: 'Latency, loss and jitter on every link.',
    detail: 'Each device is checked on its own schedule, and an alert opens only when something really changes. If a value can’t be measured, it says N/A instead of guessing.',
    from: 'NetScope · Netguard NOC',
  },
  {
    word: 'Catch',
    line: 'Whatever stops looking normal.',
    detail: 'Isolation Forest models flag the outlier, whether that’s a router about to fail or a ring of accounts sharing devices and IPs.',
    from: 'Netguard NOC · RiskGuard',
  },
  {
    word: 'Prove',
    line: 'Evidence that holds up.',
    detail: 'Every file is SHA-256 hashed on arrival and every action goes in a hash-chained log, ending in a Section 65B report.',
    from: 'Tracex · APCSIP-2026',
  },
];

const COLORS = { ink: '#ebe7dc', dim: '#75726a', line: '#3f3e38', accent: '#ff6b3d', bg: '#15140f' };
const clamp = (v) => Math.min(1, Math.max(0, v));
const TAU = Math.PI * 2;

// 22 devices, like the NetScope test run: 1 core router, 5 switches, 16 hosts, 2 of them offline.
function buildNetwork() {
  const nodes = [{ kind: 'core', a: 0, r: 0, parent: -1 }];
  const counts = [3, 3, 4, 3, 3];
  for (let s = 0; s < 5; s += 1) {
    const a = -Math.PI / 2 + 0.35 + (s / 5) * TAU;
    nodes.push({ kind: 'switch', a, r: 0.48, parent: 0 });
    const sw = nodes.length - 1;
    const n = counts[s];
    for (let h = 0; h < n; h += 1) {
      const spread = (h - (n - 1) / 2) * 0.27;
      nodes.push({ kind: 'host', a: a + spread, r: h % 2 ? 0.86 : 1, parent: sw });
    }
  }
  nodes.forEach((n, i) => {
    n.ip = `192.168.1.${i + 1}`;
    n.seed = (i * 0.618) % 1;
    n.sweep = ((n.a + Math.PI / 2) % TAU + TAU) % TAU;
    n.offline = i === 10 || i === 20;
  });
  return nodes;
}

const nodes = buildNetwork();
const TARGET = 6;
const ONLINE = nodes.filter((n) => !n.offline).length;

const stamps = [
  ['capture.pcap', '9f2c41'],
  ['host.E01', '3ab07e'],
  ['audit.log', 'e1d8c2'],
  ['report 65B', '77fa10'],
];

export default function Defence({ n }) {
  const root = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const readout = useRef(null);
  const progress = useRef(0);
  const [motion] = useState(() => window.matchMedia(MOTION_OK).matches);
  const [chapter, setChapter] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        ScrollTrigger.create({
          trigger: stage.current,
          start: 'top top',
          end: '+=320%',
          pin: true,
          scrub: 0.4,
          onUpdate: (self) => {
            progress.current = self.progress;
            setChapter(Math.min(chapters.length - 1, Math.floor(self.progress * chapters.length)));
          },
        });
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv.getContext('2d');
    let w = 0;
    let h = 0;
    let cx = 0;
    let cy = 0;
    let R = 0;
    let wide = true;
    let scale = 1;
    let raf = 0;
    let visible = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wide = w >= 900;
      cx = wide ? w * 0.67 : w / 2;
      cy = wide ? h * 0.52 : h * 0.37;
      R = wide ? Math.min(h * 0.4, w * 0.27) : Math.min(w * 0.42, h * 0.23);
      scale = wide ? Math.min(1.5, Math.max(1, R / 280)) : 1;
    };

    const at = (node) => ({
      x: cx + Math.cos(node.a) * node.r * R * (wide ? 1.12 : 1),
      y: cy + Math.sin(node.a) * node.r * R,
    });
    const ext = () => ({
      x: Math.min(w - 24, cx + Math.cos(nodes[TARGET].a) * R * 1.5),
      y: cy + Math.sin(nodes[TARGET].a) * R * 1.75,
    });

    const segment = (a, b, f) => {
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
      ctx.stroke();
    };

    const draw = (p, t) => {
      const c = p * 4;
      const find = clamp(c);
      const watch = clamp(c - 1);
      const caught = clamp(c - 2);
      const prove = clamp(c - 3);
      ctx.clearRect(0, 0, w, h);

      // Range rings and crosshair, always on.
      ctx.strokeStyle = COLORS.line;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1;
      [0.5, 1, 1.4].forEach((k) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, k * R * (wide ? 1.12 : 1), k * R, 0, 0, TAU);
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(cx - R * 1.5, cy);
      ctx.lineTo(cx + R * 1.5, cy);
      ctx.moveTo(cx, cy - R * 1.45);
      ctx.lineTo(cx, cy + R * 1.45);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Radar sweep.
      const swept = find * TAU;
      if (find > 0 && find < 1) {
        const head = swept - Math.PI / 2;
        for (let i = 0; i < 26; i += 1) {
          ctx.fillStyle = COLORS.accent;
          ctx.globalAlpha = 0.16 * (1 - i / 26);
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, R * 1.42, head - (i + 1) * 0.03, head - i * 0.03);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      const shown = nodes.map((node) => (node.kind === 'core' ? clamp(find * 12) : clamp((swept - node.sweep) / 0.25)));
      const path = [TARGET, nodes[TARGET].parent, 0];

      // Links grow outward from the core, then packets run along them.
      ctx.lineWidth = 1;
      nodes.forEach((node, i) => {
        if (node.parent < 0) return;
        const f = clamp(watch * 2 - (i / nodes.length));
        if (f <= 0) return;
        const a = at(nodes[node.parent]);
        const b = at(node);
        ctx.strokeStyle = COLORS.dim;
        ctx.globalAlpha = (node.offline ? 0.25 : 0.7) * (1 - caught * 0.55);
        segment(a, b, f);
        if (f === 1 && !node.offline) {
          const k = (t * (0.35 + node.seed * 0.3) + node.seed) % 1;
          ctx.fillStyle = COLORS.ink;
          ctx.globalAlpha = 1 - caught * 0.7;
          ctx.beginPath();
          ctx.arc(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, 2 * scale, 0, TAU);
          ctx.fill();
        }
      });
      ctx.globalAlpha = 1;

      // The intrusion: outside host → target → its switch → core.
      const route = [ext(), at(nodes[path[0]]), at(nodes[path[1]]), at(nodes[path[2]])];
      if (caught > 0) {
        ctx.strokeStyle = COLORS.accent;
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i += 1) {
          const f = clamp(caught * 3 - i);
          if (f > 0) segment(route[i], route[i + 1], f);
        }
        ctx.lineWidth = 1;
      }

      // Nodes.
      ctx.font = `${Math.round(10 * scale)}px "IBM Plex Mono", monospace`;
      nodes.forEach((node, i) => {
        if (shown[i] <= 0) return;
        const { x, y } = at(node);
        const onPath = path.includes(i);
        const hit = onPath && caught * 3 > path.indexOf(i) + 0.8;
        const size = (node.kind === 'core' ? 9 : node.kind === 'switch' ? 6 : 4) * scale;
        ctx.globalAlpha = shown[i] * (onPath ? 1 : 1 - caught * 0.6);
        ctx.fillStyle = hit ? COLORS.accent : COLORS.ink;
        ctx.strokeStyle = COLORS.dim;
        if (node.offline) {
          ctx.beginPath();
          ctx.arc(x, y, size, 0, TAU);
          ctx.stroke();
        } else if (node.kind === 'host') {
          ctx.beginPath();
          ctx.arc(x, y, size, 0, TAU);
          ctx.fill();
        } else {
          ctx.fillRect(x - size, y - size, size * 2, size * 2);
        }
        if (wide && node.kind === 'host' && caught === 0) {
          ctx.fillStyle = COLORS.dim;
          const left = Math.cos(node.a) < 0;
          ctx.textAlign = left ? 'right' : 'left';
          ctx.fillText(node.ip, x + (left ? -10 : 10), y + 3);
        }
      });
      ctx.globalAlpha = 1;
      ctx.textAlign = 'left';

      // Alarm rings around the host and the outside address.
      if (caught > 0.3) {
        const target = route[1];
        for (let i = 0; i < 2; i += 1) {
          const k = (t * 0.9 + i / 2) % 1;
          ctx.strokeStyle = COLORS.accent;
          ctx.globalAlpha = (1 - k) * (1 - prove * 0.7);
          ctx.beginPath();
          ctx.arc(target.x, target.y, 6 + k * 34, 0, TAU);
          ctx.stroke();
        }
        ctx.globalAlpha = clamp((caught - 0.05) * 6);
        ctx.fillStyle = COLORS.accent;
        ctx.beginPath();
        ctx.arc(route[0].x, route[0].y, 5, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Evidence tags land on each step of the route, in order.
      if (prove > 0) {
        ctx.font = `${wide ? Math.round(11 * scale) : 9.5}px "IBM Plex Mono", monospace`;
        const boxH = Math.round(22 * scale);
        route.forEach((pt, i) => {
          const f = clamp(prove * 4.5 - i);
          if (f <= 0) return;
          const text = `${stamps[i][0]}  sha256:${stamps[i][1]}…`;
          const tw = ctx.measureText(text).width + 16;
          const tx = Math.min(w - tw - 8, Math.max(8, pt.x + (i % 2 ? -tw - 12 : 12)));
          const ty = pt.y + (i === 3 ? 18 : -boxH / 2);
          ctx.globalAlpha = f;
          ctx.fillStyle = COLORS.bg;
          ctx.fillRect(tx, ty, tw, boxH);
          ctx.strokeStyle = COLORS.accent;
          ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, boxH - 1);
          ctx.fillStyle = COLORS.ink;
          ctx.fillText(text, tx + 8, ty + boxH * 0.68);
        });
        ctx.globalAlpha = 1;
      }

      if (readout.current) {
        const found = Math.round(find * nodes.length);
        const online = Math.round(find * ONLINE);
        readout.current.textContent =
          caught > 0.3 ? `1 alert · ${online} online` : `${String(found).padStart(2, '0')} found · ${String(online).padStart(2, '0')} online`;
      }
    };

    const loop = (ms) => {
      if (visible) draw(progress.current, ms / 1000);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    resize();
    window.addEventListener('resize', resize);
    if (motion) {
      io.observe(cv);
      raf = requestAnimationFrame(loop);
    } else {
      draw(1, 0);
    }
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [motion]);

  const active = chapters[chapter];

  return (
    <section className="defence invert" id="defence" data-section="Defence" ref={root}>
      <div className={`defence-stage${motion ? '' : ' is-static'}`} ref={stage}>
        <canvas ref={canvas} aria-hidden="true" />

        <div className="defence-top mono">
          <span><b>{n}</b> Networks + security</span>
          <span ref={readout} aria-hidden="true" />
        </div>

        {motion ? (
          <div className="defence-copy" key={active.word}>
            <h2 className="defence-word"><span>{active.word}</span></h2>
            <p className="defence-line">{active.line}</p>
            <p className="defence-detail">{active.detail}</p>
            <p className="defence-from mono">{active.from}</p>
          </div>
        ) : (
          <div className="defence-list">
            {chapters.map((c) => (
              <div key={c.word}>
                <h2 className="defence-word"><span>{c.word}</span></h2>
                <p className="defence-line">{c.line}</p>
                <p className="defence-detail">{c.detail}</p>
                <p className="defence-from mono">{c.from}</p>
              </div>
            ))}
          </div>
        )}

        {motion && (
          <ol className="defence-steps mono" aria-hidden="true">
            {chapters.map((c, i) => (
              <li key={c.word} className={i === chapter ? 'on' : i < chapter ? 'done' : ''}>{c.word}</li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
