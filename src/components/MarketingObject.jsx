import { useEffect, useId, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

const FINE = '(hover: hover) and (pointer: fine)';
const LAYERS = 10; // stacked discs give the coin a real machined edge
const FRICTION = 2.6; // how quickly a flick loses speed (per second)
const DRAG = 0.55; // degrees of turn per pixel dragged
const AUTO_SPEED = 40; // shared spin speed (deg/s) so Marketing & Tech stay in lockstep

const wrap180 = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180;

/* Two-sided interactive 3D coin shared by Marketing and Tech:
   Both coins share a global phase clock so they spin in exact sync;
   grab and drag to turn, flick to send spinning, lean toward the cursor
   on hover, and smoothly glide back into phase once released. */
export default function MarketingObject({ className = '', variant = 'marketing' }) {
  const uid = useId().replace(/:/g, '');
  const hostRef = useRef(null);
  const coinRef = useRef(null);
  const isTech = variant === 'tech';

  useEffect(() => {
    const host = hostRef.current;
    const coin = coinRef.current;
    if (!host || !coin) return undefined;
    const reduce = prefersReducedMotion();
    const baseAt = (t) => (reduce ? -18 : (t * AUTO_SPEED) / 1000);

    const s = {
      y: baseAt(performance.now()),
      offsetY: 0,
      x: 8,
      vy: 0, vx: 0,
      leanX: 0, leanY: 0, tLeanX: 0, tLeanY: 0,
      drag: null, hover: false, visible: true,
    };
    let raf = 0;
    let last = performance.now();

    const paint = () => {
      coin.style.transform = `rotateX(${s.x + s.leanX}deg) rotateY(${s.y + s.leanY}deg)`;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const baseY = baseAt(now);
      if (!s.drag) {
        const decay = Math.exp(-FRICTION * dt);
        s.vy *= decay;
        s.vx *= decay;
        s.offsetY += s.vy * dt;
        if (s.hover && !reduce) {
          s.offsetY -= AUTO_SPEED * 0.65 * dt;
        } else if (Math.abs(s.vy) < 40) {
          s.offsetY = wrap180(s.offsetY);
          s.offsetY *= Math.exp(-3.5 * dt);
          if (Math.abs(s.offsetY) < 0.05) s.offsetY = 0;
        }
        s.y = baseY + s.offsetY;
        s.x += s.vx * dt;
        s.x += (8 - s.x) * Math.min(1, dt * 2.2);
      } else {
        s.offsetY = s.y - baseY;
      }
      s.leanX += (s.tLeanX - s.leanX) * Math.min(1, dt * 8);
      s.leanY += (s.tLeanY - s.leanY) * Math.min(1, dt * 8);
      paint();
      raf = s.visible ? requestAnimationFrame(tick) : 0;
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const down = (e) => {
      if (e.button !== 0) return;
      host.setPointerCapture(e.pointerId);
      s.drag = { px: e.clientX, py: e.clientY, t: performance.now() };
      s.vx = 0; s.vy = 0;
      s.tLeanX = 0; s.tLeanY = 0;
      host.classList.add('is-dragging');
      start();
    };
    const move = (e) => {
      if (s.drag) {
        const now = performance.now();
        const dx = e.clientX - s.drag.px;
        const dy = e.clientY - s.drag.py;
        const dt = Math.max(0.008, (now - s.drag.t) / 1000);
        s.y += dx * DRAG;
        s.x = Math.max(-60, Math.min(60, s.x - dy * DRAG));
        s.vy = s.vy * 0.5 + ((dx * DRAG) / dt) * 0.5;
        s.vx = s.vx * 0.5 + ((-dy * DRAG) / dt) * 0.5;
        s.drag = { px: e.clientX, py: e.clientY, t: now };
        return;
      }
      if (!window.matchMedia(FINE).matches || reduce) return;
      const r = host.getBoundingClientRect();
      s.hover = true;
      s.tLeanY = ((e.clientX - r.left) / r.width - 0.5) * 40;
      s.tLeanX = -((e.clientY - r.top) / r.height - 0.5) * 30;
    };
    const up = (e) => {
      if (!s.drag) return;
      if (performance.now() - s.drag.t > 90) { s.vx = 0; s.vy = 0; }
      s.vy = Math.max(-1800, Math.min(1800, s.vy));
      s.vx = Math.max(-900, Math.min(900, s.vx));
      s.drag = null;
      host.classList.remove('is-dragging');
      if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId);
    };
    const leave = () => { s.hover = false; s.tLeanX = 0; s.tLeanY = 0; };

    host.addEventListener('pointerdown', down);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerup', up);
    host.addEventListener('pointercancel', up);
    host.addEventListener('pointerleave', leave);

    const io = new IntersectionObserver(([en]) => {
      s.visible = en.isIntersecting;
      if (s.visible) start();
    });
    io.observe(host);
    paint();
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      host.removeEventListener('pointerdown', down);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerup', up);
      host.removeEventListener('pointercancel', up);
      host.removeEventListener('pointerleave', leave);
    };
  }, [isTech]);

  return (
    <div className={`mk-object ${isTech ? 'is-tech-coin' : ''} ${className}`.trim()} ref={hostRef} aria-hidden="true">
      <div className="mk-coin" ref={coinRef}>
        {Array.from({ length: LAYERS }, (_, i) => (
          <span key={i} className="mk-coin-edge" style={{ transform: `translateZ(${(i - LAYERS / 2) * 1.2}px)` }} />
        ))}
        <div className="mk-coin-face is-front">
          <svg viewBox="0 0 200 200">
            <defs>
              <path id={`ring-${uid}`} d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
              <clipPath id={`coin-logo-${uid}`}><circle cx="100" cy="100" r="46" /></clipPath>
            </defs>
            <text className={isTech ? 'tech-coin-ring' : 'mk-coin-ring'}>
              <textPath href={`#ring-${uid}`} textLength="446" lengthAdjust="spacing">
                {isTech
                  ? 'BUILD TO LAST ✦ SHIP & SCALE ✦ AUTOMATE ✦'
                  : 'MAKE IT LOUD ✦ MAKE IT LOUD ✦ MAKE IT LOUD ✦'}
              </textPath>
            </text>
            <circle cx="100" cy="100" r="46" fill="#fde4c6" />
            <use href="#se-glyph" x="54" y="54" width="92" height="92" style={{ color: '#0c0c0c' }} />
            <circle cx="100" cy="100" r="46" fill="none" stroke={isTech ? '#ff6a2b' : 'rgba(0, 0, 0, 0.85)'} strokeWidth="2.5" />
          </svg>
        </div>
        <div className="mk-coin-face is-back">
          {isTech ? (
            <svg viewBox="0 0 200 200">
              <circle cx="100" cy="100" r="72" fill="none" stroke="rgba(15, 43, 39, 0.35)" strokeWidth="2" strokeDasharray="5 6" />
              <path className="tech-coin-code" d="M74 74 L46 100 L74 126 M126 74 L154 100 L126 126 M110 66 L90 134" />
            </svg>
          ) : (
            <svg viewBox="0 0 200 200">
              <path className="mk-coin-star" d="M100 34 L114 86 L166 100 L114 114 L100 166 L86 114 L34 100 L86 86 Z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}

export function TechObject({ className = '' }) {
  return <MarketingObject className={className} variant="tech" />;
}
