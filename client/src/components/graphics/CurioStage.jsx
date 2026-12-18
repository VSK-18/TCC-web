import { lazy, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Hand } from 'lucide-react';
import SceneMount from '../three/SceneMount';
import CurioIllustration from './CurioIllustration';

const CurioScene = lazy(() => import('../three/CurioScene'));

const greetings = [
  "Hi! I'm Curio. Click me again!",
  'Curiosity leads to exploration.',
  'I was built with sensors, motors and code.',
  'Every robot starts with a question.',
  'Be Curious.',
];

function Callout({ className, label, children }) {
  return (
    <div className={`pointer-events-none absolute hidden items-center gap-2 xl:flex ${className}`}>
      {children}
      <span className="mono-label whitespace-nowrap rounded-full border border-brand-navy/10 bg-white/80 px-2.5 py-1 text-[10px] text-brand-navy backdrop-blur">
        {label}
      </span>
    </div>
  );
}

// The hero robot plus its speech bubble, callouts and an accessible "Say hi" button.
export default function CurioStage() {
  const [wave, setWave] = useState(0);
  const [line, setLine] = useState(-1);

  const greet = () => {
    setWave((w) => w + 1);
    setLine((l) => (l + 1) % greetings.length);
  };

  return (
    <div className="relative">
      <SceneMount
        scene={CurioScene}
        sceneProps={{ wave, onPoke: greet }}
        label="Curio, The Curious Creators' lab robot: a friendly robot with a gold lightbulb antenna and the C logo on its chest."
        className="h-[360px] sm:h-[440px] lg:h-[560px]"
        fallback={<CurioIllustration className="mx-auto h-full w-auto py-6" />}
      />

      <AnimatePresence mode="wait">
        {line >= 0 && (
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 8, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="absolute left-1/2 top-2 max-w-[16rem] -translate-x-1/2 rounded-2xl rounded-bl-sm border border-brand-navy/10 bg-white px-4 py-2.5 text-center font-heading text-sm font-semibold text-brand-navy shadow-premium sm:left-[58%] lg:top-6"
            aria-live="polite"
          >
            {greetings[line]}
          </motion.p>
        )}
      </AnimatePresence>

      <Callout className="left-0 top-[18%]" label="Antenna · the spark of an idea">
        <span className="h-px w-16 bg-brand-navy/25" />
      </Callout>
      <Callout className="right-0 top-[52%] flex-row-reverse" label="Chest · the C in Creators">
        <span className="h-px w-14 bg-brand-navy/25" />
      </Callout>
      <Callout className="bottom-[13%] left-[4%]" label="Drive · built, wired, coded">
        <span className="h-px w-10 bg-brand-navy/25" />
      </Callout>

      <div className="mt-2 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={greet}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-brand-navy/15 bg-white px-4 font-heading text-sm font-semibold text-brand-navy shadow-sheet transition hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-premium"
        >
          <Hand className="h-4 w-4 text-brand-gold-deep" aria-hidden="true" /> Say hi to Curio
        </button>
        <span className="mono-label hidden text-brand-ink/45 sm:inline">FIG. 01 · Curio, our lab robot</span>
      </div>
    </div>
  );
}
