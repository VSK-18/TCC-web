import { lazy, useRef, useState } from 'react';
import { motion } from 'motion/react';
import SceneMount from '../three/SceneMount';
import { hasWebGL } from '../../hooks/useWebGL';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery';

const SensorScene = lazy(() => import('../three/SensorScene'));

const ARENA = 200;
const PARKED_FRONT = 60; // where the parked rover's sensor sits (cm)
const OBSTACLE_MIN = 80;
const OBSTACLE_MAX = 190;

// Flat drawing of the same arena, for browsers without WebGL.
function ArenaSketch({ obstacle, threshold }) {
  const s = 4; // px per cm
  const close = obstacle - PARKED_FRONT < threshold;
  return (
    <svg viewBox={`-10 -10 ${ARENA * s + 20} ${70 * s + 20}`} className="h-full w-full" aria-hidden="true">
      <rect x="0" y="0" width={ARENA * s} height={70 * s} fill="#fff" stroke="#012974" strokeOpacity="0.5" strokeWidth="3" />
      {Array.from({ length: 21 }, (_, i) => (
        <line key={i} x1={i * 10 * s} y1="0" x2={i * 10 * s} y2={70 * s} stroke="#1A5BC4" strokeOpacity={i % 5 ? 0.12 : 0.35} />
      ))}
      <rect x="0" y="0" width={threshold * s} height={70 * s} fill="#DFA421" opacity="0.15" />
      <rect x={(obstacle - threshold) * s} y="0" width={threshold * s} height={70 * s} fill="#DFA421" opacity="0.15" />
      <polygon
        points={`${PARKED_FRONT * s},${35 * s} ${obstacle * s},${35 * s - (obstacle - PARKED_FRONT) * s * 0.27} ${obstacle * s},${35 * s + (obstacle - PARKED_FRONT) * s * 0.27}`}
        fill={close ? '#DFA421' : '#2A7BDB'}
        opacity="0.25"
      />
      <rect x={30 * s} y={24 * s} width={30 * s} height={22 * s} rx="10" fill="#012974" />
      <rect x={58 * s} y={29 * s} width={3 * s} height={12 * s} fill="#1A5BC4" />
      <rect x={obstacle * s} y={12 * s} width={20 * s} height={46 * s} fill="#DFA421" stroke="#012974" strokeWidth="2" />
    </svg>
  );
}

function CodeLine({ n, active, children }) {
  return (
    <div
      className={`relative flex gap-4 rounded-md px-3 py-[3px] transition-colors duration-200 ${
        active ? 'bg-brand-gold/20 text-white' : 'text-white/70'
      }`}
    >
      {active && <motion.span layoutId="code-active" className="absolute inset-y-0 left-0 w-[3px] rounded bg-brand-gold" />}
      <span className="w-4 select-none text-right text-white/30">{n}</span>
      <span className="whitespace-pre">{children}</span>
    </div>
  );
}

function Slider({ id, label, hint, value, min, max, onChange, unit = 'cm' }) {
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-heading text-sm font-semibold text-brand-navy">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm font-semibold tabular-nums text-brand-primary">
          {value} {unit}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-2"
        style={{ '--fill': fill }}
        aria-describedby={`${id}-hint`}
      />
      <p id={`${id}-hint`} className="mt-1 text-[13px] text-brand-ink/55">
        {hint}
      </p>
    </div>
  );
}

