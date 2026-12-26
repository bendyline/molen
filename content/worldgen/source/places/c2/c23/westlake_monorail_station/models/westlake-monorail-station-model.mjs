/**
 * Westlake Center Monorail station model (the generator next to this file emits it). The southern
 * terminal of the Seattle Center Monorail at the third floor of Westlake Center, where the two
 * guideway beams run over the Fifth Avenue sidewalk 2.25 m apart. Its look follows open photographs
 * of 2009 and 2022: the beams end in a gray concrete pylon with an octagonal head, a round MONORAIL
 * sign and blue letters down its shaft; a white ribbed canopy curves up from the mall over the open
 * track and hangs from white trusses; the mall front below has dark windows between pale piers.
 *
 * Frame (footprint.json): +X runs north-north-west along Fifth Avenue (121.78 degrees
 * counterclockwise from east, the mapped station's long side, OSM way 333355312), +Z runs
 * east-north-east toward the street; the origin is the west beam's buffer stop on the sidewalk,
 * y = 0 at the region DEM there (36.37 m above sea level).
 *
 * The mapped mall front (OSM way 36869314) stands 1.73 m from the west track, so the west platform
 * lies inside the mall's outline: the placement's building cutout removes the mall there (and the
 * mapped station strip 333355312), and this model closes the opening with the mall's front below
 * the platform and its wall behind it.
 *
 * Shared engine contract: the host draws the guideway beams (0.90 x 1.50 m, top = running surface)
 * on the mapped track lines and a buffer block at each end; this model carries them on piers whose
 * caps sit at beam top - 1.50, and keeps the train envelope clear (1.60 m either side of a track
 * centreline from beam top - 1.30 to beam top + 3.40). Platforms stand at beam top + 0.95 with edges
 * 1.60 m from the track centrelines. The real station has no street-side platform; the narrow
 * walkway there lets a rider step out of a train on the outer beam. Stairs lean their risers back
 * 45 degrees (rise 0.164 m, going 0.30 m) so the walker's 50 degree slope limit climbs them.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const round = (value, digits = 2) =>
  Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);

/** The bundle, asset and plan key. */
export const KEY = 'westlake_monorail_station';
/** Absolute height of the model origin: the placement's sea-level `elevation`. */
export const ELEVATION = 36.37;
/** The beams' running surface here, world 45.60 m (chosen so the line clears Fifth Avenue). */
export const BEAM_TOP = round(45.6 - ELEVATION);
/** Platform and concourse floor: the train floor, beam top + 0.95. */
export const PLATFORM = round(BEAM_TOP + 0.95);
const BEAM_BOTTOM = BEAM_TOP - 1.5;
/** Platform edges stand 1.60 m from the track centreline they serve (0.5 mm over, so the floor's mm rounding never falls inside). */
const EDGE = 1.6005;

/** Mapped track centrelines from the buffer stop outward (OSM way 293623338), in this frame. */
export const WEST_TRACK = [
  [0.03, 0.05],
  [93.65, 0.28],
  [104.19, -0.29],
];
export const EAST_TRACK = [
  [-0.18, 2.29],
  [93.62, 2.63],
  [120.05, 1.25],
];
/** The mall's mapped Fifth Avenue front (OSM way 36869314), which the cutout opens here. */
const MALL_FRONT = [
  [-12.66, -1.66],
  [84.26, -1.75],
];

/** Platforms run from the end concourse to here (the mapped platform 333355316 ends at 46.1). */
const NORTH_END = 46.3;
/** The concourse edge across the track slot, 1.2 m or more past both beam ends. */
const SLOT_END = -1.4;
/** The crossing past the beam ends runs from here to the slot; the pylon stands south of it. */
const CROSSING = -2.7;
/** Where the west platform leaves the tower, and its back (the mall behind it). */
const SOUTH = -4.6;
const BACK = -4.6;
/** The walkway on the street side of the outer beam. */
const EAST_WIDTH = 1.4;
/** The stair and lift tower at the Fifth and Pine corner of the mall. */
const TOWER = { x0: -12.75, x1: -4.6, z0: -10.3, z1: -1.6 };
const LIFT = { x0: -12.75, x1: -9.95, z0: -4.4, z1: -1.6 };
/** Switchback stair: four flights of 15 risers in two lanes, landings at both ends. */
const GROUND = 0.34; // the region DEM inside the tower, above the origin's
const FLIGHTS = 4;
const RISERS = 15;
const GOING = 0.3;
const RISE = (PLATFORM - GROUND) / (FLIGHTS * RISERS);
/**
 * Each flight ends in a short level tread before its landing, so the landing's edge lies at the
 * walker's feet rather than at the top of a leaning riser (a capsule meeting that edge mid-riser
 * is pushed back as from a wall).
 */
