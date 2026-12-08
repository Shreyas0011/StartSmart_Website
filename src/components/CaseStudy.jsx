import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { getProject } from '../data/work';
import { CONTACT_HREF } from '../data/services';
import { ArrowRight, BrowserFrame, StackMark, brandOf } from './Work';
import { Spot, StackOrbit, useSpotlight } from './TechVisuals';
import { useTileFx } from './StackFx';
import { Glitch, glitchWords } from './Glitch';

const EASE = [0.23, 1, 0.32, 1];

/* Full case study page: #/work/<id> */
export default function CaseStudy({ id }) {
  const reduce = useReducedMotion();
  const [hostRef, spotRef] = useSpotlight();
  const tilesRef = useTileFx(id);
  const p = getProject(id);

  if (!p) {
    return (
      <section className="case-page" data-theme="light">
        <div className="wrap case-missing">
          <h1>Project not found</h1>
          <a href="#our-work" data-return className="btn btn-solid">Back to our work</a>
        </div>
      </section>
    );
  }

  const rise = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });

  return (
    <>
      <section className="case-page" data-theme="light" aria-labelledby="case-title">
        <div className="wrap">
          <a href="#our-work" data-return className="case-back"><ArrowRight /> All work</a>
          <motion.p className="case-tags" {...rise(0)}>{p.sector} · {p.type}</motion.p>
          <motion.h1 id="case-title" {...rise(0.05)}>{glitchWords(p.title, ['Alumni Portal', 'Hostel Portal', 'Facility Portal', 'Transportation Portal', 'Accelerator Website', 'Shardas Stuti'])}</motion.h1>
          <motion.p className="case-lead" {...rise(0.12)}>{p.summary}</motion.p>

          <motion.dl className="case-meta" {...rise(0.18)}>
            <div><dt>Sector</dt><dd>{p.sector}</dd></div>
            <div><dt>What we did</dt><dd>{p.services}</dd></div>
            <div><dt>Type</dt><dd>{p.type}</dd></div>
            <div><dt>Status</dt><dd>{p.status}</dd></div>
          </motion.dl>

          {p.gallery?.length > 0 && (
            <motion.div className="case-gallery" {...rise(0.24)}>
              {p.gallery.map((g) => (
                <div key={g.src}>
                  <BrowserFrame src={g.src} alt={g.alt} />
                  <p>{g.caption}</p>
                </div>
              ))}
            </motion.div>
          )}

          <div className="case-block">
            <h2>The <Glitch>problem</Glitch></h2>
            <ul className="case-list">{p.challenge.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>

          <div className="case-block">
            <h2>What we built</h2>
            <ul className="case-features">
              {p.features.map((f, i) => (
                <li key={f.title}>
                  <span className="case-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="case-page is-dark" data-theme="dark" aria-labelledby="stack-title">
        <div className="wrap">
          <div className="case-block">
            <div className="case-block-side">
              <h2 id="stack-title"><Glitch>Built</Glitch> using</h2>
              <StackOrbit items={p.stack} />
            </div>
            <div className="stack-panel has-spot" ref={hostRef}>
            <Spot spotRef={spotRef} />
            <ul className="case-stack-grid" ref={tilesRef}>
              {p.stack.map((t) => (
                <li key={t.name} className="stack-tile" style={{ '--brand': brandOf(t) }}>
                  <StackMark item={t} />
                  <div><strong>{t.name}</strong><span>{t.note}</span></div>
                </li>
              ))}
            </ul>
            </div>
          </div>

          <div className="case-block">
            <h2>Security and access</h2>
            <ul className="case-list">{p.security.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>

          <div className="case-block">
            <h2>The result</h2>
            <ul className="case-list">{p.outcome.map((o) => <li key={o}>{o}</li>)}</ul>
          </div>

          <div className="case-cta">
            <h2>Have a <Glitch>project</Glitch> like this?</h2>
            <div>
              <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn case-btn">Book a free consultation</a>
              <a href="#our-work" data-return className="btn btn-ghost">Back to our work</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
