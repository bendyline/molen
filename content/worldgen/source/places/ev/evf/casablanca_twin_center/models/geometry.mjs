import {
  loft,
  normalize,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const REF = 'palette:#ffffff';
const flat = (p) => [p[0], p[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The unit normal of a polygon (Newell), turned to look the way of `toward`. */
function normalToward(points, toward) {
  const n = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  const unit = normalize(n);
  return dot(unit, toward) < 0 ? unit.map((v) => -v) : unit;
}

/** One convex face that looks the way of `toward`. */
function face(out, slot, points, toward, color) {
  const normal = normalToward(points, toward);
  if (points.length === 4) quad(out, slot, points, normal, color);
  else out.addConvexPolygon(slot, REF, points, normal, flat, color);
}

/** A level or sloping flat over any outline [x, z], concave ones and holes included. */
function cap(out, slot, outline, height, up, color, holes = []) {
  const at = typeof height === 'function' ? height : () => height;
  const corners = [...outline, ...holes.flat()];
  let start = outline.length;
  const starts = holes.map((hole) => {
    start += hole.length;
    return start - hole.length;
  });
  const indices = earcut(corners.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const three = [0, 1, 2].map((k) => {
      const [x, z] = corners[indices[i + k]];
      return [x, at([x, z]), z];
    });
    out.addTriangle(slot, REF, three, normalToward(three, [0, up, 0]), three.map(flat), color);
  }
}

/** Upright walls round an outline [x, z] between two heights, looking out (or in). */
function walls(out, slot, outline, low, high, color, inward = false) {
  const at = (h, p) => (typeof h === 'function' ? h(p) : h);
  const twice = outline.reduce((sum, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return sum + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const side = (twice > 0 ? 1 : -1) * (inward ? -1 : 1);
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length];
    const toward = [(q[1] - p[1]) * side, 0, (p[0] - q[0]) * side];
    face(
      out,
      slot,
      [
        [p[0], at(low, p), p[1]],
        [q[0], at(low, q), q[1]],
        [q[0], at(high, q), q[1]],
        [p[0], at(high, p), p[1]],
      ],
      toward,
      color,
    );
  });
}

/** A straight bar of rectangular section between two points. */
function bar(out, slot, a, b, width, depth, color) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const side = Math.abs(axis[1]) > 0.98 ? [1, 0, 0] : normalize([axis[2], 0, -axis[0]]);
  const up = [
    axis[1] * side[2] - axis[2] * side[1],
    axis[2] * side[0] - axis[0] * side[2],
    axis[0] * side[1] - axis[1] * side[0],
  ];
  const corner = (p, u, v) =>
    p.map((c, i) => c + (side[i] * u * width) / 2 + (up[i] * v * depth) / 2);
  const ring = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  ring.forEach(([u, v], i) => {
    const [s, t] = ring[(i + 1) % 4];
    const toward = side.map((c, k) => c * (u + s) + up[k] * (v + t));
    face(
      out,
      slot,
      [corner(a, u, v), corner(a, s, t), corner(b, s, t), corner(b, u, v)],
      toward,
      color,
    );
  });
  for (const [p, sign] of [
    [a, -1],
    [b, 1],
  ])
    face(
      out,
      slot,
      ring.map(([u, v]) => corner(p, u, v)),
      axis.map((c) => c * sign),
      color,
    );
}

/** Shared surfaces of the center. */
export const surfaces = {
  cladding: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82, metallic: 0 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.08 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'tower glazing',
    roughness: 0.25,
    metallic: 0.12,
  },
};

const CLAD = rgb('e9e2d2');
const REVEAL = rgb('cfc8b8');
const GLAZING = rgb('6b7f8b');
const SPANDREL = rgb('b3bdbb');
const MULLION = rgb('d9d8d0');
const HOLE = rgb('4a4b49');
const DARK = rgb('39444b');
const DECK = rgb('a7a49c');
const BASE = rgb('8f8b83');
const STEEL = rgb('c9cbca');

