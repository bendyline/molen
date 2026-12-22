import { markRecoverable, recoverGeometry } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  cutTerrainGroundRequest,
  isTerrainGroundDrape,
  markTerrainGroundCutScope,
  markTerrainGroundSurface,
  markTerrainPavementSurface,
  markTerrainTileSurface,
  markTerrainWaterSurface,
  releaseGroundCopies,
  setTerrainGroundCutout,
  setTerrainGroundCutouts,
  setTerrainWaterCutout,
  subtractTerrainGroundGeometry,
  TerrainGroundCutoutController,
  type TerrainGroundCutRequest,
  type TerrainGroundCutResult,
  type TerrainGroundCutter,
  terrainGroundSourceGeometry,
} from '../src/ground-cutout';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext, TerrainPyramidView } from '../src/pyramid-stream';
import { createTerrainPyramidStream } from '../src/pyramid-stream';
import {
  type TerrainPyramidDescriptor,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from '../src/pyramid-types';
import { createTerrainSemanticObject, disposeTerrainSemanticObject } from '../src/semantic-client';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import { FakeBuffers } from './helpers/fake-buffers';

function plane(size = 10): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(size, size, 1, 1)
    .rotateX(-Math.PI / 2)
    .translate(size / 2, 0, size / 2);
  const p = g.getAttribute('position');
  const colors = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, 2 * x + 3 * z);
    colors.push(x / size, z / size, 0.5);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.clearGroups();
  g.addGroup(0, 6, 2);
  return g;
}
function area(g: THREE.BufferGeometry): number {
  const p = g.getAttribute('position'),
    idx = g.index;
  let total = 0;
  for (let i = 0; i < (idx?.count ?? p.count); i += 3) {
    const [a, b, c] = [0, 1, 2].map((j) => (idx ? idx.getX(i + j) : i + j)) as [
      number,
      number,
      number,
    ];
    total +=
      Math.abs(
        (p.getX(b) - p.getX(a)) * (p.getZ(c) - p.getZ(a)) -
          (p.getZ(b) - p.getZ(a)) * (p.getX(c) - p.getX(a)),
      ) / 2;
  }
  return total;
}
const square: [[number, number], [number, number], [number, number], [number, number]] = [
  [3, 3],
  [7, 3],
  [7, 7],
  [3, 7],
];
describe('model-owned ground openings', () => {
  it('lowers an explicit underpass ribbon while retaining paving outside it', () => {
    const scene = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      paving = new THREE.Mesh(plane());
    markTerrainGroundSurface(ground);
    markTerrainPavementSurface(paving);
    const originalGround = ground.geometry,
      originalPaving = paving.geometry;
    const owner = new THREE.Group();
    setTerrainGroundCutout(owner, square, undefined, {
      minHeight: 5,
      preservePaving: true,
      pavingOutlines: [
        [
          [4, 4],
          [6, 4],
          [6, 6],
          [4, 6],
        ],
      ],
    });
    scene.add(ground, paving, owner);
    const cuts = new TerrainGroundCutoutController();
    cuts.update(scene);
    const hit = (x: number, z: number) =>
      new THREE.Raycaster(
        new THREE.Vector3(x, 100, z),
        new THREE.Vector3(0, -1, 0),
      ).intersectObject(paving)[0]?.point.y;
    expect(hit(5, 5)).toBeCloseTo(5, 5);
    expect(hit(3.5, 3.5)).toBeCloseTo(17.5, 5);
    owner.visible = false;
    cuts.update(scene);
    expect(ground.geometry).toBe(originalGround);
    expect(paving.geometry).toBe(originalPaving);
    cuts.dispose();
    originalGround.dispose();
    originalPaving.dispose();
  });

  it('clips only above a bridge floor and interpolates sloping dry banks', () => {
    const original = plane();
    const cut = subtractTerrainGroundGeometry(original, [square], [], [25]);
    // The square crosses Y25 diagonally: half its area remains below the bridge.
    expect(area(cut)).toBeCloseTo(100, 5);
    const mesh = new THREE.Mesh(cut, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    const hit = (x: number, z: number) =>
      new THREE.Raycaster(
        new THREE.Vector3(x, 100, z),
        new THREE.Vector3(0, -1, 0),
      ).intersectObject(mesh)[0]?.point.y;
    expect(hit(4, 4)).toBeCloseTo(20, 5);
    expect(hit(6, 6)).toBeCloseTo(25, 5);
    cut.dispose();
    original.dispose();
    (mesh.material as THREE.Material).dispose();
  });

  it('transforms a bridge floor, restores lower banks, and invalidates cached openings', () => {
    const scene = new THREE.Group();
    const lower = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2));
    const upper = new THREE.Mesh(lower.geometry.clone());
    upper.position.y = 8;
    markTerrainGroundSurface(lower);
    markTerrainGroundSurface(upper);
    const originalLower = lower.geometry,
      originalUpper = upper.geometry;
    const owner = new THREE.Group();
    owner.position.y = 2;
    owner.rotation.y = Math.PI / 4;
    const outline = [
      [-2, -2],
      [2, -2],
      [2, 2],
      [-2, 2],
    ] as const;
    setTerrainGroundCutout(owner, outline, undefined, { minHeight: 3 });
    scene.add(lower, upper, owner);
    const cuts = new TerrainGroundCutoutController();
    cuts.update(scene);
    expect(lower.geometry).toBe(originalLower);
    expect(area(upper.geometry)).toBeCloseTo(100, 5);
    // The bridge cap lies below the source grid and must remain inside culling/raycast bounds.
    expect(upper.geometry.boundingBox?.min.y).toBeCloseTo(-3, 5);
    expect(upper.geometry.boundingSphere?.containsPoint(new THREE.Vector3(0, -3, 0))).toBe(true);
    // Cutting reads local placements only; a raycast needs world matrices, as a frame makes.
    scene.updateMatrixWorld(true);
    const hit = new THREE.Raycaster(
      new THREE.Vector3(0, 20, 0),
      new THREE.Vector3(0, -1, 0),
    ).intersectObject(upper)[0];
    expect(hit?.point.y).toBeCloseTo(5, 5);
    setTerrainGroundCutout(owner, outline, undefined, { minHeight: 10 });
    cuts.update(scene);
    expect(upper.geometry).toBe(originalUpper);
    setTerrainGroundCutout(owner, outline);
    cuts.update(scene);
    expect(area(lower.geometry)).toBeCloseTo(84, 5);
    expect(() => setTerrainGroundCutout(owner, outline, undefined, { minHeight: NaN })).toThrow();
    expect(() => setTerrainGroundCutout(owner, outline, 2, { minHeight: 3 })).toThrow();
    owner.visible = false;
    cuts.update(scene);
    expect(lower.geometry).toBe(originalLower);
    expect(upper.geometry).toBe(originalUpper);
    cuts.dispose();
    originalLower.dispose();
    originalUpper.dispose();
  });

  it('can open land and shore walls while preserving approach paving, then restore all surfaces', () => {
    const scene = new THREE.Group();
    const ground = new THREE.Mesh(plane()),
      bank = new THREE.Mesh(plane()),
      paving = new THREE.Mesh(plane());
    markTerrainGroundSurface(ground);
    markTerrainGroundSurface(bank, false);
    markTerrainPavementSurface(paving);
    scene.add(ground, bank, paving);
    const originals = [ground.geometry, bank.geometry, paving.geometry];
    const owner = new THREE.Object3D();
    const opening = [
      [4, 4],
      [6, 4],
      [6, 6],
      [4, 6],
    ] as const;
    setTerrainGroundCutout(owner, opening, undefined, { preservePaving: true });
    scene.add(owner);
    const cuts = new TerrainGroundCutoutController();
    expect(cuts.update(scene)).toBe(true);
    expect(area(ground.geometry)).toBeLessThan(area(originals[0] as THREE.BufferGeometry));
    expect(area(bank.geometry)).toBeLessThan(area(originals[1] as THREE.BufferGeometry));
    expect(paving.geometry).toBe(originals[2]);
    setTerrainGroundCutout(owner, opening);
    expect(cuts.update(scene)).toBe(true);
    expect(paving.geometry).not.toBe(originals[2]);
    owner.visible = false;
    expect(cuts.update(scene)).toBe(true);
    [ground, bank, paving].forEach((mesh, i) => {
      expect(mesh.geometry).toBe(originals[i]);
    });
    cuts.dispose();
    for (const geometry of originals) geometry.dispose();
  });

  it('exposes mapped lakes independently of landmarks, retaining islands, roads and source grids', () => {
    const scene = new THREE.Group();
    const ground = new THREE.Mesh(plane());
    const cover = new THREE.Mesh(plane());
    const road = new THREE.Mesh(plane());
    const submerged = new THREE.Mesh(new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2));
    markTerrainGroundSurface(submerged);
    const submergedOriginal = submerged.geometry;
    markTerrainGroundSurface(ground);
    markTerrainGroundSurface(cover);
    markTerrainGroundSurface(road, false);
    const originals = [ground.geometry, cover.geometry, road.geometry];
    scene.add(ground, cover, road, submerged);
    const field = new Heightfield(new Float32Array(4).fill(0.25), 2, 2, {
      origin: [0, 0],
      worldSize: [10, 10],
      height: { min: 0, max: 20 },
    });
    const samples = field.copySamples();
    const context = {
      address: { level: 16, x: 0, z: 0 },
      origin: [0, 0],
      tileSize: 10,
      heightfield: field,
    } as TerrainPyramidTileLayerContext;
    const tile = createEmptyTerrainSemanticTile();
    tile.water = [
      {
        polygons: [
          {
            outer: [
              [0.2, 0.2],
              [0.8, 0.2],
              [0.8, 0.8],
              [0.2, 0.8],
            ],
            holes: [
              [
                [0.4, 0.4],
                [0.6, 0.4],
                [0.6, 0.6],
                [0.4, 0.6],
              ],
            ],
          },
        ],
      },
    ];
    const native = createTerrainSemanticObject(tile, context, {
      renderBuildings: false,
      renderLandcover: false,
      renderTransportation: false,
    });
    scene.add(native);
    const water = native.getObjectByName('semantic:water') as THREE.Mesh;
    const originalWater = water.geometry;
    const controller = new TerrainGroundCutoutController();
    try {
      expect(controller.update(scene)).toBe(true);
      expect(area(ground.geometry)).toBeCloseTo(68, 5);
      expect(area(cover.geometry)).toBeCloseTo(68, 5);
      expect(road.geometry).toBe(originals[2]);
      expect(submerged.geometry).toBe(submergedOriginal);
      expect(water.geometry).toBe(originalWater);
      expect(area(water.geometry)).toBeCloseTo(32, 5);
      expect(field.copySamples()).toEqual(samples);
      expect(controller.update(scene)).toBe(false);
      native.visible = false;
      controller.update(scene);
      expect(ground.geometry).toBe(originals[0]);
      expect(cover.geometry).toBe(originals[1]);
      native.visible = true;
      controller.update(scene);
      native.removeFromParent();
      controller.update(scene);
      expect(ground.geometry).toBe(originals[0]);
      expect(cover.geometry).toBe(originals[1]);
    } finally {
      controller.dispose();
      disposeTerrainSemanticObject(native);
      for (const geometry of originals) geometry?.dispose();
      submerged.geometry.dispose();
    }
  });
  it('keeps ground and native-water openings independent and restores each visible owner', () => {
    const scene = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      water = new THREE.Mesh(plane());
    markTerrainGroundSurface(ground);
    markTerrainWaterSurface(water);
    scene.add(ground, water);
    const originalGround = ground.geometry,
      originalWater = water.geometry,
      groundOwner = new THREE.Group(),
      waterOwner = new THREE.Group();
    scene.add(groundOwner, waterOwner);
    setTerrainGroundCutout(groundOwner, square);
    const controller = new TerrainGroundCutoutController();
    try {
      controller.update(scene);
      expect(area(ground.geometry)).toBeCloseTo(84, 5);
      expect(water.geometry).toBe(originalWater);
      setTerrainWaterCutout(waterOwner, [
        [1, 1],
        [3, 1],
        [3, 3],
        [1, 3],
      ]);
      controller.update(scene);
      expect(area(ground.geometry)).toBeCloseTo(84, 5);
      expect(area(water.geometry)).toBeCloseTo(96, 5);
      waterOwner.visible = false;
      controller.update(scene);
      expect(water.geometry).toBe(originalWater);
      expect(area(ground.geometry)).toBeCloseTo(84, 5);
      groundOwner.removeFromParent();
      waterOwner.visible = true;
      controller.update(scene);
      expect(ground.geometry).toBe(originalGround);
      expect(area(water.geometry)).toBeCloseTo(96, 5);
      waterOwner.removeFromParent();
      controller.update(scene);
      expect(water.geometry).toBe(originalWater);
    } finally {
      controller.dispose();
      ground.geometry.dispose();
      water.geometry.dispose();
    }
  });
  it('leaves regions without cutouts untouched without traversing their buildings', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(plane());
    markTerrainGroundSurface(ground);
    root.add(ground);
    const original = ground.geometry;
    const traversal = vi.spyOn(root, 'traverseVisible');
    const controller = new TerrainGroundCutoutController();
    expect(controller.update(root)).toBe(false);
    expect(ground.geometry).toBe(original);
    expect(traversal).not.toHaveBeenCalled();
    controller.dispose();
  });
  it('cuts a small opening from two coarse slope triangles, preserving heights, UVs, colors and groups', () => {
    const source = plane(),
      original = Array.from(source.getAttribute('position').array);
    const cut = subtractTerrainGroundGeometry(source, [square]);
    expect(area(cut)).toBeCloseTo(84, 5);
    expect(Array.from(source.getAttribute('position').array)).toEqual(original);
    const p = cut.getAttribute('position'),
      c = cut.getAttribute('color'),
      uv = cut.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      expect(p.getY(i)).toBeCloseTo(2 * p.getX(i) + 3 * p.getZ(i), 5);
      expect(c.getX(i)).toBeCloseTo(p.getX(i) / 10, 5);
      expect(c.getY(i)).toBeCloseTo(p.getZ(i) / 10, 5);
      expect(uv.getX(i)).toBeCloseTo(p.getX(i) / 10, 5);
    }
    expect(cut.groups).toEqual([{ start: 0, count: cut.index?.count, materialIndex: 2 }]);
  });
  it('retains an indexed elevation grid within a bounded memory overhead for small openings', () => {
    const source = new THREE.PlaneGeometry(200, 200, 40, 40)
      .rotateX(-Math.PI / 2)
      .translate(100, 0, 100);
    const bytes = (g: THREE.BufferGeometry) =>
      Object.values(g.attributes).reduce((sum, a) => sum + a.array.byteLength, 0) +
      (g.index?.array.byteLength ?? 0);
    const cut = subtractTerrainGroundGeometry(source, [square]);
    expect(area(cut)).toBeCloseTo(40000 - 16, 4);
    expect(cut.index).not.toBeNull();
    expect(bytes(cut)).toBeLessThan(bytes(source) * 1.5);
    source.dispose();
    cut.dispose();
  });
  it('subtracts concave polygons and overlapping openings as a union', () => {
    const cut = subtractTerrainGroundGeometry(plane(), [
      [
        [2, 2],
        [8, 2],
        [8, 4],
        [4, 4],
        [4, 8],
        [2, 8],
      ],
      [
        [3, 3],
        [5, 3],
        [5, 5],
        [3, 5],
      ],
    ]);
    expect(area(cut)).toBeCloseTo(79, 4);
  });
  it('leaves a part of a triangle whole when an opening near it lies clear of it', () => {
    // Coarse ground under two rows of short diagonal strips, as a city's bore segments lie under
    // a far tile. The bounds of a strip overlap parts of the ground it never touches, and taking
    // it from those parts anyway cut each of them along the strip's edge lines: 220 triangles
    // here, and thousands of parts to a triangle under Rome, where 156 hold the same ground.
    const size = 100;
    const half = Math.SQRT1_2 * 7,
      wide = Math.SQRT1_2 * 0.8;
    const strips: [number, number][][] = [];
    for (let i = 0; i < 24; i++) {
      const x = 10 + Math.floor(i / 2) * (80 / 12),
        z = 20 + (i % 2) * 45;
      strips.push([
        [x - half + wide, z - half - wide],
        [x + half + wide, z + half - wide],
        [x + half - wide, z + half + wide],
        [x - half - wide, z - half + wide],
      ]);
    }
    const cut = subtractTerrainGroundGeometry(plane(size), strips);
    // Each strip is 14 by 1.6, and none touches another.
    expect(area(cut)).toBeCloseTo(size * size - 24 * 14 * 1.6, 2);
    expect((cut.index?.count ?? 0) / 3).toBeLessThanOrEqual(160);
    const position = cut.getAttribute('position'),
      color = cut.getAttribute('color');
    for (let i = 0; i < position.count; i++) {
      // Heights and colors on the cut edges are those of the slope they were cut from.
      expect(position.getY(i)).toBeCloseTo(2 * position.getX(i) + 3 * position.getZ(i), 3);
      expect(color.getX(i)).toBeCloseTo(position.getX(i) / size, 4);
    }
    // No ground is left inside a strip: no triangle's middle lies in one.
    const inside = (x: number, z: number, strip: [number, number][]): boolean =>
      strip.every((a, j) => {
        const b = strip[(j + 1) % strip.length] as [number, number];
        return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) > 1e-6;
      });
    const index = cut.index as THREE.BufferAttribute;
    for (let i = 0; i < index.count; i += 3) {
      const [a, b, c] = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
      const x = (position.getX(a) + position.getX(b) + position.getX(c)) / 3,
        z = (position.getZ(a) + position.getZ(b) + position.getZ(c)) / 3;
      expect(strips.some((strip) => inside(x, z, strip))).toBe(false);
    }
    expect(cut.groups).toEqual([{ start: 0, count: index.count, materialIndex: 2 }]);
  });
  it('makes no parts without area under a bore whose segments line up exactly', () => {
    // A straight bore as a city maps one: segments end to end, each side on the line of the side
    // before it to the last bit (every coordinate here is a whole or half number). Ground that
    // only touched a segment's side was split by it into itself and a piece of no area, and each
    // segment after split every such piece again, so the parts doubled with each segment: 1.3
    // million at once for 22 segments, seconds for 24, and 81,835 for one triangle of a coarse
    // tile under Rome's Metro, where the garbage ended the page on a phone.
    const size = 400;
    const corner = (i: number, j: number): [number, number] => [
      150 - 1.5 * i + 12 * j,
      40 + 6 * i + 3 * j,
    ];
    const segments: [number, number][][] = [];
    for (let i = 0; i < 24; i++)
      segments.push([corner(i, 0), corner(i + 1, 0), corner(i + 1, 1), corner(i, 1)]);
    const began = performance.now();
    const cut = subtractTerrainGroundGeometry(plane(size), segments);
    // Half a millisecond here; three seconds with the doubling.
    expect(performance.now() - began).toBeLessThan(500);
    // Each segment is 76.5 square meters of the ground, and they share only edges.
    expect(area(cut)).toBeCloseTo(size * size - 24 * 76.5, 2);
    const index = cut.index as THREE.BufferAttribute;
    expect(index.count / 3).toBeLessThanOrEqual(80);
    const position = cut.getAttribute('position');
    for (let i = 0; i < position.count; i++)
      expect(position.getY(i)).toBeCloseTo(2 * position.getX(i) + 3 * position.getZ(i), 2);
    // The same bore with a ceiling that the sloping ground crosses: part of each segment stays.
    const ceilings = segments.map((_, i) => 2 * (150 - 1.5 * i + 6) + 3 * (40 + 6 * i + 4.5));
    const under = performance.now();
    const roofed = subtractTerrainGroundGeometry(plane(size), segments, ceilings);
    expect(performance.now() - under).toBeLessThan(500);
    expect(area(roofed)).toBeGreaterThan(area(cut) + 24 * 20);
    expect(area(roofed)).toBeLessThan(size * size - 24 * 20);
    expect((roofed.index?.count ?? 0) / 3).toBeLessThanOrEqual(200);
  });
  it('retains original geometry, handles transformed owners and restores on hide, detach and external disposal', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group();
    markTerrainGroundSurface(ground);
    root.add(ground, owner);
    owner.position.set(5, 0, 5);
    owner.rotation.y = Math.PI / 4;
    setTerrainGroundCutout(owner, [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]);
    const source = ground.geometry,
      controller = new TerrainGroundCutoutController(),
      onSourceDispose = vi.fn();
    source.addEventListener('dispose', onSourceDispose);
    expect(controller.update(root)).toBe(true);
    expect(area(ground.geometry)).toBeCloseTo(96, 4);
    expect(terrainGroundSourceGeometry(ground)).toBe(source);
    const first = ground.geometry,
      disposed = vi.fn();
    first.addEventListener('dispose', disposed);
    expect(controller.update(root)).toBe(false);
    expect(ground.geometry).toBe(first);
    owner.visible = false;
    controller.update(root);
    expect(ground.geometry).toBe(source);
    expect(disposed).toHaveBeenCalledTimes(1);
    expect(onSourceDispose).not.toHaveBeenCalled();
    owner.visible = true;
    controller.update(root);
    owner.removeFromParent();
    controller.update(root);
    expect(ground.geometry).toBe(source);
    root.add(owner);
    controller.update(root);
    ground.geometry.dispose();
    expect(onSourceDispose).toHaveBeenCalledTimes(1);
    controller.dispose();
  });
  it('sends cuts to a cutter and applies what comes back, the same as a cut made here', async () => {
    const scene = () => {
      const root = new THREE.Group(),
        ground = new THREE.Mesh(plane()),
        owner = new THREE.Group();
      // Packed bytes, as a worker-built land cover mesh carries its normals and colors.
      ground.geometry.setAttribute(
        'tint',
        new THREE.BufferAttribute(new Uint8Array([0, 64, 128, 255, 255, 128, 64, 0]), 2, true),
      );
      markTerrainGroundSurface(ground);
      root.add(ground, owner);
      setTerrainGroundCutout(owner, square);
      return { root, ground, owner };
    };
    const here = scene();
    new TerrainGroundCutoutController().update(here.root);
    // A cutter as a worker is one: the request crosses as a copy, the result comes back later.
    const landings: Array<(fail?: boolean) => void> = [];
    const signals: AbortSignal[] = [];
    const cut: TerrainGroundCutter = (request, signal) =>
      new Promise((resolve, reject) => {
        const copy = structuredClone(request) as TerrainGroundCutRequest;
        signals.push(signal);
        landings.push((fail) => {
          if (fail) {
            reject(new Error('no worker'));
            return;
          }
          const { result, transfer } = cutTerrainGroundRequest(copy);
          resolve(structuredClone(result, { transfer }) as TerrainGroundCutResult);
        });
      });
    const land = async (fail = false): Promise<void> => {
      landings.shift()?.(fail);
      await new Promise((done) => setTimeout(done, 0));
    };
    const onResult = vi.fn();
    const away = scene();
    const source = away.ground.geometry;
    const controller = new TerrainGroundCutoutController({ cut, onResult, cutVertices: 0 });
    // Sent, and asked for once however many passes go by; cuts away are not work waiting.
    expect(controller.update(away.root)).toBe(false);
    expect(controller.update(away.root)).toBe(false);
    expect(landings).toHaveLength(1);
    expect(away.ground.geometry).toBe(source);
    expect(controller.pending).toBe(false);
    await land();
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(controller.pending).toBe(true);
    expect(controller.update(away.root)).toBe(true);
    expect(controller.pending).toBe(false);
    const made = away.ground.geometry,
      expected = here.ground.geometry;
    expect(made).not.toBe(source);
    expect(terrainGroundSourceGeometry(away.ground)).toBe(source);
    expect(Object.keys(made.attributes)).toEqual(Object.keys(expected.attributes));
    for (const name of Object.keys(expected.attributes)) {
      const got = made.getAttribute(name) as THREE.BufferAttribute,
        want = expected.getAttribute(name) as THREE.BufferAttribute;
      expect(got.array.constructor).toBe(want.array.constructor);
      expect([got.itemSize, got.normalized]).toEqual([want.itemSize, want.normalized]);
      expect(Array.from(got.array)).toEqual(Array.from(want.array));
    }
    expect(Array.from(made.index?.array ?? [])).toEqual(Array.from(expected.index?.array ?? []));
    expect(made.groups).toEqual(expected.groups);
    expect(made.boundingBox?.equals(expected.boundingBox as THREE.Box3)).toBe(true);
    // The mesh's own arrays stayed here, whole.
    expect(source.getAttribute('position').array).toHaveLength(12);
    // An opening that goes takes its cut with it; one that goes while its cut is away calls
    // the cut off, and what lands afterwards is not used.
    away.owner.visible = false;
    controller.update(away.root);
    expect(away.ground.geometry).toBe(source);
    away.owner.visible = true;
    controller.update(away.root);
    expect(landings).toHaveLength(1);
    away.owner.visible = false;
    controller.update(away.root);
    expect(signals.at(-1)?.aborted).toBe(true);
    await land();
    expect(onResult).toHaveBeenCalledTimes(1);
    expect(controller.pending).toBe(false);
    // A cutter that fails leaves the cut to be made here.
    away.owner.visible = true;
    controller.update(away.root);
    expect(away.ground.geometry).toBe(source);
    await land(true);
    expect(onResult).toHaveBeenCalledTimes(2);
    expect(controller.update(away.root)).toBe(true);
    expect(area(away.ground.geometry)).toBeCloseTo(area(expected), 6);
    controller.dispose();
    // Small ground is not sent at all: it is cut here, in the pass that shows it.
    const small = scene();
    const grid = small.ground.geometry;
    const unsent = new TerrainGroundCutoutController({ cut, onResult });
    expect(unsent.update(small.root)).toBe(true);
    expect(small.ground.geometry).not.toBe(grid);
    expect(landings).toHaveLength(0);
    unsent.dispose();
  });
  it('cuts a hidden tile ahead with its own openings, away, so the cut stands when it shows', async () => {
    // A streamed tile about to take over: hidden, with its ground and its water layer.
    const root = new THREE.Group(),
      tile = new THREE.Group(),
      layer = new THREE.Group(),
      water = new THREE.Group(),
      ground = new THREE.Mesh(plane());
    markTerrainGroundCutScope(tile);
    markTerrainGroundSurface(ground);
    setTerrainGroundCutout(water, square, undefined, { withinScope: true });
    layer.add(water);
    tile.add(ground, layer);
    // Ground on screen beside it, of another scope: the tile's water never reaches it.
    const beside = new THREE.Mesh(plane());
    markTerrainGroundSurface(beside);
    root.add(tile, beside);
    tile.visible = false;
    layer.visible = false;
    const source = ground.geometry,
      besideSource = beside.geometry;
    const landings: Array<() => void> = [];
    const cut: TerrainGroundCutter = (request) =>
      new Promise((resolve) => {
        const copy = structuredClone(request) as TerrainGroundCutRequest;
        landings.push(() => {
          const { result, transfer } = cutTerrainGroundRequest(copy);
          resolve(structuredClone(result, { transfer }) as TerrainGroundCutResult);
        });
      });
    // The default size limit: ground this small on screen is cut here, never sent.
    const controller = new TerrainGroundCutoutController({ cut });
    const ahead = new Set<THREE.Object3D>([tile, layer]);
    try {
      // Hidden and not named ahead, nothing is cut and nothing waits.
      expect(controller.update(root)).toBe(false);
      expect(controller.cutPending(tile)).toBe(false);
      expect(landings).toHaveLength(0);
      // Named ahead, its ground is sent away, small as it is, and waits.
      controller.update(root, Number.POSITIVE_INFINITY, ahead);
      expect(landings).toHaveLength(1);
      expect(controller.cutPending(tile)).toBe(true);
      expect(ground.geometry).toBe(source);
      landings.shift()?.();
      await new Promise((done) => setTimeout(done, 0));
      expect(controller.update(root, Number.POSITIVE_INFINITY, ahead)).toBe(true);
      expect(controller.cutPending(tile)).toBe(false);
      expect(area(ground.geometry)).toBeCloseTo(84, 5);
      expect(beside.geometry).toBe(besideSource);
      // Shown, the same openings reach it: the cut stands, made once.
      const made = ground.geometry;
      tile.visible = true;
      layer.visible = true;
      expect(controller.update(root)).toBe(false);
      expect(ground.geometry).toBe(made);
      expect(beside.geometry).toBe(besideSource);
      expect(landings).toHaveLength(0);
    } finally {
      controller.dispose();
      source.dispose();
      besideSource.dispose();
    }
  });
  it('opens no ground ahead for a model in a hidden tile, which would reach ground on screen', () => {
    const root = new THREE.Group(),
      tile = new THREE.Group(),
      layer = new THREE.Group(),
      landmark = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      shown = new THREE.Mesh(plane());
    markTerrainGroundCutScope(tile);
    markTerrainGroundSurface(ground);
    markTerrainGroundSurface(shown);
    // A model's opening (not kept to its scope) reaches any ground it overlaps once shown.
    setTerrainGroundCutout(landmark, square);
    layer.add(landmark);
    tile.add(ground, layer);
    root.add(tile, shown);
    tile.visible = false;
    layer.visible = false;
    const sources = [ground.geometry, shown.geometry];
    const controller = new TerrainGroundCutoutController();
    try {
      controller.update(root, Number.POSITIVE_INFINITY, new Set([tile, layer]));
      expect(ground.geometry).toBe(sources[0]);
      expect(shown.geometry).toBe(sources[1]);
      expect(controller.cutPending(tile)).toBe(false);
      tile.visible = true;
      layer.visible = true;
      controller.update(root);
      expect(area(ground.geometry)).toBeCloseTo(84, 5);
      expect(area(shown.geometry)).toBeCloseTo(84, 5);
    } finally {
      controller.dispose();
      for (const geometry of sources) geometry.dispose();
    }
  });
  it('still decides ground cut ahead when cuts on screen spend the whole budget', () => {
    const root = new THREE.Group(),
      shown = new THREE.Mesh(plane()),
      opening = new THREE.Group(),
      tile = new THREE.Group(),
      layer = new THREE.Group(),
      water = new THREE.Group(),
      ground = new THREE.Mesh(plane());
    markTerrainGroundSurface(shown);
    setTerrainGroundCutout(opening, square);
    markTerrainGroundCutScope(tile);
    markTerrainGroundSurface(ground);
    setTerrainGroundCutout(water, square, undefined, { withinScope: true });
    layer.add(water);
    tile.add(ground, layer);
    tile.position.x = 40;
    root.add(shown, opening, tile);
    tile.visible = false;
    layer.visible = false;
    const sources = [shown.geometry, ground.geometry];
    let sent = 0;
    const cut: TerrainGroundCutter = () => {
      sent++;
      return new Promise(() => {});
    };
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += 0.01));
    const controller = new TerrainGroundCutoutController({ cut });
    try {
      // A budget of nothing: the cut on screen takes it all, and the tile waiting to show is
      // still sent away in the same pass.
      controller.update(root, 0, new Set([tile, layer]));
      expect(shown.geometry).not.toBe(sources[0]);
      expect(sent).toBe(1);
      expect(controller.cutPending(tile)).toBe(true);
    } finally {
      clock.mockRestore();
      controller.dispose();
      for (const geometry of sources) geometry.dispose();
    }
  });
  it('says which scopes still wait for a cut a pass ran out of time for', () => {
    const root = new THREE.Group(),
      scopes = [new THREE.Group(), new THREE.Group()];
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += 0.01));
    const controller = new TerrainGroundCutoutController();
    try {
      for (const [index, scope] of scopes.entries()) {
        const ground = new THREE.Mesh(plane()),
          water = new THREE.Group();
        markTerrainGroundCutScope(scope);
        markTerrainGroundSurface(ground);
        setTerrainGroundCutout(water, square, undefined, { withinScope: true });
        scope.position.x = index * 20;
        scope.add(ground, water);
        root.add(scope);
      }
      // A budget of nothing: the first cut is made, the second waits for a later pass.
      controller.update(root, 0);
      expect(scopes.map((scope) => controller.cutPending(scope))).toEqual([false, true]);
      controller.update(root, 0);
      expect(scopes.map((scope) => controller.cutPending(scope))).toEqual([false, false]);
    } finally {
      clock.mockRestore();
      controller.dispose();
    }
  });
  it('spends at most its budget on cuts after the first, finishing in later updates', () => {
    const root = new THREE.Group(),
      first = new THREE.Mesh(plane()),
      second = new THREE.Mesh(plane()),
      owner = new THREE.Group();
    second.position.x = 20;
    for (const mesh of [first, second]) markTerrainGroundSurface(mesh);
    root.add(first, second, owner);
    setTerrainGroundCutouts(owner, [
      square,
      square.map(([x, z]) => [x + 20, z] as [number, number]),
    ]);
    const sources = [first.geometry, second.geometry];
    const controller = new TerrainGroundCutoutController();
    // A scheduler pause can exceed the cut's 1 ms slice even for this tiny fixture. Advance a
    // deterministic clock so this tests deferral between cuts, independently of machine load.
    let now = 0;
    const clock = vi.spyOn(performance, 'now').mockImplementation(() => (now += 0.01));
    try {
      expect(controller.update(root, 0)).toBe(true);
      expect(controller.pending).toBe(true);
      expect([first.geometry !== sources[0], second.geometry !== sources[1]]).toEqual([
        true,
        false,
      ]);
      expect(controller.update(root, 0)).toBe(true);
      expect(controller.pending).toBe(false);
      expect(second.geometry).not.toBe(sources[1]);
      expect(controller.update(root, 0)).toBe(false);
    } finally {
      clock.mockRestore();
      controller.dispose();
    }
  });
  it('keeps a cut through floating-origin rebases', () => {
    const world = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group();
    markTerrainGroundSurface(ground);
    world.add(ground, owner);
    ground.position.set(0.1, 0, 0.3);
    ground.rotation.y = 0.3;
    owner.position.set(5.123, 0, 4.987);
    owner.rotation.y = 0.7;
    setTerrainGroundCutout(
      owner,
      square.map(([x, z]) => [(x - 5) / 3, (z - 5) / 3]),
    );
    const scene = new THREE.Group();
    scene.add(world);
    const controller = new TerrainGroundCutoutController();
    expect(controller.update(scene)).toBe(true);
    const cut = ground.geometry;
    // Moves both through world space; the round trip into the ground's frame differs in its last
    // digits, which must not make the same cut again.
    for (const [x, z] of [
      [1234.567, -891.011],
      [-31415.9265, 27182.818],
      [0.1, 0.2],
    ] as const) {
      world.position.set(x, 0, z);
      expect(controller.update(scene)).toBe(false);
      expect(ground.geometry).toBe(cut);
    }
    controller.dispose();
  });
  it('keeps the ground between separate openings and replaces all openings atomically', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group(),
      controller = new TerrainGroundCutoutController();
    root.add(ground, owner);
    markTerrainGroundSurface(ground);
    const source = ground.geometry,
      positions = Array.from(source.getAttribute('position').array),
      left: [number, number][] = [
        [1, 1],
        [3, 1],
        [3, 3],
        [1, 3],
      ],
      right: [number, number][] = [
        [7, 1],
        [9, 1],
        [9, 3],
        [7, 3],
      ];
    setTerrainGroundCutouts(owner, [left, right]);
    controller.update(root);
    expect(area(ground.geometry)).toBeCloseTo(92, 4);
    const ray = new THREE.Raycaster(new THREE.Vector3(5, 100, 2), new THREE.Vector3(0, -1, 0));
    expect(ray.intersectObject(ground).length).toBeGreaterThan(0);
    expect(Array.from(source.getAttribute('position').array)).toEqual(positions);
    expect(() => setTerrainGroundCutouts(owner, [left, []])).toThrow('vertices');
    expect(controller.update(root)).toBe(false);
    setTerrainGroundCutout(owner, left);
    controller.update(root);
    expect(area(ground.geometry)).toBeCloseTo(96, 4);
    owner.visible = false;
    controller.update(root);
    expect(ground.geometry).toBe(source);
    controller.dispose();
  });
  it('applies a ceiling per outline (tunnel segments in one owner)', () => {
    // The plane rises as y = 2x + 3z: the first square's ground is 5-10 m, the second's 30-35 m.
    const ring = (x: number): [number, number][] => [
      [x, x],
      [x + 1, x],
      [x + 1, x + 1],
      [x, x + 1],
    ];
    const removed = (ceilings: number[]): number => {
      const root = new THREE.Group(),
        ground = new THREE.Mesh(plane()),
        owner = new THREE.Group();
      markTerrainGroundSurface(ground);
      root.add(ground, owner);
      setTerrainGroundCutouts(owner, [ring(1), ring(6)], undefined, { ceilings });
      const controller = new TerrainGroundCutoutController();
      controller.update(root);
      const left = area(ground.geometry);
      controller.dispose();
      return 100 - left;
    };
    expect(removed([4, 4])).toBeCloseTo(0, 5);
    expect(removed([4, 100])).toBeCloseTo(1, 5);
    expect(removed([100, 100])).toBeCloseTo(2, 5);
    expect(() =>
      setTerrainGroundCutouts(new THREE.Group(), [ring(1)], undefined, { ceilings: [1, 2] }),
    ).toThrow('one finite height per outline');
  });
  it('keeps its cuts while the world above the root moves (a floating origin)', () => {
    const world = new THREE.Group(),
      root = new THREE.Group(),
      tile = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group();
    markTerrainGroundSurface(ground);
    world.add(root);
    root.add(tile);
    tile.add(ground, owner);
    tile.position.set(100, 0, 50);
    setTerrainGroundCutout(owner, square);
    const controller = new TerrainGroundCutoutController();
    world.updateMatrixWorld(true);
    expect(controller.update(root)).toBe(true);
    const cut = ground.geometry;
    for (let step = 1; step <= 3; step++) {
      world.position.set(step * 1234.567, 0, -step * 89.01);
      world.updateMatrixWorld(true);
      expect(controller.update(root)).toBe(false);
      expect(ground.geometry).toBe(cut);
    }
    // A placement within the root still re-cuts.
    owner.position.x = 1;
    world.updateMatrixWorld(true);
    expect(controller.update(root)).toBe(true);
    expect(ground.geometry).not.toBe(cut);
    controller.dispose();
  });
  it('keeps one copy of the vertices a cut shares with the grid it was cut from', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200, 40, 40).rotateX(-Math.PI / 2).translate(100, 0, 100),
      ),
      owner = new THREE.Group();
    // A packed attribute beside the float ones, as land cover carries.
    const vertices = ground.geometry.getAttribute('position').count;
    ground.geometry.setAttribute(
      'tint',
      new THREE.BufferAttribute(
        Uint8Array.from({ length: vertices * 4 }, (_, i) => i % 251),
        4,
        true,
      ),
    );
    markTerrainGroundSurface(ground);
    root.add(ground, owner);
    setTerrainGroundCutout(owner, square);
    const source = ground.geometry;
    const before = Object.fromEntries(
      Object.entries(source.attributes).map(([name, attribute]) => [
        name,
        { values: Array.from(attribute.array), version: attribute.version },
      ]),
    );
    const controller = new TerrainGroundCutoutController();
    controller.update(root);
    const cut = ground.geometry;
    expect(cut).not.toBe(source);
    const buffers = new Set<ArrayBufferLike>();
    for (const geometry of [source, cut])
      for (const attribute of Object.values(geometry.attributes))
        buffers.add(attribute.array.buffer);
    // One buffer for each attribute, not two.
    expect(buffers.size).toBe(Object.keys(source.attributes).length);
    for (const [name, attribute] of Object.entries(source.attributes)) {
      // The grid reads as it did, and nothing asks for another upload.
      expect(Array.from(attribute.array)).toEqual(before[name]?.values);
      expect(attribute.version).toBe(before[name]?.version);
      expect(attribute.count).toBe(vertices);
    }
    // Cut again for other openings, the grid moves to the new cut's arrays.
    setTerrainGroundCutout(owner, [
      [20, 20],
      [60, 20],
      [60, 60],
      [20, 60],
    ]);
    controller.update(root);
    const next = ground.geometry;
    expect(next).not.toBe(cut);
    expect(source.getAttribute('position').array.buffer).toBe(
      next.getAttribute('position').array.buffer,
    );
    expect(Array.from(source.getAttribute('position').array)).toEqual(before.position?.values);
    // With its openings gone the grid draws again, whole.
    owner.visible = false;
    controller.update(root);
    expect(ground.geometry).toBe(source);
    expect(Array.from(source.getAttribute('tint').array)).toEqual(before.tint?.values);
    expect(area(source)).toBeCloseTo(40000, 4);
    controller.dispose();
  });
  it('gives up a cut and its grid together, and cuts again from what the GPU holds', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200, 20, 20).rotateX(-Math.PI / 2).translate(100, 0, 100),
      ),
      owner = new THREE.Group(),
      gl = new FakeBuffers();
    markTerrainGroundSurface(ground);
    markRecoverable(ground.geometry);
    root.add(ground, owner);
    setTerrainGroundCutout(owner, square);
    const source = ground.geometry;
    const whole = [...source.getAttribute('position').array];
    const held = (geometry: THREE.BufferGeometry): number =>
      [...Object.values(geometry.attributes), geometry.index].reduce(
        (bytes, attribute) => bytes + ((attribute?.array.buffer as ArrayBuffer).byteLength ?? 0),
        0,
      );
    // On the GPU before it is cut, as a tile is before it shows.
    gl.prepare(root);
    const controller = new TerrainGroundCutoutController();
    controller.update(root);
    const cut = ground.geometry;
    expect(cut).not.toBe(source);
    const opened = area(cut);
    // The cut itself is not uploaded yet: nothing goes, for the two share their arrays.
    expect(releaseGroundCopies(ground)).toEqual({ freed: 0, waiting: 'upload' });
    expect(held(source)).toBeGreaterThan(0);
    gl.prepare(root);
    expect(releaseGroundCopies(ground).waiting).toBe(false);
    expect(held(cut) + held(source)).toBe(0);
    // Nothing changed: the cut stands, and nothing is read back to find that out.
    expect(controller.update(root)).toBe(false);
    owner.position.y += 1;
    controller.update(root);
    expect(ground.geometry).toBe(cut);
    expect(gl.reads).toBe(0);
    // Someone near reads the cut.
    expect(recoverGeometry(cut)).toBe(true);
    expect(area(cut)).toBeCloseTo(opened, 4);
    releaseGroundCopies(ground);
    // Another opening is cut from the grid, read back whole.
    setTerrainGroundCutout(owner, [
      [20, 20],
      [60, 20],
      [60, 60],
      [20, 60],
    ]);
    controller.update(root);
    const next = ground.geometry;
    expect(next).not.toBe(cut);
    expect(next).not.toBe(source);
    expect(area(next)).toBeCloseTo(40_000 - 1_600, 2);
    expect(held(cut)).toBe(0);
    gl.prepare(root);
    releaseGroundCopies(ground);
    // Its openings gone, the grid draws again, and reads back as it was.
    owner.visible = false;
    controller.update(root);
    expect(ground.geometry).toBe(source);
    expect(recoverGeometry(source)).toBe(true);
    expect([...source.getAttribute('position').array]).toEqual(whole);
    controller.dispose();
  });
  it('leaves ground as it is while a lost graphics context has what it gave up', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group(),
      gl = new FakeBuffers();
    markTerrainGroundSurface(ground);
    markRecoverable(ground.geometry);
    root.add(ground, owner);
    const source = ground.geometry;
    gl.prepare(root);
    releaseGroundCopies(ground);
    setTerrainGroundCutout(owner, square);
    gl.lost = true;
    const controller = new TerrainGroundCutoutController();
    expect(controller.update(root)).toBe(false);
    expect(ground.geometry).toBe(source);
    gl.lost = false;
    expect(controller.update(root)).toBe(true);
    expect(ground.geometry).not.toBe(source);
    controller.dispose();
  });
  it('copies refreshed normals from the retained grid onto its cut without cutting again', () => {
    const root = new THREE.Group(),
      ground = new THREE.Mesh(plane()),
      owner = new THREE.Group();
    markTerrainGroundSurface(ground);
    root.add(ground, owner);
    setTerrainGroundCutout(owner, square);
    const source = ground.geometry,
      controller = new TerrainGroundCutoutController();
    controller.update(root);
    const old = ground.geometry;
    const normals = terrainGroundSourceGeometry(ground).getAttribute('normal');
    for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
    normals.needsUpdate = true;
    // Neighbors refresh border normals as they load: the cut stands and takes the new normals.
    expect(controller.update(root)).toBe(false);
    expect(ground.geometry).toBe(old);
    expect(ground.geometry.getAttribute('normal').getY(0)).toBe(1);
    expect(ground.geometry.getAttribute('normal').getY(normals.count - 1)).toBe(1);
    controller.dispose();
    expect(ground.geometry).toBe(source);
  });
  it('cuts production terrain across tile boundaries and restores when its human layer is hidden', async () => {
    const d: TerrainPyramidDescriptor = {
      name: 'cutout',
      origin: [0, 0],
      rootSize: 16,
      minLevel: 1,
      maxLevel: 1,
      tileResolution: 3,
      height: { min: 0, max: 10 },
      layers: [],
      skirts: false,
    };
    const view: TerrainPyramidView = { position: [8, 20, 8], verticalFov: 1, viewportHeight: 500 };
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (a) =>
          new Heightfield(new Float32Array(9), 3, 3, {
            origin: terrainPyramidTileOrigin(d, a),
            worldSize: [terrainPyramidTileSize(d, a.level), terrainPyramidTileSize(d, a.level)],
            height: d.height,
          }),
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        initialView: view,
        layers: [
          {
            id: 'cover',
            category: 'classification',
            createTile(context) {
              const tile = createEmptyTerrainSemanticTile();
              tile.landcover = [
                {
                  id: 'grass',
                  class: 'grass',
                  polygons: [
                    {
                      outer: [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                      ],
                    },
                  ],
                },
              ];
              return createTerrainSemanticObject(tile, context, {
                renderTransportation: false,
                renderBuildings: false,
                renderWater: false,
              });
            },
            disposeTile: disposeTerrainSemanticObject,
          },
          {
            id: 'stadium',
            category: 'human-feature',
            createTile: ({ address }) => {
              const o = new THREE.Group();
              if (address.x === 0 && address.z === 0)
                setTerrainGroundCutout(o, [
                  [6, 2],
                  [10, 2],
                  [10, 6],
                  [6, 6],
                ]);
              return o;
            },
          },
        ],
      },
    );
    const total = (prefix = 'surface:') => {
      let sum = 0;
      stream.object.traverseVisible((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && m.name.startsWith(prefix)) sum += area(m.geometry);
      });
      return sum;
    };
    // Cuts after the first in a pass share a time budget, and each stream update (a host's
    // frame) makes another pass. Eight cover every tile's surface and land cover on a slow CPU.
    const settle = async () => {
      await stream.whenIdle();
      for (let frame = 0; frame < 8; frame++) stream.update(view);
    };
    try {
      await settle();
      expect(stream.displayedTiles()).toHaveLength(4);
      expect(total()).toBeCloseTo(240, 5);
      expect(total('semantic:landcover')).toBeCloseTo(240, 5);
      stream.setLayerVisible('stadium', false);
      await settle();
      expect(total()).toBeCloseTo(256, 5);
      expect(total('semantic:landcover')).toBeCloseTo(256, 5);
      stream.setLayerVisible('stadium', true);
      await settle();
      expect(total()).toBeCloseTo(240, 5);
      expect(total('semantic:landcover')).toBeCloseTo(240, 5);
    } finally {
      stream.dispose();
    }
  });
});

