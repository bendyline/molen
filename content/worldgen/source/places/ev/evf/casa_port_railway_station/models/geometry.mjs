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

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.82, metallic: 0 },
  screen: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  glass: {
    localRef: 'palette:#7f9299',
    name: 'clear hall glazing',
    slot: 'window',
    roughness: 0.16,
    metallic: 0.05,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [0.42, 0.52, 0.56, 0.36],
  },
  pane: {
    localRef: 'palette:#ffffff',
    name: 'opaque glazing and skylights',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.05,
  },
};

const WOOD = rgb('5a463b');
const RIB = rgb('96918a');
const EDGE = rgb('55504b');
const LIP = rgb('e2dfd8');
const ROOF = rgb('74767a');
const SKY = rgb('dfe8ea');
const STEEL = rgb('b7b2a8');
const FOOT_COLOR = rgb('d9d1bf');
const LIGHT = rgb('aaa398');
const DARK = rgb('5b5751');
const MULLION = rgb('8c9091');
const TINT = rgb('ffffff');
const WHITE = rgb('e6e6e2');
const LOUVRE = rgb('6f7b7e');
const FLOOR = rgb('8f9192');
const SHOP = rgb('4c4f51');
const WARM = rgb('d8b16a');
const BLOCK = rgb('4a4b4c');

const FOOT = -3.8;
// The columns: five across, eight along, measured in the photograph of 2022 against the mapped width.
const XS = [0, 1, 2, 3, 4].map((k) => -18.9 + 9.45 * k);
const ZS = [0, 1, 2, 3, 4, 5, 6, 7].map((m) => 49.55 - 13.02 * m);
const EDGE_X = 25.5;
const FRONT = 58.5;
const REAR = -48.5;
const LINES_X = [-EDGE_X, ...XS.slice(1).map((x) => x - 4.725), EDGE_X];
const LINES_Z = [FRONT, ...ZS.slice(1).map((z) => z + 6.51), REAR];
const TOP = 10.7;
const SOFFIT = 10.3;
const NECK = 8.3; // where a column divides into eight branches
const EYE = 9.75; // the frame of the skylight that they carry
const HALF = 1.65;
const WEST = -16.8;
const SHOPS = 6;
const EAST = 17.4;
const SOUTH = 47.4;
const NORTH = -42.6;

/** A square column on the ground that divides into eight branches under its skylight. */
function tree(out, x, z, detail) {
  const n = [4, 6, 8][detail];
  const ring = (y, r) =>
    Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) / n) * Math.PI * 2;
      return [x + r * Math.sin(t), y, z + r * Math.cos(t)];
    });
  const skin = (low, high, slot, color) =>
    low.forEach((p, i) => {
      const j = (i + 1) % n;
      const mid = [(p[0] + low[j][0]) / 2 - x, 0, (p[2] + low[j][2]) / 2 - z];
      face(out, slot, [p, low[j], high[j], high[i]], mid, color);
    });
  if (detail) skin(ring(-0.2, 0.42), ring(2.1, 0.3), 'concrete', FOOT_COLOR);
  skin(ring(detail ? 2.1 : -0.2, 0.29), ring(NECK, 0.23), 'steel', STEEL);
  const ends = [-1, 0, 1].flatMap((u) => [-1, 0, 1].map((v) => [u, v])).filter(([u, v]) => u || v);
  if (detail > 1) {
    for (const [u, v] of ends)
      bar(
        out,
        'steel',
        [x + u * 0.12, NECK - 0.35, z + v * 0.12],
        [x + u * HALF, EYE + 0.06, z + v * HALF],
        0.17,
        0.17,
        STEEL,
      );
  } else if (detail) {
    // Four flat arms stand for the eight branches.
    for (const [u, v] of ends.filter(([a, b]) => a && b)) {
      const s = [u, 0, -v];
      const a = [x, NECK - 0.3, z];
      const b = [x + u * HALF, EYE, z + v * HALF];
      for (const way of [-1, 1]) {
        const side = s.map((c) => c * 0.11);
        face(
          out,
          'steel',
          [
            [a[0] - side[0], a[1], a[2] - side[2]],
            [a[0] + side[0], a[1], a[2] + side[2]],
            [b[0] + side[0], b[1], b[2] + side[2]],
            [b[0] - side[0], b[1], b[2] - side[2]],
          ],
          [u * way, -way, v * way],
          STEEL,
        );
      }
    }
  }
}

