import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import Studio from './Studio';
import { C, dprFor, glProps } from './palette';

/*
 * The hero: a desktop robot arm assembling a circuit board. It picks a
 * microcontroller, a capacitor and an LED out of a parts tray and places each
 * on its pads; then the board powers up, the LED lights, and the parts go back
 * for the next round. The arm is solved with inverse kinematics every frame:
 * base yaw, shoulder, elbow, a wrist that keeps the gripper pointing down, and
 * a wrist roll that lines each part up with its pads. On a mouse or trackpad,
 * moving over the scene takes over: the gripper follows the pointer until it
 * rests, then the arm goes back to work.
 */

const SHOULDER_Y = 0.72;
const L1 = 1.1; // shoulder to elbow
const L2 = 0.95; // elbow to wrist
const TOOL = 0.39; // wrist to the grip point
const REACH = L1 + L2 - 0.02;
const TRAY_TOP = 0.065;
const BOARD_TOP = 0.05;
const GRAB = [0.045, 0.1, 0.085]; // grip height above each part's base

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const seg = (t, a, b) => ease((t - a) / (b - a));
const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));
const yawOf = (v) => Math.atan2(v.x, v.z);
// Parts look the same turned half way round, so take the shorter roll.
const halfTurn = (a) => a - Math.PI * Math.round(a / Math.PI);

const TRAY = { x: -1.1, z: 0.73, turn: 0.38 };
const TRAY_SPOTS = [-0.4, 0, 0.4].map(
  (d) => new THREE.Vector3(TRAY.x + Math.sin(TRAY.turn) * d, TRAY_TOP, TRAY.z + Math.cos(TRAY.turn) * d),
);
const BOARD = { x: 1.12, z: 0.72, turn: -0.35, w: 1.0, d: 0.75 };
const PADS = [
  [-0.22, 0.02],
  [0.16, -0.17],
  [0.3, 0.19],
];
const BOARD_SPOTS = PADS.map(([lx, lz]) => {
  const c = Math.cos(BOARD.turn);
  const s = Math.sin(BOARD.turn);
  return new THREE.Vector3(BOARD.x + lx * c + lz * s, BOARD_TOP, BOARD.z - lx * s + lz * c);
});
const PICK = TRAY_SPOTS.map((p, i) => p.clone().setY(p.y + GRAB[i]));
const PLACE = BOARD_SPOTS.map((p, i) => p.clone().setY(p.y + GRAB[i]));
// How each part sits: square to the tray, then square to the board.
const TRAY_ROT = PICK.map((p) => yawOf(p));
const PLACE_ROLL = PLACE.map((p) => halfTurn(yawOf(p) - BOARD.turn));
const HOME = new THREE.Vector3(0.1, 0.95, 0.95);
const SHOW = new THREE.Vector3(BOARD.x - 0.15, 0.8, BOARD.z - 0.1);

// The routine as a list of moves: where the gripper goes, how open it is, and its roll.
function buildTimeline() {
  const moves = [];
  const marks = { pick: [], place: [] };
  const steps = [];
  let t = 0;
  let at = HOME.clone();
  let roll = 0;
  const move = (to, dur, { arc = 0, grip = [1, 1], toRoll = roll } = {}) => {
    moves.push({ t0: t, t1: t + dur, from: at.clone(), to: to.clone(), arc, grip, roll: [roll, toRoll] });
    t += dur;
    at = to.clone();
    roll = toRoll;
  };
  const above = (v, h = 0.4) => new THREE.Vector3(v.x, v.y + h, v.z);
  PICK.forEach((p, i) => {
    steps.push(t);
    move(above(p), 0.9, { arc: 0.25, toRoll: 0 });
    move(p, 0.35);
    move(p, 0.25, { grip: [1, 0] });
    marks.pick.push(t);
    steps.push(t);
    move(above(p), 0.3, { grip: [0, 0] });
    move(above(PLACE[i]), 1.0, { arc: 0.3, grip: [0, 0], toRoll: PLACE_ROLL[i] });
    move(PLACE[i], 0.35, { grip: [0, 0] });
    move(PLACE[i], 0.25, { grip: [0, 1] });
    marks.place.push(t);
    move(above(PLACE[i]), 0.3);
  });
  steps.push(t);
  move(SHOW, 0.8, { arc: 0.1, toRoll: 0 });
  const glowAt = t;
  move(SHOW, 1.8);
  const resetAt = t;
  steps.push(t);
  move(HOME, 1.0, { arc: 0.15 });
  move(HOME, 0.9);
  return { moves, length: t, marks, glowAt, resetAt, steps };
}
const TL = buildTimeline();

