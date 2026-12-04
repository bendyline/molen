/**
 * Westlake Center Monorail station model (the generator next to this file emits it). The 1988
 * southern terminal of the Seattle Center Monorail on the third floor of Westlake Center, where
 * the two guideway beams come down Fifth Avenue over the sidewalk as gauntlet track 2.25 m apart and
 * end at buffer stops short of Pine Street: a U-shaped platform level wrapping the beam ends (a
 * west platform inside the mall's Fifth Avenue front, an end concourse past the buffers and a
 * narrow east platform over the curb lane), enclosed in glass and steel under a shallow arched
 * roof; a stair and lift tower at the mall's Fifth and Pine corner down to the sidewalk; T-piers
 * on the sidewalk carrying the beams and the east platform; the shopfront of the mall behind the
 * west platform; WESTLAKE CENTER lettered along Fifth Avenue and toward Pine Street.
 *
 * Frame (footprint.json): +X runs north-north-west along Fifth Avenue (121.78 degrees
 * counterclockwise from east, the mapped station's long side, OSM way 333355312), +Z runs
 * east-north-east toward the street; the origin is the west beam's buffer stop on the sidewalk,
 * y = 0 at the region DEM there (36.37 m above sea level).
 *
 * The mapped mall front (OSM way 36869314) stands 1.73 m from the west track, so the west platform
 * lies inside the mall's outline: the placement's building cutout removes the mall there (and the
 * mapped station strip 333355312), and this model closes the opening with a shopfront below the
 * platform and the mall's shopfront wall behind it.
 *
 * Shared engine contract: the host draws the guideway beams (0.90 x 1.50 m, top = running surface)
 * on the mapped track lines and a buffer block at each end; this model carries them on piers whose
 * caps sit at beam top - 1.50, and keeps the train envelope clear (1.60 m either side of a track
 * centreline from beam top - 1.30 to beam top + 3.40). Platforms stand at beam top + 0.95 with edges
 * 1.60 m from the track centrelines. Stairs lean their risers back 45 degrees (rise 0.164 m, going
 * 0.30 m) so the walker's 50 degree slope limit climbs them.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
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
/** The concourse's south side and the west platform's back (the mall behind it). */
const SOUTH = -4.6;
const BACK = -4.6;
const EAST_WIDTH = 2.0;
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
/** Arched roof over the platforms: edges at platform + 3.6, crown 1.0 m higher. */
const ROOF = { x0: SOUTH, x1: 46.9, z0: -5.0, z1: 6.55, rise: 1.0, thick: 0.15, segments: 10 };
const ROOF_EDGE = PLATFORM + 3.6;

