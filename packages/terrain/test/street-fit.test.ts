import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { polygonArea } from '../src/polygon';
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
  type TerrainBuiltUpCoverage,
  type TerrainSemanticLine,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  terrainSemanticTileContentHash,
} from '../src/semantic-types';
import {
  TERRAIN_STREET_WALL_CLEARANCE,
  terrainStreetWidthFloor,
  withTerrainRoadSettings,
  withTerrainStreetsFitted,
  withTerrainStreetsFittedSliced,
} from '../src/street-fit';
import {
  TERRAIN_STREET_WIDTHS,
  TERRAIN_STREET_WIDTHS_NORTH_AMERICA,
  type TerrainStreetWidths,
} from '../src/street-widths';
import { inferLaneCount, transportWidth } from '../src/transport-features';

/** Tile edge in world units: a zoom-15 tile of a Web Mercator package. */
const SIZE = 1223;
const MID = SIZE / 2;

/** A tile point `east` and `south` world units off the tile's middle. */
const at = (east: number, south: number): [number, number] => [
  (MID + east) / SIZE,
  (MID + south) / SIZE,
];

/** An east-west street through the middle, from `west` to `east` world units off it. */
function street(
  subclass: string,
  west = -400,
  east = 400,
  props: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature {
  return {
    class: subclass === 'trunk' ? 'major_road' : 'minor_road',
    subclass,
    name: 'Jalan Imam Bonjol',
    lines: [[at(west, 0), at(east, 0)]],
    ...props,
  };
}

/** A box `west..east` by `north..south` world units off the middle (south is +). */
function box(west: number, east: number, north: number, south: number): TerrainSemanticPolygon {
  return { outer: [at(west, north), at(east, north), at(east, south), at(west, south)] };
}

function house(polygon: TerrainSemanticPolygon, id?: number): TerrainBuildingFeature {
  return { class: 'building', polygons: [polygon], ...(id !== undefined ? { id } : {}) };
}

/**
 * Houses 8 wide and 10 deep with 1 unit between them, `from` to `to` east of the middle, their
 * fronts `setback` either side of the street's line.
 */
function row(from: number, to: number, setback: number): TerrainBuildingFeature[] {
  const out: TerrainBuildingFeature[] = [];
  for (let x = from; x + 8 <= to; x += 9) {
    out.push(house(box(x, x + 8, setback, setback + 10)));
    out.push(house(box(x, x + 8, -setback - 10, -setback)));
  }
  return out;
}

function tileOf(
  transportation: TerrainTransportationFeature[],
  buildings: TerrainBuildingFeature[],
): TerrainSemanticTile {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation = transportation;
  tile.buildings = buildings;
  return tile;
}

/** World-unit length of a line. */
function lengthOf(line: TerrainSemanticLine): number {
  let length = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1] as [number, number];
    const b = line[i] as [number, number];
    length += Math.hypot(b[0] - a[0], b[1] - a[1]) * SIZE;
  }
  return length;
}

/** Each piece of the fitted roads with its width (undefined: the class width) and span east. */
function pieces(tile: TerrainSemanticTile) {
  return tile.transportation
    .flatMap((feature) =>
      feature.lines.map((line) => ({
        width: feature.width,
        lanes: feature.lanes,
        west: Math.min(...line.map((p) => p[0] * SIZE - MID)),
        east: Math.max(...line.map((p) => p[0] * SIZE - MID)),
        length: lengthOf(line),
      })),
    )
    .sort((a, b) => a.west - b.west);
}

