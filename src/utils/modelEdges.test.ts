import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { meshEdges } from './modelEdges';

describe('meshEdges', () => {
  it('draws the outline of every instance at its own place', () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const single = meshEdges(new THREE.Mesh(geometry));
    const instanced = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial(), 2);
    instanced.setMatrixAt(0, new THREE.Matrix4().makeTranslation(10, 0, 0));
    instanced.setMatrixAt(1, new THREE.Matrix4().makeTranslation(-10, 0, 0));
    const edges = meshEdges(instanced);
    expect(edges.getAttribute('position').count).toBe(single.getAttribute('position').count * 2);
    edges.computeBoundingBox();
    expect(edges.boundingBox!.min.x).toBeCloseTo(-10.5);
    expect(edges.boundingBox!.max.x).toBeCloseTo(10.5);
  });
});
