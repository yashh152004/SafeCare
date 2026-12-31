import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const positions = new Map<string, number>();

/** New page: start at the top. Back or forward: return to where you were. */
export function ScrollMemory() {
  const { key } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    const target = type === 'POP' ? (positions.get(key) ?? 0) : 0;
    let tries = 0;
    let timer: number | undefined;

    // Lists arrive a moment after the page does, so wait until it is tall enough.
    const restore = () => {
      const tallEnough = document.documentElement.scrollHeight - window.innerHeight >= target;
      if (tallEnough || tries++ > 40) {
        timer = undefined;
        if (typeof window.scrollTo === 'function') window.scrollTo(0, target);
      } else {
        timer = window.setTimeout(restore, 100);
      }
    };
    if (target > 0) restore();
    else if (window.scrollY > 0) window.scrollTo(0, 0);

    const remember = () => {
      if (timer === undefined) positions.set(key, window.scrollY);
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', remember);
    };
  }, [key, type]);

  return null;
}