describe('streets fitted between their walls', () => {
  it('draws a trunk road between house fronts 4.5 units off its line 7 wide', () => {
    const tile = tileOf([street('trunk')], row(-450, 450, 4.5));
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    expect(fitted).not.toBe(tile);
    const all = pieces(fitted);
    // Room for 2 x (4.5 - clearance), in whole units.
    const width = Math.floor(2 * (4.5 - TERRAIN_STREET_WALL_CLEARANCE));
    expect(width).toBe(7);
    expect(all.map((p) => p.width)).toEqual([width]);
    // Read as two lanes anyway: no lane count is set.
    expect(all[0]?.lanes).toBeUndefined();
    expect(all[0]?.length).toBeCloseTo(800, 6);
    // Nothing stood inside the fitted street: the houses are as mapped.
    expect(fitted.buildings).toBe(tile.buildings);
  });

  it('draws two lanes, not three round a turning lane, where the width would read as three', () => {
    // Room for 2 x (5.5 - 0.6) = 9.8: 9 wide, which the painter would read as three lanes.
    const two = pieces(
      withTerrainStreetsFitted(tileOf([street('trunk')], row(-450, 450, 5.5)), SIZE),
    );
    expect(two.map((p) => [p.width, p.lanes])).toEqual([[9, 2]]);
    // One way, or a residential street (whose lane count would give it a center line): none.
    const oneway = withTerrainStreetsFitted(
      tileOf([street('trunk', -400, 400, { oneway: true })], row(-450, 450, 5.5)),
      SIZE,
    );
    expect(pieces(oneway).map((p) => [p.width, p.lanes])).toEqual([[9, undefined]]);
    const lane = withTerrainStreetsFitted(
      tileOf([street('residential')], row(-450, 450, 2.6)),
      SIZE,
    );
    expect(pieces(lane).map((p) => [p.width, p.lanes])).toEqual([[4, undefined]]);
  });

  it('leaves a street whose walls clear its class width as it is', () => {
    const tile = tileOf([street('trunk')], row(-450, 450, 6.7));
    expect(withTerrainStreetsFitted(tile, SIZE)).toBe(tile);
  });

  it('narrows only the built stretch, past it by the narrowing reach, in pieces that meet', () => {
    const tile = tileOf([street('trunk')], row(-30, 33, 4.5));
    const all = pieces(withTerrainStreetsFitted(tile, SIZE));
    expect(all.map((p) => p.width)).toEqual([undefined, 7, undefined]);
    const [west, narrow, east] = all as [
      ReturnType<typeof pieces>[number],
      ReturnType<typeof pieces>[number],
      ReturnType<typeof pieces>[number],
    ];
    // The houses run -30..33; the narrowing is held about 12 beyond them.
    expect(narrow.west).toBeLessThan(-30 - 10);
    expect(narrow.west).toBeGreaterThan(-30 - 16);
    expect(narrow.east).toBeGreaterThan(33 + 10);
    expect(narrow.east).toBeLessThan(33 + 16);
    // End to end, nothing lost or doubled.
    expect(west.east).toBeCloseTo(narrow.west, 9);
    expect(narrow.east).toBeCloseTo(east.west, 9);
    expect(west.length + narrow.length + east.length).toBeCloseTo(800, 6);
  });

  it('holds a lone house narrowing for a stretch, not the house front alone', () => {
    const tile = tileOf([street('trunk')], [house(box(0, 8, 4.5, 14.5))]);
    const all = pieces(withTerrainStreetsFitted(tile, SIZE));
    const narrow = all.filter((p) => p.width !== undefined);
    expect(narrow).toHaveLength(1);
    expect(narrow[0]?.length).toBeGreaterThanOrEqual(30);
  });

  it('keeps a stretch between two pinches narrow when it is too short to widen', () => {
    // Two houses 20 apart: the gap between their narrowings is shorter than a stretch.
    const tile = tileOf(
      [street('trunk')],
      [house(box(-30, -22, 4.5, 14.5)), house(box(22, 30, -14.5, -4.5))],
    );
    const all = pieces(withTerrainStreetsFitted(tile, SIZE));
    expect(all.filter((p) => p.width !== undefined).map((p) => p.width)).toEqual([7]);
  });

  it('never draws a street under its floor, and cuts back a house the floor runs into', () => {
    // Fronts 2 off the line: room for 2.8 at most, but a trunk road keeps two narrow lanes.
    const floor = terrainStreetWidthFloor('trunk', 12);
    const tile = tileOf([street('trunk')], row(-60, 60, 2));
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    expect(
      pieces(fitted)
        .filter((p) => p.width !== undefined)
        .map((p) => p.width),
    ).toEqual([floor]);
    expect(fitted.buildings).toHaveLength(tile.buildings.length);
    // Every house now stops short of the street's edge, and kept most of itself.
    for (const [index, building] of fitted.buildings.entries()) {
      const before = polygonArea(tile.buildings[index]?.polygons[0] as TerrainSemanticPolygon);
      const polygon = building.polygons[0] as TerrainSemanticPolygon;
      const nearest = Math.min(...polygon.outer.map((p) => Math.abs(p[1] * SIZE - MID)));
      expect(nearest).toBeGreaterThanOrEqual(floor / 2 - 1e-6);
      expect(polygonArea(polygon)).toBeGreaterThan(before * 0.5);
      expect(polygonArea(polygon)).toBeLessThan(before);
    }
  });

  it('drops a house mapped across the street, and cuts one the line clips', () => {
    const across = house(box(-5, 5, -5, 5), 1);
    const clipped = house(box(40, 50, -1, 9), 2);
    const tile = tileOf([street('trunk')], [across, clipped]);
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    expect(fitted.buildings.map((b) => b.id)).toEqual([2]);
    const polygon = fitted.buildings[0]?.polygons[0] as TerrainSemanticPolygon;
    const south = polygon.outer.map((p) => p[1] * SIZE - MID);
    expect(Math.min(...south)).toBeGreaterThanOrEqual(3 - 1e-6);
    expect(Math.max(...south)).toBeCloseTo(9, 6);
  });

  it('fits a residential lane down to a car and a little, and no further', () => {
    const tile = tileOf([street('residential')], row(-450, 450, 2));
    const all = pieces(withTerrainStreetsFitted(tile, SIZE));
    expect(all.map((p) => p.width)).toEqual([3]);
    expect(terrainStreetWidthFloor('residential', 6)).toBe(3);
  });

  /** The width and lanes each piece of a fitted street is drawn at. */
  const drawn = (
    road: TerrainTransportationFeature,
    buildings: TerrainBuildingFeature[],
    others: TerrainTransportationFeature[] = [],
    widths?: TerrainStreetWidths,
  ) => {
    const fitted = withTerrainStreetsFitted(tileOf([road, ...others], buildings), SIZE, widths);
    return fitted.transportation
      .filter((feature) => feature.name === road.name)
      .map((feature) => [feature.width, feature.lanes]);
  };

  it('widens a street to what surveyed streets with its room measure', () => {
    const north = TERRAIN_STREET_WIDTHS_NORTH_AMERICA;
    // Walls 24 units apart: a residential street with cars along its curbs.
    expect(drawn(street('residential'), row(-450, 450, 12))).toEqual([[8, undefined]]);
    expect(drawn(street('residential'), row(-450, 450, 12), [], north)).toEqual([[10, undefined]]);
    // Walls 15 apart, less; 12 apart, its class width.
    expect(drawn(street('residential'), row(-450, 450, 7.5))).toEqual([[7, undefined]]);
    expect(drawn(street('residential'), row(-450, 450, 6))).toEqual([[undefined, undefined]]);
    // A shopping street keeps two lanes between its parked cars; an avenue gets more of them.
    expect(drawn(street('tertiary'), row(-450, 450, 12))).toEqual([[10, 2]]);
    expect(drawn(street('tertiary', -400, 400, { oneway: true }), row(-450, 450, 12))).toEqual([
      [7, 1],
    ]);
    const avenue = withTerrainStreetsFitted(
      tileOf([street('primary')], row(-450, 450, 15)),
      SIZE,
      north,
    ).transportation[0] as TerrainTransportationFeature;
    expect(avenue.width).toBe(17);
    expect(inferLaneCount(avenue, 17)).toBe(5);
    // One wall is enough: a street along a park.
    const oneSided = row(-450, 450, 12).filter((_, index) => index % 2 === 0);
    expect(drawn(street('residential'), oneSided)).toEqual([[8, undefined]]);
    // The line is drawn as mapped where one width holds all along it, and no house is touched.
    const tile = tileOf([street('residential')], row(-450, 450, 12));
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    expect(fitted.transportation[0]?.lines[0]).toBe(tile.transportation[0]?.lines[0]);
    expect(fitted.buildings).toBe(tile.buildings);
  });

  it('widens a street by all of it, and only where most of it is built up', () => {
    // Houses along a fifth of a country lane, and along half of a street.
    expect(drawn(street('residential'), row(-400, -240, 12))).toEqual([[undefined, undefined]]);
    expect(drawn(street('residential'), row(-400, 0, 12))).toEqual([[8, undefined]]);
    // The street is its name: a block with no house on it is as wide as the next one.
    const block = (west: number, east: number) => street('residential', west, east);
    const pieces = withTerrainStreetsFitted(
      tileOf([block(-400, 0), block(0, 200)], row(-400, 0, 12)),
      SIZE,
    ).transportation;
    expect(pieces.map((feature) => feature.width)).toEqual([8, 8]);
  });

  it('steps down where a wall or a way beside it leaves less room', () => {
    // One house 5 units off the line, among others 12 off: room for 6 there and a sidewalk.
    const pinched = [...row(-450, -20, 12), ...row(20, 450, 12), house(box(-8, 8, 5, 12))];
    const widths = drawn(street('residential'), pinched).map(([width]) => width);
    expect(new Set(widths)).toEqual(new Set([8, undefined]));
    // A sidewalk mapped 6 units off the line: 4.4 of them are the street's, so 8 wide, not 10.
    const north = TERRAIN_STREET_WIDTHS_NORTH_AMERICA;
    const walk = (south: number): TerrainTransportationFeature => ({
      class: 'path',
      subclass: 'sidewalk',
      lines: [[at(-400, south), at(400, south)]],
    });
    const houses = row(-450, 450, 12);
    expect(drawn(street('residential'), houses, [walk(6)], north)).toEqual([[8, undefined]]);
    expect(drawn(street('residential'), houses, [walk(8)], north)).toEqual([[10, undefined]]);
    // The other carriageway of a divided avenue, 11 off: each stays clear of the other.
    const twin = street('secondary', -400, 400, { oneway: true });
    const other: TerrainTransportationFeature = {
      ...twin,
      name: 'the other way',
      lines: [[at(400, 9), at(-400, 9)]],
    };
    expect(drawn(twin, row(-450, 450, 22), [other], north)).toEqual([[undefined, undefined]]);
    // Further off, both would widen to 11: they share what lies between, and keep a median.
    const both = (apart: number): (number | undefined)[] =>
      withTerrainStreetsFitted(
        tileOf([twin, { ...twin, lines: [[at(400, apart), at(-400, apart)]] }], row(-450, 450, 30)),
        SIZE,
        north,
      ).transportation.map((road) => road.width);
    expect(both(11.5)).toEqual([undefined, undefined]);
    expect(both(13)).toEqual([11, 11]);
    // A path that crosses the street leaves it as wide as it was.
    const crossing: TerrainTransportationFeature = {
      class: 'path',
      lines: [[at(0, -30), at(0.5, 30)]],
    };
    expect(drawn(street('residential'), houses, [crossing])).toEqual([[8, undefined]]);
  });

  it('leaves roads the map measures or that are not streets, and raised or underground buildings', () => {
    const houses = row(-450, 450, 3);
    const roads = [
      street('trunk', -400, 400, { width: 12 }),
      street('primary', -400, 400, { lanes: 4 }),
      street('primary', -400, 400, { bridge: true }),
      street('primary', -400, 400, { tunnel: true }),
      street('primary', -400, 400, { layer: 1 }),
      street('primary_link', -400, 400, { link: true }),
      { ...street('motorway'), class: 'highway' },
      street('service', -400, 400, { class: 'minor_road', service: 'driveway' }),
      street('footway', -400, 400, { class: 'path' }),
    ];
    const tile = tileOf(roads, houses);
    expect(withTerrainStreetsFitted(tile, SIZE)).toBe(tile);
    const skybridge = { ...house(box(-20, 20, -10, 10)), minHeight: 6 };
    const raised = tileOf([street('trunk')], [skybridge]);
    expect(withTerrainStreetsFitted(raised, SIZE)).toBe(raised);
    // A concourse or garage the street runs over: mapped across the line, but no wall.
    const concourse = { ...house(box(-20, 20, -10, 10)), layer: -1 };
    const below = tileOf([street('trunk')], [concourse]);
    expect(withTerrainStreetsFitted(below, SIZE)).toBe(below);
  });

  it('leaves a Brooklyn station concourse under its streets, and cuts it promptly above ground', () => {
    // Real data (fixtures/README.md): a `layer` -2 footprint under 2 km of streets. Fitted as a
    // wall, its cut never returned (polygon-clipping looping on near-coincident strips) and froze
    // the page. A regression here hangs the run rather than failing it.
    const fixture = JSON.parse(
      readFileSync(new URL('./fixtures/brooklyn-street-fit-clip.json', import.meta.url), 'utf8'),
    ) as {
      tileSize: number;
      footprint: TerrainBuildingFeature;
      roads: TerrainTransportationFeature[];
    };
    const underground = tileOf(fixture.roads, [fixture.footprint]);
    expect(withTerrainStreetsFitted(underground, fixture.tileSize)).toBe(underground);
    // The same footprint at street level takes the clipping path, and comes through it cut.
    const surface: TerrainBuildingFeature = { ...fixture.footprint, layer: 0 };
    const fitted = withTerrainStreetsFitted(tileOf(fixture.roads, [surface]), fixture.tileSize);
    const area = (feature: TerrainBuildingFeature) =>
      feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
    const cut = fitted.buildings[0] as TerrainBuildingFeature;
    expect(cut).not.toBe(surface);
    expect(cut.id).toBe(fixture.footprint.id);
    expect(area(cut)).toBeLessThan(area(surface));
    expect(area(cut)).toBeGreaterThanOrEqual(area(surface) * 0.5);
  });

  it('leaves tiles without footprints, or with generalized ones', () => {
    const bare = tileOf([street('trunk')], []);
    expect(withTerrainStreetsFitted(bare, SIZE)).toBe(bare);
    const merged = tileOf([street('trunk')], row(-450, 450, 3));
    merged.buildingsGeneralized = true;
    expect(withTerrainStreetsFitted(merged, SIZE)).toBe(merged);
  });

  it('keeps the class width of a street as the painter infers it', () => {
    // The fitted width is measured against what the street would otherwise be drawn.
    expect(transportWidth(street('trunk'))).toBe(12);
    expect(transportWidth(street('residential'))).toBe(6);
  });

  it('works once per pair of lists, and keeps the packet and the content hash', () => {
    const tile = tileOf(
      [street('trunk'), street('residential', -400, 400, { lines: [[at(-400, 80), at(400, 80)]] })],
      [...row(-450, 450, 4.5), house(box(-5, 5, 75, 85))],
    );
    setTerrainSemanticTileContentHash(tile, 'base');
    rememberTerrainSemanticTilePacket(tile, packTerrainSemanticTile(tile));
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    const again = withTerrainStreetsFitted({ ...tile }, SIZE);
    expect(again.transportation).toBe(fitted.transportation);
    expect(again.buildings).toBe(fitted.buildings);
    expect(terrainSemanticTileContentHash(fitted)).toBe(
      `base|street-fit@3:${TERRAIN_STREET_WIDTHS.id}:${SIZE}`,
    );
    const packet = terrainSemanticTilePacket(fitted);
    expect(packet).toBeDefined();
    const unpacked = terrainSemanticTileFromPacket(packet as NonNullable<typeof packet>);
    expect(unpacked.transportation.map((f) => f.width)).toEqual(
      fitted.transportation.map((f) => f.width),
    );
    expect(unpacked.buildings).toHaveLength(fitted.buildings.length);
  });

  it('fits a house cornered into the street by moving the corner, not the rest', () => {
    // A house turned 30 degrees: one corner reaches 1 unit into a 6-unit trunk road.
    const c = Math.cos(Math.PI / 6);
    const n = Math.sin(Math.PI / 6);
    const corner = (e: number, s: number): [number, number] => at(e * c - s * n, 2 + e * n + s * c);
    const turned = house(
      { outer: [corner(0, 0), corner(10, 0), corner(10, 10), corner(0, 10)] },
      99,
    );
    const tile = tileOf([street('trunk')], [...row(-450, -40, 2), turned, ...row(40, 450, 2)]);
    const fitted = withTerrainStreetsFitted(tile, SIZE);
    const moved = fitted.buildings.find((b) => b.id === 99);
    expect(moved).toBeDefined();
    const ring = (moved?.polygons[0] as TerrainSemanticPolygon).outer;
    expect(ring).toHaveLength(4);
    expect(Math.min(...ring.map((p) => p[1] * SIZE - MID))).toBeGreaterThanOrEqual(3);
  });
});

