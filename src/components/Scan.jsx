import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';
import { THEME_CHANGE, currentTheme } from '../theme.js';

const PHOTO = '/img/kishore.webp';
const PHOTO_W = 413;
const PHOTO_H = 531;

// Canvas is bigger than the figure so scattered points have room to fly outside it.
const OVERSCAN = 1.5;

// Face landmarks in photo pixels (413 × 531), traced from the photo. Used by the Face-ID overlay.
const FACE = {
  box: [112, 86, 308, 312],
  points: {
    forehead: [205, 120],
    browL: [162, 160],
    browR: [250, 159],
    eyeL: [172, 176],
    eyeR: [246, 175],
    bridge: [209, 174],
    nose: [210, 216],
    jawL: [134, 234],
    jawR: [285, 232],
    mouthL: [180, 245],
    mouthR: [241, 244],
    chin: [210, 292],
  },
  mesh: [
    ['forehead', 'browL'], ['forehead', 'browR'], ['browL', 'eyeL'], ['browR', 'eyeR'],
    ['eyeL', 'bridge'], ['bridge', 'eyeR'], ['bridge', 'nose'], ['eyeL', 'nose'], ['eyeR', 'nose'],
    ['eyeL', 'jawL'], ['eyeR', 'jawR'], ['nose', 'mouthL'], ['nose', 'mouthR'], ['mouthL', 'mouthR'],
    ['jawL', 'mouthL'], ['jawR', 'mouthR'], ['mouthL', 'chin'], ['mouthR', 'chin'], ['jawL', 'chin'], ['jawR', 'chin'],
  ],
};

const VERT = `
attribute vec3 a_pos;
attribute float a_ink;
attribute vec4 a_seed;
uniform vec2 u_scale;
uniform float u_scatter, u_time, u_size, u_scan, u_dark;
varying float v_scan, v_alpha;
void main() {
  float d = clamp(u_scatter * 1.6 - a_seed.w * 0.6, 0.0, 1.0);
  d = d * d * (3.0 - 2.0 * d);
  vec3 p = a_pos + a_seed.xyz * d * vec3(0.75, 0.6, 0.8);
  p.x += sin(u_time * 0.6 + a_seed.w * 6.28) * 0.0025;

  float w = 1.0 / (1.0 - p.z * 0.55);
  gl_Position = vec4(p.x * w * u_scale.x, p.y * w * u_scale.y, 0.0, 1.0);
  // On a dark page, bright areas get the big dots so the portrait still reads as a positive.
  float weight = mix(a_ink, 1.0 - a_ink * 0.9, u_dark);
  gl_PointSize = max(1.0, u_size * (0.3 + weight * 1.05) * w);

  float s = a_pos.y - u_scan;
  v_scan = exp(-s * s / 0.0011);
  vec2 edge = abs(gl_Position.xy);
  v_alpha = (1.0 - d * 0.75) * (1.0 - smoothstep(0.72, 0.98, max(edge.x, edge.y)));
}`;

const FRAG = `
precision mediump float;
varying float v_scan, v_alpha;
uniform vec3 u_ink, u_accent;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  if (dot(c, c) > 0.25) discard;
  vec3 dots = mix(u_ink, u_accent, clamp(v_scan, 0.0, 1.0));
  gl_FragColor = vec4(dots * v_alpha, v_alpha);
}`;

// Turns the photo into points. Near-white background is dropped and dark pixels become bigger
// dots. The portrait stays flat and upright; depth only appears while the points are scattered.
function samplePhoto(img, step) {
  const cv = document.createElement('canvas');
  cv.width = PHOTO_W;
  cv.height = PHOTO_H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, PHOTO_W, PHOTO_H);
  const { data } = ctx.getImageData(0, 0, PHOTO_W, PHOTO_H);

  const pos = [];
  const ink = [];
  const seed = [];
  for (let py = 0; py < PHOTO_H; py += step) {
    for (let px = 0; px < PHOTO_W; px += step) {
      const i = (py * PHOTO_W + px) * 4;
      const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
      if (Math.min(r, g, b) > 214) continue;

      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const x = (px / PHOTO_W - 0.5) * (PHOTO_W / PHOTO_H);
      const y = 0.5 - py / PHOTO_H;
      pos.push(x, y, 0);
      ink.push(Math.min(1, Math.max(0, (0.72 - lum) / 0.6)) ** 1.2);
      seed.push(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random());
    }
  }
  return {
    pos: new Float32Array(pos),
    ink: new Float32Array(ink),
    seed: new Float32Array(seed),
    count: ink.length,
  };
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