const TOP_TREAD = 0.15;
const RUN = (RISERS - 1) * GOING + RISE + TOP_TREAD;
const LANE_N = { z0: -8.0, z1: -6.1 };
const LANE_S = { z0: -10.1, z1: -8.2 };
const FLIGHT_EAST = -6.4;
const FLIGHT_WEST = FLIGHT_EAST - RUN;
const landingY = (n) => GROUND + n * RISERS * RISE;
/** T-piers on the sidewalk under the beams, every 10 m inside the guideway outline. */
const BENTS = [0.6, 10.6, 20.6, 30.6, 40.6, 50.6];
/**
 * White canopy over the platform and both tracks: a curved wing rising from the mall to its street
 * edge, open on that side, hung from trusses that lean out of the mall's wall.
 */
const CANOPY = {
  x0: SOUTH + 0.15,
  x1: 46.9,
  z0: BACK + 0.12,
  z1: 4.35,
  low: PLATFORM + 2.8,
  high: PLATFORM + 4.4,
  thick: 0.14,
  segments: 8,
};
/** The mall's wall behind the platform, and the top of the corner tower that belongs to it. */
const WALL_TOP = PLATFORM + 5.6;
/** The pylon at the south end of the beams, centred between them. */
const PYLON = {
  x0: -4.05,
  x1: CROSSING - 0.05,
  z: 1.17,
  half: 1.7,
  bottom: BEAM_TOP - 2.6,
  top: BEAM_TOP + 1.35,
  shaft: 0.58,
};

const col = {
  concrete: rgb('c8c3b8'),
  girder: rgb('bbb6ab'),
  pylon: rgb('b9b6ae'),
  deck: rgb('b1aca2'),
  stair: rgb('bdb8ad'),
  edge: rgb('e2b32c'),
  steel: rgb('8b9391'),
  frame: rgb('56625f'),
  white: rgb('eceae3'),
  roof: rgb('dfdfdb'),
  panel: rgb('cfc8b9'),
  pier: rgb('d6cfc0'),
  glass: rgb('d6e6ea'),
  shop: rgb('4d6468'),
  pane: rgb('4f7f96'),
  door: rgb('b6babd'),
  band: rgb('2f3a3d'),
  sign: rgb('15191d'),
  blue: rgb('22a7dc'),
  letter: rgb('f4f3ee'),
  bench: rgb('9c7350'),
  lift: rgb('c4c0b6'),
};

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  deck: { slot: 'roof', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55, metallic: 0.3 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.5, metallic: 0.2 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.1 },
  // The enclosure and guards are looked through; authored facing both ways, since walking
  // collision is one-sided, and never smoothed.
  glass: {
    slot: 'window',
    localRef: 'palette:#eef6f9',
    roughness: 0.08,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.3],
  },
  shop: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.15 },
};

// ---------------------------------------------------------------------------------------------
// Small geometry helpers.