/** One bay of the ceiling: timber planes fall from the edges of the bay to the skylight over the column. */
function bay(out, k, m, detail) {
  const [x0, x1, z1, z0] = [LINES_X[k], LINES_X[k + 1], LINES_Z[m], LINES_Z[m + 1]];
  const [x, z] = [XS[k], ZS[m]];
  const outer = [
    [x0, SOFFIT, z0],
    [x1, SOFFIT, z0],
    [x1, SOFFIT, z1],
    [x0, SOFFIT, z1],
  ];
  const inner = [
    [x - HALF, EYE, z - HALF],
    [x + HALF, EYE, z - HALF],
    [x + HALF, EYE, z + HALF],
    [x - HALF, EYE, z + HALF],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'wood', [outer[i], outer[j], inner[j], inner[i]], [0, -1, 0], WOOD);
    if (detail > 1) {
      const ribs = [
        [outer[i], inner[i]],
        [
          outer[i].map((c, n) => (c + outer[j][n]) / 2),
          inner[i].map((c, n) => (c + inner[j][n]) / 2),
        ],
      ];
      for (const [a, b] of ribs) {
        const d = normalize([b[0] - a[0], 0, b[2] - a[2]]);
        const s = [-d[2] * 0.07, 0, d[0] * 0.07];
        const at = (p, w) => [p[0] + s[0] * w, p[1] - 0.05, p[2] + s[2] * w];
        face(out, 'steel', [at(a, -1), at(b, -1), at(b, 1), at(a, 1)], [0, -1, 0], RIB);
      }
    }
  }
  if (!detail) return;
  face(
    out,
    'pane',
    inner.map((p) => [p[0], EYE + 0.01, p[2]]),
    [0, -1, 0],
    SKY,
  );
  const s = HALF - 0.05;
  if (detail > 1) {
    walls(
      out,
      'steel',
      [
        [x - s, z - s],
        [x + s, z - s],
        [x + s, z + s],
        [x - s, z + s],
      ],
      TOP - 0.02,
      TOP + 0.35,
      RIB,
    );
    cap(
      out,
      'pane',
      [
        [x - s, z - s],
        [x + s, z - s],
        [x + s, z + s],
        [x - s, z + s],
      ],
      TOP + 0.35,
      1,
      SKY,
    );
  } else
    cap(
      out,
      'pane',
      [
        [x - s, z - s],
        [x + s, z - s],
        [x + s, z + s],
        [x - s, z + s],
      ],
      TOP + 0.12,
      1,
      SKY,
    );
}

