import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Flag } from 'lucide-react';
import { useIsDesktop, usePrefersReducedMotion } from '../../hooks/useMediaQuery';

function CompetitionCard({ comp, index, total, active }) {
  return (
    <article
      className={`group relative flex h-full flex-col rounded-[1.5rem] border bg-white p-7 transition-all duration-500 ${
        active ? 'border-brand-gold/60 shadow-premium-hover' : 'border-brand-navy/10 shadow-sheet'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="mono-label text-brand-navy/45">
          Stage {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
        </span>
        <Flag className={`h-4 w-4 transition-colors ${active ? 'text-brand-gold-deep' : 'text-brand-navy/25'}`} aria-hidden="true" />
      </div>
      <p className="mt-6 font-heading text-5xl font-extrabold tracking-tight text-brand-primary">{comp.code}</p>
      <h3 className="mt-3 font-heading text-xl font-bold text-brand-navy">{comp.title}</h3>
      <p className="mt-2 flex-1 text-[15px] leading-relaxed text-brand-ink/65">{comp.desc}</p>
      {comp.link && (
        <Link to={comp.link} className="mt-5 inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-brand-primary hover:text-brand-gold-deep">
          Explore our FTC program <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

function RoverIcon() {
  return (
    <svg viewBox="0 0 48 32" className="h-8 w-12" aria-hidden="true">
      <rect x="6" y="8" width="34" height="14" rx="5" fill="#012974" />
      <rect x="38" y="11" width="5" height="8" rx="1.5" fill="#1A5BC4" />
      <circle cx="20" cy="5" r="3.5" fill="#DFA421" />
      <line x1="20" y1="8" x2="20" y2="10" stroke="#012974" strokeWidth="2" />
      <circle cx="13" cy="24" r="6" fill="#1C2333" />
      <circle cx="33" cy="24" r="6" fill="#1C2333" />
      <circle cx="13" cy="24" r="2.5" fill="#DFA421" />
      <circle cx="33" cy="24" r="2.5" fill="#DFA421" />
    </svg>
  );
}

// Desktop: the section pins and the competitions slide past while a rover drives
// along the track. Phones and reduced motion: a plain swipe row or grid.
function PinnedTrack({ competitions, heading }) {
  const section = useRef(null);
  const track = useRef(null);
  const distance = useMotionValue(0);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useTransform([scrollYProgress, distance], ([p, d]) => -Math.min(1, Math.max(0, (p - 0.04) / 0.9)) * d);
  const roverLeft = useTransform(scrollYProgress, (p) => `${Math.min(1, Math.max(0, (p - 0.04) / 0.9)) * 100}%`);

  useEffect(() => {
    const el = track.current;
    if (!el) return undefined;
    const measure = () => distance.set(Math.max(0, el.scrollWidth - el.parentElement.clientWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(el.parentElement);
    return () => ro.disconnect();
  }, [distance]);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const k = Math.min(1, Math.max(0, (p - 0.04) / 0.9));
    const next = Math.round(k * (competitions.length - 1));
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <div ref={section} className="relative" style={{ height: `${100 + competitions.length * 45}vh` }}>
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto w-full max-w-site px-8">{heading}</div>
        <div className="mx-auto mt-12 w-full max-w-site overflow-hidden px-8">
          <motion.ol ref={track} style={{ x }} className="flex w-max gap-6">
            {competitions.map((comp, i) => (
              <li key={comp.code} className="w-[22rem] shrink-0">
                <CompetitionCard comp={comp} index={i} total={competitions.length} active={i === active} />
              </li>
            ))}
          </motion.ol>
        </div>
        <div className="mx-auto mt-10 w-full max-w-site px-8" aria-hidden="true">
          <div className="relative h-10">
            <div className="absolute inset-x-0 top-[30px] h-[3px] rounded-full bg-[repeating-linear-gradient(90deg,rgba(1,41,116,0.2)_0_14px,transparent_14px_24px)]" />
            {competitions.map((c, i) => (
              <span
                key={c.code}
                className={`absolute top-[24px] h-4 w-4 -translate-x-1/2 rounded-full border-[3px] transition-colors duration-300 ${
                  i <= active ? 'border-brand-gold bg-brand-navy' : 'border-brand-navy/20 bg-brand-paper'
                }`}
                style={{ left: `${(i / (competitions.length - 1)) * 100}%` }}
              />
            ))}
            <motion.div className="absolute top-0 -translate-x-1/2" style={{ left: roverLeft }}>
              <RoverIcon />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CompetitionTrack({ competitions, heading }) {
  const desktop = useIsDesktop();
  const reduced = usePrefersReducedMotion();

  if (desktop && !reduced) return <PinnedTrack competitions={competitions} heading={heading} />;

  return (
    <div className="py-20 md:py-28">
      <div className="mx-auto max-w-site px-5 sm:px-8">{heading}</div>
      <ol
        className={
          desktop
            ? 'mx-auto mt-12 grid max-w-site grid-cols-5 gap-5 px-8'
            : 'snap-row mt-10 flex gap-4 overflow-x-auto px-5 pb-4 sm:px-8'
        }
        aria-label="Competitions"
      >
        {competitions.map((comp, i) => (
          <li key={comp.code} className={desktop ? '' : 'w-[82vw] max-w-[22rem] shrink-0'}>
            <CompetitionCard comp={comp} index={i} total={competitions.length} active={false} />
          </li>
        ))}
      </ol>
      {!desktop && <p className="mono-label mt-2 px-5 text-brand-navy/40 sm:px-8">Swipe to see all five →</p>}
    </div>
  );
}
