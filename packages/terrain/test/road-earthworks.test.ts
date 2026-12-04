import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import { renderedGroundSampler } from '../src/rendered-ground';
import {
  clipRoadLine,
  gradeRoadEarthworks,
  roadCarriagewayKey,
  roadEarthworkLines,
  roadOpenEnds,
  roadProfileHeight,
  roadProfiles,
} from '../src/road-earthworks';
import type { TerrainSemanticPoint, TerrainTransportationFeature } from '../src/semantic-types';

const SIZE = 400;
const RANGE = { min: -50, max: 250 };

/** A tile whose samples follow `ground` exactly, as elevation tiles sharing an edge do. */
function field(
  ground: (x: number, z: number) => number,
  origin: [number, number] = [0, 0],
  side = 65,
): Heightfield {
  const grid = new Float32Array(side * side);
  for (let row = 0; row < side; row++)
    for (let column = 0; column < side; column++)
      grid[row * side + column] =
        (ground(origin[0] + (column / (side - 1)) * SIZE, origin[1] + (row / (side - 1)) * SIZE) -
          RANGE.min) /
        (RANGE.max - RANGE.min);
  return new Heightfield(grid, side, side, { origin, worldSize: [SIZE, SIZE], height: RANGE });
}
const road = (
  line: TerrainSemanticPoint[],
  extra: Partial<TerrainTransportationFeature> = {},
): TerrainTransportationFeature => ({
  class: 'minor_road',
  subclass: 'residential',
  width: 10,
  lines: [line],
  ...extra,
});
/** Rendered ground of a field, on the grid roads are draped on. */
const surface = (graded: Heightfield, origin: [number, number] = [0, 0]) =>
  renderedGroundSampler(graded, origin, SIZE, graded.cols);

