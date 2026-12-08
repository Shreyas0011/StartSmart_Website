import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

/*
  Hero background: a grid of short needles on the black panel. With a mouse,
  the needles turn toward the cursor and a soft peach light follows it, lighting
  the tips it passes. On touch screens and with reduced motion the field is
  drawn once, at rest, pointing at the panel's top-right glow.
*/
const GAP = 34;            // grid spacing (px)
const LEN = 11;            // needle length (px)
const RADIUS = 300;        // reach of the light (px)
const TURN = 0.14;         // how fast needles turn toward their target (per frame)
const FOLLOW = 0.16;       // how fast the light catches up with the cursor (per frame)
const PEACH = '253, 228, 198';

export default function HeroField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const panel = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    const interactive = !prefersReducedMotion() && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let w = 0, h = 0, dpr = 1, needles = [];
    let raf = 0, visible = true;
    // Light position (smoothed) and the cursor it chases; strength fades in/out
    const light = { x: 0, y: 0, tx: 0, ty: 0, a: 0, ta: 0 };
    const rest = () => ({ x: w * 0.85, y: h * 0.1 }); // matches the CSS glow

    const build = () => {
      const r = panel.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(w / GAP), rows = Math.ceil(h / GAP);
      const ox = (w - (cols - 1) * GAP) / 2, oy = (h - (rows - 1) * GAP) / 2;
      const p = rest();
      needles = [];
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          const x = ox + i * GAP, y = oy + j * GAP;
          needles.push({ x, y, a: Math.atan2(p.y - y, p.x - x) });
        }
      }
      if (!light.a) { light.x = light.tx = p.x; light.y = light.ty = p.y; }
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Soft light that follows the cursor
      if (light.a > 0.01) {
        const g = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, RADIUS * 1.4);
        g.addColorStop(0, `rgba(${PEACH}, ${0.2 * light.a})`);
        g.addColorStop(1, `rgba(${PEACH}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      const tx = light.a > 0.01 ? light.x : rest().x;
      const ty = light.a > 0.01 ? light.y : rest().y;
      let moving = false;
      ctx.lineCap = 'round';

      for (const n of needles) {
        // Turn toward the light along the shortest way round
        const target = Math.atan2(ty - n.y, tx - n.x);
        let d = target - n.a;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) > 0.002) { n.a += d * (interactive ? TURN : 1); moving = true; }

        const cx = Math.cos(n.a) * LEN / 2, cy = Math.sin(n.a) * LEN / 2;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(n.x - cx, n.y - cy); ctx.lineTo(n.x + cx, n.y + cy); ctx.stroke();

        // Lit tip (the end facing the light), brighter the closer it is
        const dist = Math.hypot(light.x - n.x, light.y - n.y);
        const k = light.a * Math.max(0, 1 - dist / RADIUS);
        if (k > 0.02) {
          ctx.strokeStyle = `rgba(${PEACH}, ${Math.min(1, k * 1.25)})`;
          ctx.lineWidth = 1.4 + k * 1.6;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(n.x + cx, n.y + cy); ctx.stroke();
        }
      }
      return moving;
    };

    const tick = () => {
      light.x += (light.tx - light.x) * FOLLOW;
      light.y += (light.ty - light.y) * FOLLOW;
      light.a += (light.ta - light.a) * 0.08;
      const settling = Math.abs(light.tx - light.x) > 0.3 || Math.abs(light.ty - light.y) > 0.3 || Math.abs(light.ta - light.a) > 0.005;
      const moving = draw();
      // Sleep once everything has settled; the next pointer move wakes it up
      raf = (settling || moving) && visible ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

    const onMove = (e) => {
      const r = panel.getBoundingClientRect();
      light.tx = e.clientX - r.left; light.ty = e.clientY - r.top;
      if (light.a < 0.01) { light.x = light.tx; light.y = light.ty; } // appear at the cursor, not fly in
      light.ta = 1;
      wake();
    };
    const onLeave = () => { light.ta = 0; wake(); };

    build(); draw();
    const ro = new ResizeObserver(() => { build(); draw(); });
    ro.observe(panel);

    let io;
    if (interactive) {
      panel.addEventListener('pointermove', onMove);
      panel.addEventListener('pointerleave', onLeave);
      io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); });
      io.observe(panel);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io?.disconnect();
      panel.removeEventListener('pointermove', onMove);
      panel.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="hero-field" aria-hidden="true" />;
}
