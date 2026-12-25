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
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.72, metallic: 0.05 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark strip windows',
    slot: 'window',
    roughness: 0.36,
    metallic: 0.05,
  },
};

const CREAM = rgb('e6d2a4');
const WALL = rgb('dcc391');
const SOFFIT = rgb('b69a72');
const RIB = rgb('ecdcb6');
const ROOF = rgb('e9e8e1');
const SEAM = rgb('d3d3cc');
const DARK = rgb('38393a');
const SLAB = rgb('e3d5b4');
const PLINTH = rgb('b9ab93');

const FOOT = -3.6;
const WALL_R = 40.4;
const EAVE_R = 44.2;
const SPRING = 7.4; // where the underside of the stands leaves the wall
const RIM = 11.2;
const EAVE = 16;
const TAU = Math.PI * 2;
const at = (r, y, t) => [r * Math.sin(t), y, r * Math.cos(t)];

// The four mapped entrance canopies: outline in plan, posts and the side they stand on.
const CANOPIES = [
  { t: 0, x: 3.6, half: 7, reach: 50.4 },
  { t: Math.PI / 2, x: -1, half: 7, reach: 52.4 },
  { t: Math.PI, x: -0.8, half: 8, reach: 49.6 },
  { t: -Math.PI / 2, x: 1, half: 7.7, reach: 55.9 },
];

/** A round body from [radius, height] stations. */
function turned(out, slot, stations, sides, color) {
  for (let j = 1; j < stations.length; j++) {
    const [r0, y0] = stations[j - 1];
    const [r1, y1] = stations[j];
    for (let i = 0; i < sides; i++) {
      const [a, b] = [(i / sides) * TAU, ((i + 1) / sides) * TAU];
      const m = (a + b) / 2;
      const rise = y1 - y0;
      const toward = [Math.sin(m) * rise, r0 - r1, Math.cos(m) * rise];
      const ring = [at(r0, y0, a), at(r0, y0, b), at(r1, y1, b), at(r1, y1, a)];
      face(out, slot, r1 < 0.02 ? ring.slice(0, 3) : ring, toward, color);
    }
  }
}

/** The shell of the roof: a shallow dome over the hall. */
const dome = (r) => EAVE + 0.35 + 7.1 * (1 - (r / EAVE_R) ** 2);

function canopy(out, { t, x, half, reach }, detail) {
  const [s, c] = [Math.sin(t), Math.cos(t)];
  const put = ([u, z]) => [u * c + z * s, -u * s + z * c];
  const back = 40;
  const plan = [
    [x - half, back],
    [x + half, back],
    [x + half, reach - 3.8],
    [x + half - 3.9, reach],
    [x - half + 3.9, reach],
    [x - half, reach - 3.8],
  ].map(put);
  cap(out, 'render', plan, 6.1, 1, SLAB);
  cap(out, 'render', plan, 5.15, -1, SOFFIT);
  walls(out, 'render', plan, 5.15, 6.1, SLAB);
  if (!detail) return;
  const posts = [
    [x - half + 0.7, reach - 4.3],
    [x + half - 0.7, reach - 4.3],
    [x - half + 3, reach - 1.5],
    [x + half - 3, reach - 1.5],
  ].map(put);
  for (const [px, pz] of posts)
    box(out, 'render', [px - 0.32, FOOT, pz - 0.32], [px + 0.32, 5.2, pz + 0.32], RIB);
  // The doors behind it.
  const doors = [-0.62, 0, 0.62].map((k) => x + k * half);
  for (const u of doors) {
    const w = half * 0.24;
    const z =
      Math.sqrt((WALL_R + 0.16) ** 2 - Math.max(Math.abs(u - w), Math.abs(u + w)) ** 2) + 0.12;
    const [p, q] = [put([u - w, z]), put([u + w, z])];
    face(
      out,
      'glass',
      [
        [p[0], 0.1, p[1]],
        [q[0], 0.1, q[1]],
        [q[0], 3.4, q[1]],
        [p[0], 3.4, p[1]],
      ],
      [s, 0, c],
      DARK,
    );
  }
}

