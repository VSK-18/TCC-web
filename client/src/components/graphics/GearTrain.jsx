import { useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';

// Four meshing spur gears. Scrolling turns the first gear; the rest follow with
// the correct ratios, and each gear lights up gold in turn — "curiosity leads to
// exploration leads to creativity…" as a literal chain reaction.

const MODULE = 6; // pitch radius = MODULE * teeth / 2
const SPECS = [
  { teeth: 14, angleToNext: -22 },
  { teeth: 10, angleToNext: 24 },
  { teeth: 16, angleToNext: -20 },
  { teeth: 12 },
];

function gearPath(teeth, pitchR) {
  const add = MODULE * 0.95;
  const ded = MODULE * 1.2;
  const outer = pitchR + add;
  const root = pitchR - ded;
  const p = (Math.PI * 2) / teeth;
  const pt = (r, a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i += 1) {
    const a = i * p;
    d += `${i === 0 ? 'M' : 'L'}${pt(root, a - p * 0.5)} L${pt(root, a - p * 0.27)} L${pt(outer, a - p * 0.13)} L${pt(outer, a + p * 0.13)} L${pt(root, a + p * 0.27)} `;
  }
  return `${d}Z`;
}

function layout() {
  const gears = [];
  let x = 0;
  let y = 0;
  SPECS.forEach((spec, i) => {
    const r = (MODULE * spec.teeth) / 2;
    if (i > 0) {
      const prev = gears[i - 1];
      const a = (SPECS[i - 1].angleToNext * Math.PI) / 180;
      x = prev.x + Math.cos(a) * (prev.r + r);
      y = prev.y + Math.sin(a) * (prev.r + r);
    }
    gears.push({ ...spec, r, x, y, d: gearPath(spec.teeth, r) });
  });
  const pad = MODULE * 3;
  const minX = Math.min(...gears.map((g) => g.x - g.r)) - pad;
  const maxX = Math.max(...gears.map((g) => g.x + g.r)) + pad;
  const minY = Math.min(...gears.map((g) => g.y - g.r)) - pad;
  const maxY = Math.max(...gears.map((g) => g.y + g.r)) + pad;
  return { gears, box: [minX, minY, maxX - minX, maxY - minY] };
}

// Rotation of every gear (degrees, clockwise) given the first gear's rotation.
function rotations(gears, first) {
  const out = [first];
  for (let i = 0; i < gears.length - 1; i += 1) {
    const a = SPECS[i].angleToNext;
    const next = a + 180 + 180 / gears[i + 1].teeth - (out[i] - a) * (gears[i].teeth / gears[i + 1].teeth);
    out.push(next);
  }
  return out;
}

// The train never changes, so lay it out once.
const { gears, box } = layout();
const initial = rotations(gears, 0);

export default function GearTrain({ items, targetRef }) {
  const reduced = useReducedMotion();
  const refs = useRef([]);
  const [lit, setLit] = useState(reduced ? gears.length : 0);
  const { scrollYProgress } = useScroll({ target: targetRef, offset: ['start end', 'end start'] });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduced) return;
    const rots = rotations(gears, v * 620);
    refs.current.forEach((el, i) => el?.setAttribute('transform', `rotate(${rots[i].toFixed(2)})`));
    const next = v < 0.22 ? 0 : Math.min(gears.length, 1 + Math.floor((v - 0.22) / 0.07));
    setLit((prev) => (prev === next ? prev : next));
  });

  const shownLit = reduced ? gears.length : lit;

  return (
    <div>
      <svg viewBox={box.join(' ')} className="mx-auto w-full max-w-[640px]" role="img" aria-label="Four meshing gears labelled 01 to 04: curiosity, exploration, creativity, innovation.">
        <defs>
          <pattern id="gear-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#012974" strokeOpacity="0.12" strokeWidth="2" />
          </pattern>
        </defs>
        {gears.map((g, i) => {
          const on = i < shownLit;
          return (
            <g key={i} transform={`translate(${g.x} ${g.y})`}>
              <g ref={(el) => (refs.current[i] = el)} transform={`rotate(${initial[i]})`}>
                <path
                  d={g.d}
                  fill={on ? (i % 2 ? '#012974' : '#DFA421') : '#FFFFFF'}
                  stroke="#012974"
                  strokeOpacity={on ? 0 : 0.35}
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                  style={{ transition: 'fill 0.5s ease' }}
                />
                <circle r={g.r * 0.62} fill={on ? 'rgba(255,255,255,0.14)' : 'url(#gear-hatch)'} />
                {[0, 1, 2, 3, 4].map((k) => {
                  const a = (k / 5) * Math.PI * 2;
                  return (
                    <circle
                      key={k}
                      cx={Math.cos(a) * g.r * 0.42}
                      cy={Math.sin(a) * g.r * 0.42}
                      r={g.r * 0.1}
                      fill={on ? 'rgba(255,255,255,0.35)' : '#FBF8F1'}
                      stroke="#012974"
                      strokeOpacity="0.2"
                    />
                  );
                })}
              </g>
              <circle r={g.r * 0.25} fill="#FFFFFF" stroke={on ? '#DFA421' : '#012974'} strokeOpacity={on ? 1 : 0.3} strokeWidth="2" />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                className="font-mono"
                fontSize={g.r * 0.2}
                fontWeight="700"
                fill="#012974"
              >
                {items[i]?.step}
              </text>
            </g>
          );
        })}
      </svg>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2">
        {items.map((item, i) => {
          const on = i < shownLit;
          return (
            <li
              key={item.step}
              className={`flex items-start gap-4 rounded-2xl border p-4 transition-all duration-500 ${
                on ? 'border-brand-gold/50 bg-white shadow-sheet' : 'border-brand-navy/10 bg-white/40'
              }`}
            >
              <span
                className={`mt-0.5 font-mono text-sm font-bold transition-colors duration-500 ${on ? 'text-brand-gold-deep' : 'text-brand-navy/35'}`}
              >
                {item.step}
              </span>
              <p className={`font-heading text-[17px] font-semibold leading-snug transition-colors duration-500 ${on ? 'text-brand-navy' : 'text-brand-navy/55'}`}>
                {item.text}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
