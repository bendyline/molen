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

/** Shared surfaces of the tower. */
export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8, metallic: 0 },
  fins: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.12 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.92, metallic: 0 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'tower glazing',
    roughness: 0.24,
    metallic: 0.15,
  },
};

const PANEL = rgb('e6e4dc');
const WHITE = rgb('eef1f2');
const SKIN = rgb('cfd8dd');
const HOLE = rgb('3b464d');
const DARK = rgb('2f3a42');
const GLAZING = rgb('566d7a');
const DECK = rgb('9a9d9d');
const BASE = rgb('8d8b86');

/** Half width and half depth of the mapped plan; +Z is the south front. */
const HALF = [15.1, 17.65];
const DEEP = -5;
const SHAFT = 67.5;
const BELLY = 72.8;
const ROOF = 100.5;

/** The corners of the folded upper part. */
const V = {
  sw: [-15.9, BELLY, 18.4],
  se: [18.9, BELLY, 18.4],
  ne: [15.9, BELLY, -18.3],
  nw: [-16.5, BELLY, -18.3],
  southLeft: [-15.9, 85, 19.6],
  southFold: [10.1, 79.8, 20.2],
  southEast: [18.9, 102.7, 17.6],
  southNotch: [-0.7, 109.5, 17.2],
  southWest: [-15.9, 99, 17],
  southStep: [-8.7, 106.7, 16.9],
  southPeak: [9.3, 121.72, 13.6],
  westPeak: [-4.8, 120.4, 14.6],
  northLeft: [15.9, 85, -19.4],
  northFold: [-7.4, 79.8, -20],
  northWest: [-16.5, 101.5, -17.6],
  northNotch: [-3, 107.5, -17.2],
  northEast: [15.9, 101.5, -17.3],
  east: [19.2, 88, -3],
  west: [-18, 90, 2],
};

/** Facets: corners, the way they look, the axis their fins count along, and their kind. */
const FACETS = [
  [['sw', 'se', 'southFold', 'southLeft'], [0, 0, 1], 0, 'open'],
  [['se', 'southEast', 'southFold'], [0, 0, 1], 0, 'open'],
  [['southFold', 'southEast', 'southNotch'], [0, 0, 1], 0, 'closed'],
  [['southLeft', 'southFold', 'southNotch', 'southStep'], [0, 0, 1], 0, 'closed'],
  [['southLeft', 'southStep', 'southWest'], [0, 0, 1], 0, 'closed'],
  [['southStep', 'southNotch', 'westPeak'], [0, 0, 1], 0, 'screen'],
  [['southNotch', 'southEast', 'southPeak'], [0, 0, 1], 0, 'screen'],
  [['ne', 'nw', 'northFold', 'northLeft'], [0, 0, -1], 0, 'open'],
  [['nw', 'northWest', 'northFold'], [0, 0, -1], 0, 'open'],
  [['northFold', 'northWest', 'northNotch'], [0, 0, -1], 0, 'closed'],
  [['northLeft', 'northFold', 'northNotch', 'northEast'], [0, 0, -1], 0, 'closed'],
  [['se', 'ne', 'east'], [1, 0, 0], 2, 'open'],
  [['ne', 'northLeft', 'east'], [1, 0, 0], 2, 'open'],
  [['northLeft', 'northEast', 'east'], [1, 0, 0], 2, 'closed'],
  [['northEast', 'southEast', 'east'], [1, 0, 0], 2, 'closed'],
  [['southEast', 'se', 'east'], [1, 0, 0], 2, 'open'],
  [['nw', 'sw', 'west'], [-1, 0, 0], 2, 'open'],
  [['sw', 'southLeft', 'west'], [-1, 0, 0], 2, 'open'],
  [['southLeft', 'southWest', 'west'], [-1, 0, 0], 2, 'closed'],
  [['southWest', 'northWest', 'west'], [-1, 0, 0], 2, 'closed'],
  [['northWest', 'nw', 'west'], [-1, 0, 0], 2, 'open'],
];

const shift = (p, n, d) => p.map((v, i) => v + n[i] * d);

