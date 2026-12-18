import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Studio from './Studio';
import { C, dprFor, glProps } from './palette';
import { BOX, TRACK } from '../graphics/roverSim';

/*
 * The sensor demo's 3D view: a two-wheel-drive rover with an HC-SR04
 * ultrasonic sensor on a measuring mat, closing on a cardboard box.
 * Everything inside the scaled group is in centimetres; the physics live in
 * roverSim.js, and this only draws them: the rover and its wheels, the sonar
 * pings going out and their echoes coming back, the target line, and a
 * dimension line with the true gap.
 */

const S = 0.05; // scene units per cm
const SENSOR_Y = 6.5;
const SENSOR_FACE = 1.0; // from the rover's origin to the transducers' faces
const PING_SPEED = 520; // cm/s, slowed right down so the eye can follow it
const POOL = 8;
const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hit = new THREE.Vector3();
const anchor = new THREE.Vector3();
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// The mat: light grey, with a centimetre ruler printed along the front edge.
function matTexture() {
  const w = 2048;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e4e7ec';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#eceef2';
  ctx.fillRect(0, h * 0.22, w, h * 0.5);
  const px = (cm) => ((cm + 6) / (TRACK + 12)) * w;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, h - 110, w, 110);
  ctx.strokeStyle = C.navy;
  ctx.fillStyle = C.navy;
  ctx.textAlign = 'center';
  ctx.font = '600 30px "JetBrains Mono Variable", ui-monospace, monospace';
  for (let cm = 0; cm <= TRACK; cm += 1) {
    const x = Math.round(px(cm)) + 0.5;
    const len = cm % 50 === 0 ? 58 : cm % 10 === 0 ? 38 : cm % 5 === 0 ? 26 : 14;
    ctx.lineWidth = cm % 10 === 0 ? 3 : 1.5;
    ctx.globalAlpha = cm % 10 === 0 ? 0.85 : 0.5;
    ctx.beginPath();
    ctx.moveTo(x, h - 110);
    ctx.lineTo(x, h - 110 + len);
    ctx.stroke();
    if (cm % 50 === 0) {
      ctx.globalAlpha = 0.85;
      ctx.fillText(cm === TRACK ? `${cm} cm` : String(cm), Math.min(Math.max(x, 60), w - 70), h - 26);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

// Corrugated cardboard with a strip of parcel tape.
function cardboardTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c99a63';
  ctx.fillRect(0, 0, size, size);
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 900; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,210,0.12)' : 'rgba(90,55,20,0.1)';
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1);
  }
  ctx.fillStyle = 'rgba(232, 214, 170, 0.75)';
  ctx.fillRect(0, size * 0.44, size, size * 0.12);
  ctx.strokeStyle = 'rgba(90,55,20,0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, size - 3, size - 3);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Wheel({ spinRef, ...props }) {
  return (
    <group {...props}>
      <group ref={spinRef}>
        <mesh castShadow>
          <torusGeometry args={[2.55, 0.8, 14, 36]} />
          <meshStandardMaterial color="#22262e" roughness={0.85} />
        </mesh>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[1.95, 1.95, 2.0, 28]} />
          <meshStandardMaterial color="#c7ccd4" metalness={0.9} roughness={0.32} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 1.2, Math.sin((i / 5) * Math.PI * 2) * 1.2, 1.02]}>
            <circleGeometry args={[0.35, 14]} />
            <meshBasicMaterial color="#3a404b" />
          </mesh>
        ))}
        <mesh position-z={1.05}>
          <circleGeometry args={[0.55, 20]} />
          <meshStandardMaterial color={C.gold} metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    </group>
  );
}

function Wire({ points, color }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 24, 0.12, 6, false);
  }, [points]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
}

const SENSOR_WIRES = [
  { color: '#c8352e', points: [[-0.4, 5.9, -1.6], [-2.5, 7.6, -1.4], [-6.0, 8.9, -1.6]] },
  { color: '#1c2028', points: [[-0.4, 5.9, -0.6], [-2.6, 7.8, -0.5], [-6.2, 8.9, -0.7]] },
  { color: '#f0c43a', points: [[-0.4, 5.9, 0.4], [-2.7, 8.0, 0.4], [-6.4, 8.9, 0.2]] },
  { color: '#2fae6a', points: [[-0.4, 5.9, 1.4], [-2.8, 8.2, 1.3], [-6.6, 8.9, 1.1]] },
];

