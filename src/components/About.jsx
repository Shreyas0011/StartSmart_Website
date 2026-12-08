import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { RiseWords } from './MarketingBits';

const STATEMENT =
  'We are a results-driven marketing and technology studio that helps purposeful brands grow sustainably, combining human-centred strategy with automation-first technology to build long-term value instead of short-term spikes.';

const pillars = [
  {
    title: 'Our mission',
    why: 'Why we exist',
    text: 'To make strategic marketing and practical technology accessible to every business, so small and local brands can compete and resonate globally while growing with integrity.',
  },
  {
    title: 'Our vision',
    why: 'Where we are headed',
    text: 'A world where every authentic business, whatever its size, has the tools, strategy and support to grow sustainably, create social impact and build lasting customer relationships.',
  },
  {
    title: 'Our philosophy',
    why: 'How we work',
    text: 'Growth should be organic, ethical and purpose-led. Instead of chasing vanity metrics, we focus on resonance: aligning marketing with what our clients and their customers truly value.',
  },
];

const steps = [
  ['Client-first discovery', 'We start with your intent, values and long-term goals before touching tactics.'],
  ['Narrative-led strategy', 'Brand stories and content that reflect an authentic purpose and reach the right audiences.'],
  ['Automation with empathy', 'Automation that simplifies operations and scales outreach without losing the human touch.'],
  ['Measurement for growth', 'Every initiative tied to clear KPIs: retention, engagement, conversions and social impact.'],
  ['Iterative collaboration', 'We co-create with you, learn fast and keep you involved at every stage.'],
];

/* Trionn-style statement: each word lights up as the paragraph scrolls past */
function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span className="word" style={{ opacity }}>{children}</motion.span>;
}

function ScrollFillText({ text }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  if (reduce) return <p ref={ref} className="statement">{text}</p>;
  return (
    <p ref={ref} className="statement" aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {i < words.length - 1 ? `${w} ` : w}
        </Word>
      ))}
    </p>
  );
}

export default function About() {
  return (
    <section id="about-us" className="about" data-theme="dark">
      <div className="wrap">
        <span className="label">About us</span>
        <ScrollFillText text={STATEMENT} />

        <div className="pillars">
          {pillars.map((p) => (
            <article key={p.title} className="pillar">
              <h3>{p.title}</h3>
              <p className="why">{p.why}</p>
              <p>{p.text}</p>
            </article>
          ))}
        </div>

        <div className="method">
          <div className="method-head">
            <RiseWords words={['How', 'we', { text: 'work', serif: true }]} />
            <p>Five steps our team follows with every client, from the first conversation to measurable growth.</p>
          </div>
          <ol className="method-list">
            {steps.map(([title, text], i) => (
              <li key={title} className="method-step" style={{ '--i': i }}>
                <span className="num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
