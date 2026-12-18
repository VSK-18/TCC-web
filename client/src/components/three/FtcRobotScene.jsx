import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Studio from './Studio';
import { C, dprFor, glProps } from './palette';
import { DRIVE } from './ftcRobot';

/*
 * A competition FTC robot, modelled in inches inside one scaled group:
 * a mecanum drivetrain on U-channel rails, three dead-wheel odometry pods,
 * Control and Expansion Hubs, a 12 V battery, an active intake, twin
 * three-stage viper slides, and an arm with a wrist and a claw.
 *
 * Three modes, driven by props:
 * - explore: the subsystems pull apart, each with a label;
 * - drive:   the mecanum wheels and rollers turn for forward, strafe or turn,
 *            the field tiles slide under the robot, and arrows show each
 *            wheel's force, which add up to the motion;
 * - score:   one scoring cycle, looped: intake, transfer, lift, score, reset.
 */

const IN = 0.085; // scene units per inch: the 18 in robot is about 1.5 units
const TILE = 24.2; // field tile, inches
const WHEEL_R = 2.05; // 104 mm mecanum wheels
const WHEEL_X = 7.95;
const WHEEL_Z = 5.6;
const RAIL_X = 6.2;
const CH = 1.89; // 48 mm U-channel
const DECK_Y = WHEEL_R + CH / 2 + 0.06;
const SLIDE_X = 4.4;
const SLIDE_Z = -3.4;
const SLIDE_LEN = 13;
const STAGE = 11; // travel per stage, in inches
const CARRIAGE_Y = 6.2;
const PIVOT_Z = SLIDE_Z + 1.4;
const ARM_LEN = 6.5;
const GRIP = 1.7; // wrist to the middle of the claw's grip
const ARM_TRANSFER = -0.93;
const ARM_SCORE = 2.36;
const WRIST_SCORE = -1.3;
const CYCLE = 8.4;
const WHEEL_SPEED = 5; // rad/s while driving
const ROBOT_SPEED = WHEEL_SPEED * WHEEL_R; // in/s

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const anchor = new THREE.Vector3();
const scratchObject = new THREE.Object3D();

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

/* ---------- geometry and textures ---------- */

const channelCache = new Map();
function channelGeometry(len) {
  if (channelCache.has(len)) return channelCache.get(len);
  const w = CH;
  const t = 0.1;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -w / 2);
  s.lineTo(-w / 2, w / 2);
  s.lineTo(w / 2, w / 2);
  s.lineTo(w / 2, -w / 2);
  s.lineTo(w / 2 - t, -w / 2);
  s.lineTo(w / 2 - t, w / 2 - t);
  s.lineTo(-w / 2 + t, w / 2 - t);
  s.lineTo(-w / 2 + t, -w / 2);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
  g.translate(0, 0, -len / 2);
  channelCache.set(len, g);
  return g;
}

const holeGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14);
const rollerGeometry = (() => {
  const pts = [];
  for (let i = 0; i <= 12; i += 1) {
    const u = i / 12;
    const bulge = 1 - (2 * u - 1) ** 2;
    pts.push(new THREE.Vector2(0.08 + 0.3 * Math.sqrt(bulge), -0.95 + 1.9 * u));
  }
  return new THREE.LatheGeometry(pts, 16);
})();
const omniRollerGeometry = new THREE.CapsuleGeometry(0.12, 0.22, 4, 8);

function plateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = C.navy;
  ctx.font = '800 64px "Sora Variable", Sora, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('TCC', 40, 66);
  ctx.fillStyle = C.blue;
  ctx.font = '600 22px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.fillText('THE CURIOUS', 214, 48);
  ctx.fillText('CREATORS', 214, 82);
  ctx.fillStyle = C.gold;
  const cx = 470;
  const cy = 64;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 26);
  ctx.quadraticCurveTo(cx + 3, cy - 3, cx + 26, cy);
  ctx.quadraticCurveTo(cx + 3, cy + 3, cx, cy + 26);
  ctx.quadraticCurveTo(cx - 3, cy + 3, cx - 26, cy);
  ctx.quadraticCurveTo(cx - 3, cy - 3, cx, cy - 26);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// Grey foam field tiles, 24 in square, with interlocking edges. Repeats.
function tileTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b6bbc3';
  ctx.fillRect(0, 0, size, size);
  // Foam grain from a seeded scatter, so every load draws the same tile.
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 1600; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(30,40,60,0.08)';
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5);
  }
  ctx.strokeStyle = 'rgba(55,65,85,0.5)';
  ctx.lineWidth = 2;
  const teeth = 8;
  const step = size / teeth;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    ctx.lineTo(a + step * 0.25, 1);
    ctx.lineTo(a + step * 0.25, 6);
    ctx.lineTo(a + step * 0.75, 6);
    ctx.lineTo(a + step * 0.75, 1);
  }
  ctx.lineTo(size, 1);
  ctx.moveTo(1, 0);
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    ctx.lineTo(1, a + step * 0.25);
    ctx.lineTo(6, a + step * 0.25);
    ctx.lineTo(6, a + step * 0.75);
    ctx.lineTo(1, a + step * 0.75);
  }
  ctx.lineTo(1, size);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(FLOOR_R * 2 / (TILE * IN), FLOOR_R * 2 / (TILE * IN));
  tex.anisotropy = 8;
  return tex;
}
const FLOOR_R = 3.4;

// White in the middle, black at the rim: fades the field into the page.
function spotTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size / 2);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.42, '#c4c4c4');
  g.addColorStop(1, '#000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function arrowShape(length = 1, head = 0.36, width = 0.11) {
  const s = new THREE.Shape();
  const body = length - head;
  s.moveTo(-width, 0);
  s.lineTo(-width, body);
  s.lineTo(-head * 0.75, body);
  s.lineTo(0, length);
  s.lineTo(head * 0.75, body);
  s.lineTo(width, body);
  s.lineTo(width, 0);
  s.closePath();
  return s;
}

