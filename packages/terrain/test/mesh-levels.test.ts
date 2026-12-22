import { partsOf, type RenderParts } from '@bendyline/molen-client/instancing';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { cutTerrainGroundRequest, terrainGroundCutRequest } from '../src/ground-cutout';
import {
  levelTerrainMesh,
  type TerrainMeshSimplifier,
  withTerrainMeshSimplifier,
} from '../src/mesh-levels';

const SIZE = 800;
const CELLS = 96;
/** Ground that rolls gently to the east and lies flat to the west. */
const heightAt = (x: number, z: number) =>
  x < SIZE / 2 ? 0 : (x - SIZE / 2) * 0.02 + 0.6 * Math.sin(z / 40) * ((x * 2) / SIZE - 1);

function ground(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const side = CELLS + 1;
  const positions = new Float32Array(side * side * 3),
    normals = new Float32Array(side * side * 3),
    colors = new Float32Array(side * side * 3);
  for (let row = 0; row < side; row++)
    for (let col = 0; col < side; col++) {
      const at = (row * side + col) * 3;
      const x = (col / CELLS) * SIZE,
        z = (row / CELLS) * SIZE;
      positions.set([x, heightAt(x, z), z], at);
      normals.set([0, 1, 0], at);
      colors.set(z < SIZE / 4 ? [0.2, 0.4, 0.1] : [0.5, 0.5, 0.5], at);
    }
  const index: number[] = [];
  for (let row = 0; row < CELLS; row++)
    for (let col = 0; col < CELLS; col++) {
      const a = row * side + col;
      index.push(a, a + side, a + 1, a + 1, a + side, a + side + 1);
    }
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(index);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

/** Corners of every triangle from `start` to `end` of the index. */
function* triangles(geometry: THREE.BufferGeometry, start: number, end: number) {
  const position = geometry.getAttribute('position');
  for (let i = start; i < end; i += 3)
    yield [0, 1, 2].map((k) =>
      new THREE.Vector3().fromBufferAttribute(position, geometry.index?.getX(i + k) as number),
    ) as [THREE.Vector3, THREE.Vector3, THREE.Vector3];
}

/** Its area seen from above. */
function areaOf(geometry: THREE.BufferGeometry, start: number, end: number): number {
  let area = 0;
  for (const [a, b, c] of triangles(geometry, start, end))
    area += Math.abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)) / 2;
  return area;
}

const versionsOf = (parts: RenderParts) => [
  parts.starts,
  ...(parts.levels ?? []).map(({ starts }) => starts),
];
const endOf = (starts: Uint32Array) => starts[starts.length - 1] as number;

const simplifier: TerrainMeshSimplifier = MeshoptSimplifier;
beforeAll(() => simplifier.ready);

