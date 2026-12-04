/**
 * Seattle Center Monorail station model (the generator next to this file emits it). The 1962
 * terminal of the Alweg line at Seattle Center, between the Armory and MoPOP: three platforms
 * along the two guideway beams that end here at buffer stops (north of the north beam, between the
 * beams, south of the south beam), joined across the west end by a concourse at platform level; a
 * white folded-plate canopy on thin steel columns over the mapped station; a broad stair and a
 * glass lift from the plaza up to the concourse; open concrete bents under the platforms, which
 * also carry the beams; glass guards, benches, a ticket booth at the stair foot and the SEATTLE
 * CENTER sign over the stair head.
 *
 * Frame (footprint.json): +X runs east turned 1.359 degrees counterclockwise, along the mapped
 * station's long side (OSM way 161609433); +Z runs south; the origin is on the mapped Seattle
 * Monorail Concourse, y = 0 at the region DEM there (40.13 m above sea level).
 *
 * Shared engine contract: the host draws the guideway beams (0.90 x 1.50 m, top = running surface)
 * on the mapped track lines and a buffer block at each end; this model carries them on bents whose
 * caps sit at beam top - 1.50, and keeps the train envelope clear (1.60 m either side of a track
 * centreline from beam top - 1.30 to beam top + 3.40). Platforms stand at beam top + 0.95 with their
 * edges 1.60 m from the track centrelines. Stairs lean their risers back 45 degrees (rise 0.158 m,
 * going 0.30 m) so the walker's 50 degree slope limit climbs them.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const round = (value, digits = 2) =>
  Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);

/** The bundle, asset and plan key. */
export const KEY = 'seattle_center_monorail_station';
/** Absolute height of the model origin: the placement's sea-level `elevation`. */
export const ELEVATION = 40.13;
/** The beams' running surface here, world 45.80 m (chosen so the line clears Fifth Avenue). */
export const BEAM_TOP = round(45.8 - ELEVATION);
/** Platform and concourse floor: the train floor, beam top + 0.95. */
export const PLATFORM = round(BEAM_TOP + 0.95);
const BEAM_BOTTOM = BEAM_TOP - 1.5;
/** Platform edges stand 1.60 m from the track centreline they serve (0.5 mm over, so the floor's mm rounding never falls inside). */
const EDGE = 1.6005;

/**
 * Mapped track centrelines from the buffer stop outward (OSM ways 394955906 and 394955955 in the
 * station, continuing as the bridge 4755058), in this frame.
 */
export const NORTH_TRACK = [
  [6.13, -5.23],
  [44.38, -5.33],
  [89.08, -5.68],
];
export const SOUTH_TRACK = [
  [6.7, 4.65],
  [44.62, 1.72],
  [82.54, -1.4],
];

/** Where the platforms end (OSM platforms 333355314, 333355315, 333355317 reach 52.4–53.8). */
const EAST_END = 52.5;
/** The concourse runs from the plaza edge to 1.5 m short of the beam ends (buffer blocks). */
const WEST_EDGE = -6.0;
const SLOT_END = 4.6;
/** Outer edge of the north platform; the south platform is 4.0 m wide along its track. */
const NORTH_OUTER = -11.0;
const SOUTH_WIDTH = 4.0;
/** Bents (cross girders under both beams, columns at the platform centres), x along the station. */
const BENTS = [7.15, 17.5, 27.85, 38.2, 48.55, 56.9];
/**
 * The glass lift at the concourse's north-west corner. Its plaza door faces south, under the
 * concourse onto the mapped concourse plaza (the ground west of it is a mapped wood strip).
 */
const LIFT = { x0: -6.0, x1: -2.8, z0: -11.0, z1: -7.8, ground: -0.72 };
/** The broad stair from the plaza: 3 flights of 14 risers, landings 1.8 m, 6 m wide. */
const STAIR = { half: 3.0, flights: 3, risers: 14, going: 0.3, landing: 1.8, thickness: 0.35 };
const RISE = PLATFORM / (STAIR.flights * STAIR.risers);
/**
 * Each flight ends in a short level tread before its landing, so the landing's edge lies at the
 * walker's feet rather than at the top of a leaning riser (a capsule meeting that edge mid-riser
 * is pushed back as from a wall).
 */