/** The patterned concrete screen on the city side, and the glass above and behind it. */
function screen(out, detail) {
  const [low, high] = [0.15, 7.3];
  const at = (z, y, d = 0) => [WEST - d, y, z];
  const plate = (d, way, color) =>
    face(
      out,
      'screen',
      [at(SOUTH, low, d), at(NORTH, low, d), at(NORTH, high, d), at(SOUTH, high, d)],
      [way, 0, 0],
      color,
    );
  plate(0, -1, detail > 1 ? DARK : LIGHT.map((c, i) => (c + DARK[i]) / 2));
  plate(-0.2, 1, DARK);
  face(
    out,
    'screen',
    [at(SOUTH, low), at(SOUTH, low, -0.2), at(SOUTH, high, -0.2), at(SOUTH, high)],
    [0, 0, 1],
    LIGHT,
  );
  face(
    out,
    'screen',
    [at(SOUTH, high), at(NORTH, high), at(NORTH, high, -0.2), at(SOUTH, high, -0.2)],
    [0, 1, 0],
    LIGHT,
  );
  if (detail < 2) return;
  const rows = 6;
  const columns = 75;
  const [h, w] = [(high - low) / rows, (SOUTH - NORTH) / columns];
  const line = (a, b, t, d) => {
    const [dz, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dz, dy);
    const [sz, sy] = [((-dy / l) * t) / 2, ((dz / l) * t) / 2];
    face(
      out,
      'screen',
      [
        at(a[0] - sz, a[1] - sy, d),
        at(b[0] - sz, b[1] - sy, d),
        at(b[0] + sz, b[1] + sy, d),
        at(a[0] + sz, a[1] + sy, d),
      ],
      [-1, 0, 0],
      LIGHT,
    );
  };
  for (let r = 0; r <= rows; r++) line([SOUTH, low + r * h], [NORTH, low + r * h], 0.12, 0.05);
  for (let c = 0; c <= columns; c++) line([SOUTH - c * w, low], [SOUTH - c * w, high], 0.1, 0.05);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      const [z, y] = [SOUTH - (c + 0.5) * w, low + (r + 0.5) * h];
      // An eight-pointed star of two crossed squares fills each panel.
      const q = [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ].map(([u, v]) => [z + (u * w) / 2, y + (v * h) / 2]);
      const s = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([u, v]) => [z + u * w * 0.3, y + v * h * 0.3]);
      q.forEach((p, i) => line(p, q[(i + 1) % 4], 0.09, 0.05));
      s.forEach((p, i) => line(p, s[(i + 1) % 4], 0.09, 0.07));
    }
}

function glazing(out, detail) {
  const pane = (a, b, y0, y1, toward) =>
    face(
      out,
      detail ? 'glass' : 'pane',
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], y1, b[1]],
        [a[0], y1, a[1]],
      ],
      toward,
      detail ? TINT : LOUVRE,
    );
  pane([WEST, SOUTH], [SHOPS, SOUTH], 0.1, 10, [0, 0, 1]);
  pane([WEST + 0.3, SOUTH], [WEST + 0.3, NORTH], detail ? 7.2 : 7, 10, [-1, 0, 0]);
  pane([WEST, NORTH], [EAST, NORTH], 0.1, 10, [0, 0, -1]);
  pane([EAST, -2], [EAST, NORTH], 0.1, 10, [1, 0, 0]);
  if (!detail) return;
  const grid = (a, b, toward, stepU, stepY, y0 = 0.1) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const at = (s, y, d) => [a[0] + u[0] * s + toward[0] * d, y, a[1] + u[1] * s + toward[2] * d];
    const strip = (s0, s1, l0, l1) =>
      face(
        out,
        'steel',
        [at(s0, l0, 0.06), at(s1, l0, 0.06), at(s1, l1, 0.06), at(s0, l1, 0.06)],
        toward,
        MULLION,
      );
    const n = Math.round(length / stepU);
    for (let i = 0; i <= n; i++) {
      const s = (i / n) * length;
      strip(s - 0.05, s + 0.05, y0, 10);
    }
    const rows = Math.round((10 - y0) / stepY);
    for (let j = 1; j <= rows; j++) {
      const y = y0 + (j / rows) * (10 - y0);
      strip(0, length, y - 0.045, y + 0.045);
    }
  };
  const [u, y] = detail > 1 ? [1.6, 0.76] : [4, 1.65];
  grid([WEST, SOUTH], [SHOPS, SOUTH], [0, 0, 1], u, y);
  grid([WEST + 0.3, SOUTH], [WEST + 0.3, NORTH], [-1, 0, 0], detail > 1 ? 3.3 : 9, 0.95, 7.2);
  grid([WEST, NORTH], [EAST, NORTH], [0, 0, -1], u * 2, y * 2);
  grid([EAST, -2], [EAST, NORTH], [1, 0, 0], u * 2, y * 2);
}

