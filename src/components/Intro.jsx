import { useEffect, useRef } from 'react';
import { motion, useAnimate } from 'framer-motion';
import BrandMark from './BrandMark';

const EASE = [0.23, 1, 0.32, 1];
const EASE_IN_OUT = [0.77, 0, 0.175, 1];
const NAME = 'Start Smart';
const TAG = 'Marketing and technology studio';
// ?introSlow=5 plays the intro five times slower, for reviewing each beat
const SLOW = Math.max(1, Number(new URLSearchParams(window.location.search).get('introSlow')) || 1);
const DOTS = 24; // halftone grid beside the tagline (3 rows x 8)

// A fixed shuffled order so the dot grid pops in scattered, not row by row
const DOT_ORDER = Array.from({ length: DOTS }, (_, i) => (i * 7 + 3) % DOTS);

/* The opening moment, in four beats:
   1. the SE tile arrives huge in the middle of the screen, then shrinks into place
      and an orange full stop is squeezed out of its "E";
   2. that same dot leaps out of the tile, lands under it and rolls right, revealing
      "Start Smart" behind it, then hops into place as the name's full stop;
   3. the tagline below shifts from hairline to bold, letter by letter, as a small
      dot grid pops in;
   4. the evergreen curtain folds into the hero panel.
   Click, a key, the wheel or a touch skips it. Only mounted on a fresh load of the home page. */