describe('streets fitted in slices', () => {
  const town = () =>
    tileOf(
      [street('trunk'), street('residential', -400, 400, { lines: [[at(-400, 40), at(400, 40)]] })],
      [
        ...row(-450, 450, 4.5),
        ...row(-450, 450, 2).map((h) => ({
          ...h,
          polygons: h.polygons.map((p) => ({
            outer: p.outer.map(([u, v]) => [u, v + 40 / SIZE] as [number, number]),
          })),
        })),
      ],
    );

  it('comes to the same fit as one go, over several slices', async () => {
    const whole = withTerrainStreetsFitted(town(), SIZE);
    let slices = 0;
    const sliced = await withTerrainStreetsFittedSliced(town(), SIZE, {
      sliceMs: 0,
      run: async (task) => {
        slices++;
        return task();
      },
    });
    expect(slices).toBeGreaterThan(2);
    expect(pieces(sliced)).toEqual(pieces(whole));
    expect(
      sliced.buildings.map((b) => polygonArea(b.polygons[0] as TerrainSemanticPolygon)),
    ).toEqual(whole.buildings.map((b) => polygonArea(b.polygons[0] as TerrainSemanticPolygon)));
  });

  it('shares one fit between calls for the same tile', async () => {
    const tile = town();
    let slices = 0;
    const run = async <T>(task: () => T): Promise<T> => {
      slices++;
      return task();
    };
    const [a, b] = await Promise.all([
      withTerrainStreetsFittedSliced(tile, SIZE, { run, sliceMs: 0 }),
      withTerrainStreetsFittedSliced(tile, SIZE, { run, sliceMs: 0 }),
    ]);
    const once = slices;
    expect(a.transportation).toBe(b.transportation);
    await withTerrainStreetsFittedSliced(tile, SIZE, { run, sliceMs: 0 });
    expect(slices).toBe(once);
    // The one-go fit takes what the sliced fit kept.
    expect(withTerrainStreetsFitted(tile, SIZE).transportation).toBe(a.transportation);
  });

  it('comes back unfitted when aborted, and fits again on the next call', async () => {
    const tile = town();
    const controller = new AbortController();
    let slices = 0;
    const aborted = await withTerrainStreetsFittedSliced(tile, SIZE, {
      sliceMs: 0,
      signal: controller.signal,
      run: async (task) => {
        if (++slices === 2) controller.abort();
        return task();
      },
    });
    expect(aborted).toBe(tile);
    const fitted = await withTerrainStreetsFittedSliced(tile, SIZE);
    expect(fitted).not.toBe(tile);
    expect(pieces(fitted)).toEqual(pieces(withTerrainStreetsFitted(town(), SIZE)));
  });
  it('goes on for a caller still waiting when another gives up', async () => {
    const tile = town();
    const controller = new AbortController();
    let open: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      open = resolve;
    });
    const run = async <T>(task: () => T): Promise<T> => {
      await gate;
      return task();
    };
    const gaveUp = withTerrainStreetsFittedSliced(tile, SIZE, {
      run,
      sliceMs: 0,
      signal: controller.signal,
    });
    const stayed = withTerrainStreetsFittedSliced(tile, SIZE);
    controller.abort();
    open();
    expect(await gaveUp).toBe(tile);
    const fitted = await stayed;
    expect(fitted).not.toBe(tile);
    expect(pieces(fitted)).toEqual(pieces(withTerrainStreetsFitted(town(), SIZE)));
  });
});

