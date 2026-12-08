import { useEffect, useRef, useState } from 'react';
import { CONTACT_HREF } from '../data/services';
import { prefersReducedMotion } from '../lib/motion';
import BrandMark from './BrandMark';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  const [glassHover, setGlassHover] = useState(false);

  const pillRef = useRef(null);
  const rafRef = useRef(0);
  const hoveringRef = useRef(false);
  const posRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Re-watch sections when the page changes (home, case study, team)
  const pageOf = () => (window.location.hash.startsWith('#/') ? window.location.hash : 'home');
  const [page, setPage] = useState(pageOf);
  useEffect(() => {
    const onHash = () => setPage(pageOf());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Highlight the section being read
  useEffect(() => {
    setActive('');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    const t = setTimeout(() => document.querySelectorAll('section[id]').forEach((s) => io.observe(s)), 50);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [page]);

  // Escape closes the mobile menu; page scroll is locked while it is open
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  const applyGlassPos = (x, y) => {
    const el = pillRef.current;
    if (!el) return;
    el.style.setProperty('--nx', `${x.toFixed(1)}px`);
    el.style.setProperty('--ny', `${y.toFixed(1)}px`);
  };

  const stepGlass = () => {
    const p = posRef.current;
    p.x += (p.tx - p.x) * 0.22;
    p.y += (p.ty - p.y) * 0.22;
    applyGlassPos(p.x, p.y);
    if (hoveringRef.current || Math.hypot(p.tx - p.x, p.ty - p.y) > 0.35) {
      rafRef.current = requestAnimationFrame(stepGlass);
    } else {
      rafRef.current = 0;
    }
  };

  const onGlassEnter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = pillRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    posRef.current = { x, y, tx: x, ty: y };
    applyGlassPos(x, y);
    hoveringRef.current = true;
    setGlassHover(true);
  };

  const onGlassMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = pillRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (prefersReducedMotion()) {
      posRef.current = { x, y, tx: x, ty: y };
      applyGlassPos(x, y);
    } else {
      posRef.current.tx = x;
      posRef.current.ty = y;
      if (!rafRef.current) rafRef.current = requestAnimationFrame(stepGlass);
    }
    if (!hoveringRef.current) {
      hoveringRef.current = true;
      setGlassHover(true);
    }
  };

  const onGlassLeave = () => {
    hoveringRef.current = false;
    setGlassHover(false);
  };

  const closeAll = () => setMenuOpen(false);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
      <nav
        ref={pillRef}
        className="nav-pill"
        aria-label="Primary"
        data-hover={glassHover}
        onPointerEnter={onGlassEnter}
        onPointerMove={onGlassMove}
        onPointerLeave={onGlassLeave}
      >
        <span className="nav-glass" aria-hidden="true" />
        <span className="nav-glass-rim" aria-hidden="true" />

        <a href="#hero" className="brand" onClick={closeAll} aria-label="Start Smart by SE, home">
          <BrandMark size={30} />
          <span className="brand-word">Start Smart</span>
        </a>

        <button
          type="button"
          className="menu-btn"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
        </button>

        <ul id="site-menu" className="nav-links" data-open={menuOpen}>
          <li>
            <a href="#about-us" className="nav-link" aria-current={active === 'about-us'} onClick={closeAll}>About us</a>
          </li>
          <li>
            <a href="#our-work" className="nav-link" aria-current={active === 'our-work' || page === '#/marketing' || page === '#/tech'} onClick={closeAll}>Our work</a>
          </li>
          <li>
            <a href="#/team" className="nav-link" aria-current={page === '#/team'} onClick={closeAll}>Our team</a>
          </li>
          <li className="mobile-cta">
            <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-solid">Contact us</a>
          </li>
        </ul>

        <a href={CONTACT_HREF} target="_blank" rel="noopener noreferrer" className="btn btn-solid btn-sm nav-cta">Contact us</a>
      </nav>
    </header>
  );
}
