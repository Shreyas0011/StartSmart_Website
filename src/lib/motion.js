import { useReducedMotion as useOsReducedMotion } from 'framer-motion';

// Respect the visitor's "reduce motion" setting, except when previewing with
// ?motion=full (useful on machines where animations are switched off).
export const forceMotion = new URLSearchParams(window.location.search).get('motion') === 'full';
if (forceMotion) document.documentElement.classList.add('force-motion');

export const prefersReducedMotion = () =>
  !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useReducedMotion() {
  const os = useOsReducedMotion();
  return forceMotion ? false : Boolean(os);
}
