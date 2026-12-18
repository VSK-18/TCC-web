import { lazy, useRef, useState } from 'react';
import { Layers, Move3d } from 'lucide-react';
import SceneMount from '../three/SceneMount';
import Illustration from './Illustration';
import { usePrefersReducedMotion } from '../../hooks/useMediaQuery';

const FtcRobotScene = lazy(() => import('../three/FtcRobotScene'));

const parts = ['Mecanum drivetrain', 'Control Hub', 'Battery', 'Linear slides', 'Claw', 'Webcam · OpenCV', 'Distance sensors'];

// The FTC robot with an explode toggle. Drag sideways (mouse or finger) to turn
// it; vertical swipes still scroll the page.
export default function FtcStage() {
  const [exploded, setExploded] = useState(false);
  const [nudge, setNudge] = useState(0);
  const spin = useRef({ angle: 0.6, dragging: false, x: 0 });
  const reduced = usePrefersReducedMotion();

  const onDown = (e) => {
    spin.current.dragging = true;
    spin.current.x = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!spin.current.dragging) return;
    spin.current.angle += (e.clientX - spin.current.x) * 0.012;
    spin.current.x = e.clientX;
    if (reduced) setNudge((n) => n + 1);
  };
  const onUp = (e) => {
    spin.current.dragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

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
          sceneProps={{ exploded, spinRef: spin, nudge }}
          label={`An FTC competition robot${exploded ? ', pulled apart into its subsystems' : ''}: ${parts.join(', ')}.`}
          className="h-[360px] sm:h-[440px] lg:h-[520px]"
          fallback={<Illustration kind="robot" tone="paper" aspect="square" className="h-full w-full rounded-3xl" />}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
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
        <span className="mono-label flex items-center gap-1.5 text-brand-navy/45">
          <Move3d className="h-3.5 w-3.5" aria-hidden="true" /> Drag to turn
        </span>
      </div>
    </div>
  );
}
