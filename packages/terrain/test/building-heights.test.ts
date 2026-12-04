import { describe, expect, it } from 'vitest';
import {
  implausibleTerrainBuildingMeasures,
  withPlausibleTerrainBuildingHeights,
} from '../src/building-heights';
import {
  packTerrainSemanticTile,
  rememberTerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from '../src/semantic-packet';
import {
  createEmptyTerrainSemanticTile,
  setTerrainSemanticTileContentHash,
  type TerrainBuildingFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';

/** Tile edge in world units: a zoom-15 tile of a Web Mercator package. */
const SIZE = 1223;
/** World units to a meter at Pecatu, Bali (1 / cos 8.8°). */
const SCALE = 1.012;

/** A square `side` meters across with its south-west corner `east, north` meters off the middle. */
function square(east: number, north: number, side: number): TerrainSemanticPolygon {
  const at = (e: number, n: number): [number, number] => [
    (SIZE / 2 + e * SCALE) / SIZE,
    (SIZE / 2 - n * SCALE) / SIZE,
  ];
  return {
    outer: [
      at(east, north),
      at(east + side, north),
      at(east + side, north + side),
      at(east, north + side),
    ],
  };
}

function building(side: number, props: Partial<TerrainBuildingFeature>): TerrainBuildingFeature {
  return { class: 'building', polygons: [square(0, 0, side)], ...props };
}

const aside = (feature: TerrainBuildingFeature) =>
  implausibleTerrainBuildingMeasures(feature, SIZE);

/**
 * The house near Pecatu, Bali (OSM way 1268101274), as the hd tier's zoom-15 tile 15/26861/17189
 * had it: about 10 m across, mapped with 211 storeys, which Protomaps reads as 635 m. A
 * neighbour mapped at an ordinary height.
 */
function pecatu(): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.buildings = [
    { id: 35185640190106, class: 'building', polygons: [square(0, 0, 10)], height: 635 },
    { class: 'building', polygons: [square(40, 0, 12)], height: 7 },
  ];
  return tile;
}

describe('implausibleTerrainBuildingMeasures', () => {
  it('sets aside a height a footprint could not stand', () => {
    expect(aside(building(10, { height: 635 }))).toEqual(['height']);
    // A storey count off by a hundred, read as storeys rather than as a height.
    expect(aside(building(10, { levels: 211 }))).toEqual(['levels']);
    // A right level count stays when the height beside it is the slip.
    expect(aside(building(10, { height: 635, levels: 2 }))).toEqual(['height']);
  });

  it('keeps the slenderest towers that stand', () => {
    // The slenderest whole building round Chicago's Loop: 153 m, 15.5 times its extent.
    expect(aside(building(9.8, { height: 153 }))).toEqual([]);
    // Twice as slender still passes.
    expect(aside(building(5, { height: 140 }))).toEqual([]);
    // 432 Park Avenue: 426 m on a 28.5 m square.
    expect(aside(building(28.5, { height: 426 }))).toEqual([]);
    // Lower than 50 m, a thin steel stack mapped on a meter and a half.
    expect(aside(building(1.5, { height: 45 }))).toEqual([]);
    // Ordinary buildings.
    expect(aside(building(12, { height: 7, levels: 2 }))).toEqual([]);
    expect(aside(building(30, { levels: 40 }))).toEqual([]);
  });

  it('never measures a building part or a raised piece against its footprint', () => {
    // An antenna on a tower's roof: 62 m on a 3 m plan, from 381 m up.
    expect(aside(building(3, { class: 'building_part', minHeight: 381, height: 443 }))).toEqual([]);
    // Parts mapped from the ground: the John Hancock Center's antennas (457 m on 4.5 m, OSM way
    // 279951771), the Trump tower's spire (423 m on 1.8 m), Singapore's facade fins (65 m on 2 m).
    expect(aside(building(4.5, { class: 'building_part', height: 457 }))).toEqual([]);
    expect(aside(building(1.8, { class: 'building_part', height: 423 }))).toEqual([]);
    expect(aside(building(2, { class: 'building_part', height: 65 }))).toEqual([]);
    // A raised building that is not filed as a part.
    expect(aside(building(3, { minHeight: 381, height: 443 }))).toEqual([]);
    // The absolute limits still hold for parts.
    expect(aside(building(4.5, { class: 'building_part', height: 4570 }))).toEqual(['height']);
  });

  it('never measures a building standing within another building outline', () => {
    // The Milad Tower's mast (OSM way 531217153, 355 to 395 m), which arrives without its
    // `min_height`: 395 m on 3.6 m, in the middle of a 23.7 m shaft (way 531217177).
    const shaft: TerrainBuildingFeature = {
      class: 'building',
      polygons: [square(0, 0, 23.7)],
      height: 252,
    };
    const mast: TerrainBuildingFeature = {
      class: 'building',
      polygons: [square(10, 10, 3.6)],
      height: 395,
    };
    expect(implausibleTerrainBuildingMeasures(mast, SIZE, [shaft, mast])).toEqual([]);
    // Shaft mapped as a ring round the mast: within its outline still.
    const ring: TerrainBuildingFeature = {
      ...shaft,
      polygons: [{ ...square(0, 0, 23.7), holes: [square(9, 9, 5.6).outer] }],
    };
    expect(implausibleTerrainBuildingMeasures(mast, SIZE, [ring, mast])).toEqual([]);
    // Alone, or beside the shaft rather than in it, the mast is a slip.
    expect(implausibleTerrainBuildingMeasures(mast, SIZE, [mast])).toEqual(['height']);
    const beside = { ...mast, polygons: [square(40, 0, 3.6)] };
    expect(implausibleTerrainBuildingMeasures(beside, SIZE, [shaft, beside])).toEqual(['height']);
    // A height past any building goes, within another outline or not.
    expect(implausibleTerrainBuildingMeasures({ ...mast, height: 1200 }, SIZE, [shaft])).toEqual([
      'height',
    ]);
  });

  it('sets aside heights past any building and storey counts past any tower', () => {
    expect(aside(building(80, { height: 1200 }))).toEqual(['height']);
    expect(aside(building(100, { levels: 250 }))).toEqual(['levels']);
    // A base raised past any building: both readings are the same slip (centimeters).
    expect(aside(building(10, { minHeight: 1500, height: 1600 }))).toEqual(['minHeight', 'height']);
  });

  it('measures only a footprint wholly inside its tile', () => {
    // The Pecatu house, moved to straddle the tile's east edge: this tile has a piece of it.
    const edge = SIZE / 2 / SCALE - 5;
    const cut: TerrainBuildingFeature = {
      class: 'building',
      polygons: [square(edge, 0, 10)],
      height: 635,
    };
    expect(aside(cut)).toEqual([]);
    // A height past any building still goes, wherever the footprint lies.
    expect(aside({ ...cut, height: 1500 })).toEqual(['height']);
  });

  it('reads the extent in world units, so a footprint measures the same at every level', () => {
    // The same 10 m house in a zoom-14 tile, twice the size: half the tile fraction.
    const half: TerrainBuildingFeature = {
      class: 'building',
      polygons: [
        {
          outer: (square(0, 0, 10).outer as [number, number][]).map(([u, v]) => [
            0.25 + u / 2,
            0.25 + v / 2,
          ]),
        },
      ],
      height: 635,
    };
    expect(implausibleTerrainBuildingMeasures(half, SIZE * 2)).toEqual(['height']);
    expect(implausibleTerrainBuildingMeasures({ ...half, height: 250 }, SIZE * 2)).toEqual([]);
  });
});

describe('withPlausibleTerrainBuildingHeights', () => {
  it('draws the Pecatu house as an unmeasured building and keeps its footprint', () => {
    const tile = pecatu();
    const result = withPlausibleTerrainBuildingHeights(tile, SIZE);
    const [house, neighbour] = result.buildings;
    expect(house).toEqual({
      id: 35185640190106,
      class: 'building',
      polygons: tile.buildings[0]?.polygons,
    });
    expect(house?.polygons).toBe(tile.buildings[0]?.polygons);
    expect(neighbour).toBe(tile.buildings[1]);
    // The source tile is left as it was.
    expect(tile.buildings[0]?.height).toBe(635);
  });

  it('returns the tile itself when every height holds', () => {
    const tile = pecatu();
    tile.buildings = tile.buildings.slice(1);
    expect(withPlausibleTerrainBuildingHeights(tile, SIZE)).toBe(tile);
    const empty = createEmptyTerrainSemanticTile();
    expect(withPlausibleTerrainBuildingHeights(empty, SIZE)).toBe(empty);
  });

  it('carries the tile packet and content hash over with the edit', () => {
    const tile = pecatu();
    rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
    setTerrainSemanticTileContentHash(tile, 'pecatu');
    const result = withPlausibleTerrainBuildingHeights(tile, SIZE);
    const packet = terrainSemanticTilePacket(result);
    if (packet === undefined) throw new Error('the edited tile lost its packet');
    const received = terrainSemanticTileFromPacket(structuredClone(packet));
    expect(received.buildings).toEqual(result.buildings);
    expect(received.buildings[0]?.height).toBeUndefined();
    expect(terrainSemanticTileContentHash(result)).toBe(`pecatu|building-heights@1:${SIZE}`);
  });

  it('works the same out a second time from the same list', () => {
    const tile = pecatu();
    const first = withPlausibleTerrainBuildingHeights(tile, SIZE);
    const again = withPlausibleTerrainBuildingHeights({ ...tile }, SIZE);
    expect(again.buildings).toBe(first.buildings);
    // Another tile size is another question: the same fractions of a tile 64 times as wide are
    // a footprint 640 m across, which could stand 635 m.
    const coarse = withPlausibleTerrainBuildingHeights({ ...tile }, SIZE * 64);
    expect(coarse.buildings[0]?.height).toBe(635);
  });
});
