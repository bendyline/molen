// ShadowSubjects: a model's shadow subject is measured once, and again only when its riders
// change (the sphere fixes the texels the subject is drawn into, so it must not move by itself).

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { ShadowSubjects } from '../src/client/shadow-subjects';

function box(height: number): THREE.Object3D {
  const root = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, height, 1.8),
    new THREE.MeshBasicMaterial(),
  );
  mesh.position.y = height / 2;
  mesh.castShadow = true;
  root.add(mesh);
  return root;
}

describe('ShadowSubjects', () => {
  it('keeps a measure while its model and riders stay, and measures again when they change', () => {
    const subjects = new ShadowSubjects<object>();
    const key = {};
    const bicycle = box(1);
    const rider = box(1.8);
    const other = box(1.8);
    const scene = new THREE.Scene();
    scene.add(bicycle, rider, other);
    scene.updateMatrixWorld(true);

    const alone = subjects.get(key, bicycle);
    expect(subjects.get(key, bicycle)).toBe(alone);
    expect(subjects.get(key, bicycle, [])).toBe(alone);
    // Moving it changes nothing: the measure is in its own frame.
    bicycle.position.set(30, 0, 4);
    expect(subjects.get(key, bicycle)).toBe(alone);

    rider.position.copy(bicycle.position);
    const ridden = subjects.get(key, bicycle, [rider]);
    expect(ridden).not.toBe(alone);
    expect(ridden.riders).toEqual([rider]);
    expect(ridden.radius).toBeGreaterThan(alone.radius);
    // The same rider in a new array is the same subject.
    expect(subjects.get(key, bicycle, [rider])).toBe(ridden);
    // Another body (a change of detail) is measured afresh, and so is no rider at all.
    expect(subjects.get(key, bicycle, [other])).not.toBe(ridden);
    expect(subjects.get(key, bicycle).riders).toBeUndefined();
  });
});
