import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { C, dprFor, glProps } from './palette';
import { blueprintTexture, gearShape, shadowTexture } from './shapes';

// Curio: the lab robot from the home page hero. Built from primitives in brand
// colours: the chest carries the logo's C and the antenna is its gold bulb.

const WAVE_TIME = 1.9;

function sparkShape(size = 0.16) {
  const s = new THREE.Shape();
  const k = size;
  s.moveTo(0, k);
  s.quadraticCurveTo(k * 0.12, k * 0.12, k, 0);
  s.quadraticCurveTo(k * 0.12, -k * 0.12, 0, -k);
  s.quadraticCurveTo(-k * 0.12, -k * 0.12, -k, 0);
  s.quadraticCurveTo(-k * 0.12, k * 0.12, 0, k);
  return s;
}

function Curio({ reduced, wave, onPoke }) {
  const root = useRef(null);
  const body = useRef(null);
  const head = useRef(null);
  const eyes = useRef(null);
  const armR = useRef(null);
  const armL = useRef(null);
  const wheels = useRef([]);
  const bulb = useRef(null);
  const glow = useRef(null);
  const bulbLight = useRef(null);
  const shadow = useRef(null);
  const pointer = useRef({ x: 0, y: 0, last: -10 });
  const waveStart = useRef(-10);
  const pendingWave = useRef(false);
  const { gl, invalidate } = useThree();
  const shadowTex = useMemo(() => shadowTexture(), []);

  // Follow the mouse across the whole hero, not only over the canvas.
  useEffect(() => {
    if (reduced) return undefined;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = gl.domElement.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.38;
      pointer.current.x = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1);
      pointer.current.y = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1);
      pointer.current.last = performance.now() / 1000;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [gl, reduced]);

  // The "Say hi" button outside the canvas bumps `wave`.
  useEffect(() => {
    if (wave > 0) {
      pendingWave.current = true;
      invalidate();
    }
  }, [wave, invalidate]);

  const poke = (e) => {
    e.stopPropagation();
    pendingWave.current = true;
    invalidate();
    onPoke?.();
  };

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (pendingWave.current) {
      waveStart.current = t;
      pendingWave.current = false;
    }
    const sinceWave = t - waveStart.current;
    const waving = !reduced && sinceWave < WAVE_TIME;
    const happy = sinceWave < WAVE_TIME + 0.4;

    // Where to look: the mouse if it moved recently, otherwise a slow idle glance.
    const now = performance.now() / 1000;
    const tracking = !reduced && now - pointer.current.last < 3;
    const lookX = reduced ? 0.18 : tracking ? pointer.current.x * 0.6 : Math.sin(t * 0.45) * 0.35;
    const lookY = reduced ? 0.05 : tracking ? pointer.current.y * 0.3 : Math.sin(t * 0.3) * 0.06;
    const ease = 1 - Math.exp(-delta * 6);

    if (head.current) {
      head.current.rotation.y += (lookX - head.current.rotation.y) * ease;
      head.current.rotation.x += (lookY - head.current.rotation.x) * ease;
      head.current.rotation.z = waving ? Math.sin(sinceWave * 6) * 0.08 : 0;
    }
    if (root.current) {
      root.current.rotation.y += (lookX * 0.35 - root.current.rotation.y) * ease * 0.5;
    }
    const bob = reduced ? 0 : Math.sin(t * 1.7) * 0.035;
    if (body.current) body.current.position.y = bob;
    if (shadow.current) shadow.current.scale.setScalar(2.3 - bob * 3);

    // Blink every few seconds; squint happily after a wave.
    if (eyes.current) {
      const blink = !reduced && (t % 4.3) < 0.12;
      eyes.current.scale.y = blink ? 0.12 : happy && sinceWave >= 0 ? 0.45 : 1;
    }

    // Right arm waves, left arm sways a little.
    if (armR.current) {
      const target = waving
        ? 2.35 + Math.sin(sinceWave * 11) * 0.38 * Math.min(1, (WAVE_TIME - sinceWave) * 2)
        : reduced
          ? 0.12
          : 0.12 + Math.sin(t * 1.7) * 0.04;
      armR.current.rotation.z += (target - armR.current.rotation.z) * (waving ? 0.25 : ease);
    }
    if (armL.current) {
      const target = reduced ? -0.12 : -0.12 - Math.sin(t * 1.7 + 1) * 0.04;
      armL.current.rotation.z += (target - armL.current.rotation.z) * ease;
    }

    // Wheels roll a touch back and forth while idle.
    const roll = reduced ? 0 : Math.sin(t * 0.8) * 0.4;
    wheels.current.forEach((w) => {
      if (w) w.rotation.x = roll;
    });

    // The bulb breathes, and flashes when Curio is poked.
    const flash = happy && sinceWave >= 0 ? Math.max(0, 1 - sinceWave / (WAVE_TIME + 0.4)) : 0;
    const pulse = reduced ? 0.5 : 0.5 + Math.sin(t * 2.2) * 0.5;
    if (bulb.current) bulb.current.material.emissiveIntensity = 1.1 + pulse * 0.6 + flash * 2.2;
    if (glow.current) {
      glow.current.material.opacity = 0.16 + pulse * 0.1 + flash * 0.35;
      glow.current.scale.setScalar(1 + pulse * 0.12 + flash * 0.6);
    }
    if (bulbLight.current) bulbLight.current.intensity = 1.2 + pulse * 0.8 + flash * 4;

    // In reduced-motion mode the scene renders on demand: keep drawing only
    // while the arm settles after a poke.
    if (reduced && sinceWave < WAVE_TIME + 0.5) invalidate();
  });

  const setWheel = (i) => (el) => {
    wheels.current[i] = el;
  };

  const shell = <meshStandardMaterial color={C.shell} roughness={0.38} metalness={0.05} />;
  const navy = <meshStandardMaterial color={C.navy} roughness={0.45} metalness={0.12} />;

  return (
    <group ref={root} position={[0, -1.05, 0]}>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position={[0, 0.006, 0]} scale={2.3}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group
        ref={body}
        onClick={poke}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        {/* Drive base and wheels */}
        <RoundedBox args={[1.0, 0.42, 0.78]} radius={0.13} smoothness={4} position={[0, 0.44, 0]}>
          {navy}
        </RoundedBox>
        {[-1, 1].map((side, i) => (
          <group key={side} position={[side * 0.6, 0.33, 0]}>
            <mesh ref={setWheel(i)} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.33, 0.33, 0.2, 40]} />
              <meshStandardMaterial color={C.rubber} roughness={0.85} />
            </mesh>
            <mesh rotation-z={Math.PI / 2} position={[side * 0.02, 0, 0]}>
              <cylinderGeometry args={[0.17, 0.17, 0.22, 32]} />
              <meshStandardMaterial color={C.gold} roughness={0.3} metalness={0.45} />
            </mesh>
            <mesh rotation-z={Math.PI / 2} position={[side * 0.04, 0, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.24, 16]} />
              {navy}
            </mesh>
          </group>
        ))}

        {/* Torso with the logo's C and bulb on the chest */}
        <RoundedBox args={[1.2, 0.92, 0.84]} radius={0.22} smoothness={5} position={[0, 1.07, 0]}>
          {shell}
        </RoundedBox>
        <RoundedBox args={[0.8, 0.6, 0.06]} radius={0.1} smoothness={4} position={[0, 1.08, 0.41]}>
          <meshStandardMaterial color={C.navy} roughness={0.3} metalness={0.2} />
        </RoundedBox>
        <mesh position={[0, 1.08, 0.46]} rotation-z={Math.PI * 0.19}>
          <torusGeometry args={[0.19, 0.055, 18, 56, Math.PI * 1.62]} />
          <meshStandardMaterial color={C.blueLight} emissive={C.blue} emissiveIntensity={0.35} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.08, 0.47]}>
          <sphereGeometry args={[0.07, 24, 24]} />
          <meshStandardMaterial color={C.gold} emissive={C.goldGlow} emissiveIntensity={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0.29, 1.27, 0.45]}>
          <extrudeGeometry args={[sparkShape(0.07), { depth: 0.015, bevelEnabled: false }]} />
          <meshStandardMaterial color={C.gold} emissive={C.goldGlow} emissiveIntensity={0.6} />
        </mesh>

        {/* Arms */}
        {[
          [1, armR],
          [-1, armL],
        ].map(([side, ref]) => (
          <group key={side} ref={ref} position={[side * 0.7, 1.34, 0]}>
            <mesh>
              <sphereGeometry args={[0.13, 24, 24]} />
              <meshStandardMaterial color={C.blue} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.32, 0]}>
              <capsuleGeometry args={[0.085, 0.38, 8, 16]} />
              {navy}
            </mesh>
            <mesh position={[0, -0.64, 0]} rotation-z={Math.PI * 1.3}>
              <torusGeometry args={[0.1, 0.036, 10, 24, Math.PI * 1.4]} />
              <meshStandardMaterial color={C.gold} roughness={0.3} metalness={0.4} />
            </mesh>
          </group>
        ))}

        {/* Neck and head */}
        <mesh position={[0, 1.6, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.18, 24]} />
          {navy}
        </mesh>
        <group ref={head} position={[0, 1.64, 0]}>
          <RoundedBox args={[1.1, 0.76, 0.82]} radius={0.24} smoothness={5} position={[0, 0.37, 0]}>
            {shell}
          </RoundedBox>
          <RoundedBox args={[0.88, 0.48, 0.06]} radius={0.17} smoothness={4} position={[0, 0.38, 0.4]}>
            <meshStandardMaterial color={C.ink} roughness={0.18} metalness={0.3} />
          </RoundedBox>
          <group ref={eyes} position={[0, 0.41, 0.44]}>
            {[-0.2, 0.2].map((x) => (
              <mesh key={x} position={[x, 0, 0]} scale={[1, 1.25, 0.45]}>
                <sphereGeometry args={[0.085, 24, 24]} />
                <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={1.6} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <mesh position={[0, 0.27, 0.44]} rotation-z={Math.PI}>
            <torusGeometry args={[0.075, 0.016, 8, 24, Math.PI]} />
            <meshStandardMaterial color={C.sky} emissive={C.sky} emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * 0.57, 0.37, 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 28]} />
              <meshStandardMaterial color={C.blue} roughness={0.35} />
            </mesh>
          ))}
          {/* Antenna with the gold bulb */}
          <mesh position={[0, 0.78, 0]}>
            <sphereGeometry args={[0.055, 16, 16]} />
            {navy}
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 0.32, 12]} />
            {navy}
          </mesh>
          <mesh ref={bulb} position={[0, 1.17, 0]}>
            <sphereGeometry args={[0.1, 28, 28]} />
            <meshStandardMaterial color={C.gold} emissive={C.goldGlow} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          <mesh ref={glow} position={[0, 1.17, 0]}>
            <sphereGeometry args={[0.2, 24, 24]} />
            <meshBasicMaterial color={C.goldGlow} transparent opacity={0.2} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <pointLight ref={bulbLight} position={[0, 1.2, 0.2]} color={C.goldGlow} intensity={1.5} distance={3} decay={2} />
        </group>
      </group>
    </group>
  );
}

