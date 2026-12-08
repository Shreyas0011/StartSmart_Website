import { useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { prefersReducedMotion, useReducedMotion } from '../lib/motion';

const FINE = '(hover: hover) and (pointer: fine)';
const canTrack = () => window.matchMedia(FINE).matches && !prefersReducedMotion();

/* Watch whether an element is on screen. `seen` stays true after the first time. */
function useOnScreen(threshold = 0.25) {
  const ref = useRef(null);
  const [state, setState] = useState({ seen: false, visible: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => {
      setState((s) => ({ seen: s.seen || e.isIntersecting, visible: e.isIntersecting }));
    }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, state];
}

/* A soft peach light that follows the cursor inside a dark panel.
   Moves one element with transform, so nothing else restyles. */
export function useSpotlight() {
  const hostRef = useRef(null);
  const spotRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    const spot = spotRef.current;
    if (!host || !spot || !canTrack()) return undefined;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => { raf = 0; spot.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
    const move = (e) => {
      const r = host.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    host.addEventListener('pointermove', move);
    return () => { host.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
  return [hostRef, spotRef];
}

export const Spot = ({ spotRef }) => <span className="spot" ref={spotRef} aria-hidden="true" />;

/* Frameless liquid-glass stage shared by all six Work we do visuals (no macOS window chrome). */
function GlassStage({ cls, title, badge, children }) {
  const [ref, { visible }] = useOnScreen(0.2);
  return (
    <div className={`tech-visual ${cls}`} ref={ref} data-run={visible} aria-hidden="true">
      <div className="viz-head">
        <span className="viz-title">
          <span className="viz-pulse-dot" />
          {title}
        </span>
        {badge && <span className="viz-badge">{badge}</span>}
      </div>
      <div className="viz-canvas">{children}</div>
    </div>
  );
}

/* Website Development: frameless liquid-glass interactive code canvas.
   Click any file pill to switch live; pauses off screen. */
const FILES = [
  {
    name: 'site.jsx', tag: 'React',
    code: [
      [['t', '<Website'], ['a', ' brand'], ['p', '='], ['s', '"yours"'], ['t', '>']],
      [['i', '  '], ['t', '<Hero'], ['a', ' speed'], ['p', '='], ['s', '"instant"'], ['t', ' />']],
      [['i', '  '], ['t', '<LeadForm'], ['a', ' sync'], ['p', '='], ['s', '"crm"'], ['t', ' />']],
      [['t', '</Website>']],
    ],
  },
  {
    name: 'styles.css', tag: 'CSS3',
    code: [
      [['a', '.surface'], ['p', ' {']],
      [['i', '  '], ['t', 'backdrop-filter'], ['p', ': '], ['s', 'blur(20px)'], ['p', ';']],
      [['i', '  '], ['t', 'border-radius'], ['p', ': '], ['s', '24px'], ['p', ';']],
      [['p', '}']],
    ],
  },
  {
    name: 'api.js', tag: 'Node',
    code: [
      [['a', 'app'], ['p', '.'], ['t', 'post'], ['p', '('], ['s', "'/lead'"], ['p', ', '], ['a', 'async'], ['p', ' (req) => {']],
      [['i', '  '], ['a', 'await'], ['p', ' crm.'], ['t', 'create'], ['p', '(req.body);']],
      [['i', '  '], ['a', 'return'], ['p', ' { ok: '], ['s', 'true'], ['p', ' };']],
      [['p', '});']],
    ],
  },
];
const lenOf = (line) => line.reduce((n, [, t]) => n + t.length, 0);
FILES.forEach((f) => { f.total = f.code.reduce((n, l) => n + lenOf(l) + 1, 0); });
const TYPE_MS = 34;
const HOLD_MS = 2100;

export function CodeWindow() {
  const reduce = useReducedMotion();
  const [ref, { visible }] = useOnScreen(0.25);
  const [file, setFile] = useState(0);
  const [typed, setTyped] = useState(0);
  const f = FILES[file];
  const done = typed >= f.total;

  useEffect(() => {
    if (reduce || !visible) return undefined;
    const t = done
      ? setTimeout(() => { setFile((i) => (i + 1) % FILES.length); setTyped(0); }, HOLD_MS)
      : setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
    return () => clearTimeout(t);
  }, [typed, done, visible, reduce]);

  const open = (i) => { setFile(i); setTyped(0); };
  const shown = reduce ? f.total : typed;
  const pct = f.total ? Math.min(100, Math.round((shown / f.total) * 100)) : 100;

  let left = shown;
  let caretLine = -1;
  const lines = f.code.map((line, li) => {
    const len = lenOf(line);
    if (caretLine < 0 && left <= len) caretLine = li;
    let take = Math.max(0, Math.min(left, len));
    const parts = [];
    for (const [k, t] of line) {
      if (take <= 0) break;
      parts.push([k, t.slice(0, take)]);
      take -= t.length;
    }
    left -= len + 1;
    return parts;
  });
  if (caretLine < 0) caretLine = f.code.length - 1;

  return (
    <div className="tech-visual code-window" ref={ref} data-run={visible} role="group" aria-label="Example code">
      <div className="viz-head">
        <div className="tv-tabs">
          {FILES.map((x, i) => (
            <button key={x.name} type="button" className="tv-tab" aria-pressed={i === file} onClick={() => open(i)}>
              {x.name}
            </button>
          ))}
        </div>
        <span className="viz-badge" aria-hidden="true">{f.tag}</span>
      </div>
      <div className="viz-canvas code-body" aria-hidden="true">
        {lines.map((parts, i) => (
          <div className={`code-line ${i === caretLine ? 'is-active' : ''}`} key={`${file}-${i}`}>
            <span className="code-num">{i + 1}</span>
            <span className="code-text">
              {parts.map(([k, t], j) => <span key={j} className={`c-${k}`}>{t}</span>)}
              {i === caretLine && <span className={`code-caret ${done || reduce ? 'is-idle' : ''}`} />}
            </span>
          </div>
        ))}
      </div>
      <div className="code-meter" aria-hidden="true">
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
    </div>
  );
}

/* Automation: liquid-glass signal flow connecting Capture -> CRM -> Email -> Invoice */
const NODES = [
  { label: 'Capture', step: '01' },
  { label: 'CRM', step: '02' },
  { label: 'Email', step: '03' },
  { label: 'Invoice', step: '04' },
];
const NX = [50, 150, 250, 350];

export function FlowDiagram() {
  const uid = useId();
  return (
    <GlassStage cls="flow" title="Automated workflow" badge="0 manual steps">
      <div className="flow-body">
        <svg viewBox="0 0 400 104" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id={`flow-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fde4c6" stopOpacity="0.2" />
              <stop offset="55%" stopColor="#fde4c6" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ff6a2b" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path className="flow-wire" d="M 50 54 C 85 54, 115 44, 150 44 C 185 44, 215 62, 250 62 C 285 62, 315 52, 350 52" />
          <path
            className="flow-wire is-live"
            stroke={`url(#flow-grad-${uid})`}
            pathLength="1"
            d="M 50 54 C 85 54, 115 44, 150 44 C 185 44, 215 62, 250 62 C 285 62, 315 52, 350 52"
          />
          {NODES.map((n, i) => {
            const cy = [54, 44, 62, 52][i];
            return (
              <g key={n.label} className="flow-node" style={{ '--i': i }}>
                <circle className="flow-halo" cx={NX[i]} cy={cy} r="24" />
                <rect x={NX[i] - 39} y={cy - 20} width="78" height="40" rx="12" />
                <text className="flow-step" x={NX[i]} y={cy - 5} textAnchor="middle">{n.step}</text>
                <text className="flow-label" x={NX[i]} y={cy + 10} textAnchor="middle">{n.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </GlassStage>
  );
}

/* A slow 3D orbit of the stack's logos around a wireframe core.
   Leans toward the cursor on a spring (fine pointers only). */
export function StackOrbit({ items }) {
  const reduce = useReducedMotion();
  const [ref, { visible }] = useOnScreen(0.1);
  const icons = items.filter((t) => t.icon).slice(0, 8);
  const n = icons.length;
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 100, damping: 18 });
  const sry = useSpring(ry, { stiffness: 100, damping: 18 });

  const onMove = (e) => {
    if (!canTrack()) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 28);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 22);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };

  return (
    <div className="orbit" ref={ref} data-run={visible && !reduce} onPointerMove={onMove} onPointerLeave={onLeave} aria-hidden="true">
      <motion.div className="orbit-stage" style={{ rotateX: srx, rotateY: sry }}>
        <div className="orbit-tilt">
          <div className="orbit-path" />
          <div className="orbit-core">
            {['f', 'b', 'l', 'r', 't', 'd'].map((f) => <span key={f} className={`core-${f}`} />)}
          </div>
          <div className="orbit-ring">
            {icons.map((t, i) => {
              const a = (i * 360) / n;
              return (
                <div key={t.name} className="orbit-item" style={{ transform: `rotateY(${a}deg) translateZ(var(--r)) rotateY(${-a}deg)` }}>
                  <div className="orbit-face" style={{ '--brand': `#${t.icon.hex}` }}>
                    <svg viewBox="0 0 24 24" fill={`#${t.icon.hex}`}><path d={t.icon.path} /></svg>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* Social Media Management: reworked liquid-glass weekly rhythm wave + glowing area growth curve */
const DAYS = [
  { day: 'Mon', type: 'Reel', kind: 'reel' },
  { day: 'Tue', type: 'Post', kind: 'post' },
  { day: 'Wed', type: 'Story', kind: 'story' },
  { day: 'Thu', type: 'Reel', kind: 'reel' },
  { day: 'Fri', type: 'Post', kind: 'post' },
  { day: 'Sat', type: 'Live', kind: 'live' },
  { day: 'Sun', type: 'Story', kind: 'story' },
];
const CURVE_POINTS = [
  [12, 42], [60, 36], [108, 33], [156, 25], [204, 21], [252, 12], [292, 6],
];

export function SocialCalendar() {
  const uid = useId();
  return (
    <GlassStage cls="viz-social" title="Weekly content rhythm" badge="+3.4x reach">
      <div className="social-grid">
        {DAYS.map((item, i) => (
          <div key={item.day} className={`social-slot is-${item.kind}`} style={{ '--i': i }}>
            <span className="social-day-label">{item.day}</span>
            <div className="social-card">
              <span className="social-dot" />
              <span className="social-type">{item.type}</span>
              <span className="social-spark" aria-hidden="true">✦</span>
            </div>
          </div>
        ))}
      </div>

      <div className="social-chart">
        <svg className="social-svg" viewBox="0 0 304 50" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`social-area-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ff6a2b" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#fde4c6" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#ff6a2b" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`social-stroke-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fde4c6" />
              <stop offset="55%" stopColor="#ff8a4c" />
              <stop offset="100%" stopColor="#ff6a2b" />
            </linearGradient>
          </defs>
          <path
            className="social-area"
            fill={`url(#social-area-${uid})`}
            d="M 12 42 C 36 40, 42 37, 60 36 C 78 35, 90 35, 108 33 C 126 31, 138 27, 156 25 C 174 23, 186 23, 204 21 C 222 19, 234 15, 252 12 C 270 9, 280 7, 292 6 L 292 50 L 12 50 Z"
          />
          <path
            className="social-curve"
            stroke={`url(#social-stroke-${uid})`}
            pathLength="1"
            d="M 12 42 C 36 40, 42 37, 60 36 C 78 35, 90 35, 108 33 C 126 31, 138 27, 156 25 C 174 23, 186 23, 204 21 C 222 19, 234 15, 252 12 C 270 9, 280 7, 292 6"
          />
          {CURVE_POINTS.map(([cx, cy], i) => (
            <circle key={i} className="social-node" cx={cx} cy={cy} r="2.8" style={{ '--i': i }} />
          ))}
        </svg>
      </div>
    </GlassStage>
  );
}

/* Coaching & Mentoring: fluid liquid-glass skill progression across weekly sessions */
const SKILLS = [
  ['Messaging', 0.84, '84%'],
  ['Prioritisation', 0.72, '72%'],
  ['GTM clarity', 0.92, '92%'],
];
export function SkillTracker() {
  return (
    <GlassStage cls="viz-coach" title="Capability growth" badge="6 sessions">
      <div className="coach-body">
        <div className="coach-sessions">
          {[1, 2, 3, 4, 5, 6].map((n) => <span key={n} style={{ '--i': n - 1 }}>S{n}</span>)}
        </div>
        {SKILLS.map(([name, level, pct], i) => (
          <div key={name} className="coach-skill">
            <span className="coach-name">{name}</span>
            <div className="coach-bar"><i style={{ '--to': level, '--i': i }} /></div>
            <span className="coach-pct">{pct}</span>
          </div>
        ))}
      </div>
    </GlassStage>
  );
}

/* Marketing Strategy & GTM: cascading luminous glass funnel stages */
const STAGES = [
  ['Research', 1, '01'],
  ['Positioning', 0.84, '02'],
  ['Channels', 0.68, '03'],
  ['Revenue', 0.52, '04'],
];
export function GtmFunnel() {
  return (
    <GlassStage cls="viz-gtm" title="Launch funnel" badge="GTM engine">
      <div className="gtm-funnel">
        {STAGES.map(([name, w, num], i) => (
          <div key={name} className="gtm-stage" style={{ '--w': w, '--i': i }}>
            <span className="gtm-num">{num}</span>
            <span className="gtm-label">{name}</span>
            <span className="gtm-beam" aria-hidden="true" />
          </div>
        ))}
      </div>
    </GlassStage>
  );
}

/* Sales Strategy & Enablement: floating glass deal card gliding stage-to-stage to Won */
const COLS = ['Lead', 'Qualified', 'Proposal', 'Won'];
export function SalesPipeline() {
  return (
    <GlassStage cls="viz-sales" title="Deal pipeline" badge="CRM live">
      <div className="sales-board">
        {COLS.map((c, i) => (
          <div key={c} className="sales-col" style={{ '--i': i }}>
            <span>{c}</span>
          </div>
        ))}
        <div className="sales-deal">
          <div className="sales-deal-card">
            <span className="sales-deal-dot" />
            <div>
              <b>Acme Co.</b>
              <span>Active deal</span>
            </div>
          </div>
        </div>
      </div>
    </GlassStage>
  );
}
