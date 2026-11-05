import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MAX_SPOTLIGHTS = 6;

/**
 * Night-mode spotlights for the projects nearest the camera.
 *
 * three.js recompiles every material's shader when the number of lights in the
 * scene changes, so mounting one spotlight per project as it scrolled into view
 * caused a visible hitch each time. This keeps a fixed pool of lights and only
 * moves them to the closest projects.
 */
export function ProjectSpotlights({ positions }: { positions: [number, number, number][] }) {
  const count = Math.min(positions.length, MAX_SPOTLIGHTS);
  const lights = useRef<(THREE.SpotLight | null)[]>([]);
  const targets = useMemo(() => Array.from({ length: count }, () => new THREE.Object3D()), [count]);
  const order = useMemo(() => positions.map((_, i) => i), [positions]);
  const local = useMemo(() => new THREE.Vector3(), []);
  const parentRef = useRef<THREE.Group>(null);

  useFrame(({ camera }) => {
    if (!parentRef.current || count === 0) return;
    // Camera position expressed in the projects' coordinate space.
    parentRef.current.worldToLocal(local.copy(camera.position));
    const distance = (i: number) => (positions[i][0] - local.x) ** 2 + (positions[i][1] - local.y) ** 2;
    order.sort((a, b) => distance(a) - distance(b));
    for (let slot = 0; slot < count; slot++) {
      const light = lights.current[slot];
      if (!light) continue;
      const [x, y, z] = positions[order[slot]];
      light.position.set(x, y + 3.2, z + 1.8);
      targets[slot].position.set(x, y + 0.6, z + 0.25);
    }
  });

  return (
    <group ref={parentRef}>
      {targets.map((target, slot) => (
        <group key={slot}>
          <primitive object={target} />
          <spotLight
            ref={(light: THREE.SpotLight | null) => { lights.current[slot] = light; }}
            target={target}
            color="#ffe4b6"
            intensity={26}
            distance={8}
            decay={2}
            angle={0.55}
            penumbra={0.75}
            castShadow={false}
          />
        </group>
      ))}
    </group>
  );
}
