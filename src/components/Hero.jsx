import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { CONTACT_HREF, showService } from '../data/services';
import HeroField from './HeroField';

const EASE = [0.23, 1, 0.32, 1];
const lines = ['We build digital landmarks', 'for purposeful brands'];

// Quick routes into the services rail (bottom row of the panel)
const shortcuts = [
  ['offer-social-media', 'social media'],
  ['offer-web-dev', 'web development'],
  ['offer-automation', 'automation'],
  ['offer-gtm', 'growth strategy'],
];

const ArrowUpRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" /><polyline points="8 7 17 7 17 16" />
  </svg>
);

export default function Hero({ ready = true }) {
  const reduce = useReducedMotion();
  const fade = (delay) => ({
    initial: { opacity: 0 },
    animate: ready ? { opacity: 1 } : { opacity: 0 },
    transition: { duration: 0.6, delay: reduce ? 0 : delay, ease: EASE },
  });

  return (
    <section id="hero" className="hero" data-theme="light">
      <div className="hero-panel">
        <HeroField />
        <div className="hero-top">
          <h1 className="hero-title">
            {lines.map((line, i) => (
              <span className={`line ${i ? 'is-serif' : ''}`} key={line}>
                <motion.span
                  initial={reduce ? { opacity: 0 } : { y: '105%' }}
                  animate={!ready ? undefined : reduce ? { opacity: 1 } : { y: '0%' }}
                  transition={{ duration: reduce ? 0.3 : 0.9, delay: reduce ? 0 : 0.1 + i * 0.08, ease: EASE }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero-sub" {...fade(0.4)}>
            Start Smart by SE is a marketing and technology studio. We pair narrative-driven
            strategy with scalable engineering, so small and local brands can grow with integrity.
          </motion.p>
          <motion.div {...fade(0.5)}>
            <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn hero-btn">Book a free consultation</a>
          </motion.div>
        </div>

        <motion.p className="hero-tagline" aria-hidden="true" {...fade(0.3)}>
          Strategy<i>.</i> Content<i>.</i> Automation<i>.</i>
        </motion.p>

        <motion.ul className="hero-links" {...fade(0.6)}>
          {shortcuts.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} onClick={(e) => { e.preventDefault(); showService(id); }}>
                <span className="hero-link-long">Explore {label}</span>
                <span className="hero-link-short">{label[0].toUpperCase() + label.slice(1)}</span>
                <ArrowUpRight />
              </a>
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
