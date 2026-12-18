import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Edges, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { C, dprFor, glProps } from './palette';

// The home page sensor demo: a rover with an ultrasonic sensor patrols a 200 cm
// arena. Each frame it reads the distance ahead and runs
//   if (distance < stop) turnAround(); else driveForward();
// Positions are worked out in centimetres and drawn at 40 cm per world unit.

export const ARENA_CM = 200;
export const ROVER_HALF = 15;
const DEPTH_CM = 70;
const SPEED = 42; // cm per second
const TURN_TIME = 0.9;
const toU = (cm) => (cm - ARENA_CM / 2) / 40;
const len = (cm) => cm / 40;

function floorTexture() {
  const px = 6; // pixels per cm
  const w = ARENA_CM * px;
  const h = DEPTH_CM * px;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  for (let cm = 0; cm <= ARENA_CM; cm += 10) {
    const x = cm * px + 0.5;
    ctx.strokeStyle = cm % 50 === 0 ? 'rgba(26, 91, 196, 0.45)' : 'rgba(26, 91, 196, 0.16)';
    ctx.lineWidth = cm % 50 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let cm = 0; cm <= DEPTH_CM; cm += 10) {
    const y = cm * px + 0.5;
    ctx.strokeStyle = 'rgba(26, 91, 196, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(1, 41, 116, 0.55)';
  ctx.font = '600 26px ui-monospace, Menlo, Consolas, monospace';
  ctx.textBaseline = 'bottom';
  for (let cm = 50; cm < ARENA_CM; cm += 50) {
    ctx.fillText(`${cm} cm`, cm * px + 8, h - 10);
  }
  ctx.strokeStyle = 'rgba(1, 41, 116, 0.6)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function beamGeometry() {
  // A cone with its tip at the origin, opening along +x (15° half-angle).
  const g = new THREE.ConeGeometry(Math.tan((15 * Math.PI) / 180), 1, 32, 1, true);
  g.translate(0, -0.5, 0);
  g.rotateZ(Math.PI / 2);
  return g;
}

function Rover({ roverRef, wheelsRef, ledRef, beamRef, beamMatRef, ringRef }) {
  const beamGeo = useMemo(() => beamGeometry(), []);
  const body = <meshStandardMaterial color={C.navy} roughness={0.45} metalness={0.15} />;
  return (
    <group ref={roverRef}>
      <RoundedBox args={[len(30), len(9), len(22)]} radius={0.04} smoothness={3} position={[0, len(10), 0]}>
        {body}
      </RoundedBox>
      <RoundedBox args={[len(20), len(4), len(16)]} radius={0.03} smoothness={3} position={[-len(2), len(16), 0]}>
        <meshStandardMaterial color={C.shell} roughness={0.4} />
      </RoundedBox>
      {/* Status LED: sky while driving, gold while turning */}
      <mesh ref={ledRef} position={[-len(6), len(19.5), 0]}>
        <sphereGeometry args={[len(2.2), 16, 16]} />
        <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      {/* HC-SR04 ultrasonic sensor: a blue board with two "eyes" */}
      <group position={[len(15.5), len(12), 0]}>
        <mesh>
          <boxGeometry args={[len(1), len(5.5), len(12)]} />
          <meshStandardMaterial color={C.blue} roughness={0.5} />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[len(1.4), 0, s * len(3.2)]} rotation-z={-Math.PI / 2}>
            <mesh>
              <cylinderGeometry args={[len(2.2), len(2.2), len(2.4), 24]} />
              <meshStandardMaterial color={C.steel} metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[0, len(1.25), 0]}>
              <cylinderGeometry args={[len(1.7), len(1.7), len(0.2), 24]} />
              <meshStandardMaterial color={C.ink} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Wheels */}
      {[
        [len(9), len(12.5)],
        [len(9), -len(12.5)],
        [-len(9), len(12.5)],
        [-len(9), -len(12.5)],
      ].map(([x, z], i) => (
        <group key={i} position={[x, len(4.5), z]} ref={(el) => (wheelsRef.current[i] = el)}>
          <mesh rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[len(4.5), len(4.5), len(3), 24]} />
            <meshStandardMaterial color={C.rubber} roughness={0.85} />
          </mesh>
          <mesh rotation-x={Math.PI / 2} position={[0, 0, Math.sign(z) * len(1.6)]}>
            <cylinderGeometry args={[len(2), len(2), len(0.3), 6]} />
            <meshStandardMaterial color={C.gold} metalness={0.4} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Sensor beam and the "ping" travelling along it */}
      <mesh ref={beamRef} geometry={beamGeo} position={[len(17), len(12), 0]}>
        <meshBasicMaterial ref={beamMatRef} color={C.blueLight} transparent opacity={0.2} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ringRef} position={[len(17), len(12), 0]} rotation-y={Math.PI / 2}>
        <ringGeometry args={[0.9, 1, 40]} />
        <meshBasicMaterial color={C.sky} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Arena({ obstacle, threshold, reduced, live, readoutRef, onMode, onObstacle, draggable }) {
  const rover = useRef(null);
  const wheels = useRef([]);
  const led = useRef(null);
  const beam = useRef(null);
  const ring = useRef(null);
  const obstacleRef = useRef(null);
  const zoneFront = useRef(null);
  const zoneBack = useRef(null);
  const sim = useRef({ x: 45, dir: 1, angle: 0, mode: 'drive', turnT: 0, from: 0, lastMode: '', lastText: '' });
  const drag = useRef({ active: false, offset: 0 });
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -len(15)), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const floor = useMemo(() => floorTexture(), []);
  const beamMat = useRef(null);
  const { invalidate } = useThree();

  useEffect(() => {
    invalidate();
  }, [obstacle, threshold, reduced, invalidate]);

  useFrame((state, rawDelta) => {
    const s = sim.current;
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (reduced) {
      // Parked: the rover faces the box and shows what it would decide.
      s.x = 45;
      s.dir = 1;
      s.angle = 0;
      s.mode = 'drive';
    } else if (s.mode === 'drive') {
      const front = s.x + ROVER_HALF * s.dir;
      const d = s.dir > 0 ? obstacle - front : front;
      if (d < threshold) {
        s.mode = 'turn';
        s.turnT = 0;
        s.from = s.angle;
      } else {
        const step = SPEED * dt * s.dir;
        s.x += step;
        wheels.current.forEach((w) => {
          if (w) w.rotation.z -= len(step) / len(4.5);
        });
      }
    } else {
      s.turnT += dt;
      const k = Math.min(1, s.turnT / TURN_TIME);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      s.angle = s.from + Math.PI * e;
      wheels.current.forEach((w, i) => {
        if (w) w.rotation.z += (i % 2 === 0 ? -1 : 1) * dt * 4;
      });
      if (k >= 1) {
        s.dir *= -1;
        s.angle = s.dir > 0 ? 0 : Math.PI;
        s.mode = 'drive';
      }
    }

    // Keep the rover inside the arena if the box is moved onto it.
    s.x = THREE.MathUtils.clamp(s.x, ROVER_HALF + 1, obstacle - ROVER_HALF - 1);

    const facing = Math.cos(s.angle) >= 0 ? 1 : -1;
    const front = s.x + ROVER_HALF * facing;
    const dist = Math.max(0, facing > 0 ? obstacle - front : front);
    const close = dist < threshold;

    if (rover.current) {
      rover.current.position.set(toU(s.x), 0, 0);
      rover.current.rotation.y = s.angle;
    }
    const beamLen = Math.max(len(dist), 0.02);
    if (beam.current) beam.current.scale.setScalar(beamLen - len(2));
    if (beamMat.current) {
      beamMat.current.color.set(close ? C.gold : C.blueLight);
      beamMat.current.opacity = close ? 0.32 : 0.2;
    }
    if (ring.current) {
      const phase = reduced ? 0.6 : (t * 1.6) % 1;
      const along = beamLen * phase;
      ring.current.position.x = len(17) + along;
      const r = Math.max(0.02, along * Math.tan((15 * Math.PI) / 180));
      ring.current.scale.setScalar(r);
      ring.current.material.opacity = (1 - phase) * 0.7;
      ring.current.material.color.set(close ? C.gold : C.sky);
    }
    if (led.current) {
      const turning = s.mode === 'turn';
      led.current.material.color.set(turning ? C.gold : C.sky);
      led.current.material.emissive.set(turning ? C.goldGlow : C.sky);
    }
    if (obstacleRef.current) obstacleRef.current.position.x = toU(obstacle) + len(10);
    if (zoneFront.current) {
      zoneFront.current.scale.x = len(threshold);
      zoneFront.current.position.x = toU(obstacle) - len(threshold) / 2;
    }
    if (zoneBack.current) {
      zoneBack.current.scale.x = len(threshold);
      zoneBack.current.position.x = toU(0) + len(threshold) / 2;
    }

    // Live readouts outside the canvas.
    if (live) {
      const text = `${Math.round(dist)}`;
      if (text !== s.lastText && readoutRef.current) {
        readoutRef.current.textContent = text;
        s.lastText = text;
      }
      const mode = close || s.mode === 'turn' ? 'turn' : 'drive';
      if (mode !== s.lastMode) {
        s.lastMode = mode;
        onMode(mode);
      }
    }
  });

  const startDrag = (e) => {
    if (!draggable) return;
    e.stopPropagation();
    e.target.setPointerCapture?.(e.pointerId);
    if (e.ray.intersectPlane(plane, hit)) {
      drag.current = { active: true, offset: hit.x * 40 + ARENA_CM / 2 - obstacle };
    }
  };
  const moveDrag = (e) => {
    if (!drag.current.active) return;
    if (e.ray.intersectPlane(plane, hit)) {
      const cm = hit.x * 40 + ARENA_CM / 2 - drag.current.offset;
      onObstacle(Math.round(cm));
    }
  };
  const endDrag = (e) => {
    drag.current.active = false;
    e.target.releasePointerCapture?.(e.pointerId);
  };

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[len(ARENA_CM), len(DEPTH_CM)]} />
        <meshBasicMaterial map={floor} />
      </mesh>
      {/* Stop zones: where `distance < stop` becomes true */}
      <mesh ref={zoneFront} rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
        <planeGeometry args={[1, len(DEPTH_CM) - 0.04]} />
        <meshBasicMaterial color={C.gold} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      <mesh ref={zoneBack} rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
        <planeGeometry args={[1, len(DEPTH_CM) - 0.04]} />
        <meshBasicMaterial color={C.gold} transparent opacity={0.16} depthWrite={false} />
      </mesh>
      {/* Back wall */}
      <RoundedBox args={[len(4), len(24), len(DEPTH_CM)]} radius={0.02} position={[toU(0) - len(2), len(12), 0]}>
        <meshStandardMaterial color={C.navy} roughness={0.5} />
      </RoundedBox>
      {/* The box students move around */}
      <group
        ref={obstacleRef}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerOver={() => {
          if (draggable) document.body.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        <mesh position={[0, len(15), 0]}>
          <boxGeometry args={[len(20), len(30), len(46)]} />
          <meshStandardMaterial color={C.gold} roughness={0.55} />
          <Edges color={C.navy} />
        </mesh>
        <mesh position={[0, len(30.2), 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[len(12), len(30)]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} />
        </mesh>
      </group>
      <Rover roverRef={rover} wheelsRef={wheels} ledRef={led} beamRef={beam} beamMatRef={beamMat} ringRef={ring} />
    </group>
  );
}

function FitCamera() {
  const last = useRef(0);
  useFrame(({ camera, size }) => {
    const aspect = size.width / size.height;
    if (Math.abs(aspect - last.current) < 0.01) return;
    last.current = aspect;
    // Pull back on narrow screens so the whole 2 m arena stays in view.
    const k = Math.max(1, 1.75 / aspect);
    camera.position.set(0, 3.0 * k, 4.6 * k);
    camera.lookAt(0, -0.1, 0);
  });
  return null;
}

export default function SensorScene({ active, reduced, obstacle, threshold, live, readoutRef, onMode, onObstacle, draggable }) {
  return (
    <Canvas
      flat
      dpr={dprFor()}
      gl={glProps}
      camera={{ position: [0, 3, 4.6], fov: 34 }}
      frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
      onPointerMissed={() => {
        document.body.style.cursor = '';
      }}
    >
      <FitCamera />
      <hemisphereLight args={['#ffffff', '#e8dcc2', 1.2]} />
      <directionalLight position={[2, 5, 3]} intensity={1.9} />
      <directionalLight position={[-3, 2, -2]} intensity={0.6} color={C.sky} />
      <Arena
        obstacle={obstacle}
        threshold={threshold}
        reduced={reduced}
        live={live}
        readoutRef={readoutRef}
        onMode={onMode}
        onObstacle={onObstacle}
        draggable={draggable}
      />
    </Canvas>
  );
}
