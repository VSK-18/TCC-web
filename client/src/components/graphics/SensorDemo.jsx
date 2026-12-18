import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import SceneMount from '../three/SceneMount';
import { useFinePointer, usePrefersReducedMotion } from '../../hooks/useMediaQuery';
import { useNearViewport } from '../../hooks/useNearViewport';
import { BOX_MAX, BOX_MIN, CONTROLLERS, HISTORY, SENSOR_HZ, TRACK, createSim, drawScope, stepSim } from './roverSim';

const SensorScene = lazy(() => import('../three/SensorScene'));

const signed = (v, digits) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(digits)}`;

// Flat drawing of the arena, for browsers without WebGL.
function ArenaSketch() {
  return (
    <svg viewBox="0 0 400 120" className="h-full w-full p-6" aria-hidden="true">
      <rect x="0" y="80" width="400" height="10" rx="3" fill="#e4e7ec" />
      <rect x="70" y="52" width="48" height="24" rx="4" fill="#1d4396" />
      <circle cx="80" cy="80" r="7" fill="#22262e" />
      <circle cx="108" cy="80" r="7" fill="#22262e" />
      <rect x="118" y="56" width="4" height="12" fill="#1f57b8" />
      <path d="M126 62 q10 -14 0 -28 M134 64 q14 -18 0 -36" fill="none" stroke="#2A7BDB" strokeWidth="2" opacity="0.5" />
      <rect x="250" y="20" width="60" height="60" fill="#c99a63" />
      <line x1="220" y1="20" x2="220" y2="90" stroke="#DFA421" strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
}

function Segmented({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Controller" className="inline-flex flex-wrap gap-1 rounded-full bg-brand-paper p-1 ring-1 ring-brand-navy/10">
      {Object.entries(CONTROLLERS).map(([id, c]) => {
        const on = id === value;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(id)}
            className={`relative min-h-[36px] rounded-full px-3.5 font-heading text-[13px] font-semibold transition-colors ${
              on ? 'text-white' : 'text-brand-navy/65 hover:text-brand-navy'
            }`}
          >
            {on && <motion.span layoutId="controller" className="absolute inset-0 rounded-full bg-brand-navy" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Slider({ id, label, hint, value, min, max, step = 1, onChange, format, disabled = false }) {
  const fill = `${((value - min) / (max - min)) * 100}%`;
  return (
    <div className={disabled ? 'opacity-45' : undefined}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-heading text-sm font-semibold text-brand-navy">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm font-semibold tabular-nums text-brand-primary">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-1.5 disabled:cursor-not-allowed"
        style={{ '--fill': fill }}
        aria-describedby={`${id}-hint`}
      />
      <p id={`${id}-hint`} className="mt-0.5 text-[12.5px] leading-snug text-brand-ink/55">
        {hint}
      </p>
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group inline-flex min-h-[40px] items-center gap-2.5 rounded-full bg-white px-3 font-heading text-[13px] font-semibold text-brand-navy ring-1 ring-brand-navy/10 transition hover:ring-brand-navy/25"
    >
      <span className={`relative h-5 w-9 rounded-full transition-colors ${checked ? 'bg-brand-primary' : 'bg-brand-navy/15'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
      </span>
      {label}
    </button>
  );
}

// A line of the sketch. `lineRef` lets the loop light the branch that ran.
function Ln({ children, lineRef }) {
  return (
    <div
      ref={lineRef}
      data-on="false"
      className="relative flex gap-3 rounded-md px-2.5 py-[2px] text-white/75 transition-colors duration-150 [counter-increment:line] data-[on=true]:bg-brand-gold/20 data-[on=true]:text-white"
    >
      <span className="w-4 shrink-0 select-none text-right text-white/25 before:content-[counter(line)]" aria-hidden="true" />
      <span className="whitespace-pre">{children}</span>
    </div>
  );
}

// A number the loop keeps up to date, a few times a second.
function LiveVal({ name, liveRef, className = 'text-brand-gold' }) {
  return (
    <span
      ref={(el) => {
        liveRef.current[name] = el;
      }}
      className={className}
    />
  );
}

const K = ({ children }) => <span className="text-brand-secondary">{children}</span>;
const Cm = ({ children }) => <span className="text-white/35">{children}</span>;