const sub = (a, b) => a.map((v, i) => v - b[i]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Planar quad, wound so it faces along `hint`. */
function quadToward(out, slot, a, b, c, d, color, hint) {
  if (dot(cross(sub(b, a), sub(c, a)), hint) < 0) quad4(out, slot, a, d, c, b, color);
  else quad4(out, slot, a, b, c, d, color);
}

/** The same quad facing both ways (clear glass a walker must not pass from either side). */
function pane(out, a, b, c, d) {
  quad4(out, 'glass', a, b, c, d, col.glass);
  quad4(out, 'glass', a, d, c, b, col.glass);
}

/** Mitered offset of a polyline ordered along +x; d > 0 moves it toward +z (the street). */
function offsetLine(points, d) {
  const normals = points.slice(1).map((b, i) => {
    const a = points[i];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  });
  return points.map((p, i) => {
    if (i === 0 || i === points.length - 1) {
      const n = normals[Math.min(i, normals.length - 1)];
      return [p[0] + d * n[0], p[1] + d * n[1]];
    }
    const a = normals[i - 1],
      b = normals[i];
    const m = [a[0] + b[0], a[1] + b[1]];
    const length = Math.hypot(m[0], m[1]);
    const scale = d / ((m[0] / length) * b[0] + (m[1] / length) * b[1]);
    return [p[0] + (m[0] / length) * scale, p[1] + (m[1] / length) * scale];
  });
}

/** z of a polyline (ordered along +x) at x, extended straight past its ends. */
function zAt(line, x) {
  let i = 0;
  while (i < line.length - 2 && x > line[i + 1][0]) i++;
  const [a, b] = [line[i], line[i + 1]];
  return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
}
const at = (line, x) => [round(x, 3), round(zAt(line, x), 3)];

const westEdge = offsetLine(WEST_TRACK, -EDGE);
const eastEdge = offsetLine(EAST_TRACK, EDGE);
const eastOuter = offsetLine(EAST_TRACK, EDGE + EAST_WIDTH);
const eastCentre = (x) => zAt(EAST_TRACK, x) + EDGE + EAST_WIDTH / 2;

/**
 * The walkable platform level: the tower's top floor and upper landing, the west platform, the
 * crossing past the buffers and the street-side walkway in one U-shaped floor, open along both
 * tracks and across the slot, less the lift shaft. Also the portal's area.
 */
export const PLATFORM_FLOOR = [
  [LIFT.x1, LIFT.z0],
  [LIFT.x1, LANE_N.z1],
  [FLIGHT_EAST, LANE_N.z1],
  [FLIGHT_EAST, LANE_S.z0],
  [TOWER.x1 - 0.2, LANE_S.z0],
  [TOWER.x1 - 0.2, BACK],
  [NORTH_END, BACK],
  at(westEdge, NORTH_END),
  at(westEdge, SLOT_END),
  at(eastEdge, SLOT_END),
  at(eastEdge, NORTH_END),
  at(eastOuter, NORTH_END),
  at(eastOuter, CROSSING),
  [CROSSING, TOWER.z1],
  [LIFT.x1, TOWER.z1],
];

/** The lift's stops: on the Fifth Avenue sidewalk outside its street door, and at its top door. */
export const PORTAL_STOPS = {
  street: [round((LIFT.x0 + LIFT.x1) / 2), 0, round(LIFT.z1 + 1.1)],
  platform: [round(LIFT.x1 + 1.15), PLATFORM, round((LIFT.z0 + LIFT.z1) / 2)],
};

/** Where the mapped beams run level at BEAM_TOP: both tracks from past the buffers to 5 m beyond the platforms. */
export const GUIDEWAY_OUTLINE = [
  [-1.0, -1.3],
  [NORTH_END + 5, -1.3],
  [NORTH_END + 5, 3.9],
  [-1.0, 3.9],
];

/** Building cutout: the mall behind the west platform and under the tower, and the mapped station strip. */
export const MALL_CUTOUT = [
  [-13.5, 2.6],
  [46.6, 2.6],
  [46.6, BACK],
  [TOWER.x1, BACK],
  [TOWER.x1, TOWER.z0],
  [-13.5, TOWER.z0],
];

// ---------------------------------------------------------------------------------------------
// Canopy: a white ribbed wing over the open track, hung from trusses; the tower has a flat roof.

/** Top of the canopy at z: steep at the mall, level at the street edge. */
function canopyTop(z) {
  const t = Math.min(1, Math.max(0, (z - CANOPY.z0) / (CANOPY.z1 - CANOPY.z0)));
  return CANOPY.low + (CANOPY.high - CANOPY.low) * Math.sin((t * Math.PI) / 2);
}

function canopy(out) {
  const { x0, x1, thick, segments } = CANOPY;
  const zOf = (i) => CANOPY.z0 + ((CANOPY.z1 - CANOPY.z0) * i) / segments;
  for (let i = 0; i < segments; i++) {
    const [za, zb] = [zOf(i), zOf(i + 1)];
    const [ya, yb] = [canopyTop(za), canopyTop(zb)];
    const strip = (drop, slot, color, up) =>
      quadToward(
        out,
        slot,
        [x0, ya - drop, za],
        [x1, ya - drop, za],
        [x1, yb - drop, zb],
        [x0, yb - drop, zb],
        color,
        [0, up, 0],
      );
    strip(0, 'roof', col.roof, 1);
    strip(thick, 'roof', col.white, -1);
    for (const [x, hint] of [
      [x0, -1],
      [x1, 1],
    ])
      quadToward(
        out,
        'trim',
        [x, ya - thick, za],
        [x, yb - thick, zb],
        [x, yb, zb],
        [x, ya, za],
        col.white,
        [hint, 0, 0],
      );
  }
  // The street edge is a deeper white gutter.
  abox(
    out,
    'trim',
    [x0 - 0.06, CANOPY.high - 0.24, CANOPY.z1 - 0.08],
    [x1 + 0.06, CANOPY.high + 0.1, CANOPY.z1 + 0.14],
    col.white,
  );
  // Trusses: a chord from the mall's wall down to the street edge, struts to the canopy.
  const wall = BACK + 0.05;
  const lift = (z) =>
    CANOPY.high + 0.16 + ((WALL_TOP - 0.35 - CANOPY.high) * (CANOPY.z1 - z)) / (CANOPY.z1 - wall);
  const xs = [x0 + 0.2, 5.6, 10.6, 15.6, 20.6, 25.6, 30.6, 35.6, 40.6, x1 - 0.2];
  for (const x of xs) {
    beam(
      out,
      'trim',
      [x, lift(wall), wall],
      [x, lift(CANOPY.z1), CANOPY.z1],
      0.16,
      0.22,
      col.white,
    );
    for (const [zc, za] of [
      [wall + 0.1, -2.6],
      [-1.0, -2.6],
      [-1.0, 1.0],
      [2.2, 1.0],
    ])
      beam(out, 'trim', [x, lift(zc), zc], [x, canopyTop(za), za], 0.1, 0.1, col.white);
  }
  for (const z of [-1.0, 2.2])
    beam(out, 'trim', [x0, lift(z) + 0.02, z], [x1, lift(z) + 0.02, z], 0.12, 0.12, col.white);
  // The tower's flat roof.
  abox(
    out,
    'trim',
    [TOWER.x0 - 0.2, WALL_TOP, TOWER.z0 - 0.2],
    [TOWER.x1 + 0.1, WALL_TOP + 0.3, TOWER.z1 + 0.2],
    col.pier,
  );
}

// ---------------------------------------------------------------------------------------------
// The pylon that ends both beams, with the round sign toward Pine Street.

function pylon(out) {
  const { x0, x1, z, half, bottom, top, shaft } = PYLON;
  const F = facade([x0, z], [0, 1]);
  // Octagonal head: square shoulders, the lower corners cut to the shaft's width.
  const profile = [
    [-shaft, bottom],
    [shaft, bottom],
    [half, bottom + 1.0],
    [half, top],
    [-half, top],
    [-half, bottom + 1.0],
  ];
  const depth = x1 - x0;
  fan(
    out,
    'concrete',
    profile.map(([u, y]) => F.P(u, y, 0)),
    col.pylon,
  );
  fan(out, 'concrete', profile.map(([u, y]) => F.P(u, y, -depth)).reverse(), col.pylon);
  profile.forEach(([u, y], i) => {
    const [v, w] = profile[(i + 1) % profile.length];
    quad4(
      out,
      'concrete',
      F.P(u, y, 0),
      F.P(u, y, -depth),
      F.P(v, w, -depth),
      F.P(v, w, 0),
      col.pylon,
    );
  });
  fbox(out, 'concrete', F, -shaft, shaft, -3.0, bottom + 0.02, -0.95, -0.06, col.pylon);
  // Beam ends run on to the pylon, under the crossing's floor.
  for (const [end, zc] of [WEST_TRACK[0], EAST_TRACK[0]])
    abox(
      out,
      'concrete',
      [x1 - 0.02, BEAM_BOTTOM, zc - 0.45],
      [end, BEAM_TOP, zc + 0.45],
      col.pylon,
      { bottom: true },
    );
  abox(
    out,
    'concrete',
    [x1 + 0.15, BEAM_TOP, z - 0.9],
    [SLOT_END - 0.15, PLATFORM - 0.3, z + 0.9],
    col.pylon,
    { bottom: false },
  );
  // Two round lamps in the head's upper corners, and the sign: a dark disc with a blue sky, the
  // white train and its beam, and the name.
  const disc = (u, y, radius, d, color, sides = 24, from = 0, to = 2) => {
    const steps = to - from === 2 ? sides : sides + 1;
    const points = Array.from({ length: steps }, (_, i) => {
      const a = Math.PI * (from + ((to - from) * i) / sides);
      return F.P(u + radius * Math.cos(a), y + radius * Math.sin(a), d);
    });
    fan(out, 'trim', points, color);
  };
  for (const u of [-half + 0.5, half - 0.5]) {
    disc(u, top - 0.36, 0.25, 0.03, col.sign, 12);
    disc(u, top - 0.36, 0.1, 0.06, col.steel, 8);
  }
  const y = BEAM_TOP - 0.62;
  disc(0, y, 1.2, 0.04, col.sign);
  disc(0, y, 1.1, 0.07, col.blue, 14, 0.06, 0.94);
  const shape = (points, d, color) =>
    fan(
      out,
      'trim',
      points.map(([u, v]) => F.P(u, y + v, d)),
      color,
    );
  shape(
    [
      [-1.12, -0.1],
      [0.12, -0.3],
      [0.12, 0.2],
      [-1.1, 0.34],
    ],
    0.1,
    col.letter,
  );
  shape(
    [
      [0.12, -0.3],
      [0.98, -0.42],
      [0.86, 0.12],
      [0.5, 0.34],
      [0.12, 0.2],
    ],
    0.1,
    col.letter,
  );
  shape(
    [
      [-0.42, 0.18],
      [0.42, 0.3],
      [0.5, 0.62],
      [0.16, 0.86],
      [-0.06, 0.8],
    ],
    0.13,
    col.sign,
  );
  lettering(out, 'trim', F, 'MONORAIL', y - 0.76, 0.24, 0.07, col.blue);
  // MONORAIL down the shaft, read from the ground up.
  const side = {
    P: (u, v, d) => F.P(-v, 3.95 + u, d - 0.06),
  };
  lettering(out, 'trim', side, 'MONORAIL', -0.33, 0.66, 0.035, col.blue, 0.17, 0.85);
}

// ---------------------------------------------------------------------------------------------
// Platform level, the mall front it opens, the piers.

function platformLevel(out) {
  extrude(out, 'concrete', PLATFORM_FLOOR, PLATFORM - 0.3, PLATFORM, col.girder, {
    bottom: true,
    topSlot: 'deck',
    topColor: col.deck,
  });
  // Yellow safety strips along both track edges.
  for (const [edge, inner] of [
    [westEdge, offsetLine(WEST_TRACK, -EDGE - 0.45)],
    [eastEdge, offsetLine(EAST_TRACK, EDGE + 0.45)],
  ]) {
    const p = [SLOT_END, NORTH_END].map((x) => [x, PLATFORM + 0.006, zAt(edge, x)]);
    const q = [SLOT_END, NORTH_END].map((x) => [x, PLATFORM + 0.006, zAt(inner, x)]);
    quadToward(out, 'trim', p[0], p[1], q[1], q[0], col.edge, [0, 1, 0]);
  }
  // The mall front under the west platform: two storeys of dark windows between pale piers.
  const F = facade(MALL_FRONT[0], [
    MALL_FRONT[1][0] - MALL_FRONT[0][0],
    MALL_FRONT[1][1] - MALL_FRONT[0][1],
  ]);
  const u = (x) => (x - MALL_FRONT[0][0]) / F.along[0];
  const [u0, u1] = [u(SOUTH), u(46.6)];
  fbox(out, 'panel', F, u0, u1, -2.2, PLATFORM - 0.3, -0.25, 0, col.panel);
  const bays = 9;
  const pitch = (u1 - u0) / bays;
  for (let i = 0; i <= bays; i++) {
    const c = Math.min(u1 - 0.4, Math.max(u0 + 0.4, u0 + i * pitch));
    fbox(out, 'panel', F, c - 0.4, c + 0.4, -2.2, PLATFORM - 0.3, 0, 0.22, col.pier);
  }
  for (let i = 0; i < bays; i++) {
    const [a, b] = [u0 + i * pitch + 0.55, u0 + (i + 1) * pitch - 0.55];
    for (const [y0, y1] of [
      [0.3, 4.0],
      [5.2, PLATFORM - 1.0],
    ]) {
      fbox(out, 'shop', F, a, b, y0, y1, 0, 0.04, col.shop);
      for (const t of [0, 1 / 3, 2 / 3, 1]) {
        const c = a + (b - a) * t;
        fbox(out, 'trim', F, c - 0.05, c + 0.05, y0, y1, 0.04, 0.1, col.pier);
      }
      const sill = y0 + (y1 - y0) * 0.68;
      fbox(out, 'trim', F, a, b, sill - 0.05, sill + 0.05, 0.04, 0.1, col.pier);
    }
  }
}

/**
 * T-piers on the sidewalk between the beams: a column, and a cap under both beams (its top at
 * their underside) with a steel arm to the street-side walkway.
 */
function piers(out) {
  for (const x of BENTS) {
    const zw = zAt(WEST_TRACK, x),
      ze = zAt(EAST_TRACK, x);
    const zm = (zw + ze) / 2;
    const platform = x <= NORTH_END;
    abox(
      out,
      'concrete',
      [x - 0.5, -3.0, zm - 0.42],
      [x + 0.5, BEAM_BOTTOM - 0.9, zm + 0.42],
      col.concrete,
      {
        bottom: false,
      },
    );
    abox(
      out,
      'concrete',
      [x - 0.45, BEAM_BOTTOM - 0.9, zw - 0.75],
      [x + 0.45, BEAM_BOTTOM, ze + 1.0],
      col.girder,
    );
    for (const z of [zw, ze])
      abox(
        out,
        'concrete',
        [x - 0.3, BEAM_BOTTOM - 0.02, z - 0.5],
        [x + 0.3, BEAM_BOTTOM, z + 0.5],
        col.concrete,
        {
          bottom: false,
        },
      );
    // A steel arm out to the street-side walkway.
    if (platform)
      beam(
        out,
        'steel',
        [x, BEAM_BOTTOM - 0.3, ze + 0.95],
        [x, PLATFORM - 0.32, eastCentre(x) + 0.2],
        0.14,
        0.18,
        col.steel,
      );
  }
}

// ---------------------------------------------------------------------------------------------
// Guards and the mall's wall behind the west platform; the tower's clear walls.

/** A clear wall from a to b ([x, z]) between y0 and the roof's soffit, mullions every ~2.5 m. */
function glassWall(out, a, b, y0, top) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(length / 2.5));
  const point = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < n; i++) {
    const [p, q] = [point(i / n), point((i + 1) / n)];
    pane(out, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], top(q[1]), q[1]], [p[0], top(p[1]), p[1]]);
  }
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const [x, z] = point(t);
    const u = Math.min(length - 0.05, Math.max(0.05, t * length));
    fbox(out, 'steel', F, u - 0.05, u + 0.05, y0, top(z), -0.07, 0.07, col.frame);
  }
  fbox(out, 'steel', F, 0, length, y0, y0 + 0.12, -0.07, 0.07, col.frame);
}