describe('levelTerrainMesh', () => {
  it('puts a mesh in parts, as built first, and each part coarser past the draw range', () => {
    const geometry = ground();
    const built = geometry.index?.count as number;
    const parts = levelTerrainMesh(geometry, simplifier) as RenderParts;
    expect(partsOf(geometry)).toBe(parts);
    expect(geometry.drawRange).toEqual({ start: 0, count: built });
    expect(parts.starts.length).toBeGreaterThan(4);
    expect(endOf(parts.starts)).toBe(built);
    expect(parts.levels?.length).toBeGreaterThan(0);
    // One after the other through the index, each with fewer triangles than the one before.
    const versions = versionsOf(parts);
    let at = 0;
    let count = Number.POSITIVE_INFINITY;
    for (const starts of versions) {
      expect(starts.length).toBe(parts.starts.length);
      expect(starts[0]).toBe(at);
      expect(endOf(starts) - at).toBeLessThan(count);
      count = endOf(starts) - at;
      at = endOf(starts);
    }
    expect(at).toBe(geometry.index?.count);
    for (const starts of versions)
      for (let part = 0; part + 1 < starts.length; part++) {
        const box = new THREE.Box3().setFromArray(
          Array.from(parts.boxes.slice(part * 6, part * 6 + 6)),
        );
        for (const corners of triangles(
          geometry,
          starts[part] as number,
          starts[part + 1] as number,
        ))
          for (const corner of corners) expect(box.distanceToPoint(corner)).toBeLessThan(1e-3);
      }
  });

  it('keeps every version over the same ground, close to its height', () => {
    const geometry = ground();
    const whole = areaOf(geometry, 0, geometry.index?.count as number);
    const parts = levelTerrainMesh(geometry, simplifier) as RenderParts;
    for (const starts of versionsOf(parts)) {
      expect(areaOf(geometry, starts[0] as number, endOf(starts)) / whole).toBeCloseTo(1, 2);
      for (const [a, b, c] of triangles(geometry, starts[0] as number, endOf(starts)))
        for (const [u, v] of [
          [1 / 3, 1 / 3],
          [0.5, 0.5],
          [0.5, 0],
        ] as const) {
          const at = new THREE.Vector3()
            .addScaledVector(a, 1 - u - v)
            .addScaledVector(b, u)
            .addScaledVector(c, v);
          // Paint lies 2.5 cm over the road and roads 14 cm over land cover. The grid itself
          // strays from the curve by a few centimeters between its lines.
          expect(Math.abs(at.y - heightAt(at.x, at.z))).toBeLessThan(0.12);
        }
    }
  });

  it('drops the triangles and vertices that flat ground has no need of, when asked', () => {
    const plain = ground();
    const geometry = ground();
    const parts = levelTerrainMesh(geometry, simplifier, { lossless: true }) as RenderParts;
    const vertices = geometry.getAttribute('position').count;
    expect(vertices).toBeLessThan(plain.getAttribute('position').count * 0.75);
    for (const attribute of Object.values(geometry.attributes))
      expect(attribute.count).toBe(vertices);
    expect(Math.max(...(geometry.index?.array ?? []))).toBe(vertices - 1);
    const whole = areaOf(plain, 0, plain.index?.count as number);
    expect(areaOf(geometry, 0, endOf(parts.starts)) / whole).toBeCloseTo(1, 4);
    // The line between two colors stays where it was.
    const color = geometry.getAttribute('color'),
      position = geometry.getAttribute('position');
    for (let v = 0; v < vertices; v++)
      expect(color.getX(v)).toBeCloseTo(position.getZ(v) < SIZE / 4 ? 0.2 : 0.5, 5);
  });

  it('leaves a small mesh as it was', () => {
    const geometry = new THREE.PlaneGeometry(10, 10, 10, 10);
    const index = geometry.index;
    expect(levelTerrainMesh(geometry, simplifier)).toBeUndefined();
    expect(geometry.index).toBe(index);
    expect(geometry.drawRange.count).toBe(Number.POSITIVE_INFINITY);
  });

  it('is cut for an opening in every version, away as here', () => {
    const geometry = ground();
    const parts = levelTerrainMesh(geometry, simplifier) as RenderParts;
    const hole = [
      [300, 300],
      [420, 310],
      [410, 420],
      [290, 400],
    ] as const;
    const request = structuredClone(terrainGroundCutRequest(geometry, [hole]));
    if (request === undefined) throw new Error('no request');
    const { result } = cutTerrainGroundRequest(request);
    const cut = result.parts as RenderParts;
    expect(cut.starts.length).toBe(parts.starts.length);
    expect(cut.levels?.map(({ error }) => error)).toEqual(parts.levels?.map(({ error }) => error));
    const made = new THREE.BufferGeometry();
    for (const { name, array, itemSize, normalized } of result.attributes)
      made.setAttribute(name, new THREE.BufferAttribute(array, itemSize, normalized));
    made.setIndex(new THREE.BufferAttribute(result.index as Uint32Array, 1));
    const versions = versionsOf(cut);
    expect(endOf(versions.at(-1) as Uint32Array)).toBe(made.index?.count);
    const shape = new THREE.Shape(hole.map(([x, z]) => new THREE.Vector2(x, z)));
    const open = Math.abs(THREE.ShapeUtils.area(shape.getPoints()));
    versionsOf(parts).forEach((before, version) => {
      const after = versions[version] as Uint32Array;
      const taken =
        areaOf(geometry, before[0] as number, endOf(before)) -
        areaOf(made, after[0] as number, endOf(after));
      expect(taken / open).toBeCloseTo(1, 1);
    });
  });
});

describe('withTerrainMeshSimplifier', () => {
  it('waits for the simplifier once, then calls at once, and does without one that fails', async () => {
    const seen: (TerrainMeshSimplifier | undefined)[] = [];
    const slow = { ...simplifier, supported: true, ready: Promise.resolve() };
    withTerrainMeshSimplifier(slow, (ready) => seen.push(ready));
    expect(seen).toEqual([]);
    await slow.ready;
    expect(seen).toEqual([slow]);
    withTerrainMeshSimplifier(slow, (ready) => seen.push(ready));
    expect(seen).toHaveLength(2);
    const broken = { ...simplifier, supported: true, ready: Promise.reject(new Error('refused')) };
    withTerrainMeshSimplifier(broken, (ready) => seen.push(ready));
    await new Promise((done) => setTimeout(done, 0));
    withTerrainMeshSimplifier(undefined, (ready) => seen.push(ready));
    expect(seen.slice(2)).toEqual([undefined, undefined]);
  });
});
