import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { C } from './palette';

// Product-shot lighting shared by the 3D scenes: a soft studio room for metal
// and plastic to reflect (built locally, nothing is downloaded), one key light
// that casts soft shadows, a cool fill from the other side, and an optional
// invisible floor that only shows those shadows.
export default function Studio({
  envIntensity = 0.85,
  keyLight = [3.5, 6.5, 4],
  keyIntensity = 2.1,
  bounds = 2.6,
  mapSize = 1024,
  floor = true,
  floorY = 0,
  shadowOpacity = 0.2,
}) {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.035);
    pmrem.dispose();
    return target;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);

  return (
    <>
      <Environment map={env.texture} environmentIntensity={envIntensity} />
      <hemisphereLight args={['#ffffff', '#e6dccb', 0.35]} />
      <directionalLight
        position={keyLight}
        intensity={keyIntensity}
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={5}
        shadow-camera-left={-bounds}
        shadow-camera-right={bounds}
        shadow-camera-top={bounds}
        shadow-camera-bottom={-bounds}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
      />
      <directionalLight position={[-4, 2.5, -3]} intensity={0.55} color="#cfe0ff" />
      {floor && (
        <mesh rotation-x={-Math.PI / 2} position-y={floorY} receiveShadow renderOrder={-1}>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial transparent opacity={shadowOpacity} color={C.navy} depthWrite={false} />
        </mesh>
      )}
    </>
  );
}