/** A glass guard 1.1 m high along a to b on a floor at y. */
function guard(out, a, b, y) {
  glassWall(out, a, b, y, () => y + 1.1);
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  fbox(out, 'steel', F, 0, length, y + 1.04, y + 1.12, -0.06, 0.06, col.frame, { bottom: true });
}

function enclosure(out) {
  const y = PLATFORM;
  // The open side of the walkway and the crossing, and both platforms' north ends.
  guard(out, at(eastOuter, CROSSING), at(eastOuter, NORTH_END), y);
  guard(out, [NORTH_END, zAt(eastEdge, NORTH_END) + 0.05], at(eastOuter, NORTH_END), y);
  guard(out, [CROSSING, TOWER.z1], [CROSSING, zAt(eastOuter, CROSSING)], y);
  guard(out, [TOWER.x1, TOWER.z1], [CROSSING, TOWER.z1], y);
  guard(out, [NORTH_END, BACK], [NORTH_END, zAt(westEdge, NORTH_END) - 0.05], y);
  // Across the track slot past the buffers.
  guard(
    out,
    [SLOT_END - 0.05, zAt(westEdge, SLOT_END)],
    [SLOT_END - 0.05, zAt(eastEdge, SLOT_END)],
    y,
  );
  // The mall's shopfront behind the west platform and the concourse, with doors into the mall.
  const back = facade([SOUTH, BACK + 0.1], [1, 0]);
  const length = NORTH_END - SOUTH;
  fbox(out, 'panel', back, 0, length, y, WALL_TOP, -0.35, 0, col.panel);
  fbox(out, 'shop', back, 0.3, length - 0.3, y + 0.4, y + 2.5, 0, 0.03, col.shop);
  // Blue-framed windows of the mall above the canopy.
  fbox(out, 'shop', back, 0.6, length - 0.6, y + 3.35, WALL_TOP - 0.45, 0, 0.04, col.pane);
  for (let u = 0.6; u <= length - 0.55; u += 4.97)
    fbox(out, 'panel', back, u - 0.35, u + 0.35, y + 3.0, WALL_TOP - 0.2, 0, 0.12, col.pier);
  for (let u = 0.3; u <= length - 0.3; u += 3.0)
    fbox(out, 'trim', back, u - 0.05, u + 0.05, y + 0.4, y + 2.5, 0, 0.07, col.band);
  for (const x of [3.0, 15.0, 27.0, 39.0]) {
    const u = x - SOUTH;
    fbox(out, 'trim', back, u - 1.35, u + 1.35, y, y + 2.53, 0.03, 0.12, col.band);
    fbox(out, 'trim', back, u - 1.2, u + 1.2, y, y + 2.4, 0.12, 0.13, col.door);
    fbox(out, 'trim', back, u - 0.02, u + 0.02, y, y + 2.4, 0.13, 0.15, col.band);
  }
  for (const x of [9.0, 21.0, 33.0]) bench(out, x, BACK + 0.6, y);
}