/** Shops and offices under the east half of the roof, behind white louvres. */
function shops(out, detail) {
  const plan = [
    [SHOPS, -2],
    [SHOPS, SOUTH - 0.2],
    [EAST, SOUTH - 0.2],
    [EAST, -2],
  ];
  walls(out, 'pane', plan, 0, 9.9, LOUVRE);
  if (!detail) return;
  const rows = detail > 1 ? 22 : 9;
  const t = detail > 1 ? 0.2 : 0.55;
  for (let i = 0; i < rows; i++) {
    const y = 1.2 + (i / (rows - 1)) * 8.4;
    const d = 0.18;
    face(
      out,
      'steel',
      [
        [SHOPS, y - t / 2, SOUTH + d],
        [EAST + d, y - t / 2, SOUTH + d],
        [EAST + d, y + t / 2, SOUTH + d],
        [SHOPS, y + t / 2, SOUTH + d],
      ],
      [0, 0, 1],
      WHITE,
    );
    face(
      out,
      'steel',
      [
        [EAST + d, y - t / 2, SOUTH + d],
        [EAST + d, y - t / 2, -2],
        [EAST + d, y + t / 2, -2],
        [EAST + d, y + t / 2, SOUTH + d],
      ],
      [1, 0, 0],
      WHITE,
    );
  }
  // The row of shops inside the hall, one floor high, and the gallery over it.
  box(out, 'steel', [SHOPS - 6.5, 0, NORTH + 6], [SHOPS - 0.05, 4.2, SOUTH - 12], SHOP);
  box(out, 'steel', [SHOPS - 7.4, 4.2, NORTH + 5], [SHOPS - 0.05, 4.6, SOUTH - 11], WHITE);
  if (detail > 1)
    for (let i = 0; i < 9; i++) {
      const z = SOUTH - 15 - i * 8;
      face(
        out,
        'pane',
        [
          [SHOPS - 6.56, 0.5, z],
          [SHOPS - 6.56, 0.5, z - 6],
          [SHOPS - 6.56, 3.4, z - 6],
          [SHOPS - 6.56, 3.4, z],
        ],
        [-1, 0, 0],
        WARM,
      );
    }
}

function station(out, detail) {
  // The paved floor on its foundation, and the low dark building behind the hall.
  box(out, 'concrete', [-EDGE_X + 3, FOOT, REAR + 2], [EDGE_X - 3, 0.05, FRONT - 3], FLOOR);
  box(out, 'steel', [-20, FOOT, -58.5], [20, 4.1, REAR + 2.01], BLOCK);

  // The roof: a thin dark sheet with a pale lip on the forecourt side.
  const rim = [
    [-EDGE_X, REAR],
    [EDGE_X, REAR],
    [EDGE_X, FRONT],
    [-EDGE_X, FRONT],
  ];
  cap(out, 'roof', rim, TOP, 1, ROOF);
  walls(out, 'steel', rim, SOFFIT, TOP, EDGE);
  if (detail)
    face(
      out,
      'steel',
      [
        [-EDGE_X, TOP - 0.16, FRONT + 0.04],
        [EDGE_X, TOP - 0.16, FRONT + 0.04],
        [EDGE_X, TOP + 0.02, FRONT + 0.04],
        [-EDGE_X, TOP + 0.02, FRONT + 0.04],
      ],
      [0, 0, 1],
      LIP,
    );
  if (!detail) {
    cap(out, 'wood', rim, SOFFIT, -1, WOOD);
    for (const x of XS)
      for (const z of ZS)
        cap(
          out,
          'pane',
          [
            [x - 1.6, z - 1.6],
            [x + 1.6, z - 1.6],
            [x + 1.6, z + 1.6],
            [x - 1.6, z + 1.6],
          ],
          TOP + 0.3,
          1,
          SKY,
        );
  }
  XS.forEach((x, k) => {
    ZS.forEach((z, m) => {
      if (detail) bay(out, k, m, detail);
      const hidden = k === 3 && z > -2;
      if (!hidden && (detail || k === 0 || k === 4 || m === 0)) tree(out, x, z, detail);
    });
  });
  screen(out, detail);
  glazing(out, detail);
  shops(out, detail);
}

export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildMaster = (out) => station(out, 2);
