import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { projects } from '../data/work';
import { Spot, useSpotlight } from './TechVisuals';
import { MARKETING_TICKER, RiseWords, Ticker } from './MarketingBits';
import MarketingObject, { TechObject } from './MarketingObject';
import { StackGhosts, useTileFx } from './StackFx';
import { Glitch } from './Glitch';
import { MARKETING_HREF, TECH_HREF, marketingServices, techServices } from '../data/workAreas';

const EASE = [0.23, 1, 0.32, 1];

export const ArrowRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" /><polyline points="13 6 19 12 13 18" />
  </svg>
);

/* Official logo (Simple Icons) in its brand colour, or letters when there is none */
export const brandOf = (item) => (item.icon ? `#${item.icon.hex}` : 'var(--peach)');

export function StackMark({ item }) {
  return (
    <span className="stack-mark" aria-hidden="true">
      {item.icon ? (
        <svg viewBox="0 0 24 24" fill={`#${item.icon.hex}`}><path d={item.icon.path} /></svg>
      ) : item.mark}
    </span>
  );
}

/* A screenshot inside a simple browser frame */
export function BrowserFrame({ src, alt }) {
  return (
    <figure className="browser-frame">
      <div className="browser-bar" aria-hidden="true"><span /><span /><span /></div>
      <img src={src} alt={alt} loading="lazy" />
    </figure>
  );
}

/* "Our work": two columns, marketing on the left and tech on the right.
   Each ends with a "View page" button that opens its own page. */
export default function Work() {
  const reduce = useReducedMotion();
  const reveal = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 32 },
    whileInView: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });
  const [hostRef, spotRef] = useSpotlight();
  const tilesRef = useTileFx();

  return (
    <section id="our-work" className="cases" data-theme="light" aria-labelledby="cases-title">
      <div className="wrap">
        <div className="cases-head">
          <span className="label">Our work</span>
          <RiseWords id="cases-title" words={['Loud', 'stories,', { text: 'quiet', serif: true }, { text: 'engines.', serif: true }]} />
        </div>

        <div className="work-split">
          <motion.article className="work-col is-marketing" aria-labelledby="work-mkt-title" {...reveal(0)}>
            <MarketingObject className="is-card" />
            <span className="work-kicker mk-pill">01 · Marketing</span>
            <RiseWords as="h3" id="work-mkt-title" className="mk-title" words={['Brands', 'we', 'make', { text: 'loud.', pill: 'pink' }]} />
            <Ticker items={MARKETING_TICKER} tone="lime" tilt={-2.5} />
            <ol className="work-areas">
              {marketingServices.map((s, i) => (
                <li key={s.id}>
                  <a href={MARKETING_HREF}>
                    <span className="work-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="work-area-text"><strong>{s.title}</strong><span>{s.short}</span></span>
                    <ArrowRight />
                  </a>
                </li>
              ))}
            </ol>
            <div className="work-foot">
              <span aria-hidden="true" />
              <a href={MARKETING_HREF} className="btn btn-sm mk-btn">View page <ArrowRight /></a>
            </div>
          </motion.article>

          <motion.article className="work-col is-tech has-spot" ref={hostRef} aria-labelledby="work-tech-title" {...reveal(0.07)}>
            <Spot spotRef={spotRef} />
            <TechObject className="is-card" />
            <span className="work-kicker tech-pill">02 · Tech</span>
            <h3 id="work-tech-title">Products we built</h3>
            <p className="work-lead">Websites, platforms and automations, engineered to last.</p>

            <div className="work-projects" ref={tilesRef}>
              {projects.filter((p) => p.featured).map((p) => (
                <a key={p.id} href={`#/work/${p.id}`} className="work-project">
                  <span className="work-project-tags">
                    {p.status === 'Live' && <span className="work-live-dot" aria-hidden="true" />}
                    {p.sector} · {p.type} · {p.status}
                  </span>
                  <strong>{p.shortTitle || p.title}</strong>
                  <span className="work-project-text">{p.cardSummary || p.summary}</span>
                  <div className="work-project-foot">
                    <ul className="work-stack" aria-label="Built using">
                      {p.stack.filter((t) => t.icon).slice(0, 6).map((t) => (
                        <li key={t.name} className="stack-tile" style={{ '--brand': brandOf(t) }} title={t.name}>
                          <StackMark item={t} />
                        </li>
                      ))}
                    </ul>
                    <span className="work-project-link">Case study <ArrowRight /></span>
                  </div>
                </a>
              ))}
            </div>

            <ul className="work-chips" aria-label="Tech services">
              {techServices.map((s) => <li key={s.id}>{s.title}</li>)}
            </ul>
            <div className="work-foot">
              <span aria-hidden="true" />
              <a href={TECH_HREF} className="btn btn-sm case-btn">View page <ArrowRight /></a>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}