function hall(out, detail) {
  const n = [28, 40, 80][detail];
  const bays = 40;
  turned(
    out,
    'concrete',
    [
      [42.2, FOOT],
      [42.2, 0.25],
      [WALL_R - 0.2, 0.3],
    ],
    n,
    PLINTH,
  );
  turned(
    out,
    'render',
    [
      [WALL_R, 0.2],
      [WALL_R, SPRING],
      [43.1, RIM],
    ],
    n,
    WALL,
  );
  // The parapet leans out a little, stands clear of the wall below and turns over to the roof.
  turned(
    out,
    'render',
    [
      [43.1, RIM],
      [43.35, RIM - 0.1],
      [EAVE_R, EAVE],
      [EAVE_R - 0.5, EAVE],
      [EAVE_R - 0.5, EAVE - 0.4],
    ],
    n,
    CREAM,
  );

  // The steel roof and the raised round cap over its middle.
  const radii = detail ? [EAVE_R - 0.5, 39, 33, 26, 18, 9, 0.01] : [EAVE_R - 0.5, 34, 20, 0.01];
  turned(
    out,
    'roof',
    radii.map((r) => [r, r > 43 ? EAVE - 0.3 : dome(r)]),
    n,
    ROOF,
  );
  const m = [10, 20, 40][detail];
  turned(
    out,
    'glass',
    [
      [6.9, 23],
      [6.9, 24.7],
    ],
    m,
    DARK,
  );
  turned(
    out,
    'roof',
    [
      [6.8, 24.6],
      [8.3, 24.6],
      [8.35, 25.35],
      [6.6, 26],
      [3.6, 26.45],
      [0.01, 26.6],
    ],
    m,
    ROOF,
  );

  for (const c of CANOPIES) canopy(out, c, detail);
  if (!detail) {
    turned(
      out,
      'glass',
      [
        [WALL_R + 0.05, 1],
        [WALL_R + 0.05, 3.6],
      ],
      n,
      DARK,
    );
    return;
  }

  const inCanopy = (t) =>
    CANOPIES.some((c) => {
      const d = Math.atan2(Math.sin(t - c.t), Math.cos(t - c.t)) * WALL_R - c.x;
      return Math.abs(d) < c.half - 0.4;
    });
  for (let i = 0; i < bays; i++) {
    const t = (i / bays) * TAU;
    const mid = t + TAU / bays / 2;
    // Slanting ribs carry the stands from the ground to the rim.
    const rib = (w, d) => {
      const o = (r, y, k) => {
        const p = at(r, y, t);
        return [p[0] + Math.cos(t) * k * w, y, p[2] - Math.sin(t) * k * w];
      };
      const line = [
        [WALL_R - 0.1, 0.2],
        [WALL_R - 0.1, SPRING + 0.1],
        [43, RIM + 0.05],
        [43.3, RIM - 0.6],
        [WALL_R + d + 0.35, SPRING - 0.9],
        [WALL_R + d, 0.2],
      ];
      for (const k of [-1, 1]) {
        const toward = [Math.cos(t) * k, 0, -Math.sin(t) * k];
        const p = line.map(([r, y]) => o(r, y, k));
        face(out, 'render', [p[0], p[1], p[4], p[5]], toward, RIB);
        face(out, 'render', [p[1], p[2], p[3], p[4]], toward, RIB);
      }
      face(
        out,
        'render',
        [o(...line[5], -1), o(...line[5], 1), o(...line[4], 1), o(...line[4], -1)],
        at(1, 0, t),
        RIB,
      );
      face(
        out,
        'render',
        [o(...line[4], -1), o(...line[4], 1), o(...line[3], 1), o(...line[3], -1)],
        at(1, -0.6, t),
        RIB,
      );
    };
    if (detail > 1 || i % 2 === 0) rib(detail > 1 ? 0.3 : 0.42, 0.7);
    const window = (y0, y1, r0, r1, half) => {
      const h = half / WALL_R;
      const p = [
        at(r0, y0, mid - h),
        at(r0, y0, mid + h),
        at(r1, y1, mid + h),
        at(r1, y1, mid - h),
      ];
      face(out, 'glass', p, at(1, 0, mid), DARK);
    };
    if (!inCanopy(mid)) window(1.1, 3.5, WALL_R + 0.09, WALL_R + 0.09, 2.1);
    if (detail > 1) window(5.2, 7, WALL_R + 0.09, WALL_R + 0.09, 2.1);
    // The openings under the rim of the stands.
    const slope = (y) => WALL_R + ((y - SPRING) * (43.1 - WALL_R)) / (RIM - SPRING) + 0.1;
    window(8.3, 10.5, slope(8.3), slope(10.5), 2.2);
    if (detail > 1) {
      // Narrow ribs divide the parapet and stand a little above it.
      const o = (r, y, k) => {
        const p = at(r, y, t);
        return [p[0] + Math.cos(t) * k * 0.2, y, p[2] - Math.sin(t) * k * 0.2];
      };
      face(
        out,
        'render',
        [
          o(43.5, RIM, -1),
          o(43.5, RIM, 1),
          o(EAVE_R + 0.17, EAVE + 0.45, 1),
          o(EAVE_R + 0.17, EAVE + 0.45, -1),
        ],
        at(1, 0, t),
        RIB,
      );
      face(
        out,
        'render',
        [
          o(EAVE_R + 0.17, EAVE + 0.45, -1),
          o(EAVE_R + 0.17, EAVE + 0.45, 1),
          o(EAVE_R - 0.35, EAVE + 0.45, 1),
          o(EAVE_R - 0.35, EAVE + 0.45, -1),
        ],
        [0, 1, 0],
        RIB,
      );
      face(
        out,
        'render',
        [
          o(EAVE_R - 0.35, EAVE - 0.1, -1),
          o(EAVE_R - 0.35, EAVE - 0.1, 1),
          o(EAVE_R - 0.35, EAVE + 0.45, 1),
          o(EAVE_R - 0.35, EAVE + 0.45, -1),
        ],
        at(-1, 0, t),
        RIB,
      );
      for (const k of [-1, 1])
        face(
          out,
          'render',
          [
            o(43.3, RIM - 0.1, k),
            o(43.5, RIM, k),
            o(EAVE_R + 0.17, EAVE + 0.45, k),
            o(EAVE_R - 0.35, EAVE + 0.45, k),
          ],
          [Math.cos(t) * k, 0, -Math.sin(t) * k],
          RIB,
        );
      // Standing seams of the roof sheets.
      for (let j = 1; j < 5; j++) {
        const [r0, r1] = [radii[j - 1] - (j === 1 ? 2.2 : 0), radii[j]];
        const p = at(r0, dome(r0) + 0.06, t);
        const q = at(r1, dome(r1) + 0.06, t);
        bar(out, 'roof', p, q, 0.16, 0.12, SEAM);
      }
    }
  }
}

export const buildSkyline = (out) => hall(out, 0);
export const buildDistrict = (out) => hall(out, 1);
export const buildMaster = (out) => hall(out, 2);