const TOP_TREAD = 0.15;
const FLIGHT_RUN = (STAIR.risers - 1) * STAIR.going + RISE + TOP_TREAD;
const STAIR_LENGTH = STAIR.flights * FLIGHT_RUN + (STAIR.flights - 1) * STAIR.landing;
/** Foot of the stair, on the plaza (the region DEM there is 0.00 m from the origin's). */
const STAIR_FOOT = WEST_EDGE - STAIR_LENGTH;
/** Folded-plate canopy over the mapped station 161609433, with a small overhang. */
const ROOF = {
  x0: -6.8,
  x1: 45.0,
  folds: 16,
  north: -11.6,
  valley: 3.55,
  ridge: 4.05,
  thick: 0.18,
};

const col = {
  concrete: rgb('c9c5bb'),
  girder: rgb('bfbab0'),
  deck: rgb('b3aea3'),
  stair: rgb('bcb7ac'),
  edge: rgb('e2b32c'),
  steel: rgb('e9e6de'),
  soffit: rgb('dcd8cf'),
  roof: rgb('e3e2dd'),
  rail: rgb('6a6e72'),
  glass: rgb('d6e6ea'),
  dark: rgb('8296aa'),
  cab: rgb('9aa0a4'),
  door: rgb('b6babd'),
  sign: rgb('b3342b'),
  letter: rgb('f3efe6'),
  bench: rgb('9c7350'),
  booth: rgb('d8cdb3'),
};

const glassSurface = {
  slot: 'window',
  localRef: 'palette:#eef6f9',
  roughness: 0.08,
  metallic: 0.1,
  alphaMode: 'BLEND',
  baseColorFactor: [1, 1, 1, 0.3],
};
export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  deck: { slot: 'roof', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.1 },
  // Guards and the lift shaft are looked through; authored facing both ways, since walking
  // collision is one-sided, and never smoothed.
  glass: glassSurface,
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.15 },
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

/** Convex solid from two parallel convex faces (same vertex order): every face wound outward. */
function solid(out, slot, lower, upper, color) {
  const all = [...lower, ...upper];
  const centre = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  const outward = (pts) => {
    const mid = [0, 1, 2].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
    return sub(mid, centre);
  };
  const cap = (pts) => {
    const hint = outward(pts);
    fan(
      out,
      slot,
      dot(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])), hint) < 0 ? [...pts].reverse() : pts,
      color,
    );
  };
  cap(lower);
  cap(upper);
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length;
    const side = [lower[i], lower[j], upper[j], upper[i]];
    quadToward(out, slot, ...side, color, outward(side));
  }
}

/** Mitered offset of a polyline ordered along +x; d > 0 moves it toward +z (south). */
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

// Platform edges and the platform centrelines the bents and canopy columns stand on.
const northEdge = offsetLine(NORTH_TRACK, -EDGE);
const northMiddle = offsetLine(NORTH_TRACK, EDGE);
const southMiddle = offsetLine(SOUTH_TRACK, -EDGE);
const southEdge = offsetLine(SOUTH_TRACK, EDGE);
const southOuter = offsetLine(SOUTH_TRACK, EDGE + SOUTH_WIDTH);
const NORTH_BEND = NORTH_TRACK[1][0];
const SOUTH_BEND = SOUTH_TRACK[1][0];
const centre = {
  north: (x) => (zAt(northEdge, x) + NORTH_OUTER) / 2,
  middle: (x) => (zAt(northMiddle, x) + zAt(southMiddle, x)) / 2,
  south: (x) => (zAt(southEdge, x) + zAt(southOuter, x)) / 2,
};

/**
 * The walkable platform level: concourse and three platforms in one comb-shaped floor, open along
 * every track and at the slot ends past the buffers, less the lift shaft. Also the portal's area.
 */
export const PLATFORM_FLOOR = [
  [LIFT.x1, NORTH_OUTER],
  [EAST_END, NORTH_OUTER],
  at(northEdge, EAST_END),
  at(northEdge, NORTH_BEND),
  at(northEdge, SLOT_END),
  at(northMiddle, SLOT_END),
  at(northMiddle, NORTH_BEND),
  at(northMiddle, EAST_END),
  at(southMiddle, EAST_END),
  at(southMiddle, SOUTH_BEND),
  at(southMiddle, SLOT_END),
  at(southEdge, SLOT_END),
  at(southEdge, SOUTH_BEND),
  at(southEdge, EAST_END),
  at(southOuter, EAST_END),
  at(southOuter, SOUTH_BEND),
  at(southOuter, WEST_EDGE),
  [WEST_EDGE, LIFT.z1],
  [LIFT.x1, LIFT.z1],
];

