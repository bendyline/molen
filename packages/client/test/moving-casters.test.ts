import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { castMoving } from '../src/three/moving-casters';
import { shadowHoldMs } from '../src/three/shadow-focus';
import { vehicleProxyGeometry, vehicleSilhouette } from '../src/vehicle-proxy';

/** How many of `mesh`'s vertices three's shadow pass draws into a map of `lens`. */
function drawnInto(mesh: THREE.Mesh, lens: THREE.Camera): number {
  const renderer = { getRenderTarget: () => ({ width: 1000 }) } as unknown as THREE.WebGLRenderer;
  const { geometry } = mesh;
  const each = [renderer, mesh, lens, lens, geometry, new THREE.MeshDepthMaterial(), null];
  const args = each as unknown as Parameters<THREE.Mesh['onBeforeShadow']>;
  mesh.onBeforeShadow(...args);
  const { count } = geometry.drawRange;
  mesh.onAfterShadow(...args);
  return count;
}

const lensOf = (texel: number): THREE.OrthographicCamera =>
  new THREE.OrthographicCamera(-500 * texel, 500 * texel, 500 * texel, -500 * texel);

describe('casting what moves', () => {
  it('draws it into the maps drawn every frame, not one that stands while it moves on', () => {
    const geometry = new THREE.BufferGeometry();
    geometry.setDrawRange(6, 36);
    const mesh = new THREE.Mesh(geometry);
    castMoving(mesh);
    expect(mesh.castShadow).toBe(true);
    for (const texel of [0.01, 0.08, 0.29]) {
      expect(shadowHoldMs(texel)).toBe(0);
      expect(drawnInto(mesh, lensOf(texel))).toBe(36);
    }
    for (const texel of [0.56, 2, 4.5]) {
      expect(shadowHoldMs(texel)).toBeGreaterThan(0);
      expect(drawnInto(mesh, lensOf(texel))).toBe(0);
    }
    // A lamp's own map is drawn every frame.
    expect(drawnInto(mesh, new THREE.PerspectiveCamera())).toBe(36);
    expect(geometry.drawRange).toEqual({ start: 6, count: 36 });
  });
});

describe('car outlines', () => {
  it('names cars that differ by a scale along each axis', () => {
    const car = (width: number, length: number, height: number) => ({
      width,
      length,
      height,
      wheelbase: length * 0.6,
      wheelTrack: width * 0.84,
      wheelRadius: 0.32,
    });
    /** Where each corner stands, as a share of the car's size. */
    const shares = (spec: ReturnType<typeof car>): number[] => {
      const position = vehicleProxyGeometry(spec).getAttribute('position');
      // The painted body comes first: a tub of 16 triangles and the cabin's 10 on top of it.
      return Array.from({ length: 78 }, (_, i) => [
        position.getX(i) / spec.width,
        position.getZ(i) / spec.length,
      ]).flat();
    };
    const pairs = {
      tall: [car(2, 4.8, 1.9), car(1.8, 3.6, 1.8)],
      hatch: [car(1.9, 4.2, 1.6), car(2, 4.1, 1.5)],
      saloon: [car(1.9, 4.8, 1.5), car(2.2, 5.9, 1.9)],
    } as const;
    for (const [outline, [one, other]] of Object.entries(pairs)) {
      expect([vehicleSilhouette(one), vehicleSilhouette(other)]).toEqual([outline, outline]);
      const want = shares(one);
      shares(other).forEach((share, i) => {
        expect(share).toBeCloseTo(want[i] as number, 5);
      });
    }
  });
});
