import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import TeamPage from './components/Team';
import Services from './components/Services';
import Work from './components/Work';
import CaseStudy from './components/CaseStudy';
import { MarketingPage, TechPage } from './components/WorkPages';
import LegalPage from './components/LegalPage';
import Footer from './components/Footer';
import Intro from './components/Intro';
import RibbonTrail from './components/RibbonTrail';
import { getProject } from './data/work';
import { prefersReducedMotion } from './lib/motion';


// Ease-in-out for scroll jumps: slow start, steady middle, soft landing
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Where the visitor was on the home page when they left it, so coming back
// (Back button, or a "Back to..." link) lands them on the same spot
const HOME_Y = 'ss-home-y';
const savedHomeY = () => {
  try {
    const y = sessionStorage.getItem(HOME_Y);
    return y === null ? null : Number(y) || 0;
  } catch { return null; }
};
const saveHomeY = () => {
  try { sessionStorage.setItem(HOME_Y, String(Math.round(window.scrollY))); } catch { /* storage off */ }
};
// Came back to the site with the browser's Back or Forward button
const cameBack = () => performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward';
// The intro plays once per page load, never again if the app remounts
let introPlayed = false;

// Page transition timings (ms): the veil fades in, the page jumps under it, it fades out
const VEIL_IN = 240;
const FAR = 1.5; // jumps longer than 1.5 screens fade instead of scrolling past everything