/** The lift's stops: outside its plaza door (south, under the concourse) and its concourse door (east). */
export const PORTAL_STOPS = {
  street: [round((LIFT.x0 + LIFT.x1) / 2), 0, round(LIFT.z1 + 1.2)],
  platform: [round(LIFT.x1 + 1.2), PLATFORM, round((LIFT.z0 + LIFT.z1) / 2)],
};

/** Where the mapped beams run level at BEAM_TOP: both tracks from past the buffers to 5 m beyond the platforms. */
export const GUIDEWAY_OUTLINE = [
  [4.0, round(zAt(NORTH_TRACK, 4.0) - 2.0)],
  [EAST_END + 5, round(zAt(NORTH_TRACK, EAST_END + 5) - 2.0)],
  [EAST_END + 5, round(zAt(SOUTH_TRACK, EAST_END + 5) + 2.0)],
  [4.0, round(zAt(SOUTH_TRACK, 4.0) + 2.0)],
];

// ---------------------------------------------------------------------------------------------
// Platform level, structure and beam bents.

function platformLevel(out) {
  extrude(out, 'concrete', PLATFORM_FLOOR, PLATFORM - 0.3, PLATFORM, col.girder, {
    bottom: true,
    topSlot: 'deck',
    topColor: col.deck,
  });
  // Yellow safety strips along every edge a train stops at.
  const strip = (edge, inner, x0, bend, x1) => {
    for (const [a, b] of [
      [x0, bend],
      [bend, x1],
    ]) {
      const p = [a, b].map((x) => [x, PLATFORM + 0.006, zAt(edge, x)]);
      const q = [a, b].map((x) => [x, PLATFORM + 0.006, zAt(inner, x)]);
      quadToward(out, 'trim', p[0], p[1], q[1], q[0], col.edge, [0, 1, 0]);
    }
  };
  strip(northEdge, offsetLine(NORTH_TRACK, -EDGE - 0.45), SLOT_END, NORTH_BEND, EAST_END);
  strip(northMiddle, offsetLine(NORTH_TRACK, EDGE + 0.45), SLOT_END, NORTH_BEND, EAST_END);
  strip(southMiddle, offsetLine(SOUTH_TRACK, -EDGE - 0.45), SLOT_END, SOUTH_BEND, EAST_END);
  strip(southEdge, offsetLine(SOUTH_TRACK, EDGE + 0.45), SLOT_END, SOUTH_BEND, EAST_END);
  // Edge fascias along the outer platform edges, and girders along each platform under the slab.
  const fascia = 0.55;
  beam(
    out,
    'concrete',
    [WEST_EDGE, PLATFORM - fascia / 2 - 0.15, NORTH_OUTER + 0.12],
    [EAST_END, PLATFORM - fascia / 2 - 0.15, NORTH_OUTER + 0.12],
    0.24,
    fascia,
    col.concrete,
  );
  const southFascia = offsetLine(SOUTH_TRACK, EDGE + SOUTH_WIDTH - 0.12);
  for (const [a, b] of [
    [WEST_EDGE, SOUTH_BEND],
    [SOUTH_BEND, EAST_END],
  ])
    beam(
      out,
      'concrete',
      [a, PLATFORM - fascia / 2 - 0.15, zAt(southFascia, a)],
      [b, PLATFORM - fascia / 2 - 0.15, zAt(southFascia, b)],
      0.24,
      fascia,
      col.concrete,
    );
  const girderY = PLATFORM - 0.3 - 0.25;
  for (const [line, x0] of [
    [centre.north, WEST_EDGE],
    [centre.middle, SLOT_END],
    [centre.south, WEST_EDGE],
  ])
    for (const [a, b] of [
      [x0, 44.5],
      [44.5, EAST_END],
    ])
      beam(out, 'concrete', [a, girderY, line(a)], [b, girderY, line(b)], 0.5, 0.5, col.girder);
  // Concourse cross girders and their columns.
  for (const x of [-5.4, 0.6]) {
    const south = zAt(southOuter, x) - 0.3;
    beam(
      out,
      'concrete',
      [x, girderY, NORTH_OUTER + 0.3],
      [x, girderY, south],
      0.5,
      0.5,
      col.girder,
    );
    const zs = x < 0 ? [-4.4, 4.4, 9.6] : [-9.0, -3.8, 1.2, 5.8, 9.8];
    for (const z of zs) column(out, x, z, PLATFORM - 0.3);
  }
}