// A clockwise ring arrow (seen from above) for turning on the spot.
function turnShape() {
  const s = new THREE.Shape();
  const r0 = 1.35;
  const r1 = 1.6;
  const mid = (r0 + r1) / 2;
  const a0 = -0.4;
  const a1 = 3.6;
  s.absarc(0, 0, r1, a1, a0, true);
  s.lineTo(Math.cos(a0) * (r1 + 0.25), Math.sin(a0) * (r1 + 0.25));
  s.lineTo(Math.cos(a0 - 0.4) * mid, Math.sin(a0 - 0.4) * mid);
  s.lineTo(Math.cos(a0) * (r0 - 0.25), Math.sin(a0) * (r0 - 0.25));
  s.absarc(0, 0, r0, a0, a1, false);
  return s;
}

function useMaterials() {
  const m = useMemo(
    () => ({
      alu: new THREE.MeshStandardMaterial({ color: '#c6ccd5', metalness: 0.92, roughness: 0.3 }),
      aluDark: new THREE.MeshStandardMaterial({ color: '#8d96a4', metalness: 0.9, roughness: 0.36 }),
      navy: new THREE.MeshStandardMaterial({ color: '#1d4396', metalness: 0.6, roughness: 0.34 }),
      gold: new THREE.MeshStandardMaterial({ color: C.gold, metalness: 0.7, roughness: 0.28 }),
      print: new THREE.MeshStandardMaterial({ color: '#f1efe9', metalness: 0, roughness: 0.62 }),
      black: new THREE.MeshStandardMaterial({ color: '#1c2028', metalness: 0.25, roughness: 0.5 }),
      rubber: new THREE.MeshStandardMaterial({ color: '#2b2f37', metalness: 0, roughness: 0.82 }),
      hole: new THREE.MeshBasicMaterial({ color: '#30353f' }),
      can: new THREE.MeshStandardMaterial({ color: '#dfe2e7', metalness: 0.95, roughness: 0.22 }),
      gearbox: new THREE.MeshStandardMaterial({ color: '#a7afba', metalness: 0.9, roughness: 0.32 }),
      label: new THREE.MeshStandardMaterial({ color: '#f0c43a', metalness: 0.2, roughness: 0.45 }),
      orange: new THREE.MeshStandardMaterial({ color: '#e46d28', metalness: 0.1, roughness: 0.5 }),
      red: new THREE.MeshStandardMaterial({ color: '#c8352e', metalness: 0.1, roughness: 0.45 }),
      lens: new THREE.MeshPhysicalMaterial({ color: '#0b1020', metalness: 0.2, roughness: 0.05, clearcoat: 1 }),
      basket: new THREE.MeshStandardMaterial({ color: '#6aa8f0', metalness: 0.1, roughness: 0.3, transparent: true, opacity: 0.45 }),
      arrow: new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0.95, depthWrite: false }),
      arrowBig: new THREE.MeshBasicMaterial({ color: C.blue, transparent: true, opacity: 0.85, depthWrite: false }),
    }),
    [],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}

/* ---------- parts ---------- */

// A U-channel along z, open underneath, with its rows of holes.
function Channel({ len, m, ...props }) {
  const holes = useRef(null);
  const geometry = useMemo(() => channelGeometry(len), [len]);
  const count = Math.max(1, Math.floor((len - 0.6) / 0.945));

  useLayoutEffect(() => {
    const mesh = holes.current;
    if (!mesh) return;
    const start = -((count - 1) * 0.945) / 2;
    let i = 0;
    for (let k = 0; k < count; k += 1) {
      const z = start + k * 0.945;
      scratchObject.position.set(0, CH / 2 + 0.01, z);
      scratchObject.rotation.set(0, 0, 0);
      scratchObject.updateMatrix();
      mesh.setMatrixAt(i, scratchObject.matrix);
      i += 1;
      for (const sx of [-1, 1]) {
        scratchObject.position.set(sx * (CH / 2 + 0.01), 0.05, z);
        scratchObject.rotation.set(0, 0, Math.PI / 2);
        scratchObject.updateMatrix();
        mesh.setMatrixAt(i, scratchObject.matrix);
        i += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <group {...props}>
      <mesh geometry={geometry} material={m.alu} castShadow receiveShadow />
      <instancedMesh ref={holes} args={[holeGeometry, m.hole, count * 3]} />
    </group>
  );
}

// A planetary gearmotor along x; `dir` is the way the can runs from the shaft.
function Motor({ m, dir = 1, small = false, ...props }) {
  return (
    <group {...props} scale={small ? 0.8 : 1}>
      <mesh material={m.gearbox} position-x={dir * 0.8} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.78, 0.78, 1.6, 28]} />
      </mesh>
      <mesh material={m.can} position-x={dir * 2.9} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.72, 0.72, 2.6, 28]} />
      </mesh>
      <mesh material={m.label} position-x={dir * 2.9} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.735, 0.735, 1.1, 28, 1, true]} />
      </mesh>
      <mesh material={m.black} position-x={dir * 4.35} rotation-z={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.3, 24]} />
      </mesh>
    </group>
  );
}