const pose = { grip: 1, roll: 0 };
function toolAt(t, out) {
  const m = TL.moves.find((mv) => t < mv.t1) ?? TL.moves[TL.moves.length - 1];
  const u = ease((t - m.t0) / (m.t1 - m.t0));
  out.lerpVectors(m.from, m.to, u);
  out.y += Math.sin(Math.PI * u) * m.arc;
  pose.grip = m.grip[0] + (m.grip[1] - m.grip[0]) * u;
  pose.roll = m.roll[0] + (m.roll[1] - m.roll[0]) * u;
  return pose;
}

function stepAt(t) {
  let i = 0;
  while (i < TL.steps.length - 1 && t >= TL.steps[i + 1]) i += 1;
  return i;
}

// Two-link IK in the arm's vertical plane, with the wrist keeping the tool pointing down.
function solve(target, out) {
  out.yaw = Math.atan2(target.x, target.z);
  let r = Math.hypot(target.x, target.z);
  let y = target.y + TOOL - SHOULDER_Y;
  let d = Math.hypot(r, y);
  if (d > REACH) {
    r *= REACH / d;
    y *= REACH / d;
    d = REACH;
  }
  d = Math.max(d, 0.35);
  const gamma = Math.acos(THREE.MathUtils.clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const alpha = Math.atan2(r, y);
  const beta = Math.acos(THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  out.shoulder = alpha - beta;
  out.elbow = Math.PI - gamma;
  out.wrist = Math.PI - out.shoulder - out.elbow;
  return out;
}

// The board's artwork: solder mask, copper, gold pads and silkscreen. The
// glow copy holds only the copper and pads, so they can light up.
function boardTextures() {
  const W = 1024;
  const H = 768;
  const make = (glowOnly) => {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = glowOnly ? '#000' : '#0f2c6b';
    ctx.fillRect(0, 0, W, H);
    const px = (lx, lz) => [W / 2 + lx * W, H / 2 + lz * W];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = glowOnly ? '#ffd36a' : '#3a66c2';
    ctx.lineWidth = 11;
    const routes = [
      [[-0.15, 0.02], [0.02, 0.02], [0.1, -0.06], [0.16, -0.12]],
      [[0.16, -0.22], [0.31, -0.22], [0.39, -0.14], [0.39, 0.1], [0.33, 0.16]],
      [[-0.22, 0.14], [-0.22, 0.27], [0.14, 0.27], [0.27, 0.22]],
      [[-0.43, -0.28], [-0.29, -0.28], [-0.29, -0.08]],
      [[-0.43, 0.3], [-0.33, 0.3], [-0.29, 0.26], [-0.29, 0.12]],
      [[-0.15, -0.08], [-0.02, -0.21], [0.08, -0.21]],
    ];
    for (const r of routes) {
      ctx.beginPath();
      r.forEach(([x, z], i) => {
        const [cx, cy] = px(x, z);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
    }
    ctx.fillStyle = glowOnly ? '#ffe08a' : '#d9a63a';
    const rect = (x, z, w, d) => {
      const [cx, cy] = px(x, z);
      ctx.fillRect(cx - (w * W) / 2, cy - (d * W) / 2, w * W, d * W);
    };
    // Microcontroller: two rows of pin pads.
    for (let k = 0; k < 5; k += 1) {
      rect(-0.22 - 0.075, -0.08 + k * 0.04, 0.035, 0.022);
      rect(-0.22 + 0.075, -0.08 + k * 0.04, 0.035, 0.022);
    }
    const round = (x, z, r) => {
      const [cx, cy] = px(x, z);
      ctx.beginPath();
      ctx.arc(cx, cy, r * W, 0, Math.PI * 2);
      ctx.fill();
    };
    round(0.16, -0.12, 0.022);
    round(0.16, -0.22, 0.022);
    round(0.27, 0.22, 0.018);
    round(0.33, 0.16, 0.018);
    round(-0.43, -0.28, 0.03);
    round(-0.43, 0.3, 0.03);
    if (!glowOnly) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      const [ux, uy] = px(-0.22, 0.02);
      ctx.strokeRect(ux - 0.1 * W, uy - 0.14 * W, 0.2 * W, 0.28 * W);
      const [cx, cy] = px(0.16, -0.17);
      ctx.beginPath();
      ctx.arc(cx, cy, 0.085 * W, 0, Math.PI * 2);
      ctx.stroke();
      const [lx, ly] = px(0.3, 0.19);
      ctx.beginPath();
      ctx.arc(lx, ly, 0.07 * W, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 34px "JetBrains Mono Variable", ui-monospace, monospace';
      ctx.fillText('TCC-01', 64, 86);
      ctx.font = '500 24px "JetBrains Mono Variable", ui-monospace, monospace';
      ctx.fillText('BE CURIOUS', 64, H - 56);
      ctx.fillText('U1', ux - 20, uy - 0.16 * W);
      ctx.fillText('C1', cx + 0.1 * W, cy + 8);
      ctx.fillText('D1', lx + 0.08 * W, ly + 8);
      ctx.strokeRect(28, 28, W - 56, H - 56);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  };
  return { map: make(false), glow: make(true) };
}

// A soft round mat that fades into the page, so the bench has a floor.
function matTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(214, 208, 195, 0.9)');
  g.addColorStop(0.55, 'rgba(226, 221, 209, 0.55)');
  g.addColorStop(0.92, 'rgba(240, 236, 227, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const baseProfile = [
  [0, 0],
  [0.6, 0],
  [0.62, 0.03],
  [0.6, 0.12],
  [0.5, 0.2],
  [0.44, 0.22],
  [0, 0.22],
].map(([x, y]) => new THREE.Vector2(x, y));

function useArmMaterials() {
  const m = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({ color: '#f5f3ef', roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
      joint: new THREE.MeshStandardMaterial({ color: '#163a8a', metalness: 0.35, roughness: 0.32 }),
      gold: new THREE.MeshStandardMaterial({ color: C.gold, metalness: 0.8, roughness: 0.25 }),
      alu: new THREE.MeshStandardMaterial({ color: '#c6ccd5', metalness: 0.92, roughness: 0.28 }),
      pad: new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.8 }),
      dark: new THREE.MeshStandardMaterial({ color: '#1c2028', metalness: 0.2, roughness: 0.5 }),
      tray: new THREE.MeshStandardMaterial({ color: '#e9ecf0', metalness: 0.05, roughness: 0.55 }),
      pin: new THREE.MeshStandardMaterial({ color: '#d4d8de', metalness: 0.95, roughness: 0.2 }),
      cap: new THREE.MeshStandardMaterial({ color: '#2457c5', metalness: 0.2, roughness: 0.35 }),
      cable: new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.6 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}

// Parts are modelled with their base at the origin.
function Chip({ m }) {
  return (
    <group>
      <mesh material={m.dark} position-y={0.035} castShadow>
        <boxGeometry args={[0.13, 0.05, 0.22]} />
      </mesh>
      {[-1, 1].flatMap((side) =>
        [-0.08, -0.04, 0, 0.04, 0.08].map((z) => (
          <mesh key={`${side}${z}`} material={m.pin} position={[side * 0.075, 0.02, z]}>
            <boxGeometry args={[0.035, 0.02, 0.018]} />
          </mesh>
        )),
      )}
      <mesh position={[-0.035, 0.061, -0.08]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.012, 12]} />
        <meshBasicMaterial color="#8d96a4" />
      </mesh>
    </group>
  );
}

function Capacitor({ m }) {
  return (
    <group>
      <mesh material={m.cap} position-y={0.085} castShadow>
        <cylinderGeometry args={[0.062, 0.062, 0.16, 24]} />
      </mesh>
      <mesh material={m.pin} position-y={0.166}>
        <cylinderGeometry args={[0.057, 0.057, 0.004, 24]} />
      </mesh>
      <mesh position={[0, 0.085, 0.0625]}>
        <planeGeometry args={[0.028, 0.15]} />
        <meshBasicMaterial color="#c9d6f2" />
      </mesh>
    </group>
  );
}

function Led({ glowRef, domeRef }) {
  return (
    <group>
      <mesh position-y={0.006}>
        <cylinderGeometry args={[0.058, 0.058, 0.012, 20]} />
        <meshStandardMaterial color="#e8b43a" roughness={0.3} />
      </mesh>
      <mesh position-y={0.06} castShadow>
        <cylinderGeometry args={[0.048, 0.048, 0.1, 20]} />
        <meshStandardMaterial ref={glowRef} color="#ffd36a" emissive={C.goldGlow} emissiveIntensity={0} roughness={0.15} transparent opacity={0.9} />
      </mesh>
      <mesh position-y={0.11}>
        <sphereGeometry args={[0.048, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial ref={domeRef} color="#ffd36a" emissive={C.goldGlow} emissiveIntensity={0} roughness={0.15} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

function Bench({ follow, reduced, readoutRef, onStep }) {
  const m = useArmMaterials();
  const turret = useRef(null);
  const shoulder = useRef(null);
  const elbow = useRef(null);
  const wrist = useRef(null);
  const roll = useRef(null);
  const fingers = useRef({});
  const parts = useRef([]);
  const boardMat = useRef(null);
  const led = useRef(null);
  const ledDome = useRef(null);
  const ledLight = useRef(null);
  const state = useRef({
    clock: 0,
    tool: HOME.clone(),
    grip: 1,
    roll: 0,
    joints: { yaw: 0, shoulder: 0, elbow: 0, wrist: 0 },
    px: 0,
    py: 0,
    moved: -100,
    aim: new THREE.Vector3(),
    step: -1,
    text: 0,
  });
  const scratch = useMemo(
    () => ({ target: new THREE.Vector3(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.32), hit: new THREE.Vector3() }),
    [],
  );

  const board = useMemo(() => boardTextures(), []);
  const mat = useMemo(() => matTexture(), []);
  const baseGeometry = useMemo(() => new THREE.LatheGeometry(baseProfile, 48), []);
  useEffect(
    () => () => {
      board.map.dispose();
      board.glow.dispose();
      mat.dispose();
      baseGeometry.dispose();
    },
    [board, mat, baseGeometry],
  );

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = state.current;
    const now = frame.clock.elapsedTime;
    if (frame.pointer.x !== s.px || frame.pointer.y !== s.py) {
      s.px = frame.pointer.x;
      s.py = frame.pointer.y;
      s.moved = now;
    }
    const following = follow && now - s.moved < 2.2;
    if (!following && !reduced) s.clock = (s.clock + dt) % TL.length;
    const t = reduced ? TL.glowAt + 0.9 : s.clock;

    // Where the gripper should be: on its routine, or under the pointer.
    const p = toolAt(t, scratch.target);
    let { grip } = p;
    let rollTo = p.roll;
    if (following) {
      frame.raycaster.setFromCamera(frame.pointer, frame.camera);
      if (frame.raycaster.ray.intersectPlane(scratch.plane, scratch.hit)) {
        const r = Math.hypot(scratch.hit.x, scratch.hit.z);
        const k = THREE.MathUtils.clamp(r, 0.75, 1.85) / Math.max(r, 1e-3);
        s.aim.set(scratch.hit.x * k, 0.32, Math.max(0.2, scratch.hit.z * k));
      }
      scratch.target.copy(s.aim);
      grip = s.grip;
      rollTo = s.roll;
    }
    const rate = following ? 6 : 14;
    s.tool.x = damp(s.tool.x, scratch.target.x, rate, dt);
    s.tool.y = damp(s.tool.y, scratch.target.y, rate, dt);
    s.tool.z = damp(s.tool.z, scratch.target.z, rate, dt);
    s.grip = damp(s.grip, grip, 16, dt);
    s.roll = damp(s.roll, rollTo, 12, dt);

    const j = solve(s.tool, s.joints);
    if (turret.current) turret.current.rotation.y = j.yaw;
    if (shoulder.current) shoulder.current.rotation.x = j.shoulder;
    if (elbow.current) elbow.current.rotation.x = j.elbow;
    if (wrist.current) wrist.current.rotation.x = j.wrist;
    if (roll.current) roll.current.rotation.y = s.roll;
    const gap = 0.08 + s.grip * 0.05;
    if (fingers.current.l) fingers.current.l.position.x = gap;
    if (fingers.current.r) fingers.current.r.position.x = -gap;

    // The parts: in the tray, in the gripper, on the board; then back again.
    const { marks, glowAt, resetAt } = TL;
    parts.current.forEach((part, i) => {
      if (!part) return;
      let size = 1;
      if (t < marks.pick[i] || t >= resetAt + 0.45) {
        part.position.copy(TRAY_SPOTS[i]);
        part.rotation.y = TRAY_ROT[i];
        if (t >= resetAt) size = seg(t, resetAt + 0.45, resetAt + 1.0);
      } else if (t < marks.place[i]) {
        part.position.set(s.tool.x, s.tool.y - GRAB[i], s.tool.z);
        part.rotation.y = j.yaw - s.roll;
      } else {
        part.position.copy(BOARD_SPOTS[i]);
        part.rotation.y = yawOf(PLACE[i]) - PLACE_ROLL[i];
        if (t >= resetAt) size = 1 - seg(t, resetAt, resetAt + 0.4);
      }
      part.scale.setScalar(Math.max(0.001, size));
    });

    // Power on.
    const live = seg(t, glowAt, glowAt + 0.5) * (1 - seg(t, resetAt - 0.2, resetAt + 0.3));
    const flicker = 0.88 + 0.12 * Math.sin(now * 9);
    if (boardMat.current) boardMat.current.emissiveIntensity = live * 1.5 * flicker;
    if (led.current) led.current.emissiveIntensity = live * 3;
    if (ledDome.current) ledDome.current.emissiveIntensity = live * 3;
    if (ledLight.current) ledLight.current.intensity = live * 1.2;

    // What the arm is doing, for the caption and the joint readout.
    const step = following ? -2 : stepAt(t);
    if (step !== s.step) {
      s.step = step;
      onStep?.(step);
    }
    if (readoutRef && now - s.text > 0.1) {
      s.text = now;
      const deg = (a) => `${Math.round(THREE.MathUtils.radToDeg(a))}°`;
      const set = (key, text) => {
        if (readoutRef.current[key]) readoutRef.current[key].textContent = text;
      };
      set('yaw', deg(j.yaw));
      set('shoulder', deg(j.shoulder));
      set('elbow', deg(j.elbow));
      set('wrist', deg(j.wrist));
      set('grip', `${Math.round((1 - s.grip) * 100)}%`);
    }
  });

  return (
    <group>
      {/* Bench mat */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.001} renderOrder={-2}>
        <circleGeometry args={[2.3, 64]} />
        <meshStandardMaterial map={mat} transparent depthWrite={false} roughness={0.95} />
      </mesh>

      {/* The arm */}
      <mesh geometry={baseGeometry} material={m.shell} castShadow receiveShadow />
      <mesh material={m.joint} position-y={0.225}>
        <cylinderGeometry args={[0.45, 0.45, 0.02, 48]} />
      </mesh>
      <mesh material={m.cable} position={[-0.3, 0.05, -0.62]} rotation={[Math.PI / 2, 0, 0.5]}>
        <cylinderGeometry args={[0.028, 0.028, 0.5, 10]} />
      </mesh>
      <group ref={turret}>
        <mesh material={m.shell} position-y={0.4} castShadow>
          <cylinderGeometry args={[0.34, 0.4, 0.34, 40]} />
        </mesh>
        <mesh material={m.gold} position-y={0.57}>
          <cylinderGeometry args={[0.345, 0.345, 0.025, 40]} />
        </mesh>
        <group ref={shoulder} position-y={SHOULDER_Y}>
          <mesh material={m.joint} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.56, 36]} />
          </mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} material={m.gold} position-x={sx * 0.285} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.15, 0.15, 0.02, 28]} />
            </mesh>
          ))}
          <mesh material={m.shell} position-y={L1 / 2} castShadow>
            <capsuleGeometry args={[0.15, L1 - 0.3, 8, 24]} />
          </mesh>
          <mesh material={m.joint} position={[0, L1 / 2, 0.152]}>
            <boxGeometry args={[0.07, L1 * 0.55, 0.012]} />
          </mesh>
          <group ref={elbow} position-y={L1}>
            <mesh material={m.joint} rotation-z={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.19, 0.19, 0.42, 32]} />
            </mesh>
            <mesh material={m.gold} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.195, 0.195, 0.04, 32]} />
            </mesh>
            <mesh material={m.shell} position-y={L2 / 2} castShadow>
              <capsuleGeometry args={[0.12, L2 - 0.24, 8, 24]} />
            </mesh>
            <group ref={wrist} position-y={L2}>
              <mesh material={m.joint} rotation-z={Math.PI / 2} castShadow>
                <cylinderGeometry args={[0.13, 0.13, 0.3, 28]} />
              </mesh>
              <group ref={roll}>
                <mesh material={m.shell} position-y={0.13} castShadow>
                  <cylinderGeometry args={[0.1, 0.11, 0.16, 28]} />
                </mesh>
                <mesh material={m.gold} position-y={0.215}>
                  <cylinderGeometry args={[0.105, 0.105, 0.015, 28]} />
                </mesh>
                <mesh material={m.alu} position-y={0.245} castShadow>
                  <boxGeometry args={[0.32, 0.045, 0.09]} />
                </mesh>
                {['l', 'r'].map((side) => (
                  <group
                    key={side}
                    ref={(el) => {
                      fingers.current[side] = el;
                    }}
                    position={[side === 'l' ? 0.13 : -0.13, 0, 0]}
                  >
                    <mesh material={m.alu} position-y={0.32} castShadow>
                      <boxGeometry args={[0.025, 0.14, 0.075]} />
                    </mesh>
                    <mesh material={m.pad} position={[side === 'l' ? -0.016 : 0.016, 0.36, 0]}>
                      <boxGeometry args={[0.008, 0.06, 0.065]} />
                    </mesh>
                  </group>
                ))}
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* Parts tray */}
      <group position={[TRAY.x, 0, TRAY.z]} rotation-y={TRAY.turn}>
        <mesh material={m.tray} position-y={TRAY_TOP / 2} castShadow receiveShadow>
          <boxGeometry args={[0.46, TRAY_TOP, 1.22]} />
        </mesh>
        {[-0.2, 0.2].map((z) => (
          <mesh key={z} material={m.tray} position={[0, TRAY_TOP + 0.012, z]}>
            <boxGeometry args={[0.46, 0.024, 0.02]} />
          </mesh>
        ))}
      </group>
      <group
        ref={(el) => {
          parts.current[0] = el;
        }}
        position={TRAY_SPOTS[0]}
      >
        <Chip m={m} />
      </group>
      <group
        ref={(el) => {
          parts.current[1] = el;
        }}
        position={TRAY_SPOTS[1]}
      >
        <Capacitor m={m} />
      </group>
      <group
        ref={(el) => {
          parts.current[2] = el;
        }}
        position={TRAY_SPOTS[2]}
      >
        <Led glowRef={led} domeRef={ledDome} />
      </group>

      {/* The circuit board, on standoffs */}
      <group position={[BOARD.x, 0, BOARD.z]} rotation-y={BOARD.turn}>
        <mesh material={m.dark} position-y={0.032} castShadow receiveShadow>
          <boxGeometry args={[BOARD.w + 0.03, 0.032, BOARD.d + 0.03]} />
        </mesh>
        {[
          [-0.45, -0.33],
          [0.45, -0.33],
          [-0.45, 0.33],
          [0.45, 0.33],
        ].map(([x, z]) => (
          <mesh key={`${x}${z}`} material={m.gold} position={[x, 0.008, z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.016, 12]} />
          </mesh>
        ))}
        <mesh position-y={BOARD_TOP - 0.001} rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[BOARD.w, BOARD.d]} />
          <meshStandardMaterial ref={boardMat} map={board.map} emissiveMap={board.glow} emissive={C.goldGlow} emissiveIntensity={0} roughness={0.45} metalness={0.1} />
        </mesh>
        <pointLight ref={ledLight} position={[0.3, 0.3, 0.19]} color={C.goldGlow} intensity={0} distance={1.6} decay={2} />
      </group>
    </group>
  );
}