// Face-ID overlay: brackets snap round the face, landmarks light up and join into a mesh.
// Drawn in the photo's own pixel space so it lines up with the points at rest.
function FaceId({ svgRef }) {
  const [x1, y1, x2, y2] = FACE.box;
  const arm = 26;
  const corners = [
    `M${x1} ${y1 + arm}V${y1}H${x1 + arm}`,
    `M${x2 - arm} ${y1}H${x2}V${y1 + arm}`,
    `M${x2} ${y2 - arm}V${y2}H${x2 - arm}`,
    `M${x1 + arm} ${y2}H${x1}V${y2 - arm}`,
  ];
  return (
    <svg ref={svgRef} className="faceid" viewBox={`0 0 ${PHOTO_W} ${PHOTO_H}`} aria-hidden="true">
      <g className="faceid-brackets">
        {corners.map((d) => <path key={d} d={d} />)}
      </g>
      <g className="faceid-mesh">
        {FACE.mesh.map(([a, b]) => {
          const [ax, ay] = FACE.points[a];
          const [bx, by] = FACE.points[b];
          return <line key={a + b} x1={ax} y1={ay} x2={bx} y2={by} pathLength="1" />;
        })}
      </g>
      <g className="faceid-points">
        {Object.entries(FACE.points).map(([k, [cx, cy]]) => <circle key={k} cx={cx} cy={cy} r="3" />)}
      </g>
      <g className="faceid-tag" transform={`translate(${x1} ${y1 - 10})`}>
        <rect x="0" y="-13" width="170" height="17" />
        <text x="6" y="-1">MATCH 98.4% · KISHORE K V</text>
      </g>
    </svg>
  );
}

