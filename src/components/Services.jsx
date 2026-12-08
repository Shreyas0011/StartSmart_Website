import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { services } from '../data/services';
import { CodeWindow, FlowDiagram, GtmFunnel, SalesPipeline, SkillTracker, SocialCalendar } from './TechVisuals';
import { RiseWords } from './MarketingBits';

// Every service has a live window that shows what its heading promises
const VISUAL = {
  'offer-social-media': SocialCalendar,
  'offer-web-dev': CodeWindow,
  'offer-automation': FlowDiagram,
  'offer-coaching': SkillTracker,
  'offer-gtm': GtmFunnel,
  'offer-sales': SalesPipeline,
};

// Pinned horizontal scroll (Trionn-style) on desktop-sized screens; stacked on tablets, phones, and short viewports
const PIN_QUERY = '(min-width: 961px) and (min-height: 540px)';

export default function Services({ scrollTo }) {
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [pinned, setPinned] = useState(() => window.matchMedia(PIN_QUERY).matches);
  const [distance, setDistance] = useState(0);
  const horizontal = pinned && !reduce;

  useEffect(() => {
    const mq = window.matchMedia(PIN_QUERY);
    const onChange = () => setPinned(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // How far the track has to travel sideways
  useLayoutEffect(() => {
    if (!horizontal) { setDistance(0); return undefined; }
    const measure = () => {
      const track = trackRef.current;
      if (track) setDistance(Math.max(0, track.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trackRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [horizontal]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  // The menu asks for a service: scroll so its panel is in view, then highlight it
  useEffect(() => {
    const onShow = (e) => {
      const id = e.detail;
      const card = document.getElementById(id);
      const section = sectionRef.current;
      if (!card || !section) return;
      if (horizontal && distance > 0) {
        const intro = trackRef.current.firstElementChild;
        const want = card.offsetLeft - intro.offsetLeft;
        const p = Math.min(1, Math.max(0, want / distance));
        const top = section.getBoundingClientRect().top + window.scrollY;
        scrollTo(top + p * (section.offsetHeight - window.innerHeight), 0);
      } else {
        scrollTo(card, -90);
      }
    };
    window.addEventListener('service:show', onShow);
    return () => window.removeEventListener('service:show', onShow);
  }, [horizontal, distance, scrollTo]);

  return (
    <section
      id="what-we-offer"
      ref={sectionRef}
      className={`work ${horizontal ? '' : 'is-stacked'}`}
      data-theme="light"
      style={horizontal ? { height: `calc(100vh + ${distance}px)` } : undefined}
      aria-labelledby="work-title"
    >
      <div className="work-pin">
        <motion.div ref={trackRef} className="work-track" style={horizontal ? { x } : undefined}>
          <div className="work-intro">
            <div>
              <span className="label">Work we do</span>
              <RiseWords id="work-title" words={['Tailored', 'growth', { text: 'solutions', serif: true }]} />
              <p>
                End-to-end services across marketing, technology and growth operations,
                each shaped for brands that want sustainable growth and measurable results.
              </p>
            </div>
            <div aria-hidden="true">
              <div className="work-progress"><motion.span style={{ scaleX: scrollYProgress }} /></div>
              <p className="work-hint">Keep scrolling to see all six services</p>
            </div>
          </div>

          {services.map((s) => {
            const Visual = VISUAL[s.id];
            return (
            <article
              key={s.id}
              id={s.id}
              className={`service ${Visual ? 'is-tech' : ''}`}
              tabIndex={-1}
            >
              <h3>{s.title}</h3>
              {Visual && <Visual />}
              <ul>
                {s.details.map(([title, text]) => (
                  <li key={title}>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
              <p className="value">{s.value}</p>
            </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
