import { useEffect, useRef } from 'react';
import { animate, useInView, useReducedMotion } from 'motion/react';

const format = (n) => Math.round(n).toLocaleString('en-IN');

// Counts up to `value` the first time it scrolls into view.
export default function Counter({ value, suffix = '', className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return undefined;
    if (reduced) {
      el.textContent = format(value) + suffix;
      return undefined;
    }
    const controls = animate(0, value, {
      duration: 1.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(v) + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, reduced, value, suffix]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`} aria-label={`${format(value)}${suffix}`}>
      {format(value) + suffix}
    </span>
  );
}