describe('roads narrowed by the country round them', () => {
  /** Evidence whose surroundings go from `west` built at the tile's west edge to `east`. */
  const evidence = (west: number, east = west): TerrainBuiltUpCoverage => ({
    source: 'fixture',
    year: 2020,
    columns: 1,
    rows: 1,
    box: [0, 0, 1, 1],
    values: [west],
    surroundings: { size: 1, values: [west, east, west, east] },
  });
  const inCountry = (
    transportation: TerrainTransportationFeature[],
    share: TerrainBuiltUpCoverage = evidence(0.01),
    buildings: TerrainBuildingFeature[] = [],
  ): TerrainSemanticTile => ({ ...tileOf(transportation, buildings), builtUp: share });
  const widthsOf = (tile: TerrainSemanticTile, widths?: TerrainStreetWidths) =>
    pieces(withTerrainStreetsFitted(tile, SIZE, widths)).map((p) => p.width);

  it('draws a main road between fields two lanes wide, with or without footprints', () => {
    const drawn = (subclass: string, props = {}): (number | undefined)[] =>
      widthsOf(inCountry([street(subclass, -400, 400, props)]));
    expect(drawn('trunk')).toEqual([8]);
    expect(drawn('primary')).toEqual([7]);
    expect(drawn('secondary')).toEqual([6]);
    expect(drawn('tertiary')).toEqual([5]);
    // One carriageway of a divided road: two lanes as well.
    expect(drawn('trunk', { oneway: true })).toEqual([7]);
    const [road] = pieces(withTerrainStreetsFitted(inCountry([street('primary')]), SIZE));
    expect(road?.length).toBeCloseTo(800, 6);
    expect(inferLaneCount(street('primary', -400, 400, { width: 7 }), 7)).toBe(2);
    // A farm a long way off is no wall, and merged blocks are none either.
    const farm = [house(box(0, 20, 60, 80))];
    expect(widthsOf(inCountry([street('primary')], evidence(0.01), farm))).toEqual([7]);
    const merged = inCountry([street('primary')], evidence(0.01), row(-450, 450, 3));
    merged.buildingsGeneralized = true;
    expect(widthsOf(merged)).toEqual([7]);
  });

  it('keeps a main road its width through a village, and narrower where its walls are nearer', () => {
    // Room for 2 x (9 - 0.6) between the fronts, which a city street would fill.
    const wide = inCountry([street('primary')], evidence(0.04), row(-450, 450, 9));
    expect(widthsOf(wide)).toEqual([7]);
    const tight = inCountry([street('primary')], evidence(0.04), row(-450, 450, 3.8));
    expect(widthsOf(tight)).toEqual([6]);
  });

  it('answers the same for a layer that draws the land beside the road, walls or none', () => {
    // Houses a fitted road is narrowed between: the land is told the country road's own width.
    const tile = inCountry([street('primary')], evidence(0.04), row(-450, 450, 3.8));
    setTerrainSemanticTileContentHash(tile, 'village');
    const set = withTerrainRoadSettings(tile, SIZE);
    expect(pieces(set).map((piece) => piece.width)).toEqual([7]);
    expect(set.buildings).toBe(tile.buildings);
    expect(terrainSemanticTileContentHash(set)).not.toBe(terrainSemanticTileContentHash(tile));
    const city = inCountry([street('primary')], evidence(0.4));
    expect(withTerrainRoadSettings(city, SIZE)).toBe(city);
  });

  it('leaves a city road, a measured road, a ramp, a motorway and a tunnel as they are', () => {
    const city = inCountry([street('primary')], evidence(0.4));
    expect(withTerrainStreetsFitted(city, SIZE)).toBe(city);
    for (const road of [
      street('primary', -400, 400, { width: 10 }),
      street('primary', -400, 400, { lanes: 4 }),
      street('primary', -400, 400, { tunnel: true }),
      street('primary_link'),
      street('motorway'),
    ]) {
      const tile = inCountry([road]);
      expect(withTerrainStreetsFitted(tile, SIZE).transportation).toEqual([road]);
    }
    // Evidence that does not say how the country round the tile is built.
    const { surroundings: _, ...bare } = evidence(0.01);
    const unsaid = inCountry([street('primary')], bare);
    expect(withTerrainStreetsFitted(unsaid, SIZE)).toBe(unsaid);
  });

  it('opens a road out a meter at a time where it comes into a city', () => {
    // From open country in the west to a city in the east: 15% built a third of the way.
    const tile = inCountry([street('primary')], evidence(0, 0.45));
    const all = pieces(withTerrainStreetsFitted(tile, SIZE));
    expect(all.map((p) => p.width)).toEqual([7, 8, 9, 10, 11, undefined]);
    for (const [i, piece] of all.entries())
      if (i > 0) expect(piece.west).toBeCloseTo(all[i - 1]?.east as number, 6);
    expect(all.reduce((sum, p) => sum + p.length, 0)).toBeCloseTo(800, 6);
    expect(all[1]?.length).toBeCloseTo(9, 6);
    // 9 m would be painted three lanes: a country road has two.
    expect(all[2]?.lanes).toBe(2);
  });

  it('carries a road over a bridge, and up to it, at one width', () => {
    const roads = [
      street('primary', -400, -60),
      street('primary', -60, -20, {
        bridgeApproachProfile: { startOffset: 0, endOffset: 4 },
      } as unknown as Partial<TerrainTransportationFeature>),
      street('primary', -20, 20, { bridge: true, layer: 1 }),
      street('primary', 20, 400),
    ];
    expect(widthsOf(inCountry(roads))).toEqual([7, 7, 7, 7]);
    // Where the city begins under it, the deck is as wide as the wider road, all along.
    const long = inCountry([street('primary', -400, 400, { bridge: true })], evidence(0, 0.45));
    expect(withTerrainStreetsFitted(long, SIZE)).toBe(long);
    const edge = inCountry([street('primary', -400, 400, { bridge: true })], evidence(0, 0.28));
    expect(widthsOf(edge)).toEqual([9]);
  });

  it('draws a stub between two pieces of a road as they are', () => {
    const roads = [
      street('primary', -400, -3),
      street('primary', -3, -1),
      street('primary', -1, 400),
    ];
    expect(widthsOf(inCountry(roads))).toEqual([7, 7, 7]);
  });

  it('reads the table of the region', () => {
    const at = (subclass: string, share: number) =>
      widthsOf(inCountry([street(subclass)], evidence(share)), TERRAIN_STREET_WIDTHS_NORTH_AMERICA);
    expect(at('primary', 0.01)).toEqual([7]);
    expect(at('primary', 0.06)).toEqual([10]);
    expect(at('primary', 0.12)).toEqual([undefined]);
    const { surroundings: _, ...plain } = TERRAIN_STREET_WIDTHS;
    const same = inCountry([street('primary')]);
    expect(withTerrainStreetsFitted(same, SIZE, plain)).toBe(same);
  });

  it('fits again when the same roads come with other evidence', () => {
    const bare = tileOf([street('primary')], [house(box(0, 20, 60, 80))]);
    expect(withTerrainStreetsFitted(bare, SIZE)).toBe(bare);
    expect(widthsOf({ ...bare, builtUp: evidence(0.01) })).toEqual([7]);
    expect(widthsOf({ ...bare, builtUp: evidence(0.2) })).toEqual([9]);
  });
});
