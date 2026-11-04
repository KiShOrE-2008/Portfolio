import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { MOTION_OK } from '../motion.js';

const PHOTO = '/img/kishore.webp';
const PHOTO_W = 413;
const PHOTO_H = 531;

// Canvas is bigger than the figure so scattered points have room to fly outside it.
const OVERSCAN = 1.5;

const VERT = `
attribute vec3 a_pos;
attribute float a_ink;
attribute vec4 a_seed;
uniform vec2 u_scale;
uniform float u_scatter, u_time, u_size, u_scan;
varying float v_scan, v_alpha;
void main() {
  float d = clamp(u_scatter * 1.6 - a_seed.w * 0.6, 0.0, 1.0);
  d = d * d * (3.0 - 2.0 * d);
  vec3 p = a_pos + a_seed.xyz * d * vec3(0.75, 0.6, 0.8);
  p.x += sin(u_time * 0.6 + a_seed.w * 6.28) * 0.0025;

  float w = 1.0 / (1.0 - p.z * 0.55);
  gl_Position = vec4(p.x * w * u_scale.x, p.y * w * u_scale.y, 0.0, 1.0);
  gl_PointSize = max(1.0, u_size * (0.3 + a_ink * 1.05) * w);

  float s = a_pos.y - u_scan;
  v_scan = exp(-s * s / 0.0011);
  vec2 edge = abs(gl_Position.xy);
  v_alpha = (1.0 - d * 0.75) * (1.0 - smoothstep(0.72, 0.98, max(edge.x, edge.y)));
}`;

const FRAG = `
precision mediump float;
varying float v_scan, v_alpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  if (dot(c, c) > 0.25) discard;
  vec3 ink = vec3(0.082, 0.078, 0.059);
  vec3 accent = vec3(0.851, 0.263, 0.102);
  gl_FragColor = vec4(mix(ink, accent, clamp(v_scan, 0.0, 1.0)) * v_alpha, v_alpha);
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
  return { pos: new Float32Array(pos), ink: new Float32Array(ink), seed: new Float32Array(seed), count: ink.length };
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export default function Scan() {
  const root = useRef(null);
  const canvas = useRef(null);
  const status = useRef(null);
  const scatter = useRef({ v: window.matchMedia(MOTION_OK).matches ? 1 : 0 });
  const [count, setCount] = useState(0);
  const [failed, setFailed] = useState(false);

  // Scroll: points fly in and lock into the portrait, then drift apart as it leaves the screen.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: { trigger: root.current, start: 'top 95%', end: 'bottom top', scrub: 0.5 },
          })
          .to(scatter.current, { v: 0, duration: 0.3 })
          .to(scatter.current, { v: 0, duration: 0.45 })
          .to(scatter.current, { v: 0.6, duration: 0.25 });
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
      ['u_scale', 'u_scatter', 'u_time', 'u_size', 'u_scan'].map((n) => [n, gl.getUniformLocation(program, n)]),
    );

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
      const text = locked === 100 ? 'Locked' : `Assembling ${String(locked).padStart(2, '0')}%`;
      if (text !== lastStatus && status.current) {
        lastStatus = text;
        status.current.textContent = text;
      }
    };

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
      } else {
        io.observe(cv);
        raf = requestAnimationFrame(loop);
      }
    };
    img.src = PHOTO;

    window.addEventListener('resize', resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener('resize', resize);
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
      </div>
      <figcaption className="mono">
        <span ref={status}>Assembling</span>
        <span>{count ? `${count.toLocaleString('en-IN')} points · from a photo` : 'Loading scan'}</span>
      </figcaption>
    </figure>
  );
}
