import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { founder, team } from '../data/team';
import { CONTACT_HREF } from '../data/services';
import BrandMark from './BrandMark';
import { ArrowRight } from './Work';
import { RiseWords } from './MarketingBits';

const EASE = [0.23, 1, 0.32, 1];

/* "Our team" page: #/team
   1. Light paper section: clean editorial Founder spread (no card/pill clutter).
   2. Deep evergreen section: core studio team disciplines & consultation CTA. */
export default function TeamPage() {
  const reduce = useReducedMotion();
  const rise = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 20 },
    animate: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });
  const reveal = (delay = 0) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 24 },
    whileInView: reduce ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-8% 0px' },
    transition: { duration: 0.7, delay: reduce ? 0 : delay, ease: EASE },
  });

  return (
    <>
      <section className="team-page" data-theme="light" aria-labelledby="founder-name">
        <div className="wrap">
          <div className="founder-masthead">
            <motion.span className="label" {...rise(0)}>Our team · Founder</motion.span>
            <div className="founder-masthead-row">
              <RiseWords as="h1" id="founder-name" words={['Shriram', { text: 'HR', serif: true }]} />
              <motion.p className="founder-masthead-role" {...rise(0.12)}>
                {founder.role}
              </motion.p>
            </div>
          </div>

          <div className="founder-spread">
            <motion.figure className="founder-figure" {...rise(0.16)}>
              <div className="founder-frame">
                <img src={founder.photo} alt={founder.name} loading="eager" />
              </div>
              <figcaption className="founder-caption">
                <span>{founder.name}</span>
                <span>{founder.since}</span>
              </figcaption>
            </motion.figure>

            <motion.div className="founder-editorial" {...rise(0.22)}>
              <p className="founder-lead">{founder.lead}</p>
              <p className="founder-text">{founder.body}</p>

              <blockquote className="founder-pullquote">
                <p>“{founder.quote}”</p>
                <footer>
                  <cite>{founder.quoteBy}</cite>
                  <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="founder-mail-link">
                    Write to Shriram <ArrowRight />
                  </a>
                </footer>
              </blockquote>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="team-core" data-theme="dark" aria-labelledby="core-team-title">
        <div className="wrap">
          <div className="team-core-head">
            <div>
              <span className="label">The team</span>
              <RiseWords
                as="h2"
                id="core-team-title"
                words={['The', 'people', 'behind', { text: 'Start', serif: true }, { text: 'Smart.', serif: true }]}
              />
            </div>
            <p className="team-core-lead">
              Strategists, marketers, and engineers who work as one team on every project,
              from the first conversation to measurable growth.
            </p>
          </div>

          <ul className="team-grid">
            {team.map((m, i) => (
              <motion.li
                key={m.name || `${m.role}-${i}`}
                className={`member ${m.placeholder ? 'is-placeholder' : ''}`}
                {...reveal(0.06 * i)}
              >
                <div className="member-photo">
                  {m.photo ? (
                    <img src={m.photo} alt={m.name} loading="lazy" style={m.photoPosition ? { objectPosition: m.photoPosition } : undefined} />
                  ) : (
                    <BrandMark size={58} className="member-placeholder-mark" />
                  )}
                </div>
                <div className="member-info">
                  <span className="member-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{m.name || 'To be announced'}</h3>
                  <p className="member-role">{m.role}</p>
                  {m.focus && <p className="member-focus">{m.focus}</p>}
                </div>
              </motion.li>
            ))}
          </ul>

          <div className="team-cta">
            <h2>Want to work with us?</h2>
            <div>
              <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn case-btn">
                Start a conversation <ArrowRight />
              </a>
              <a href="#hero" data-return className="btn btn-ghost">Back to home</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