export default function SensorDemo() {
  const [obstacle, setObstacle] = useState(160);
  const [threshold, setThreshold] = useState(25);
  const [liveMode, setLiveMode] = useState('drive');
  const readout = useRef(null);
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const live = !reduced && typeof window !== 'undefined' && hasWebGL();

  const parkedDistance = obstacle - PARKED_FRONT;
  const mode = live ? liveMode : parkedDistance < threshold ? 'turn' : 'drive';
  const turning = mode === 'turn';

  const moveObstacle = (cm) => setObstacle(Math.max(OBSTACLE_MIN, Math.min(OBSTACLE_MAX, cm)));

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-brand-navy/10 bg-gradient-to-b from-white to-brand-paper shadow-premium lg:col-span-8 lg:flex lg:flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-brand-navy/[0.07] px-5 py-3">
          <span className="mono-label hidden whitespace-nowrap text-brand-navy/60 sm:inline">Arena · 200 cm</span>
          <div className="ml-auto flex items-center gap-2 whitespace-nowrap" aria-live="polite">
            <span className="mono-label rounded-full bg-brand-navy px-3 py-1 text-white">
              <span className="text-white/60">distance</span>{' '}
              <span key={live ? 'live' : 'parked'} ref={readout} className="tabular-nums text-brand-gold">
                {live ? '—' : parkedDistance}
              </span>{' '}
              cm
            </span>
            <span
              className={`mono-label rounded-full px-3 py-1 transition-colors ${
                turning ? 'bg-brand-gold text-brand-ink' : 'bg-brand-primary/10 text-brand-primary'
              }`}
            >
              {turning ? 'turnAround()' : 'driveForward()'}
            </span>
          </div>
        </div>
        <SceneMount
          scene={SensorScene}
          sceneProps={{
            obstacle,
            threshold,
            live,
            readoutRef: readout,
            onMode: setLiveMode,
            onObstacle: moveObstacle,
            draggable: fine,
          }}
          label="A small rover with an ultrasonic sensor drives across a 2 metre arena towards a box, stops when the box is closer than the stop distance, turns around and drives back."
          className="h-[230px] touch-pan-y sm:h-[380px] lg:h-auto lg:min-h-[430px] lg:flex-1"
          fallback={
            <div className="flex h-full items-center p-6">
              <ArenaSketch obstacle={obstacle} threshold={threshold} />
            </div>
          }
        />
        {fine && live && (
          <p className="mono-label pointer-events-none absolute bottom-4 left-5 text-brand-navy/45">Tip · drag the gold box</p>
        )}
      </div>

      <div className="flex flex-col gap-6 lg:col-span-4">
        <div className="rounded-[1.5rem] bg-brand-ink p-5 font-mono text-[13px] leading-6 shadow-premium">
          <div className="mb-3 flex items-center justify-between">
            <span className="mono-label text-brand-secondary">rover.ino</span>
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-brand-gold" />
            </span>
          </div>
          <CodeLine n={1}>
            <span className="text-brand-secondary">void</span> loop() {'{'}
          </CodeLine>
          <CodeLine n={2}>
            {'  '}
            <span className="text-brand-secondary">int</span> distance = sonar.read();
          </CodeLine>
          <CodeLine n={3}>
            {'  '}
            <span className="text-brand-secondary">if</span> (distance {'<'}{' '}
            <span className="rounded bg-brand-gold/25 px-1 text-brand-gold">{threshold}</span>) {'{'}
          </CodeLine>
          <CodeLine n={4} active={turning}>
            {'    '}turnAround();
          </CodeLine>
          <CodeLine n={5}>{'  } '}<span className="text-brand-secondary">else</span>{' {'}</CodeLine>
          <CodeLine n={6} active={!turning}>
            {'    '}driveForward();
          </CodeLine>
          <CodeLine n={7}>{'  }'}</CodeLine>
          <CodeLine n={8}>{'}'}</CodeLine>
        </div>

        <div className="sheet flex flex-col gap-5 p-5">
          <Slider
            id="sensor-box"
            label="Where's the box?"
            hint="Distance of the box from the back wall."
            value={obstacle}
            min={OBSTACLE_MIN}
            max={OBSTACLE_MAX}
            onChange={moveObstacle}
          />
          <Slider
            id="sensor-stop"
            label="Stop distance"
            hint="The number in the if-statement. Try a big one."
            value={threshold}
            min={10}
            max={60}
            onChange={setThreshold}
          />
        </div>
      </div>
    </div>
  );
}