// A mecanum wheel: two plates, a hub and ten rollers at 45 degrees. `hand`
// picks the rollers' diagonal, so that the four wheels make an X.
function Mecanum({ m, hand, spinRef, ...props }) {
  const rollers = useRef(null);

  useLayoutEffect(() => {
    const mesh = rollers.current;
    if (!mesh) return;
    const n = 10;
    const r = WHEEL_R - 0.38;
    const c = Math.SQRT1_2;
    const axis = new THREE.Vector3();
    for (let i = 0; i < n; i += 1) {
      const phi = (i / n) * Math.PI * 2;
      scratchObject.position.set(0, r * Math.cos(phi), r * Math.sin(phi));
      axis.set(hand * c, -Math.sin(phi) * c, Math.cos(phi) * c).normalize();
      scratchObject.quaternion.setFromUnitVectors(Y_AXIS, axis);
      scratchObject.scale.set(1, 1, 1);
      scratchObject.updateMatrix();
      mesh.setMatrixAt(i, scratchObject.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [hand]);

  return (
    <group {...props}>
      <group ref={spinRef}>
        <instancedMesh ref={rollers} args={[rollerGeometry, m.rubber, 10]} castShadow />
        {[-0.62, 0.62].map((x) => (
          <mesh key={x} material={m.aluDark} position-x={x} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[1.55, 1.55, 0.12, 40]} />
          </mesh>
        ))}
        <mesh material={m.navy} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.55, 0.55, 1.5, 24]} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            material={m.hole}
            position={[0.69, Math.cos((i / 5) * Math.PI * 2), Math.sin((i / 5) * Math.PI * 2)]}
            rotation-z={Math.PI / 2}
          >
            <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// A dead-wheel odometry pod: a small omni wheel on a bracket, with its encoder.
function OdoPod({ m, spinRef, ...props }) {
  return (
    <group {...props}>
      <mesh material={m.navy} position={[0.42, 1.0, 0]} castShadow>
        <boxGeometry args={[0.12, 1.6, 1.8]} />
      </mesh>
      <mesh material={m.black} position={[0.75, 1.15, 0]} castShadow>
        <boxGeometry args={[0.55, 0.8, 0.8]} />
      </mesh>
      <group ref={spinRef}>
        <mesh material={m.aluDark} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.5, 0.5, 0.36, 20]} />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              geometry={omniRollerGeometry}
              material={m.rubber}
              position={[0, 0.57 * Math.cos(a), 0.57 * Math.sin(a)]}
              rotation-x={a + Math.PI / 2}
            />
          );
        })}
      </group>
    </group>
  );
}

// A three-stage viper slide; the two inner stages move.
function ViperSlide({ m, stage2Ref, stage3Ref, ...props }) {
  return (
    <group {...props}>
      <mesh material={m.aluDark} position-y={SLIDE_LEN / 2} castShadow>
        <boxGeometry args={[1.0, SLIDE_LEN, 1.6]} />
      </mesh>
      <mesh material={m.gold} position-y={SLIDE_LEN + 0.2}>
        <cylinderGeometry args={[0.42, 0.42, 0.5, 20]} />
      </mesh>
      <group ref={stage2Ref}>
        <mesh material={m.alu} position-y={SLIDE_LEN / 2 + 0.3} castShadow>
          <boxGeometry args={[0.78, SLIDE_LEN, 1.28]} />
        </mesh>
        <mesh material={m.gold} position-y={SLIDE_LEN + 0.55}>
          <cylinderGeometry args={[0.36, 0.36, 0.4, 20]} />
        </mesh>
      </group>
      <group ref={stage3Ref}>
        <mesh material={m.aluDark} position-y={SLIDE_LEN / 2 + 0.6} castShadow>
          <boxGeometry args={[0.58, SLIDE_LEN, 0.98]} />
        </mesh>
      </group>
    </group>
  );
}

function Wire({ points, radius = 0.09, material }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 40, radius, 6, false);
  }, [points, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} castShadow />;
}

const DRIVE_WIRES = [
  [[1.6, DECK_Y + 2.2, -3.2], [2.6, DECK_Y + 1.2, 1.5], [2.8, DECK_Y + 0.15, 4.0], [1.2, WHEEL_R + 0.8, WHEEL_Z]],
  [[-1.6, DECK_Y + 2.2, -3.2], [-2.6, DECK_Y + 1.2, 1.5], [-2.8, DECK_Y + 0.15, 4.0], [-1.2, WHEEL_R + 0.8, WHEEL_Z]],
  [[1.9, DECK_Y + 1.4, -6.2], [2.4, DECK_Y + 0.4, -6.9], [1.2, WHEEL_R + 0.8, -WHEEL_Z]],
  [[-1.9, DECK_Y + 1.4, -6.2], [-2.4, DECK_Y + 0.4, -6.9], [-1.2, WHEEL_R + 0.8, -WHEEL_Z]],
];
const BATTERY_WIRES = [
  [[-0.5, 2.9, -0.4], [-0.6, DECK_Y + 0.9, 0.2], [-1.4, DECK_Y + 1.6, -1.2]],
  [[0.5, 2.9, -0.4], [0.6, DECK_Y + 1.1, 0.3], [-0.9, DECK_Y + 1.6, -1.2]],
];

/* ---------- motion ---------- */

// The subsystems as named groups: how far each moves apart, and where its label sits.
const PARTS = [
  { name: 'drive', label: 'Mecanum drivetrain', dir: [0, 0, 0], anchor: [-WHEEL_X, WHEEL_R + 2.4, WHEEL_Z + 1.2] },
  { name: 'odometry', label: 'Odometry pods', dir: [-12, 0, 13], anchor: [0, 0.4, 0.9] },
  { name: 'hubs', label: 'Control + Expansion Hub', dir: [-7, 8, -3], anchor: [0, DECK_Y + 2.4, -4.3] },
  { name: 'battery', label: '12 V battery', dir: [13, -4, -1], anchor: [0, 2.9, -2.0] },
  { name: 'slides', label: 'Viper slides', dir: [0, 4, -7], anchor: [-SLIDE_X, DECK_Y + SLIDE_LEN + 0.5, SLIDE_Z] },
  { name: 'arm', label: 'Arm, wrist + claw', dir: [0, 8, 6], anchor: [0, 0, 0] },
  { name: 'intake', label: 'Active intake', dir: [0, 1.5, 9], anchor: [-4.5, 2.6, 9.0] },
  { name: 'camera', label: 'Camera · OpenCV', dir: [7, 5, 7], anchor: [0, 6.6, 7.4] },
  { name: 'sensors', label: 'Distance sensors', dir: [-7, 2, -7], anchor: [-4.6, WHEEL_R + 0.6, -8.4] },
];

