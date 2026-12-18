import { lazy, useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import SceneMount from '../three/SceneMount';
import { ARM_STEPS } from '../three/armSteps';
import { useFinePointer } from '../../hooks/useMediaQuery';

const ArmScene = lazy(() => import('../three/ArmScene'));

const JOINTS = [
  ['yaw', 'Base'],
  ['shoulder', 'Shoulder'],
  ['elbow', 'Elbow'],
  ['wrist', 'Wrist'],
  ['grip', 'Grip'],
];

// Flat drawing of the bench, for browsers without WebGL.
function ArmSketch() {
  return (
    <svg viewBox="0 0 400 300" className="mx-auto h-full w-auto p-8" aria-hidden="true">
      <ellipse cx="200" cy="262" rx="170" ry="18" fill="#012974" opacity="0.06" />
      <path d="M170 258 h60 l-6 -22 h-48 z" fill="#F4F1EA" stroke="#012974" strokeOpacity="0.2" />
      <rect x="184" y="214" width="32" height="24" rx="6" fill="#F4F1EA" stroke="#012974" strokeOpacity="0.2" />
      <path d="M200 214 L238 120 L300 150" fill="none" stroke="#F4F1EA" strokeWidth="20" strokeLinecap="round" />
      <path d="M200 214 L238 120 L300 150" fill="none" stroke="#012974" strokeOpacity="0.2" strokeWidth="1.5" />
      <circle cx="200" cy="214" r="13" fill="#163a8a" />
      <circle cx="238" cy="120" r="11" fill="#163a8a" />
      <circle cx="300" cy="150" r="8" fill="#163a8a" />
      <path d="M294 160 v22 M306 160 v22" stroke="#B9C2CF" strokeWidth="5" strokeLinecap="round" />
      <rect x="270" y="236" width="90" height="22" rx="3" fill="#0f2c6b" />
      <path d="M280 247 h24 l8 -6 h20" stroke="#DFA421" strokeWidth="2" fill="none" />
      <rect x="40" y="244" width="80" height="14" rx="3" fill="#e9ecf0" stroke="#012974" strokeOpacity="0.15" />
    </svg>
  );
}

// The hero's robot arm, with a live caption of what it is doing and its joint angles.
export default function ArmStage({ hold = false }) {
  const fine = useFinePointer();
  const [step, setStep] = useState(0);
  const readout = useRef({});
  const onStep = useCallback((s) => setStep(s), []);
  const caption =
    step === -2 ? 'Following your pointer' : `${String(step + 1).padStart(2, '0')} / ${String(ARM_STEPS.length).padStart(2, '0')} · ${ARM_STEPS[step]}`;

  return (
    <div className="relative">
      <SceneMount
        scene={ArmScene}
        sceneProps={{ follow: fine, hold, readoutRef: readout, onStep }}
        label="A robot arm on a workbench picks a microcontroller, a capacitor and an LED from a parts tray, places them on a circuit board, and the board lights up."
        className="h-[340px] sm:h-[420px] lg:h-[520px]"
        fallback={<ArmSketch />}
      />

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 shadow-sheet ring-1 ring-brand-navy/10 backdrop-blur">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span className="absolute inset-0 rounded-full bg-emerald-400/70 motion-safe:animate-ping" />
          <span className="relative h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span className="mono-label text-[10px] text-brand-navy">Live · board TCC-01</span>
      </div>
      {fine && (
        <p className="mono-label pointer-events-none absolute right-3 top-4 hidden text-[10px] text-brand-navy/45 sm:block">
          Move your pointer here to take control
        </p>
      )}

      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-h-[2.25rem] overflow-hidden rounded-full bg-brand-navy px-3.5 py-2 shadow-premium" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={step}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono text-[11px] font-medium text-white"
            >
              <span className="text-brand-gold">●</span> {caption}
            </motion.p>
          </AnimatePresence>
        </div>
        <dl className="hidden gap-3 rounded-2xl bg-white/85 px-3.5 py-2 shadow-sheet ring-1 ring-brand-navy/10 backdrop-blur md:flex" aria-hidden="true">
          {JOINTS.map(([key, label]) => (
            <div key={key} className="min-w-[2.6rem]">
              <dt className="mono-label text-[9px] text-brand-navy/45">{label}</dt>
              <dd
                ref={(el) => {
                  readout.current[key] = el;
                }}
                className="font-mono text-[12px] font-semibold tabular-nums text-brand-navy"
              >
                0°
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
