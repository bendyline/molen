import { NIGHT_SCHEDULE_CLASSES } from '@bendyline/molen-client';
import {
  isUploadOnly,
  isUploadReleased,
  releaseRecoverable,
} from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { BuildingDetailBudget } from '../../src/client/building-detail';
import { createBuildingDetailLod } from '../../src/client/building-lod';
import { createVertexColorMaterialSet } from '../../src/client/materials';
import {
  NIGHT_CELL_ATTRIBUTE,
  NIGHT_PANE_ATTRIBUTE,
  NIGHT_TINT_ATTRIBUTE,
  type NightShellWalls,
  NightWindowLighting,
  nightCellKey,
  nightPaneSeed,
  nightShellShare,
  nightWindowHash,
} from '../../src/client/night-windows';
import { StructureModelLibrary } from '../../src/client/structure-models';
import { buffersToObject3D, disposeWorldgenObject } from '../../src/client/upload';
import { prepareBuildingCells } from '../../src/kernel/building-cells';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { NIGHT_ROWS } from '../../src/kernel/types';
import { FakeBuffers } from '../helpers/fake-buffers';

function windows() {
  const builder = new MeshBufferBuilder();
  for (let i = 0; i < 40; i++) {
    const x = (i % 10) * 3,
      y = Math.floor(i / 10) * 3;
    builder.addQuad(
      'window',
      'palette:#53657a',
      [
        [x, y, 0],
        [x + 1, y, 0],
        [x + 1, y + 1, 0],
        [x, y + 1, 0],
      ],
      [0, 0, 1],
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      [0.2, 0.3, 0.4],
    );
  }
  builder.addQuad(
    'wall',
    'palette:#cccccc',
    [
      [0, 0, -0.1],
      [30, 0, -0.1],
      [30, 12, -0.1],
      [0, 12, -0.1],
    ],
    [0, 0, 1],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    [0.5, 0.5, 0.5],
  );
  return builder.finalize();
}