// The rover, with its origin at the sensor's board; it faces +x.
function Rover({ wheelRefs, ledRef }) {
  return (
    <group>
      {/* Chassis, a second deck on standoffs */}
      <mesh position={[-12.5, 4.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[22, 0.3, 13]} />
        <meshStandardMaterial color="#c3c9d2" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[-13, 8.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[17, 0.3, 11]} />
        <meshStandardMaterial color="#1d4396" metalness={0.55} roughness={0.35} />
      </mesh>
      {[
        [-5.5, 4.4],
        [-5.5, -4.4],
        [-20.5, 4.4],
        [-20.5, -4.4],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 6.25, z]}>
          <cylinderGeometry args={[0.3, 0.3, 3.4, 10]} />
          <meshStandardMaterial color={C.gold} metalness={0.8} roughness={0.25} />
        </mesh>
      ))}

      {/* Gearmotors and wheels */}
      {[-5.5, -19.5].map((x) =>
        [1, -1].map((side) => (
          <group key={`${x}${side}`}>
            <mesh position={[x, 3.2, side * 3.6]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[1.2, 1.2, 5.6, 20]} />
              <meshStandardMaterial color="#dfe2e7" metalness={0.95} roughness={0.22} />
            </mesh>
            <mesh position={[x, 3.2, side * 6.6]} rotation-x={Math.PI / 2} castShadow>
              <cylinderGeometry args={[1.25, 1.25, 1.2, 20]} />
              <meshStandardMaterial color="#a7afba" metalness={0.9} roughness={0.3} />
            </mesh>
            <Wheel
              position={[x, 3.3, side * 8.4]}
              rotation-y={side < 0 ? Math.PI : 0}
              spinRef={(el) => {
                wheelRefs.current[`${x}${side}`] = el;
              }}
            />
          </group>
        )),
      )}

      {/* Battery holder with two 18650 cells */}
      <mesh position={[-18, 5.7, 0]} castShadow>
        <boxGeometry args={[7.8, 2.2, 4.4]} />
        <meshStandardMaterial color="#1c2028" roughness={0.6} />
      </mesh>
      {[-1, 1].map((z) => (
        <mesh key={z} position={[-18, 6.6, z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.9, 0.9, 6.5, 18]} />
          <meshStandardMaterial color="#2b55b8" metalness={0.3} roughness={0.35} />
        </mesh>
      ))}

      {/* Microcontroller board on the top deck */}
      <group position={[-12, 8.35, 0]}>
        <mesh castShadow>
          <boxGeometry args={[10, 0.18, 5.6]} />
          <meshStandardMaterial color="#0f6a8f" roughness={0.45} />
        </mesh>
        {[-2.3, 2.3].map((z) => (
          <mesh key={z} position={[0.6, 0.45, z]}>
            <boxGeometry args={[7.2, 0.8, 0.5]} />
            <meshStandardMaterial color="#15181d" roughness={0.5} />
          </mesh>
        ))}
        <mesh position={[-0.4, 0.2, 0]}>
          <boxGeometry args={[2.0, 0.25, 1.4]} />
          <meshStandardMaterial color="#15181d" roughness={0.4} />
        </mesh>
        <mesh position={[-4.6, 0.55, 1.2]}>
          <boxGeometry args={[1.6, 1.0, 1.2]} />
          <meshStandardMaterial color="#d5d9df" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[2.8, 0.15, 0.4]}>
          <boxGeometry args={[0.35, 0.15, 0.25]} />
          <meshStandardMaterial ref={ledRef} color="#2fd27a" emissive="#2fd27a" emissiveIntensity={2} />
        </mesh>
      </group>

      {/* HC-SR04 on a bracket at the front */}
      <mesh position={[-1.2, 4.9, 0]} castShadow>
        <boxGeometry args={[2.6, 0.2, 4.6]} />
        <meshStandardMaterial color="#1d4396" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[-0.2, SENSOR_Y, 0]} castShadow>
        <boxGeometry args={[0.18, 2.1, 4.6]} />
        <meshStandardMaterial color="#1f57b8" roughness={0.45} />
      </mesh>
      {[-1.3, 1.3].map((z) => (
        <group key={z} position={[0.45, SENSOR_Y, z]} rotation-z={Math.PI / 2}>
          <mesh castShadow>
            <cylinderGeometry args={[0.8, 0.8, 1.2, 24]} />
            <meshStandardMaterial color="#d9dde3" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh position-y={-0.61}>
            <cylinderGeometry args={[0.66, 0.66, 0.02, 24]} />
            <meshStandardMaterial color="#3a3f48" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.05, SENSOR_Y + 0.75, 0]}>
        <boxGeometry args={[0.3, 0.35, 0.9]} />
        <meshStandardMaterial color="#e3e6ea" metalness={0.9} roughness={0.25} />
      </mesh>
      {SENSOR_WIRES.map((w) => (
        <Wire key={w.color} points={w.points} color={w.color} />
      ))}
    </group>
  );
}

