import { lazy, useCallback, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUp, Layers, Move3d, Play } from 'lucide-react';
import SceneMount from '../three/SceneMount';
import Illustration from './Illustration';
import { CYCLE_STEPS, DRIVE, MODE_VIEW } from '../three/ftcRobot';

const FtcRobotScene = lazy(() => import('../three/FtcRobotScene'));

const MODES = [
  { id: 'explore', label: 'Explore' },
  { id: 'drive', label: 'Drive' },
  { id: 'score', label: 'Score' },
];
const DRIVES = [
  { id: 'forward', label: 'Forward' },
  { id: 'strafe', label: 'Strafe right' },
  { id: 'turn', label: 'Turn on the spot' },
];
const WHEEL_NAMES = { fl: 'Front left', fr: 'Front right', bl: 'Back left', br: 'Back right' };
const SUBSYSTEMS = 'mecanum drivetrain, odometry pods, Control and Expansion Hubs, battery, viper slides, arm with wrist and claw, active intake, camera and distance sensors';

function Segmented({ options, value, onChange, label, layoutId, dark = false }) {
  return (
    <div role="radiogroup" aria-label={label} className={`inline-flex flex-wrap gap-1 rounded-full p-1 ${dark ? 'bg-brand-navy' : 'bg-white ring-1 ring-brand-navy/10'}`}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`relative min-h-[40px] rounded-full px-4 font-heading text-sm font-semibold transition-colors ${
              on ? (dark ? 'text-brand-ink' : 'text-white') : dark ? 'text-white/70 hover:text-white' : 'text-brand-navy/65 hover:text-brand-navy'
            }`}
          >
            {on && (
              <motion.span
                layoutId={layoutId}
                className={`absolute inset-0 rounded-full ${dark ? 'bg-brand-gold' : 'bg-brand-navy'}`}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// The four wheels seen from above, with the way each one spins.
function WheelMap({ drive }) {
  const powers = DRIVE[drive].wheels;
  return (
    <div className="grid w-[9.5rem] shrink-0 grid-cols-2 gap-x-10 gap-y-3 rounded-2xl border border-brand-navy/10 bg-white p-3 shadow-sheet" aria-label="Wheel directions, seen from above with the front at the top">
      {['fl', 'fr', 'bl', 'br'].map((w) => {
        const p = powers[w];
        const Arrow = p > 0 ? ArrowUp : ArrowDown;
        return (
          <div key={w} className="flex flex-col items-center gap-1" title={WHEEL_NAMES[w]}>
            <span className={`flex h-9 w-6 items-center justify-center rounded-md ${p > 0 ? 'bg-brand-primary text-white' : 'bg-brand-gold text-brand-ink'}`}>
              <Arrow className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="mono-label text-[10px] text-brand-navy/60">
              {w.toUpperCase()} {p > 0 ? '+1' : '−1'}
            </span>
            <span className="sr-only">
              {WHEEL_NAMES[w]} {p > 0 ? 'forward' : 'backward'}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// The FTC robot with three ways in: pull it apart, drive it, or watch a scoring
// cycle. Drag sideways (mouse or finger) to turn it; vertical swipes still scroll.
export default function FtcStage() {
  const [mode, setMode] = useState('explore');
  const [exploded, setExploded] = useState(false);
  const [drive, setDrive] = useState('forward');
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState('');
  const spin = useRef({ angle: MODE_VIEW.explore, dragging: false, x: 0, target: null });
  const onPhase = useCallback((p) => setPhase(p), []);

  const chooseMode = (next) => {
    setMode(next);
    spin.current.target = MODE_VIEW[next];
  };
  const onDown = (e) => {
    spin.current.dragging = true;
    spin.current.target = null;
    spin.current.x = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!spin.current.dragging) return;
    spin.current.angle += (e.clientX - spin.current.x) * 0.012;
    spin.current.x = e.clientX;
  };
  const onUp = (e) => {
    spin.current.dragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const label =
    mode === 'drive'
      ? `An FTC robot driving on mecanum wheels: ${DRIVES.find((d) => d.id === drive).label.toLowerCase()}.`
      : mode === 'score'
        ? 'An FTC robot running a scoring cycle: intake, transfer, lift on viper slides, score and reset.'
        : `An FTC competition robot${exploded ? ', pulled apart into its subsystems' : ''}: ${SUBSYSTEMS}.`;

  return (
    <div className="relative">
      <div
        className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <SceneMount
          scene={FtcRobotScene}
          sceneProps={{ mode, exploded, drive, cycle, spinRef: spin, onPhase }}
          label={label}
          className="h-[380px] sm:h-[460px] lg:h-[540px]"
          fallback={<Illustration kind="robot" tone="paper" aspect="square" className="h-full w-full rounded-3xl" />}
        />
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Segmented options={MODES} value={mode} onChange={chooseMode} label="What to show" layoutId="ftc-mode" />
        <span className="mono-label hidden items-center gap-1.5 text-brand-navy/45 sm:flex">
          <Move3d className="h-3.5 w-3.5" aria-hidden="true" /> Drag to turn
        </span>
      </div>

      <div className="mx-auto mt-4 min-h-[8.5rem] max-w-xl" aria-live="polite">
        {mode === 'explore' && (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="text-[15px] leading-relaxed text-brand-ink/70">
              Nine subsystems packed inside an 18-inch cube. Pull it apart to see what a team designs, machines and wires
              over a season.
            </p>
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              aria-pressed={exploded}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 font-heading text-sm font-semibold shadow-sheet transition hover:-translate-y-0.5 ${
                exploded ? 'bg-brand-gold text-brand-ink' : 'bg-brand-navy text-white'
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              {exploded ? 'Assemble the robot' : 'Explode the robot'}
            </button>
          </div>
        )}

        {mode === 'drive' && (
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <WheelMap drive={drive} />
            <div className="flex flex-col items-center gap-3 sm:items-start">
              <Segmented options={DRIVES} value={drive} onChange={setDrive} label="Drive command" layoutId="ftc-drive" dark />
              <p className="text-center text-[14.5px] leading-relaxed text-brand-ink/70 sm:text-left">
                Each mecanum wheel pushes the floor at 45° (the gold arrows). Spin the four wheels in the directions on the
                left and those pushes add up to {drive === 'forward' ? 'straight ahead' : drive === 'strafe' ? 'sliding sideways with no turn' : 'a spin on the spot'}.
              </p>
            </div>
          </div>
        )}

        {mode === 'score' && (
          <div className="flex flex-col items-center gap-3">
            <ol className="flex flex-wrap justify-center gap-1.5">
              {CYCLE_STEPS.map((step, i) => {
                const on = step.id === phase;
                return (
                  <li
                    key={step.id}
                    className={`mono-label flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] transition-colors duration-300 ${
                      on ? 'bg-brand-navy text-white' : 'bg-white text-brand-navy/55 ring-1 ring-brand-navy/10'
                    }`}
                    aria-current={on ? 'step' : undefined}
                  >
                    <span className={on ? 'text-brand-gold' : ''}>{String(i + 1).padStart(2, '0')}</span> {step.label}
                  </li>
                );
              })}
            </ol>
            <p className="min-h-[3rem] text-center text-[15px] leading-relaxed text-brand-ink/70">
              {CYCLE_STEPS.find((s) => s.id === phase)?.desc ?? 'One cycle, looped: pick up a game piece, lift it and score it.'}
            </p>
            <button
              type="button"
              onClick={() => setCycle((c) => c + 1)}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-brand-navy/15 bg-white px-4 font-heading text-sm font-semibold text-brand-navy shadow-sheet transition hover:-translate-y-0.5 hover:border-brand-gold"
            >
              <Play className="h-4 w-4 text-brand-gold-deep" aria-hidden="true" /> Run it from the start
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