/* A full project card (editorial overview + modules beside a 2x3 interactive stack grid), used on the Tech page */
export function CaseCard({ p, index, reveal }) {
  const [hostRef, spotRef] = useSpotlight();
  const tilesRef = useTileFx();
  const [rawName, ...rest] = p.title.split(':');
  const rawDeck = rest.join(':').trim();
  const deck = rawDeck ? rawDeck.charAt(0).toUpperCase() + rawDeck.slice(1) : '';
  const extraTools = Math.max(0, p.stack.length - 6);

  return (
    <motion.article className="case" {...reveal}>
      <div className="case-main">
        {index != null && (
          <span className="case-watermark" aria-hidden="true">
            {String(index).padStart(2, '0')}
          </span>
        )}

        <div className="case-top-bar">
          <div className="case-top-left">
            {index != null && <span className="case-index">{String(index).padStart(2, '0')}</span>}
            <p className="case-tags">{p.sector} · {p.type}</p>
          </div>
          <span className={`case-status-pill${p.status === 'Live' ? ' is-live' : ''}`}>
            {p.status === 'Live' && <span className="work-live-dot" aria-hidden="true" />}
            {p.status}
          </span>
        </div>

        <h3 className="case-card-title">
          <Glitch>{rawName.trim()}</Glitch>
        </h3>
        {deck && <p className="case-deck">{deck}</p>}
        <p className="case-summary">{p.summary}</p>

        {p.features?.length > 0 && (
          <ul className="case-modules" aria-label="Core capabilities">
            {p.features.slice(0, 4).map((f, i) => (
              <li key={f.title}>
                <span className="case-mod-num">{String(i + 1).padStart(2, '0')}</span>
                <strong>{f.title}</strong>
              </li>
            ))}
          </ul>
        )}

        <div className="case-main-foot">
          <a href={`#/work/${p.id}`} className="btn btn-sm case-read-btn">
            Explore case study <ArrowRight />
          </a>
          <span className="case-spec-meta">
            {String(p.features?.length || 0).padStart(2, '0')} modules · {String(p.stack.length).padStart(2, '0')} tools
          </span>
        </div>
      </div>

      <aside className="case-stack has-spot" ref={hostRef} aria-label={`Built using, ${p.title}`}>
        <Spot spotRef={spotRef} />
        <StackGhosts />
        <div className="case-stack-head">
          <h4><Glitch>Built</Glitch> using</h4>
          <span className="mono-chip">{String(p.stack.length).padStart(2, '0')} tools</span>
        </div>

        <ul className="case-stack-bento" ref={tilesRef}>
          {p.stack.slice(0, 6).map((t) => (
            <li key={t.name} className="stack-tile" style={{ '--brand': brandOf(t) }}>
              <StackMark item={t} />
              <div className="stack-tile-copy">
                <strong>{t.name}</strong>
                <span>{t.note}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="case-stack-foot">
          {p.outcome?.[0] && (
            <p className="case-outcome-note">{p.outcome[0]}</p>
          )}
          {extraTools > 0 && (
            <a href={`#/work/${p.id}`} className="case-stack-more">
              +{extraTools} more in case study <ArrowRight />
            </a>
          )}
        </div>
      </aside>
    </motion.article>
  );
}
