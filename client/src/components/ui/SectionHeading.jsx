import { Fragment } from 'react';
import { motion } from 'motion/react';
import Spark from './Spark';

const EASE = [0.22, 1, 0.36, 1];

export function Eyebrow({ children, tone = 'light', className = '' }) {
  const color = tone === 'dark' ? 'text-brand-secondary' : 'text-brand-primary';
  return (
    <span className={`mono-label inline-flex items-center gap-2 ${color} ${className}`}>
      <Spark className="h-2.5 w-2.5 text-brand-gold" />
      {children}
    </span>
  );
}

// A title whose words rise into place one after another, each from behind its own mask.
export function WordReveal({ text, delay = 0 }) {
  if (typeof text !== 'string') return text;
  const words = text.split(' ');
  return words.map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
        <motion.span
          className="inline-block"
          variants={{
            hidden: { y: '108%' },
            shown: { y: 0, transition: { duration: 0.8, delay: delay + i * 0.06, ease: EASE } },
          }}
        >
          {word}
        </motion.span>
      </span>
      {i < words.length - 1 && ' '}
    </Fragment>
  ));
}

export default function SectionHeading({ eyebrow, title, intro, align = 'center', tone = 'light', className = '', id }) {
  const centered = align === 'center';
  const titleColor = tone === 'dark' ? 'text-white' : 'text-brand-navy';
  const introColor = tone === 'dark' ? 'text-white/70' : 'text-brand-ink/70';
  const fade = (delay) => ({
    hidden: { opacity: 0, y: 16 },
    shown: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: EASE } },
  });
  return (
    <motion.div
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}
    >
      {eyebrow && (
        <motion.div variants={fade(0)}>
          <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
        </motion.div>
      )}
      <h2 id={id} className={`mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight md:text-5xl ${titleColor}`}>
        <WordReveal text={title} delay={0.05} />
      </h2>
      {intro && (
        <motion.p variants={fade(0.25)} className={`mt-4 text-base leading-relaxed md:text-lg ${introColor}`}>
          {intro}
        </motion.p>
      )}
    </motion.div>
  );
}
