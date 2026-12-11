import { createContext, useContext, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);
export { gsap, ScrollTrigger, useGSAP };
const MotionContext = createContext({ enabled: true, toggle() {} });

export function MotionProvider({ children }) {
  const [systemReduced, setSystemReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [paused, setPaused] = useState(() => { try { return localStorage.getItem('portfolio-motion') === 'off'; } catch { return false; } });
  const enabled = !systemReduced && !paused;
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setSystemReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => { document.documentElement.dataset.motion = enabled ? 'on' : 'off'; }, [enabled]);
  const toggle = () => setPaused(value => { try { localStorage.setItem('portfolio-motion', value ? 'on' : 'off'); } catch { /* Private mode: keep in memory. */ } return !value; });
  return <MotionContext.Provider value={{ enabled, toggle, systemReduced }}>{children}</MotionContext.Provider>;
}
export const useMotion = () => useContext(MotionContext);

export function scrollToElement(id, enabled = true) {
  const el = document.getElementById(id);
  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 105, behavior: enabled && document.documentElement.dataset.navigation !== 'keyboard' ? 'smooth' : 'instant' });
}

export function useSectionReveal(scope, dependencies = []) {
  const { enabled } = useMotion();
  useGSAP(() => {
    if (!enabled) return;
    scope.current.querySelectorAll('[data-reveal]').forEach(el => {
      const interactive = el.querySelector('a, button, input, summary');
      gsap.from(el, { y: 24, ...(interactive ? {} : { opacity: 0 }), duration: .75, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
    });
  }, { scope, dependencies: [enabled, ...dependencies], revertOnUpdate: true });
}

export function ReadProgress({ route }) {
  const ref = useRef(null);
  const { enabled } = useMotion();
  useEffect(() => {
    let frame;
    const sync = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { const max = document.documentElement.scrollHeight - innerHeight; if (ref.current) ref.current.style.transform = `scaleX(${max ? scrollY / max : 0})`; }); };
    sync(); window.addEventListener('scroll', sync, { passive: true }); window.addEventListener('resize', sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', sync); window.removeEventListener('resize', sync); };
  }, [route]);
  return <div ref={ref} className={`read-progress ${enabled ? '' : 'no-transition'}`} aria-hidden="true" />;
}