/** A square concrete column from below the ground to `top`. */
function column(out, x, z, top, half = 0.25) {
  abox(out, 'concrete', [x - half, -3.0, z - half], [x + half, top, z + half], col.concrete, {
    bottom: false,
  });
}

/**
 * Bents: a cross girder under both beams (its top at the beam's underside), on columns at the
 * platform centres, which run on up to the platform slabs. The last one, past the platforms,
 * carries the beams alone where they leave the station.
 */
function bents(out) {
  for (const x of BENTS) {
    const onPlatforms = x <= EAST_END;
    const zs = onPlatforms
      ? [centre.north(x), centre.middle(x), centre.south(x)]
      : [
          zAt(NORTH_TRACK, x) - 2.4,
          (zAt(NORTH_TRACK, x) + zAt(SOUTH_TRACK, x)) / 2,
          zAt(SOUTH_TRACK, x) + 2.4,
        ];
    const top = onPlatforms ? PLATFORM - 0.3 : BEAM_BOTTOM;
    for (const z of zs) column(out, x, z, top, 0.28);
    abox(
      out,
      'concrete',
      [x - 0.35, BEAM_BOTTOM - 0.85, zs[0] - 0.45],
      [x + 0.35, BEAM_BOTTOM, zs[2] + 0.45],
      col.girder,
    );
    // Bearing plinths under each beam.
    for (const track of [NORTH_TRACK, SOUTH_TRACK]) {
      const z = zAt(track, x);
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
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Canopy: a white folded plate on thin round steel columns.

const foldX = (i) => ROOF.x0 + ((ROOF.x1 - ROOF.x0) * i) / ROOF.folds;
const foldY = (i) => PLATFORM + (i % 2 === 0 ? ROOF.valley : ROOF.ridge);
/** The roof's south edge follows the mapped station's slanted south side, 0.5 m out. */
const roofSouth = (x) => 7.97 + (44.67 - x) * (4.04 / 50.02) + 0.5;
/** Underside of the canopy at x. */
function soffitAt(x) {
  const t = ((x - ROOF.x0) / (ROOF.x1 - ROOF.x0)) * ROOF.folds;
  const i = Math.min(ROOF.folds - 1, Math.max(0, Math.floor(t)));
  return foldY(i) + (foldY(i + 1) - foldY(i)) * (t - i) - ROOF.thick;
}

function canopy(out) {
  for (let i = 0; i < ROOF.folds; i++) {
    const xa = foldX(i),
      xb = foldX(i + 1),
      ya = foldY(i),
      yb = foldY(i + 1),
      t = ROOF.thick;
    const n = ROOF.north,
      sa = roofSouth(xa),
      sb = roofSouth(xb);
    quadToward(
      out,
      'roof',
      [xa, ya, n],
      [xb, yb, n],
      [xb, yb, sb],
      [xa, ya, sa],
      col.roof,
      [0, 1, 0],
    );
    quadToward(
      out,
      'steel',
      [xa, ya - t, n],
      [xb, yb - t, n],
      [xb, yb - t, sb],
      [xa, ya - t, sa],
      col.soffit,
      [0, -1, 0],
    );
    quadToward(
      out,
      'steel',
      [xa, ya - t, n],
      [xb, yb - t, n],
      [xb, yb, n],
      [xa, ya, n],
      col.steel,
      [0, 0, -1],
    );
    quadToward(
      out,
      'steel',
      [xa, ya - t, sa],
      [xb, yb - t, sb],
      [xb, yb, sb],
      [xa, ya, sa],
      col.steel,
      [0.08, 0, 1],
    );
  }
  for (const [i, hint] of [
    [0, -1],
    [ROOF.folds, 1],
  ]) {
    const x = foldX(i),
      y = foldY(i);
    quadToward(
      out,
      'steel',
      [x, y - ROOF.thick, ROOF.north],
      [x, y - ROOF.thick, roofSouth(x)],
      [x, y, roofSouth(x)],
      [x, y, ROOF.north],
      col.steel,
      [hint, 0, 0],
    );
  }
  // Thin round columns on the platforms at the bents, and three on the concourse.
  const post = (x, z) =>
    lathe(
      out,
      'steel',
      [x, z],
      [
        [PLATFORM, 0.13, 0.13],
        [soffitAt(x) + 0.05, 0.13, 0.13],
      ],
      8,
      col.steel,
      { capTop: false },
    );
  for (const x of [7.15, 17.5, 27.85, 38.2, 44.0])
    for (const z of [centre.north(x), centre.middle(x), centre.south(x)]) post(x, z);
  for (const z of [-9.0, 0.0, 8.0]) post(1.0, z);
}

// ---------------------------------------------------------------------------------------------
// Guards: clear glass between a steel shoe and top rail, with posts.

function guard(out, a, b, y, height = 1.1) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const p = (u, h) => F.P(u, h, 0);
  const y0 = y + 0.08,
    y1 = y + height - 0.08;
  quad4(out, 'glass', p(0, y0), p(length, y0), p(length, y1), p(0, y1), col.glass);
  quad4(out, 'glass', p(0, y0), p(0, y1), p(length, y1), p(length, y0), col.glass);
  fbox(out, 'trim', F, 0, length, y1, y + height, -0.05, 0.05, col.rail, { bottom: true });
  fbox(out, 'trim', F, 0, length, y, y0, -0.05, 0.05, col.rail);
  const n = Math.max(1, Math.round(length / 2.5));
  for (let i = 0; i <= n; i++) {
    const u = Math.min(length - 0.04, Math.max(0.04, (length * i) / n));
    fbox(out, 'trim', F, u - 0.04, u + 0.04, y0, y1, -0.04, 0.04, col.rail);
  }
}

function guards(out) {
  const y = PLATFORM;
  const inset = 0.06;
  // North outer edge, from the lift to the platform end; the south outer edge, west to east.
  guard(out, [LIFT.x1, NORTH_OUTER + inset], [EAST_END - inset, NORTH_OUTER + inset], y);
  const southIn = offsetLine(SOUTH_TRACK, EDGE + SOUTH_WIDTH - inset);
  guard(
    out,
    [WEST_EDGE + inset, zAt(southIn, WEST_EDGE + inset)],
    [SOUTH_BEND, zAt(southIn, SOUTH_BEND)],
    y,
  );
  guard(
    out,
    [SOUTH_BEND, zAt(southIn, SOUTH_BEND)],
    [EAST_END - inset, zAt(southIn, EAST_END - inset)],
    y,
  );
  // Platform ends.
  const end = EAST_END - inset;
  guard(out, [end, NORTH_OUTER + inset], [end, zAt(northEdge, end)], y);
  guard(out, [end, zAt(northMiddle, end)], [end, zAt(southMiddle, end)], y);
  guard(out, [end, zAt(southEdge, end)], [end, zAt(southIn, end)], y);
  // Across the two track slots past the buffers.
  const slot = SLOT_END - inset;
  guard(out, [slot, zAt(northEdge, SLOT_END)], [slot, zAt(northMiddle, SLOT_END)], y);
  guard(out, [slot, zAt(southMiddle, SLOT_END)], [slot, zAt(southEdge, SLOT_END)], y);
  // Plaza edge of the concourse, either side of the stair head.
  const west = WEST_EDGE + inset;
  guard(out, [west, LIFT.z1], [west, -STAIR.half - 0.25], y);
  guard(out, [west, STAIR.half + 0.25], [west, zAt(southIn, west)], y);
}

// ---------------------------------------------------------------------------------------------
// The broad stair from the plaza (west) up to the concourse.

/**
 * One flight rising along +x from (x0, y0): 45-degree leaning risers and level treads across
 * z in [-half, half], with its soffit from `soffitStart` below the first riser.
 */
function flight(out, x0, y0, soffitStart) {
  const { half, risers, going, thickness } = STAIR;
  let x = x0,
    y = y0;
  const profile = [[x, y]];
  for (let k = 0; k < risers; k++) {
    x += RISE;
    y = y0 + (k + 1) * RISE;
    profile.push([x, y]);
    if (k < risers - 1) {
      x = x0 + (k + 1) * going;
      profile.push([x, y]);
    }
  }
  profile.push([x + TOP_TREAD, y]);
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[xa, ya], [xb, yb]] = [profile[i], profile[i + 1]];
    quadToward(
      out,
      'deck',
      [xa, ya, -half],
      [xb, yb, -half],
      [xb, yb, half],
      [xa, ya, half],
      ya === yb ? col.stair : col.concrete,
      [-(yb - ya), xb - xa, 0],
    );
  }
  const x1 = x0 + FLIGHT_RUN,
    y1 = y0 + risers * RISE;
  quadToward(
    out,
    'concrete',
    [x0, soffitStart, -half],
    [x1, y1 - thickness, -half],
    [x1, y1 - thickness, half],
    [x0, soffitStart, half],
    col.concrete,
    [y1 - thickness - soffitStart, -(x1 - x0), 0],
  );
  // Solid parapets either side: from the soffit to 1.0 m over the nosings.
  const top0 = y0 + RISE * (1 - RISE / going) + 1.0,
    top1 = y1 + 1.0;
  for (const [l0, l1] of [
    [-half - 0.25, -half],
    [half, half + 0.25],
  ]) {
    const face = (l) => [
      [x0, soffitStart, l],
      [x1, y1 - thickness, l],
      [x1, top1, l],
      [x0, top0, l],
    ];
    solid(out, 'concrete', face(l0), face(l1), col.concrete);
  }
}