describe('road earthworks', () => {
  // A hillside falling 20% toward +z, rippled as coarse elevation samples are.
  const hillside = (x: number, z: number): number =>
    z * 0.2 + 1.2 * Math.sin(x / 9) * Math.cos(z / 11);

  it('cuts an over-high bench to a bounded absolute rail grade without adding fill', () => {
    const ground = (x: number): number => 20 + 0.14 * x;
    const line: TerrainSemanticPoint[] = [
      [0.2, 0.5],
      [0.8, 0.5],
    ];
    const feature = road(line, {
      class: 'rail',
      subclass: 'narrow_gauge',
      bridgeApproachProfile: [
        { point: line[0] as TerrainSemanticPoint, elevation: 50.32, flatness: 1 },
        { point: line[1] as TerrainSemanticPoint, elevation: 50.32, flatness: 1 },
      ],
    });
    const raw = field(ground);
    const inferred = surface(
      gradeRoadEarthworks(raw, roadEarthworkLines([feature], [0, 0], SIZE), ground),
    );
    const cut = surface(
      gradeRoadEarthworks(
        raw,
        roadEarthworkLines([{ ...feature, cutGroundToGrade: true }], [0, 0], SIZE),
        ground,
      ),
    );
    expect(cut(100, 200)).toBeCloseTo(inferred(100, 200), 5);
    expect(cut(275, 200)).toBeCloseTo(50, 3);
    expect(inferred(275, 200)).toBeGreaterThan(58);
    expect(cut(275, 310)).toBeCloseTo(inferred(275, 310), 5);
  });

  it('levels a road across a hillside and leaves the hill beyond it alone', () => {
    const lines = roadEarthworkLines(
      [
        road([
          [0, 0.5],
          [1, 0.5],
        ]),
      ],
      [0, 0],
      SIZE,
    );
    const natural = field(hillside);
    const graded = gradeRoadEarthworks(natural, lines, hillside);
    expect(graded).not.toBe(natural);
    const before = surface(natural),
      after = surface(graded);
    let worstBefore = 0,
      worstAfter = 0;
    for (let x = 40; x <= 360; x += 7) {
      worstBefore = Math.max(worstBefore, Math.abs(before(x, 195) - before(x, 205)) / 10);
      worstAfter = Math.max(worstAfter, Math.abs(after(x, 195) - after(x, 205)) / 10);
    }
    // 20% of crossfall and more before; level to a few millimeters a meter after.
    expect(worstBefore).toBeGreaterThan(0.15);
    expect(worstAfter).toBeLessThan(0.004);
    // The road sits where the hill had it, not above or below.
    expect(after(200, 200)).toBeCloseTo(40, 0);
    // Far up and down the slope nothing moved.
    for (const z of [40, 360]) expect(after(200, z)).toBeCloseTo(before(200, z), 6);
  });

  it('carries a road over the ripples in the samples on a slowly changing profile', () => {
    const lines = roadEarthworkLines(
      [
        road([
          [0, 0.5],
          [1, 0.5],
        ]),
      ],
      [0, 0],
      SIZE,
    );
    const natural = field(hillside);
    const graded = gradeRoadEarthworks(natural, lines, hillside);
    const roughness = (ground: (x: number, z: number) => number): number => {
      let total = 0;
      for (let x = 60; x <= 340; x += 5)
        total += Math.abs(ground(x - 12, 200) + ground(x + 12, 200) - 2 * ground(x, 200));
      return total;
    };
    expect(roughness(surface(graded))).toBeLessThan(roughness(surface(natural)) * 0.35);
  });

  it('gives two streets on one slope each their own bench', () => {
    const slope = (_x: number, z: number): number => z * 0.2;
    const lines = roadEarthworkLines(
      [
        road([
          [0, 0.3],
          [1, 0.3],
        ]),
        road([
          [0, 0.7],
          [1, 0.7],
        ]),
      ],
      [0, 0],
      SIZE,
    );
    const after = surface(gradeRoadEarthworks(field(slope), lines, slope));
    for (const [z, height] of [
      [120, 24],
      [280, 56],
    ] as const) {
      expect(after(200, z)).toBeCloseTo(height, 1);
      expect(Math.abs(after(200, z - 5) - after(200, z + 5))).toBeLessThan(0.05);
    }
    // The block between them takes up the difference.
    expect(after(200, 200)).toBeGreaterThan(30);
    expect(after(200, 200)).toBeLessThan(50);
  });

  it('keeps a railway at the foot of a wall level beside the street on top of it', () => {
    // Waterfront Seattle: the tracks at about 5 m and a 12 m street at 20 m, 6 m apart at the
    // edges. Shared, the vertex between them sat at 15 m and the tracks rode up the wall.
    const wall = (_x: number, z: number): number =>
      5 + 15 * Math.max(0, Math.min(1, (z - 196) / 8));
    const lines = roadEarthworkLines(
      [
        road(
          [
            [0, 0.48],
            [1, 0.48],
          ],
          { class: 'rail', subclass: 'rail', width: 6 },
        ),
        road(
          [
            [0, 0.5275],
            [1, 0.5275],
          ],
          { class: 'major_road', subclass: 'primary', width: 12 },
        ),
      ],
      [0, 0],
      SIZE,
    );
    const after = surface(gradeRoadEarthworks(field(wall), lines, wall));
    for (let x = 60; x <= 340; x += 13) {
      // The tracks, 189 to 195 m, level at their own height from rail to rail.
      for (const z of [189, 192, 195]) expect(after(x, z)).toBeCloseTo(5, 1);
      // The street on top keeps its carriageway, short of the cell at the wall's foot.
      for (const z of [207, 211, 215]) expect(after(x, z)).toBeCloseTo(20, 1);
    }
  });

  it('keeps a railway level along the foot of a bluff that runs across the grid diagonally', () => {
    // Waterfront Seattle again, but as it lies: the bluff runs NW-SE, against the usual split of
    // the grid's cells, on a grid as coarse as the one drawn there (12.5 m). Signed distance
    // across the bluff from its middle, positive uphill to the north-east.
    const across = (x: number, z: number): number => (x - z) / Math.SQRT2;
    const wall = (x: number, z: number): number =>
      5 + 15 * Math.max(0, Math.min(1, (across(x, z) + 4) / 8));
    // The tracks 8 m below the bluff's middle, the street 11 m above it.
    const offset = (meters: number): number => (meters * Math.SQRT2) / SIZE;
    const lines = roadEarthworkLines(
      [
        road(
          [
            [0.1, 0.1 + offset(8)],
            [0.9, 0.9 + offset(8)],
          ],
          { class: 'rail', subclass: 'rail', width: 6 },
        ),
        road(
          [
            [0.1 + offset(11), 0.1],
            [0.9 + offset(11), 0.9],
          ],
          { class: 'major_road', subclass: 'primary', width: 12 },
        ),
      ],
      [0, 0],
      SIZE,
    );
    const after = surface(gradeRoadEarthworks(field(wall, [0, 0], 33), lines, wall));
    const rail: number[] = [];
    for (let t = 0.25; t <= 0.75; t += 0.01) {
      const x = t * SIZE,
        z = t * SIZE + 8 * Math.SQRT2;
      rail.push(after(x, z));
    }
    // Level along the track. Split NE-SW, each cell's triangles reached up the bluff and the
    // track rode a sawtooth of humps every cell.
    expect(Math.max(...rail) - Math.min(...rail)).toBeLessThan(0.05);
    expect(Math.max(...rail)).toBeLessThan(7);
  });

  it('grades the edge two tiles share to the same heights from either side', () => {
    const features = [
      road([
        [0.6, 0.1],
        [1, 0.45],
      ]),
    ];
    const beyond = [
      road([
        [0, 0.45],
        [0.5, 0.9],
      ]),
    ];
    // Both tiles are given both tiles' lines, each cut to its own square.
    const lines = [
      ...roadEarthworkLines(features, [0, 0], SIZE),
      ...roadEarthworkLines(beyond, [SIZE, 0], SIZE),
    ];
    const west = gradeRoadEarthworks(field(hillside), lines, hillside);
    const east = gradeRoadEarthworks(field(hillside, [SIZE, 0]), lines, hillside);
    let moved = 0;
    for (let z = 0; z <= SIZE; z += SIZE / 64) {
      expect(west.sampleHeight(SIZE, z)).toBeCloseTo(east.sampleHeight(SIZE, z), 9);
      moved = Math.max(moved, Math.abs(west.sampleHeight(SIZE, z) - hillside(SIZE, z)));
    }
    expect(moved).toBeGreaterThan(0.5);
  });

  it('leaves water as it is beside a road, and grades nothing on a grid too coarse to hold one', () => {
    const shore = (_x: number, z: number): number => (z > 215 ? 0 : 4);
    const lines = roadEarthworkLines(
      [
        road([
          [0, 0.5],
          [1, 0.5],
        ]),
      ],
      [0, 0],
      SIZE,
    );
    const natural = field(shore);
    const water = (_x: number, z: number): boolean => z > 215;
    const dry = surface(gradeRoadEarthworks(natural, lines, shore));
    const wet = surface(gradeRoadEarthworks(natural, lines, shore, { water }));
    // Without the map's water the bench would fill the lake's edge, a few meters out.
    expect(dry(200, 218.75)).toBeGreaterThan(1);
    expect(wet(200, 218.75)).toBeCloseTo(0, 4);
    expect(gradeRoadEarthworks(natural, lines, shore, { surfaceResolution: 9 })).toBe(natural);
    expect(gradeRoadEarthworks(natural, [], shore)).toBe(natural);
  });

  it('grades for roads and railways on the ground only', () => {
    const line: TerrainSemanticPoint[] = [
      [0, 0.5],
      [1, 0.5],
    ];
    const count = (feature: TerrainTransportationFeature): number =>
      roadEarthworkLines([feature], [0, 0], SIZE).length;
    expect(count(road(line))).toBe(1);
    expect(count(road(line, { class: 'rail', subclass: 'rail' }))).toBe(1);
    expect(count(road(line, { bridge: true }))).toBe(0);
    expect(count(road(line, { tunnel: true }))).toBe(0);
    expect(count(road(line, { class: 'path', subclass: 'footway' }))).toBe(0);
    expect(count(road(line, { class: 'ferry' }))).toBe(0);
    // Stations a few meters apart, cut to the tile.
    const [stations] = roadEarthworkLines(
      [
        road([
          [-0.2, 0.5],
          [1.2, 0.5],
        ]),
      ],
      [100, 0],
      SIZE,
    );
    expect(stations?.bounds).toEqual([100, 200, 500, 200]);
    expect(stations?.points.length).toBe(81 * 2);
  });

  it('splits a line by a box without overlap or gap', () => {
    const line: TerrainSemanticPoint[] = [
      [-0.5, 0.5],
      [0.5, 0.5],
      [1.5, 0.5],
      [1.5, 1.5],
    ];
    const box = [0, 0, 1, 1] as const;
    expect(clipRoadLine(line, box)).toEqual([
      [
        [0, 0.5],
        [0.5, 0.5],
        [1, 0.5],
      ],
    ]);
    expect(clipRoadLine(line, box, true)).toEqual([
      [
        [-0.5, 0.5],
        [0, 0.5],
      ],
      [
        [1, 0.5],
        [1.5, 0.5],
        [1.5, 1.5],
      ],
    ]);
  });

  it('reads a profile along the road: exact on a plane, averaged over a bump', () => {
    const plane = (x: number, z: number): number => 3 + 0.1 * x - 0.05 * z;
    expect(roadProfileHeight(plane, 50, 20, 0.6, 0.8)).toBeCloseTo(plane(50, 20), 9);
    const bump = (x: number): number => (Math.abs(x) < 4 ? 2 : 0);
    const along = roadProfileHeight(bump, 0, 0, 1, 0);
    expect(along).toBeGreaterThan(0.3);
    expect(along).toBeLessThan(0.5);
    // Across the road's direction the bump is not on its line at all, but for the point itself.
    expect(roadProfileHeight((x) => bump(x), 0, 0, 0, 1)).toBeCloseTo(2, 9);
  });
});

