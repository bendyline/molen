import type { InstanceBatch } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createEmptyTerrainSemanticTile } from '../src/semantic-types';
import { createTerrainSurfaceObject, createTerrainSurfaceRenderer } from '../src/surface-client';
import { type TerrainSignalHead, updateTerrainSurfaceSignals } from '../src/surface-signals';

function fixture() {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push(
    {
      class: 'major_road',
      width: 12,
      lanes: 4,
      lines: [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
    },
    {
      class: 'minor_road',
      width: 8,
      lanes: 2,
      lines: [
        [
          [0.5, 0],
          [0.5, 1],
        ],
      ],
    },
  );
  tile.pois = [{ class: 'traffic_signals', point: [0.5, 0.5] }];
  const context = {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [0, 0],
    pyramid: { maxLevel: 3 },
    heightfield: new Heightfield(new Float32Array(4), 2, 2, {
      origin: [0, 0],
      worldSize: [200, 200],
      height: { min: 0, max: 1 },
    }),
    signal: new AbortController().signal,
  } as TerrainPyramidTileLayerContext;
  return { tile, context };
}

function colors(object: THREE.Object3D): string[] {
  const lit = object.getObjectByName('surface:signal-lit') as THREE.InstancedMesh;
  return Array.from({ length: lit.count }, (_, i) => {
    const color = new THREE.Color();
    lit.getColorAt(i, color);
    return color.getHexString();
  });
}

describe('intersection traffic signals', () => {
  it('hangs round, shaded signal heads over incoming lanes with truck clearance', () => {
    const { tile, context } = fixture();
    const object = createTerrainSurfaceObject(tile, context, { details: { streetlights: false } });
    const heads = object.userData.trafficSignalHeads as TerrainSignalHead[];
    expect(object.userData.surfaceStats.trafficSignals).toBe(4);
    expect(heads).toHaveLength(6);
    for (const head of heads) {
      expect(head.y - 0.9).toBeGreaterThan(5.5);
      expect(Math.sin(head.yaw)).toBeCloseTo(head.direction[0]);
      expect(Math.cos(head.yaw)).toBeCloseTo(head.direction[1]);
      // Arriving traffic occupies the right side of travel, left of the outward arm direction.
      const lateral = (head.x - 100) * -head.direction[1] + (head.z - 100) * head.direction[0];
      expect(lateral).toBeLessThan(0);
      expect(Math.abs(lateral)).toBeLessThan(head.direction[0] ? 6 : 4);
    }
    const dark = object.getObjectByName('surface:signal-lenses') as InstanceBatch;
    const lit = object.getObjectByName('surface:signal-lit') as InstanceBatch;
    expect(dark.count).toBe(heads.length * 3);
    expect(lit.count).toBe(heads.length);
    // A batch's own geometry holds its instances; the lens model is what it draws.
    expect(dark.sourceGeometry.type).toBe('CircleGeometry');
    expect(lit.material).toBeInstanceOf(THREE.MeshBasicMaterial);
    expect((lit.material as THREE.MeshBasicMaterial).toneMapped).toBe(false);
    // Signal geometry is independently switchable and absent in historical/simple styles.
    for (const options of [{ style: '1910' as const }, { details: { trafficSignals: false } }]) {
      const hidden = createTerrainSurfaceObject(tile, context, options);
      expect(hidden.userData.trafficSignalHeads).toEqual([]);
      expect(hidden.getObjectByName('surface:signal-lit')).toBeUndefined();
    }
  });

  it('cycles opposite approaches together, clears all red, and supports deterministic seeking', () => {
    const { tile, context } = fixture();
    const object = createTerrainSurfaceObject(tile, context);
    const heads = object.userData.trafficSignalHeads as TerrainSignalHead[];
    const offset = heads[0]?.offset as number;
    for (const [time, group, color] of [
      [0, 0, '21f581'],
      [24, 0, 'ffbd18'],
      [27, -1, 'ff3425'],
      [29, 1, '21f581'],
      [53, 1, 'ffbd18'],
      [56, -1, 'ff3425'],
      [58, 0, '21f581'],
    ] as const) {
      updateTerrainSurfaceSignals(object, time - offset);
      const actual = colors(object);
      for (const [i, head] of heads.entries())
        expect(actual[i]).toBe(head.group === group ? color : 'ff3425');
    }
    updateTerrainSurfaceSignals(object, -offset);
    const lit = object.getObjectByName('surface:signal-lit') as THREE.InstancedMesh;
    const version = lit.instanceMatrix.version;
    updateTerrainSurfaceSignals(object, 1 - offset);
    expect(lit.instanceMatrix.version).toBe(version);
    updateTerrainSurfaceSignals(object, 27 - offset);
    expect(lit.instanceMatrix.version).toBeGreaterThan(version);
    updateTerrainSurfaceSignals(object, -offset);
    expect(colors(object)).toEqual(heads.map((head) => (head.group === 0 ? '21f581' : 'ff3425')));
  });

  it('retains current simulation colours across tile arrival and style rebuilds', async () => {
    const { tile, context } = fixture();
    const renderer = createTerrainSurfaceRenderer();
    renderer.updateSignals(500, () => 'amber');
    const root = renderer.createTile(tile, context);
    expect(new Set(colors(root))).toEqual(new Set(['ffbd18']));
    await renderer.setOptions({ details: { streetlights: false } });
    expect(new Set(colors(root))).toEqual(new Set(['ffbd18']));
    renderer.updateSignals(501, () => 'green');
    expect(new Set(colors(root))).toEqual(new Set(['21f581']));
    expect(() => renderer.updateSignals(Number.NaN)).toThrow(/finite/);
    renderer.dispose();
  });

  it('advances the lenses ten times a second of signal time, and only those that are drawn', () => {
    const { tile, context } = fixture();
    const renderer = createTerrainSurfaceRenderer();
    const root = renderer.createTile(tile, context);
    renderer.updateSignals(100, () => 'amber');
    expect(new Set(colors(root))).toEqual(new Set(['ffbd18']));
    // A frame later: the tiles are not visited again yet.
    renderer.updateSignals(100.02, () => 'green');
    expect(new Set(colors(root))).toEqual(new Set(['ffbd18']));
    renderer.updateSignals(100.15, () => 'green');
    expect(new Set(colors(root))).toEqual(new Set(['21f581']));
    // Time running backwards (a reset) counts as well.
    renderer.updateSignals(50, () => 'red');
    expect(new Set(colors(root))).toEqual(new Set(['ff3425']));
    // Past their draw distance the lenses are left as they were, and caught up on return.
    renderer.updateDetail(new THREE.Vector3(50_000, 0, 50_000));
    renderer.updateSignals(60, () => 'green');
    expect(new Set(colors(root))).toEqual(new Set(['ff3425']));
    renderer.updateDetail(new THREE.Vector3(0, 0, 0));
    renderer.updateSignals(60.2, () => 'green');
    expect(new Set(colors(root))).toEqual(new Set(['21f581']));
    renderer.dispose();
  });

  it('hides small street detail far from the camera and shows it again nearby', () => {
    const { tile, context } = fixture();
    const renderer = createTerrainSurfaceRenderer();
    const root = renderer.createTile(tile, context);
    root.updateMatrixWorld(true);
    const lit = root.getObjectByName('surface:signal-lit') as THREE.Object3D;
    const roads = root.getObjectByName('semantic:transportation') as THREE.Object3D;
    expect(lit.userData.detailDistance).toBe(900);
    renderer.updateDetail(new THREE.Vector3(100, 50, 100));
    expect(lit.visible).toBe(true);
    renderer.updateDetail(new THREE.Vector3(100, 50, 5_000));
    expect(lit.visible).toBe(false);
    // Roads themselves have no draw distance.
    expect(roads.visible).toBe(true);
    renderer.updateDetail(new THREE.Vector3(100, 50, 600));
    expect(lit.visible).toBe(true);
    renderer.dispose();
  });

  it('stands signal masts and name posts clear of a mapped cycle track', () => {
    const { tile, context } = fixture();
    // Where the poles of the corners east of the crossing stand, and a track through them.
    const poles = (withTrack: boolean) => {
      const transportation = tile.transportation.map((road, i) => ({
        ...road,
        name: i === 0 ? 'Pine Street' : '2nd Avenue',
      }));
      if (withTrack)
        transportation.push({
          class: 'path',
          subclass: 'cycleway',
          width: 3,
          lines: [
            [
              [105.5 / 200, 0],
              [105.5 / 200, 1],
            ],
          ],
        } as never);
      const object = createTerrainSurfaceObject({ ...tile, transportation }, context);
      const mesh = object.getObjectByName('surface:street-fixtures') as THREE.InstancedMesh;
      const found: [number, number][] = [];
      const matrix = new THREE.Matrix4();
      const [at, size] = [new THREE.Vector3(), new THREE.Vector3()];
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        matrix.decompose(at, new THREE.Quaternion(), size);
        // Upright, thin and on the ground: a pole.
        if (size.y > 1.5 && size.x < 0.6 && size.z < 0.6 && at.y - size.y / 2 < 1)
          found.push([at.x, at.z]);
      }
      return { found, signals: object.userData.surfaceStats.trafficSignals as number };
    };
    const onTrack = ([x]: [number, number]): boolean => Math.abs(x - 105.5) < 1.5 + 0.3;
    const before = poles(false);
    expect(before.found.filter(onTrack).length).toBeGreaterThan(0);
    const after = poles(true);
    expect(after.found.filter(onTrack)).toEqual([]);
    // Moved, not left out.
    expect(after.signals).toBe(before.signals);
    expect(after.found.length).toBe(before.found.length);
  });
});
