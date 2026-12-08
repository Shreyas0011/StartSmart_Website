import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotion } from '../lib/motion';
import { services, CONTACT_EMAIL, CONTACT_HREF, showService } from '../data/services';
import { RiseWords } from './MarketingBits';
import BrandMark from './BrandMark';

const BARS = 8;

const ArrowUpRight = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="7" y1="17" x2="17" y2="7" /><polyline points="8 7 17 7 17 16" />
  </svg>
);

const ArrowUp = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="12" y1="19" x2="12" y2="5" /><polyline points="6 11 12 5 18 11" />
  </svg>
);

const CopyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2.5" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* One horizontal blind; scrolls away to reveal the footer (Trionn-style) */
function Blind({ progress, i }) {
  const start = (i / BARS) * 0.45;
  const scaleY = useTransform(progress, [start, start + 0.55], [1, 0]);
  return <motion.span style={{ scaleY }} />;
}

/* Centered monumental wordmark: dull across the whole logo, illuminated strictly
   where the cursor rests via a pointer-tracked radial CSS mask. */
function SpotlightWordmark({ reduce }) {
  const boxRef = useRef(null);
  const rafRef = useRef(0);
  const activeRef = useRef(false);
  const posRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const [lit, setLit] = useState(false);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const applyPos = (x, y) => {
    const el = boxRef.current;
    if (!el) return;
    el.style.setProperty('--mx', `${x.toFixed(1)}px`);
    el.style.setProperty('--my', `${y.toFixed(1)}px`);
  };

  const step = () => {
    const p = posRef.current;
    p.x += (p.tx - p.x) * 0.24;
    p.y += (p.ty - p.y) * 0.24;
    applyPos(p.x, p.y);
    if (activeRef.current || Math.hypot(p.tx - p.x, p.ty - p.y) > 0.35) {
      rafRef.current = requestAnimationFrame(step);
    } else {
      rafRef.current = 0;
    }
  };

  const onEnter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    posRef.current = { x, y, tx: x, ty: y };
    applyPos(x, y);
    activeRef.current = true;
    setLit(true);
  };

  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (reduce) {
      posRef.current = { x, y, tx: x, ty: y };
      applyPos(x, y);
    } else {
      posRef.current.tx = x;
      posRef.current.ty = y;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(step);
    }
    if (!activeRef.current) {
      activeRef.current = true;
      setLit(true);
    }
  };

  const onLeave = () => {
    activeRef.current = false;
    setLit(false);
  };

  return (
    <div className="footer-wordmark-stage" aria-hidden="true">
      <div
        ref={boxRef}
        className="wordmark-spot"
        data-lit={lit}
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <span className="wordmark-layer wordmark-base">Start Smart</span>
        <span className="wordmark-layer wordmark-glow" aria-hidden="true">Start Smart</span>
        <span className="wordmark-layer wordmark-lit" aria-hidden="true">Start Smart</span>
      </div>
    </div>
  );
}

export default function Footer() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });

  useEffect(() => () => {
    if (copyTimer.current) clearTimeout(copyTimer.current);
  }, []);

  const goService = (e, id) => {
    if (document.getElementById(id)) { e.preventDefault(); showService(id); }
  };

  const copyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      window.open(CONTACT_HREF, '_blank', 'noopener,noreferrer');
    }
  };

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <footer ref={ref} className="footer" data-theme="dark" aria-labelledby="footer-title">
      {!reduce && (
        <div className="blinds" aria-hidden="true">
          {Array.from({ length: BARS }, (_, i) => <Blind key={i} i={i} progress={scrollYProgress} />)}
        </div>
      )}

      <div className="wrap footer-wrap">
        <div className="footer-cta">
          <div className="footer-headline">
            <span className="footer-kicker">
              <span className="footer-kicker-dot" aria-hidden="true" />
              Let’s build work that lasts
            </span>
            <RiseWords id="footer-title" once={false} words={['Ready', 'to', 'build', { text: 'something', serif: true }, { text: 'legendary?', serif: true }]} />
            <p className="note">
              Strategy, storytelling, and automation-first engineering, crafted with purposeful founders
              who want growth that compounds.
            </p>
          </div>

          <div className="footer-contact-panel">
            <ul className="contact-rows">
              <li className="contact-row">
                <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="contact-row-link">
                  <span className="contact-row-copy">
                    <span className="contact-row-label">Direct email</span>
                    <span className="contact-row-value">{CONTACT_EMAIL}</span>
                  </span>
                </a>
                <div className="contact-row-actions">
                  <button
                    type="button"
                    className={`contact-copy-btn ${copied ? 'is-copied' : ''}`}
                    onClick={copyEmail}
                    aria-label={copied ? 'Email copied to clipboard' : 'Copy email address'}
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={CONTACT_HREF}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-row-icon"
                    aria-label={`Email ${CONTACT_EMAIL}`}
                  >
                    <ArrowUpRight />
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-meta">
          <div className="footer-studio-col">
            <a href="#hero" className="footer-brand" aria-label="Start Smart by SE, home">
              <BrandMark className="is-light" size={32} />
              <span>
                <strong>Start Smart</strong>
                <small>by SE · Marketing &amp; Tech Studio</small>
              </span>
            </a>
          </div>

          <div>
            <h3>Studio</h3>
            <ul>
              <li><a href="#about-us">About us</a></li>
              <li><a href="#what-we-offer">Work we do</a></li>
              <li><a href="#our-work">Our work</a></li>
              <li><a href="#/team">Our team</a></li>
            </ul>
          </div>

          <div className="footer-services-col">
            <h3>Services</h3>
            <ul className="footer-services-list">
              {services.map((s) => (
                <li key={s.id}><a href={`#${s.id}`} onClick={(e) => goService(e, s.id)}>{s.title}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <SpotlightWordmark reduce={reduce} />

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Start Smart by SE. All rights reserved.</p>
          <div className="footer-bottom-right">
            <nav aria-label="Legal">
              <a href="#/privacy">Privacy policy</a>
              <a href="#/terms">Terms of service</a>
            </nav>
            <button type="button" onClick={scrollTop} className="footer-top-link" aria-label="Back to top">
              Top <ArrowUp />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
