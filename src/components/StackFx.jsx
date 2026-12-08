import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/motion';

const FINE = '(hover: hover) and (pointer: fine)';
const NS = 'http://www.w3.org/2000/svg';
const SPARK_COLORS = ['var(--accent)', 'var(--peach)', '#fff', 'var(--accent)'];

/* A tiny jagged bolt: a few short steps outward, each nudged sideways */
function boltPoints(angle, from, length) {
  const steps = 4;
  const pts = [];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i <= steps; i += 1) {
    const r = from + (length * i) / steps;
    const side = i === 0 || i === steps ? 0 : (Math.random() - 0.5) * 6;
    pts.push(`${(cos * r - sin * side).toFixed(1)},${(sin * r + cos * side).toFixed(1)}`);
  }
  return pts.join(' ');
}

/* Hovering a tool tag gives it a short wiggle and a few small sparks crackling
   out of its logo, then everything settles. One burst per entry; fine pointers only. */
export function useTileFx(dep) {
  const listRef = useRef(null);
  useEffect(() => {
    const list = listRef.current;
    if (!list || prefersReducedMotion() || !window.matchMedia(FINE).matches) return undefined;

    const burst = (tile) => {
      if (tile.dataset.fx === 'on') return; // let the last burst finish first
      tile.dataset.fx = 'on';
      setTimeout(() => { delete tile.dataset.fx; }, 460);

      // The wiggle: a quick, damped side-to-side twist
      tile.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-1.6deg) translateX(-1px)' },
          { transform: 'rotate(1.3deg) translateX(1px)' },
          { transform: 'rotate(-0.8deg)' },
          { transform: 'rotate(0.35deg)' },
          { transform: 'rotate(0deg)' },
        ],
        { duration: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      );

      // The logo flashes as the charge leaves it
      const mark = tile.querySelector('.stack-mark');
      if (!mark) return;
      mark.animate(
        [{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }],
        { duration: 220, easing: 'ease-out' },
      );

      // Four small bolts around the logo, drawn outward and gone in a blink
      const tr = tile.getBoundingClientRect();
      const mr = mark.getBoundingClientRect();
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'spark-layer');
      svg.setAttribute('viewBox', '-40 -40 80 80');
      svg.style.left = `${mr.left - tr.left + mr.width / 2 - 40}px`;
      svg.style.top = `${mr.top - tr.top + mr.height / 2 - 40}px`;
      const from = mr.width / 2 + 1;
      const start = Math.random() * Math.PI * 2;
      for (let i = 0; i < 4; i += 1) {
        const a = start + (i * Math.PI) / 2 + (Math.random() - 0.5) * 0.9;
        const len = 9 + Math.random() * 8;
        const line = document.createElementNS(NS, 'polyline');
        line.setAttribute('points', boltPoints(a, from, len));
        line.setAttribute('pathLength', '1');
        line.style.stroke = SPARK_COLORS[i];
        svg.appendChild(line);
        line.animate(
          [
            { strokeDashoffset: 1, opacity: 1 },
            { strokeDashoffset: 0, opacity: 1, offset: 0.45 },
            { strokeDashoffset: -1, opacity: 0 },
          ],
          { duration: 300, delay: i * 35, easing: 'ease-out', fill: 'both' },
        );
      }
      tile.appendChild(svg);
      setTimeout(() => svg.remove(), 480);
    };

    // pointerover bubbles, so one listener covers every tag; only the entry counts
    const over = (e) => {
      const tile = e.target.closest('.stack-tile');
      if (!tile || !list.contains(tile)) return;
      if (e.relatedTarget && tile.contains(e.relatedTarget)) return;
      burst(tile);
    };
    list.addEventListener('pointerover', over);
    return () => list.removeEventListener('pointerover', over);
  }, [dep]);
  return listRef;
}

/* Little side projects in progress: faint editors drifting behind the stack,
   their code scrolling past as if someone were writing it */
const GHOSTS = [
  {
    file: 'weather.js', pos: 'is-a',
    code: ['const city = await geo();', 'const res = await fetch(api(city));', 'const { temp } = await res.json();', 'render(`${temp}°C`);', 'setInterval(refresh, 6e4);', 'export default Forecast;'],
  },
  {
    file: 'tasks.py', pos: 'is-b',
    code: ['class Task(Model):', '    title = Text()', '    done = Bool(default=False)', '', 'def complete(task):', '    task.done = True', '    task.save()'],
  },
  {
    file: 'invoice.sql', pos: 'is-c',
    code: ['SELECT client, SUM(total)', '  FROM invoices', ' WHERE paid = false', ' GROUP BY client', ' ORDER BY 2 DESC;'],
  },
  {
    file: 'chat.go', pos: 'is-d',
    code: ['func (h *Hub) Run() {', '  for msg := range h.in {', '    for c := range h.clients {', '      c.send <- msg', '    }', '  }', '}'],
  },
];

export function StackGhosts() {
  return (
    <div className="stack-ghosts" aria-hidden="true">
      {GHOSTS.map((g) => (
        <div key={g.file} className={`ghost-editor ${g.pos}`}>
          <div className="ghost-bar"><i /><i /><i /><span>{g.file}</span></div>
          <div className="ghost-body">
            {/* Two copies so the scroll loops without a seam */}
            <div className="ghost-scroll">
              {[0, 1].map((copy) => g.code.map((l, i) => <p key={`${copy}-${i}`}>{l || ' '}</p>))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
