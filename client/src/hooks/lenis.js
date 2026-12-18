import Lenis from 'lenis';

let instance = null;

export function startLenis() {
  if (instance) return instance;
  instance = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    autoRaf: true,
  });
  return instance;
}

export function stopLenis() {
  instance?.destroy();
  instance = null;
}

export function getLenis() {
  return instance;
}

// Scroll to a y position or element, through Lenis when it is running. Element
// targets honour their CSS scroll-margin-top (Lenis reads it too), so the gap
// under the fixed navbar is set on the section, not here.
export function scrollToTarget(target, { immediate = false } = {}) {
  if (instance) {
    // After a route change Lenis may still hold the previous page's height
    // (its resize observer is debounced), which would cap the scroll short.
    instance.resize();
    instance.scrollTo(target, { immediate });
    return;
  }
  // Lenis is off under reduced motion, so this path jumps rather than glides.
  const still = immediate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = still ? 'instant' : 'smooth';
  if (typeof target === 'number') window.scrollTo({ top: target, behavior });
  else target?.scrollIntoView({ behavior, block: 'start' });
}
