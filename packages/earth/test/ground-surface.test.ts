/**
 * The ground under a wheel, read from the classification tiles the World paints its ground from:
 * roads with their paved margins, land cover in painted order, and open ground by the region's
 * palette and the painter's built-up paving (ground-surface.ts).
 */
import type {
  TerrainLandcoverFeature,
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '@bendyline/molen-terrain/client';
import { Heightfield } from '@bendyline/molen-terrain/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthGroundSurface, landGround, roadGround } from '../src/client/ground-surface';

const SIZE = 200;
const empty = (): TerrainSemanticTile => ({
  format: 'molen/terrain-semantics@1',
  landcover: [],
  water: [],
  transportation: [],
  buildings: [],
});
const context = (
  tileSize = SIZE,
  origin: [number, number] = [0, 0],
  level = 15,
): TerrainPyramidTileLayerContext => ({
  address: { level, x: 0, z: 0 },
  pyramid: { maxLevel: 15 } as TerrainPyramidTileLayerContext['pyramid'],
  descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
  origin,
  tileSize,
  heightfield: new Heightfield(new Float32Array(4), 2, 2, {
    origin,
    worldSize: [tileSize, tileSize],
    height: { min: 0, max: 1 },
  }),
  surfaceResolution: 2,
  signal: new AbortController().signal,
});
/** A rectangle in tile units. */
const rect = (u0: number, v0: number, u1: number, v1: number) => ({
  outer: [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as [number, number][],
});
const land = (
  cls: string,
  bounds: [number, number, number, number] = [0, 0, 1, 1],
  extra: Partial<TerrainLandcoverFeature> = {},
): TerrainLandcoverFeature => ({ class: cls, polygons: [rect(...bounds)], ...extra });
/** A road across the tile at v = 0.5 (z = 100 m). */
const across = (cls: string, extra: Partial<TerrainTransportationFeature> = {}) => ({
  class: cls,
  lines: [
    [
      [0, 0.5],
      [1, 0.5],
    ],
  ] as [number, number][][],
  ...extra,
});
/** Shown in a scene: a tile object under a visible root. */
function shown(): THREE.Object3D {
  const root = new THREE.Group();
  const object = new THREE.Group();
  root.add(object);
  return object;
}
function ground(
  tile: TerrainSemanticTile,
  options: ConstructorParameters<typeof EarthGroundSurface>[0] = {},
): EarthGroundSurface {
  const surface = new EarthGroundSurface(options);
  surface.observer.added(shown(), tile, context());
  return surface;
}

describe('the ground under a wheel', () => {
  it('says nothing (pavement) until a fine tile is shown there, or once it is gone', () => {
    const surface = new EarthGroundSurface();
    expect(surface.at(50, 50)).toBeUndefined();
    const object = shown();
    const tile = empty();
    tile.landcover.push(land('farmland'));
    surface.observer.added(object, tile, context());
    expect(surface.at(50, 50)).toBe('field');
    expect(surface.at(250, 50)).toBeUndefined();
    surface.observer.removed(object);
    expect(surface.at(50, 50)).toBeUndefined();
    // A town-sized tile below the package's finest level chooses nothing underfoot.
    surface.observer.added(shown(), tile, context(4096, [0, 0], 12));
    expect(surface.at(50, 50)).toBeUndefined();
  });

  it('is the road on its carriageway and its sidewalk, and the open ground past them', () => {
    const tile = empty();
    tile.transportation.push(across('residential', { width: 8 }));
    const surface = ground(tile);
    expect(surface.at(50, 100)).toBe('paved');
    // 4 m of carriageway each side and 2.4 m of sidewalk and curb past it.
    expect(surface.at(50, 106)).toBe('paved');
    expect(surface.at(50, 108)).toBe('grass');
    expect(surface.at(50, 30)).toBe('grass');
  });

  it('reads a road by its surface tag, a track or a trail as dirt, and ballast as gravel', () => {
    expect(roadGround(across('residential', { surface: 'gravel' }))).toBe('gravel');
    expect(roadGround(across('residential', { surface: 'sett' }))).toBe('stone');
    expect(roadGround(across('service', { surface: 'asphalt' }))).toBe('asphalt');
    expect(roadGround(across('track'))).toBe('dirt');
    expect(roadGround(across('path', { subclass: 'path' }))).toBe('dirt');
    expect(roadGround(across('path', { subclass: 'footway' }))).toBe('paved');
    expect(roadGround(across('rail'))).toBe('gravel');
    // Runways by OurAirports' codes: a grass strip is turf, a sealed runway pavement.
    expect(roadGround(across('aeroway', { subclass: 'runway', surface: 'TURF' }))).toBe('lawn');
    expect(roadGround(across('aeroway', { subclass: 'runway', surface: 'GRS' }))).toBe('lawn');
    expect(roadGround(across('aeroway', { subclass: 'runway', surface: 'ASP' }))).toBe('paved');
    expect(roadGround(across('aeroway', { subclass: 'taxiway' }))).toBe('paved');
  });

  it('puts a car crossing a railway on the street, not the ballast', () => {
    const tile = empty();
    tile.transportation.push(
      across('rail'),
      {
        class: 'residential',
        width: 8,
        lines: [
          [
            [0.5, 0],
            [0.5, 1],
          ],
        ],
      },
      {
        class: 'path',
        subclass: 'path',
        lines: [
          [
            [0.2, 0],
            [0.2, 1],
          ],
        ],
      },
    );
    const surface = ground(tile);
    expect(surface.at(100, 100)).toBe('paved');
    expect(surface.at(160, 100)).toBe('gravel');
    expect(surface.at(40, 40)).toBe('dirt');
  });

  it('takes each kind of land cover for what it is drawn as', () => {
    const at = (cls: string, extra: Partial<TerrainLandcoverFeature> = {}) => {
      const tile = empty();
      tile.landcover.push(land(cls, [0, 0, 1, 1], extra));
      return ground(tile).at(50, 50);
    };
    expect(at('forest')).toBe('leaves');
    // Woodland is a forest floor, not a boardwalk's planks.
    expect(at('wood')).toBe('leaves');
    expect(at('farmland')).toBe('field');
    expect(at('landuse', { subclass: 'farmland' })).toBe('field');
    expect(at('scrub')).toBe('scrub');
    expect(at('heath')).toBe('scrub');
    expect(at('meadow')).toBe('grass');
    expect(at('park')).toBe('lawn');
    expect(at('golf_course')).toBe('lawn');
    expect(at('wetland')).toBe('mud');
    expect(at('beach')).toBe('sand');
    expect(at('parking')).toBe('paved');
    expect(at('bare_rock')).toBe('dirt');
    expect(at('glacier')).toBe('snow');
    // A yard under a land use is a lawn; ground nothing names is rough grass.
    expect(at('residential')).toBe('lawn');
    expect(at('commercial')).toBe('paved');
    expect(at('industrial')).toBe('gravel');
    expect(at('theme_park')).toBe('grass');
    expect(landGround('open_ground')).toBe('open');
    expect(landGround('school')).toBe('kept');
  });

  it('reads cover in the order it is painted, and looks through place and protection outlines', () => {
    const tile = empty();
    tile.landcover.push(
      // Classified cover lies under everything mapped; a land use under the physical cover in it.
      land('forest', [0, 0, 1, 1], { evidence: 'classified' }),
      land('residential', [0, 0, 1, 0.5]),
      land('park', [0, 0, 0.5, 0.5]),
      land('national_park', [0.5, 0.5, 1, 1]),
      land('meadow', [0.75, 0.75, 1, 1]),
    );
    const surface = ground(tile);
    expect(surface.at(50, 50)).toBe('lawn');
    expect(surface.at(150, 50)).toBe('lawn');
    expect(surface.at(50, 150)).toBe('leaves');
    // Inside the national park, the classified forest it lies on and the meadow mapped in it.
    expect(surface.at(120, 120)).toBe('leaves');
    expect(surface.at(180, 180)).toBe('grass');
  });

  it("follows the region's palette: grass where it paints the ground green, dirt where not", () => {
    const tile = empty();
    tile.landcover.push(land('residential', [0, 0, 0.5, 1]), land('forest', [0.75, 0, 1, 1]));
    const desert = ground(tile, {
      grassAt: (x, _z, appearance) => (x < 60 ? appearance !== 'residential' : false),
    });
    expect(desert.at(30, 50)).toBe('dirt');
    expect(desert.at(130, 50)).toBe('dirt');
    // A class the palette leaves alone keeps its own ground, whatever its color.
    expect(desert.at(190, 50)).toBe('leaves');
    // No palette there: grass.
    const unknown = ground(tile, { grassAt: () => undefined });
    expect(unknown.at(30, 50)).toBe('lawn');
    expect(unknown.at(130, 50)).toBe('grass');
  });

  it('paves built-up ground as the painter does, but not mapped cover', () => {
    const tile = empty();
    tile.landcover.push(
      land('forest', [0, 0, 1, 1], { evidence: 'classified' }),
      land('residential', [0, 0, 0.5, 0.5]),
      land('forest', [0.5, 0.5, 1, 1]),
      land('farmland', [0, 0.5, 0.5, 1]),
    );
    const cells = new Array<number>(16 * 16).fill(0.6);
    tile.buildingCoverage = { size: 16, cells };
    const city = ground(tile);
    expect(city.at(50, 50)).toBe('paved');
    // Classified woodland downtown is paving between the buildings (all of Seattle is forest at
    // zoom 7); a mapped wood or a cultivated field stays what it is.
    expect(city.at(150, 50)).toBe('paved');
    expect(city.at(150, 150)).toBe('leaves');
    expect(city.at(50, 150)).toBe('field');
    // A host whose painter does not pave built-up ground keeps the region's.
    expect(ground(tile, { paveBuiltUp: false }).at(50, 50)).toBe('lawn');
    // A suburb's coverage leaves its yards green.
    tile.buildingCoverage = { size: 16, cells: new Array<number>(16 * 16).fill(0.2) };
    expect(ground(tile).at(50, 50)).toBe('lawn');
    // Residential land paves on its own, later ramp (`terrainUrbanGroundRamp`), as it is
    // painted: at a third built its yards are still lawns where unmapped ground is paving.
    tile.buildingCoverage = { size: 16, cells: new Array<number>(16 * 16).fill(0.33) };
    expect(ground(tile).at(50, 50)).toBe('lawn');
    expect(ground(tile).at(150, 50)).toBe('paved');
  });

  it('reads the finest tile shown at the point', () => {
    const surface = new EarthGroundSurface();
    const coarse = empty();
    coarse.landcover.push(land('forest'));
    surface.observer.added(shown(), coarse, context(400));
    expect(surface.at(50, 50)).toBe('leaves');
    const fine = empty();
    fine.landcover.push(land('meadow'));
    const object = shown();
    surface.observer.added(object, fine, context(SIZE));
    expect(surface.at(50, 50)).toBe('grass');
    expect(surface.at(300, 300)).toBe('leaves');
    // Hidden (a level not drawn), it gives way to the one that is.
    object.visible = false;
    expect(surface.at(50, 50)).toBe('leaves');
  });
});