// Where the claw's grip is, in robot inches, for a slide extension and arm and wrist angles.
function gripPoint(ext, arm, wrist, out) {
  const pivotY = DECK_Y + CARRIAGE_Y + 0.45 + ext * 2 * STAGE;
  out.set(0, pivotY - ARM_LEN * Math.cos(arm) - GRIP * Math.cos(arm + wrist), PIVOT_Z - ARM_LEN * Math.sin(arm) - GRIP * Math.sin(arm + wrist));
  return out;
}
const transferPoint = gripPoint(0, ARM_TRANSFER, 0, new THREE.Vector3());
const releasePoint = gripPoint(1, ARM_SCORE, WRIST_SCORE, new THREE.Vector3());
// The basket the piece is scored in, behind the robot: it lands on its floor.
const BASKET_FLOOR = 26;
const FALL = 193; // half of g, in in/s²
const LAND = Math.sqrt((releasePoint.y - BASKET_FLOOR - 0.75) / FALL);
const BASKET_Z = releasePoint.z - 26 * LAND;

// The scoring cycle at time t, in seconds.
function cycleAt(t) {
  const ext = seg(t, 2.7, 4.3) - seg(t, 5.3, 6.9);
  const swing = seg(t, 2.9, 4.5) - seg(t, 5.1, 6.6);
  const open = t < 2.3 ? 1 : t < 4.6 ? 1 - seg(t, 2.3, 2.6) : seg(t, 4.6, 4.85);
  let phase = 'reset';
  if (t < 1.5) phase = 'intake';
  else if (t < 2.7) phase = 'transfer';
  else if (t < 4.6) phase = 'lift';
  else if (t < 5.3) phase = 'score';
  return {
    ext,
    arm: ARM_TRANSFER + (ARM_SCORE - ARM_TRANSFER) * swing,
    wrist: WRIST_SCORE * (seg(t, 3.6, 4.5) - seg(t, 5.1, 5.8)),
    open,
    intake: t < 2.5,
    phase,
  };
}

// Puts the loose game piece at `out` and returns its opacity: -1 while the claw holds it.
function blockAt(t, out) {
  if (t < 1.5) {
    out.set(0, 0.75, 17 - 8.2 * seg(t, 0, 1.5));
    return Math.min(1, t / 0.3);
  }
  if (t < 2.5) {
    const k = seg(t, 1.5, 2.5);
    out.set(0, 0.75 + (transferPoint.y - 0.75) * k, 8.8 + (transferPoint.z - 8.8) * k);
    return 1;
  }
  if (t < 4.7) return -1;
  if (t < 6.2) {
    const s = t - 4.7;
    out.set(0, Math.max(BASKET_FLOOR + 0.75, releasePoint.y - FALL * s * s), releasePoint.z - 26 * Math.min(s, LAND));
    return 1 - seg(t, 5.8, 6.2);
  }
  return 0;
}

// Each wheel's push on the floor when it spins forward, as [x, z]: x is the robot's left, z its front.
const WHEEL_FORCE = { fl: [-1, 1], fr: [1, 1], bl: [1, 1], br: [-1, 1] };
// [x, z, roller hand]
const WHEELS = {
  fl: [WHEEL_X, WHEEL_Z, -1],
  fr: [-WHEEL_X, WHEEL_Z, 1],
  bl: [WHEEL_X, -WHEEL_Z, 1],
  br: [-WHEEL_X, -WHEEL_Z, -1],
};

/* ---------- the robot ---------- */