function stair(out) {
  const { half, flights, landing, thickness } = STAIR;
  // A ramped toe meets the plaza wherever the drawn ground lies within 0.6 m of the DEM.
  quadToward(
    out,
    'deck',
    [STAIR_FOOT - 1.3, -0.65, -half],
    [STAIR_FOOT, 0, -half],
    [STAIR_FOOT, 0, half],
    [STAIR_FOOT - 1.3, -0.65, half],
    col.stair,
    [-0.65, 1.3, 0],
  );
  let x = STAIR_FOOT;
  for (let f = 0; f < flights; f++) {
    const y0 = f * STAIR.risers * RISE;
    flight(out, x, y0, f === 0 ? -0.6 : y0 - thickness);
    x += FLIGHT_RUN;
    if (f === flights - 1) break;
    const y = (f + 1) * STAIR.risers * RISE;
    abox(out, 'deck', [x, y - thickness, -half], [x + landing, y, half], col.stair);
    for (const l of [-half - 0.25, half])
      abox(out, 'concrete', [x, y - thickness, l], [x + landing, y + 1.0, l + 0.25], col.concrete);
    for (const l of [-2.2, 2.2]) column(out, x + landing / 2, l, y - thickness, 0.2);
    x += landing;
  }
}

// ---------------------------------------------------------------------------------------------
// The glass lift at the concourse's north-west corner, its doors on the plaza (west) and the
// concourse (east), and its car parked at the bottom.

