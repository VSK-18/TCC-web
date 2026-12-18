import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import { INTRO_TIMING as T } from './introTiming';
import { setIntroPhase, useIntroPhase } from './introState';

const IntroFilm = lazy(() => import('./IntroFilm'));

/*
 * The intro: the logo film, drawn live by IntroFilm, then a fade into the
 * home page. Skip, or Escape, ends it early. Whether a load plays it is
 * decided in index.html before the app starts (see introTiming.js for how
 * often); until the film's first frame, a cover in index.css hides the page.
 */
function IntroOverlay() {
  const reduced = usePrefersReducedMotion();
  const [started, setStarted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const begin = useCallback(() => setStarted(true), []);
  const leave = useCallback(() => {
    setLeaving(true);
    setIntroPhase('leaving');
  }, []);

  // Start with the film's first frame, or without it if it is slow to come.
  useEffect(() => {
    const id = window.setTimeout(begin, 2500);
    return () => window.clearTimeout(id);
  }, [begin]);

  useEffect(() => {
    if (!started) return undefined;
    const id = window.setTimeout(leave, (reduced ? T.reducedLeaveAt : T.leaveAt) * 1000);
    return () => window.clearTimeout(id);
  }, [started, reduced, leave]);

  useEffect(() => {
    if (!leaving) return undefined;
    const id = window.setTimeout(() => setIntroPhase('done'), T.fade * 1000);
    return () => window.clearTimeout(id);
  }, [leaving]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') leave();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [leave]);

  return (
    <div
      className="site-intro"
      role="dialog"
      aria-modal="true"
      aria-label="The Curious Creators"
      data-lenis-prevent
      data-started={started || undefined}
      data-leaving={leaving || undefined}
      style={{ '--intro-fade': `${T.fade}s` }}
    >
      <div className="site-intro__stage">
        <Suspense fallback={null}>
          <IntroFilm reduced={reduced} onReady={begin} />
        </Suspense>
        <p className="sr-only">The Curious Creators. Be Curious. Build the Future.</p>
      </div>
      <button type="button" onClick={leave} className="site-intro__skip btn-ghost">
        Skip intro
      </button>
    </div>
  );
}

export default function SiteIntro() {
  const phase = useIntroPhase();
  return phase === 'done' ? null : <IntroOverlay />;
}