function Robot({ mode, exploded, drive, cycleStartRef, spinRef, labelsRef, onPhase, reduced }) {
  const m = useMaterials();
  const turntable = useRef(null);
  const parts = useRef({});
  const wheels = useRef({});
  const pods = useRef({});
  const stages = useRef({});
  const carriage = useRef(null);
  const arm = useRef(null);
  const wrist = useRef(null);
  const fingers = useRef({});
  const heldBlock = useRef(null);
  const freeBlock = useRef(null);
  const freeBlockMat = useRef(null);
  const intakeSpin = useRef(null);
  const floorMat = useRef(null);
  const floorMesh = useRef(null);
  const arrows = useRef({});
  const bigArrow = useRef(null);
  const turnArrow = useRef(null);
  const led = useRef(null);
  const basket = useRef(null);
  const state = useRef({
    explode: 0,
    ext: 0,
    arm: ARM_TRANSFER,
    wrist: 0,
    open: 1,
    wheel: 0,
    offX: 0,
    offY: 0,
    floorTurn: 0,
    phase: '',
    driveMix: 0,
    scoreMix: 0,
    dist: 5,
    elapsed: 0,
  });

  const tiles = useMemo(() => tileTexture(), []);
  const spot = useMemo(() => spotTexture(), []);
  const plate = useMemo(() => plateTexture(), []);
  const arrowGeometry = useMemo(() => new THREE.ShapeGeometry(arrowShape()), []);
  const turnGeometry = useMemo(() => new THREE.ShapeGeometry(turnShape(), 48), []);
  useEffect(
    () => () => {
      tiles.dispose();
      spot.dispose();
      plate.dispose();
      arrowGeometry.dispose();
      turnGeometry.dispose();
    },
    [tiles, spot, plate, arrowGeometry, turnGeometry],
  );

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    s.elapsed += dt;

    // Turntable: dragged, settling on the mode's view, or turning slowly while exploring.
    if (!spinRef.current.dragging) {
      if (spinRef.current.target != null) spinRef.current.angle = damp(spinRef.current.angle, spinRef.current.target, 3, dt);
      else if (mode === 'explore' && !reduced) spinRef.current.angle += dt * 0.25;
    }
    if (turntable.current) turntable.current.rotation.y = spinRef.current.angle;

    // Pull the subsystems apart.
    s.explode = damp(s.explode, mode === 'explore' && exploded ? 1 : 0, 5, dt);
    const k = s.explode;
    for (const part of PARTS) {
      const g = parts.current[part.name];
      if (g) g.position.set(part.dir[0] * k, part.dir[1] * k + (part.name === 'odometry' ? 0 : 4 * k), part.dir[2] * k);
    }

    // Scoring cycle.
    let target = { ext: 0, arm: ARM_TRANSFER, wrist: 0, open: 1, intake: false, phase: '' };
    let blockT = -1;
    if (mode === 'score' && cycleStartRef.current !== null) {
      const t = (frame.clock.elapsedTime - cycleStartRef.current) % CYCLE;
      target = cycleAt(t);
      blockT = t;
    }
    if (target.phase !== s.phase) {
      s.phase = target.phase;
      onPhase?.(target.phase);
    }
    const rate = mode === 'score' ? 30 : 6;
    s.ext = damp(s.ext, target.ext, rate, dt);
    s.arm = damp(s.arm, target.arm, rate, dt);
    s.wrist = damp(s.wrist, target.wrist, rate, dt);
    s.open = damp(s.open, target.open, rate, dt);

    if (stages.current.l2) {
      for (const side of ['l', 'r']) {
        stages.current[`${side}2`].position.y = s.ext * STAGE;
        stages.current[`${side}3`].position.y = s.ext * STAGE * 2;
      }
    }
    if (carriage.current) carriage.current.position.y = DECK_Y + CARRIAGE_Y + s.ext * STAGE * 2;
    if (arm.current) arm.current.rotation.x = s.arm;
    if (wrist.current) wrist.current.rotation.x = s.wrist;
    const gap = 1.75 + 0.13 + s.open * 0.55;
    if (fingers.current.l) {
      fingers.current.l.position.x = gap;
      fingers.current.r.position.x = -gap;
    }
    if (intakeSpin.current && target.intake) intakeSpin.current.rotation.x -= dt * 14;

    if (heldBlock.current && freeBlock.current) {
      const shown = blockT >= 0 ? blockAt(blockT, freeBlock.current.position) : 0;
      heldBlock.current.visible = shown === -1;
      freeBlock.current.visible = shown > 0;
      if (freeBlockMat.current) freeBlockMat.current.opacity = Math.max(0, shown);
    }

    // Drive: the wheels, the pods, the field sliding underneath and the force arrows.
    const d = DRIVE[drive] ?? DRIVE.forward;
    s.driveMix = damp(s.driveMix, mode === 'drive' ? 1 : 0, 4, dt);
    const speed = s.driveMix * (reduced ? 0.5 : 1);
    s.wheel += dt * WHEEL_SPEED * speed;
    for (const name of Object.keys(WHEELS)) {
      const w = wheels.current[name];
      if (w) w.rotation.x = s.wheel * d.wheels[name];
    }
    if (pods.current.left) {
      const roll = ROBOT_SPEED / WHEEL_SPEED / 0.69;
      const twist = (3.6 * 0.757) / WHEEL_SPEED / 0.69;
      pods.current.left.rotation.x = s.wheel * (roll * d.move[1] + twist * d.turn);
      pods.current.right.rotation.x = s.wheel * (roll * d.move[1] - twist * d.turn);
      pods.current.back.rotation.x = s.wheel * (roll * d.move[0] - twist * 0.8 * d.turn);
    }
    // The field moves the opposite way to the robot, in tiles per second, turned into the floor's own frame.
    const vx = (-d.move[0] * ROBOT_SPEED * speed) / TILE;
    const vz = (-d.move[1] * ROBOT_SPEED * speed) / TILE;
    const c = Math.cos(s.floorTurn);
    const sn = Math.sin(s.floorTurn);
    s.offX = (s.offX - (vx * c - vz * sn) * dt) % 1;
    s.offY = (s.offY + (vx * sn + vz * c) * dt) % 1;
    s.floorTurn -= d.turn * 0.757 * speed * dt;
    if (floorMat.current?.map) floorMat.current.map.offset.set(s.offX, s.offY);
    if (floorMesh.current) floorMesh.current.rotation.z = s.floorTurn;

    const pulse = 0.88 + 0.12 * Math.sin(s.elapsed * 6);
    for (const [name, [x, z]] of Object.entries(WHEELS)) {
      const a = arrows.current[name];
      if (!a) continue;
      const p = d.wheels[name];
      const [fx, fz] = WHEEL_FORCE[name];
      a.position.set(x + Math.sign(x) * 3.4, 0.1, z);
      a.rotation.set(-Math.PI / 2, 0, Math.atan2(-fx * p, -fz * p));
      a.scale.setScalar(Math.max(0.001, s.driveMix) * 4.4 * pulse);
    }
    if (bigArrow.current) {
      bigArrow.current.visible = d.turn === 0 && s.driveMix > 0.02;
      bigArrow.current.position.set(d.move[0] * 12, 0.12, d.move[1] * 12);
      bigArrow.current.rotation.set(-Math.PI / 2, 0, Math.atan2(-d.move[0], -d.move[1]));
      bigArrow.current.scale.setScalar(s.driveMix * 8.5 * pulse);
    }
    if (turnArrow.current) {
      turnArrow.current.visible = d.turn !== 0 && s.driveMix > 0.02;
      turnArrow.current.scale.setScalar(s.driveMix * 8.6);
      turnArrow.current.rotation.set(-Math.PI / 2, 0, -s.elapsed * 0.8);
    }
    if (basket.current) {
      basket.current.visible = s.scoreMix > 0.05;
      basket.current.scale.setScalar(Math.max(0.001, s.scoreMix));
    }
    if (led.current) led.current.emissiveIntensity = 1.3 + Math.sin(s.elapsed * 3) * 0.9;

    // Frame the robot: wider when it is pulled apart, taller when the slides are up.
    const aspect = frame.size.width / Math.max(1, frame.size.height);
    const cam = frame.camera;
    s.scoreMix = damp(s.scoreMix, mode === 'score' ? 1 : 0, 3, dt);
    const halfH = 0.95 + 0.62 * k + 1.15 * s.ext + 0.15 * s.driveMix;
    const halfW = 1.3 + 0.7 * k + 0.6 * s.driveMix + 0.35 * s.scoreMix;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(halfH / tanHalf, halfW / (tanHalf * aspect)) * 1.12;
    s.dist = damp(s.dist, dist, 3, dt);
    const lookY = 0.6 + 0.5 * k + 1.0 * s.ext - 0.12 * s.driveMix;
    const elev = 0.38 - 0.12 * s.ext;
    cam.position.set(0, lookY + Math.sin(elev) * s.dist, Math.cos(elev) * s.dist);
    cam.lookAt(0, lookY, 0);

    // Labels: project each subsystem's anchor onto the canvas.
    const show = k > 0.02;
    cam.updateMatrixWorld();
    for (const part of PARTS) {
      const el = labelsRef.current[part.name];
      if (!el) continue;
      el.style.opacity = show ? String(Math.min(1, k * 1.4)) : '0';
      if (!show) continue;
      const g = part.name === 'arm' ? wrist.current : parts.current[part.name];
      if (!g) continue;
      g.updateWorldMatrix(true, false);
      anchor.set(...part.anchor);
      g.localToWorld(anchor).project(cam);
      const half = el.offsetWidth / 2 + 4;
      const x = Math.min(Math.max((anchor.x * 0.5 + 0.5) * frame.size.width, half), frame.size.width - half);
      const y = Math.min(Math.max((-anchor.y * 0.5 + 0.5) * frame.size.height, 14), frame.size.height - 14);
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }
  });

  return (
    <group ref={turntable}>
      {/* The field: grey foam tiles that fade into the page. */}
      <mesh ref={floorMesh} rotation-x={-Math.PI / 2} receiveShadow renderOrder={-1}>
        <circleGeometry args={[FLOOR_R, 64]} />
        <meshStandardMaterial ref={floorMat} map={tiles} alphaMap={spot} transparent depthWrite={false} roughness={0.95} metalness={0} />
      </mesh>
      <group scale={IN}>
        {Object.keys(WHEELS).map((name) => (
          <mesh
            key={name}
            ref={(el) => {
              arrows.current[name] = el;
            }}
            geometry={arrowGeometry}
            material={m.arrow}
            renderOrder={2}
            scale={0.001}
          />
        ))}
        <mesh ref={bigArrow} geometry={arrowGeometry} material={m.arrowBig} renderOrder={3} visible={false} />
        <mesh ref={turnArrow} geometry={turnGeometry} material={m.arrowBig} position-y={0.12} renderOrder={3} visible={false} />

        {/* Drivetrain */}
        <group
          ref={(el) => {
            parts.current.drive = el;
          }}
        >
          <Channel len={16} m={m} position={[RAIL_X, WHEEL_R, 0]} />
          <Channel len={16} m={m} position={[-RAIL_X, WHEEL_R, 0]} />
          <Channel len={2 * RAIL_X - CH} m={m} position={[0, WHEEL_R, -7.05]} rotation-y={Math.PI / 2} />
          <Channel len={2 * RAIL_X - CH} m={m} position={[0, WHEEL_R + 2.6, 7.05]} rotation-y={Math.PI / 2} />
          {[-1, 1].map((sx) => (
            <mesh key={sx} material={m.navy} position={[sx * RAIL_X, WHEEL_R + 1.4, 7.05]} castShadow>
              <boxGeometry args={[0.2, 2.6, 1.6]} />
            </mesh>
          ))}
          <mesh material={m.navy} position={[0, DECK_Y, -3.75]} castShadow receiveShadow>
            <boxGeometry args={[2 * RAIL_X + CH, 0.12, 6.6]} />
          </mesh>
          <mesh position={[0, WHEEL_R + 2.6, 8.03]}>
            <planeGeometry args={[8.4, 2.1]} />
            <meshStandardMaterial map={plate} roughness={0.5} />
          </mesh>
          <mesh position={[0, WHEEL_R + 0.1, -8.03]} rotation-y={Math.PI}>
            <planeGeometry args={[6.4, 1.6]} />
            <meshStandardMaterial map={plate} roughness={0.5} />
          </mesh>
          {Object.entries(WHEELS).map(([name, [x, z, hand]]) => (
            <group key={name}>
              <Mecanum
                m={m}
                hand={hand}
                position={[x, WHEEL_R, z]}
                spinRef={(el) => {
                  wheels.current[name] = el;
                }}
              />
              <Motor m={m} dir={x > 0 ? -1 : 1} position={[x > 0 ? RAIL_X - CH / 2 : -RAIL_X + CH / 2, WHEEL_R, z]} />
            </group>
          ))}
          {DRIVE_WIRES.map((points, i) => (
            <Wire key={i} points={points} material={m.black} />
          ))}
        </group>

        {/* Odometry: two pods along the robot and one across it. */}
        <group
          ref={(el) => {
            parts.current.odometry = el;
          }}
        >
          <OdoPod
            m={m}
            position={[3.6, 0.69, 0.9]}
            spinRef={(el) => {
              pods.current.left = el;
            }}
          />
          <OdoPod
            m={m}
            position={[-3.6, 0.69, 0.9]}
            spinRef={(el) => {
              pods.current.right = el;
            }}
          />
          <OdoPod
            m={m}
            position={[0, 0.69, -6.3]}
            rotation-y={Math.PI / 2}
            spinRef={(el) => {
              pods.current.back = el;
            }}
          />
        </group>

        {/* Control Hub, with the Expansion Hub stacked on standoffs. */}
        <group
          ref={(el) => {
            parts.current.hubs = el;
          }}
        >
          <group position={[0, DECK_Y + 0.06, -4.3]}>
            <mesh material={m.black} position-y={0.45} castShadow>
              <boxGeometry args={[4.4, 0.9, 5.7]} />
            </mesh>
            <mesh material={m.orange} position-y={0.92}>
              <boxGeometry args={[4.42, 0.04, 0.5]} />
            </mesh>
            {[-1.9, 1.9].flatMap((x) =>
              [-2.5, 2.5].map((z) => (
                <mesh key={`${x}${z}`} material={m.gold} position={[x, 1.25, z]}>
                  <cylinderGeometry args={[0.12, 0.12, 0.7, 10]} />
                </mesh>
              )),
            )}
            <mesh material={m.black} position-y={2.05} castShadow>
              <boxGeometry args={[4.4, 0.9, 5.7]} />
            </mesh>
            <mesh material={m.orange} position-y={2.52}>
              <boxGeometry args={[4.42, 0.04, 0.5]} />
            </mesh>
            {[-1.5, -0.7, 0.1, 0.9].map((z) => (
              <mesh key={z} material={m.aluDark} position={[2.21, 0.45, z]}>
                <boxGeometry args={[0.04, 0.32, 0.5]} />
              </mesh>
            ))}
            <mesh position={[-1.7, 2.53, 2.3]}>
              <boxGeometry args={[0.3, 0.06, 0.3]} />
              <meshStandardMaterial ref={led} color="#2fd27a" emissive="#2fd27a" emissiveIntensity={2} />
            </mesh>
          </group>
        </group>

        {/* Battery, slung under the deck. */}
        <group
          ref={(el) => {
            parts.current.battery = el;
          }}
        >
          <mesh material={m.black} position={[0, 1.85, -2.0]} castShadow>
            <boxGeometry args={[5.6, 1.9, 3.2]} />
          </mesh>
          <mesh material={m.label} position={[0, 1.85, -0.39]}>
            <planeGeometry args={[3.6, 1.1]} />
          </mesh>
          <Wire points={BATTERY_WIRES[0]} material={m.black} radius={0.11} />
          <Wire points={BATTERY_WIRES[1]} material={m.red} radius={0.11} />
        </group>

        {/* Twin viper slides and the motor that winds them up. */}
        <group
          ref={(el) => {
            parts.current.slides = el;
          }}
        >
          {[
            ['l', SLIDE_X],
            ['r', -SLIDE_X],
          ].map(([side, x]) => (
            <ViperSlide
              key={side}
              m={m}
              position={[x, DECK_Y, SLIDE_Z]}
              stage2Ref={(el) => {
                stages.current[`${side}2`] = el;
              }}
              stage3Ref={(el) => {
                stages.current[`${side}3`] = el;
              }}
            />
          ))}
          <Motor m={m} small dir={-1} position={[SLIDE_X - 0.6, DECK_Y + 1.1, SLIDE_Z - 1.7]} />
          <mesh material={m.gold} position={[SLIDE_X - 0.2, DECK_Y + 1.1, SLIDE_Z - 1.7]} rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[0.5, 0.5, 0.6, 20]} />
          </mesh>
        </group>

        {/* Carriage, arm, wrist and claw. */}
        <group
          ref={(el) => {
            parts.current.arm = el;
          }}
        >
          <group ref={carriage} position={[0, DECK_Y + CARRIAGE_Y, SLIDE_Z + 0.95]}>
            <mesh material={m.navy} castShadow>
              <boxGeometry args={[2 * SLIDE_X + 1.0, 0.3, 1.2]} />
            </mesh>
            <mesh material={m.black} position={[0, 0.5, 0.3]} castShadow>
              <boxGeometry args={[1.6, 0.8, 1.6]} />
            </mesh>
            <group ref={arm} position={[0, 0.45, PIVOT_Z - (SLIDE_Z + 0.95)]} rotation-x={ARM_TRANSFER}>
              {[-1, 1].map((sx) => (
                <mesh key={sx} material={m.navy} position={[sx * 1.0, -ARM_LEN / 2, 0]} castShadow>
                  <boxGeometry args={[0.3, ARM_LEN, 0.7]} />
                </mesh>
              ))}
              <mesh material={m.gold} rotation-z={Math.PI / 2}>
                <cylinderGeometry args={[0.32, 0.32, 2.6, 16]} />
              </mesh>
              <group ref={wrist} position-y={-ARM_LEN}>
                <mesh material={m.black} castShadow>
                  <boxGeometry args={[1.7, 0.8, 0.85]} />
                </mesh>
                <mesh material={m.print} position-y={-0.6} castShadow>
                  <boxGeometry args={[5.0, 0.3, 1.2]} />
                </mesh>
                {['l', 'r'].map((side) => (
                  <mesh
                    key={side}
                    ref={(el) => {
                      fingers.current[side] = el;
                    }}
                    material={m.print}
                    position={[side === 'l' ? 2.4 : -2.4, -1.55, 0]}
                    castShadow
                  >
                    <boxGeometry args={[0.26, 1.8, 1.1]} />
                  </mesh>
                ))}
                <mesh ref={heldBlock} material={m.gold} position-y={-GRIP} castShadow visible={false}>
                  <boxGeometry args={[3.5, 1.5, 1.5]} />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* Active intake: a roller of flexible flaps across the front. */}
        <group
          ref={(el) => {
            parts.current.intake = el;
          }}
        >
          {[-1, 1].map((sx) => (
            <mesh key={sx} material={m.navy} position={[sx * 5.4, 2.4, 8.2]} castShadow>
              <boxGeometry args={[0.2, 1.6, 2.8]} />
            </mesh>
          ))}
          <group ref={intakeSpin} position={[0, 2.25, 8.8]}>
            <mesh material={m.aluDark} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.18, 0.18, 10.8, 10]} />
            </mesh>
            {[-4, -2.4, -0.8, 0.8, 2.4, 4].map((x) =>
              [0, 1, 2].map((i) => (
                <mesh key={`${x}${i}`} material={m.gold} position-x={x} rotation-x={(i / 3) * Math.PI} castShadow>
                  <boxGeometry args={[0.5, 0.12, 2.1]} />
                </mesh>
              )),
            )}
          </group>
          <Motor m={m} small dir={-1} position={[5.2, 3.9, 8.6]} />
        </group>

        {/* Camera on the front bar, tilted down at the field. */}
        <group
          ref={(el) => {
            parts.current.camera = el;
          }}
        >
          <group position={[0, WHEEL_R + 2.6 + CH / 2 + 0.55, 7.2]} rotation-x={0.4}>
            <mesh material={m.black} castShadow>
              <boxGeometry args={[3.0, 1.0, 1.0]} />
            </mesh>
            <mesh material={m.lens} position-z={0.52} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.34, 0.34, 0.08, 24]} />
            </mesh>
            <mesh position={[1.05, 0.2, 0.51]}>
              <boxGeometry args={[0.12, 0.12, 0.02]} />
              <meshStandardMaterial color="#5ab0ff" emissive="#5ab0ff" emissiveIntensity={1.5} />
            </mesh>
          </group>
        </group>

        {/* Two time-of-flight distance sensors on the back. */}
        <group
          ref={(el) => {
            parts.current.sensors = el;
          }}
        >
          {[-4.6, 4.6].map((x) => (
            <group key={x} position={[x, WHEEL_R, -8.1]}>
              <mesh material={m.navy} castShadow>
                <boxGeometry args={[1.3, 1.3, 0.3]} />
              </mesh>
              <mesh material={m.lens} position-z={-0.16}>
                <boxGeometry args={[0.5, 0.3, 0.04]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* The basket behind the robot, shown while scoring. */}
        <group ref={basket} position={[0, 0, BASKET_Z]} visible={false}>
          <mesh material={m.aluDark} position-y={BASKET_FLOOR / 2} castShadow>
            <cylinderGeometry args={[0.45, 0.6, BASKET_FLOOR, 16]} />
          </mesh>
          <mesh material={m.navy} position-y={BASKET_FLOOR - 0.1} castShadow receiveShadow>
            <boxGeometry args={[9, 0.2, 9]} />
          </mesh>
          {[
            [0, 4.4, 9, 0.2],
            [0, -4.4, 9, 0.2],
            [4.4, 0, 0.2, 9],
            [-4.4, 0, 0.2, 9],
          ].map(([x, z, w, d]) => (
            <mesh key={`${x}${z}`} material={m.basket} position={[x, BASKET_FLOOR + 2.2, z]} castShadow>
              <boxGeometry args={[w, 4.4, d]} />
            </mesh>
          ))}
          {[
            [0, 4.4, 9.2, 0.3],
            [0, -4.4, 9.2, 0.3],
            [4.4, 0, 0.3, 9.2],
            [-4.4, 0, 0.3, 9.2],
          ].map(([x, z, w, d]) => (
            <mesh key={`rim${x}${z}`} material={m.gold} position={[x, BASKET_FLOOR + 4.45, z]}>
              <boxGeometry args={[w, 0.3, d]} />
            </mesh>
          ))}
        </group>

        {/* The game piece while it is loose. */}
        <mesh ref={freeBlock} castShadow visible={false}>
          <boxGeometry args={[3.5, 1.5, 1.5]} />
          <meshStandardMaterial ref={freeBlockMat} color={C.gold} metalness={0.7} roughness={0.28} transparent />
        </mesh>
      </group>
    </group>
  );
}

// Starts the scoring cycle's clock on the frame after a restart is asked for.
function CycleClock({ cycleStartRef, restartRef }) {
  useFrame((frame) => {
    if (restartRef.current) {
      cycleStartRef.current = frame.clock.elapsedTime;
      restartRef.current = false;
    }
  });
  return null;
}

export default function FtcRobotScene({
  active = true,
  reduced = false,
  mode = 'explore',
  exploded = false,
  drive = 'forward',
  cycle = 0,
  spinRef,
  onPhase,
}) {
  const labels = useRef({});
  const cycleStart = useRef(null);
  const restart = useRef(true);

  // A new cycle starts when the mode changes or "run again" is pressed.
  useEffect(() => {
    restart.current = true;
  }, [cycle, mode]);

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={dprFor()}
        gl={glProps}
        shadows="percentage"
        frameloop={active ? 'always' : 'never'}
        camera={{ position: [0, 1.6, 4.8], fov: 32, near: 0.1, far: 60 }}
        className="soft-edges !absolute inset-0 touch-pan-y"
      >
        <Studio floor={false} bounds={2.8} keyLight={[3.2, 6.5, 3.6]} />
        <CycleClock cycleStartRef={cycleStart} restartRef={restart} />
        <Robot
          mode={mode}
          exploded={exploded}
          drive={drive}
          cycleStartRef={cycleStart}
          spinRef={spinRef}
          labelsRef={labels}
          onPhase={onPhase}
          reduced={reduced}
        />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PARTS.map((part) => (
          <span
            key={part.name}
            ref={(el) => {
              labels.current[part.name] = el;
            }}
            className="mono-label absolute left-0 top-0 whitespace-nowrap rounded-full border border-brand-navy/10 bg-white/90 px-2.5 py-1 text-[10px] text-brand-navy opacity-0 shadow-sheet backdrop-blur"
          >
            {part.label}
          </span>
        ))}
      </div>
    </div>
  );
}