/** The piece of a polygon's plane cut at one value of an axis: its two end points. */
function slice(points, axis, value) {
  const ends = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    if (p[axis] === q[axis] || (p[axis] - value) * (q[axis] - value) > 0) return;
    const t = (value - p[axis]) / (q[axis] - p[axis]);
    const at = p.map((v, k) => v + (q[k] - v) * t);
    if (!ends.some((e) => Math.hypot(e[0] - at[0], e[1] - at[1], e[2] - at[2]) < 0.02))
      ends.push(at);
  });
  return ends.length === 2 ? ends : undefined;
}

const long = (ends, least) =>
  ends && Math.hypot(...ends[0].map((v, i) => v - ends[1][i])) > least ? ends : undefined;

/** The folded upper part: skins, fins, floor lines and white edges. */
function crown(out, { pitch, floors, edges, windows }) {
  const triangles = (corners) =>
    corners.length === 3 ? [corners] : [corners.slice(0, 3), [corners[0], corners[2], corners[3]]];
  for (const [names, toward, axis, kind] of FACETS) {
    const corners = names.map((name) => V[name]);
    for (const three of triangles(corners)) {
      const normal = normalToward(three, toward);
      const back = normal.map((v) => -v);
      if (kind === 'open') face(out, 'glass', three, normal, GLAZING);
      if (kind === 'closed') {
        face(out, 'fins', three, normal, SKIN);
        face(
          out,
          'fins',
          three.map((p) => shift(p, normal, -0.3)),
          back,
          SKIN,
        );
      }
      if (kind === 'screen' && !pitch) {
        face(out, 'fins', three, normal, SKIN);
        face(
          out,
          'fins',
          three.map((p) => shift(p, normal, -0.3)),
          back,
          SKIN,
        );
      }
      if (!pitch) continue;
      const reach = three.map((p) => p[axis]);
      const step = kind === 'screen' ? pitch * 0.72 : pitch;
      for (let k = Math.ceil(Math.min(...reach) / step); k * step < Math.max(...reach); k++) {
        const ends = long(slice(three, axis, k * step + 0.01), 1);
        if (!ends) continue;
        const [a, b] = ends.map((p) => shift(p, normal, 0.16));
        const broad = kind === 'screen' ? 0.46 : 0.3;
        bar(out, 'fins', a, b, axis === 0 ? broad : 0.44, axis === 0 ? 0.44 : broad, WHITE);
      }
      if (floors)
        for (let y = BELLY + 3.9; y < 121; y += 3.9) {
          const ends = long(slice(three, 1, y), 1.4);
          if (!ends) continue;
          const [a, b] = ends.map((p) => shift(p, normal, 0.08));
          bar(out, 'fins', a, b, 0.18, kind === 'closed' ? 0.3 : 0.4, WHITE);
        }
      if (windows && kind === 'closed')
        for (const [y, every] of [
          [94.5, 1],
          [90.6, 4],
          [86.7, 3],
          [98.4, 5],
        ]) {
          for (let k = Math.ceil(Math.min(...reach) / pitch); k * pitch < Math.max(...reach); k++) {
            if ((k + 40) % every) continue;
            const [low, high] = [y - 0.75, y + 0.75].map((h) => slice(three, 1, h));
            if (!low || !high) continue;
            const inside = (ends) => {
              const [s, t] = ends[0][axis] < ends[1][axis] ? ends : [ends[1], ends[0]];
              const at = (v) => {
                const f = (v - s[axis]) / (t[axis] - s[axis]);
                return f > 0.02 && f < 0.98 ? s.map((c, i) => c + (t[i] - c) * f) : undefined;
              };
              return [at(k * pitch + 0.3), at((k + 1) * pitch - 0.3)];
            };
            const pane = [...inside(low), ...inside(high).reverse()];
            if (pane.some((p) => !p)) continue;
            face(
              out,
              'glass',
              pane.map((p) => shift(p, normal, 0.05)),
              normal,
              HOLE,
            );
          }
        }
    }
  }
  if (edges)
    for (const [a, b] of [
      ['southNotch', 'southFold'],
      ['southFold', 'southEast'],
      ['southNotch', 'southEast'],
      ['southNotch', 'southPeak'],
      ['southPeak', 'southEast'],
      ['southLeft', 'southFold'],
      ['southNotch', 'westPeak'],
      ['westPeak', 'southStep'],
      ['southStep', 'southWest'],
      ['se', 'southEast'],
      ['sw', 'southLeft'],
      ['southLeft', 'southWest'],
      ['sw', 'se'],
      ['se', 'ne'],
      ['ne', 'nw'],
      ['nw', 'sw'],
      ['northNotch', 'northFold'],
      ['northFold', 'northWest'],
      ['northNotch', 'northWest'],
      ['northLeft', 'northFold'],
      ['northNotch', 'northEast'],
      ['nw', 'northWest'],
      ['ne', 'northLeft'],
      ['northLeft', 'northEast'],
      ['northEast', 'southEast'],
      ['northWest', 'southWest'],
    ])
      bar(out, 'fins', V[a], V[b], 0.55, 0.55, WHITE);
  // the tip carries the published height
  bar(out, 'fins', [9.3, 121, 13.75], [9.3, 122, 13.75], 0.3, 0.3, WHITE);
  // underside over the recessed storey, and the roof between the screens
  const plan = ['sw', 'se', 'ne', 'nw'].map((name) => [V[name][0], V[name][2]]);
  cap(out, 'panel', plan, BELLY, -1, PANEL);
  cap(
    out,
    'deck',
    [
      [-15.7, 16.6],
      [18.4, 17.2],
      [15.6, -17],
      [-16.3, -17.2],
    ],
    ROOF,
    1,
    DECK,
  );
  box(out, 'panel', [-1.2, ROOF, -8], [4.6, 113, 4], rgb('5d676d'));
}

