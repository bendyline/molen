import { readFile } from 'node:fs/promises';
import { Group, Mesh, MeshStandardMaterial, Raycaster, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createModelSignalVisual } from '../../client/dist/instruments.mjs';
import {
  cleanGeometry,
  fittedFloor,
  loft,
  outline,
  quad,
  sheet,
} from '../scripts/aircraft/mesh-kit.mjs';
import { transportWinglet } from '../scripts/aircraft/transport-profiles.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const material = new MeshStandardMaterial();
function fixture() {
  const root = new Group();
  return {
    root,
    add: (geometry, mat) => {
      const mesh = new Mesh(geometry, mat);
      root.add(mesh);
      return mesh;
    },
  };
}
function intersect(root, position, direction) {
  root.updateMatrixWorld(true);
  return new Raycaster(
    new Vector3(...position),
    new Vector3(...direction).normalize(),
  ).intersectObject(root, true);
}
function boundaryEdges(root) {
  const edges = new Map();
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const g = mesh.geometry,
      p = g.getAttribute('position');
    const key = (i) => [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 1e6)).join(',');
    for (let i = 0; i < g.index.count; i += 3) {
      const vertices = [0, 1, 2].map((j) => key(g.index.getX(i + j)));
      for (let j = 0; j < 3; j++) {
        const edge = [vertices[j], vertices[(j + 1) % 3]].sort().join('/');
        edges.set(edge, (edges.get(edge) ?? 0) + 1);
      }
    }
  });
  return [...edges.entries()].filter(([, count]) => count !== 2);
}

describe('aircraft surface construction', () => {
  it('closes the curved sharklet transition and both end caps', () => {
    const d = fixture();
    transportWinglet(
      d,
      [0, 0, 0],
      1,
      { height: 2.43, out: 0.805, root: 1.4, tip: 0.43, sweep: 1.35 },
      material,
    );
    expect(boundaryEdges(d.root)).toEqual([]);
  });
  it('fits a watertight floor inside a tapered belly instead of piercing the skin', () => {
    const d = fixture();
    const rings = [0, 1, 2].map((z) => ({
      z,
      points: [
        [-1 + z * 0.2, 0],
        [0, -1],
        [1 - z * 0.2, 0],
        [0, 1],
      ],
    }));
    fittedFloor(d, rings, material, { y: -0.5, front: 1.9, back: 0.1, width: 2, thickness: 0.04 });
    expect(boundaryEdges(d.root)).toHaveLength(0);
    d.root.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const p = mesh.geometry.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        const halfWidth = (1 - 0.2 * p.getZ(i)) * (1 + p.getY(i));
        expect(Math.abs(p.getX(i))).toBeLessThan(halfWidth);
      }
    });
    for (const z of [0.12, 0.75, 1.5, 1.88]) {
      expect(intersect(d.root, [0, 0, z], [0, -1, 0])[0].point.y).toBeCloseTo(-0.5);
      expect(intersect(d.root, [0, -2, z], [0, 1, 0])[0].point.y).toBeCloseTo(-0.54);
    }
  });
  it('keeps duct side walls even when their winding hint points along the duct', () => {
    const d = fixture();
    quad(d, [1, 0, 0], [1, 1, 0], [1, 1, 2], [1, 0, 2], material, [0, 0, 1]);
    for (const y of [0.1, 0.5, 0.9])
      for (const z of [0.1, 0.8, 1.9])
        expect(intersect(d.root, [2, y, z], [-1, 0, 0]).length).toBeGreaterThan(0);
  });
  it('projects apertures in the actual sheet plane and keeps the hole open', () => {
    const d = fixture();
    sheet(
      d,
      [
        [1, 0, 0],
        [1, 2, 0],
        [1, 2, 2],
        [1, 0, 2],
      ],
      material,
      [0, 0, 1],
      [
        [
          [1, 0.8, 0.8],
          [1, 1.2, 0.8],
          [1, 1.2, 1.2],
          [1, 0.8, 1.2],
        ],
      ],
    );
    expect(intersect(d.root, [2, 0.5, 1], [-1, 0, 0]).length).toBeGreaterThan(0);
    expect(intersect(d.root, [2, 1, 1], [-1, 0, 0])).toHaveLength(0);
  });
  it('closes a tapered shell even when its first section is a single point', () => {
    const d = fixture();
    loft(
      d,
      [
        {
          z: 1,
          points: [
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
          ],
        },
        {
          z: 0,
          points: [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ],
        },
      ],
      material,
    );
    cleanGeometry(d.root);
    expect(boundaryEdges(d.root)).toEqual([]);
    expect(intersect(d.root, [0, 0, 2], [0, 0, -1]).length).toBeGreaterThan(0);
  });
  it.each([false, true])('joins bent trim into one closed surface (loop=%s)', (closed) => {
    const d = fixture();
    outline(
      d,
      [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0.2],
        [0, 1, 0],
      ],
      0.05,
      material,
      closed,
    );
    expect(d.root.children).toHaveLength(1);
    expect(boundaryEdges(d.root)).toEqual([]);
    expect(intersect(d.root, [1, 0, 1], [0, 0, -1]).length).toBeGreaterThan(0);
  });
});