describe('ground drawn over the terrain', () => {
  it('tells a tile surface from the land cover, paving and water drawn over it', () => {
    const mesh = (): THREE.Mesh => new THREE.Mesh(plane(), new THREE.MeshBasicMaterial());
    const tile = mesh();
    markTerrainTileSurface(tile);
    const landcover = mesh();
    markTerrainGroundSurface(landcover);
    const paving = mesh();
    markTerrainPavementSurface(paving);
    const water = mesh();
    markTerrainWaterSurface(water);
    const deck = mesh();
    // The terrain grid itself is ground, but no drape: what stands on its heights meets it.
    expect(isTerrainGroundDrape(tile)).toBe(false);
    expect(isTerrainGroundDrape(landcover)).toBe(true);
    expect(isTerrainGroundDrape(paving)).toBe(true);
    expect(isTerrainGroundDrape(water)).toBe(true);
    // A bridge deck, a sign or a building is never ground.
    expect(isTerrainGroundDrape(deck)).toBe(false);
  });

  it('streams each tile surface as the terrain itself and its land cover as drawn over it', async () => {
    const d: TerrainPyramidDescriptor = {
      name: 'drapes',
      origin: [0, 0],
      rootSize: 16,
      minLevel: 1,
      maxLevel: 1,
      tileResolution: 3,
      height: { min: 0, max: 10 },
      layers: [],
      skirts: false,
    };
    const view: TerrainPyramidView = { position: [8, 20, 8], verticalFov: 1, viewportHeight: 500 };
    const stream = createTerrainPyramidStream(
      d,
      {
        load: async (a) =>
          new Heightfield(new Float32Array(9), 3, 3, {
            origin: terrainPyramidTileOrigin(d, a),
            worldSize: [terrainPyramidTileSize(d, a.level), terrainPyramidTileSize(d, a.level)],
            height: d.height,
          }),
      },
      {
        maxScreenSpaceError: 1,
        viewDistance: 100,
        maxSelectedTiles: 8,
        maxResidentTiles: 16,
        maxConcurrentLoads: 4,
        initialView: view,
        layers: [
          {
            id: 'cover',
            category: 'classification',
            createTile(context) {
              const tile = createEmptyTerrainSemanticTile();
              const square: [number, number][] = [
                [0, 0],
                [1, 0],
                [1, 1],
                [0, 1],
              ];
              tile.landcover = [{ id: 'grass', class: 'grass', polygons: [{ outer: square }] }];
              return createTerrainSemanticObject(tile, context, {
                renderTransportation: false,
                renderBuildings: false,
                renderWater: false,
              });
            },
            disposeTile: disposeTerrainSemanticObject,
          },
        ],
      },
    );
    try {
      await stream.whenIdle();
      stream.update(view);
      const meshes: THREE.Mesh[] = [];
      stream.object.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
      });
      const surfaces = meshes.filter((m) => m.name.startsWith('surface:'));
      const cover = meshes.filter((m) => m.name === 'semantic:landcover');
      expect(surfaces.length).toBeGreaterThan(0);
      expect(cover.length).toBeGreaterThan(0);
      for (const surface of surfaces) expect(isTerrainGroundDrape(surface)).toBe(false);
      for (const landcover of cover) expect(isTerrainGroundDrape(landcover)).toBe(true);
    } finally {
      stream.dispose();
    }
  });
});