function lift(out) {
  const { x0, x1, z0, z1, ground } = LIFT;
  const top = soffitAt(x0) + 0.05;
  const zc = (z0 + z1) / 2;
  for (const [x, z] of [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ])
    abox(out, 'steel', [x - 0.1, ground - 0.3, z - 0.1], [x + 0.1, top, z + 0.1], col.steel, {
      bottom: false,
    });
  // Clear walls, both ways, on all four sides.
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4];
    const p = (q, y) => [q[0], y, q[1]];
    quad4(out, 'glass', p(a, ground), p(b, ground), p(b, top), p(a, top), col.glass);
    quad4(out, 'glass', p(a, ground), p(a, top), p(b, top), p(b, ground), col.glass);
  }
  // Floor bands at the two levels and a machine head under the roof.
  abox(out, 'steel', [x0, ground - 0.3, z0], [x1, ground + 0.02, z1], col.cab);
  abox(
    out,
    'steel',
    [x0 - 0.02, PLATFORM - 0.35, z0 - 0.02],
    [x1 + 0.02, PLATFORM - 0.05, z1 + 0.02],
    col.steel,
  );
  abox(out, 'steel', [x0 - 0.02, top - 0.9, z0 - 0.02], [x1 + 0.02, top, z1 + 0.02], col.steel);
  // The car, parked at the plaza.
  abox(
    out,
    'steel',
    [x0 + 0.35, ground + 0.02, z0 + 0.35],
    [x1 - 0.35, ground + 2.4, z1 - 0.35],
    col.cab,
  );
  // Door frames and closed leaves, proud of the glass on both faces.
  for (const [F, y] of [
    [facade([(x0 + x1) / 2, z1], [1, 0]), ground],
    [facade([x1, zc], [0, -1]), PLATFORM],
  ]) {
    fbox(out, 'trim', F, -0.75, 0.75, y + 2.1, y + 2.3, -0.08, 0.08, col.rail, { bottom: true });
    for (const u of [-0.75, 0.75])
      fbox(out, 'trim', F, u - 0.06, u + 0.06, y, y + 2.3, -0.08, 0.08, col.rail);
    fbox(out, 'trim', F, -0.69, 0.69, y + 0.02, y + 2.1, -0.04, 0.04, col.door);
    fbox(out, 'trim', F, -0.01, 0.01, y + 0.02, y + 2.1, 0.04, 0.05, col.rail);
  }
}