describe('road profiles read together', () => {
  // A bench cut for an older road, as an elevation model that predates the carriageway added
  // beside it has it: level where z is 200 and more, and the cut slope climbing 80% above it.
  const bench = (_x: number, z: number): number => 72 + Math.max(0, 200 - z) * 0.8;
  /** One carriageway of a divided road along the tile at `z`, eastbound or (`back`) westbound. */
  const carriageway = (
    z: number,
    back = false,
    extra: Partial<TerrainTransportationFeature> = {},
  ): TerrainTransportationFeature =>
    road(
      back
        ? [
            [1, z / SIZE],
            [0, z / SIZE],
          ]
        : [
            [0, z / SIZE],
            [1, z / SIZE],
          ],
      {
        class: 'major_road',
        subclass: 'trunk',
        name: 'Cabrillo Highway',
        oneway: true,
        width: 12,
        ...extra,
      },
    );
  /** The drawn ground of the bench graded for some ways, on a city tile's 12.5 m grid. */
  const graded = (features: TerrainTransportationFeature[]) =>
    surface(
      gradeRoadEarthworks(
        field(bench, [0, 0], 33),
        roadEarthworkLines(features, [0, 0], SIZE),
        bench,
      ),
    );

  it('levels the two carriageways of a divided road with each other', () => {
    // Devil's Slide south of its tunnels: one carriageway on the bench, the other 14 m away
    // where the model still has the slope, each reading its own profile 5.6 m apart in height.
    const divided = [carriageway(207), carriageway(193, true)];
    const after = graded(divided);
    // Told apart only by name: without one, each way is a road of its own, as before.
    const apart = graded(divided.map(({ name: _name, ...feature }) => feature));
    let tilt = 0,
      tiltApart = 0,
      step = 0;
    for (let x = 100; x <= 300; x += 9) {
      for (const z of [207, 193]) {
        tilt = Math.max(tilt, Math.abs(after(x, z - 6) - after(x, z + 6)));
        tiltApart = Math.max(tiltApart, Math.abs(apart(x, z - 6) - apart(x, z + 6)));
      }
      step = Math.max(step, Math.abs(after(x, 207) - after(x, 193)));
    }
    // A carriageway's width across the slope between two benches before; one bench after.
    expect(tiltApart).toBeGreaterThan(2);
    expect(tilt).toBeLessThan(0.1);
    expect(step).toBeLessThan(0.1);
    // Between where each stood: 72 m and 77.6 m.
    expect(after(200, 200)).toBeCloseTo(74.8, 0);
    // Carriageways far enough apart to stand on benches of their own keep them.
    const wide = graded([carriageway(260), carriageway(140, true)]);
    expect(wide(200, 260)).toBeCloseTo(72, 1);
    expect(wide(200, 140)).toBeCloseTo(72 + 60 * 0.8, 1);
  });

  it('tells a divided road by its name or number, a ramp and a lone one-way street by neither', () => {
    const [east] = roadEarthworkLines([carriageway(207)], [0, 0], SIZE);
    expect(east?.carriageway).toBe(roadCarriagewayKey(carriageway(207)));
    expect(roadCarriagewayKey(carriageway(207))).toBe(roadCarriagewayKey(carriageway(193, true)));
    expect(roadCarriagewayKey(carriageway(207, false, { name: 'Other Road' }))).not.toBe(
      roadCarriagewayKey(carriageway(207)),
    );
    const { name: _name, ...unnamed } = carriageway(207);
    expect(roadCarriagewayKey(unnamed)).toBeUndefined();
    expect(roadCarriagewayKey({ ...unnamed, ref: 'CA 1' })).toBeDefined();
    expect(roadCarriagewayKey(carriageway(207, false, { oneway: false }))).toBeUndefined();
    expect(roadCarriagewayKey(carriageway(207, false, { link: true }))).toBeUndefined();
    expect(
      roadCarriagewayKey(carriageway(207, false, { class: 'rail', subclass: 'rail' })),
    ).toBeUndefined();
    expect(
      roadEarthworkLines(
        [
          road([
            [0, 0.5],
            [1, 0.5],
          ]),
        ],
        [0, 0],
        SIZE,
      )[0]?.carriageway,
    ).toBe(undefined);
  });

  it('brings a street to the divided road it crosses and joins, with no hump at the junction', () => {
    // A side street comes up from the bench, crosses the lower carriageway and ends on the upper
    // one, facing the cut slope: its own profile read 30 m of that slope past its end.
    const street = road(
      [
        [0.5, 0.75],
        [0.5, 193 / SIZE],
      ],
      { width: 6 },
    );
    const after = graded([carriageway(207), carriageway(193, true), street]);
    for (const z of [207, 193]) {
      let low = Number.POSITIVE_INFINITY,
        high = Number.NEGATIVE_INFINITY;
      for (let x = 130; x <= 270; x += 5) {
        low = Math.min(low, after(x, z));
        high = Math.max(high, after(x, z));
      }
      expect(high - low).toBeLessThan(0.25);
    }
    // The street between the carriageways is the road's, and comes down to the bench beyond.
    expect(Math.abs(after(200, 200) - after(140, 200))).toBeLessThan(0.25);
    expect(after(200, 290)).toBeCloseTo(72, 0);
    // A lane along the lower carriageway's edge runs level with it.
    const lane = graded([
      carriageway(207),
      carriageway(193, true),
      road(
        [
          [0, 218 / SIZE],
          [1, 218 / SIZE],
        ],
        { width: 6 },
      ),
    ]);
    expect(Math.abs(lane(200, 218) - lane(200, 207))).toBeLessThan(0.25);
    expect(Math.abs(lane(200, 207 + 6) - lane(200, 207 - 6))).toBeLessThan(0.25);
  });

  it('reads no profile past the end of a way, and on a plain slope what it read before', () => {
    // Level ground to x = 200 and a cliff beyond, where a street stops.
    const cliff = (x: number): number => 10 + Math.max(0, x - 200);
    const lineOf = (points: TerrainSemanticPoint[], extra = {}) => {
      const [line] = roadEarthworkLines([road(points, extra)], [0, 0], SIZE);
      if (!line) throw new Error('Missing line');
      return line;
    };
    const street = lineOf([
      [0.1, 0.5],
      [0.5, 0.5],
    ]);
    const last = street.points.length / 2 - 1;
    // Read along its line and on past the end, it took 6 m of the cliff with it.
    expect(roadProfileHeight(cliff, 200, 200, 1, 0)).toBeCloseTo(16, 6);
    const alone = roadProfiles(cliff, [street]);
    expect(alone.station(street, last)).toBeCloseTo(10, 6);
    expect(alone.station(street, last - 3)).toBeCloseTo(10, 6);
    // Asked for by a point of the way and how far back it stops (a tunnel's approach): the same.
    expect(alone.at(undefined, 7.6, 200, 200, -1, 0, 0)).toBeCloseTo(10, 6);
    expect(alone.at(undefined, 7.6, 190, 200, -1, 0, 10)).toBeCloseTo(
      alone.station(street, last - 2),
      6,
    );
    // A way that carries on from its end is its next stretch: it reads on as it did.
    const onward = lineOf([
      [0.5, 0.5],
      [0.9, 0.5],
    ]);
    expect(roadProfiles(cliff, [street, onward]).station(street, last)).toBeCloseTo(16, 6);
    // One that turns off across it is not.
    const across = lineOf([
      [0.5, 0.5],
      [0.5, 0.9],
    ]);
    expect(roadProfiles(cliff, [street, across]).station(street, last)).toBeCloseTo(10, 6);
    // A bridge carries it on without being graded.
    const bridge = road(
      [
        [0.5, 0.5],
        [0.9, 0.5],
      ],
      { bridge: true },
    );
    expect(
      roadProfiles(cliff, [street], roadOpenEnds([bridge], [0, 0], SIZE)).station(street, last),
    ).toBeCloseTo(16, 6);
    expect(
      roadOpenEnds(
        [
          road([
            [0.5, 0.5],
            [0.9, 0.5],
          ]),
        ],
        [0, 0],
        SIZE,
      ),
    ).toHaveLength(0);
    // On a plane a way that stops reads the plane, station for station, as one that carries on.
    const plane = (x: number, z: number): number => 3 + 0.1 * x - 0.05 * z;
    const level = roadProfiles(plane, [street]);
    for (let i = 0; i <= last; i++)
      expect(level.station(street, i)).toBeCloseTo(
        plane(street.points[i * 2] as number, street.points[i * 2 + 1] as number),
        6,
      );
  });

  it('cuts as deep beside a road as its level cross-section asks, and holds the hill past its end', () => {
    // A road along a slope of 1.1 in 1: a cell from its edge the ground is 14 m off its level.
    const slope = (_x: number, z: number): number => 1.1 * Math.max(0, Math.min(100, z - 150));
    const across = [
      road([
        [0, 0.5],
        [1, 0.5],
      ]),
    ];
    const natural = field(slope, [0, 0], 33);
    const after = surface(
      gradeRoadEarthworks(natural, roadEarthworkLines(across, [0, 0], SIZE), slope),
    );
    const before = surface(natural);
    for (let x = 100; x <= 300; x += 13)
      expect(Math.abs(after(x, 195) - after(x, 205))).toBeLessThan(0.02);
    expect(before(200, 212.5) - after(200, 212.5)).toBeGreaterThan(13);
    expect(after(200, 187.5) - before(200, 187.5)).toBeGreaterThan(13);
    // A street that stops at the foot of a cliff: beside it as deep as it asks, past its end no
    // more than the dozen meters a hill over a tunnel's mouth is dug back.
    const cliff = (x: number): number => 20 + 2 * Math.max(0, Math.min(100, x - 200));
    const stops = [
      road([
        [0.1, 0.5],
        [0.5, 0.5],
      ]),
    ];
    const cut = surface(
      gradeRoadEarthworks(field(cliff, [0, 0], 33), roadEarthworkLines(stops, [0, 0], SIZE), cliff),
    );
    expect(cut(190, 200)).toBeCloseTo(20, 1);
    for (const x of [212.5, 225]) {
      expect(cliff(x) - cut(x, 200)).toBeGreaterThan(6);
      expect(cliff(x) - cut(x, 200)).toBeLessThan(12.01);
    }
  });
});