const DEEP = -5;
const ROOF = 115;
/** Upper edge of the highest storey, and the height of a storey. */
const FIRST = 108.5;
const STOREY = 3.73;
const GROUND = FIRST - 28 * STOREY;

/** Window fields from the top: first and last storey, and whether they join into tall glass. */
const FIELDS = [
  [1, 1],
  [2, 2],
  [3, 4],
  [5, 6],
  [7, 7],
  [8, 13, 'tall'],
  [14, 14],
  [15, 20, 'tall'],
  [21, 21],
  [22, 27, 'tall'],
  [28, 28],
];
/** Five window columns as shares of the width of a front. */
const COLUMNS = [0, 1, 2, 3, 4].map((k) => [0.199 + k * 0.1285, 0.293 + k * 0.1285]);

/** The mapped corners of both towers, metres east and south of the anchor, from the northwest clockwise. */
const EAST = [
  [7.5, -18.2],
  [35.3, -14.5],
  [31.1, 15.9],
  [3.3, 12.1],
];
const WEST = [
  [-41.5, -11.4],
  [-15.2, -14.2],
  [-12.3, 12.8],
  [-38.6, 15.6],
];

/** A front between two corners, left and right as seen from outside. */
function front(left, right) {
  const width = Math.hypot(right[0] - left[0], right[1] - left[1]);
  const along = [(right[0] - left[0]) / width, (right[1] - left[1]) / width];
  const out = [-along[1], along[0]];
  return {
    width,
    out: [out[0], 0, out[1]],
    at: (u, y, d = 0) => [
      left[0] + along[0] * u + out[0] * d,
      y,
      left[1] + along[1] * u + out[1] * d,
    ],
    side: (sign) => [along[0] * sign, 0, along[1] * sign],
  };
}

function sheet(out, slot, f, [u0, u1], [y0, y1], d, color) {
  face(
    out,
    slot,
    [f.at(u0, y0, d), f.at(u1, y0, d), f.at(u1, y1, d), f.at(u0, y1, d)],
    f.out,
    color,
  );
}

/** The four reveals of a window that lies back in the wall. */
function reveals(out, f, [u0, u1], [y0, y1], depth) {
  const piece = (a, b, toward) =>
    face(
      out,
      'cladding',
      [f.at(...a), f.at(...b), f.at(...b, -depth), f.at(...a, -depth)],
      toward,
      REVEAL,
    );
  piece([u0, y0], [u0, y1], f.side(1));
  piece([u1, y0], [u1, y1], f.side(-1));
  piece([u0, y0], [u1, y0], [0, 1, 0]);
  piece([u0, y1], [u1, y1], [0, -1, 0]);
}

/** One front with its window fields. */
function windows(out, f, fine) {
  const w = f.width;
  const depth = 0.4;
  const levels = FIELDS.map(([a, b, tall]) => ({
    y: [FIRST - STOREY * b + 0.35, FIRST - STOREY * (a - 1) - 0.7],
    storeys: [a, b],
    spans: tall ? [COLUMNS[0], [COLUMNS[1][0], COLUMNS[3][1]], COLUMNS[4]] : COLUMNS,
    glass: GLAZING,
  }));
  levels.push({ y: [0.2, GROUND - 0.7], storeys: [0, 0], spans: COLUMNS, glass: DARK });
  let above = ROOF;
  for (const { y, storeys, spans, glass } of levels) {
    sheet(out, 'cladding', f, [0, w], [y[1], above], 0, CLAD);
    above = y[0];
    let left = 0;
    for (const [a, b] of spans.map((s) => s.map((v) => v * w))) {
      sheet(out, 'cladding', f, [left, a], y, 0, CLAD);
      left = b;
      sheet(out, 'glass', f, [a, b], y, -depth, glass);
      if (fine) reveals(out, f, [a, b], y, depth);
      const rows = storeys[1] - storeys[0];
      for (let k = 1; k <= rows; k++) {
        const mid = FIRST - STOREY * (storeys[0] - 1 + k) - 0.15;
        sheet(out, 'frame', f, [a, b], [mid - 0.5, mid + 0.45], -depth + 0.08, SPANDREL);
      }
      if (fine) {
        const panes = Math.round((b - a) / 1.25);
        for (let k = 1; k < panes; k++) {
          const u = a + ((b - a) * k) / panes;
          sheet(out, 'frame', f, [u - 0.05, u + 0.05], y, -depth + 0.14, MULLION);
        }
      }
    }
    sheet(out, 'cladding', f, [left, w], y, 0, CLAD);
  }
  sheet(out, 'cladding', f, [0, w], [0, above], 0, CLAD);
}

