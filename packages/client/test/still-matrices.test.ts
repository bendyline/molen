import * as THREE from 'three';
import { expect, it, vi } from 'vitest';
import { composeOnlyWhenMoved } from '../src/three/still-matrices';

/** A small articulated model: a body, a wing with a flap on it, a rotor with blades. */
function model(): { root: THREE.Group; nodes: THREE.Object3D[] } {
  const root = new THREE.Group();
  const wing = new THREE.Object3D(),
    flap = new THREE.Object3D(),
    rotor = new THREE.Object3D(),
    blade = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial());
  wing.position.set(3, 0.5, 0);
  flap.position.set(1, 0, -0.5);
  rotor.position.set(0, 2, 1);
  blade.position.set(2, 0, 0);
  root.add(wing, rotor);
  wing.add(flap);
  rotor.add(blade);
  return { root, nodes: [root, wing, flap, rotor, blade] };
}

it('poses every node exactly as three does, through moves of any of them', () => {
  // The same moves applied to a guarded model and a plain one, a frame at a time.
  let seed = 5;
  const random = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const guarded = model(),
    plain = model();
  const parent = new THREE.Group(),
    plainParent = new THREE.Group();
  parent.add(guarded.root);
  plainParent.add(plain.root);
  composeOnlyWhenMoved(guarded.root);
  for (let frame = 0; frame < 300; frame++) {
    // Most frames nothing moves; then one part, the whole model, a pivot, or the parent.
    const roll = random();
    const pick = Math.floor(random() * guarded.nodes.length);
    const value = (random() - 0.5) * 4;
    const apply = (nodes: THREE.Object3D[], top: THREE.Object3D): void => {
      const node = nodes[pick] as THREE.Object3D;
      if (roll < 0.5) return;
      if (roll < 0.65) node.rotation.z = value;
      else if (roll < 0.75) node.position.x = value;
      else if (roll < 0.8) node.scale.setScalar(1 + value / 8);
      else if (roll < 0.85) node.pivot = new THREE.Vector3(value, 0, -value);
      else if (roll < 0.88) node.pivot = null;
      // The sign of a zero survives compose: a turn back to -0 is a move.
      else if (roll < 0.92) node.rotation.z = random() < 0.5 ? 0 : -0;
      else if (roll < 0.96) top.position.y = value;
      // Set to what it already is: not a move.
      else node.position.copy(node.position);
    };
    apply(guarded.nodes, parent);
    apply(plain.nodes, plainParent);
    parent.updateMatrixWorld();
    plainParent.updateMatrixWorld();
    for (let i = 0; i < guarded.nodes.length; i++) {
      const got = guarded.nodes[i] as THREE.Object3D,
        want = plain.nodes[i] as THREE.Object3D;
      for (let k = 0; k < 16; k++) {
        expect(Object.is(got.matrix.elements[k], want.matrix.elements[k])).toBe(true);
        expect(Object.is(got.matrixWorld.elements[k], want.matrixWorld.elements[k])).toBe(true);
      }
    }
  }
});

it('does no matrix work for a model that has not moved', () => {
  const { root, nodes } = model();
  const parent = new THREE.Group();
  parent.matrixAutoUpdate = false;
  parent.add(root);
  composeOnlyWhenMoved(root);
  parent.updateMatrixWorld();
  // Work on the model's own matrices (three also composes scratch ones, turning a quaternion
  // into Euler angles).
  const own = new Set(nodes.flatMap((node) => [node.matrix, node.matrixWorld]));
  const compose = vi.spyOn(THREE.Matrix4.prototype, 'compose');
  const multiply = vi.spyOn(THREE.Matrix4.prototype, 'multiplyMatrices');
  const count = (spy: typeof compose | typeof multiply): number =>
    spy.mock.contexts.filter((matrix) => own.has(matrix as THREE.Matrix4)).length;
  // A host sets the pose it already has, as a parked aircraft's is every frame.
  root.position.copy(root.position);
  root.quaternion.copy(root.quaternion);
  parent.updateMatrixWorld();
  expect(count(compose)).toBe(0);
  expect(count(multiply)).toBe(0);
  // One part moves: it alone is recomposed, and only it and what it carries are multiplied out.
  const rotor = root.children[1] as THREE.Object3D;
  rotor.rotation.y = 0.4;
  parent.updateMatrixWorld();
  expect(count(compose)).toBe(1);
  expect(count(multiply)).toBe(2);
  compose.mockRestore();
  multiply.mockRestore();
});

it('leaves a node with an updateMatrix of its own alone', () => {
  const root = new THREE.Group();
  const own = vi.fn();
  root.updateMatrix = own;
  composeOnlyWhenMoved(root);
  root.updateMatrix();
  expect(own).toHaveBeenCalledOnce();
});