function bench(out, x, z, y) {
  abox(out, 'trim', [x - 1.0, y + 0.4, z - 0.24], [x + 1.0, y + 0.47, z + 0.24], col.bench);
  for (const u of [-0.8, 0.8])
    abox(out, 'trim', [x + u - 0.06, y, z - 0.2], [x + u + 0.06, y + 0.4, z + 0.2], col.frame, {
      bottom: false,
    });
}

// ---------------------------------------------------------------------------------------------
// The tower at Fifth and Pine: glass on the street faces, the lift in the corner, a switchback
// stair in two lanes behind a lobby open to the Fifth Avenue sidewalk.

/** One flight along `dir` (+1 or -1 in x) from x0 at y0 across the lane, soffit 0.3 m under it. */
function flight(out, lane, x0, dir, y0, apron = false) {
  const { z0, z1 } = lane;
  let x = x0;
  const profile = [[x, y0]];
  for (let k = 0; k < RISERS; k++) {
    x += dir * RISE;
    const y = y0 + (k + 1) * RISE;
    profile.push([x, y]);
    if (k < RISERS - 1) {
      x = x0 + dir * (k + 1) * GOING;
      profile.push([x, y]);
    }
  }
  profile.push([x + dir * TOP_TREAD, y0 + RISERS * RISE]);
  if (apron) profile.unshift([x0 - dir * 1.3, y0 - 0.65]);
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[xa, ya], [xb, yb]] = [profile[i], profile[i + 1]];
    quadToward(
      out,
      'deck',
      [xa, ya, z0],
      [xb, yb, z0],
      [xb, yb, z1],
      [xa, ya, z1],
      ya === yb ? col.stair : col.concrete,
      [-(yb - ya) * dir, Math.abs(xb - xa), 0],
    );
  }
  const x1 = x0 + dir * RUN,
    y1 = y0 + RISERS * RISE;
  const s0 = apron ? y0 - 0.6 : y0 - 0.3;
  quadToward(
    out,
    'concrete',
    [x0, s0, z0],
    [x1, y1 - 0.3, z0],
    [x1, y1 - 0.3, z1],
    [x0, s0, z1],
    col.concrete,
    [(y1 - 0.3 - s0) * dir, -RUN, 0],
  );
}