async function load(slug, id, version) {
  const path =
    version === 'source'
      ? `source/aircraft/${slug}/models/source.glb`
      : `assets/molen/entities/aircraft/${id}/model.glb`;
  const bytes = await readFile(new URL(`../../../content/entities/${path}`, import.meta.url));
  return (
    await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      '',
    )
  ).scene;
}
describe.each(['source', 'imported'])('joined aircraft (%s)', (version) => {
  // These shallow sightlines used to reach the painted inner nose beyond the dashboard.
  it.each([
    ['a400m', 9, 'A400-instrument-black'],
    ['baron-g58', 7, 'Baron-trim'],
    ['beech-18', 5, 'Beech18-dark'],
    ['dhc-6', 7, 'TwinOtter-trim'],
    ['king-air-350i', 11, 'KingAir-instrument-black'],
  ])('carries the %s dashboard to the windscreen sill', async (slug, degrees, finish) => {
    const dir = new URL(`../../../content/entities/source/aircraft/${slug}/`, import.meta.url);
    const { types } = JSON.parse(await readFile(new URL('entity.types.json', dir)));
    const [id, type] = Object.entries(types)[0];
    const root = await load(slug, id.split('.').at(-1), version);
    const eye = type.components.aircraft.spec.pilotEye;
    const [hit] = intersect(root, eye, [0, -Math.tan((degrees * Math.PI) / 180), 1]).filter(
      ({ object }) => !object.material.transparent,
    );
    expect(hit?.object.material.name).toContain(finish);
  });
  it.each([
    ['cessna-172s', 'cessna_172s', 1.1, 1.38 + (147 * 0.29972) / 334 + 0.005],
    ['cessna-182t', 'cessna_182t', 1.5, 1.4 + (100 * 0.29972) / 232 + 0.002],
  ])('seals the %s panel-to-coaming edge', async (slug, id, z, y) => {
    const root = await load(slug, id, version);
    const hits = intersect(root.getObjectByName('cockpit'), [0, y, z - 0.1], [0, 0, 1]);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].point.z).toBeLessThan(z + 0.01);
    expect(hits[0].object.material.transparent).toBe(false);
  });
  it('closes both MiG-29 nozzle rims between the outer skin and inner liner', async () => {
    const root = await load('mig-29a', 'mig_29a', version);
    for (const side of [-1, 1])
      for (const direction of [-1, 1]) {
        const hits = intersect(root, [side * 0.87 + direction * 0.44, 1.62, -7], [0, 0, 1]);
        expect(hits.length).toBeGreaterThan(0);
        expect(hits[0].point.z).toBeCloseTo(-6.61, 3);
      }
  });
  it('keeps the MiG-29 intakes clear in flight and the doors recessed on the ground', async () => {
    const root = await load('mig-29a', 'mig_29a', version);
    const definition = JSON.parse(
      await readFile(
        new URL(
          '../../../content/entities/source/aircraft/mig-29a/entity.types.json',
          import.meta.url,
        ),
      ),
    );
    const signals = Object.values(definition.types)[0].components['model.signals'];
    const visual = createModelSignalVisual(root, signals);
    visual.update({ gear: 0 }, 0);
    for (const side of [-1, 1]) {
      // Straight ahead the first surface should be behind the rectangular throat.
      for (const x of [0.63, 0.85, 1.14])
        for (const y of [1.32, 1.72, 2.02]) {
          const [hit] = intersect(root, [side * x, y, 3], [0, 0, -1]);
          expect(hit.point.z).toBeLessThan(-0.15);
        }
      // Looking up from below should show the lining, including over the folded door.
      const [roof] = intersect(root, [side * 0.9, 1.7, 2.5], [0, 0.28, -0.96]);
      expect(roof.object.material.name).toBe('MiG29-duct');
    }
    visual.update({ gear: 1 }, 1);
    for (const side of [-1, 1]) {
      const [hit] = intersect(root, [side * 0.9, 1.72, 3], [0, 0, -1]);
      expect(hit.object.name).toContain('MiG29-intake-door');
      expect(hit.point.z).toBeLessThan(1);
    }
  });
  it('covers the MiG-29 windscreen sill junction without blocking the forward view', async () => {
    const root = await load('mig-29a', 'mig_29a', version);
    const eye = [0, 3.05, 3.4];
    for (const x of [-0.14, 0, 0.14]) {
      const [hood] = intersect(root, eye, [x, -0.225, 1]).filter(
        ({ object }) => !object.material.transparent,
      );
      expect(hood.object.material.name).toContain('MiG29-panel-trim');
      expect(hood.point.z).toBeLessThan(4.85);
    }
    expect(
      intersect(root, eye, [0, 0, 1]).filter(({ object }) => !object.material.transparent),
    ).toHaveLength(0);
  });
});
