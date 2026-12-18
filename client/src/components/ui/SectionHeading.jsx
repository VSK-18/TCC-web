import Reveal from './Reveal';
import Spark from './Spark';

export function Eyebrow({ children, tone = 'light', className = '' }) {
  const color = tone === 'dark' ? 'text-brand-secondary' : 'text-brand-primary';
  return (
    <span className={`mono-label inline-flex items-center gap-2 ${color} ${className}`}>
      <Spark className="h-2.5 w-2.5 text-brand-gold" />
      {children}
    </span>
  );
}

export default function SectionHeading({ eyebrow, title, intro, align = 'center', tone = 'light', className = '', id }) {
  const centered = align === 'center';
  const titleColor = tone === 'dark' ? 'text-white' : 'text-brand-navy';
  const introColor = tone === 'dark' ? 'text-white/70' : 'text-brand-ink/70';
  return (
    <Reveal className={`${centered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={`mt-4 font-heading text-[2rem] font-extrabold leading-[1.1] tracking-tight md:text-5xl ${titleColor}`}>
        {title}
      </h2>
      {intro && <p className={`mt-4 text-base leading-relaxed md:text-lg ${introColor}`}>{intro}</p>}
    </Reveal>
  );
}
