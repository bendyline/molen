import type { TerrainPyramidTileLayerContext } from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  type TerrainBuildingFeature,
} from '@bendyline/molen-terrain/kernel';
import {
  createVertexColorMaterialSet,
  NIGHT_PANE_ATTRIBUTE,
  NightWindowLighting,
  nightShellShare,
} from '@bendyline/molen-worldgen/client';
import { type DistantLook, emptyWorldgenStats, NIGHT_ROWS } from '@bendyline/molen-worldgen/kernel';
import type * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createWorldgenSemanticRenderers, shellNightWalls } from '../src/client/renderers';
import { loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();

/** A tile two levels behind the finest: its buildings are drawn as plain shells. */
function coarseContext(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 1, x: 0, z: 0 },
    tileSize: 200,
    origin: [0, 0],
    pyramid: {
      name: 'distant-shell-windows',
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
    heightfield: new Heightfield(new Float32Array(9), 3, 3, {
      origin: [0, 0],
      worldSize: [200, 200],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
  };
}

function square(x: number, z: number, w: number): [number, number][] {
  return [
    [x, z],
    [x + w, z],
    [x + w, z + w],
    [x, z + w],
  ];
}

const office: TerrainBuildingFeature = {
  id: 'office',
  class: 'building',
  subclass: 'office',
  height: 40,
  polygons: [{ outer: square(0.1, 0.1, 0.2) }],
};
const house: TerrainBuildingFeature = {
  id: 'house',
  class: 'building',
  subclass: 'house',
  height: 7,
  polygons: [{ outer: square(0.6, 0.6, 0.05) }, { outer: square(0.7, 0.6, 0.05) }],
};

describe('windows on distant shells', () => {
  it('light each shell by its look and its use', () => {
    const look = (glazing: number): DistantLook => ({
      wall: [0.5, 0.5, 0.5],
      roof: [0.4, 0.4, 0.4],
      windows: { glazing, bay: 4, floor: 3.4 },
    });
    const walls = shellNightWalls(
      [
        { feature: office, polygonIndex: 0, start: 12, count: 24 },
        { feature: house, polygonIndex: 0, start: 40, count: 24 },
        { feature: house, polygonIndex: 1, start: 70, count: 24 },
      ],
      (feature, i) => (feature === office ? look(0.7) : i === 0 ? look(0.2) : undefined),
    );
    expect(walls).toEqual([
      {
        start: 12,
        count: 24,
        row: NIGHT_ROWS.indexOf('work'),
        share: nightShellShare(0.7),
        bay: 4,
        floor: 3.4,
      },
      { start: 40, count: 24, row: 0, share: nightShellShare(0.2), bay: 4, floor: 3.4 },
      // A shell no style takes still lights, in the default cells.
      { start: 70, count: 24, row: 0, share: nightShellShare(0.2) },
    ]);
  });

  it("lay a night overlay over a coarse tile's shells, owned and freed with the tile", async () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.buildings = [office, house];
    const night = new NightWindowLighting();
    const materials = createVertexColorMaterialSet();
    materials.nightWindows = night;
    const renderers = createWorldgenSemanticRenderers(pack, {
      distantBuildings: true,
      materials,
      roads: { renderTransportation: false },
      generator: {
        generate: async () => ({
          placements: [],
          records: [],
          stats: emptyWorldgenStats(),
          hash: 'sha256:empty',
          skippedByOwnership: 0,
          clippedPieces: 0,
        }),
        dispose() {},
      },
    });
    const root = await renderers.humanFeatures.createTile(tile, coarseContext());
    const shells = root?.getObjectByName('semantic:buildings') as THREE.Mesh | undefined;
    if (root === undefined || shells === undefined) throw new Error('no shells');
    const windows = shells.getObjectByName('worldgen:night-windows') as THREE.Mesh | undefined;
    if (windows === undefined) throw new Error('no windows on the shells');
    // The view's one night material, following the shells' transform.
    expect(windows.parent).toBe(shells);
    expect(windows.material).toBe(night.material);
    // The office's windows keep office hours, the houses' home hours.
    const pane = windows.geometry.getAttribute(NIGHT_PANE_ATTRIBUTE);
    const rows = new Set<number>();
    for (let v = 0; v < pane.count; v++) rows.add(Math.round(pane.getW(v) * 255));
    expect(rows).toEqual(new Set([NIGHT_ROWS.indexOf('work'), NIGHT_ROWS.indexOf('home')]));
    const dispose = vi.spyOn(windows.geometry, 'dispose');
    renderers.humanFeatures.disposeTile?.(root);
    expect(dispose).toHaveBeenCalledOnce();
    renderers.dispose();
    night.dispose();
  });

  it('leave a view without night windows as it was', async () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.buildings = [office];
    const renderers = createWorldgenSemanticRenderers(pack, {
      distantBuildings: true,
      roads: { renderTransportation: false },
    });
    const root = await renderers.humanFeatures.createTile(tile, coarseContext());
    const shells = root?.getObjectByName('semantic:buildings');
    expect(shells).toBeDefined();
    expect(shells?.getObjectByName('worldgen:night-windows')).toBeUndefined();
    if (root) renderers.humanFeatures.disposeTile?.(root);
    renderers.dispose();
  });
});