describe('night window layers', () => {
  it('lets constrained views release distant glass without replacing a single building', () => {
    const materials = createVertexColorMaterialSet();
    const night = new NightWindowLighting();
    materials.nightWindows = night;
    const buildings = new BuildingDetailBudget();
    const root = createBuildingDetailLod(windows(), materials, materials.materialFor('wall', ''), {
      buildings,
      viewportHeight: 1080,
      maxPixelError: 1,
      fadeMilliseconds: 0,
    });
    root.updateMatrixWorld(true);
    // The wall sits just across z=0 in a neighboring cell without windows.
    const lod = root.children.find((child) => child.position.z === 0) as THREE.LOD;
    const local = lod.children[0] as THREE.Mesh;
    const geometry = local.geometry;
    const camera = new THREE.PerspectiveCamera(60);
    camera.position.copy(lod.position).add(new THREE.Vector3(0, 0, 300));
    camera.updateMatrixWorld();
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(0);
    expect(lod.userData.walkCollisionLevel).toBe(1);
    expect(buildings.update(0, 0, 0, root).size).toBe(0);
    expect(local.children).toHaveLength(0);
    buildings.update(1, 1, 10, root);
    expect(buildings.stats().litCells).toBe(1);
    const emitted = (local.children[0] as THREE.Mesh).geometry;
    const disposed = vi.spyOn(emitted, 'dispose');
    buildings.update(1, 1, 100, root);
    expect(buildings.pressured).toBe(false);
    buildings.update(1, 1, 300, root);
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(1);
    buildings.update(1, 1, 320, root);
    buildings.update(1, 1, 340, root);
    expect(disposed).toHaveBeenCalledTimes(1);
    expect(local.children).toHaveLength(0);
    expect(local.geometry).toBe(geometry);
    buildings.update(0.6, 1, 400, root);
    buildings.update(0.8, 1, 2400, root);
    expect(buildings.pressured).toBe(true);
    buildings.update(0.5, 1, 2500, root);
    buildings.update(0.5, 1, 4501, root);
    buildings.update(0.5, 1, 4517, root);
    expect(buildings.stats()).toMatchObject({
      litCells: 1,
      built: 2,
      released: 1,
      pressured: false,
    });
    expect((local.children[0] as THREE.Mesh).geometry).not.toBe(emitted);
    disposeWorldgenObject(root);
    expect(buildings.stats().windowCells).toBe(0);
    expect(buildings.stats().litCells).toBe(0);
    expect(disposed).toHaveBeenCalledTimes(1);
    materials.dispose?.();
    night.dispose();
  });

  it('builds lights again from arrays the page gave up, and gives them up again', () => {
    const materials = createVertexColorMaterialSet();
    const night = new NightWindowLighting();
    materials.nightWindows = night;
    const buildings = new BuildingDetailBudget({ lights: 'always' });
    const root = createBuildingDetailLod(windows(), materials, materials.materialFor('wall', ''), {
      buildings,
      viewportHeight: 1080,
      maxPixelError: 1,
      fadeMilliseconds: 0,
    });
    root.updateMatrixWorld(true);
    const lod = root.children.find((child) => child.position.z === 0) as THREE.LOD;
    const [near, plain, structural] = lod.levels.map((level) => level.object as THREE.Mesh);
    if (!near || !plain || !structural) throw new Error('expected three levels');
    const arrays = (mesh: THREE.Mesh): string => {
      const { attributes, index } = mesh.geometry;
      return JSON.stringify([
        ...Object.values(attributes).map((attribute) => [...attribute.array]),
        [...(index?.array ?? [])],
      ]);
    };
    const first = near.children[0] as THREE.Mesh;
    const lit = arrays(first);
    const triangles = [...(plain.geometry.index?.array ?? [])];
    const gl = new FakeBuffers();
    gl.prepare(root);
    // Uploaded, the lights, the normals and the index nothing collides with are the GPU's alone.
    expect(first.geometry.index?.array.length).toBe(0);
    expect(first.geometry.getAttribute('position').array.length).toBe(0);
    expect(plain.geometry.getAttribute('normal').array.length).toBe(0);
    expect(structural.geometry.index?.array.length).toBe(0);
    expect([...(plain.geometry.index?.array ?? [])]).toEqual(triangles);
    expect(releaseRecoverable(plain.geometry).freed).toBeGreaterThan(0);
    expect(isUploadReleased(plain.geometry.getAttribute('position'))).toBe(true);

    // Memory pressure lets the lights of a cell away from the camera go, then they come back.
    const camera = new THREE.PerspectiveCamera(60);
    camera.position.copy(lod.position).add(new THREE.Vector3(0, 0, 300));
    camera.updateMatrixWorld();
    buildings.update(1, 1, 0, root);
    buildings.update(1, 1, 300, root);
    lod.update(camera);
    expect(lod.getCurrentLevel()).toBe(1);
    buildings.update(1, 1, 320, root);
    expect(near.children).toHaveLength(0);
    buildings.update(0.5, 1, 400, root);
    buildings.update(0.5, 1, 2500, root);
    buildings.update(0.5, 1, 2600, root);
    expect(arrays(near.children[0] as THREE.Mesh)).toBe(lit);
    expect(gl.reads).toBeGreaterThan(0);
    expect(isUploadReleased(plain.geometry.getAttribute('position'))).toBe(true);
    materials.dispose?.();
    night.dispose();
  });

  /** Three blocks of windows 400 m apart along X, under one root, for one budget. */
  function street(buildings: BuildingDetailBudget) {
    const materials = createVertexColorMaterialSet();
    const night = new NightWindowLighting();
    materials.nightWindows = night;
    const scene = new THREE.Group();
    const cells: THREE.LOD[] = [];
    for (const x of [0, 400, 800]) {
      const block = createBuildingDetailLod(
        windows(),
        materials,
        materials.materialFor('wall', ''),
        {
          buildings,
          viewportHeight: 1080,
          maxPixelError: 1,
          fadeMilliseconds: 0,
        },
      );
      block.position.x = x;
      scene.add(block);
      cells.push(block.children.find((child) => child.position.z === 0) as THREE.LOD);
    }
    scene.updateMatrixWorld(true);
    const lit = (cell: THREE.LOD) => (cell.children[0] as THREE.Mesh).children.length > 0;
    const dispose = () => {
      disposeWorldgenObject(scene);
      materials.dispose?.();
      night.dispose();
    };
    return { scene, cells, lit, dispose };
  }

  it('lights the cells nearest the camera first', () => {
    const buildings = new BuildingDetailBudget();
    const { scene, cells, lit, dispose } = street(buildings);
    const camera = { x: 830, y: 0, z: 40 };
    buildings.update(0, 1, 0, scene, { camera });
    expect(cells.map(lit)).toEqual([false, false, true]);
    buildings.update(0, 1, 16, scene, { camera });
    expect(cells.map(lit)).toEqual([false, true, true]);
    buildings.update(0, 1, 33, scene, { camera });
    expect(cells.map(lit)).toEqual([true, true, true]);
    dispose();
  });

  it('counts lights through the stream as they come and go, walking no tile', () => {
    const buildings = new BuildingDetailBudget();
    const { scene, cells, dispose } = street(buildings);
    const calls: string[] = [];
    let tracked = true;
    const allocations = {
      trackObjects(
        owner: THREE.Object3D,
        change: { attached?: readonly THREE.Object3D[]; detached?: readonly THREE.Object3D[] },
      ) {
        calls.push(
          `${cells.indexOf(owner as THREE.LOD)}:${change.attached?.length ?? 0}+${change.detached?.length ?? 0}-`,
        );
        return tracked;
      },
    };
    // Each cell's three levels carry a light mesh, counted in as one change.
    expect(buildings.update(0, 1, 0, scene, { allocations }).size).toBe(0);
    expect(calls).toEqual(['0:3+0-']);
    // Daylight lets them go, counted out while still under the tile.
    buildings.update(0, 1, 16, scene, { allocations });
    buildings.update(0, 1, 33, scene, { allocations });
    calls.length = 0;
    expect(buildings.update(0, 0, 50, scene, { allocations }).size).toBe(0);
    expect(calls).toEqual(['0:0+3-', '1:0+3-', '2:0+3-']);
    // A stream that cannot place them leaves them to a walk of their tiles.
    tracked = false;
    expect([...buildings.update(0, 1, 400, scene, { allocations })]).toEqual([cells[0]]);
    dispose();
  });

  it('builds lights with the cell when asked to always, and lets them go only under pressure', () => {
    const buildings = new BuildingDetailBudget({ lights: 'always' });
    const { scene, cells, lit, dispose } = street(buildings);
    // Built with the cells, kept through the day.
    expect(cells.map(lit)).toEqual([true, true, true]);
    for (let now = 0; now < 200; now += 16) buildings.update(0, 0, now, scene);
    expect(buildings.stats()).toMatchObject({ litCells: 3, built: 0, released: 0 });
    // Under pressure, a cell drawn at a coarser level lets its lights go; the finest keeps them.
    const camera = new THREE.PerspectiveCamera(60);
    camera.position.set(830, 0, 300);
    camera.updateMatrixWorld();
    for (const cell of cells) cell.update(camera);
    expect(cells.map((cell) => cell.getCurrentLevel())).toEqual([2, 1, 0]);
    buildings.update(1, 0, 1000, scene);
    buildings.update(1, 0, 1300, scene);
    expect(buildings.pressured).toBe(true);
    buildings.update(1, 0, 1316, scene);
    expect(cells.map(lit)).toEqual([false, false, true]);
    // Pressure over: built again, nearest first, a cell a frame, daylight or not.
    buildings.update(0.5, 0, 2000, scene);
    buildings.update(0.5, 0, 4000, scene, { camera: camera.position });
    expect(buildings.pressured).toBe(false);
    expect(cells.map(lit)).toEqual([false, true, true]);
    buildings.update(0.5, 0, 4016, scene, { camera: camera.position });
    expect(cells.map(lit)).toEqual([true, true, true]);
    expect(buildings.stats()).toMatchObject({ litCells: 3, built: 2, released: 2 });
    dispose();
  });
  it('recognizes existing shared glass metadata before replacing its daytime material', async () => {
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    const source = buffersToObject3D(windows(), materials);
    for (const material of source.material as THREE.Material[])
      if (material.name === 'worldgen:window')
        material.userData.molenSurface = { slot: 'window', uv: 'repeats', ref: 'matgraph:glass' };
    const scene = new THREE.Group();
    scene.add(source);
    const glass = new THREE.MeshStandardMaterial();
    const library = new StructureModelLibrary(async () => scene, {
      nightWindows: night,
      resolveSurface: () => glass,
    });
    const disposed = vi.spyOn(night.material, 'dispose');
    await library.acquire('shared-glass');
    expect(source.children[0]?.name).toBe('worldgen:night-windows');
    expect(source.material).toContain(glass);
    library.release('shared-glass');
    expect(disposed).not.toHaveBeenCalled();
    library.dispose();
    glass.dispose();
    night.dispose();
  });

  it('lights whole panes reproducibly, leaves some dark, and never emits from walls', () => {
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    materials.nightWindows = night;
    const buffers = windows();
    const before = buffers.indices.slice();
    const a = buffersToObject3D(buffers, materials),
      b = buffersToObject3D(buffers, materials);
    const layer = a.children[0] as THREE.Mesh;
    const repeat = b.children[0] as THREE.Mesh;
    const count = layer.geometry.index?.count ?? 0;
    expect(count).toBeGreaterThan(40);
    expect(count).toBeLessThan(40 * 6);
    expect(count % 6).toBe(0);
    expect(
      Array.from(layer.geometry.getAttribute('position').array)
        .filter((_, i) => i % 3 === 2)
        .every((z) => z === 0),
    ).toBe(true);
    expect(layer.geometry.getAttribute('position').array).toEqual(
      repeat.geometry.getAttribute('position').array,
    );
    expect(layer.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE).array).toEqual(
      repeat.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE).array,
    );
    expect(buffers.indices).toEqual(before);
    night.setNightFactor(1);
    expect(night.material.visible).toBe(true);
    night.setNightFactor(0);
    expect(night.material.visible).toBe(false);
    expect(() => night.setNightFactor(NaN)).toThrow();
    disposeWorldgenObject(a);
    disposeWorldgenObject(b);
    materials.dispose?.();
    night.dispose();
  });

  it('retains exactly the same illuminated panes at all three building LODs', () => {
    const materials = createVertexColorMaterialSet();
    const night = new NightWindowLighting();
    materials.nightWindows = night;
    const lod = createBuildingDetailLod(windows(), materials, materials.materialFor('wall', ''), {
      maxPixelError: 2,
      viewportHeight: 700,
    });
    const levels = lod.children.find((cell) => cell.children[0]?.children.length)?.children;
    if (!levels) throw new Error('Missing window cell');
    const layers = levels.map((level) => level.children[0] as THREE.Mesh);
    expect(layers).toHaveLength(3);
    const first = layers[0];
    if (!first) throw new Error('Missing light layer');
    expect(layers[1]?.geometry).toBe(first.geometry);
    expect(layers[2]?.geometry).toBe(first.geometry);
    const disposed = vi.spyOn(first.geometry, 'dispose');
    disposeWorldgenObject(lod);
    expect(disposed).toHaveBeenCalledTimes(1);
    materials.dispose?.();
    night.dispose();
  });

  it('loads explicit glTF lamp extras without disposing the view material on eviction', async () => {
    const night = new NightWindowLighting();
    const material = new THREE.MeshStandardMaterial();
    material.userData.molenNightLight = { kind: 'lamp', color: '#ffcc77' };
    const scene = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);
    const library = new StructureModelLibrary(async () => scene, { nightWindows: night });
    const disposed = vi.spyOn(night.material, 'dispose');
    const model = await library.acquire('lamp');
    expect(mesh.children).toHaveLength(1);
    const instance = library.instantiate(model);
    const layer = instance.children[0]?.children[0] as THREE.Mesh;
    expect(layer).toBeInstanceOf(THREE.Mesh);
    const geometryDisposed = vi.spyOn(layer.geometry, 'dispose');
    disposeWorldgenObject(instance);
    expect(geometryDisposed).not.toHaveBeenCalled();
    library.release('lamp');
    expect(geometryDisposed).toHaveBeenCalledTimes(1);
    expect(disposed).not.toHaveBeenCalled();
    library.dispose();
    night.dispose();
  });

  it('groups panes as grouping them by position text did, and leaves out single dark windows', () => {
    // The first implementation's panes: a Map per vertex and a string for each position. Kept
    // here as the reference the faster one must match; a pane of one window is lit or dark by
    // the shader's own hash of its seed, so the CPU keeps exactly the ones that can be lit.
    const reference = (
      source: THREE.BufferGeometry,
      ranges: ReadonlyArray<{
        start: number;
        count: number;
        light?: { kind: 'window' | 'lamp'; occupancy?: number; color?: string };
      }>,
    ): { positions: number[]; indices: number[]; seeds: number[] } => {
      const position = source.getAttribute('position');
      const indexAt = (i: number): number => source.index?.getX(i) ?? i;
      const positions: number[] = [],
        indices: number[] = [],
        seeds: number[] = [];
      for (const range of ranges) {
        const light = range.light;
        const occupancy = light?.occupancy ?? (light?.kind === 'lamp' ? 1 : 0.55);
        if (!Number.isFinite(occupancy) || occupancy <= 0) continue;
        const share = Math.round(Math.min(1, occupancy) * 255);
        const parent = new Map<number, number>();
        const welded = new Map<string, number>();
        const root = (v: number): number => {
          let p = parent.get(v) ?? v;
          while (p !== (parent.get(p) ?? p)) p = parent.get(p) as number;
          return p;
        };
        const join = (a: number, b: number): void => {
          parent.set(root(b), root(a));
        };
        for (let i = range.start; i < range.start + range.count; i += 3) {
          const a = indexAt(i);
          for (let j = 0; j < 3; j++) {
            const v = indexAt(i + j);
            if (!parent.has(v)) {
              parent.set(v, v);
              const key = `${position.getX(v)},${position.getY(v)},${position.getZ(v)}`;
              const same = welded.get(key);
              if (same !== undefined) join(same, v);
              else welded.set(key, v);
            }
            join(a, v);
          }
        }
        const first = new Map<number, number>();
        for (const v of parent.keys()) {
          const r = root(v);
          first.set(r, Math.min(first.get(r) ?? Infinity, v));
        }
        const seedOf = (r: number): number => {
          const v = first.get(r) as number;
          return nightPaneSeed(
            v,
            range.start,
            position.getX(v),
            position.getY(v),
            position.getZ(v),
          );
        };
        const remap = new Map<number, number>();
        for (let i = range.start; i < range.start + range.count; i += 3) {
          const seed = seedOf(root(indexAt(i)));
          if (nightWindowHash(nightCellKey(seed, 0, 0)) >= share / 255 + 1e-6) continue;
          for (let j = 0; j < 3; j++) {
            const v = indexAt(i + j);
            if (!remap.has(v)) {
              remap.set(v, positions.length / 3);
              positions.push(position.getX(v), position.getY(v), position.getZ(v));
              seeds.push(seed);
            }
            indices.push(remap.get(v) as number);
          }
        }
      }
      return { positions, indices, seeds };
    };
    // Panes on a jittered grid, some sharing an edge (joined by their vertices' positions) and
    // some standing on -0; drawn indexed, with every quad's own four vertices, and unindexed.
    let state = 12345;
    const random = (): number => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const quads: number[][] = [];
    for (let i = 0; i < 400; i++) {
      const x = Math.floor(random() * 30) * (random() < 0.5 ? 1 : 1.5);
      const y = Math.floor(random() * 12) * 2;
      const z = random() < 0.1 ? -0 : Math.floor(random() * 3);
      quads.push([x, y, z, x + 1, y, z, x + 1, y + 2, z, x, y + 2, z]);
    }
    const indexed = new THREE.BufferGeometry();
    indexed.setAttribute('position', new THREE.Float32BufferAttribute(quads.flat(), 3));
    indexed.setIndex(
      quads.flatMap((_, q) => [q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3]),
    );
    const soup = indexed.toNonIndexed();
    const night = new NightWindowLighting();
    const total = quads.length * 6;
    for (const geometry of [indexed, soup, indexed]) {
      for (const ranges of [
        [{ start: 0, count: total }],
        // Two ranges that share vertices along their seam, and one that lights nothing.
        [
          { start: 0, count: 600 },
          { start: 600, count: total - 600, light: { kind: 'lamp' as const, color: '#ffcc77' } },
          { start: 0, count: 300, light: { kind: 'window' as const, occupancy: 0 } },
          { start: 300, count: 900, light: { kind: 'window' as const, occupancy: 0.9 } },
        ],
      ]) {
        const expected = reference(geometry, ranges);
        const made = night.createGeometry(geometry, ranges);
        expect(expected.indices.length).toBeGreaterThan(300);
        expect([...(made?.getAttribute('position').array ?? [])]).toEqual([
          ...new Float32Array(expected.positions),
        ]);
        expect([...(made?.index?.array ?? [])]).toEqual(expected.indices);
        const pane = made?.getAttribute(NIGHT_PANE_ATTRIBUTE).array as Uint8Array;
        expect(
          expected.seeds.map((_, v) => (pane[v * 4] as number) + (pane[v * 4 + 1] as number) * 256),
        ).toEqual(expected.seeds);
        // One window a pane: the whole pane is cell (0, 0), with no gradient to cut it.
        expect(new Set(made?.getAttribute(NIGHT_CELL_ATTRIBUTE).array)).toEqual(new Set([0.5]));
        made?.dispose();
      }
    }
    night.dispose();
  });

  it('keeps a ribbon of windows whole and lets its UVs cut it into bays', () => {
    const builder = new MeshBufferBuilder();
    // A generated ribbon: one quad a floor, its UVs running 0..8 across eight bays.
    for (let floor = 0; floor < 6; floor++)
      builder.addQuad(
        'window',
        'palette:#53657a',
        [
          [0, floor * 3.5 + 1, 0],
          [24, floor * 3.5 + 1, 0],
          [24, floor * 3.5 + 2.5, 0],
          [0, floor * 3.5 + 2.5, 0],
        ],
        [0, 0, 1],
        [
          [0, 0],
          [8, 0],
          [8, 1],
          [0, 1],
        ],
        [0.2, 0.3, 0.4],
      );
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    materials.nightWindows = night;
    const mesh = buffersToObject3D(builder.finalize(), materials);
    const layer = mesh.children[0] as THREE.Mesh;
    // Every floor stays: the shader lights its bays, not the CPU its whole band.
    expect(layer.geometry.index?.count).toBe(6 * 6);
    const cells = layer.geometry.getAttribute(NIGHT_CELL_ATTRIBUTE);
    const us = new Set<number>();
    for (let i = 0; i < cells.count; i++) us.add(cells.getX(i));
    expect([...us].sort((a, b) => a - b)).toEqual([0, 8]);
    // Each floor is its own pane, so its own seed; the bays of a floor differ by cell.
    const pane = layer.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
    const seeds = new Set<number>();
    for (let i = 0; i < pane.count; i++)
      seeds.add(Math.round(pane.getX(i) * 255) + 256 * Math.round(pane.getY(i) * 255));
    expect(seeds.size).toBe(6);
    disposeWorldgenObject(mesh);
    materials.dispose?.();
    night.dispose();
  });

  it('cuts a welded curtain wall into bays and floors, lit near its occupancy', async () => {
    // One glass skin, as landmark generators weld it: a 4-sided tower, 30 m a side and 108 m
    // tall, each side a grid of quads whose corners are shared by position. The first pane of
    // a model held vertex 0, so it was always lit, as one flat slab.
    const positions: number[] = [];
    const indices: number[] = [];
    const sides: Array<[number, number, number, number]> = [
      [0, 0, 30, 0],
      [30, 0, 30, 30],
      [30, 30, 0, 30],
      [0, 30, 0, 0],
    ];
    for (const [x0, z0, x1, z1] of sides)
      for (let row = 0; row < 3; row++)
        for (let column = 0; column < 2; column++) {
          const base = positions.length / 3;
          const s0 = column / 2,
            s1 = (column + 1) / 2;
          const y0 = row * 36,
            y1 = y0 + 36;
          const at = (s: number, y: number): number[] => [
            x0 + (x1 - x0) * s,
            y,
            z0 + (z1 - z0) * s,
          ];
          positions.push(...at(s0, y0), ...at(s1, y0), ...at(s1, y1), ...at(s0, y1));
          indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    const glass = new THREE.MeshStandardMaterial();
    glass.userData.molenSurface = { slot: 'window' };
    const scene = new THREE.Group();
    const mesh = new THREE.Mesh(geometry, glass);
    // A quantized model: geometry in half meters, drawn at scale 2.
    mesh.scale.setScalar(0.5);
    geometry.scale(2, 2, 2);
    scene.add(mesh);
    const night = new NightWindowLighting();
    const library = new StructureModelLibrary(async () => scene, { nightWindows: night });
    await library.acquire('tower');
    const layer = mesh.children[0] as THREE.Mesh;
    expect(layer.name).toBe('worldgen:night-windows');
    // Every triangle has its own three vertices, framed on its own face.
    expect(layer.geometry.index?.count).toBe(indices.length);
    expect(layer.geometry.getAttribute('position').count).toBe(indices.length);
    const cells = layer.geometry.getAttribute(NIGHT_CELL_ATTRIBUTE);
    let lowest = Infinity,
      highest = -Infinity;
    for (let i = 0; i < cells.count; i++) {
      lowest = Math.min(lowest, cells.getY(i));
      highest = Math.max(highest, cells.getY(i));
    }
    // 108 m of 3.6 m floors, measured in meters, not in the quantized units.
    expect(highest - lowest).toBeCloseTo(30, 4);
    // Lit the shader's way over the wall's ten bays by thirty floors a side: near occupancy,
    // and no longer the same for every model's first pane.
    const pane = layer.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
    const seed = Math.round(pane.getX(0) * 255) + 256 * Math.round(pane.getY(0) * 255);
    let lit = 0;
    const total = 4 * 10 * 30;
    for (let x = 0; x < 40; x++)
      for (let y = 0; y < 30; y++)
        if (nightWindowHash(nightCellKey(seed, x, y)) < pane.getZ(0)) lit++;
    expect(lit / total).toBeGreaterThan(0.5);
    expect(lit / total).toBeLessThan(0.6);
    expect(pane.getZ(0)).toBeCloseTo(0.55, 2);
    // Untinted: the shader picks the whites.
    expect(layer.geometry.getAttribute(NIGHT_TINT_ATTRIBUTE).getW(0)).toBe(0);
    library.dispose();
    night.dispose();
  });

  it('keeps each building’s night row from the builder to its windows’ schedule', () => {
    // The kernel's rows are the renderer's schedule classes, in the same order.
    expect([...NIGHT_ROWS]).toEqual([...NIGHT_SCHEDULE_CLASSES.slice(0, NIGHT_ROWS.length)]);
    const builder = new MeshBufferBuilder();
    const quad = (x: number) =>
      builder.addQuad(
        'window',
        'palette:#53657a',
        [
          [x, 0, 0],
          [x + 1, 0, 0],
          [x + 1, 1, 0],
          [x, 1, 0],
        ],
        [0, 0, 1],
        [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ],
        [0.2, 0.3, 0.4],
      );
    // Without rows a buffer carries none.
    quad(0);
    expect(builder.finalize().rows).toBeUndefined();
    builder.setNightRow(NIGHT_ROWS.indexOf('late'));
    for (let i = 1; i < 40; i++) quad(i * 2);
    builder.setNightRow(0);
    const buffers = builder.finalize();
    expect(buffers.rows?.[0]).toBe(0);
    expect(buffers.rows?.[4]).toBe(NIGHT_ROWS.indexOf('late'));
    // Through a prepared cell's color pad, into each pane's schedule byte.
    const [cell] = prepareBuildingCells(buffers);
    if (cell === undefined) throw new Error('no cell');
    const rows = new Set<number>();
    for (let v = 0; v < cell.colors.length / 4; v++) rows.add(cell.colors[v * 4 + 3] as number);
    expect(rows).toEqual(new Set([0, NIGHT_ROWS.indexOf('late')]));
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    materials.nightWindows = night;
    const mesh = buffersToObject3D(buffers, materials);
    const pane = (mesh.children[0] as THREE.Mesh).geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
    const kinds = new Set<number>();
    for (let v = 0; v < pane.count; v++) kinds.add(Math.round(pane.getW(v) * 255));
    expect(kinds.has(NIGHT_ROWS.indexOf('late'))).toBe(true);
    disposeWorldgenObject(mesh);
    materials.dispose?.();
    night.dispose();
  });

  it('lights a seeded window by its wall, floor and bay, wherever it sits and however drawn', () => {
    const SEED = 0xbeef;
    const quad = (builder: MeshBufferBuilder, x0: number, x1: number, u0: number, u1: number) =>
      builder.addQuad(
        'window',
        'palette:#53657a',
        [
          [x0, 0, 0],
          [x1, 0, 0],
          [x1, 1, 0],
          [x0, 1, 0],
        ],
        [0, 0, 1],
        [
          [u0, 0],
          [u1, 0],
          [u1, 1],
          [u0, 1],
        ],
        [0.2, 0.3, 0.4],
      );
    /** A floor of eight bays, after `before` unseeded windows: as windows of their own or a strip. */
    const floor = (before: number, strip: boolean) => {
      const builder = new MeshBufferBuilder();
      for (let i = 0; i < before; i++) quad(builder, i * 2 - 40, i * 2 - 39, 0, 1);
      builder.setNightSeed(SEED);
      if (strip) quad(builder, 0, 24, 0, 8);
      else for (let bay = 0; bay < 8; bay++) quad(builder, bay * 3, bay * 3 + 1.2, bay, bay + 1);
      builder.setNightSeed(0);
      return builder.finalize();
    };
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    materials.nightWindows = night;
    /** The seeded glass's cells in the overlay: whole for a strip, each lit window's own else. */
    const seeded = (layer: THREE.Mesh): Set<number> => {
      const pane = layer.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
      const cell = layer.geometry.getAttribute(NIGHT_CELL_ATTRIBUTE);
      const bays = new Set<number>();
      for (let v = 0; v < pane.count; v++)
        if (Math.round(pane.getX(v) * 255) + 256 * Math.round(pane.getY(v) * 255) === SEED)
          bays.add(Math.floor(cell.getX(v)));
      return bays;
    };
    const uploaded = (buffers: ReturnType<typeof floor>) => {
      const mesh = buffersToObject3D(buffers, materials);
      const bays = seeded(mesh.children[0] as THREE.Mesh);
      disposeWorldgenObject(mesh);
      return bays;
    };
    const prepared = (buffers: ReturnType<typeof floor>) => {
      const lod = createBuildingDetailLod(buffers, materials, materials.materialFor('wall', ''), {
        maxPixelError: 2,
        viewportHeight: 700,
      });
      // The windows before stand in a cell of their own, west of the floor's.
      const bays = new Set<number>();
      for (const cell of lod.children)
        for (const bay of seeded(cell.children[0]?.children[0] as THREE.Mesh)) bays.add(bay);
      disposeWorldgenObject(lod);
      return bays;
    };
    // The windows lit at the evening peak: as the shader lights a strip's cells.
    const share = Math.round(0.55 * 255) / 255 + 1e-6;
    const lit = new Set(
      [0, 1, 2, 3, 4, 5, 6, 7].filter((bay) => nightWindowHash(nightCellKey(SEED, bay, 0)) < share),
    );
    expect(lit.size).toBeGreaterThan(0);
    expect(lit.size).toBeLessThan(8);
    for (const before of [0, 7]) {
      expect(uploaded(floor(before, false))).toEqual(lit);
      expect(prepared(floor(before, false))).toEqual(lit);
      // A strip of the floor is kept whole, its corners at cells 0 and 8, and the shader lights
      // the cells between by the same seed.
      expect(uploaded(floor(before, true))).toEqual(new Set([0, 8]));
      expect(prepared(floor(before, true))).toEqual(new Set([0, 8]));
    }
    materials.dispose?.();
    night.dispose();
  });

  it("lights a plain shell's walls a building at a time, in cells a bay by a storey", () => {
    // Walls laid out as terrain extrudes a footprint: six vertices a wall, unindexed, U meters
    // round the ring and V meters up; a roof's triangles before them.
    const positions: number[] = [];
    const uvs: number[] = [];
    const runs: { start: number; count: number }[] = [];
    const roof = (x: number, z: number, y: number) => {
      for (const [px, pz] of [
        [x, z],
        [x + 1, z],
        [x, z + 1],
      ] as const) {
        positions.push(px, y, pz);
        uvs.push(px, -pz);
      }
    };
    const shell = (x: number, z: number, w: number, d: number, height: number) => {
      roof(x, z, height);
      const ring: [number, number][] = [
        [x, z],
        [x + w, z],
        [x + w, z + d],
        [x, z + d],
      ];
      const start = positions.length / 3;
      let along = 0;
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length] as [number, number];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const corners: [[number, number], number, number][] = [
          [a, 0, along],
          [b, 0, along + length],
          [b, height, along + length],
          [a, height, along],
        ];
        for (const k of [0, 2, 1, 0, 3, 2]) {
          const [q, y, u] = corners[k] as [[number, number], number, number];
          positions.push(q[0], y, q[1]);
          uvs.push(u, y);
        }
        along += length;
      });
      runs.push({ start, count: positions.length / 3 - start });
    };
    shell(0, 0, 12, 6, 7.2);
    shell(40, 0, 30, 30, 36);
    const source = new THREE.BufferGeometry();
    source.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    source.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const [house, block] = runs as [(typeof runs)[number], (typeof runs)[number]];
    const night = new NightWindowLighting();
    // Nothing lit, nothing built.
    expect(night.createShellGeometry(source, [])).toBeUndefined();
    expect(night.createShellGeometry(source, [{ ...house, share: 0, row: 0 }])).toBeUndefined();
    const late = NIGHT_ROWS.indexOf('late');
    const geometry = night.createShellGeometry(source, [
      { ...house, share: 0.2, row: 0, bay: 4, floor: 3.6 },
      { ...block, share: 0.4, row: late },
    ]);
    if (geometry === undefined) throw new Error('no windows');
    // Each ring's first wall keeps its four corners, and each wall after it the two it does not
    // share with the wall before; the walls' own triangles through the index.
    const position = geometry.getAttribute('position');
    const index = geometry.getIndex();
    expect(position.count).toBe(2 * (4 + 3 * 2));
    expect(index?.count).toBe(house.count + block.count);
    const cell = geometry.getAttribute(NIGHT_CELL_ATTRIBUTE);
    const pane = geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
    const tint = geometry.getAttribute(NIGHT_TINT_ATTRIBUTE);
    const seeds = [new Set<number>(), new Set<number>()];
    for (let i = 0; i < (index?.count ?? 0); i++) {
      const v = index?.getX(i) as number;
      const run = i < house.count ? 0 : 1;
      const from = (run === 0 ? house.start : block.start) + (i - (run === 0 ? 0 : house.count));
      const at = source.getAttribute('position');
      expect([position.getX(v), position.getY(v), position.getZ(v)]).toEqual([
        at.getX(from),
        at.getY(from),
        at.getZ(from),
      ]);
      // Cells: the house's own bay and storey, the block's the defaults (3 m by 3.6 m).
      const [bay, floor] = run === 0 ? [4, 3.6] : [3, 3.6];
      expect(cell.getX(v)).toBeCloseTo((uvs[from * 2] as number) / bay, 5);
      expect(cell.getY(v)).toBeCloseTo((uvs[from * 2 + 1] as number) / floor, 5);
      seeds[run]?.add(Math.round(pane.getX(v) * 255) + 256 * Math.round(pane.getY(v) * 255));
      expect(Math.round(pane.getZ(v) * 255)).toBe(run === 0 ? 51 : 102);
      expect(Math.round(pane.getW(v) * 255)).toBe(run === 0 ? 0 : late);
      // No tint of their own: the windows' whites.
      expect([tint.getX(v), tint.getY(v), tint.getZ(v), tint.getW(v)]).toEqual([0, 0, 0, 0]);
    }
    // One pane a building: its own seed on every wall.
    expect(seeds[0]?.size).toBe(1);
    expect(seeds[1]?.size).toBe(1);
    expect([...(seeds[0] ?? [])][0]).not.toBe([...(seeds[1] ?? [])][0]);
    // Only the shader reads the night attributes again; positions stay for bounds.
    for (const name of [NIGHT_CELL_ATTRIBUTE, NIGHT_PANE_ATTRIBUTE, NIGHT_TINT_ATTRIBUTE])
      expect(isUploadOnly(geometry.getAttribute(name))).toBe(true);
    // Its positions and index too: nothing collides with light.
    expect(isUploadOnly(position)).toBe(true);
    expect(isUploadOnly(geometry.index as object)).toBe(true);
    expect(geometry.boundingSphere?.radius).toBeGreaterThan(0);
    // Once a shell's UVs have been let go, it has nothing to cut cells from.
    const released = source.clone();
    released.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(0), 2));
    (released.getAttribute('uv') as THREE.BufferAttribute).count = uvs.length / 2;
    expect(night.createShellGeometry(released, [{ ...house, share: 0.2, row: 0 }])).toBeUndefined();
    geometry.dispose();
    night.dispose();
  });

  it("builds a city's shells a piece at a time, as it builds them in one go", () => {
    // A thousand box shells, 24 wall vertices each: past a slice's worth.
    const positions: number[] = [];
    const uvs: number[] = [];
    const walls: NightShellWalls[] = [];
    for (let b = 0; b < 1000; b++) {
      const x = (b % 40) * 20,
        z = Math.floor(b / 40) * 20;
      const ring: [number, number][] = [
        [x, z],
        [x + 10, z],
        [x + 10, z + 8],
        [x, z + 8],
      ];
      const start = positions.length / 3;
      let along = 0;
      ring.forEach((a, i) => {
        const c = ring[(i + 1) % 4] as [number, number];
        const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (const [q, y, u] of [
          [a, 0, along],
          [c, 9, along + length],
          [c, 0, along + length],
          [a, 0, along],
          [a, 9, along],
          [c, 9, along + length],
        ] as const) {
          positions.push(q[0], y, q[1]);
          uvs.push(u, y);
        }
        along += length;
      });
      walls.push({ start, count: 24, share: 0.1 + (b % 5) * 0.1, row: b % 3 });
    }
    const source = new THREE.BufferGeometry();
    source.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    source.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const night = new NightWindowLighting();
    const steps = night.shellGeometrySteps(source, walls);
    let pauses = 0;
    let step = steps.next();
    for (; !step.done; step = steps.next()) pauses++;
    expect(pauses).toBeGreaterThan(1);
    const stepped = step.value;
    const whole = night.createShellGeometry(source, walls);
    if (stepped === undefined || whole === undefined) throw new Error('no windows');
    for (const name of [
      'position',
      NIGHT_CELL_ATTRIBUTE,
      NIGHT_PANE_ATTRIBUTE,
      NIGHT_TINT_ATTRIBUTE,
    ])
      expect([...stepped.getAttribute(name).array]).toEqual([...whole.getAttribute(name).array]);
    expect([...(stepped.getIndex()?.array ?? [])]).toEqual([...(whole.getIndex()?.array ?? [])]);
    // Ten vertices a box, under what a short index holds.
    expect(stepped.getIndex()?.array).toBeInstanceOf(Uint16Array);
    expect(stepped.getAttribute('position').count).toBe(1000 * 10);
    stepped.dispose();
    whole.dispose();
    night.dispose();
  });

  it("lights a shell's glass share, so that far off it glows about as its buildings do", () => {
    expect(nightShellShare(0)).toBe(0);
    expect(nightShellShare(Number.NaN)).toBe(0);
    // In proportion to the glass, below the windows' own occupancy, and never past all of it.
    expect(nightShellShare(0.4)).toBeCloseTo(2 * nightShellShare(0.2), 10);
    expect(nightShellShare(0.2)).toBeGreaterThan(0.05);
    expect(nightShellShare(1)).toBeLessThan(0.55);
    expect(nightShellShare(5)).toBe(nightShellShare(1));
  });

  it('builds a WebGL material that reads the night uniforms and dims in haze', () => {
    const night = new NightWindowLighting();
    const material = night.material as THREE.MeshBasicMaterial;
    expect(material.defines).toEqual({ MOLEN_FOG_DIMS: '' });
    expect(material.blending).toBe(THREE.AdditiveBlending);
    expect(material.customProgramCacheKey()).toBe('worldgen-night-windows@5');
    const shader = {
      uniforms: {},
      vertexShader: '#include <begin_vertex>',
      fragmentShader: '#include <color_fragment>',
    } as unknown as THREE.WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(shader, {} as THREE.WebGLRenderer);
    expect(Object.keys(shader.uniforms)).toEqual(['molenNight', 'molenNightShare']);
    expect(shader.fragmentShader).toContain('molenNightWindow()');
    expect(shader.fragmentShader).toContain('molenNightEffect(effect)');
    expect(shader.vertexShader).toContain(`vNightCell = ${NIGHT_CELL_ATTRIBUTE}`);
    night.dispose();
  });
});
