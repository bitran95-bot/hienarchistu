import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Frustum, Matrix4, Sphere, Vector3, type Group } from 'three';
import { ProjectSpotlight } from './ProjectSpotlight';

/**
 * Prefetch just outside the camera, with a margin to avoid flicker at the edge.
 *
 * Một dự án chỉ được tải khi camera tới gần lần đầu; sau đó nó được giữ lại và chỉ ẩn/hiện.
 * Gỡ rồi gắn lại mô hình mỗi lần lướt qua khiến phải clone, tạo viền và biên dịch shader lại,
 * gây giật khung hình khi cuộn. Đèn rọi ban đêm luôn được gắn khi bật chế độ đêm để số đèn
 * trong cảnh không đổi khi cuộn (đổi số đèn buộc three.js biên dịch lại mọi vật liệu).
 */
export function ProjectVisibility({ position, night, children }: { position: [number, number, number]; night: boolean; children: ReactNode }) {
  const camera = useThree(state => state.camera);
  const [x, y, z] = position;
  const bounds = useMemo(() => new Sphere(new Vector3(x, y - 3.9, z - 1), 7), [x, y, z]);
  const exitBounds = useMemo(() => new Sphere(bounds.center, 9), [bounds]);
  const frustum = useMemo(() => new Frustum(), []);
  const matrix = useMemo(() => new Matrix4(), []);
  const group = useRef<Group>(null);
  const [initiallyVisible] = useState(() => {
    camera.updateMatrixWorld();
    return frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(bounds);
  });
  const visible = useRef(initiallyVisible);
  const [seen, setSeen] = useState(initiallyVisible);
  useFrame(({ gl }) => {
    const next = frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).intersectsSphere(visible.current ? exitBounds : bounds);
    if (next !== visible.current) gl.shadowMap.needsUpdate = true;
    visible.current = next;
    if (group.current) group.current.visible = next;
    if (next && !seen) setSeen(true);
  });
  return <>
    {night && <ProjectSpotlight position={position} />}
    <group ref={group} visible={initiallyVisible}>{seen ? children : null}</group>
  </>;
}