function tower(out) {
  const { x0, x1, z0, z1 } = TOWER;
  const top = WALL_TOP;
  // Solid walls toward the mall: south, and east behind the upper landings; the lobby's east wall.
  abox(out, 'panel', [x0, -0.6, z0], [x1, top, z0 + 0.2], col.panel);
  abox(out, 'panel', [x1 - 0.2, -0.6, z0], [x1, top, BACK], col.panel);
  abox(out, 'panel', [x1 - 0.2, -0.6, BACK], [x1, PLATFORM - 0.3, z1], col.panel);
  // The lift shaft in the corner, doors to the sidewalk (+z) and to the top floor (+x).
  abox(out, 'panel', [LIFT.x0, -0.6, LIFT.z0], [LIFT.x1, top, LIFT.z1], col.lift);
  for (const [F, y] of [
    [facade([(LIFT.x0 + LIFT.x1) / 2, LIFT.z1], [1, 0]), 0],
    [facade([LIFT.x1, (LIFT.z0 + LIFT.z1) / 2], [0, -1]), PLATFORM],
  ]) {
    fbox(out, 'trim', F, -0.8, 0.8, y === 0 ? -0.6 : y, y + 2.35, 0, 0.08, col.band);
    fbox(out, 'trim', F, -0.65, 0.65, y, y + 2.15, 0.08, 0.1, col.door);
    fbox(out, 'trim', F, -0.015, 0.015, y, y + 2.15, 0.1, 0.11, col.band);
  }
  // Glass on Pine Street (-x) and Fifth Avenue (+z), the lobby's opening to the sidewalk.
  glassWall(out, [x0, z0], [x0, LIFT.z0], -0.6, () => top);
  glassWall(out, [LIFT.x1, z1], [-9.4, z1], -0.6, () => top);
  glassWall(out, [-9.4, z1], [-5.4, z1], 3.2, () => top);
  glassWall(out, [-5.4, z1], [x1, z1], -0.6, () => top);
  // Walls between the lanes and along the lobby, guards at the stairwell's open edges.
  abox(out, 'panel', [FLIGHT_WEST, -0.6, LANE_S.z1], [FLIGHT_EAST, top, LANE_N.z0], col.panel);
  abox(
    out,
    'panel',
    [x0 + 0.05, -0.6, LANE_N.z1],
    [FLIGHT_EAST, PLATFORM + 1.1, LANE_N.z1 + 0.2],
    col.panel,
  );
  abox(
    out,
    'panel',
    [FLIGHT_EAST, 2.6, LANE_N.z1],
    [x1 - 0.2, landingY(2) + 1.1, LANE_N.z1 + 0.2],
    col.panel,
  );
  guard(out, [LIFT.x1 + 0.05, LANE_N.z1 + 0.2], [LIFT.x1 + 0.05, LIFT.z0], PLATFORM);
  guard(out, [FLIGHT_EAST + 0.05, LANE_N.z0], [FLIGHT_EAST + 0.05, LANE_N.z1], PLATFORM);
  // Landings: west at the first and third, east at the second (the fourth is the top floor's).
  for (const [n, xa, xb] of [
    [1, x0 + 0.05, FLIGHT_WEST],
    [3, x0 + 0.05, FLIGHT_WEST],
    [2, FLIGHT_EAST, x1 - 0.2],
  ])
    abox(out, 'deck', [xa, landingY(n) - 0.3, LANE_S.z0], [xb, landingY(n), LANE_N.z1], col.stair);
  // Flights: up west in the north lane, east in the south lane, twice.
  flight(out, LANE_N, FLIGHT_EAST, -1, landingY(0), true);
  flight(out, LANE_S, FLIGHT_WEST, 1, landingY(1));
  flight(out, LANE_N, FLIGHT_EAST, -1, landingY(2));
  flight(out, LANE_S, FLIGHT_WEST, 1, landingY(3));
}

