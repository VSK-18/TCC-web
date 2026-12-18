import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import Spark from '../ui/Spark';

// The logo's lightbulb, drawn large. It switches on shortly after it appears,
// and visitors can flick it off and on again.
export default function Bulb() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setOn(true), 700);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="relative mx-auto flex max-w-sm flex-col items-center">
      <motion.div
        className="pointer-events-none absolute left-1/2 top-[38%] h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,201,77,0.55),rgba(255,201,77,0)_68%)]"
        animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 0.7 }}
        transition={{ duration: 0.6 }}
        aria-hidden="true"
      />
      <svg viewBox="0 0 240 300" className="relative w-56 sm:w-64" aria-hidden="true">
        {[-60, -30, 0, 30, 60].map((deg, i) => (
          <motion.line
            key={deg}
            x1="120"
            y1="22"
            x2="120"
            y2="2"
            stroke="#DFA421"
            strokeWidth="9"
            strokeLinecap="round"
            transform={`rotate(${deg} 120 118)`}
            animate={{ opacity: on ? 1 : 0, pathLength: on ? 1 : 0 }}
            transition={{ duration: 0.35, delay: on ? 0.05 * i : 0 }}
          />
        ))}
        <motion.path
          d="M120 44c-41 0-72 31-72 70 0 27 14 45 28 60 9 9 14 19 14 31v8h60v-8c0-12 5-22 14-31 14-15 28-33 28-60 0-39-31-70-72-70Z"
          animate={{ fill: on ? '#DFA421' : '#F3EBD9' }}
          transition={{ duration: 0.5 }}
          stroke="#012974"
          strokeOpacity="0.15"
          strokeWidth="2"
        />
        <path d="M106 205v-48c0-12-12-15-12-26 0-6 5-10 10-10s10 4 10 11v73M134 205v-48c0-12 12-15 12-26 0-6-5-10-10-10s-10 4-10 11v73" fill="none" stroke={on ? '#FFF6DA' : '#C9B998'} strokeWidth="5" strokeLinecap="round" />
        <rect x="88" y="214" width="64" height="14" rx="5" fill="#1A5BC4" />
        <rect x="92" y="232" width="56" height="12" rx="5" fill="#012974" />
        <path d="M104 248h32l-8 12h-16Z" fill="#1A5BC4" />
      </svg>
      <Spark className="absolute right-6 top-10 h-8 w-8 text-brand-gold" />
      <button
        type="button"
        onClick={() => setOn((v) => !v)}
        className="relative mt-6 inline-flex min-h-[44px] items-center gap-3 rounded-full border border-brand-navy/15 bg-white px-4 font-heading text-sm font-semibold text-brand-navy shadow-sheet transition hover:border-brand-gold"
        aria-pressed={on}
      >
        <span className={`relative h-5 w-9 rounded-full transition-colors ${on ? 'bg-brand-gold' : 'bg-brand-navy/15'}`}>
          <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
        </span>
        {on ? 'Idea: on' : 'Idea: off'}
      </button>
    </div>
  );
}
