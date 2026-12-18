import Counter from '../ui/Counter';
import { Eyebrow } from '../ui/SectionHeading';

// One cycle of the oscilloscope trace, repeated and slid sideways by CSS.
const WAVE = 'M0 60 C 40 60 40 20 80 20 S 120 100 160 100 S 200 20 240 20 S 280 60 320 60 L 340 60 L 350 10 L 360 110 L 370 60 L 400 60';

export default function StatsBand({ stats }) {
  return (
    <section className="relative overflow-hidden bg-brand-navy py-20 text-white md:py-24" aria-labelledby="stats-title">
      <div className="blueprint-grid-dark pointer-events-none absolute inset-0" />
      <svg
        className="pointer-events-none absolute inset-x-0 top-1/2 h-40 w-[200%] -translate-y-1/2 text-brand-secondary/20 motion-safe:animate-[scope_9s_linear_infinite]"
        viewBox="0 0 1600 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {[0, 400, 800, 1200].map((x) => (
          <path key={x} d={WAVE} transform={`translate(${x} 0)`} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>

      <div className="relative mx-auto max-w-site px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Eyebrow tone="dark">Readouts</Eyebrow>
            <h2 id="stats-title" className="mt-3 font-heading text-3xl font-extrabold text-white md:text-4xl">
              Measured in robots, not slides.
            </h2>
          </div>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/10 md:grid-cols-3 xl:grid-cols-6">
          {stats.map((s) => (
            <li key={s.label} className="flex flex-col gap-3 bg-brand-navy/95 p-6 backdrop-blur">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-gold shadow-[0_0_10px_rgba(223,164,33,0.9)]" aria-hidden="true" />
                <span className="mono-label text-[10px] text-white/55">{s.label}</span>
              </span>
              <Counter value={s.value} suffix={s.suffix} className="font-heading text-4xl font-bold text-white md:text-[2.6rem]" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
