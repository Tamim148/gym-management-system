import { useEffect, useState } from 'react';

/** True once we know video may play. False on the server, with reduced motion and with Data Saver, so those get stills. */
export function useMotionAllowed(): boolean {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const update = () => setAllowed(!mq.matches && !saveData);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return allowed;
}

/**
 * Scroll reveal: elements marked data-reveal fade up once as they enter view (CSS in globals.css).
 * data-motion is only set here, so with JS off or before hydration nothing is hidden.
 * Only elements present on mount are observed: never put data-reveal on something that appears when data loads.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-in', '');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    root.dataset.motion = '';
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      delete root.dataset.motion;
    };
  }, []);
}
