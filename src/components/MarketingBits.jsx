import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';

const EASE = [0.23, 1, 0.32, 1];

/* A tilted ticker band. The words run on a loop; two copies make it seamless.
   Hovering (or pressing, on touch) eases it down to a reading pace, and leaving
   eases it back up. The CSS animation keeps running; only its playbackRate changes. */
const SLOW = 0.18;

export function Ticker({ items, tone = 'pink', reverse = false, tilt = -3 }) {
  const trackRef = useRef(null);
  const target = useRef(1);
  const raf = useRef(0);

  const last = useRef(0);

  // Exponential ease toward the target rate, about 0.35s to settle, frame-rate independent
  const ease = (now) => {
    const anim = trackRef.current?.getAnimations()[0];
    if (!anim) { raf.current = 0; return; }
    const dt = Math.min(0.1, (now - (last.current || now)) / 1000);
    last.current = now;
    const k = 1 - Math.exp(-dt * 9);
    const rate = anim.playbackRate + (target.current - anim.playbackRate) * k;
    const done = Math.abs(target.current - rate) < 0.01;
    anim.playbackRate = done ? target.current : rate;
    raf.current = done ? 0 : requestAnimationFrame(ease);
    if (done) last.current = 0;
  };
  const slowTo = (v) => {
    target.current = v;
    if (!raf.current) raf.current = requestAnimationFrame(ease);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const row = (
    <span className="ticker-row">
      {items.map((t) => (
        <span key={t} className="ticker-item">{t}<i aria-hidden="true">✦</i></span>
      ))}
    </span>
  );
  return (
    <div
      className={`ticker is-${tone} ${reverse ? 'is-reverse' : ''}`}
      style={{ '--tilt': `${tilt}deg` }}
      onPointerEnter={() => slowTo(SLOW)}
      onPointerLeave={() => slowTo(1)}
      onPointerCancel={() => slowTo(1)}
      aria-hidden="true"
    >
      <div className="ticker-track" ref={trackRef}>{row}{row}</div>
    </div>
  );
}

/* A headline whose words rise out of a mask one after another.
   The heading watches the viewport (the masked words can't: they start clipped).
   Pass words as strings; a word given as { text, pill } gets a coloured pill,
   and { text, serif: true } is set in the italic serif.
   once={false} replays the rise every time the heading comes back into view. */
export function RiseWords({ as = 'h2', words, className = '', delay = 0, id, once = true }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  const word = {
    hide: reduce ? { opacity: 0 } : { y: '110%' },
    show: (i) => ({
      ...(reduce ? { opacity: 1 } : { y: '0%' }),
      transition: { duration: 0.75, delay: reduce ? 0 : delay + i * 0.06, ease: EASE },
    }),
  };
  return (
    <Tag className={`rise-words ${className}`} id={id} initial="hide" whileInView="show" viewport={{ once, margin: '-8% 0px' }}>
      {words.map((w, i) => {
        const text = typeof w === 'string' ? w : w.text;
        const pill = typeof w === 'string' ? null : w.pill;
        const serif = typeof w !== 'string' && w.serif;
        return (
          <span key={`${text}-${i}`}>
            <span className="rise-mask">
              <motion.span className={`rise-word ${pill ? `is-pill is-${pill}` : ''} ${serif ? 'is-serif' : ''}`} variants={word} custom={i}>
                {text}
              </motion.span>
            </span>
            {i < words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </Tag>
  );
}

export const MARKETING_TICKER = ['Social media', 'Brand strategy', 'Go-to-market', 'Sales enablement', 'Content', 'Coaching'];
