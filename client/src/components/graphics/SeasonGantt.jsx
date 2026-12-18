import { motion } from 'motion/react';

// The FTC season (September to March) as a Gantt chart, so parents can see the
// time commitment at a glance. Phones get a stacked list instead.
export default function SeasonGantt({ months, milestones }) {
  const cols = months.length;
  return (
    <div>
      <div className="hidden overflow-hidden rounded-[1.5rem] border border-brand-navy/10 bg-white shadow-sheet lg:block">
        <div className="grid grid-cols-[minmax(0,22rem)_1fr] border-b border-brand-navy/10 bg-brand-paper/60">
          <div className="mono-label px-6 py-4 text-brand-navy/50">Phase</div>
          <div className="grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {months.map((m) => (
              <div key={m} className="mono-label border-l border-brand-navy/[0.07] px-3 py-4 text-center text-brand-navy/60">
                {m}
              </div>
            ))}
          </div>
        </div>
        {milestones.map((m, i) => (
          <div key={m.phase} className="grid grid-cols-[minmax(0,22rem)_1fr] border-b border-brand-navy/[0.07] last:border-b-0">
            <div className="px-6 py-5">
              <span className="mono-label text-brand-primary">{m.phase}</span>
              <h3 className="mt-1 font-heading text-lg font-bold leading-snug text-brand-navy">{m.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-brand-ink/60">{m.desc}</p>
            </div>
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {months.map((mo) => (
                <div key={mo} className="border-l border-brand-navy/[0.07]" />
              ))}
              <div className="absolute inset-0 flex items-center">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true, margin: '0px 0px -15% 0px' }}
                  transition={{ duration: 0.9, delay: 0.12 * i, ease: [0.22, 1, 0.36, 1] }}
                  className={`flex h-11 origin-left items-center rounded-full px-4 font-mono text-xs font-semibold shadow-sheet ${
                    i === milestones.length - 1 ? 'bg-brand-gold text-brand-ink' : 'bg-brand-navy text-white'
                  }`}
                  style={{
                    marginLeft: `calc(${(m.start / cols) * 100}% + 8px)`,
                    width: `calc(${((m.end - m.start) / cols) * 100}% - 16px)`,
                  }}
                >
                  {m.date}
                </motion.div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ol className="flex flex-col gap-4 lg:hidden">
        {milestones.map((m, i) => (
          <motion.li
            key={m.phase}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="sheet p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="mono-label text-brand-primary">{m.phase}</span>
              <span className="rounded-full bg-brand-navy/[0.06] px-3 py-1 font-mono text-[11px] font-semibold text-brand-navy">{m.date}</span>
            </div>
            <h3 className="mt-2 font-heading text-lg font-bold text-brand-navy">{m.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-brand-ink/60">{m.desc}</p>
            <div className="mt-4 grid h-2 overflow-hidden rounded-full bg-brand-navy/[0.06]" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} aria-hidden="true">
              <span
                className={i === milestones.length - 1 ? 'rounded-full bg-brand-gold' : 'rounded-full bg-brand-navy'}
                style={{ gridColumn: `${m.start + 1} / ${m.end + 1}` }}
              />
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