// Block capitals as strokes in a unit cell ([u, y] from its lower left).
const GLYPHS = {
  A: [
    [
      [0, 0],
      [0.5, 1],
    ],
    [
      [0.5, 1],
      [1, 0],
    ],
    [
      [0.22, 0.42],
      [0.78, 0.42],
    ],
  ],
  L: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ],
  I: [
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [0.5, 0.35],
    ],
    [
      [0.5, 0.35],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 0],
    ],
  ],
  O: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [1, 1],
    ],
    [
      [1, 1],
      [1, 0],
    ],
    [
      [1, 0],
      [0, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [1, 0],
    ],
    [
      [1, 0],
      [1, 1],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [0.9, 1],
    ],
    [
      [0.9, 1],
      [0.9, 0.5],
    ],
    [
      [0.9, 0.5],
      [0, 0.5],
    ],
    [
      [0.35, 0.5],
      [1, 0],
    ],
  ],
};

/** `text` in strokes on facade F, centred on u = 0, letters `height` tall from `y0`, `d` proud. */
function lettering(out, slot, F, text, y0, height, d, color, weight = 0.14, spread = 1) {
  const width = height * 0.72 * spread,
    pitch = height * 1.12 * spread,
    stroke = height * weight;
  const start = -((text.length - 1) * pitch + width) / 2;
  [...text].forEach((letter, k) => {
    for (const [[pu, py], [qu, qy]] of GLYPHS[letter] ?? []) {
      const p = [start + k * pitch + pu * width, y0 + py * height],
        q = [start + k * pitch + qu * width, y0 + qy * height];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = [(q[0] - p[0]) / length, (q[1] - p[1]) / length];
      const n = [-t[1] * (stroke / 2), t[0] * (stroke / 2)];
      const e = [t[0] * (stroke / 2), t[1] * (stroke / 2)];
      const a = [p[0] - e[0], p[1] - e[1]],
        b = [q[0] + e[0], q[1] + e[1]];
      quad4(
        out,
        slot,
        F.P(a[0] - n[0], a[1] - n[1], d),
        F.P(b[0] - n[0], b[1] - n[1], d),
        F.P(b[0] + n[0], b[1] + n[1], d),
        F.P(a[0] + n[0], a[1] + n[1], d),
        color,
      );
    }
  });
}

/** Smoothing angles per surface for the master (none: every face reads as a plane). */
export const smooth = {};

/** The master: platform level and mall front, piers, pylon, canopy, guards and the corner tower. */
export function buildWestlakeStation(out) {
  platformLevel(out);
  piers(out);
  pylon(out);
  canopy(out);
  enclosure(out);
  tower(out);
}
