import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { projects } from '../data/work';
import { CONTACT_HREF } from '../data/services';
import { marketingServices, techServices } from '../data/workAreas';
import { ArrowRight, CaseCard } from './Work';
import { CodeWindow, FlowDiagram } from './TechVisuals';
import { MARKETING_TICKER, RiseWords, Ticker } from './MarketingBits';
import MarketingObject, { TechObject } from './MarketingObject';
import { StackGhosts } from './StackFx';
import { Glitch, glitchWords } from './Glitch';

const EASE = [0.23, 1, 0.32, 1];
const VISUAL = { 'offer-web-dev': CodeWindow, 'offer-automation': FlowDiagram };
const TECH_TICKER = [
  'React', 'Next.js', 'TypeScript', 'Node.js', 'Express', 'MongoDB',
  'Firebase', 'GSAP', 'Automation', 'Role-Based Portals', 'Payment Gateways', 'Live Analytics',
];

function useRise() {
  const reduce = useReducedMotion();
  return (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });
}

/* One service as a card: title, promise and what is included */
function AreaCard({ s, i, rise, dark }) {
  const Visual = dark ? VISUAL[s.id] : null;
  return (
    <motion.li className="area-card" {...rise(0.2 + i * 0.06)}>
      <span className="work-num">{String(i + 1).padStart(2, '0')}</span>
      <h3>{dark ? glitchWords(s.title, ['Development', 'Automation']) : s.title}</h3>
      <p className="area-short">{s.short}</p>
      {Visual && <Visual />}
      <ul>
        {s.details.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
      </ul>
    </motion.li>
  );
}

function PageCta({ title, accent }) {
  return (
    <div className="case-cta">
      <h2>{title}</h2>
      <div>
        <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className={`btn ${accent ? 'case-btn' : 'btn-solid'}`}>Book a free consultation</a>
        <a href="#our-work" data-return className="btn btn-ghost">Back to our work</a>
      </div>
    </div>
  );
}

/* #/marketing: a loud, colourful world of its own (blue, pink and lime) */
const TONES = ['blue', 'pink', 'lime', 'ink'];

export function MarketingPage() {
  const rise = useRise();
  return (
    <>
      <section className="mk-hero" data-theme="light" aria-labelledby="mk-title">
        <div className="wrap mk-hero-inner">
          <a href="#our-work" data-return className="case-back"><ArrowRight /> All work</a>
          <motion.span className="mk-pill" {...rise(0)}>Our work · Marketing</motion.span>
          <RiseWords
            as="h1"
            id="mk-title"
            className="mk-display"
            delay={0.05}
            words={['Marketing', 'that', 'makes', 'brands', { text: 'loud', pill: 'pink' }, 'and', 'keeps', 'them', { text: 'growing.', pill: 'lime' }]}
          />
          <motion.p className="mk-hero-lead" {...rise(0.4)}>
            From the first post to the closed deal: we plan, create and measure the marketing and sales
            systems that bring in customers and keep them.
          </motion.p>
          <MarketingObject className="is-hero" />
        </div>
        <div className="mk-bands">
          <Ticker items={MARKETING_TICKER} tone="pink" tilt={-3} />
          <Ticker items={MARKETING_TICKER} tone="lime" tilt={2.5} reverse />
        </div>
      </section>

      <section className="area-page mk-services" data-theme="light" aria-label="Marketing services">
        <div className="wrap">
          <h2 className="area-sub">What we do</h2>
          <ul className="mk-grid">
            {marketingServices.map((s, i) => (
              <motion.li key={s.id} className={`mk-card is-${TONES[i]}`} {...rise(0.05 + i * 0.06)}>
                <span className="mk-card-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p className="mk-card-short">{s.short}</p>
                <ul>
                  {s.details.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
                </ul>
              </motion.li>
            ))}
          </ul>
          <div className="mk-note">
            <span className="mk-pill is-ink">Case studies</span>
            <p>Detailed marketing case studies are on their way. In the meantime, we are happy to walk you through recent work on a call.</p>
          </div>
          <PageCta title="Want to grow your brand?" />
        </div>
      </section>
    </>
  );
}

/* #/tech: deep evergreen engineering stage + filterable project index + live capabilities */
export function TechPage() {
  const rise = useRise();
  const reduce = useReducedMotion();
  const [sector, setSector] = useState('All');

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.sector)))],
    [],
  );
  const visibleProjects = useMemo(
    () => (sector === 'All' ? projects : projects.filter((p) => p.sector === sector)),
    [sector],
  );
  const sectorCount = (name) => (name === 'All' ? projects.length : projects.filter((p) => p.sector === name).length);

  const reveal = {
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 28 },
    whileInView: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-8% 0px' },
    transition: { duration: 0.65, ease: EASE },
  };

  return (
    <>
      <section className="tech-hero" data-theme="dark" aria-labelledby="tech-title">
        <div className="tech-hero-grid-bg" aria-hidden="true" />
        <StackGhosts />

        <div className="wrap tech-hero-inner">
          <a href="#our-work" data-return className="case-back is-dark-surface"><ArrowRight /> All work</a>

          <div className="tech-hero-split">
            <div className="tech-hero-copy">
              <motion.span className="tech-pill" {...rise(0)}>02 · Tech</motion.span>
              <motion.h1 id="tech-title" className="tech-hero-title" {...rise(0.06)}>
                <Glitch>Technology</Glitch>{' '}
                <span className="tech-serif-accent">built to last.</span>
              </motion.h1>
              <motion.p className="tech-hero-lead" {...rise(0.14)}>
                Websites, multi-role platforms and automations designed around your users and
                engineered to stay fast, secure and effortless to run.
              </motion.p>

              <motion.dl className="tech-hero-metrics" {...rise(0.22)}>
                <div>
                  <dt>Shipped work</dt>
                  <dd>{String(projects.length).padStart(2, '0')} platforms</dd>
                </div>
                <div>
                  <dt>Industries</dt>
                  <dd>{String(sectors.length - 1).padStart(2, '0')} sectors</dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>Design, API &amp; cloud</dd>
                </div>
              </motion.dl>
            </div>

            <motion.div className="tech-hero-stage" {...rise(0.16)}>
              <div className="tech-coin-stage">
                <span className="tech-coin-ring-outer" aria-hidden="true" />
                <span className="tech-coin-ring-inner" aria-hidden="true" />
                <TechObject className="is-tech-hero" />
              </div>
              <span className="tech-coin-hint">Drag to spin</span>
            </motion.div>
          </div>
        </div>

        <div className="tech-ticker-band" aria-hidden="true">
          <div className="tech-ticker-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="tech-ticker-row">
                {TECH_TICKER.map((item) => (
                  <span key={`${copy}-${item}`} className="tech-ticker-item">
                    {item}<i />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="area-page tech-projects-section" data-theme="light" aria-labelledby="tech-projects-title">
        <div className="wrap">
          <div className="tech-projects-head">
            <div>
              <span className="label">Shipped work</span>
              <h2 id="tech-projects-title" className="tech-section-title">
                <Glitch>Projects</Glitch>
                <span className="tech-count">{String(visibleProjects.length).padStart(2, '0')}</span>
              </h2>
            </div>

            <div className="tech-filter-bar" role="tablist" aria-label="Filter projects by sector">
              {sectors.map((name) => (
                <button
                  key={name}
                  type="button"
                  role="tab"
                  aria-selected={sector === name}
                  className={`tech-filter-btn${sector === name ? ' is-active' : ''}`}
                  onClick={() => setSector(name)}
                >
                  <span>{name}</span>
                  <em>{sectorCount(name)}</em>
                </button>
              ))}
            </div>
          </div>

          <div className="tech-cases-list">
            {visibleProjects.map((p, i) => (
              <CaseCard key={p.id} p={p} index={i + 1} reveal={reveal} />
            ))}
          </div>
        </div>
      </section>

      <section className="area-page is-dark tech-capabilities-section" data-theme="dark" aria-labelledby="tech-cap-title">
        <div className="wrap">
          <div className="tech-cap-head">
            <span className="label">Capabilities</span>
            <h2 id="tech-cap-title" className="tech-section-title">What we build</h2>
            <p className="tech-cap-lead">
              From public brand flagships to multi-role internal systems and automated workflows,
              every layer is built cleanly in-house.
            </p>
          </div>
          <ul className="area-grid is-two">
            {techServices.map((s, i) => <AreaCard key={s.id} s={s} i={i} rise={rise} dark />)}
          </ul>
          <PageCta title="Have a product in mind?" accent />
        </div>
      </section>
    </>
  );
}
