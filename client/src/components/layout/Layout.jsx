import { Suspense, useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import Navbar from './Navbar';
import Footer from './Footer';
import SiteIntro from '../intro/SiteIntro';
import { scrollToTarget, startLenis, stopLenis } from '../../hooks/lenis';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

// Jumps to the top on a new page, or to #hash when the link carries one.
function ScrollManager() {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) scrollToTarget(0, { immediate: true });
  }, [pathname, hash]);

  useEffect(() => {
    if (!hash) return undefined;
    let tries = 0;
    // Lazy pages may not have rendered the target yet; look for it for a moment.
    const id = window.setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      tries += 1;
      if (el || tries > 30) {
        window.clearInterval(id);
        if (el) scrollToTarget(el);
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [pathname, hash]);

  return null;
}

function PageFallback() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" role="status">
      <span className="sr-only">Loading</span>
      <svg className="h-10 w-10 animate-spin text-brand-primary [animation-duration:2.4s]" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M10.6 1h2.8l.5 2.6a8.5 8.5 0 0 1 2.2.9l2.2-1.5 2 2-1.5 2.2c.4.7.7 1.4.9 2.2l2.6.5v2.8l-2.6.5a8.5 8.5 0 0 1-.9 2.2l1.5 2.2-2 2-2.2-1.5c-.7.4-1.4.7-2.2.9l-.5 2.6h-2.8l-.5-2.6a8.5 8.5 0 0 1-2.2-.9l-2.2 1.5-2-2 1.5-2.2a8.5 8.5 0 0 1-.9-2.2L1 13.4v-2.8l2.6-.5c.2-.8.5-1.5.9-2.2L3 5.7l2-2 2.2 1.5c.7-.4 1.4-.7 2.2-.9L10.6 1ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
        />
      </svg>
    </div>
  );
}

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return undefined;
    startLenis();
    return () => stopLenis();
  }, [reduced]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-brand-navy px-5 py-3 font-heading text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteIntro />
      <ScrollManager />
      <Navbar />
      <main id="main" className="flex-grow">
        <Suspense fallback={<PageFallback />}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