function FloatingParts({ reduced }) {
  const group = useRef(null);
  const small = useMemo(() => gearShape(10, 0.26, 0.12, 0.3), []);
  const large = useMemo(() => gearShape(14, 0.36, 0.13, 0.28), []);
  const spark = useMemo(() => sparkShape(0.16), []);
  const extrude = { depth: 0.06, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 };

  useFrame((state, delta) => {
    if (reduced || !group.current) return;
    const [g1, g2, s] = group.current.children;
    g1.rotation.z += delta * 0.5;
    g2.rotation.z -= delta * 0.36;
    s.rotation.y += delta * 0.9;
    const t = state.clock.elapsedTime;
    g1.position.y = 1.45 + Math.sin(t * 0.9) * 0.08;
    g2.position.y = 1.7 + Math.sin(t * 0.7 + 1) * 0.1;
    s.position.y = 1.25 + Math.sin(t * 1.2 + 2) * 0.06;
  });

  return (
    <group ref={group}>
      <mesh position={[-1.55, 1.45, -0.6]} rotation={[0.25, 0.4, 0]}>
        <extrudeGeometry args={[small, extrude]} />
        <meshStandardMaterial color={C.gold} roughness={0.35} metalness={0.45} />
      </mesh>
      <mesh position={[1.6, 1.7, -0.9]} rotation={[-0.2, -0.5, 0]}>
        <extrudeGeometry args={[large, extrude]} />
        <meshStandardMaterial color={C.blue} roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[1.15, 1.25, 0.3]}>
        <extrudeGeometry args={[spark, { depth: 0.03, bevelEnabled: false }]} />
        <meshStandardMaterial color={C.gold} emissive={C.goldGlow} emissiveIntensity={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

// Pull the camera back when the canvas is narrower than it is tall, so the
// floating gears stay inside the frame on tablets and small laptops.
function FitCamera() {
  const last = useRef(0);
  useFrame(({ camera, size }) => {
    const aspect = size.width / size.height;
    if (Math.abs(aspect - last.current) < 0.01) return;
    last.current = aspect;
    const halfWidth = 2.05;
    const needed = halfWidth / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * aspect) - 0.9;
    const z = Math.max(6.6, needed);
    camera.position.set(0, 1.0 + (z - 6.6) * 0.08, z);
    camera.lookAt(0, 0.55, 0);
  });
  return null;
}

function Floor() {
  const tex = useMemo(() => blueprintTexture({ cells: 16 }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, -1.05, 0]}>
      <circleGeometry args={[2.8, 64]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

export default function CurioScene({ active, reduced, wave, onPoke }) {
  return (
    <Canvas
      flat
      dpr={dprFor()}
      gl={glProps}
      camera={{ position: [0, 1.0, 6.6], fov: 32 }}
      frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
      onPointerMissed={() => {
        document.body.style.cursor = '';
      }}
    >
      <FitCamera />
      <hemisphereLight args={['#ffffff', '#e8dcc2', 1.15]} />
      <directionalLight position={[3, 5, 4]} intensity={2.1} />
      <directionalLight position={[-4, 2.5, -2]} intensity={0.9} color={C.sky} />
      <Floor />
      <Curio reduced={reduced} wave={wave} onPoke={onPoke} />
      <FloatingParts reduced={reduced} />
    </Canvas>
  );
}
