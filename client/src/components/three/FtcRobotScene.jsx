import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { C, dprFor, glProps } from './palette';
import { shadowTexture } from './shapes';

// An FTC-style competition robot: mecanum drivetrain, control hub, battery,
// linear slides, claw, webcam and distance sensors. "Explode" pulls the
// subsystems apart and labels them so parents can see what a team builds.

const PARTS = {
  drive: { dir: [0, 0, 0], label: 'Mecanum drivetrain', anchor: [0.95, 0.1, 0.75] },
  hub: { dir: [-0.15, 0.8, -0.55], label: 'Control Hub', anchor: [-0.2, 0.5, -0.45] },
  battery: { dir: [0.55, 0.5, -0.4], label: 'Battery', anchor: [0.3, 0.5, -0.55] },
  slides: { dir: [0, 0.5, -0.1], label: 'Linear slides', anchor: [-0.55, 1.1, 0.3] },
  claw: { dir: [0, 0.8, 0.45], label: 'Claw', anchor: [0.45, 0.15, 0.5] },
  camera: { dir: [0, 0.3, 0.7], label: 'Webcam · OpenCV', anchor: [0, 0.65, 0.9] },
  sensors: { dir: [0.6, 0.3, 0], label: 'Distance sensors', anchor: [0.75, 0.55, 0] },
};

const steel = <meshStandardMaterial color={C.steel} metalness={0.75} roughness={0.32} />;

function tileTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#E3E6EC';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(1, 41, 116, 0.18)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 4; i += 1) {
    const p = (i * size) / 4;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = 'destination-in';
  // A long, eased fade so the far edge of the floor never reads as a line.
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.4, 'rgba(0,0,0,0.7)');
  g.addColorStop(0.7, 'rgba(0,0,0,0.25)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Scratch vector for projecting label anchors to the screen each frame.
const anchor = new THREE.Vector3();

function MecanumWheel({ position, mirror }) {
  const rollers = useMemo(() => Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2), []);
  return (
    <group position={position}>
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.15, 0.15, 0.13, 24]} />
        <meshStandardMaterial color={C.rubber} roughness={0.6} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} rotation-z={Math.PI / 2} position={[s * 0.075, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.02, 32]} />
          <meshStandardMaterial color={C.gold} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      {rollers.map((a) => (
        <group key={a} rotation-x={a}>
          <mesh position={[0, 0.2, 0]} rotation={[0, mirror ? Math.PI / 4 : -Math.PI / 4, Math.PI / 2]}>
            <capsuleGeometry args={[0.032, 0.11, 4, 10]} />
            <meshStandardMaterial color={C.ink} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Robot({ exploded, reduced, spinRef, nudge, labels }) {
  const root = useRef(null);
  const parts = useRef({});
  const stage2 = useRef([]);
  const stage3 = useRef([]);
  const clawGroup = useRef(null);
  const fingers = useRef([]);
  const e = useRef(0);
  const { invalidate } = useThree();

  // In reduced-motion mode the canvas only redraws when asked to.
  useEffect(() => {
    invalidate();
  }, [exploded, nudge, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = exploded ? 1 : 0;
    e.current = reduced ? target : e.current + (target - e.current) * (1 - Math.exp(-dt * 5));
    const k = e.current;

    Object.entries(PARTS).forEach(([name, part]) => {
      const g = parts.current[name];
      if (g) g.position.set(part.dir[0] * k, part.dir[1] * k, part.dir[2] * k);
    });

    // The drivetrain stays on the tiles and the rest lifts off it, so the
    // camera rises and pulls back as the robot comes apart, and backs off on
    // narrow canvases so every labelled part stays in frame.
    const aspect = state.size.width / state.size.height;
    const f = Math.max(1, 0.85 / aspect) * (1 + 0.16 * k);
    state.camera.position.set(2.9 * f, 0.72 + 1.48 * f + 0.2 * k, 3.9 * f);
    state.camera.lookAt(0, 0.72 + 0.38 * k, 0);

    // Slides lift and the claw opens and closes while assembled.
    const t = state.clock.elapsedTime;
    const lift = reduced || exploded ? 0.35 : (Math.sin(t * 0.9 - Math.PI / 2) + 1) / 2;
    stage2.current.forEach((m) => m && (m.position.y = 0.75 + lift * 0.42));
    stage3.current.forEach((m) => m && (m.position.y = 0.75 + lift * 0.84));
    if (clawGroup.current) clawGroup.current.position.y = 1.22 + lift * 0.84;
    const open = reduced || exploded ? 0.2 : 0.13 + Math.max(0, Math.sin(t * 0.9 - Math.PI / 2)) * 0.11;
    fingers.current.forEach((f, i) => f && (f.position.x = (i ? 1 : -1) * open));

    // Turntable: auto-rotate gently unless someone is dragging it.
    const s = spinRef.current;
    if (!s.dragging && !reduced) s.angle += dt * 0.28;
    if (root.current) {
      root.current.rotation.y = reduced ? s.angle : root.current.rotation.y + (s.angle - root.current.rotation.y) * (1 - Math.exp(-dt * 8));
    }

    // Pin each part's label (plain DOM, outside the canvas) to its anchor.
    if (k < 0.01) return;
    state.camera.updateMatrixWorld();
    Object.entries(PARTS).forEach(([name, part]) => {
      const el = labels.current[name];
      // The claw's anchor sits in its lifting carriage, not the part group.
      const g = name === 'claw' ? clawGroup.current : parts.current[name];
      if (!el || !g) return;
      g.updateWorldMatrix(true, false);
      anchor.set(part.anchor[0], part.anchor[1], part.anchor[2]);
      g.localToWorld(anchor).project(state.camera);
      // Keep the whole pill inside the frame as the robot turns.
      const half = el.offsetWidth / 2 + 4;
      const x = THREE.MathUtils.clamp((anchor.x * 0.5 + 0.5) * state.size.width, half, state.size.width - half);
      const y = THREE.MathUtils.clamp((0.5 - anchor.y * 0.5) * state.size.height, 16, state.size.height - 16);
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    });
  });

  return (
    <group ref={root} rotation-y={0.6}>
      {/* Drivetrain */}
      <group ref={(el) => {
          parts.current.drive = el;
        }}>
        {[-1, 1].map((s) => (
          <mesh key={`rail${s}`} position={[s * 0.6, 0.27, 0]}>
            <boxGeometry args={[0.09, 0.12, 1.66]} />
            {steel}
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={`cross${s}`} position={[0, 0.27, s * 0.79]}>
            <boxGeometry args={[1.12, 0.1, 0.09]} />
            {steel}
          </mesh>
        ))}
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[1.12, 0.025, 1.5]} />
          <meshStandardMaterial color={C.navy} roughness={0.5} />
        </mesh>
        {[
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].map(([sx, sz]) => (
          <group key={`w${sx}${sz}`}>
            <MecanumWheel position={[sx * 0.76, 0.2, sz * 0.58]} mirror={sx * sz > 0} />
            <mesh position={[sx * 0.44, 0.2, sz * 0.58]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.065, 0.065, 0.24, 16]} />
              <meshStandardMaterial color={C.steelDark} metalness={0.6} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Control hub */}
      <group ref={(el) => {
          parts.current.hub = el;
        }}>
        <RoundedBox args={[0.5, 0.07, 0.34]} radius={0.02} position={[-0.2, 0.29, -0.45]}>
          <meshStandardMaterial color={C.ink} roughness={0.4} />
        </RoundedBox>
        <mesh position={[-0.02, 0.33, -0.34]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={2} toneMapped={false} />
        </mesh>
        {[-0.38, -0.3, -0.22, -0.14].map((x) => (
          <mesh key={x} position={[x, 0.33, -0.56]}>
            <boxGeometry args={[0.04, 0.02, 0.04]} />
            <meshStandardMaterial color={C.gold} metalness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Battery */}
      <group ref={(el) => {
          parts.current.battery = el;
        }}>
        <RoundedBox args={[0.36, 0.13, 0.16]} radius={0.02} position={[0.3, 0.32, -0.5]}>
          <meshStandardMaterial color="#2B3245" roughness={0.6} />
        </RoundedBox>
        <mesh position={[0.3, 0.32, -0.418]}>
          <boxGeometry args={[0.2, 0.06, 0.005]} />
          <meshStandardMaterial color={C.gold} />
        </mesh>
      </group>

      {/* Linear slides: three nested stages per side */}
      <group ref={(el) => {
          parts.current.slides = el;
        }}>
        {[-1, 1].map((s, i) => (
          <group key={s} position={[s * 0.32, 0, 0.3]}>
            <mesh position={[0, 0.75, 0]}>
              <boxGeometry args={[0.08, 0.9, 0.06]} />
              {steel}
            </mesh>
            <mesh ref={(el) => (stage2.current[i] = el)} position={[0, 0.75, 0.012]}>
              <boxGeometry args={[0.06, 0.9, 0.045]} />
              <meshStandardMaterial color={C.blue} metalness={0.3} roughness={0.4} />
            </mesh>
            <mesh ref={(el) => (stage3.current[i] = el)} position={[0, 0.75, 0.024]}>
              <boxGeometry args={[0.045, 0.9, 0.035]} />
              {steel}
            </mesh>
          </group>
        ))}
      </group>

      {/* Claw, riding on top of the slides */}
      <group ref={(el) => {
          parts.current.claw = el;
        }}>
        <group ref={clawGroup} position={[0, 1.22, 0.4]}>
          <mesh>
            <boxGeometry args={[0.74, 0.06, 0.07]} />
            <meshStandardMaterial color={C.navy} roughness={0.4} />
          </mesh>
          {[0, 1].map((i) => (
            <mesh key={i} ref={(el) => (fingers.current[i] = el)} position={[(i ? 1 : -1) * 0.2, -0.04, 0.16]}>
              <boxGeometry args={[0.05, 0.05, 0.3]} />
              <meshStandardMaterial color={C.gold} metalness={0.45} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Webcam */}
      <group ref={(el) => {
          parts.current.camera = el;
        }}>
        <RoundedBox args={[0.18, 0.1, 0.07]} radius={0.02} position={[0, 0.42, 0.86]}>
          <meshStandardMaterial color={C.ink} roughness={0.4} />
        </RoundedBox>
        <mesh position={[0, 0.42, 0.9]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.035, 0.035, 0.03, 20]} />
          <meshStandardMaterial color={C.sky} emissive={C.blue} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>

      {/* Side distance sensors */}
      <group ref={(el) => {
          parts.current.sensors = el;
        }}>
        {[-0.25, 0.25].map((z) => (
          <mesh key={z} position={[0.67, 0.33, z]}>
            <boxGeometry args={[0.03, 0.08, 0.12]} />
            <meshStandardMaterial color={C.blue} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Ground() {
  const tiles = useMemo(() => tileTexture(), []);
  const shadow = useMemo(() => shadowTexture(), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]}>
        <circleGeometry args={[3.2, 64]} />
        <meshBasicMaterial map={tiles} transparent depthWrite={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.002, 0]} scale={2.6}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

export default function FtcRobotScene({ active, reduced, exploded, spinRef, nudge }) {
  const labels = useRef({});
  return (
    <div className="relative h-full w-full">
      <Canvas
        flat
        dpr={dprFor()}
        gl={glProps}
        camera={{ position: [2.9, 2.2, 3.9], fov: 36 }}
        frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
        onCreated={({ camera }) => camera.lookAt(0, 0.72, 0)}
      >
        <hemisphereLight args={['#ffffff', '#dcd3c2', 1.15]} />
        <directionalLight position={[3, 5, 3]} intensity={2.1} />
        <directionalLight position={[-3, 2, -3]} intensity={0.8} color={C.sky} />
        <Ground />
        <Robot exploded={exploded} reduced={reduced} spinRef={spinRef} nudge={nudge} labels={labels} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {Object.entries(PARTS).map(([name, part]) => (
          <span
            key={name}
            ref={(el) => {
              labels.current[name] = el;
            }}
            className={`mono-label absolute left-0 top-0 whitespace-nowrap rounded-full border border-brand-navy/15 bg-white/95 px-2.5 py-1 text-[10px] text-brand-navy shadow-sheet transition-opacity duration-500 ${
              exploded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {part.label}
          </span>
        ))}
      </div>
    </div>
  );
}