const col = {
  concrete: rgb('c8c3b8'),
  girder: rgb('bbb6ab'),
  deck: rgb('b1aca2'),
  stair: rgb('bdb8ad'),
  edge: rgb('e2b32c'),
  steel: rgb('5f6d6b'),
  frame: rgb('56625f'),
  roof: rgb('cbced0'),
  soffit: rgb('dad8d2'),
  panel: rgb('d2ccbf'),
  glass: rgb('d6e6ea'),
  shop: rgb('8a9db0'),
  door: rgb('b6babd'),
  letter: rgb('f2eee4'),
  band: rgb('2f3a3d'),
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
 * The walkable platform level: the tower's top floor and upper landing, the end concourse, the
 * west platform and the east platform in one U-shaped floor, open along both tracks and across
 * the slot past the buffers, less the lift shaft. Also the portal's area.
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
  at(eastOuter, SOUTH),
  [SOUTH, TOWER.z1],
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
// Roof: a shallow arch across the platforms; the tower has a flat roof.

/** Top of the arched roof at z. */
function archTop(z) {
  const c = (ROOF.z0 + ROOF.z1) / 2,
    h = (ROOF.z1 - ROOF.z0) / 2;
  const t = (z - c) / h;
  return ROOF_EDGE + ROOF.rise * (1 - t * t);
}
const soffitAt = (z) => archTop(z) - ROOF.thick;
const archZ = (i) => ROOF.z0 + ((ROOF.z1 - ROOF.z0) * i) / ROOF.segments;

function roof(out) {
  for (let i = 0; i < ROOF.segments; i++) {
    const [za, zb] = [archZ(i), archZ(i + 1)];
    const [ya, yb] = [archTop(za), archTop(zb)];
    const [x0, x1, t] = [ROOF.x0, ROOF.x1, ROOF.thick];
    quadToward(
      out,
      'roof',
      [x0, ya, za],
      [x1, ya, za],
      [x1, yb, zb],
      [x0, yb, zb],
      col.roof,
      [0, 1, 0],
    );
    quadToward(
      out,
      'steel',
      [x0, ya - t, za],
      [x1, ya - t, za],
      [x1, yb - t, zb],
      [x0, yb - t, zb],
      col.soffit,
      [0, -1, 0],
    );
    for (const [x, hint] of [
      [x0, -1],
      [x1, 1],
    ])
      quadToward(
        out,
        'steel',
        [x, ya - t, za],
        [x, yb - t, zb],
        [x, yb, zb],
        [x, ya, za],
        col.frame,
        [hint, 0, 0],
      );
  }
  for (const [z, hint] of [
    [ROOF.z0, -1],
    [ROOF.z1, 1],
  ])
    quadToward(
      out,
      'steel',
      [ROOF.x0, ROOF_EDGE - ROOF.thick, z],
      [ROOF.x1, ROOF_EDGE - ROOF.thick, z],
      [ROOF.x1, ROOF_EDGE, z],
      [ROOF.x0, ROOF_EDGE, z],
      col.frame,
      [0, 0, hint],
    );
  // Arched ribs under the soffit at the piers and the ends, on posts in the walls.
  for (const x of [SOUTH + 0.1, ...BENTS.filter((b) => b < NORTH_END), NORTH_END - 0.1]) {
    const z0 = BACK + 0.15,
      z1 = zAt(eastOuter, x) - 0.12;
    const n = 8;
    for (let i = 0; i < n; i++) {
      const za = z0 + ((z1 - z0) * i) / n,
        zb = z0 + ((z1 - z0) * (i + 1)) / n;
      beam(
        out,
        'steel',
        [x, soffitAt(za) - 0.17, za],
        [x, soffitAt(zb) - 0.17, zb],
        0.16,
        0.34,
        col.frame,
      );
    }
    for (const z of [z0, z1])
      abox(
        out,
        'steel',
        [x - 0.1, PLATFORM, z - 0.12],
        [x + 0.1, soffitAt(z), z + 0.12],
        col.frame,
        {
          bottom: false,
        },
      );
  }
  // The tower's flat roof, and the lettered fascia along Fifth Avenue and toward Pine Street.
  abox(
    out,
    'steel',
    [TOWER.x0 - 0.2, ROOF_EDGE, TOWER.z0 - 0.2],
    [TOWER.x1 + 0.1, ROOF_EDGE + 0.3, TOWER.z1 + 0.2],
    col.roof,
  );
  const street = facade([21.15, ROOF.z1 + 0.15], [1, 0]);
  fbox(
    out,
    'trim',
    street,
    ROOF.x0 - 21.15,
    ROOF.x1 - 21.15,
    ROOF_EDGE - 0.85,
    ROOF_EDGE + 0.02,
    -0.15,
    0,
    col.band,
    {
      bottom: true,
    },
  );
  lettering(out, 'trim', street, 'WESTLAKE CENTER', ROOF_EDGE - 0.72, 0.6, 0.012, col.letter);
  const pine = facade([TOWER.x0 - 0.17, (TOWER.z0 + TOWER.z1) / 2], [0, 1]);
  fbox(out, 'trim', pine, -4.15, 4.15, ROOF_EDGE - 1.05, ROOF_EDGE - 0.15, -0.15, 0, col.band, {
    bottom: true,
  });
  lettering(out, 'trim', pine, 'WESTLAKE CENTER', ROOF_EDGE - 0.83, 0.46, 0.012, col.letter);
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
  // The east platform's girder, and the concourse's cross girders on posts on the sidewalk.
  const girderY = PLATFORM - 0.55;
  beam(
    out,
    'steel',
    [SLOT_END, girderY, eastCentre(SLOT_END)],
    [NORTH_END, girderY, eastCentre(NORTH_END)],
    0.36,
    0.5,
    col.steel,
  );
  for (const x of [SOUTH + 0.3, -2.5]) {
    beam(
      out,
      'steel',
      [x, girderY, zAt(MALL_FRONT, x)],
      [x, girderY, zAt(eastOuter, x) - 0.1],
      0.4,
      0.5,
      col.steel,
    );
    abox(out, 'steel', [x - 0.22, -3.0, 0.38], [x + 0.22, girderY, 0.82], col.steel, {
      bottom: false,
    });
  }
  // The mall front under the west platform: a shopfront band at street level, panels above.
  const F = facade(MALL_FRONT[0], [
    MALL_FRONT[1][0] - MALL_FRONT[0][0],
    MALL_FRONT[1][1] - MALL_FRONT[0][1],
  ]);
  const u = (x) => (x - MALL_FRONT[0][0]) / F.along[0];
  const [u0, u1] = [u(SOUTH), u(46.6)];
  fbox(out, 'panel', F, u0, u1, -0.6, PLATFORM - 0.3, -0.25, 0, col.panel);
  fbox(out, 'shop', F, u0 + 0.4, u1 - 0.4, 0.45, 3.9, 0, 0.03, col.shop);
  for (let x = SOUTH + 0.4; x <= 46.3; x += 3.2)
    fbox(out, 'trim', F, u(x) - 0.06, u(x) + 0.06, 0.4, 3.95, 0, 0.08, col.band);
  fbox(out, 'trim', F, u0 + 0.3, u1 - 0.3, 3.9, 4.1, 0, 0.12, col.band);
}

/**
 * T-piers on the sidewalk between the beams: a column, and a cap under both beams (its top at
 * their underside) reaching out under the east platform, whose posts it carries.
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
    const reach = platform ? eastCentre(x) + 0.35 : ze + 1.0;
    abox(
      out,
      'concrete',
      [x - 0.45, BEAM_BOTTOM - 0.9, zw - 1.0],
      [x + 0.45, BEAM_BOTTOM, reach],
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
    if (platform) {
      const zc = eastCentre(x);
      abox(
        out,
        'steel',
        [x - 0.15, BEAM_BOTTOM, zc - 0.15],
        [x + 0.15, PLATFORM - 0.3, zc + 0.15],
        col.steel,
        {
          bottom: false,
        },
      );
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Enclosure: glass walls with steel mullions, the mall's shopfront behind the west platform.

/** A clear wall from a to b ([x, z]) between y0 and the roof's soffit, mullions every ~2.5 m. */
function glassWall(out, a, b, y0, top = (z) => soffitAt(z)) {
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
  // Street side of the east platform, its north end and the concourse's south side.
  glassWall(out, at(eastOuter, SOUTH), at(eastOuter, NORTH_END), y);
  glassWall(out, [NORTH_END, zAt(eastEdge, NORTH_END) + 0.05], at(eastOuter, NORTH_END), y);
  glassWall(out, [SOUTH, TOWER.z1], [SOUTH, zAt(eastOuter, SOUTH)], y);
  // The west platform's north end, toward the mall's remaining front.
  glassWall(out, [NORTH_END, BACK], [NORTH_END, zAt(westEdge, NORTH_END) - 0.05], y);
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
  const top = soffitAt(BACK + 0.1);
  fbox(out, 'panel', back, 0, length, y, top, -0.1, 0, col.panel);
  fbox(out, 'shop', back, 0.3, length - 0.3, y + 0.4, y + 3.0, 0, 0.03, col.shop);
  fbox(out, 'trim', back, 0.2, length - 0.2, y + 3.0, y + 3.15, 0, 0.1, col.band);
  for (let u = 0.3; u <= length - 0.3; u += 3.0)
    fbox(out, 'trim', back, u - 0.05, u + 0.05, y + 0.4, y + 3.0, 0, 0.07, col.band);
  for (const x of [3.0, 15.0, 27.0, 39.0]) {
    const u = x - SOUTH;
    fbox(out, 'trim', back, u - 1.35, u + 1.35, y, y + 2.55, 0.03, 0.12, col.band);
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
  const top = ROOF_EDGE;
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
  C: [
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ],
  E: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.5],
      [0.8, 0.5],
    ],
    [
      [0, 0],
      [1, 0],
    ],
  ],
  K: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [1, 1],
      [0, 0.42],
    ],
    [
      [0.32, 0.6],
      [1, 0],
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
  S: [
    [
      [1, 1],
      [0, 1],
    ],
    [
      [0, 1],
      [0, 0.5],
    ],
    [
      [0, 0.5],
      [1, 0.5],
    ],
    [
      [1, 0.5],
      [1, 0],
    ],
    [
      [1, 0],
      [0, 0],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  W: [
    [
      [0, 1],
      [0.22, 0],
    ],
    [
      [0.22, 0],
      [0.5, 0.62],
    ],
    [
      [0.5, 0.62],
      [0.78, 0],
    ],
    [
      [0.78, 0],
      [1, 1],
    ],
  ],
};

/** `text` in strokes on facade F, centred on u = 0, letters `height` tall from `y0`, `d` proud. */
function lettering(out, slot, F, text, y0, height, d, color) {
  const width = height * 0.72,
    pitch = height * 1.12,
    stroke = height * 0.1;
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

/** The master: platform level and mall front, piers, roof, enclosure and the corner tower. */
export function buildWestlakeStation(out) {
  platformLevel(out);
  piers(out);
  roof(out);
  enclosure(out);
  tower(out);
}
