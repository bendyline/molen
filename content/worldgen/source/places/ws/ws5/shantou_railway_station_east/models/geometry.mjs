/**
 * Shantou Railway Station, East Hall (2024): a hall over the tracks between two drop-off decks, under
 * one broad roof whose front sweeps out to raised corners. Plan and heights were measured on five open
 * aerial photographs that share one camera fit (see geometry-review.md); the published 23 m of the
 * front columns and the mapped platforms check the scale.
 */
import {
  beam,
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  prism,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.84 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.15 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark blue-grey station glazing',
    roughness: 0.39,
    metallic: 0.12,
  },
};

const WHITE = rgb('e4e6e4');
const PALE = rgb('cfd2cf');
const SOFFIT = rgb('b4b8b8');
const ROOF = rgb('b0b8bf');
const ROOF_EAST = rgb('b9c0c6');
const SHADE = rgb('4b5257');
const GROOVE = rgb('4e565b');
const CONCRETE = rgb('b9bab4');
const ROADWAY = rgb('8b8d8b');
const WEST_WALL = rgb('c3c8b6');
const POST = rgb('d2d6d6');
const RED = rgb('b1262a');
const GLASS = ['39454f', '404d57', '35414b', '45525c'].map(rgb);

/** The hall is symmetric about this line of the model frame (+X north, +Z east). */
const C = -4;
const DECK = 9.5;
/** Column grid of the front. */
const GRID = 12;
const WALL_X = 106;
const FRONT_Z = 104;
const WEST_Z = -96;
const COLUMN_Z = 118.3;
const COLUMN_TOP = 32.5;
const SIDE_TOP = 29.5;
const LIP = 1.2;
/** Half of the roof's edge from the south-west or north-west corner to the front corner. */
const EDGE = {
  west: [120, 37, -103],
  kink: [122, 37.6, 62],
  wing: [131.5, 38.6, 81],
  front: [131.5, 38.6, 129.2],
};
const CROWN = 5.4;

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A triangle turned toward `toward`; a sliver without area is left out. */
function face(out, slot, points, toward, color) {
  const [a, b, c] = points;
  if (far(a, b) < 1e-4 || far(b, c) < 1e-4 || far(a, c) < 1e-4) return;
  const n = normalFor(a, b, c);
  if (!n.every(Number.isFinite)) return;
  const turned = dot(n, toward) < 0;
  out.addTriangle(
    slot,
    'palette:#ffffff',
    turned ? [a, c, b] : points,
    turned ? n.map((v) => -v) : n,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
/** A four-sided sheet, split along its shorter diagonal. */
function sheet(out, slot, [a, b, c, d], toward, color) {
  if (far(a, c) <= far(b, d)) {
    face(out, slot, [a, b, c], toward, color);
    face(out, slot, [a, c, d], toward, color);
  } else {
    face(out, slot, [a, b, d], toward, color);
    face(out, slot, [b, c, d], toward, color);
  }
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Points of the roof's edge on one side, with the two outer corners rounded at the near levels. */
function sideEdge(detail) {
  const { west, kink, wing, front } = EDGE;
  if (detail < 2) return [west, kink, wing, front];
  const turn = [mix(kink, wing, 0.72), mix(wing, front, 0.12)];
  const bend = mix(mix(turn[0], wing, 0.5), mix(wing, turn[1], 0.5), 0.5);
  return [
    west,
    kink,
    turn[0],
    bend,
    turn[1],
    [131.5, 38.6, 124.6],
    [130.2, 38.6, 127.8],
    [127, 38.6, 129.2],
  ];
}
/** Where the sloping soffit meets the wall head or the column line, for a point of the edge. */
function soffitFoot([x, , z]) {
  if (z <= 62) return [WALL_X, SIDE_TOP, Math.max(z, WEST_Z)];
  if (z < 81) {
    const t = (z - 62) / 19;
    return [WALL_X + 13.5 * t, SIDE_TOP + (COLUMN_TOP - SIDE_TOP) * t, z];
  }
  return [Math.min(x, 119.5), COLUMN_TOP, Math.min(z, COLUMN_Z + 1.2)];
}

/** Height of the roof west of the step; `u` runs from edge to edge. */
const westHeight = (u, z) => {
  const t = (z - EDGE.west[2]) / (EDGE.kink[2] - EDGE.west[2]);
  return EDGE.west[1] + (EDGE.kink[1] - EDGE.west[1]) * t + CROWN * (1 - u * u);
};
const westHalf = (z) =>
  EDGE.west[0] +
  ((EDGE.kink[0] - EDGE.west[0]) * (z - EDGE.west[2])) / (EDGE.kink[2] - EDGE.west[2]);

function roofTop(out, detail) {
  const up = [0, 1, 0];
  const count = [6, 10, 16, 24][detail];
  const spread = Array.from({ length: count + 1 }, (_, i) => (2 * i) / count - 1);
  const rim = detail > 1 ? [-1, -0.965, ...spread.slice(1, -1), 0.965, 1] : spread;
  const { kink, wing, front } = EDGE;
  const step = (u) => [C + u * kink[0], westHeight(u, kink[2]) + 1.1 * (1 - u * u), kink[2]];
  // The eastern roof keeps the arch of the step up to a curved crease and falls from there to the eave.
  const crease = (u) => [
    C + u * (kink[0] + (front[0] - kink[0]) * u * u),
    front[1] + (CROWN + 0.1) * (1 - u * u),
    kink[2] + (front[2] - kink[2]) * u * u,
  ];
  const eave = (u) => [C + u * front[0], front[1], front[2]];
  for (let i = 1; i < rim.length; i++) {
    const [p, q] = [rim[i - 1], rim[i]];
    const west = (u, z) => [C + u * westHalf(z), westHeight(u, z), z];
    const color = Math.abs(p + q) > 1.95 && detail > 1 ? WHITE : ROOF;
    sheet(
      out,
      'roof',
      [west(p, EDGE.west[2]), west(q, EDGE.west[2]), west(q, kink[2]), west(p, kink[2])],
      up,
      color,
    );
    sheet(out, 'frame', [west(p, kink[2]), west(q, kink[2]), step(q), step(p)], [0, 0, -1], SHADE);
    sheet(out, 'roof', [step(p), step(q), crease(q), crease(p)], up, ROOF_EAST);
    if (detail > 1) {
      const strip = (u) => {
        const t = Math.max(0, 1 - 3.4 / Math.max(3.4, front[2] - crease(u)[2]));
        return mix(crease(u), eave(u), t);
      };
      sheet(out, 'roof', [crease(p), crease(q), strip(q), strip(p)], up, ROOF_EAST);
      sheet(out, 'roof', [strip(p), strip(q), eave(q), eave(p)], up, WHITE);
    } else sheet(out, 'roof', [crease(p), crease(q), eave(q), eave(p)], up, ROOF_EAST);
  }
  for (const s of [-1, 1]) {
    const at = ([x, y, z]) => [C + s * x, y, z];
    const edge = sideEdge(detail);
    // The white wing between the kink and the front corner.
    if (detail < 2) face(out, 'roof', [at(kink), at(wing), at(front)], up, WHITE);
    else
      for (let i = 2; i < edge.length; i++)
        face(out, 'roof', [at(kink), at(edge[i - 1]), at(edge[i])], up, WHITE);
  }
}

function eaves(out, detail) {
  const edge = sideEdge(detail);
  for (const s of [-1, 1]) {
    const at = ([x, y, z], drop = 0) => [C + s * x, y - drop, z];
    for (let i = 1; i < edge.length; i++) {
      const [a, b] = [edge[i - 1], edge[i]];
      const outward = [s * (b[2] - a[2]), 0, a[0] - b[0]];
      const [e, f] = [soffitFoot(a), soffitFoot(b)];
      sheet(out, 'frame', [at(a), at(b), at(b, LIP), at(a, LIP)], outward, WHITE);
      sheet(out, 'frame', [at(a, LIP), at(b, LIP), at(f), at(e)], [0, -1, 0], SOFFIT);
    }
    // Level soffit over the open corner, and its short rise at the end of the side wall.
    const y = COLUMN_TOP;
    const flat = [
      [WALL_X, y, 81],
      [119.5, y, 81],
      [119.5, y, COLUMN_Z + 1.2],
      [WALL_X, y, COLUMN_Z + 1.2],
    ];
    sheet(
      out,
      'frame',
      flat.map((p) => at(p)),
      [0, -1, 0],
      SOFFIT,
    );
    face(
      out,
      'frame',
      [at([WALL_X, SIDE_TOP, 62]), at([119.5, y, 81]), at([WALL_X, y, 81])],
      [0, -1, 0],
      SOFFIT,
    );
  }
  const last = edge.at(-1);
  const foot = soffitFoot(last);
  const across = (z, y, half) => [
    [C - half, y, z],
    [C + half, y, z],
  ];
  const [lipTop, lipLow] = [last[1], last[1] - LIP];
  sheet(
    out,
    'frame',
    [...across(last[2], lipTop, last[0]), ...across(last[2], lipLow, last[0]).reverse()],
    [0, 0, 1],
    WHITE,
  );
  // The sloping soffit of the front, cut lengthwise by two shadow gaps.
  const cuts = detail > 1 ? [0, 0.26, 0.29, 0.39, 0.42, 1] : [0, 1];
  for (let i = 1; i < cuts.length; i++) {
    const row = (t) => {
      const [x, y, z] = mix(foot, [last[0], lipLow, last[2]], t);
      return across(z, y, x);
    };
    const gap = cuts[i] - cuts[i - 1] < 0.05;
    sheet(
      out,
      'frame',
      [...row(cuts[i - 1]), ...row(cuts[i]).reverse()],
      [0, -1, 0],
      gap ? SHADE : SOFFIT,
    );
  }
  sheet(
    out,
    'frame',
    [...across(FRONT_Z - 1, COLUMN_TOP, WALL_X), ...across(foot[2], COLUMN_TOP, WALL_X).reverse()],
    [0, -1, 0],
    SOFFIT,
  );
}

/** The west end: an open truss under the arched edge, with white upright panels over the southern half. */
function westEnd(out, detail) {
  const count = [4, 8, 12, 24][detail];
  const z = EDGE.west[2];
  const west = [0, 0, -1];
  for (let i = 0; i < count; i++) {
    const [p, q] = [i, i + 1].map((n) => (2 * n) / count - 1);
    const top = (u, drop = 0) => [C + u * EDGE.west[0], westHeight(u, z) - drop, z];
    const foot = (u) => [C + u * WALL_X, SIDE_TOP, WEST_Z];
    sheet(out, 'frame', [top(p), top(q), top(q, LIP), top(p, LIP)], west, WHITE);
    sheet(out, 'frame', [top(p, LIP), top(q, LIP), foot(q), foot(p)], [0, -1, -1], SHADE);
    if (detail > 1 && i >= count / 2) {
      const zig = (u, down) => (down ? mix(top(u, LIP), foot(u), 0.94) : top(u, LIP));
      const out1 = [zig(p, i % 2), zig(q, (i + 1) % 2)].map(([x, y, zz]) => [
        x,
        y - 0.1,
        zz - 0.25,
      ]);
      beam(out, 'frame', out1[0], out1[1], 0.35, 0.35, PALE);
    }
  }
  const fins = [6, 8, 26, 26][detail];
  for (let i = 0; i < fins; i++) {
    const x = -104 + (i * 108) / fins;
    const width = 58 / fins;
    const high = westHeight(x / EDGE.west[0], z) - LIP - 0.2;
    if (detail) box(out, 'frame', [C + x, 30.2, z + 0.4], [C + x + width, high, z + 1], WHITE);
    else {
      const [a, b] = [C + x, C + x + width];
      const ring = [
        [a, 30.2, z + 0.4],
        [b, 30.2, z + 0.4],
        [b, high, z + 0.4],
        [a, high, z + 0.4],
      ];
      sheet(out, 'frame', ring, west, WHITE);
    }
  }
  box(
    out,
    'wall',
    [C - WALL_X + 5, 12.4, WEST_Z - 0.6],
    [C + WALL_X - 5, SIDE_TOP, WEST_Z],
    WEST_WALL,
  );
}

/** Raised lens-shaped roof lights in three staggered rows, each in a white curb. */
function roofLights(out, detail) {
  const lens = [
    [10, -5],
    [10, 5],
    [3.5, 16.5],
    [-3.5, 16.5],
    [-10, 5],
    [-10, -5],
    [-3.5, -16.5],
    [3.5, -16.5],
  ];
  const places = [-22, 22].flatMap((x) => [-82, -25, 32].map((z) => [x, z]));
  places.push([0, -53.5], [0, 3.5]);
  for (const [x, z] of places) {
    const ground = westHeight(x / 121, z);
    if (!detail) {
      const plain = [
        [C + x, z - 15],
        [C + x + 9, z],
        [C + x, z + 15],
        [C + x - 9, z],
      ];
      prism(out, 'roof', plain, ground - 0.6, ground + 2.2, SOFFIT);
      continue;
    }
    const ring = (grow) =>
      lens.map(([u, v]) => [C + x + u * (1 + grow / 10), z + v * (1 + grow / 16.5)]);
    prism(out, 'frame', ring(2.2), ground - 0.8, ground + 0.55, WHITE);
    prism(out, 'glass', ring(0), ground - 0.8, ground + 1.9, GLASS[2]);
    prism(out, 'roof', ring(0.7), ground + 1.9, ground + 2.4, ROOF_EAST);
  }
}

/** Upright line of a wall that bends forward under the roof: [distance from the wall, height]. */
function wave(detail, foot, head, reach) {
  const bend = head - reach * 0.92;
  const steps = [1, 2, 4, 6][detail];
  const line = [
    [0, foot],
    [0, bend],
  ];
  for (let i = 1; i <= steps; i++) {
    const angle = (i / steps) * (Math.PI / 2);
    line.push([reach * (1 - Math.cos(angle)), bend + (head - bend) * Math.sin(angle)]);
  }
  return line;
}
/**
 * A white pier of the "tide" front: `place` turns [along, height, forward] into model coordinates.
 * Four grooves run up its face and bend forward with it into the soffit.
 */
function pier(out, detail, place, along, width, foot, head, reach, grooves, wallHead = head) {
  const line = wave(detail, foot, head, reach);
  // The glazing runs on behind the bent head.
  if (grooves)
    sheet(
      out,
      'glass',
      [
        place([along - width / 2, foot, 0]),
        place([along + width / 2, foot, 0]),
        place([along + width / 2, wallHead, 0]),
        place([along - width / 2, wallHead, 0]),
      ],
      place([0, 0, 1], true),
      GLASS[1],
    );
  const parts = detail > 1 ? grooves + 1 : 1;
  const gap = detail > 1 && grooves ? 0.46 : 0;
  const strip = (width - gap * (parts - 1)) / parts;
  for (let i = 1; i < line.length; i++) {
    const [[f0, y0], [f1, y1]] = [line[i - 1], line[i]];
    const rise = [y1 - y0, f1 - f0];
    const toward = place([0, -rise[1], rise[0]], true);
    const cell = (a, b, depth, color) =>
      sheet(
        out,
        'frame',
        [
          place([along + a, y0, f0 + depth]),
          place([along + b, y0, f0 + depth]),
          place([along + b, y1, f1 + depth]),
          place([along + a, y1, f1 + depth]),
        ],
        toward,
        color,
      );
    if (gap) cell(-width / 2 + 0.1, width / 2 - 0.1, 0.1, GROOVE);
    for (let k = 0; k < parts; k++) {
      const a = -width / 2 + k * (strip + gap);
      cell(a, a + strip, 0.75, WHITE);
      for (const [edge, turn] of [
        [a, -1],
        [a + strip, 1],
      ])
        sheet(
          out,
          'frame',
          [
            place([along + edge, y0, f0]),
            place([along + edge, y1, f1]),
            place([along + edge, y1, f1 + 0.75]),
            place([along + edge, y0, f0 + 0.75]),
          ],
          place([turn, 0, 0], true),
          WHITE,
        );
    }
  }
}

/** Dark glazing with thin posts and rails, in the same [along, height, forward] frame. */
function curtain(out, detail, place, a, b, y0, y1, step, rails) {
  const count = detail > 1 ? Math.max(1, Math.round((b - a) / step)) : 1;
  const toward = place([0, 0, 1], true);
  const strip = (u0, u1, v0, v1, forward, slot, color) =>
    sheet(
      out,
      slot,
      [
        place([u0, v0, forward]),
        place([u1, v0, forward]),
        place([u1, v1, forward]),
        place([u0, v1, forward]),
      ],
      toward,
      color,
    );
  for (let i = 0; i < count; i++) {
    const [u0, u1] = [i, i + 1].map((n) => a + ((b - a) * n) / count);
    strip(u0, u1, y0, y1, 0, 'glass', GLASS[(i * 3 + Math.round(Math.abs(a))) % 4]);
    if (detail > 2 && i) strip(u0 - 0.09, u0 + 0.09, y0, y1, 0.12, 'frame', POST);
  }
  if (detail > 2)
    for (let k = 1; k <= rails; k++) {
      const y = y0 + ((y1 - y0) * k) / (rails + 1);
      strip(a, b, y - 0.08, y + 0.08, 0.17, 'frame', SOFFIT);
    }
}

function walls(out, detail) {
  // The front, along X.
  const front = ([u, y, f], direction) => (direction ? [u, y, f] : [C + u, y, FRONT_Z + f]);
  const tides = [48, 60, 72, 84];
  curtain(out, detail, front, -44, 44, DECK, COLUMN_TOP, 2.57, 5);
  for (const s of [-1, 1]) {
    for (const x of tides) {
      pier(out, detail, front, s * x, 7.4, DECK, COLUMN_TOP, 8.5, 4);
      const [a, b] = [s * (x + 3.5), s * (x + 8.5)].sort((p, q) => p - q);
      if (x < 84) curtain(out, detail, front, a, b, DECK, COLUMN_TOP, 2.5, 5);
    }
    // The corner room: a white wall over the gallery with glazing above and below it.
    const [a, b] = [s * 87.5, s * WALL_X].sort((p, q) => p - q);
    curtain(out, detail, front, a, b, DECK, COLUMN_TOP, 3.1, 5);
    box(out, 'frame', [C + a, 15.8, FRONT_Z], [C + b, 24.4, FRONT_Z + 0.5], WHITE);
  }
  for (let k = 0; k < 8; k++) {
    const x = (k - 3.5) * 10.29;
    if (!detail) {
      const [a, b, z] = [C + x - 1.7, C + x + 1.7, FRONT_Z + 0.8];
      const ring = [
        [a, DECK, z],
        [b, DECK, z],
        [b, COLUMN_TOP, z],
        [a, COLUMN_TOP, z],
      ];
      sheet(out, 'frame', ring, [0, 0, 1], WHITE);
    } else if (detail === 1) pier(out, detail, front, x, 2.6, DECK, COLUMN_TOP, 6.5, 0);
    else
      for (const dx of [-1.08, 1.08])
        pier(out, detail, front, x + dx, 0.62, DECK, COLUMN_TOP, 6.5, 0);
  }
  // The two long sides, along Z.
  const rows = [
    [-80, 7.4],
    [-24.5, 7.4],
    [31, 7.6],
    [75, 10.4],
  ];
  for (const s of [-1, 1]) {
    const side = ([u, y, f], direction) =>
      direction ? [s * f, y, u] : [C + s * (WALL_X + f), y, u];
    // The heads end where the soffit is five meters out from the wall.
    const head = (z) => (z > 62 ? COLUMN_TOP - 0.4 : SIDE_TOP + 2.2);
    let from = WEST_Z;
    for (const [z, width] of rows) {
      curtain(out, detail, side, from, z - width / 2, DECK, SIDE_TOP, 3.4, 5);
      pier(out, detail, side, z, width, DECK, head(z), 5, 4, SIDE_TOP);
      from = z + width / 2;
    }
    curtain(out, detail, side, from, FRONT_Z, DECK, COLUMN_TOP, 3.4, 5);
    // Upper corner between the side glazing's head and the raised soffit of the open corner.
    face(
      out,
      'frame',
      [
        [C + s * WALL_X, SIDE_TOP, 62],
        [C + s * WALL_X, COLUMN_TOP, 81],
        [C + s * WALL_X, SIDE_TOP, 81],
      ],
      [s, 0, 0],
      SOFFIT,
    );
    // Shelter along the drop-off.
    const [x0, x1] = [s * (WALL_X + 1.5), s * (WALL_X + 12)].sort((p, q) => p - q);
    box(out, 'frame', [C + x0, 14.7, -84], [C + x1, 15.1, 62], WHITE);
    if (detail > 1)
      for (let z = -78; z <= 58; z += 17)
        beam(
          out,
          'frame',
          [C + s * (WALL_X + 10.6), DECK - 0.3, z],
          [C + s * (WALL_X + 10.6), 14.8, z],
          0.4,
          0.4,
          POST,
        );
  }
}

function columns(out, detail) {
  const sides = [4, 5, 8, 14][detail];
  const at = [];
  for (const s of [-1, 1]) {
    for (let k = 4; k <= 10; k++) at.push([s * k * GRID, COLUMN_Z]);
    at.push([s * 120, COLUMN_Z - 16.9], [s * 120, COLUMN_Z - 33.8]);
  }
  for (const [x, z] of at) {
    tube(out, 'frame', [C + x, DECK - 0.1, z], [C + x, COLUMN_TOP + 0.05, z], 0.98, WHITE, sides);
    if (detail > 2)
      tube(out, 'frame', [C + x, DECK - 0.1, z], [C + x, DECK + 0.5, z], 1.12, PALE, sides);
  }
}

/** Decks, the gallery with its stairs, and the arrivals floor below the front terrace. */
function base(out, detail) {
  const low = DECK - 1.2;
  box(out, 'wall', [C - WALL_X, low, WEST_Z - 4], [C + WALL_X, DECK, FRONT_Z], CONCRETE);
  box(out, 'wall', [C - 43, low, FRONT_Z], [C + 43, DECK, 117], CONCRETE);
  // Floor behind the west glazing band.
  sheet(
    out,
    'glass',
    [
      [C - WALL_X + 5, DECK, WEST_Z],
      [C + WALL_X - 5, DECK, WEST_Z],
      [C + WALL_X - 5, 12.4, WEST_Z],
      [C - WALL_X + 5, 12.4, WEST_Z],
    ],
    [0, 0, -1],
    GLASS[0],
  );
  for (const s of [-1, 1]) {
    const x = (v) => C + s * v;
    const turn = (ring) => (s > 0 ? ring : [...ring].reverse());
    const slab = [
      [x(43), FRONT_Z],
      [x(122.5), FRONT_Z],
      [x(122.5), 132.5],
      [x(48), 132.5],
      [x(43), 117],
    ];
    prism(out, 'wall', turn(slab), low, DECK, CONCRETE);
    const [e0, e1] = [x(WALL_X), x(122.5)].sort((p, q) => p - q);
    box(out, 'wall', [e0, low, 75], [e1, DECK, FRONT_Z], CONCRETE);
    // Closed corner strips of the west end beside the blank wall.
    const [w0, w1] = [x(WALL_X - 5), x(WALL_X)].sort((p, q) => p - q);
    box(out, 'frame', [w0, DECK, WEST_Z - 0.3], [w1, SIDE_TOP, WEST_Z], SHADE);
    // Drop-off deck on the mapped outline; the mapped bridge roads lie on it.
    const outer = s < 0 ? -168.5 : 169.7;
    const [d0, d1] = [outer, x(WALL_X)].sort((p, q) => p - q);
    const until = s < 0 ? 75 : 70;
    box(out, 'wall', [d0, 7.9, -128.6], [d1, 9.2, until], ROADWAY);
    const [r0, r1] = [outer, outer - s * 0.45].sort((p, q) => p - q);
    if (detail) box(out, 'wall', [r0, 9.2, -128.6], [r1, 10.3, until], WHITE);
    // Gallery and stairs at the corner of the front.
    const [g0, g1] = [x(68), x(WALL_X)].sort((p, q) => p - q);
    if (detail) box(out, 'wall', [g0, 14.7, FRONT_Z + 0.6], [g1, 15.8, FRONT_Z + 4], WHITE);
    if (detail > 1) {
      beam(out, 'wall', [x(75), DECK + 0.1, 110], [x(92.5), 15.3, 110], 0.7, 3.4, PALE);
      for (const z of [108.4, 111.6])
        beam(out, 'glass', [x(75), DECK + 1.2, z], [x(92.5), 16.4, z], 1.1, 0.08, GLASS[3]);
      box(
        out,
        'wall',
        [Math.min(x(92), x(97)), 14.7, 108],
        [Math.max(x(92), x(97)), 15.6, 111.7],
        WHITE,
      );
      beam(
        out,
        'glass',
        [x(68), 16.4, FRONT_Z + 3.9],
        [x(92), 16.4, FRONT_Z + 3.9],
        1.1,
        0.08,
        GLASS[3],
      );
      beam(
        out,
        'glass',
        [x(48.4), DECK + 0.6, 132.2],
        [x(122.3), DECK + 0.6, 132.2],
        1.1,
        0.08,
        GLASS[3],
      );
    }
    // Arrivals floor under the terrace: a white front with shadow lines and one recess.
    const [a0, a1] = [x(48.5), x(121)].sort((p, q) => p - q);
    box(out, 'wall', [a0, -4, 66], [a1, low, 131.4], WHITE);
    if (detail) {
      const [o0, o1] = [x(60), x(76)].sort((p, q) => p - q);
      box(out, 'glass', [o0, 0.8, 131.4], [o1, 4.2, 131.55], GLASS[0]);
    }
    if (detail > 1)
      for (const y of [5.7, 6.35, 7])
        box(out, 'frame', [a0 + 1, y, 131.4], [a1, y + 0.2, 131.5], SHADE);
  }
  box(out, 'wall', [C - 48.5, -4, 66], [C + 48.5, low, 109], WHITE);
  // Public exit in the middle, on the paved apron.
  box(out, 'wall', [C - 48.5, -2.4, 109], [C + 48.5, 0.58, 129.1], CONCRETE);
  box(out, 'wall', [C - 48.5, -2.4, 129.1], [C + 48.5, 0.94, 130.1], PALE);
  const exit = ([u, y, f], direction) => (direction ? [u, y, f] : [C + u, y, 109.15 + f]);
  curtain(out, detail, exit, -46, 46, 0.6, 6.6, 3.3, 1);
  if (detail)
    for (const x of [-34, -11.4, 11.4, 34])
      tube(
        out,
        'frame',
        [C + x, 0.5, 115],
        [C + x, low + 0.05, 115],
        0.65,
        WHITE,
        [4, 4, 6, 10][detail],
      );
}

/** Supports of the decks, on the mapped platforms between the tracks. */
function supports(out, detail) {
  if (!detail) return;
  const platforms = [-91.5, -59, -32.5, -10.5, 7.5, 41];
  const step = detail > 1 ? 24 : 48;
  const line = [];
  for (let x = -96; x <= 96; x += step) line.push(C + x);
  line.push(-162, -130, 126, 163);
  for (const x of line)
    for (const z of platforms) {
      if (detail > 1)
        tube(out, 'wall', [x, -5.5, z], [x, 8.35, z], 0.8, CONCRETE, detail > 2 ? 8 : 5);
      else box(out, 'wall', [x - 0.8, -5.5, z - 0.8], [x + 0.8, 8.35, z + 0.8], CONCRETE);
    }
}

const stroke = (text) => text.split(' ').map((p) => p.split(',').map(Number));
const SIGN = [
  // 汕
  [
    '.06,.9 .2,.76',
    '.03,.6 .17,.48',
    '.04,.08 .2,.36',
    '.32,.6 .32,.14 .92,.14 .92,.62',
    '.62,.95 .62,.14',
  ],
  // 頭
  [
    '.04,.92 .42,.92',
    '.1,.78 .38,.78 .38,.56 .1,.56 .1,.78',
    '.14,.46 .2,.28',
    '.36,.46 .29,.28',
    '.02,.16 .46,.22',
    '.52,.93 .98,.93',
    '.75,.93 .71,.8',
    '.58,.78 .92,.78 .92,.28 .58,.28 .58,.78',
    '.58,.62 .92,.62',
    '.58,.45 .92,.45',
    '.66,.26 .5,.03',
    '.83,.26 .98,.03',
  ],
  // 站
  [
    '.16,.94 .24,.82',
    '.04,.72 .44,.72',
    '.12,.6 .18,.3',
    '.36,.62 .28,.28',
    '.02,.18 .46,.28',
    '.66,.95 .66,.48',
    '.66,.73 .97,.73',
    '.52,.47 .94,.47 .94,.06 .52,.06 .52,.47',
  ],
];
/** The three red characters of the station's name on their steel frames above the front eave. */
function sign(out, detail) {
  if (!detail) return;
  const [z, foot, high, wide] = [125.8, 44.3, 5.5, 5.1];
  for (const [i, glyph] of SIGN.entries()) {
    const x = C - 17.2 + i * 17.5 - wide / 2;
    for (const line of glyph)
      beamPath(
        out,
        'frame',
        stroke(line).map(([u, v]) => [x + wide * u, foot + high * v, z]),
        detail > 1 ? 0.5 : 0.62,
        0.4,
        RED,
        line.split(' ')[0] === line.split(' ').at(-1),
      );
    if (detail < 2) continue;
    for (const u of [0.4, wide - 0.4]) {
      const post = [x + u, 0, z - 0.7];
      beam(
        out,
        'frame',
        [post[0], 38.4, post[2]],
        [post[0], foot + high * 0.8, post[2]],
        0.2,
        0.2,
        SOFFIT,
      );
      beam(
        out,
        'frame',
        [post[0], 39.6, z - 9],
        [post[0], foot + high * 0.7, post[2]],
        0.18,
        0.18,
        SOFFIT,
      );
      beam(out, 'frame', [post[0], 41.6, z - 5.6], [post[0], 41.6, post[2]], 0.16, 0.16, SOFFIT);
    }
    for (const y of [foot - 0.35, foot + high * 0.62])
      beam(out, 'frame', [x, y, z - 0.7], [x + wide, y, z - 0.7], 0.18, 0.18, SOFFIT);
  }
}

function station(out, detail) {
  base(out, detail);
  supports(out, detail);
  walls(out, detail);
  columns(out, detail);
  westEnd(out, detail);
  roofTop(out, detail);
  roofLights(out, detail);
  eaves(out, detail);
  sign(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
