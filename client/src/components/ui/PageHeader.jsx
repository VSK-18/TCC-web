import { motion } from 'motion/react';
import { Eyebrow } from './SectionHeading';

const rise = (delay) => ({
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] },
});

// The top of every inner page: eyebrow, title (with a highlighted part), intro,
// and an optional graphic beside it on wide screens.
export default function PageHeader({ eyebrow, title, highlight, intro, children, aside, compact = false }) {
  return (
    <section className="relative overflow-hidden border-b border-brand-navy/[0.06] pt-28 md:pt-36">
      <div className="blueprint-grid fade-edges pointer-events-none absolute inset-0" />
      <div className={`relative mx-auto grid max-w-site items-center gap-10 px-5 sm:px-8 ${aside ? 'lg:grid-cols-12' : ''} ${compact ? 'pb-14 md:pb-16' : 'pb-16 md:pb-24'}`}>
        <div className={aside ? 'lg:col-span-7' : 'mx-auto max-w-3xl text-center'}>
          <motion.div {...rise(0)}>
            <Eyebrow>{eyebrow}</Eyebrow>
          </motion.div>
          <motion.h1
            {...rise(0.08)}
            className="mt-5 font-heading text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-brand-navy sm:text-6xl lg:text-7xl"
          >
            {title} {highlight && <span className="text-brand-primary">{highlight}</span>}
          </motion.h1>
          {intro && (
            <motion.p {...rise(0.16)} className={`mt-6 text-lg leading-relaxed text-brand-ink/70 md:text-xl ${aside ? 'max-w-xl' : 'mx-auto max-w-2xl'}`}>
              {intro}
            </motion.p>
          )}
          {children && <motion.div {...rise(0.24)}>{children}</motion.div>}
        </div>
        {aside && <div className="lg:col-span-5">{aside}</div>}
      </div>
    </section>
  );
}