export default function Intro({ onDone }) {
  const [scope, animate] = useAnimate();
  const finished = useRef(false);
  const logoRef = useRef(null);
  const nameRef = useRef(null);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        // Measure with the real brand font, not the fallback (wait at most 700ms)
        await Promise.race([
          document.fonts.load('800 100px "Bricolage Grotesque"'),
          new Promise((r) => setTimeout(r, 700)),
        ]).catch(() => {});
        if (cancelled || !scope.current || !logoRef.current || !nameRef.current) return;

        // Start the tile centred on screen at a size that nearly fills it
        const lr = logoRef.current.getBoundingClientRect();
        if (!lr.width) { finish(); return; }
        const big = Math.min(window.innerWidth, window.innerHeight) * 0.62 / lr.width;
        const dx = window.innerWidth / 2 - (lr.left + lr.width / 2);
        const dy = window.innerHeight / 2 - (lr.top + lr.height / 2);
        const fs = parseFloat(getComputedStyle(nameRef.current).fontSize) || 48;
        // Land just after the last letter: measure the glyphs, not the box
        const range = document.createRange();
        range.selectNodeContents(nameRef.current);
        const textRight = range.getBoundingClientRect().right;
        const T = (n) => n * SLOW;
        const POP = [0.34, 1.56, 0.64, 1]; // small overshoot for the dots

        // One dot does the whole journey: it is squeezed out of the tile's "E" as
        // that word's full stop, then leaps out and becomes the full stop of the name.
        // Its spot on the tile is worked out from the tile itself (100-unit artboard),
        // so it lines up with the E at any screen size.
        const roller = scope.current.querySelector('.intro-dot');
        if (!roller) { finish(); return; }
        const rr = roller.getBoundingClientRect();
        const size = roller.offsetWidth || 12;
        const u = lr.width / 100; // one artboard unit, in px
        const dotD = 5.6 * u; // a full stop sized to the E
        const s0 = dotD / size;
        const cx = lr.left + 67.6 * u; // just right of the E
        const cy = lr.top + (87.6 - 2.8) * u; // sitting on the E's baseline
        const ox = cx - (rr.left + rr.width / 2);
        const oy = cy - (rr.top + rr.height / 2);
        const tuck = -5 * u; // where it starts: tucked inside the E's foot
        const apex = Math.min(oy, 0) - fs * 0.55;
        const at = (x, y, sx, sy = sx) => `translate(${x}px, ${y}px) scale(${sx}, ${sy})`;
        const hop = fs * 0.32;
        const travel = textRight + fs * 0.03 - (rr.left + rr.width / 2 - size / 2); // rr is the unscaled-to-zero dot, so its left is its centre

        // Whole transform strings keep every step on the compositor and on one clock
        await animate([
          // 1. The SE tile arrives huge, then shrinks into place; its dot pops
          ['.intro-logo', { opacity: [0, 1], transform: [`translate(${dx}px, ${dy}px) scale(${big * 0.9})`, `translate(${dx}px, ${dy}px) scale(${big})`] }, { duration: T(0.55), ease: EASE }],
          ['.intro-logo', { transform: [`translate(${dx}px, ${dy}px) scale(${big})`, 'translate(0px, 0px) scale(1)'] }, { duration: T(0.95), ease: EASE_IN_OUT, at: T(0.75) }],
          // Once the tile has settled, the dot is squeezed out of the E's foot
          // (a sequence holds each track's first keyframe from time 0, so it stays hidden until then)
          ['.intro-dot', { opacity: [0, 1], transform: [at(ox + tuck, oy, s0 * 0.35), at(ox, oy, s0 * 1.08, s0 * 0.92), at(ox, oy, s0)] }, { duration: T(0.4), times: [0, 0.7, 1], ease: [EASE, 'easeOut'], at: T(1.62) }],
          // 2. The same dot crouches, leaps out of the tile and lands at the start of the name
          ['.intro-dot', {
            transform: [
              at(ox, oy, s0),
              at(ox, oy + 2, s0 * 1.3, s0 * 0.7),
              at(ox * 0.45, apex, 1.05, 0.95),
              at(0, 0, 1.3, 0.7),
              at(0, 0, 1),
            ],
          }, { duration: T(0.75), times: [0, 0.14, 0.55, 0.88, 1], ease: ['easeOut', 'easeOut', 'easeIn', 'easeOut'], at: T(2.05) }],
          // 3. It rolls right, revealing "Start Smart" behind it
          ['.intro-dot', { transform: [at(0, 0, 1), at(travel, 0, 1)] }, { duration: T(0.85), ease: EASE_IN_OUT, at: T(2.82) }],
          ['.intro-name', { clipPath: ['inset(-10% 100% -20% 0%)', 'inset(-10% 0% -20% 0%)'] }, { duration: T(0.85), ease: EASE_IN_OUT, at: T(2.82) }],
          // ...and settles as the full stop with a little hop
          ['.intro-dot', {
            transform: [at(travel, 0, 1), at(travel, -hop, 0.9, 1.1), at(travel, 0, 1.25, 0.8), at(travel, 0, 1)],
          }, { duration: T(0.5), times: [0, 0.45, 0.8, 1], ease: ['easeOut', 'easeIn', 'easeOut'], at: T(3.67) }],
          // 4. Tagline shifts thin to bold; the dot grid pops in scattered
          ['.intro-tag-char', { opacity: [0, 1], fontWeight: [200, 800] }, { duration: T(0.5), ease: EASE, delay: (i) => T(i * 0.022), at: T(3.4) }],
          ['.intro-grid i', { transform: ['scale(0)', 'scale(1)'] }, { duration: T(0.3), ease: POP, delay: (i) => T(DOT_ORDER[i] * 0.018), at: T(3.45) }],
          ['.intro-mark', { opacity: [1, 0], transform: ['translateY(0px)', 'translateY(-16px)'] }, { duration: T(0.35), ease: EASE, at: T(4.75) }],
        ]);
        if (cancelled || !scope.current) return;

        // Fold the curtain into the hero panel's exact rectangle, or fade cleanly on subpages
        const panel = document.querySelector('.hero-panel');
        if (panel) {
          const r = panel.getBoundingClientRect();
          const radius = getComputedStyle(panel).borderTopLeftRadius;
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const to = `inset(${Math.max(0, r.top)}px ${Math.max(0, vw - r.right)}px ${Math.max(0, vh - r.bottom)}px ${Math.max(0, r.left)}px round ${radius})`;
          await animate(scope.current, { clipPath: ['inset(0px 0px 0px 0px round 0px)', to] }, { duration: 0.8 * SLOW, ease: EASE_IN_OUT });
        } else {
          await animate(scope.current, { opacity: [1, 0] }, { duration: 0.45 * SLOW, ease: EASE });
        }
        if (cancelled) return;
        finish();
      } catch {
        if (!cancelled) finish();
      }
    };
    run();
    return () => { cancelled = true; };
  }, []);

  // Intentional input skips the rest (after a brief grace window so hard-refresh
  // keys like Ctrl+Shift+R / F5 or stray wheel inertia never cancel it on load)
  useEffect(() => {
    const skip = () => finish();
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    let armed = false;
    const armTimer = setTimeout(() => {
      armed = true;
      window.addEventListener('wheel', skip, { passive: true });
      window.addEventListener('touchmove', skip, { passive: true });
      window.addEventListener('keydown', onKey);
    }, 450);
    return () => {
      clearTimeout(armTimer);
      if (armed) {
        window.removeEventListener('wheel', skip);
        window.removeEventListener('touchmove', skip);
        window.removeEventListener('keydown', onKey);
      }
    };
  }, []);

  return (
    <motion.div
      ref={scope}
      className="intro"
      onClick={finish}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: EASE } }}
      aria-hidden="true"
    >
      <div className="intro-mark">
        <span className="intro-logo" ref={logoRef}>
          <BrandMark className="is-light" size={96} />
        </span>
        <div className="intro-title">
          <p className="intro-name" ref={nameRef}>{NAME}</p>
          <span className="intro-dot" />
        </div>
        <div className="intro-tagrow">
          <p className="intro-tag">
            {TAG.split('').map((c, i) => <span className="intro-tag-char" key={i}>{c}</span>)}
          </p>
          <span className="intro-grid">{Array.from({ length: DOTS }, (_, i) => <i key={i} />)}</span>
        </div>
      </div>
    </motion.div>
  );
}