function Rig() {
  useFrame((frame, delta) => {
    const aspect = frame.size.width / Math.max(1, frame.size.height);
    const cam = frame.camera;
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const dist = Math.max(1.35 / tanHalf, 1.9 / (tanHalf * aspect));
    // A little parallax with the pointer.
    const yaw = 0.42 + frame.pointer.x * 0.06;
    const elev = 0.38 + frame.pointer.y * 0.03;
    const look = [0.12, 0.7, 0.5];
    const k = 1 - Math.exp(-4 * Math.min(delta, 0.05));
    cam.position.x += (look[0] + Math.sin(yaw) * Math.cos(elev) * dist - cam.position.x) * k;
    cam.position.y += (look[1] + Math.sin(elev) * dist - cam.position.y) * k;
    cam.position.z += (look[2] + Math.cos(yaw) * Math.cos(elev) * dist - cam.position.z) * k;
    cam.lookAt(...look);
  });
  return null;
}

export default function ArmScene({ active = true, reduced = false, follow = false, hold = false, readoutRef, onStep }) {
  return (
    <Canvas
      dpr={dprFor()}
      gl={glProps}
      shadows="percentage"
      frameloop={active && !hold ? 'always' : 'never'}
      camera={{ position: [3, 3, 7.5], fov: 30, near: 0.1, far: 50 }}
      className="!absolute inset-0"
    >
      <Studio bounds={3} keyLight={[2.5, 6.5, 4.5]} shadowOpacity={0.14} floorY={0.002} />
      <Rig />
      <Bench follow={follow} reduced={reduced} readoutRef={readoutRef} onStep={onStep} />
    </Canvas>
  );
}