export default function Scan() {
  const root = useRef(null);
  const canvas = useRef(null);
  const status = useRef(null);
  const face = useRef(null);
  const scatter = useRef({ v: window.matchMedia(MOTION_OK).matches ? 1 : 0 });
  const [count, setCount] = useState(0);
  const [failed, setFailed] = useState(false);

  // Scroll: points fly in and lock into the portrait, then drift apart as it leaves the screen.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The portrait may be pinned (sticky) beside a long column, so assembling follows the
        // portrait coming into view, and scattering follows the end of the whole layout leaving.
        const layout = root.current.closest('.about-grid') || root.current;
        gsap.fromTo(
          scatter.current,
          { v: 1 },
          { v: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'top 45%', scrub: 0.5 } },
        );
        gsap.fromTo(
          scatter.current,
          { v: 0 },
          {
            v: 0.6,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: { trigger: layout, start: 'bottom 75%', end: 'bottom top', scrub: 0.5 },
          },
        );
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) {
      setFailed(true);
      return undefined;
    }

    const still = !window.matchMedia(MOTION_OK).matches;
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFailed(true);
      return undefined;
    }
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const u = Object.fromEntries(
      ['u_scale', 'u_scatter', 'u_time', 'u_size', 'u_scan', 'u_dark', 'u_ink', 'u_accent']
        .map((n) => [n, gl.getUniformLocation(program, n)]),
    );

    // Ink and accent follow the theme: dark dots on paper, light dots on the dark page.
    const setTheme = (theme) => {
      const dark = theme === 'dark';
      gl.uniform1f(u.u_dark, dark ? 1 : 0);
      if (dark) {
        gl.uniform3f(u.u_ink, 0.922, 0.906, 0.863);
        gl.uniform3f(u.u_accent, 1.0, 0.42, 0.239);
      } else {
        gl.uniform3f(u.u_ink, 0.082, 0.078, 0.059);
        gl.uniform3f(u.u_accent, 0.851, 0.263, 0.102);
      }
    };
    setTheme(currentTheme());

    let raf = 0;
    let visible = false;
    let spacing = 3;
    let lastStatus = '';
    const buffers = [];

    const bind = (name, array, size) => {
      const buffer = gl.createBuffer();
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      gl.viewport(0, 0, cv.width, cv.height);
      const figure = h / OVERSCAN;
      gl.uniform2f(u.u_scale, (2 * figure) / w, 2 / OVERSCAN);
      gl.uniform1f(u.u_size, (figure / PHOTO_H) * spacing * dpr);
    };

    // ---- Face-ID: a repeating scan that only runs while the portrait is locked. ----
    const svg = face.current;
    const q = (s) => svg.querySelectorAll(s);
    const faceTl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 4 })
      .set(svg, { autoAlpha: 1 })
      .fromTo(q('.faceid-brackets path'), { opacity: 0, scale: 1.18, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', stagger: 0.05 })
      .fromTo(q('.faceid-points circle'), { opacity: 0, scale: 0, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.04, ease: 'back.out(3)' }, '-=0.1')
      .fromTo(q('.faceid-mesh line'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, stagger: 0.025, ease: 'power1.out' }, '-=0.35')
      .fromTo(q('.faceid-tag'), { opacity: 0, x: -6 }, { opacity: 1, x: 0, duration: 0.3 }, '-=0.2')
      .to({}, { duration: 2.6 })
      .to(svg, { autoAlpha: 0, duration: 0.5 });
    gsap.set(svg, { autoAlpha: 0 });
    let faceOn = false;
    const setFace = (on) => {
      if (on === faceOn) return;
      faceOn = on;
      if (on) faceTl.restart(true, false);
      else { faceTl.pause(); gsap.to(svg, { autoAlpha: 0, duration: 0.25 }); }
    };

    let points = 0;
    const draw = (ms) => {
      const t = ms / 1000;
      // The scan line sweeps down the portrait, then rests off it for a moment.
      const sweep = still ? 9 : 0.6 - ((t % 5) / 3) * 1.2;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.u_scatter, scatter.current.v);
      gl.uniform1f(u.u_time, t);
      gl.uniform1f(u.u_scan, sweep);
      gl.drawArrays(gl.POINTS, 0, points);

      const locked = Math.round((1 - Math.min(1, scatter.current.v)) * 100);
      if (!still) setFace(locked === 100);
      const text = locked === 100 ? 'Locked' : `Assembling ${String(locked).padStart(2, '0')}%`;
      if (text !== lastStatus && status.current) {
        lastStatus = text;
        status.current.textContent = text;
      }
    };
    // Reduced motion: no loop, so redraw once whenever something changes.
    const settle = () => { if (points) draw(0); };

    const loop = (ms) => {
      if (visible) draw(ms);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });

    const img = new Image();
    let cancelled = false;
    img.onerror = () => setFailed(true);
    img.onload = () => {
      if (cancelled) return;
      spacing = window.innerWidth < 700 ? 3 : 2;
      const data = samplePhoto(img, spacing);
      points = data.count;
      bind('a_pos', data.pos, 3);
      bind('a_ink', data.ink, 1);
      bind('a_seed', data.seed, 4);
      resize();
      setCount(points);
      if (still) {
        draw(0);
        // A still portrait shows the finished Face-ID frame instead of the animation.
        faceTl.progress(0.75).pause();
      } else {
        io.observe(cv);
        raf = requestAnimationFrame(loop);
      }
    };
    img.src = PHOTO;

    const onTheme = (e) => {
      setTheme(e.detail);
      if (still) settle();
    };
    window.addEventListener('resize', resize);
    window.addEventListener(THEME_CHANGE, onTheme);
    return () => {
      cancelled = true;
      window.removeEventListener(THEME_CHANGE, onTheme);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
      faceTl.kill();
      buffers.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(program);
    };
  }, []);

  if (failed) {
    return (
      <figure className="about-photo">
        <img src={PHOTO} width={PHOTO_W} height={PHOTO_H} alt="Kishore K V" loading="lazy" />
      </figure>
    );
  }

  return (
    <figure className="scan-figure" ref={root}>
      <div className="scan-stage">
        <canvas ref={canvas} role="img" aria-label="Portrait of Kishore K V drawn from points" />
        <FaceId svgRef={face} />
      </div>
      <figcaption className="mono">
        <span ref={status}>Assembling</span>
        <span>{count ? `${count.toLocaleString('en-IN')} points · from a photo` : 'Loading scan'}</span>
      </figcaption>
    </figure>
  );
}
