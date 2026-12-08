import { useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

const GLYPHS = '!<>-_\\/[]{}=+*^?#%&01ABCDEFXYZ$@';
const FINE = '(hover: hover) and (pointer: fine)';
const DURATION = 520; // ms until every letter has settled
const TICK = 45; // ms between glyph swaps

/* One word that scrambles through random glyphs on hover and settles back,
   letter by letter from the left. Only a few chosen words on the tech pages
   use it. Screen readers get the plain word; the scrambled copy is hidden. */
export function Glitch({ children }) {
  const text = String(children);
  const outRef = useRef(null);
  const busy = useRef(false);

  const run = () => {
    const out = outRef.current;
    if (!out || busy.current || prefersReducedMotion() || !window.matchMedia(FINE).matches) return;
    busy.current = true;
    out.parentElement.classList.add('is-on');
    const start = performance.now();
    let lastSwap = 0;
    const chars = [...text];
    const settleAt = chars.map((_, i) => 90 + (i / Math.max(1, chars.length - 1)) * (DURATION - 140));
    const frame = (now) => {
      const t = now - start;
      if (t - lastSwap >= TICK) {
        lastSwap = t;
        out.textContent = chars
          .map((c, i) => (c === ' ' || t >= settleAt[i] ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('');
      }
      if (t < DURATION) { requestAnimationFrame(frame); return; }
      out.textContent = text;
      out.parentElement.classList.remove('is-on');
      busy.current = false;
    };
    requestAnimationFrame(frame);
  };

  return (
    <span className="glitch" onPointerEnter={run}>
      <span className="glitch-sr">{text}</span>
      <span aria-hidden="true" ref={outRef}>{text}</span>
    </span>
  );
}

/* Wrap the chosen words inside a sentence, e.g. glitchWords(title, ['Alumni Portal']) */
export function glitchWords(text, words) {
  const parts = [];
  let rest = text;
  let key = 0;
  while (rest) {
    let hit = null;
    for (const w of words) {
      const at = rest.indexOf(w);
      if (at >= 0 && (!hit || at < hit.at)) hit = { at, w };
    }
    if (!hit) { parts.push(rest); break; }
    if (hit.at) parts.push(rest.slice(0, hit.at));
    parts.push(<Glitch key={key += 1}>{hit.w}</Glitch>);
    rest = rest.slice(hit.at + hit.w.length);
  }
  return parts;
}
