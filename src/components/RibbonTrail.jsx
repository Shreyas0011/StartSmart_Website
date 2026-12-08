import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

const FINE = '(hover: hover) and (pointer: fine)';
const STEP = 22; // px between sampled points on the ribbon
const REACH = 150; // how close the cursor has to be to push the ribbon (px)
const PUSH = 70; // how far the ribbon bends away at its closest (px)
const STIFF = 140; // spring pulling each point back home
const DAMP = 13; // spring friction
const TIP = 0.62; // the ribbon's tip trails at this height of the screen

/* Waypoints as [x fraction of the width, y in screen heights from the start].
   A loose S down the page with two curls, so the ribbon feels drawn by hand. */
const WAYPOINTS = [
  [0.14, 0], [0.9, 0.42], [0.62, 0.86], [0.78, 1.06], [0.9, 0.88], [0.7, 0.74],
  [0.12, 1.3], [0.32, 1.9], [0.86, 2.2], [0.46, 2.75], [0.06, 3.05],
  [0.22, 3.32], [0.34, 3.12], [0.16, 2.98], [0.6, 3.7], [0.94, 4.3], [0.4, 4.9],
  [0.1, 5.5], [0.7, 6.1], [0.88, 6.8], [0.3, 7.5], [0.5, 8.2],
];

// Catmull-Rom through the waypoints, sampled roughly every STEP px
function sample(way) {
  const pts = [];
  for (let i = 0; i < way.length - 1; i += 1) {
    const p0 = way[Math.max(0, i - 1)];
    const p1 = way[i];
    const p2 = way[i + 1];
    const p3 = way[Math.min(way.length - 1, i + 2)];
    const n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / STEP));
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      pts.push({ x: f(p0[0], p1[0], p2[0], p3[0]), y: f(p0[1], p1[1], p2[1], p3[1]) });
    }
  }
  pts.push({ x: way[way.length - 1][0], y: way[way.length - 1][1] });
  return pts;
}

/* An orange ribbon that winds down the home page behind the content. It draws
   itself as you scroll, its tip trailing just below the middle of the screen,
   and it bends out of the cursor's way on a spring. */