/** Frames of the four fronts: corner at the left seen from outside, way along, way out, width. */
const FRONTS = [
  { corner: [-HALF[0], HALF[1]], along: [1, 0], out: [0, 1], width: 2 * HALF[0] },
  { corner: [HALF[0], HALF[1]], along: [0, -1], out: [1, 0], width: 2 * HALF[1] },
  { corner: [HALF[0], -HALF[1]], along: [-1, 0], out: [0, -1], width: 2 * HALF[0] },
  { corner: [-HALF[0], -HALF[1]], along: [0, 1], out: [-1, 0], width: 2 * HALF[1] },
];

const spot = (f, u, y, d) => [
  f.corner[0] + f.along[0] * u + f.out[0] * d,
  y,
  f.corner[1] + f.along[1] * u + f.out[1] * d,
];

/** One rectangle on a front. */
function sheet(out, slot, f, [u0, u1], [y0, y1], d, color) {
  face(
    out,
    slot,
    [spot(f, u0, y0, d), spot(f, u1, y0, d), spot(f, u1, y1, d), spot(f, u0, y1, d)],
    [f.out[0], 0, f.out[1]],
    color,
  );
}

/** A raised strip on a front: its face and the two long sides that show. */
function strip(out, f, [u0, u1], [y0, y1], deep, high, color, upright) {
  sheet(out, 'panel', f, [u0, u1], [y0, y1], high, color);
  const sides = upright
    ? [
        [
          [u0, y0],
          [u0, y1],
          [-1, 0],
        ],
        [
          [u1, y0],
          [u1, y1],
          [1, 0],
        ],
      ]
    : [
        [
          [u0, y0],
          [u1, y0],
          [0, -1],
        ],
        [
          [u0, y1],
          [u1, y1],
          [0, 1],
        ],
      ];
  for (const [[a, b], [c, e], [side, up]] of sides)
    face(
      out,
      'panel',
      [spot(f, a, b, deep), spot(f, c, e, deep), spot(f, c, e, high), spot(f, a, b, high)],
      [f.along[0] * side, up, f.along[1] * side],
      color,
    );
}

/** The gridded shaft: a pale lattice with small square openings before dark glass. */
function grid(out, f, [u0, u1], [y0, y1], { columns, rows }) {
  sheet(out, 'glass', f, [u0, u1], [y0, y1], -0.35, HOLE);
  const [w, h] = [(u1 - u0) / columns, (y1 - y0) / rows];
  for (let k = 0; k <= columns; k++) {
    const [a, b] = [Math.max(u0, u0 + (k - 0.25) * w), Math.min(u1, u0 + (k + 0.25) * w)];
    strip(out, f, [a, b], [y0, y1], -0.35, 0, PANEL, true);
  }
  for (let k = 0; k <= rows; k++) {
    const [a, b] = [Math.max(y0, y0 + (k - 0.25) * h), Math.min(y1, y0 + (k + 0.25) * h)];
    strip(out, f, [u0, u1], [a, b], -0.35, -0.04, PANEL, false);
  }
}