function Arena({ simRef, labelRef, onBoxDrag, draggable }) {
  const rover = useRef(null);
  const wheels = useRef({});
  const led = useRef(null);
  const box = useRef(null);
  const target = useRef(null);
  const dim = useRef(null);
  const dimEnds = useRef({});
  const pings = useRef({ out: [], back: [] });
  const view = useRef({ cx: 0, half: 4 });
  const dragging = useRef(false);

  const mat = useMemo(() => matTexture(), []);
  const cardboard = useMemo(() => cardboardTexture(), []);
  const arcOut = useMemo(() => new THREE.RingGeometry(0.975, 1, 40, 1, -0.5, 1.0), []);
  const arcBack = useMemo(() => new THREE.RingGeometry(0.975, 1, 40, 1, Math.PI - 0.5, 1.0), []);
  useEffect(
    () => () => {
      mat.dispose();
      cardboard.dispose();
      arcOut.dispose();
      arcBack.dispose();
    },
    [mat, cardboard, arcOut, arcBack],
  );

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = simRef.current;
    if (!s) return;
    const gap = s.box - s.x;

    if (rover.current) rover.current.position.x = s.x - SENSOR_FACE;
    for (const w of Object.values(wheels.current)) if (w) w.rotation.z -= (s.v * dt) / 3.35;
    if (led.current) led.current.emissiveIntensity = s.readings % 2 ? 2.4 : 0.6;
    if (box.current) box.current.position.x = s.box + BOX / 2;
    if (target.current) target.current.position.x = s.box - s.params.target;

    // Dimension line from the sensor's face to the box.
    if (dim.current) {
      dim.current.position.x = s.x + gap / 2;
      dim.current.scale.x = Math.max(0.01, gap);
    }
    if (dimEnds.current.a) dimEnds.current.a.position.x = s.x;
    if (dimEnds.current.b) dimEnds.current.b.position.x = s.box;

    // Sonar pings: out to the box, then the echo back.
    const now = s.t;
    for (let i = 0; i < POOL; i += 1) {
      const out = pings.current.out[i];
      const back = pings.current.back[i];
      if (!out || !back) continue;
      const p = s.pings[s.pings.length - 1 - i];
      out.visible = false;
      back.visible = false;
      if (!p) continue;
      const travelled = (now - p.t0) * PING_SPEED;
      if (travelled < p.d) {
        out.visible = true;
        out.position.x = p.x0 + SENSOR_FACE * 0.5;
        out.scale.setScalar(Math.max(0.5, travelled));
        out.material.opacity = 0.65 * (1 - travelled / (p.d + 20));
      } else if (travelled < p.d * 2) {
        const r = travelled - p.d;
        back.visible = true;
        back.position.x = p.x0 + p.d;
        back.scale.setScalar(Math.max(0.5, r));
        back.material.opacity = 0.75 * (1 - r / (p.d + 20));
      }
    }

    // Keep the rover and the box in view, closer when they are close.
    const v = view.current;
    const mid = ((s.x - 12) + (s.box + BOX / 2)) / 2;
    v.cx = damp(v.cx, (mid - TRACK / 2) * S, 2.5, dt);
    const aspect = frame.size.width / Math.max(1, frame.size.height);
    const halfW = Math.min(5.9, Math.max(2.9, (gap / 2 + 42) * S));
    v.half = damp(v.half, halfW, 2, dt);
    const cam = frame.camera;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(v.half / (tanHalf * aspect), 1.15 / tanHalf);
    const elev = 0.3;
    cam.position.set(v.cx + 0.35, 0.55 + Math.sin(elev) * dist, Math.cos(elev) * dist);
    cam.lookAt(v.cx, 0.55, 0);

    // The gap, written next to the dimension line.
    const el = labelRef.current;
    if (el && dim.current) {
      cam.updateMatrixWorld();
      dim.current.parent.updateWorldMatrix(true, false);
      anchor.set(s.x + gap / 2, 0.6, 24);
      dim.current.parent.localToWorld(anchor).project(cam);
      el.style.transform = `translate3d(${(anchor.x * 0.5 + 0.5) * frame.size.width}px, ${(-anchor.y * 0.5 + 0.5) * frame.size.height}px, 0) translate(-50%, -50%)`;
      el.textContent = `${gap.toFixed(1)} cm`;
    }
  });

  const dragTo = (e) => {
    if (!e.ray.intersectPlane(zPlane, hit)) return;
    const cm = hit.x / S + TRACK / 2 - BOX / 2;
    onBoxDrag?.(cm);
  };

  return (
    <group position-x={(-TRACK / 2) * S} scale={S}>
      {/* Mat */}
      <mesh rotation-x={-Math.PI / 2} position={[TRACK / 2, 0.02, 0]} receiveShadow>
        <planeGeometry args={[TRACK + 12, 56]} />
        <meshStandardMaterial map={mat} roughness={0.9} />
      </mesh>
      {/* Back wall */}
      <mesh position={[-4, 6, 0]} castShadow receiveShadow>
        <boxGeometry args={[2, 12, 56]} />
        <meshStandardMaterial color="#f4f2ec" roughness={0.6} />
      </mesh>

      <group ref={rover}>
        <Rover wheelRefs={wheels} ledRef={led} />
      </group>

      {/* Sonar arcs */}
      {Array.from({ length: POOL }, (_, i) => (
        <group key={i}>
          <mesh
            ref={(el) => {
              pings.current.out[i] = el;
            }}
            geometry={arcOut}
            position={[0, SENSOR_Y, 0]}
            visible={false}
            renderOrder={4}
          >
            <meshBasicMaterial color={C.blueLight} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <mesh
            ref={(el) => {
              pings.current.back[i] = el;
            }}
            geometry={arcBack}
            position={[0, SENSOR_Y, 0]}
            visible={false}
            renderOrder={4}
          >
            <meshBasicMaterial color={C.gold} transparent opacity={0.7} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Target: where the sensor should end up */}
      <group ref={target}>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.06, 0]}>
          <planeGeometry args={[0.8, 48]} />
          <meshBasicMaterial color={C.gold} />
        </mesh>
        <mesh position={[0, 7, 0]}>
          <planeGeometry args={[0.01, 14]} />
          <meshBasicMaterial color={C.gold} />
        </mesh>
        <mesh position={[0, 7, 0]} rotation-y={Math.PI / 2}>
          <planeGeometry args={[48, 14]} />
          <meshBasicMaterial color={C.gold} transparent opacity={0.06} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Dimension line */}
      <mesh ref={dim} position={[0, 0.25, 24]}>
        <boxGeometry args={[1, 0.25, 0.25]} />
        <meshBasicMaterial color={C.navy} />
      </mesh>
      {['a', 'b'].map((end) => (
        <mesh
          key={end}
          ref={(el) => {
            dimEnds.current[end] = el;
          }}
          position={[0, 1.2, 24]}
        >
          <boxGeometry args={[0.25, 2.4, 0.25]} />
          <meshBasicMaterial color={C.navy} />
        </mesh>
      ))}

      {/* The box */}
      <mesh
        ref={box}
        position={[140, BOX / 2, 0]}
        castShadow
        receiveShadow
        onPointerDown={
          draggable
            ? (e) => {
                e.stopPropagation();
                e.target.setPointerCapture(e.pointerId);
                dragging.current = true;
                simRef.current.dragging = true;
                document.body.style.cursor = 'grabbing';
              }
            : undefined
        }
        onPointerMove={draggable ? (e) => dragging.current && dragTo(e) : undefined}
        onPointerUp={
          draggable
            ? (e) => {
                e.target.releasePointerCapture?.(e.pointerId);
                dragging.current = false;
                simRef.current.dragging = false;
                document.body.style.cursor = '';
              }
            : undefined
        }
        onPointerOver={draggable ? () => (document.body.style.cursor = 'grab') : undefined}
        onPointerOut={draggable ? () => !dragging.current && (document.body.style.cursor = '') : undefined}
      >
        <boxGeometry args={[BOX, BOX, BOX]} />
        <meshStandardMaterial map={cardboard} roughness={0.85} />
      </mesh>
    </group>
  );
}

export default function SensorScene({ active = true, simRef, onBoxDrag, draggable = false }) {
  const label = useRef(null);
  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={dprFor()}
        gl={glProps}
        shadows="percentage"
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 2, 9], fov: 30, near: 0.1, far: 80 }}
        className="!absolute inset-0"
      >
        <Studio bounds={6.5} keyLight={[2.5, 7, 5]} mapSize={2048} shadowOpacity={0.12} />
        <Arena simRef={simRef} labelRef={label} onBoxDrag={onBoxDrag} draggable={draggable} />
      </Canvas>
      <span
        ref={label}
        aria-hidden="true"
        className="mono-label pointer-events-none absolute left-0 top-0 rounded-full bg-brand-navy px-2 py-0.5 text-[10px] text-white shadow-sheet"
      />
    </div>
  );
}
