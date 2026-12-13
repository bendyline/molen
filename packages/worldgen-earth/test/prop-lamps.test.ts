import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import { updateTerrainStreetLights } from '@bendyline/molen-terrain/client';
import { Heightfield } from '@bendyline/molen-terrain/kernel';
import {
  landmarkLamps,
  PLACEMENT_STRIDE,
  type PlacementSet,
  resolveLandmarkCatalogDocuments,
} from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createPropLampObject, placedPropLamps, setPropLampGlow } from '../src/client/prop-lamps';
import { DEFAULT_PACK_DIR } from './helpers/pack';

/** A finest-level 200 m tile at the world origin over flat ground at 10 m. */
function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [0, 0],
    pyramid: {
      name: 'prop-lamps-test',
      origin: [0, 0],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(9).fill(10), 3, 3, {
      origin: [0, 0],
      worldSize: [200, 200],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
  };
}

/** One placement per row: x, y, z, yaw, sx, sy, sz. */
function placements(rows: number[][]): PlacementSet {
  const data = new Float32Array(rows.length * PLACEMENT_STRIDE);
  rows.forEach((row, i) => {
    data.set([...row, 1, 1, 1], i * PLACEMENT_STRIDE);
  });
  return { setId: 'lamps', modelRef: 'builtin:street_lamp', count: rows.length, data };
}

/** The shipped landmark documents, validated as a pack reads them. */
const readLandmark = async (path: string): Promise<unknown> =>
  JSON.parse(await readFile(resolve(DEFAULT_PACK_DIR, 'landmarks', path), 'utf8'));

describe('street lamps placed as models', () => {
  it('reads the lit lens of each shipped lamp model', async () => {
    const definitions = await resolveLandmarkCatalogDocuments(
      await readLandmark('catalog.json'),
      readLandmark,
    );
    expect(landmarkLamps('street_lamp', definitions)).toEqual([
      { center: [0, 7.02, 1.43], size: [0.45, 0.18, 0.75], yaw: 0, aim: 'down' },
    ]);
    expect(landmarkLamps('street_lamp.post', definitions)).toEqual([
      { center: [0, 4.43, 0], size: [0.38, 0.5, 0.38], yaw: 0, aim: 'around' },
    ]);
    // Furniture without a light, signs and unknown names have none.
    expect(landmarkLamps('bench', definitions)).toEqual([]);
    expect(landmarkLamps('no.such.model', definitions)).toEqual([]);
  });

  it('stands each lamp at its placement: turned, scaled and on its footing', () => {
    const down = {
      center: [0, 7.02, 1.43],
      size: [0.45, 0.18, 0.75],
      yaw: 0,
      aim: 'down',
    } as const;
    // Turned a quarter about +Y: the arm's +Z reach points along +X (three.js's sense).
    const [turned] = placedPropLamps(placements([[50, 12, 60, Math.PI / 2]]), [down], () => 10);
    expect(turned?.x).toBeCloseTo(51.43, 4);
    expect(turned?.z).toBeCloseTo(60, 4);
    // The lit head is a slab under the lens, a little wider than it.
    expect(turned?.y).toBeCloseTo(12 + 7.02 - 0.09 - 0.03, 4);
    expect(turned?.head?.[0]).toBeCloseTo(0.48, 6);
    expect(turned?.head?.[1]).toBeCloseTo(0.1, 6);
    expect(turned?.head?.[2]).toBeCloseTo(0.78, 6);
    expect(turned?.yaw).toBeCloseTo(Math.PI / 2, 6);
    expect(turned?.post).toBeUndefined();
    // Its pool is raised to the lamp's footing, 2 m over the heightfield, at least 0.5 m.
    expect(turned?.groundLift).toBeCloseTo(2.06, 6);
    // A taller mapped lamp (scale Y 1.5) holds its lens higher; a lantern is lit all round.
    const set = placements([[0, 10, 0, 0]]);
    set.data[5] = 1.5;
    const around = {
      center: [0, 4.43, 0],
      size: [0.38, 0.5, 0.38],
      yaw: 0,
      aim: 'around',
    } as const;
    const [tall] = placedPropLamps(set, [around], () => 10);
    expect(tall?.y).toBeCloseTo(10 + 4.43 * 1.5, 4);
    expect(tall?.post).toBe(true);
    expect(tall?.head?.[1]).toBeCloseTo(0.5 * 1.5 + 0.02, 6);
    expect(tall?.groundLift).toBe(0.5);
    // Nothing for a model without lamps; nothing for a broken placement.
    expect(placedPropLamps(set, [])).toEqual([]);
    expect(placedPropLamps(placements([[Number.NaN, 0, 0, 0]]), [down])).toEqual([]);
  });

  it('draws them as the surface draws its own: dark by day, lit heads, pools and glows at night', () => {
    const lamp = {
      center: [0, 7.02, 1.43],
      size: [0.45, 0.18, 0.75],
      yaw: 0,
      aim: 'down',
    } as const;
    const lights = placedPropLamps(
      placements([
        [20, 10, 20, 0],
        [80, 10, 20, 0],
      ]),
      [lamp],
      () => 10,
    );
    const object = createPropLampObject(lights, context(), 'tile:lamps');
    expect(object.userData.streetLights).toBe(lights);
    expect(object.userData.walkIgnore).toBe(true);
    const heads = object.getObjectByName('surface:night-lamps') as THREE.InstancedMesh;
    const pools = object.getObjectByName('surface:night-pools') as THREE.Mesh;
    expect(heads.count).toBe(2);
    // Each head is sized to its own lens (the surface's head box scaled to `head`).
    const matrix = new THREE.Matrix4();
    heads.getMatrixAt(0, matrix);
    const scale = new THREE.Vector3();
    matrix.decompose(new THREE.Vector3(), new THREE.Quaternion(), scale);
    expect(scale.x * 0.48).toBeCloseTo(0.48, 5);
    expect(scale.y * 0.12).toBeCloseTo(0.1, 5);
    expect(scale.z * 0.85).toBeCloseTo(0.78, 5);
    expect((heads.material as THREE.Material).visible).toBe(false);
    updateTerrainStreetLights(object, 1);
    expect((heads.material as THREE.Material).visible).toBe(true);
    expect((pools.material as THREE.Material).opacity).toBeGreaterThan(0);
    // A glow each with the host's material; swapped, then taken away with it.
    const glowMaterial = new THREE.MeshBasicMaterial();
    setPropLampGlow(object, glowMaterial);
    const glow = object.getObjectByName('surface:night-glow') as THREE.Mesh;
    expect((glow.geometry as THREE.InstancedBufferGeometry).instanceCount).toBe(2);
    const other = new THREE.MeshBasicMaterial();
    setPropLampGlow(object, other);
    expect(object.getObjectByName('surface:night-glow')).toBe(glow);
    expect(glow.material).toBe(other);
    setPropLampGlow(object, undefined);
    expect(object.getObjectByName('surface:night-glow')).toBeUndefined();
  });
});