export default function RibbonTrail() {
  const svgRef = useRef(null);
  const bodyRef = useRef(null);
  const shineRef = useRef(null);

  useEffect(() => {
    const svg = svgRef.current;
    const main = svg?.parentElement;
    if (!svg || !main) return undefined;
    const reduce = prefersReducedMotion();
    const paths = [bodyRef.current, shineRef.current];

    let pts = []; // { hx, hy (home), ox, oy, vx, vy (spring offset) }
    let cum = []; // running length at each point
    let total = 1;
    let top = 0; // the page y the ribbon starts at
    let drawn = 0;
    let shownDraw = -1;
    let bent = false;
    const cursor = { x: -1e4, y: -1e4, on: false };
    let steps = []; // the "How we work" rows: { el, top, bottom } in ribbon coords
    let lit = null;

    const build = () => {
      const w = main.clientWidth;
      const h = main.scrollHeight;
      const vh = window.innerHeight;
      const hero = main.querySelector('.hero-panel');
      // Start tucked under the bottom of the hero card, so it seems to come out of it
      top = hero ? hero.offsetTop + hero.offsetHeight - vh * 0.12 : vh * 0.8;
      const room = h - top + vh * 0.2;
      // Stretch the route to fit the page, however tall the page is
      const span = WAYPOINTS[WAYPOINTS.length - 1][1];
      const way = WAYPOINTS.map(([x, y]) => [x * w, top + (y / span) * room]);
      pts = sample(way).map((p) => ({ hx: p.x, hy: p.y, ox: 0, oy: 0, vx: 0, vy: 0 }));
      cum = [0];
      for (let i = 1; i < pts.length; i += 1) {
        cum.push(cum[i - 1] + Math.hypot(pts[i].hx - pts[i - 1].hx, pts[i].hy - pts[i - 1].hy));
      }
      total = cum[cum.length - 1] || 1;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.style.height = `${h}px`;
      const width = Math.min(56, Math.max(16, w * 0.03));
      bodyRef.current.style.strokeWidth = width;
      shineRef.current.style.strokeWidth = width * 0.3;
      shineRef.current.style.transform = `translate(${-width * 0.12}px, ${-width * 0.16}px)`;
      // Where each "How we work" row sits, so the ribbon's tip can light it
      const mr = main.getBoundingClientRect();
      steps = [...main.querySelectorAll('.method-step')].map((el) => {
        const r = el.getBoundingClientRect();
        return { el, top: r.top - mr.top, bottom: r.bottom - mr.top };
      });
      paint(true);
      shownDraw = -1;
    };

    // Light the row the ribbon's tip is passing behind; the previous one goes back.
    // In the gap between two rows the last lit row holds, so it never flickers.
    const lightStep = () => {
      if (!steps.length) return;
      const at = drawn * total;
      let i = cum.findIndex((c) => c >= at);
      if (i < 0) i = pts.length - 1;
      const y = pts[i].hy;
      const first = steps[0].top;
      const end = steps[steps.length - 1].bottom;
      let next = null;
      if (drawn > 0.001 && y >= first && y <= end) {
        next = steps.find((s) => y >= s.top && y <= s.bottom)?.el || lit;
      }
      if (next === lit) return;
      lit?.classList.remove('is-lit');
      next?.classList.add('is-lit');
      lit = next;
    };

    const paint = (force) => {
      if (!bent && !force) return;
      let d = '';
      for (let i = 0; i < pts.length; i += 1) {
        const p = pts[i];
        d += `${i ? 'L' : 'M'}${(p.hx + p.ox).toFixed(1)} ${(p.hy + p.oy).toFixed(1)}`;
      }
      paths.forEach((el) => el.setAttribute('d', d));
    };

    // How much of the ribbon should show: everything above the tip line
    const target = () => {
      if (reduce) return 1;
      const line = window.scrollY + window.innerHeight * TIP - main.offsetTop;
      if (line <= top) return 0;
      let i = pts.findIndex((p) => p.hy > line);
      if (i < 0) return 1;
      // Curls double back upward; keep going while the route is still above the line
      return cum[Math.max(0, i - 1)] / total;
    };

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const tick = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;

      // The tip catches up with the scroll, a little behind it
      const goal = target();
      drawn += (goal - drawn) * Math.min(1, dt * 7);
      if (Math.abs(goal - drawn) < 0.0004) drawn = goal;
      if (Math.abs(drawn - shownDraw) > 0.00005) {
        shownDraw = drawn;
        const off = (1 - drawn) * 1000;
        paths.forEach((el) => { el.style.strokeDashoffset = off; });
        if (!reduce) lightStep();
      }

      // Each point is pushed out of the cursor's way, then springs home
      let moving = false;
      if (!reduce) {
        for (let i = 0; i < pts.length; i += 1) {
          const p = pts[i];
          let tx = 0;
          let ty = 0;
          if (cursor.on) {
            const dx = p.hx - cursor.x;
            const dy = p.hy - cursor.y;
            const dist = Math.hypot(dx, dy);
            if (dist < REACH && dist > 0.01) {
              const f = (1 - dist / REACH) ** 2 * PUSH;
              tx = (dx / dist) * f;
              ty = (dy / dist) * f;
            }
          }
          p.vx += ((tx - p.ox) * STIFF - p.vx * DAMP) * dt;
          p.vy += ((ty - p.oy) * STIFF - p.vy * DAMP) * dt;
          p.ox += p.vx * dt;
          p.oy += p.vy * dt;
          if (Math.abs(p.ox) > 0.05 || Math.abs(p.oy) > 0.05 || Math.abs(p.vx) > 0.5 || Math.abs(p.vy) > 0.5) moving = true;
          else { p.ox = 0; p.oy = 0; p.vx = 0; p.vy = 0; }
        }
      }
      if (moving || bent) paint(true); // one last paint once it settles
      bent = moving;
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || !window.matchMedia(FINE).matches) return;
      const r = main.getBoundingClientRect();
      cursor.x = e.clientX - r.left;
      cursor.y = e.clientY - r.top;
      cursor.on = true;
    };
    const onLeave = () => { cursor.on = false; };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const ro = new ResizeObserver(() => build());
    ro.observe(main);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); });
    io.observe(svg);
    build();
    start();

    return () => {
      cancelAnimationFrame(raf);
      lit?.classList.remove('is-lit');
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <svg ref={svgRef} className="ribbon" aria-hidden="true" preserveAspectRatio="none">
      <path ref={bodyRef} className="ribbon-body" pathLength="1000" />
      <path ref={shineRef} className="ribbon-shine" pathLength="1000" />
    </svg>
  );
}