/** The lower shaft from the ground to the recessed storey. */
function shaft(out, cells) {
  const [x, z] = HALF;
  const plan = [
    [-x, z],
    [x, z],
    [x, -z],
    [-x, -z],
  ];
  walls(out, 'base', plan, DEEP, 0.4, BASE);
  cap(out, 'panel', plan, SHAFT, 1, PANEL);
  const lobby = 6.4;
  for (const [i, f] of FRONTS.entries()) {
    sheet(out, 'glass', f, [0, f.width], [0.4, lobby], -0.35, DARK);
    const stretch = i === 1 ? [0, 14] : [0, f.width];
    if (cells) {
      grid(out, f, stretch, [lobby, SHAFT], {
        columns: Math.round((stretch[1] - stretch[0]) / cells),
        rows: Math.round((SHAFT - lobby) / (cells * 1.06)),
      });
      for (let u = 0.35; u < f.width; u += (f.width - 0.7) / 6)
        strip(
          out,
          f,
          [Math.max(0, u - 0.35), Math.min(f.width, u + 0.35)],
          [0.4, lobby],
          -0.35,
          0,
          PANEL,
          true,
        );
    } else sheet(out, 'panel', f, stretch, [lobby, SHAFT], 0, rgb('a9adab'));
  }
  // the east front: a dark glass slot, then plain panels with one slanting fold
  const f = FRONTS[1];
  const top = SHAFT;
  sheet(out, 'glass', f, [14, 21.6], [lobby, top], -0.9, DARK);
  face(
    out,
    'panel',
    [spot(f, 14, lobby, -0.9), spot(f, 14, top, -0.9), spot(f, 14, top, 0), spot(f, 14, lobby, 0)],
    [0, 0, -1],
    PANEL,
  );
  const fold = [
    [
      spot(f, 21.6, lobby, 0),
      spot(f, f.width, lobby, 0),
      spot(f, f.width, 52, 1.2),
      spot(f, 21.6, 58, 0.5),
    ],
    [
      spot(f, 21.6, 58, 0.5),
      spot(f, f.width, 52, 1.2),
      spot(f, f.width, top, 0),
      spot(f, 21.6, top, 0),
    ],
  ];
  for (const four of fold) {
    face(out, 'panel', [four[0], four[1], four[2]], [1, 0, 0], PANEL);
    face(out, 'panel', [four[0], four[2], four[3]], [1, 0, 0], PANEL);
  }
  // the ends of the fold: the free part at the corner, the whole return at the slot
  face(
    out,
    'panel',
    [spot(f, f.width, lobby, 0), spot(f, f.width, 52, 1.2), spot(f, f.width, top, 0)],
    [0, 0, -1],
    PANEL,
  );
  face(
    out,
    'panel',
    [
      spot(f, 21.6, lobby, -0.9),
      spot(f, 21.6, lobby, 0),
      spot(f, 21.6, 58, 0.5),
      spot(f, 21.6, top, 0),
      spot(f, 21.6, top, -0.9),
    ],
    [0, 0, 1],
    PANEL,
  );
  // the recessed storey under the folded part
  const inner = [
    [-x + 1.7, z - 1.7],
    [x - 1.2, z - 1.7],
    [x - 1.2, -z + 1.7],
    [-x + 1.7, -z + 1.7],
  ];
  walls(out, 'glass', inner, SHAFT, BELLY, DARK);
}

/** Full detail. */
export function buildMaster(out) {
  shaft(out, 1.26);
  crown(out, { pitch: 1.4, floors: true, edges: true, windows: true });
}

/** The same bodies with a coarser grid and fewer fins. */
export function buildDistrict(out) {
  shaft(out, 3.8);
  crown(out, { pitch: 4.4, floors: false, edges: true, windows: false });
}

/** The outline seen from afar. */
export function buildSkyline(out) {
  shaft(out, 0);
  crown(out, { pitch: 0, floors: false, edges: false, windows: false });
}