function Code({ mode, target, kp, kd, filter, liveRef, linesRef }) {
  const num = (v) => <span className="rounded bg-brand-gold/20 px-1 text-brand-gold">{v}</span>;
  return (
    <div className="overflow-x-auto font-mono text-[11px] leading-[1.5rem] [counter-reset:line]">
      <Ln>
        <K>const float</K> TARGET = {num(target)}; <Cm>{'// cm'}</Cm>
      </Ln>
      {mode === 'bang' ? (
        <Ln>
          <K>const float</K> POWER = 0.6;
        </Ln>
      ) : (
        <Ln>
          <K>const float</K> KP = {num(kp.toFixed(3))}{mode === 'pd' ? <>, KD = {num(kd.toFixed(3))}</> : null};
        </Ln>
      )}
      <Ln> </Ln>
      <Ln>
        <K>void</K> loop() {'{'} <Cm>{`// ${SENSOR_HZ}× a second`}</Cm>
      </Ln>
      <Ln>
        {'  '}
        <K>float</K> d = {filter ? 'smooth(readCm())' : 'readCm()'}; <Cm>{'// '}</Cm>
        <LiveVal name="d" liveRef={liveRef} />
      </Ln>
      <Ln>
        {'  '}
        <K>float</K> error = d - TARGET; <Cm>{'// '}</Cm>
        <LiveVal name="err" liveRef={liveRef} />
      </Ln>
      {mode === 'bang' && (
        <>
          <Ln
            lineRef={(el) => {
              linesRef.current.fwd = el;
            }}
          >
            {'  '}
            <K>if</K> (error {'>'} 0) drive(+POWER); <Cm>{'// close in'}</Cm>
          </Ln>
          <Ln
            lineRef={(el) => {
              linesRef.current.back = el;
            }}
          >
            {'  '}
            <K>else</K>{'           '}drive(-POWER); <Cm>{'// back off'}</Cm>
          </Ln>
        </>
      )}
      {mode === 'p' && (
        <>
          <Ln>
            {'  '}
            <K>float</K> power = KP * error; <Cm>{'// '}</Cm>
            <LiveVal name="pow" liveRef={liveRef} />
          </Ln>
          <Ln>{'  '}drive(constrain(power, -1, 1));</Ln>
        </>
      )}
      {mode === 'pd' && (
        <>
          <Ln>
            {'  '}
            <K>float</K> rate = (error - last) / DT; <Cm>{'// '}</Cm>
            <LiveVal name="rate" liveRef={liveRef} />
          </Ln>
          <Ln>
            {'  '}
            <K>float</K> power = KP*error + KD*rate; <Cm>{'//'}</Cm>
            <LiveVal name="pow" liveRef={liveRef} />
          </Ln>
          <Ln>{'  '}last = error;</Ln>
          <Ln>{'  '}drive(constrain(power, -1, 1));</Ln>
        </>
      )}
      <Ln>{'}'}</Ln>
      <Ln> </Ln>
      <Ln>
        <K>float</K> readCm() {'{'}
      </Ln>
      <Ln>
        {'  '}pulse(TRIG, 10); <Cm>{'// 10 µs chirp'}</Cm>
      </Ln>
      <Ln>
        {'  '}
        <K>long</K> us = pulseIn(ECHO, HIGH); <Cm>{'// '}</Cm>
        <LiveVal name="echo" liveRef={liveRef} />
      </Ln>
      <Ln>
        {'  '}
        <K>return</K> us * 0.0343 / 2; <Cm>{'// there and back'}</Cm>
      </Ln>
      <Ln>{'}'}</Ln>
    </div>
  );
}