export default function App() {
  // Old founder and team links now open the Our team page
  const normalise = (h) => (h === '#/founder' || h === '#our-team' ? '#/team' : h || '#/');
  const cleanHomeUrl = () => {
    const clean = `${window.location.pathname}${window.location.search}`;
    if (window.location.hash) history.replaceState(null, '', clean);
  };
  // On a fresh load / refresh, clear any leftover in-page section hash (e.g. #our-work, #about-us)
  // so reloading always lands cleanly at the top Hero section instead of jumping mid-page
  const [currentHash, setCurrentHash] = useState(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const raw = window.location.hash;
    if (raw && !raw.startsWith('#/') && raw !== '#our-team') {
      cleanHomeUrl();
      window.scrollTo(0, 0);
      return '#/';
    }
    return normalise(raw);
  });
  const lenisRef = useRef(null);
  // A veil covers the page while it jumps to another page or a far section
  const [veil, setVeil] = useState(false);
  const veilRef = useRef(false);
  // '#/work/<id>' shows a case study page instead of the home page
  const caseId = currentHash.startsWith('#/work/') ? currentHash.slice(7) : null;
  const isTeam = currentHash === '#/team';
  const area = currentHash === '#/marketing' || currentHash === '#/tech' ? currentHash.slice(2) : null;
  const legal = currentHash === '#/privacy' || currentHash === '#/terms' ? currentHash.slice(2) : null;
  const route = caseId ? `work:${caseId}` : isTeam ? 'team' : area || legal || 'home';
  // Tech pages (the Tech area and project case studies) use the technical type set
  const techType = area === 'tech' || Boolean(caseId);
  useEffect(() => {
    document.documentElement.classList.toggle('tech-type', techType);
  }, [techType]);

  // Keep the browser tab title accurate across every route
  useEffect(() => {
    const base = 'Start Smart by SE';
    if (caseId) {
      const proj = getProject(caseId);
      document.title = proj ? `${proj.title} | ${base}` : `Project Not Found | ${base}`;
    } else if (isTeam) {
      document.title = `Our Team | ${base}`;
    } else if (area === 'marketing') {
      document.title = `Marketing | ${base}`;
    } else if (area === 'tech') {
      document.title = `Technology | ${base}`;
    } else if (legal === 'privacy') {
      document.title = `Privacy Policy | ${base}`;
    } else if (legal === 'terms') {
      document.title = `Terms of Service | ${base}`;
    } else {
      document.title = `${base} | Marketing & Technology Studio`;
    }
  }, [caseId, isTeam, area, legal]);
  // Play the opening loading screen animation on a fresh load / hard refresh,
  // but not when the visitor comes back to the home page with the Back button
  const resumeHome = useRef(route === 'home' && cameBack() && savedHomeY() !== null);
  const [intro, setIntro] = useState(() => !introPlayed && !resumeHome.current && !prefersReducedMotion());
  const endIntro = () => { introPlayed = true; setIntro(false); };
  const routeRef = useRef(route);

  // Hash links point at sections of the single page
  useEffect(() => {
    const onHash = () => {
      // Still showing the home page here: note where the visitor stopped
      if (routeRef.current === 'home') saveHomeY();
      setCurrentHash(normalise(window.location.hash));
    };
    // Leaving the site from the home page (same tab) remembers the spot too
    const onLeave = () => { if (routeRef.current === 'home') saveHomeY(); };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('pagehide', onLeave);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('pagehide', onLeave);
    };
  }, []);

  // Smooth scrolling (skipped when the visitor prefers reduced motion)
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    let raf;
    const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef.current = null; };
  }, []);

  // Hold the page still while the intro plays
  useEffect(() => {
    const root = document.documentElement;
    if (!intro) { root.classList.remove('intro-on'); lenisRef.current?.start(); return undefined; }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    root.classList.add('intro-on');
    lenisRef.current?.stop();
    return undefined;
  }, [intro]);

  // Section labels and pillars draw in as they reach the screen
  useEffect(() => {
    if (intro) return undefined;
    const root = document.documentElement;
    root.classList.add('js-reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    document.querySelectorAll('.label, .pillar').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [route, intro]);

  const showVeil = () => new Promise((resolve) => {
    if (prefersReducedMotion() || veilRef.current) { veilRef.current = true; resolve(); return; }
    veilRef.current = true;
    setVeil(true);
    setTimeout(resolve, VEIL_IN);
  });
  // Lift the veil once the new position has painted
  const hideVeil = () => {
    if (!veilRef.current) return;
    veilRef.current = false;
    requestAnimationFrame(() => requestAnimationFrame(() => setVeil(false)));
  };

  // Where a link should land: a section's content just below the fixed nav
  const targetY = (target, offset) => {
    const scroll = lenisRef.current ? lenisRef.current.scroll : window.scrollY;
    if (typeof target === 'number') return target + offset;
    const top = target.getBoundingClientRect().top + scroll;
    const pad = target.tagName === 'SECTION' ? parseFloat(getComputedStyle(target).paddingTop) || 0 : 0;
    const nav = document.querySelector('.nav')?.offsetHeight || 80;
    return pad > nav + 20 ? top + pad - (nav + 20) : top + offset;
  };
  const jump = (y) => {
    if (lenisRef.current) lenisRef.current.scrollTo(y, { immediate: true, force: true });
    window.scrollTo(0, y);
  };
  // Put the visitor back where they left the home page (once it has laid out)
  const restoreHome = () => {
    const y = savedHomeY() ?? 0;
    lenisRef.current?.resize();
    jump(y);
    requestAnimationFrame(() => {
      lenisRef.current?.resize();
      jump(y);
      hideVeil();
    });
  };

  // Nearby sections glide there; far ones (or arrivals from another page) fade
  // out, jump, and fade back in, so the visitor never watches the page race past
  const scrollToTarget = (target, offset = -80) => {
    const lenis = lenisRef.current;
    if (lenis) lenis.resize(); // the page height changes between pages
    const y = targetY(target, offset);
    const current = lenis ? lenis.scroll : window.scrollY;
    const distance = Math.abs(y - current);

    if (veilRef.current) { jump(y); hideVeil(); return; }
    if (!lenis) { jump(y); return; }
    if (distance > window.innerHeight * FAR) {
      showVeil().then(() => { jump(targetY(target, offset)); hideVeil(); });
      return;
    }
    const duration = Math.min(1.4, Math.max(0.8, 0.8 + distance / 2500));
    lenis.scrollTo(y, { duration, easing: easeInOutCubic });
  };

  // In-page links scroll (or fade, when far); links to another page fade across
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented) return; // handled already (e.g. the service menu)
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (href.length < 2) return;
      if (href === '#main-content') {
        const main = document.getElementById('main-content');
        if (main) { e.preventDefault(); main.focus(); }
        return;
      }
      // "Back to..." links on other pages return to the spot the visitor left
      const back = a.hasAttribute('data-return') && routeRef.current !== 'home' && savedHomeY() !== null;
      const el = back || href.startsWith('#/') ? null : document.querySelector(href);
      e.preventDefault();
      if (back) {
        showVeil().then(() => { window.location.hash = '#/'; });
        return;
      }
      if (el) {
        scrollToTarget(el);
        cleanHomeUrl();
        return;
      }
      // Another page (team, case study) or a home section seen from another page
      if (normalise(href) === normalise(window.location.hash)) return;
      showVeil().then(() => { window.location.hash = href; });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // A section hash (on load or from another link) scrolls once the page is mounted
  // A new case study (or going back to home from one) starts at the top
  // ...but going back to the home page returns to where the visitor left it
  useEffect(() => {
    const from = routeRef.current;
    routeRef.current = route;
    if (route !== 'home') { jump(0); hideVeil(); return; }
    const sectionLink = currentHash.length > 2 && !currentHash.startsWith('#/');
    if ((from !== 'home' && !sectionLink) || resumeHome.current) {
      resumeHome.current = false;
      restoreHome();
    }
  }, [route]);

  useEffect(() => {
    if (intro) return undefined;
    if (currentHash.length > 2 && !currentHash.startsWith('#/')) {
      if (currentHash === '#hero') {
        jump(0);
        hideVeil();
        cleanHomeUrl();
        return undefined;
      }
      const t = setTimeout(() => {
        const el = document.querySelector(currentHash);
        if (el) scrollToTarget(el);
        else hideVeil();
        cleanHomeUrl();
      }, 250);
      return () => clearTimeout(t);
    }
    if (route === 'home') hideVeil();
    return undefined;
  }, [currentHash, intro]);

  // Cuberto-style colour flip: the section under the middle of the screen
  // sets the page theme (light/dark) on <html data-theme>
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = 'light';
    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) root.dataset.theme = entry.target.dataset.theme;
      }),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    document.querySelectorAll('section[data-theme], footer[data-theme]').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [route]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        {caseId ? (
          <CaseStudy key={caseId} id={caseId} />
        ) : isTeam ? (
          <TeamPage />
        ) : area === 'marketing' ? (
          <MarketingPage />
        ) : area === 'tech' ? (
          <TechPage />
        ) : legal ? (
          <LegalPage type={legal} />
        ) : (
          <>
            <RibbonTrail />
            <Hero ready={!intro} />
            <About />
            <Services scrollTo={scrollToTarget} />
            <Work />
          </>
        )}
      </main>
      <Footer />
      <AnimatePresence>{intro && <Intro key="intro" onDone={endIntro} />}</AnimatePresence>
      <div className="page-veil" data-on={veil} aria-hidden="true" />
    </>
  );
}
