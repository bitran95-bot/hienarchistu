import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Frustum, Matrix4, Sphere, Vector3, type Group } from 'three';

/**
 * Mount a project once it comes near the camera, then keep it mounted.
 *
 * Unmounting on exit made every return trip re-clone the model, re-upload its
 * cover texture and rebuild edge geometry, which showed up as stutter while
 * scrolling back and forth. After the first visit only `visible` is toggled.
 */
export function ProjectVisibility({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  const camera = useThree(state => state.camera);
  const bounds = useMemo(() => new Sphere(new Vector3(position[0], position[1] - 3.9, position[2] - 1), 7), [position]);
  const exitBounds = useMemo(() => new Sphere(bounds.center, 9), [bounds]);
  const frustum = useMemo(() => new Frustum(), []);
  const matrix = useMemo(() => new Matrix4(), []);
  const group = useRef<Group>(null);
  const [mounted, setMounted] = useState(() => {
    camera.updateMatrixWorld();
    return frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(bounds);
  });
  const visible = useRef<boolean | null>(null);
  useFrame(() => {
    const was = visible.current ?? mounted;
    const next = frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(was ? exitBounds : bounds);
    if (next === was) return;
    visible.current = next;
    if (group.current) group.current.visible = next;
    if (next && !mounted) setMounted(true);
  });
  return mounted ? <group ref={group}>{children}</group> : null;
}