// ---------------------------------------------------------------------------------------------
// Furniture: benches, the ticket booth and the sign.

function bench(out, x, z, y) {
  abox(out, 'trim', [x - 1.0, y + 0.4, z - 0.24], [x + 1.0, y + 0.47, z + 0.24], col.bench);
  for (const u of [-0.8, 0.8])
    abox(out, 'trim', [x + u - 0.06, y, z - 0.2], [x + u + 0.06, y + 0.4, z + 0.2], col.rail, {
      bottom: false,
    });
}

function furniture(out) {
  for (const x of [12.3, 22.6, 33.0]) bench(out, x, centre.middle(x), PLATFORM);
  for (const x of [12.3, 33.0]) {
    bench(out, x, NORTH_OUTER + 0.75, PLATFORM);
    bench(out, x, zAt(southOuter, x) - 0.75, PLATFORM);
  }
  // Ticket booth beside the stair foot (the DEM there is 0.21 m above the origin's).
  const [bx0, bx1, bz0, bz1] = [STAIR_FOOT - 2.6, STAIR_FOOT - 0.2, 3.9, 6.3];
  abox(out, 'concrete', [bx0, -0.6, bz0], [bx1, 2.75, bz1], col.booth, { bottom: false });
  abox(out, 'steel', [bx0 - 0.35, 2.75, bz0 - 0.35], [bx1 + 0.35, 2.95, bz1 + 0.35], col.steel);
  // Windows and a counter toward the plaza (west), a window toward the stair foot (north).
  const west = facade([bx0, bz0], [0, 1]);
  fbox(out, 'dark', west, 0.3, bz1 - bz0 - 0.3, 1.05, 2.3, 0, 0.02, col.dark);
  fbox(out, 'trim', west, 0.2, bz1 - bz0 - 0.2, 0.95, 1.05, 0, 0.3, col.rail);
  fbox(
    out,
    'dark',
    facade([bx1, bz0], [-1, 0]),
    0.3,
    bx1 - bx0 - 0.3,
    1.05,
    2.3,
    0,
    0.02,
    col.dark,
  );
  // The sign over the stair head, lettered on both faces.
  const sx = ROOF.x0 + 0.3;
  const y0 = PLATFORM + 2.25,
    y1 = soffitAt(sx) + 0.05;
  abox(out, 'trim', [sx, y0, -6.3], [sx + 0.2, y1, 6.3], col.sign);
  lettering(
    out,
    'trim',
    facade([sx, 0], [0, 1]),
    'SEATTLE CENTER',
    y0 + 0.22,
    0.72,
    0.012,
    col.letter,
  );
  lettering(
    out,
    'trim',
    facade([sx + 0.2, 0], [0, -1]),
    'SEATTLE CENTER',
    y0 + 0.22,
    0.72,
    0.012,
    col.letter,
  );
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

/** The master: platform level, bents, canopy, guards, stair, lift and furniture. */
export function buildSeattleCenterStation(out) {
  platformLevel(out);
  bents(out);
  canopy(out);
  guards(out);
  stair(out);
  lift(out);
  furniture(out);
}