/** Rows of small round holes at every floor line, drawn as dark squares. */
function holes(out, f, spans, gap) {
  for (let k = 0; k <= 28; k++) {
    const y = FIRST - STOREY * k - 0.1;
    for (const [a, b] of spans) {
      const n = Math.round((b - a) / gap);
      for (let i = 0; i <= n; i++) {
        const u = a + ((b - a) * i) / n;
        sheet(out, 'glass', f, [u - 0.13, u + 0.13], [y - 0.13, y + 0.13], 0.03, HOLE);
      }
    }
  }
}

/** One tower; `blank` is the front that faces its twin. */
function tower(out, corners, blank, fine) {
  walls(out, 'base', corners, DEEP, 0, BASE);
  // corners run clockwise from the northwest; seen from outside each front runs the other way round
  const fronts = [0, 1, 2, 3].map((i) => front(corners[(i + 1) % 4], corners[i]));
  fronts.forEach((f, i) => {
    if (i === blank) sheet(out, 'cladding', f, [0, f.width], [0, ROOF], 0, CLAD);
    else windows(out, f, fine > 1);
    if (fine > 1) {
      const m = f.width * 0.199;
      holes(
        out,
        f,
        i === blank
          ? [[1, f.width - 1]]
          : [
              [1, m - 0.9],
              [f.width - m + 0.9, f.width - 1],
            ],
        1.15,
      );
    }
    if (fine > 0)
      for (let k = 0; k < 7; k++) {
        const u = f.width * (0.1 + 0.1333 * k);
        face(
          out,
          'glass',
          [f.at(u - 0.55, 112.6, 0.03), f.at(u + 0.55, 112.6, 0.03), f.at(u, 111.2, 0.03)],
          f.out,
          HOLE,
        );
      }
  });
  // parapet and roof
  const middle = [0, 1].map((k) => corners.reduce((s, c) => s + c[k], 0) / 4);
  const shrink = (d) => corners.map((c) => c.map((v, k) => v + Math.sign(middle[k] - v) * d));
  const inner = shrink(0.5);
  corners.forEach((c, i) => {
    const j = (i + 1) % 4;
    face(
      out,
      'cladding',
      [
        [c[0], ROOF, c[1]],
        [corners[j][0], ROOF, corners[j][1]],
        [inner[j][0], ROOF, inner[j][1]],
        [inner[i][0], ROOF, inner[i][1]],
      ],
      [0, 1, 0],
      CLAD,
    );
  });
  walls(out, 'cladding', inner, ROOF - 1.6, ROOF, REVEAL, true);
  cap(out, 'deck', inner, ROOF - 1.6, 1, DECK);
  const plant = shrink(8);
  walls(out, 'cladding', plant, ROOF - 1.6, ROOF + 1.8, REVEAL);
  cap(out, 'deck', plant, ROOF + 1.8, 1, DECK);
}

/** The group of aerials that the photographs show on the west tower. */
function aerials(out) {
  for (const [x, z, h] of [
    [-31, -4, 11],
    [-27.5, -5.5, 6.5],
    [-34, -3, 7],
    [-24, -4.5, 7.5],
  ]) {
    const foot = ROOF + 1.8;
    bar(out, 'frame', [x, foot - 0.2, z], [x, foot + h, z], 0.35, 0.35, STEEL);
    for (let y = 2; y < h; y += 1.6) {
      bar(out, 'frame', [x - 0.9, foot + y, z], [x + 0.9, foot + y, z], 0.16, 0.5, STEEL);
      bar(
        out,
        'frame',
        [x, foot + y + 0.7, z - 0.9],
        [x, foot + y + 0.7, z + 0.9],
        0.16,
        0.5,
        STEEL,
      );
    }
  }
}