// The control-loop lab: a rover holds its distance from a box, with three
// controllers to compare, gains to tune, and a scope to read the result.
export default function SensorDemo() {
  const reduced = usePrefersReducedMotion();
  const fine = useFinePointer();
  const [mode, setMode] = useState('pd');
  const [target, setTarget] = useState(30);
  const [kp, setKp] = useState(0.05);
  const [kd, setKd] = useState(0.012);
  const [noise, setNoise] = useState(true);
  const [filter, setFilter] = useState(true);
  const [moving, setMoving] = useState(true);
  const [boxBase, setBoxBase] = useState(140);
  const [running, setRunning] = useState(!reduced);

  const root = useRef(null);
  const { visible } = useNearViewport(root, '0px');
  const simRef = useRef(null);
  if (simRef.current === null) simRef.current = createSim();
  const scope = useRef(null);
  const scopeSize = useRef({ w: 0, h: 0 });
  const live = useRef({});
  const lines = useRef({});

  useEffect(() => {
    Object.assign(simRef.current.params, { mode, target, kp, kd, noise, filter, moving });
  }, [mode, target, kp, kd, noise, filter, moving]);
  useEffect(() => {
    simRef.current.boxBase = boxBase;
  }, [boxBase]);

  const paint = useCallback(() => {
    const canvas = scope.current;
    const { w, h } = scopeSize.current;
    if (canvas && w > 0) drawScope(canvas.getContext('2d'), simRef.current, w, h);
  }, []);

  const paintText = useCallback(() => {
    const s = simRef.current;
    const el = live.current;
    const set = (key, text) => {
      if (el[key]) el[key].textContent = text;
    };
    set('d', s.measured.toFixed(1));
    set('err', signed(s.error, 1));
    set('pow', signed(s.u, 2));
    set('rate', signed(s.dErr, 1));
    set('echo', `${s.echo} µs`);
    set('chipD', `${s.measured.toFixed(1)} cm`);
    set('chipE', `${signed(s.error, 1)} cm`);
    set('chipU', signed(s.u, 2));
    if (lines.current.fwd) lines.current.fwd.dataset.on = String(s.params.mode === 'bang' && s.branch === 1);
    if (lines.current.back) lines.current.back.dataset.on = String(s.params.mode === 'bang' && s.branch === 2);
  }, []);

  // Size the scope's canvas to its box, sharp on high-density screens.
  useEffect(() => {
    const canvas = scope.current;
    if (!canvas) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      scopeSize.current = { w: width, h: height };
      paint();
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [paint]);

  // The loop: step the model, redraw the scope, refresh the numbers a few times a second.
  useEffect(() => {
    paintText();
    paint();
    if (!running || !visible) return undefined;
    let raf = 0;
    let last = performance.now();
    let lastText = 0;
    const tick = (now) => {
      stepSim(simRef.current, Math.min(0.05, (now - last) / 1000));
      last = now;
      paint();
      if (now - lastText > 90) {
        lastText = now;
        paintText();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, visible, paint, paintText, mode]);

  const reset = () => {
    const fresh = createSim();
    Object.assign(fresh.params, { mode, target, kp, kd, noise, filter, moving });
    fresh.boxBase = boxBase;
    fresh.box = boxBase;
    Object.assign(simRef.current, fresh);
    paint();
    paintText();
  };

  const onBoxDrag = useCallback((cm) => {
    const clamped = Math.round(Math.max(BOX_MIN, Math.min(BOX_MAX, cm)));
    simRef.current.boxBase = clamped;
    setBoxBase(clamped);
  }, []);

  return (
    <div ref={root} className="flex flex-col gap-5">
      <div className="overflow-hidden rounded-[1.75rem] border border-brand-navy/10 bg-white shadow-premium">
        {/* Header: controller, and what the robot sees right now */}
        <div className="flex flex-col gap-3 border-b border-brand-navy/[0.07] px-4 py-3 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <Segmented value={mode} onChange={setMode} />
          <div className="flex flex-wrap items-center gap-1.5" aria-hidden="true">
            <span className="mono-label rounded-full bg-brand-navy px-2.5 py-1 text-[10px] text-white">
              <span className="text-white/55">sensor </span>
              <LiveVal name="chipD" liveRef={live} className="tabular-nums text-brand-gold" />
            </span>
            <span className="mono-label rounded-full bg-brand-paper px-2.5 py-1 text-[10px] text-brand-navy ring-1 ring-brand-navy/10">
              <span className="text-brand-navy/50">error </span>
              <LiveVal name="chipE" liveRef={live} className="tabular-nums" />
            </span>
            <span className="mono-label rounded-full bg-brand-paper px-2.5 py-1 text-[10px] text-brand-navy ring-1 ring-brand-navy/10">
              <span className="text-brand-navy/50">power </span>
              <LiveVal name="chipU" liveRef={live} className="tabular-nums" />
            </span>
          </div>
        </div>
        <p className="border-b border-brand-navy/[0.07] bg-brand-paper/60 px-4 py-2.5 text-[14px] leading-relaxed text-brand-ink/70 sm:px-5">
          <strong className="font-heading font-semibold text-brand-navy">{CONTROLLERS[mode].label}.</strong> {CONTROLLERS[mode].note}
        </p>

        <div className="grid lg:grid-cols-12">
          <div className="lg:col-span-8 lg:border-r lg:border-brand-navy/[0.07]">
            <div className="relative">
              <SceneMount
                scene={SensorScene}
                sceneProps={{ simRef, onBoxDrag, draggable: fine }}
                label={`A two-wheel rover with an ultrasonic sensor holds a ${target} cm gap to a cardboard box on a ${TRACK / 100} metre mat, using ${CONTROLLERS[mode].label}.`}
                className="h-[250px] touch-pan-y sm:h-[320px] lg:h-[340px]"
                fallback={<ArenaSketch />}
              />
              {fine && <p className="mono-label pointer-events-none absolute left-4 top-3 text-[10px] text-brand-navy/40">Drag the box</p>}
            </div>
            <div className="border-t border-brand-navy/[0.07] px-3 pb-3 pt-2 sm:px-4">
              <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-brand-ink/60">
                <span className="mono-label text-[10px] text-brand-navy/50">Scope · last {HISTORY} s</span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded bg-brand-primary" /> real distance
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2A7BDB]/60" /> sensor reading
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-0 w-4 border-t-2 border-dashed border-brand-gold" /> target
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-4 rounded-sm bg-brand-navy/25" /> motor power
                </span>
              </div>
              <canvas
                ref={scope}
                className="block h-[150px] w-full sm:h-[170px]"
                role="img"
                aria-label="Scope: the gap to the box over the last ten seconds against the target, and the motor power underneath."
              />
            </div>
          </div>
          <div className="bg-brand-ink p-3 sm:p-4 lg:col-span-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="mono-label text-[10px] text-brand-secondary">rover.ino</span>
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                <span className={`h-2.5 w-2.5 rounded-full ${running ? 'bg-[#2fd27a]' : 'bg-brand-gold'}`} />
              </span>
            </div>
            <Code mode={mode} target={target} kp={kp} kd={kd} filter={filter} liveRef={live} linesRef={lines} />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="sheet grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <Slider id="ctl-target" label="Target gap" hint="The distance the rover tries to hold." value={target} min={15} max={70} onChange={setTarget} format={(v) => `${v} cm`} />
        <Slider
          id="ctl-kp"
          label="KP, proportional gain"
          hint={mode === 'bang' ? 'Not used by if / else.' : 'Power per cm of error. Push it up to see overshoot.'}
          value={kp}
          min={0.01}
          max={0.2}
          step={0.005}
          onChange={setKp}
          format={(v) => v.toFixed(3)}
          disabled={mode === 'bang'}
        />
        <Slider
          id="ctl-kd"
          label="KD, derivative gain"
          hint={mode === 'pd' ? 'Braking on the rate of change. Zero turns PD back into P.' : 'Only used by PD control.'}
          value={kd}
          min={0}
          max={0.04}
          step={0.002}
          onChange={setKd}
          format={(v) => v.toFixed(3)}
          disabled={mode !== 'pd'}
        />
        <Slider id="ctl-box" label="Box position" hint={moving ? 'The middle of its drift.' : 'Where the box sits.'} value={boxBase} min={BOX_MIN} max={BOX_MAX} onChange={setBoxBase} format={(v) => `${v} cm`} />
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-4">
          <Toggle label="Box drifts" checked={moving} onChange={setMoving} />
          <Toggle label="Sensor noise" checked={noise} onChange={setNoise} />
          <Toggle label="Filter readings" checked={filter} onChange={setFilter} />
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-brand-navy px-4 font-heading text-[13px] font-semibold text-white transition hover:-translate-y-0.5"
          >
            {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
            {running ? 'Pause' : 'Run'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-4 font-heading text-[13px] font-semibold text-brand-navy ring-1 ring-brand-navy/10 transition hover:-translate-y-0.5 hover:ring-brand-navy/25"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
