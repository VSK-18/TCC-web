import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';

// The eight-step student journey drawn as a circuit: a gold current runs down
// a PCB trace as you scroll, and each step's LED switches on when it arrives.
export default function CircuitJourney({ steps }) {
  const wrap = useRef(null);
  const spine = useRef(null);
  const pads = useRef([]);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(0);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 72%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });

  useMotionValueEvent(fill, 'change', (v) => {
    if (!spine.current) return;
    const rect = spine.current.getBoundingClientRect();
    const head = rect.top + rect.height * v;
    let count = 0;
    pads.current.forEach((pad) => {
      if (!pad) return;
      const r = pad.getBoundingClientRect();
      if (r.top + r.height / 2 <= head + 4) count += 1;
    });
    setLit((prev) => (prev === count ? prev : count));
  });

  const shown = reduced ? steps.length : lit;

  return (
    <div ref={wrap} className="relative mx-auto max-w-5xl">
      {/* The trace */}
      <div
        ref={spine}
        className="absolute bottom-6 left-[19px] top-6 w-[4px] -translate-x-1/2 rounded-full bg-brand-navy/10 lg:left-1/2"
        aria-hidden="true"
      >
        <motion.div
          className="h-full w-full origin-top rounded-full bg-gradient-to-b from-brand-gold via-[#F2BE45] to-brand-gold shadow-[0_0_14px_rgba(223,164,33,0.7)]"
          style={{ scaleY: reduced ? 1 : fill }}
        />
      </div>

      <ol className="relative flex flex-col gap-6 lg:gap-2">
        {steps.map((step, i) => {
          const on = i < shown;
          const left = i % 2 === 0;
          return (
            <li key={step.label} className="relative grid items-center pl-14 lg:grid-cols-2 lg:pl-0">
              {/* LED pad on the trace */}
              <span
                ref={(el) => (pads.current[i] = el)}
                className={`absolute left-[19px] top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] transition-all duration-500 lg:left-1/2 ${
                  on
                    ? 'border-brand-gold bg-brand-navy shadow-[0_0_0_6px_rgba(223,164,33,0.18),0_0_24px_rgba(223,164,33,0.65)]'
                    : 'border-brand-navy/15 bg-brand-paper'
                }`}
                aria-hidden="true"
              >
                <span className={`h-3 w-3 rounded-full transition-colors duration-500 ${on ? 'bg-brand-gold' : 'bg-brand-navy/15'}`} />
              </span>

              <div className={`relative ${left ? 'lg:col-start-1 lg:pr-16' : 'lg:col-start-2 lg:pl-16'}`}>
                {/* Branch trace from the pad to the card */}
                <span
                  className={`absolute top-1/2 hidden h-[3px] w-12 -translate-y-1/2 transition-colors duration-500 lg:block ${
                    left ? 'right-3' : 'left-3'
                  } ${on ? 'bg-brand-gold' : 'bg-brand-navy/10'}`}
                  aria-hidden="true"
                />
                <motion.div
                  initial={{ opacity: 0, x: left ? -24 : 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className={`rounded-2xl border bg-white p-5 transition-[border-color,box-shadow] duration-500 lg:my-3 ${
                    on ? 'border-brand-gold/50 shadow-premium' : 'border-brand-navy/10 shadow-sheet'
                  } ${left ? 'lg:text-right' : ''}`}
                >
                  <span className={`font-mono text-xs font-bold tracking-widest transition-colors duration-500 ${on ? 'text-brand-gold-deep' : 'text-brand-navy/35'}`}>
                    STEP {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-1 font-heading text-xl font-bold text-brand-navy">{step.label}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-brand-ink/65">{step.desc}</p>
                </motion.div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