/** The mapped shopping center: a wedge of three wings that points south. */
const MALL = [
  [52.4, -7.9],
  [57.6, -5.4],
  [57.6, 1.6],
  [22, 48.4],
  [-0.2, 75.2],
  [-24, 52],
  [-85.5, -10.3],
  [-74.2, -12.3],
  [-29, 33.8],
  [-23.7, 30],
  [-12.8, 41.6],
  [-0.8, 30.5],
  [7.5, 37.4],
  [16.3, 24.4],
  [23.6, 28.3],
];
const MALL_TOP = 17.5;

function mall(out, fine) {
  walls(out, 'base', MALL, DEEP, 0, BASE);
  walls(out, 'cladding', MALL, 0, MALL_TOP, CLAD);
  cap(out, 'deck', MALL, MALL_TOP - 0.02, 1, DECK);
  if (!fine) return;
  // corners run anticlockwise seen on the map, so each edge is a front from its end to its start
  const long = [
    [
      [22, 48.4],
      [57.6, 1.6],
    ],
    [
      [-0.2, 75.2],
      [22, 48.4],
    ],
    [
      [-24, 52],
      [-0.2, 75.2],
    ],
    [
      [-85.5, -10.3],
      [-24, 52],
    ],
  ];
  for (const [left, right] of long) {
    const f = front(left, right);
    const n = Math.floor((f.width - 9) / 4.4);
    const start = (f.width - n * 4.4) / 2;
    for (let k = 0; k < n; k++) {
      const u = start + k * 4.4;
      sheet(out, 'glass', f, [u + 0.4, u + 4], [0.3, 4.2], 0.05, DARK);
      if (f.width > 40 && k > n * 0.3) {
        for (const v of [0.7, 2.9]) {
          sheet(out, 'glass', f, [u + v, u + v + 1.2], [7.6, 12.2], 0.05, DARK);
        }
      }
    }
    sheet(out, 'frame', f, [start - 0.4, start + n * 4.4 + 0.4], [4.45, 4.85], 0.12, REVEAL);
    if (fine > 1)
      for (let u = 1.2; u < f.width - 1; u += 1.15)
        sheet(out, 'glass', f, [u - 0.13, u + 0.13], [13.2, 13.46], 0.05, HOLE);
  }
}

/** Full detail. */
export function buildMaster(out) {
  tower(out, EAST, 3, 2);
  tower(out, WEST, 1, 2);
  aerials(out);
  mall(out, 2);
}

/** The same bodies without reveals, mullions and small holes. */
export function buildDistrict(out) {
  tower(out, EAST, 3, 1);
  tower(out, WEST, 1, 1);
  aerials(out);
  mall(out, 1);
}

/** The outline seen from afar, with the tall glass fields. */
export function buildSkyline(out) {
  for (const [corners, blank] of [
    [EAST, 3],
    [WEST, 1],
  ]) {
    walls(out, 'cladding', corners, DEEP, ROOF, CLAD);
    cap(out, 'deck', corners, ROOF, 1, DECK);
    for (let i = 0; i < 4; i++) {
      if (i === blank) continue;
      const f = front(corners[(i + 1) % 4], corners[i]);
      for (const [a, b] of FIELDS)
        sheet(
          out,
          'glass',
          f,
          [0.2 * f.width, 0.8 * f.width],
          [FIRST - STOREY * b + 0.4, FIRST - STOREY * (a - 1) - 0.7],
          0.12,
          GLAZING,
        );
    }
  }
  walls(out, 'cladding', MALL, DEEP, MALL_TOP, CLAD);
  cap(out, 'deck', MALL, MALL_TOP, 1, DECK);
}
