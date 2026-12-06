import * as THREE from 'three';

/**
 * Nét viền của một mesh (cạnh gãy trên 40°).
 *
 * Mô hình đã nén (glTF-Transform) gom các chi tiết lặp lại như cửa sổ, lan can thành một
 * InstancedMesh. Gắn nét viền thẳng vào InstancedMesh thì nét chỉ vẽ một lần ở gốc toạ độ của nó
 * (thành các nét thừa lơ lửng dưới mô hình) và các bản sao thì không có nét. Ở đây nét được nhân
 * theo ma trận của từng bản sao để mỗi chi tiết có đúng nét của nó.
 */
export function meshEdges(mesh: THREE.Mesh, thresholdAngle = 40): THREE.BufferGeometry {
  const base = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const instanced = mesh as THREE.InstancedMesh;
  if (!instanced.isInstancedMesh) return base;

  const source = base.getAttribute('position');
  const perInstance = source.count * 3;
  const positions = new Float32Array(perInstance * instanced.count);
  const matrix = new THREE.Matrix4();
  const point = new THREE.Vector3();
  for (let i = 0; i < instanced.count; i++) {
    instanced.getMatrixAt(i, matrix);
    for (let v = 0; v < source.count; v++) {
      point.fromBufferAttribute(source, v).applyMatrix4(matrix);
      point.toArray(positions, i * perInstance + v * 3);
    }
  }
  base.dispose();
  const edges = new THREE.BufferGeometry();
  edges.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return edges;
}
