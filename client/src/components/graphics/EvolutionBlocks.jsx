import { motion } from 'motion/react';

const HEIGHTS = ['lg:min-h-[17rem]', 'lg:min-h-[20.5rem]', 'lg:min-h-[24rem]', 'lg:min-h-[27.5rem]'];

// Phases 01–04 as rising building blocks: each phase stands taller than the last.
export default function EvolutionBlocks({ milestones }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
      {milestones.map((m, i) => (
        <motion.li
          key={m.year}
          initial={{ opacity: 0, y: 60 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.8, delay: 0.12 * i, ease: [0.22, 1, 0.36, 1] }}
          className={`group relative flex flex-col overflow-hidden rounded-[1.5rem] border p-6 ${HEIGHTS[i]} ${
            i === milestones.length - 1
              ? 'border-brand-navy bg-brand-navy text-white shadow-premium-hover'
              : 'border-brand-navy/10 bg-white shadow-sheet'
          }`}
        >
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: i + 1 }, (_, k) => (
              <span key={k} className="h-2 w-6 rounded-full bg-brand-gold" />
            ))}
            {Array.from({ length: milestones.length - 1 - i }, (_, k) => (
              <span key={k} className={`h-2 w-6 rounded-full ${i === milestones.length - 1 ? 'bg-white/15' : 'bg-brand-navy/10'}`} />
            ))}
          </div>
          <span className={`mt-6 font-mono text-sm font-bold ${i === milestones.length - 1 ? 'text-brand-gold' : 'text-brand-primary'}`}>{m.year}</span>
          <h3 className={`mt-2 font-heading text-xl font-bold leading-snug ${i === milestones.length - 1 ? 'text-white' : 'text-brand-navy'}`}>{m.title}</h3>
          <p className={`mt-3 text-[15px] leading-relaxed ${i === milestones.length - 1 ? 'text-white/75' : 'text-brand-ink/65'}`}>{m.desc}</p>
        </motion.li>
      ))}
    </ol>
  );
}
