/** The restored Heliopolis palace: raised basement, arcaded body, sculpted tower, dome and two roof pavilions. */
import fs from 'node:fs';
import {
  beam,
  beamPath,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B as box,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const read = (name) => JSON.parse(fs.readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls'),
  section = plan.section,
  frame = read('map-frame');
const [outline] = frame.geometry.polygons;
const surfaces = {
  walls: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  plinth: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.43, metallic: 0.07 },
};
const c = Object.fromEntries(
  Object.entries({
    terra: 'bd765b',
    terraDark: 'a4614c',
    plinth: 'b0685a',
    plinthDark: '96554a',
    mold: 'c79a82',
    relief: 'b6846d',
    crown: 'b57f69',
    spire: 'b4725e',
    rib: 'a2614f',
    stone: 'b3a68b',
    stoneDark: '978a72',
    marble: 'd8d0bd',
    cream: 'd3c5a0',
    window: '38322f',
    door: '5a3a30',
    roof: 'c0a78b',
    cut: '6e4a3c',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const white = 'palette:#ffffff',
  { plinthTop: P, firstFloor: F, eaves: E, roofDeck: R, parapetTop: T, axis: AX } = section;
const FOOT = -0.6;

function face(out, slot, points, outward, color) {
  let n = normalFor(...points);
  if (n.reduce((a, v, i) => a + v * outward[i], 0) < 0) {
    points = [...points].reverse();
    n = normalFor(...points);
  }
  if (points.length === 4) quad(out, slot, points, n, color);
  else
    out.addTriangle(
      slot,
      white,
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
}

const span = (out, slot, [x0, x1], [y0, y1], [z0, z1], color) =>
  box(out, slot, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, color);

/** The four wall directions: outward normal and the direction that runs along the wall. */
const SIDES = {
  garden: { n: [0, 1], at: (u, d) => [u, d] },
  street: { n: [0, -1], at: (u, d) => [u, d] },
  east: { n: [1, 0], at: (u, d) => [d, u] },
  west: { n: [-1, 0], at: (u, d) => [d, u] },
};

/** Set by build(): the two far levels leave out the faces that lie against a wall. */
let far = false;

/** Box on a wall: u along the wall, wall plane at d, standing out from it by `from` to `to`. */
function onWall(out, slot, side, [u0, u1], [y0, y1], d, [from, to], color) {
  if (far && from >= 0) {
    wallShell(out, slot, side, [u0, u1], [y0, y1], d, [from, to], color);
    return;
  }
  const s = side.n[0] + side.n[1],
    a = d + s * from,
    b = d + s * to,
    lo = Math.min(a, b),
    hi = Math.max(a, b);
  if (side.n[0]) span(out, slot, [lo, hi], [y0, y1], [u0, u1], color);
  else span(out, slot, [u0, u1], [y0, y1], [lo, hi], color);
}

function wallShell(out, slot, side, [u0, u1], [y0, y1], d, [from, to], color) {
  const s = side.n[0] + side.n[1],
    at = (u, y, q) => {
      const [x, z] = side.at(u, d + s * q);
      return [x, y, z];
    },
    along = side.n[0] ? [0, 0, 1] : [1, 0, 0],
    back = to - from < 0.12 ? to : from;
  face(
    out,
    slot,
    [at(u0, y0, to), at(u1, y0, to), at(u1, y1, to), at(u0, y1, to)],
    [side.n[0], 0, side.n[1]],
    color,
  );
  if (back === to) return;
  face(
    out,
    slot,
    [at(u0, y1, back), at(u1, y1, back), at(u1, y1, to), at(u0, y1, to)],
    [0, 1, 0],
    color,
  );
  face(
    out,
    slot,
    [at(u0, y0, back), at(u1, y0, back), at(u1, y0, to), at(u0, y0, to)],
    [0, -1, 0],
    color,
  );
  for (const [u, v] of [
    [u0, -1],
    [u1, 1],
  ])
    face(
      out,
      slot,
      [at(u, y0, back), at(u, y0, to), at(u, y1, to), at(u, y1, back)],
      along.map((k) => k * v),
      color,
    );
}

/** Sloping stone awning along a wall, with mitered or square ends. */
function awning(out, side, [u0, u1], d, y, depth, rise, [ext0, ext1], color = c.mold) {
  const s = side.n[0] + side.n[1],
    edge = 0.13;
  const at = (u, y, q) => {
    const [x, z] = side.at(u, d + s * q);
    return [x, y, z];
  };
  const a = [at(u0, y, 0), at(u1, y, 0)],
    b = [at(u0 - ext0, y, depth), at(u1 + ext1, y, depth)],
    top = [at(u0, y + rise, 0), at(u1, y + rise, 0)],
    lip = [at(u0 - ext0, y + edge, depth), at(u1 + ext1, y + edge, depth)],
    n3 = [side.n[0], 0, side.n[1]],
    t3 = side.n[0] ? [0, 0, 1] : [1, 0, 0];
  face(out, 'trim', [top[0], top[1], lip[1], lip[0]], [0, 1, 0], color);
  face(out, 'trim', [a[0], a[1], b[1], b[0]], [0, -1, 0], c.relief);
  face(out, 'trim', [lip[0], lip[1], b[1], b[0]], n3, color);
  if (ext0 || !far)
    face(
      out,
      'trim',
      [a[0], b[0], lip[0], top[0]],
      t3.map((v) => -v),
      color,
    );
  if (ext1 || !far) face(out, 'trim', [a[1], b[1], lip[1], top[1]], t3, color);
}

/** Carved balcony rail: a solid relief panel under a pale coping. */
function rail(out, side, u, y, d, lod) {
  if (!lod) return;
  if (lod === 1) {
    onWall(out, 'trim', side, u, [y, y + 1.02], d, [0, 0.26], c.relief);
    return;
  }
  onWall(out, 'trim', side, u, [y, y + 0.88], d, [0, 0.24], c.relief);
  onWall(
    out,
    'trim',
    side,
    [u[0] - 0.05, u[1] + 0.05],
    [y + 0.88, y + 1.02],
    d,
    [-0.06, 0.32],
    c.mold,
  );
  if (lod < 3) return;
  const count = Math.max(2, Math.round((u[1] - u[0]) / 0.62)),
    step = (u[1] - u[0]) / count;
  for (let i = 0; i < count; i++) {
    const m = u[0] + step * (i + 0.5);
    onWall(out, 'trim', side, [m - 0.17, m + 0.17], [y + 0.18, y + 0.74], d, [0.24, 0.3], c.crown);
  }
}

/** Corbels under an eave. */
function corbels(out, side, [u0, u1], y, d, lod, spacing = 1.15) {
  if (lod < 2) return;
  const count = Math.max(1, Math.round((u1 - u0) / spacing));
  for (let i = 0; i <= count; i++) {
    const u = u0 + ((u1 - u0) * i) / count;
    if (lod === 2) {
      onWall(out, 'trim', side, [u - 0.13, u + 0.13], [y - 0.75, y], d, [0, 0.56], c.relief);
      continue;
    }
    onWall(out, 'trim', side, [u - 0.13, u + 0.13], [y - 0.42, y], d, [0, 0.72], c.relief);
    onWall(out, 'trim', side, [u - 0.13, u + 0.13], [y - 0.95, y - 0.42], d, [0, 0.36], c.crown);
  }
}

function pier(out, x, z, y0, y1, w, d, lod, marble = false) {
  if (!lod) {
    box(out, 'walls', x, y0, z, w, y1 - y0, d, c.terra);
    return;
  }
  const foot = marble ? 1.3 : 0.3,
    head = 1.45;
  if (lod === 1) {
    if (marble) box(out, 'trim', x, y0, z, w * 1.12, foot, d * 1.12, c.marble);
    box(out, 'walls', x, marble ? y0 + foot : y0, z, w, y1 - y0 - (marble ? foot : 0), d, c.terra);
    return;
  }
  box(out, 'trim', x, y0, z, w * 1.12, foot, d * 1.12, marble ? c.marble : c.mold);
  box(out, 'walls', x, y0 + foot, z, w, y1 - y0 - foot - head, d, c.terra);
  box(out, 'trim', x, y1 - head, z, w * 1.2, 0.16, d * 1.2, c.mold);
  box(out, 'trim', x, y1 - head + 0.16, z, w * 0.98, 0.5, d * 0.98, c.crown);
  box(out, 'trim', x, y1 - head + 0.66, z, w * 1.16, 0.42, d * 1.16, c.relief);
  box(out, 'trim', x, y1 - 0.37, z, w * 1.36, 0.37, d * 1.36, c.mold);
}

/** Dark opening with a stone surround and mullions. */
function opening(out, side, [u0, u1], [y0, y1], d, lod, { color = c.window, mullions = 1 } = {}) {
  const w = 0.22;
  if (lod === 1)
    onWall(out, 'trim', side, [u0 - w, u1 + w], [y0, y1 + 0.3], d, [0, 0.05], c.relief);
  onWall(out, 'glazing', side, [u0, u1], [y0, y1], d, [0, lod === 1 ? 0.1 : 0.06], color);
  if (lod < 2) return;
  onWall(out, 'trim', side, [u0 - w, u0], [y0, y1], d, [0, 0.17], c.relief);
  onWall(out, 'trim', side, [u1, u1 + w], [y0, y1], d, [0, 0.17], c.relief);
  onWall(out, 'trim', side, [u0 - w - 0.08, u1 + w + 0.08], [y1, y1 + 0.3], d, [0, 0.23], c.mold);
  onWall(out, 'trim', side, [u0 - w - 0.06, u1 + w + 0.06], [y0 - 0.16, y0], d, [0, 0.26], c.mold);
  for (let i = 1; i <= mullions; i++) {
    const m = u0 + ((u1 - u0) * i) / (mullions + 1);
    onWall(out, 'trim', side, [m - 0.05, m + 0.05], [y0, y1], d, [0.06, 0.12], c.cut);
  }
  if (lod < 3) return;
  const bar = y0 + (y1 - y0) * 0.7;
  onWall(out, 'trim', side, [u0, u1], [bar - 0.04, bar + 0.04], d, [0.06, 0.115], c.cut);
}

/** Three-part window with two stone posts, as over the garden door and beside the tower. */
function tripleWindow(out, side, m, half, [y0, y1], d, lod) {
  opening(out, side, [m - half, m + half], [y0, y1], d, lod, { mullions: 0 });
  if (lod < 2) return;
  for (const s of [-1, 1])
    onWall(
      out,
      'trim',
      side,
      [m + s * half * 0.52 - 0.14, m + s * half * 0.52 + 0.14],
      [y0, y1],
      d,
      [0.06, 0.2],
      c.relief,
    );
}

/** Regular ring moved outward by d; every wall of the palace meets the next at a right angle. */
function offset(ring, d) {
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return s + x * v - z * u;
  }, 0);
  const sign = Math.sign(area);
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length],
      b = ring[(i + 1) % ring.length];
    const n = (q, r) => {
      const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
      return [(sign * (r[1] - q[1])) / l, (-sign * (r[0] - q[0])) / l];
    };
    const [n1, n2] = [n(a, p), n(p, b)];
    return [p[0] + (n1[0] + n2[0]) * d, p[1] + (n1[1] + n2[1]) * d];
  });
}

/** Triangles of a simple outline, by cutting ears. */
function earTriangles(ring) {
  const turn = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const area = ring.reduce((s, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return s + x * v - z * u;
  }, 0);
  const rest = area < 0 ? [...ring].reverse() : [...ring],
    triangles = [];
  while (rest.length > 3) {
    const i = rest.findIndex((b, k) => {
      const a = rest[(k + rest.length - 1) % rest.length],
        d = rest[(k + 1) % rest.length];
      if (turn(a, b, d) <= 1e-9) return false;
      return !rest.some(
        (p) =>
          p !== a &&
          p !== b &&
          p !== d &&
          turn(a, b, p) >= 0 &&
          turn(b, d, p) >= 0 &&
          turn(d, a, p) >= 0,
      );
    });
    if (i < 0) throw new Error('Baron Empain Palace: basement outline cannot be filled');
    triangles.push([rest.at(i - 1), rest[i], rest[(i + 1) % rest.length]]);
    rest.splice(i, 1);
  }
  return [...triangles, rest];
}

/** Upright prism over an outline, closed above and below. */
function prism(out, slot, ring, y0, y1, color) {
  const sign = Math.sign(
    ring.reduce((s, [x, z], i) => {
      const [u, v] = ring[(i + 1) % ring.length];
      return s + x * v - z * u;
    }, 0),
  );
  ring.forEach(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    face(
      out,
      slot,
      [
        [x, y0, z],
        [u, y0, v],
        [u, y1, v],
        [x, y1, z],
      ],
      [sign * (v - z), 0, sign * (x - u)],
      color,
    );
  });
  for (const triangle of earTriangles(ring))
    for (const [y, up] of [
      [y0, -1],
      [y1, 1],
    ])
      face(
        out,
        slot,
        triangle.map(([x, z]) => [x, y, z]),
        [0, up, 0],
        color,
      );
}

/** The mapped basement, squared to the palace axes; the tower and the stair bay have plinths of their own. */
const basementRing = [
  [-7.6, 5.43],
  [-7.6, -7.85],
  [1.69, -7.85],
  [1.69, -6.94],
  [10.81, -6.94],
  [10.81, -7.85],
  [15.54, -7.85],
  [15.54, 8.3],
  [10.33, 8.3],
  [10.33, 10.78],
  [1.72, 10.78],
  [1.72, 8.79],
  [-3.51, 8.79],
  [-3.51, 10.37],
  [-8.67, 10.37],
  [-8.67, 5.43],
];

const plinthSteps = [
  [FOOT, 0.55, 0.3],
  [0.55, 0.95, 0.14],
  [0.95, P - 0.62, 0],
  [P - 0.62, P - 0.24, 0.12],
  [P - 0.24, P, 0.24],
];

const plinthFor = (lod) =>
  lod > 1
    ? plinthSteps
    : lod
      ? [
          [FOOT, P - 0.5, 0.12],
          [P - 0.5, P, 0.24],
        ]
      : [[FOOT, P, 0.12]];

function basement(out, lod) {
  const steps = plinthFor(lod);
  steps.forEach(([y0, y1, d], i) =>
    prism(
      out,
      i === steps.length - 1 && lod ? 'trim' : 'plinth',
      offset(basementRing, d),
      y0,
      y1,
      i % 2 ? c.plinthDark : c.plinth,
    ),
  );
  if (lod >= 2) {
    const windows = [
      [SIDES.garden, 10.37, [-7.4, -5.1]],
      [SIDES.garden, 8.79, [-1.0]],
      [SIDES.garden, 10.78, [3.1, 6.0, 8.9]],
      [SIDES.garden, 8.3, [12.9]],
      [SIDES.east, 15.54, [-5.2, -1.7, 1.8, 5.3]],
      [SIDES.street, -7.85, [-4.6, -0.7, 13.2]],
    ];
    for (const [side, d, list] of windows)
      for (const u of list) {
        onWall(out, 'glazing', side, [u - 0.42, u + 0.42], [1.15, 2.2], d, [0, 0.05], c.window);
        onWall(out, 'trim', side, [u - 0.56, u + 0.56], [2.2, 2.36], d, [0, 0.13], c.mold);
      }
    if (lod === 3)
      for (const [side, d, a, b] of [
        [SIDES.garden, 10.37, -8.3, -3.9],
        [SIDES.garden, 10.78, 2.1, 9.95],
        [SIDES.east, 15.54, -7.4, 7.9],
        [SIDES.street, -7.85, -4.9, 1.3],
      ]) {
        const count = Math.round((b - a) / 1.45);
        for (let i = 0; i <= count; i++) {
          const u = a + ((b - a) * i) / count;
          onWall(
            out,
            'trim',
            side,
            [u - 0.13, u + 0.13],
            [P - 0.6, P - 0.26],
            d,
            [0.12, 0.33],
            c.relief,
          );
        }
      }
  }
  // The stair to the porch, between the two street wings.
  const count = [1, 4, 9, 16][lod],
    run = 5.1,
    z1 = -7.1;
  if (!lod) {
    const [l, r] = [AX - 3.0, AX + 3.0],
      z0 = z1 - run;
    face(
      out,
      'plinth',
      [
        [l, P, z1],
        [r, P, z1],
        [r, 0, z0],
        [l, 0, z0],
      ],
      [0, 1, -1],
      c.mold,
    );
    face(
      out,
      'plinth',
      [
        [l, FOOT, z0],
        [r, FOOT, z0],
        [r, 0, z0],
        [l, 0, z0],
      ],
      [0, 0, -1],
      c.plinth,
    );
    for (const [x, s] of [
      [l, -1],
      [r, 1],
    ])
      face(
        out,
        'plinth',
        [
          [x, FOOT, z0],
          [x, FOOT, z1],
          [x, P, z1],
          [x, 0, z0],
        ],
        [s, 0, 0],
        c.plinth,
      );
    return;
  }
  for (let i = 0; i < count; i++) {
    const z = z1 - run + (run * i) / count;
    span(
      out,
      'plinth',
      [AX - 2.5, AX + 2.5],
      [FOOT, ((P - 0.03) * (i + 1)) / count],
      [z, z1 - run + (run * (i + 1)) / count + (i === count - 1 ? 0.3 : 0)],
      i % 2 ? c.mold : c.relief,
    );
  }
  if (lod)
    for (const s of [-1, 1]) {
      const x = AX + s * 2.78;
      for (const [a, b, h] of lod === 1
        ? [
            [0, 0.5, 1.6],
            [0.5, 1.02, 3.2],
          ]
        : [
            [0, 0.36, 1.15],
            [0.36, 0.7, 2.25],
            [0.7, 1.02, 3.35],
          ])
        span(
          out,
          'plinth',
          [x - 0.26, x + 0.26],
          [FOOT, h],
          [z1 - run * (1 - a) - (a ? 0 : 0.3), z1 - run * (1 - b)],
          c.plinth,
        );
      if (lod >= 2) pinnacle(out, x, z1 - run - 0.02, 1.15, 1.15, 0.33, lod - 1);
    }
}

const G1 = F - 0.42; // underside of the first awning

/** Two open floors of piers with a room wall behind, seen on the garden side. */
function gallery(out, side, piers, [u0, u1], d, lod, depth) {
  for (const [y0, y1, marble] of [
    [P, G1 - 0.05, true],
    [F, E - 0.62, false],
  ]) {
    for (const [a, b] of piers) {
      const [x, z] = side.at((a + b) / 2, d - (side.n[0] + side.n[1]) * 0.42);
      pier(out, x, z, y0, y1, side.n[0] ? 0.84 : b - a, side.n[0] ? b - a : 0.84, lod, marble);
    }
    if (lod === 1) {
      onWall(
        out,
        'trim',
        side,
        [u0, u1],
        [y1 - 0.02, y1 + (marble ? 0.43 : 0.77)],
        d,
        [-depth, 0],
        c.relief,
      );
      if (marble) rail(out, side, [u0 + 0.4, u1 - 0.4], P, d - (side.n[0] + side.n[1]) * 0.5, 1);
      continue;
    }
    onWall(
      out,
      'trim',
      side,
      [u0, u1],
      [y1 - 0.02, y1 + (marble ? 0.0 : 0.62) + 0.05],
      d,
      [-0.7, 0],
      c.relief,
    );
    const tops = y1 + (marble ? 0.05 : 0.67);
    onWall(
      out,
      'roof',
      side,
      [u0, u1],
      [tops - 0.02, tops + (marble ? 0.38 : 0.1)],
      d,
      [-depth, -0.02],
      c.cream,
    );
    if (marble)
      for (let i = 1; i < piers.length; i++)
        rail(
          out,
          side,
          [piers[i - 1][1] + 0.06, piers[i][0] - 0.06],
          P,
          d - (side.n[0] + side.n[1]) * 0.5,
          2,
        );
  }
}

function body(out, lod) {
  const wing = -6.15;
  // Solid rooms. The porch cuts into the street side and the galleries into the garden side.
  span(out, 'walls', [-7.3, 1.75], [P - 0.05, R], [wing, 5.9], c.terra);
  span(out, 'walls', [10.35, 15.25], [P - 0.05, R], [wing, 7.75], c.terra);
  span(out, 'walls', [1.75, 10.35], [P - 0.05, R], [-3.6, 5.9], c.terra);
  span(out, 'walls', [2.1, 9.85], [P - 0.05, R], [5.9, 10.15], c.terra);
  const g = SIDES.garden,
    w = SIDES.west,
    e = SIDES.east,
    st = SIDES.street;
  if (!lod) {
    span(out, 'walls', [-8.45, 2.1], [P - 0.05, R], [5.9, 8.5], c.terra);
    span(out, 'walls', [-8.45, -3.66], [P - 0.05, R], [8.5, 10.1], c.terra);
    for (const [y0, y1] of [
      [P + 0.9, G1 - 0.9],
      [F + 0.9, E - 1],
    ]) {
      onWall(out, 'glazing', g, [-7.5, -5], [y0, y1], 10.1, [0, 0.06], c.window);
      onWall(out, 'glazing', g, [-3.1, 1.5], [y0, y1], 8.5, [0, 0.06], c.window);
      onWall(out, 'glazing', g, [4.2, 7.8], [y0, y1], 10.15, [0, 0.06], c.window);
      onWall(out, 'glazing', e, [-5, 6.5], [y0, y1], 15.25, [0, 0.06], c.window);
    }
  } else {
    // Cream room walls behind the galleries.
    span(out, 'walls', [-8.35, 2.1], [P - 0.05, R - 0.4], [5.9, 6.05], c.cream);
    for (const y of [P, F]) {
      opening(out, g, [-6.95, -5.45], [y + 0.02, y + 3.95], 6.05, 1, { color: c.window });
      opening(out, g, [-1.75, -0.55], [y + 0.02, y + 3.95], 6.05, 1, { color: c.window });
    }
    gallery(
      out,
      g,
      [
        [-8.45, -7.55],
        [-5.02, -3.72],
      ],
      [-8.45, -3.72],
      10.1,
      lod,
      4.1,
    );
    gallery(
      out,
      w,
      [
        [5.92, 6.72],
        [9.28, 10.08],
      ],
      [6.05, 10.1],
      -8.45,
      lod,
      0.9,
    );
    gallery(
      out,
      g,
      [
        [-3.62, -3.1],
        [-1.28, -0.36],
        [1.55, 2.05],
      ],
      [-3.68, 2.08],
      8.5,
      lod,
      2.5,
    );
  }
  // Garden door, the window above it, and the wing beside it.
  if (lod) {
    opening(out, g, [4.35, 7.7], [P + 0.02, P + 4.75], 10.15, lod, { color: c.door, mullions: 3 });
    for (const u of [3.62, 8.42]) {
      const [x, z] = [u, 10.62];
      pier(out, x, z, P, G1, 0.74, 0.74, lod, true);
    }
    tripleWindow(out, g, 6.05, 1.85, [F + 0.95, F + 3.75], 10.15, lod);
    rail(out, g, [3.1, 9.0], F, 10.95, lod);
    opening(out, g, [10.75, 11.75], [F + 0.95, F + 3.5], 7.75, lod);
    pier(out, 14.95, 8.02, P, G1, 0.72, 0.5, lod, true);
    onWall(out, 'trim', g, [10.4, 14.6], [G1 - 1.7, G1 - 0.65], 7.75, [0, 0.42], c.relief);
    opening(out, g, [11.6, 13.4], [P + 0.02, P + 3.2], 7.75, lod, { color: c.door });
    if (lod === 3)
      for (let i = 0; i < 11; i++)
        for (const y of [G1 - 1.48, G1 - 1.12])
          onWall(
            out,
            'glazing',
            g,
            [10.68 + i * 0.35, 10.86 + i * 0.35],
            [y, y + 0.2],
            7.75,
            [0.42, 0.46],
            c.cut,
          );
    rail(out, g, [-7.5, -5.05], F, 10.0, lod);
    rail(out, g, [-3.05, 1.5], F, 8.4, lod);
    rail(out, g, [10.0, 15.15], F, 8.15, lod);
    rail(out, w, [6.75, 9.25], F, -8.35, lod);
    // First-floor awnings.
    awning(out, g, [-8.45, -3.72], 10.1, G1, 1.05, 0.62, [1.05, 0.5]);
    awning(out, w, [6.0, 10.1], -8.45, G1, 1.05, 0.62, [0, 1.05]);
    awning(out, g, [-3.72, 2.08], 8.5, G1, 1.05, 0.62, [0, 0]);
    awning(out, g, [2.75, 9.3], 10.15, G1, 1.45, 0.62, [0.45, 0.45]);
    awning(out, g, [9.85, 15.25], 7.75, G1, 1.15, 0.62, [0, 1.15]);
  }
  // East side: five bays, an estimate in the rhythm of the photographed sides.
  if (lod)
    for (const [i, z] of [-4.6, -2.1, 0.55, 3.2, 5.8].entries()) {
      opening(out, e, [z - 0.62, z + 0.62], [P + 0.95, P + 4.1], 15.25, lod);
      opening(out, e, [z - 0.62, z + 0.62], [F + 0.95, F + 3.6], 15.25, lod);
      if (i % 2) rail(out, e, [z - 1.05, z + 1.05], F, 15.6, lod);
    }
  if (lod) awning(out, e, [-6.15, 7.75], 15.25, G1, 0.95, 0.5, [0.95, 1.15]);
  // Street wings: a two-column veranda with a balcony and a three-part window above.
  for (const [m, half] of [
    [-1.2, 2.2],
    [12.95, 2.05],
  ]) {
    if (!lod) {
      onWall(out, 'glazing', st, [m - 1.3, m + 1.3], [P + 0.5, P + 3.9], wing, [0, 0.06], c.window);
      onWall(out, 'glazing', st, [m - 1.3, m + 1.3], [F + 0.9, F + 3.6], wing, [0, 0.06], c.window);
      continue;
    }
    opening(out, st, [m - half * 0.8, m + half * 0.8], [P + 0.02, P + 4.3], wing, lod, {
      mullions: 3,
    });
    for (const s of [-1, 1]) pier(out, m + s * half, -7.12, P, G1, 0.62, 0.62, lod, true);
    awning(out, st, [m - half - 0.2, m + half + 0.2], wing, G1, 1.62, 0.62, [0.4, 0.4]);
    rail(out, st, [m - half - 0.1, m + half + 0.1], F, -7.05, lod);
    span(out, 'roof', [m - half - 0.1, m + half + 0.1], [F - 0.12, F], [-7.2, wing], c.roof);
    tripleWindow(out, st, m, 1.65, [F + 0.95, F + 3.75], wing, lod);
    if (lod >= 2)
      onWall(
        out,
        'trim',
        st,
        [m - half - 0.25, m + half + 0.25],
        [P, P + 1.25],
        wing,
        [0, 0.05],
        c.marble,
      );
  }
}

/** The great coffered arch over the street entrance. */
function porch(out, lod) {
  const { radius: r, spring } = section.streetArch,
    front = -6.75,
    back = -3.6,
    st = SIDES.street;
  if (!lod) {
    span(out, 'walls', [1.75, 10.35], [P - 0.05, R], [front, back], c.terra);
    onWall(out, 'glazing', st, [AX - r, AX + r], [P, spring + r * 0.7], front, [0, 0.06], c.window);
    return;
  }
  for (const s of [-1, 1]) {
    const a = AX + s * r,
      b = s < 0 ? 1.75 : 10.35;
    const u = [Math.min(a, b), Math.max(a, b)];
    span(out, 'walls', u, [P - 0.05, R], [front, back], c.terra);
    onWall(out, 'trim', st, u, [P, P + 1.7], front, [0, 0.12], c.marble);
    // Pale carved piers carry the arch.
    const pierSpan = [a, a + s * 0.62].sort((p, q) => p - q);
    onWall(out, 'trim', st, pierSpan, [P + 1.7, spring], front, [0, 0.22], c.stone);
    if (lod >= 2) {
      onWall(
        out,
        'trim',
        st,
        [pierSpan[0] - 0.08, pierSpan[1] + 0.08],
        [spring - 0.55, spring],
        front,
        [0, 0.34],
        c.relief,
      );
      const side = s < 0 ? SIDES.east : SIDES.west;
      onWall(
        out,
        'trim',
        side,
        [front + 0.02, back],
        [P, P + 1.7],
        AX + s * r,
        [0, 0.07],
        c.marble,
      );
    }
  }
  const count = [0, 6, 10, 18][lod];
  const at = (i, z, q = 0) => {
    const t = Math.PI * (1 - i / count);
    return [AX + (r + q) * Math.cos(t), spring + (r + q) * Math.sin(t), z];
  };
  const top = E - 0.05;
  for (let i = 0; i < count; i++) {
    const p = at(i, front),
      q = at(i + 1, front),
      mid = (p[0] + q[0]) / 2;
    face(out, 'walls', [p, q, [q[0], top, front], [p[0], top, front]], [0, 0, -1], c.terra);
    face(
      out,
      'trim',
      [p, q, at(i + 1, back), at(i, back)],
      [AX - mid, spring - p[1], 0].map((v, k) => (k === 1 ? v - 0.5 : v)),
      i % 2 && lod === 3 ? c.marble : c.cream,
    );
  }
  span(out, 'walls', [AX - r, AX + r], [top - 0.02, R], [front, back], c.terra);
  beamPath(
    out,
    'trim',
    Array.from({ length: count + 1 }, (_, i) => at(i, front - 0.06, 0.16)),
    0.42,
    0.3,
    c.stone,
  );
  onWall(out, 'walls', st, [AX - r, AX + r], [P, spring + r - 0.05], back, [0, 0.0301], c.cream);
  opening(out, st, [AX - 1.6, AX + 1.6], [P + 0.02, P + 4.8], back - 0.03, lod, {
    color: c.door,
    mullions: 1,
  });
  opening(out, st, [AX - 0.72, AX + 0.72], [spring + 0.15, spring + 1.5], back - 0.03, lod);
  if (lod >= 2) {
    onWall(
      out,
      'trim',
      st,
      [AX - 1.95, AX + 1.95],
      [P + 5.1, P + 5.85],
      back - 0.03,
      [0, 0.16],
      c.stone,
    );
    rail(out, st, [AX - 1.55, AX + 1.55], spring - 1.05, back - 0.4, lod);
    // The carved crest over the crown of the arch.
    onWall(
      out,
      'trim',
      st,
      [AX - 0.85, AX + 0.85],
      [spring + r + 0.3, spring + r + 1.1],
      front,
      [0, 0.3],
      c.stone,
    );
    onWall(
      out,
      'trim',
      st,
      [AX - 0.5, AX + 0.5],
      [spring + r + 1.1, spring + r + 1.75],
      front,
      [0, 0.24],
      c.relief,
    );
  }
}

/** Eaves, parapet and the roof deck. */
function crown(out, lod) {
  const runs = [
    ['garden', [-8.45, -3.72], 10.1, [1.05, 1.05]],
    ['west', [5.9, 10.1], -8.45, [0, 1.05]],
    ['garden', [-3.72, 2.1], 8.5, [0, 0]],
    ['garden', [9.85, 15.25], 7.75, [0, 1.05]],
    ['east', [-6.15, 7.75], 15.25, [1.05, 1.05]],
    ['street', [10.35, 15.25], -6.15, [0, 1.05]],
    ['street', [-6.0, 1.75], -6.15, [0, 0]],
  ];
  for (const [name, u, d, ext] of runs) {
    const side = SIDES[name];
    awning(out, side, u, d, E, 1.05, 0.66, ext);
    corbels(out, side, [u[0] + 0.3, u[1] - 0.3], E, d, lod);
    const s = side.n[0] + side.n[1],
      line = d - s * 0.02;
    if (lod < 2) {
      onWall(out, 'walls', side, u, [R - 0.35, T], line - s * 0.32, [0, 0.34], c.terraDark);
      if (!lod) {
        const [p, q] = [side.at(u[0], line - s * 0.32), side.at(u[1], line - s * 0.32)];
        face(
          out,
          'walls',
          [
            [p[0], R - 0.35, p[1]],
            [q[0], R - 0.35, q[1]],
            [q[0], T, q[1]],
            [p[0], T, p[1]],
          ],
          [-side.n[0], 0, -side.n[1]],
          c.terraDark,
        );
      }
      continue;
    }
    onWall(out, 'walls', side, u, [R - 0.35, T - 0.2], line, [-0.32, 0], c.terraDark);
    onWall(out, 'trim', side, u, [T - 0.2, T], line, [-0.4, 0.08], c.mold);
    if (lod >= 2) {
      const count = Math.max(1, Math.round((u[1] - u[0]) / 2.1)),
        step = (u[1] - u[0]) / count;
      for (let i = 0; i < count; i++)
        onWall(
          out,
          'trim',
          side,
          [u[0] + step * (i + 0.14), u[0] + step * (i + 0.86)],
          [R + 0.42, T - 0.38],
          line,
          [0, 0.07],
          c.mold,
        );
    }
  }
  if (lod) {
    span(out, 'roof', [-7.0, 1.8], [R - 0.02, R + 0.1], [-5.8, 8.2], c.roof);
    span(out, 'roof', [1.8, 10.3], [R - 0.02, R + 0.1], [-6.7, 10.1], c.roof);
    span(out, 'roof', [10.3, 14.95], [R - 0.02, R + 0.1], [-5.8, 7.45], c.roof);
    for (const [x, z] of [
      [14.68, 7.2],
      [14.68, -5.6],
      [-5.4, -5.6],
    ]) {
      box(out, 'trim', x, R - 0.3, z, 1.5, T - R + 0.62, 1.5, c.relief);
      if (lod >= 2) box(out, 'trim', x, T + 0.32, z, 1.2, 0.2, 1.2, c.mold);
    }
  }
}

const round = (out, slot, [x, z], profile, sides, color) =>
  loft(
    out,
    slot,
    profile.map(([y, r]) => radialRing(y, r, r, sides, [x, z], Math.PI / 8)),
    color,
  );

/** Bell roof with a ringed finial. */
function pinnacle(out, x, z, y, height, radius, lod) {
  const profile = !lod
    ? [
        [0, 0.95],
        [0.45, 0.62],
        [1, 0.06],
      ]
    : lod === 1
      ? [
          [0, 0.8],
          [0.24, 0.98],
          [0.62, 0.26],
          [1, 0.08],
        ]
      : lod === 2
        ? [
            [0, 0.7],
            [0.14, 0.68],
            [0.2, 1],
            [0.42, 0.66],
            [0.66, 0.2],
            [0.75, 0.32],
            [0.84, 0.15],
            [1, 0.05],
          ]
        : [
            [0, 0.72],
            [0.12, 0.66],
            [0.2, 1],
            [0.29, 0.94],
            [0.42, 0.66],
            [0.6, 0.3],
            [0.68, 0.2],
            [0.75, 0.32],
            [0.82, 0.16],
            [0.9, 0.2],
            [1, 0.04],
          ];
  round(
    out,
    'trim',
    [x, z],
    profile.map(([t, r]) => [y + t * height, r * radius]),
    [4, 5, 8, 10][lod],
    c.crown,
  );
}

/** One of the two roof pavilions; `s` is +1 on the garden side and -1 on the street side. */
function pavilion(out, s, lod) {
  const {
    towers,
    front,
    depth,
    rail: railTop,
    opening: open,
    ridge,
    pinnacleTop,
  } = section.pavilion;
  const side = s > 0 ? SIDES.garden : SIDES.street,
    z0 = s > 0 ? front : section.pavilion.streetFront,
    deck = railTop - 1.05;
  const inner = z0 - s * depth;
  const zz = (a, b) => [Math.min(a, b), Math.max(a, b)];
  // Corbelled deck.
  span(out, 'walls', [towers[0], towers[1]], [R - 0.2, deck], zz(z0 - s * 0.3, inner), c.terra);
  if (lod >= 2) {
    span(
      out,
      'trim',
      [towers[0] + 1.4, towers[1] - 1.4],
      [deck - 0.3, deck],
      zz(z0, z0 - s * 0.32),
      c.mold,
    );
    // The deep shade between the brackets.
    onWall(
      out,
      'walls',
      side,
      [towers[0] + 1.64, towers[1] - 1.64],
      [R - 0.16, deck - 0.36],
      z0 - s * 0.3,
      [0, 0.03],
      c.cut,
    );
  }
  for (const x of [towers[0] + 0.75, towers[1] - 0.75]) {
    const z = z0 - s * 0.72;
    if (lod === 1) {
      round(
        out,
        'trim',
        [x, z],
        [
          [E - 2.55, 0.14],
          [E - 1.55, 0.5],
          [E - 0.3, 1.22],
        ],
        8,
        c.relief,
      );
      span(
        out,
        'walls',
        [x - 0.88, x + 0.88],
        [E - 0.3, railTop],
        [z - 0.88, z + 0.88],
        c.terraDark,
      );
      for (const dx of [-0.5, 0.5])
        box(out, 'walls', x + dx, railTop, z, 0.42, open - railTop, 1.42, c.terra);
      span(out, 'trim', [x - 0.98, x + 0.98], [open, ridge - 0.5], [z - 0.98, z + 0.98], c.relief);
    } else if (lod) {
      loft(
        out,
        'trim',
        [
          [E - 2.55, 0.2],
          [E - 2.0, 0.62],
          [E - 1.55, 0.6],
          [E - 0.7, 1.3],
          [E - 0.3, 1.72],
        ].map(([y, a]) => chamferedRectangle(x, y, z, a, a, 0.12)),
        c.relief,
      );
      span(out, 'walls', [x - 0.88, x + 0.88], [E - 0.3, deck], [z - 0.88, z + 0.88], c.terraDark);
      span(out, 'trim', [x - 0.8, x + 0.8], [deck, railTop], [z - 0.8, z + 0.8], c.relief);
      for (const dx of [-0.5, 0.5])
        for (const dz of [-0.5, 0.5])
          box(out, 'walls', x + dx, railTop, z + dz, 0.42, open - railTop, 0.42, c.terra);
      span(out, 'trim', [x - 0.92, x + 0.92], [open, ridge - 0.55], [z - 0.92, z + 0.92], c.relief);
      if (lod >= 2) {
        span(
          out,
          'trim',
          [x - 1.04, x + 1.04],
          [open + 0.42, open + 0.62],
          [z - 1.04, z + 1.04],
          c.mold,
        );
        box(out, 'trim', x, ridge - 0.55, z, 1.32, 0.4, 1.32, c.crown);
      }
    } else
      span(
        out,
        'walls',
        [x - 0.88, x + 0.88],
        [E - 0.6, ridge - 0.5],
        [z - 0.88, z + 0.88],
        c.terra,
      );
    pinnacle(out, x, z, ridge - 0.52, pinnacleTop - ridge + 0.52, 0.98, lod);
  }
  const a = towers[0] + 1.6,
    b = towers[1] - 1.6,
    count = lod ? 3 : 2;
  for (const z of [z0 - s * 0.42, inner + s * 0.35]) {
    const front = z === z0 - s * 0.42;
    if (lod > 1 || (lod && front)) rail(out, side, [a, b], deck, z, front ? lod : 2);
    if (!lod && !front) continue;
    for (let i = 1; i < count; i++) {
      const x = a + ((b - a) * i) / count;
      box(out, 'walls', x, deck, z, 0.5, open - deck, 0.5, c.terra);
      if (lod >= 2) box(out, 'trim', x, open - 0.5, z, 0.78, 0.5, 0.66, c.relief);
    }
  }
  span(out, 'trim', [a - 0.05, b + 0.05], [open, open + 0.55], zz(z0 - s * 0.05, inner), c.mold);
  // Ribbed barrel roof.
  const mid = (z0 - s * 0.05 + inner) / 2,
    half = Math.abs(z0 - s * 0.05 - inner) / 2,
    y0 = open + 0.55,
    arc = [
      [-half, y0],
      [-half * 0.72, ridge - 0.28],
      [0, ridge],
      [half * 0.72, ridge - 0.28],
      [half, y0],
    ].filter((_, i) => lod || i % 2 === 0);
  for (let i = 1; i < arc.length; i++) {
    const [p, q] = [arc[i - 1], arc[i]];
    face(
      out,
      'trim',
      [
        [a, p[1], mid + p[0]],
        [b, p[1], mid + p[0]],
        [b, q[1], mid + q[0]],
        [a, q[1], mid + q[0]],
      ],
      [0, 1, (p[0] + q[0]) / 2],
      c.mold,
    );
  }
  // Closed ends of the barrel.
  for (const [x, out0] of [
    [a, -1],
    [b, 1],
  ])
    for (let i = 2; i < arc.length; i++)
      face(
        out,
        'trim',
        [arc[0], arc[i - 1], arc[i]].map(([dz, y]) => [x, y, mid + dz]),
        [out0, 0, 0],
        c.mold,
      );
  if (lod < 2) return;
  for (let x = a + 0.3; x < b; x += lod === 3 ? 0.62 : 1.05)
    beamPath(
      out,
      'trim',
      arc.map(([dz, y]) => [x, y + 0.03, mid + dz]),
      0.16,
      0.1,
      c.relief,
    );
  const crests = lod === 3 ? 6 : 4;
  for (let i = 0; i < crests; i++) {
    const x = a + ((b - a) * (i + 0.5)) / crests;
    pinnacle(out, x, mid, ridge - 0.02, 0.72, 0.3, lod === 3 ? 1 : 0);
  }
  for (let i = 0; i <= 3; i++)
    beam(
      out,
      'trim',
      [a + ((b - a) * i) / 3, R - 0.95, z0 - s * 0.62],
      [a + ((b - a) * i) / 3, deck - 0.32, z0 - s * 0.05],
      0.34,
      0.4,
      c.relief,
    );
}

/** The open roof hall between the two pavilions: two rows of heavy framed piers. */
function pergola(out, lod) {
  if (!lod) return;
  const { rows, top } = section.pergola;
  for (const x of rows)
    for (const [z0, z1] of section.pergola.frames) {
      if (lod > 1)
        span(out, 'walls', [x - 0.5, x + 0.5], [R + 0.1, R + 1.15], [z0, z1], c.terraDark);
      for (const z of [z0 + 0.42, z1 - 0.42])
        box(out, 'walls', x, R + 0.1, z, 0.72, top - R - 0.7, 0.72, c.terra);
      span(out, 'trim', [x - 0.48, x + 0.48], [top - 0.6, top], [z0 - 0.12, z1 + 0.12], c.mold);
      if (lod >= 2)
        for (const z of [z0 + 0.42, z1 - 0.42])
          box(out, 'trim', x, top - 0.02, z, 1.05, 0.3, 1.05, c.relief);
    }
}

function dome(out, lod) {
  const { center, radius, base, drumTop, shoulder, height } = section.dome;
  const [x, z] = center,
    sides = [7, 10, 18, 28][lod];
  if (!lod) box(out, 'trim', x, R - 0.2, z, 4.5, drumTop - R + 0.2, 4.5, c.relief);
  else if (lod === 1)
    loft(
      out,
      'trim',
      [
        [R - 0.2, 4.9],
        [drumTop - 0.35, 4.75],
        [drumTop, 4.2],
      ].map(([y, w]) => chamferedRectangle(x, y, z, w, w, 0.95)),
      c.relief,
    );
  else {
    loft(
      out,
      'trim',
      [
        [R - 0.2, 5.0],
        [base, 5.0],
        [base + 0.02, 4.55],
        [drumTop - 0.75, 4.55],
        [drumTop - 0.7, 4.95],
        [drumTop - 0.35, 4.95],
        [drumTop, 4.2],
      ].map(([y, w]) => chamferedRectangle(x, y, z, w, w, 0.95)),
      c.relief,
    );
    if (lod >= 2)
      for (const [dx, dz] of [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ]) {
        const w = dx ? [0.5, 1.7] : [1.7, 0.5];
        box(
          out,
          'trim',
          x + dx * 2.36,
          base - 0.4,
          z + dz * 2.36,
          w[0],
          drumTop - base - 0.35,
          w[1],
          c.mold,
        );
        box(
          out,
          'trim',
          x + dx * 2.6,
          base + 0.2,
          z + dz * 2.6,
          w[0] * 0.8,
          1.35,
          w[1] * 0.55,
          c.crown,
        );
      }
  }
  const profile =
    lod === 1
      ? [
          [drumTop - 0.04, 1.08],
          [drumTop + 0.52, 1.06],
          [drumTop + 1.85, 0.985],
          [drumTop + 2.9, 0.77],
          [shoulder + 0.35, 0.2],
        ]
      : lod
        ? [
            [drumTop - 0.04, 0.98],
            [drumTop + 0.16, 1.1],
            [drumTop + 0.5, 1.09],
            [drumTop + 0.56, 0.95],
            [drumTop + 1.15, 1],
            [drumTop + 1.85, 0.985],
            [drumTop + 2.55, 0.88],
            [drumTop + 3.1, 0.7],
            [shoulder, 0.44],
            [shoulder + 0.35, 0.2],
          ]
        : [
            [drumTop - 0.04, 1.05],
            [drumTop + 1.4, 1],
            [drumTop + 2.9, 0.75],
            [shoulder + 0.35, 0.18],
          ];
  round(
    out,
    'trim',
    center,
    profile.map(([y, r]) => [y, r * radius]),
    sides,
    c.crown,
  );
  pinnacle(out, x, z, shoulder + 0.2, height - shoulder - 0.2, 0.42, lod);
  if (lod === 3)
    for (let i = 0; i < 28; i++) {
      const a = (Math.PI * 2 * i) / 28;
      box(
        out,
        'trim',
        x + Math.cos(a) * radius * 1.09,
        drumTop + 0.06,
        z + Math.sin(a) * radius * 1.09,
        0.2,
        0.3,
        0.2,
        c.mold,
      );
    }
}

/** The round stair bay between the tower and the garden dome. */
function stairBay(out, lod) {
  const { center, radius, top } = section.stairBay;
  const sides = [6, 10, 18, 28][lod];
  const ring = (y, r) => radialRing(y, r, r, sides, center, Math.PI / 8);
  if (!lod) {
    loft(out, 'walls', [ring(FOOT, radius + 0.1), ring(top - 0.5, radius)], c.terra);
    loft(out, 'trim', [ring(top - 0.5, radius + 0.75), ring(top + 0.4, radius * 0.5)], c.mold);
    return;
  }
  loft(
    out,
    'plinth',
    [
      ...(lod > 1
        ? [ring(FOOT, radius + 0.3), ring(0.8, radius + 0.12)]
        : [ring(FOOT, radius + 0.2)]),
      ring(P - 0.02, radius + 0.12),
    ],
    c.plinth,
  );
  if (lod > 1)
    loft(out, 'trim', [ring(P - 0.3, radius + 0.26), ring(P + 0.03, radius + 0.26)], c.plinthDark);
  loft(out, 'walls', [ring(P, radius), ring(F + 0.95, radius)], c.terra);
  loft(out, 'glazing', [ring(F + 0.94, radius - 0.42), ring(top - 0.5, radius - 0.42)], c.window);
  if (lod > 1) {
    loft(out, 'trim', [ring(F - 0.45, radius + 0.14), ring(F - 0.1, radius + 0.14)], c.mold);
    loft(out, 'trim', [ring(P + 0.02, radius + 0.07), ring(P + 1.3, radius + 0.07)], c.marble);
  }
  const count = [0, 8, 14, 18][lod];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * (i + 0.5)) / count;
    if (Math.cos(a) > 0.35) continue;
    const [x, z] = [
      center[0] + Math.cos(a) * (radius - 0.14),
      center[1] + Math.sin(a) * (radius - 0.14),
    ];
    round(
      out,
      'trim',
      [x, z],
      lod < 3
        ? [
            [F + 0.95, 0.16],
            [top - 0.56, 0.2],
          ]
        : [
            [F + 0.95, 0.15],
            [top - 0.95, 0.13],
            [top - 0.56, 0.24],
          ],
      lod < 3 ? 4 : 6,
      c.marble,
    );
  }
  loft(
    out,
    'trim',
    (lod === 1
      ? [
          [top - 0.5, radius + 0.75],
          [top - 0.3, radius + 0.75],
          [top + 0.42, radius * 0.5],
        ]
      : [
          [top - 0.6, radius + 0.05],
          [top - 0.42, radius + 0.75],
          [top - 0.3, radius + 0.75],
          [top + 0.1, radius * 0.86],
          [top + 0.42, radius * 0.5],
          [top + 0.5, radius * 0.1],
        ]
    ).map(([y, r]) => ring(y, r)),
    c.mold,
  );
  if (lod >= 2) {
    const [x, z] = [center[0] - radius, center[1] + 0.6];
    span(out, 'glazing', [x - 0.02, x + 0.4], [P + 1.6, P + 3.4], [z - 0.3, z + 0.3], c.window);
  }
}

const square = (x, z, y, half, chamfer) => chamferedRectangle(x, y, z, half * 2, half * 2, chamfer);

/** The tower for the two far levels: the same outline and tiers with few faces. */
function farTower(out, lod) {
  const { center, baseHalf, shaftHalf, levels, spire, crowns, height, faceSpire, cornerSpire } =
    section.tower;
  const [x, z] = center,
    { hall, tiers, cornice } = levels;
  const faces = [SIDES.garden, SIDES.street, SIDES.east, SIDES.west];
  const outer = [SIDES.street, SIDES.west];
  const reach = (side, q) => (side.n[0] ? x + side.n[0] * q : z + side.n[1] * q),
    along = (side) => (side.n[0] ? z : x);
  plinthFor(lod).forEach(([y0, y1, d], i) => {
    const color = i % 2 ? c.plinthDark : c.plinth;
    box(out, 'plinth', x, y0, z, (baseHalf + d) * 2, y1 - y0 + 0.04, (baseHalf + d) * 2, color);
    for (const side of outer) {
      const m = along(side);
      onWall(
        out,
        'plinth',
        side,
        [m - 2.55 - d, m + 2.55 + d],
        [y0, y1 + 0.08],
        reach(side, baseHalf - 0.5),
        [0, 1.85 + d],
        color,
      );
    }
  });
  box(out, 'walls', x, P, z, 7.0, hall - P, 7.0, lod ? c.terraDark : c.stoneDark);
  for (const side of outer) {
    const m = along(side),
      d = reach(side, 3.5);
    if (lod)
      onWall(out, 'trim', side, [m - 1.75, m + 1.75], [P, hall - 0.1], d, [0, 0.06], c.stone);
    onWall(
      out,
      'glazing',
      side,
      [m - 1.35, m + 1.35],
      [P + 0.9, hall - 1.5],
      d,
      [0, 0.11],
      c.window,
    );
    if (lod)
      for (const s of [-1, 1]) {
        const [px, pz] = side.at(m + s * 2.0, reach(side, 4.85));
        box(out, 'trim', px, P, pz, 1.05, hall - P - 0.1, 1.05, c.stone);
      }
  }
  if (lod)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        round(
          out,
          'trim',
          [x + sx * 3.62, z + sz * 3.62],
          [
            [P, 0.76],
            [hall - 0.1, 0.8],
          ],
          5,
          c.stone,
        );
  const slabHalf = lod ? 4.95 : 5.5;
  loft(
    out,
    'trim',
    [square(x, z, hall - 0.1, slabHalf, 1.4), square(x, z, hall + 0.5, 4.2, 1.1)],
    c.mold,
  );
  if (lod)
    for (const side of outer) {
      const m = along(side);
      awning(
        out,
        side,
        [m - 2.65, m + 2.65],
        reach(side, 4.15),
        hall - 0.06,
        2.3,
        0.54,
        [0.25, 0.25],
      );
    }
  loft(
    out,
    'walls',
    [square(x, z, hall, shaftHalf, 1.15), square(x, z, cornice, shaftHalf - 0.12, 1.15)],
    c.terra,
  );
  if (!lod) {
    for (const [y0, , d] of tiers)
      box(out, 'trim', x, y0 - 0.2, z, d * 1.8, 1.05, d * 1.8, c.relief);
    for (const side of faces) {
      const m = along(side);
      onWall(
        out,
        'glazing',
        side,
        [m - 1.3, m + 1.3],
        [tiers[0][0], cornice - 0.5],
        reach(side, shaftHalf),
        [0, 0.05],
        c.window,
      );
    }
  } else
    for (const [i, [y0, y1, d, half]] of tiers.entries())
      for (const side of faces) {
        if (side === SIDES.east && y0 < R - 1) continue;
        const m = along(side),
          d0 = reach(side, shaftHalf - 0.1),
          deep = d - shaftHalf + 0.1;
        onWall(
          out,
          'glazing',
          side,
          [m - 0.95, m + 0.95],
          [y0 + 0.3, y1 - 0.75],
          d0,
          [0.1, 0.18],
          c.window,
        );
        onWall(
          out,
          'trim',
          side,
          [m - half, m + half],
          [y0 - 0.25, y0 + 0.85],
          d0,
          [0, deep],
          c.relief,
        );
        if (outer.includes(side))
          for (const s of [-1, 1]) {
            const post = m + s * (half - 0.38);
            onWall(
              out,
              'walls',
              side,
              [post - 0.26, post + 0.26],
              [y0 + 0.8, y1],
              d0,
              [deep - 0.66, deep - 0.12],
              c.terra,
            );
          }
        if (i < tiers.length - 1)
          awning(out, side, [m - half, m + half], d0, y1 - 0.12, deep + 0.42, 0.5, [0.32, 0.32]);
        else
          onWall(
            out,
            'trim',
            side,
            [m - half + 0.06, m + half - 0.06],
            [y1 - 0.45, y1 - 0.02],
            d0,
            [0, deep - 0.08],
            c.relief,
          );
      }
  loft(
    out,
    'trim',
    [
      square(x, z, cornice - 0.05, shaftHalf + 0.4, 1.2),
      square(x, z, cornice + 0.55, shaftHalf + 0.15, 1.15),
    ],
    c.mold,
  );
  const rings = spire.filter((_, i) => i % 2 === 0);
  loft(
    out,
    'trim',
    rings.map(([y, half]) => square(x, z, y, half, half * 0.3)),
    c.spire,
  );
  if (lod) {
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const cup = cornice - 4.4;
        round(
          out,
          'trim',
          [x + sx * (shaftHalf - 0.42), z + sz * (shaftHalf - 0.42)],
          [
            [cup, 0.15],
            [cup + 1.4, 0.98],
            [cup + 2.15, 0.98],
          ],
          4,
          c.relief,
        );
        round(
          out,
          'trim',
          [x + sx * (shaftHalf - 0.95), z + sz * (shaftHalf - 0.95)],
          [
            [cornice + 0.4, 0.8],
            [cornerSpire, 0.5],
            [cornerSpire + 0.45, 0.64],
            [cornerSpire + 1.5, 0.05],
          ],
          4,
          c.crown,
        );
      }
    for (const side of faces) {
      for (const s of [-1, 1]) {
        const line = rings.map(([y, half]) =>
          [-0.24, 0.24].map((q) => {
            const [px, pz] = side.at(along(side) + s * half * 0.46 + q, reach(side, half + 0.12));
            return [px, y, pz];
          }),
        );
        for (let i = 1; i < line.length; i++)
          face(
            out,
            'trim',
            [...line[i - 1], line[i][1], line[i][0]],
            [side.n[0], 0.1, side.n[1]],
            c.rib,
          );
      }
      round(
        out,
        'trim',
        side.at(along(side), reach(side, shaftHalf - 0.55)),
        [
          [cornice + 0.5, 0.98],
          [faceSpire, 0.66],
          [faceSpire + 0.75, 0.86],
          [faceSpire + 1.35, 0.34],
          [faceSpire + 2.85, 0.05],
        ],
        5,
        c.crown,
      );
    }
  }
  for (const [y, r, h] of crowns) melon(out, center, y, r, h, lod);
  const [, small] = crowns;
  round(
    out,
    'trim',
    center,
    [
      [crowns[0][0] + crowns[0][2] * 0.8, 0.85],
      [small[0] + small[2], 0.32],
      [height - 1.1, 0.56],
      [height, 0.05],
    ].filter((_, i) => lod || i !== 1),
    5,
    c.crown,
  );
}

/** The sculpted tower: stone hall, three tiers of loggias and the ribbed spire. */
function tower(out, lod) {
  if (lod < 2) {
    farTower(out, lod);
    return;
  }
  const { center, baseHalf, shaftHalf, levels, spire, crowns, height } = section.tower;
  const [x, z] = center,
    { hall, tiers, cornice } = levels;
  const faces = [SIDES.garden, SIDES.street, SIDES.east, SIDES.west];
  const reach = (side, q) => (side.n[0] ? x + side.n[0] * q : z + side.n[1] * q),
    along = (side) => (side.n[0] ? z : x);
  // Plinth with a landing in front of the two outer faces.
  plinthSteps.forEach(([y0, y1, d], i) => {
    const slot = i === plinthSteps.length - 1 ? 'trim' : 'plinth',
      color = i % 2 ? c.plinthDark : c.plinth,
      lift = 0.04;
    box(out, slot, x, y0, z, (baseHalf + d) * 2, y1 - y0 + lift, (baseHalf + d) * 2, color);
    for (const side of [SIDES.street, SIDES.west]) {
      const m = along(side);
      onWall(
        out,
        slot,
        side,
        [m - 2.55 - d, m + 2.55 + d],
        [y0, y1 + lift * 2],
        reach(side, baseHalf - 0.5),
        [0, 1.85 + d],
        color,
      );
    }
  });
  // Stone hall.
  box(out, 'walls', x, P, z, 7.0, hall - P, 7.0, c.terraDark);
  for (const side of [SIDES.street, SIDES.west]) {
    const m = along(side),
      d = reach(side, 3.5);
    onWall(
      out,
      'glazing',
      side,
      [m - 1.35, m + 1.35],
      [P + 0.9, hall - 1.5],
      d,
      [0, 0.09],
      c.window,
    );
    onWall(out, 'trim', side, [m - 1.75, m - 1.35], [P, hall - 0.4], d, [0, 0.28], c.stoneDark);
    onWall(out, 'trim', side, [m + 1.35, m + 1.75], [P, hall - 0.4], d, [0, 0.28], c.stoneDark);
    onWall(
      out,
      'trim',
      side,
      [m - 1.35, m + 1.35],
      [hall - 1.5, hall - 0.4],
      d,
      [0, 0.24],
      c.stone,
    );
    onWall(out, 'trim', side, [m - 1.35, m + 1.35], [P, P + 0.9], d, [0, 0.3], c.stone);
    for (const s of [-1, 1]) {
      const [px, pz] = side.at(m + s * 2.0, reach(side, 4.85));
      const shaft = [
        [P, 0.6],
        [P + 1.25, 0.6],
        [P + 1.32, 0.44],
        [P + 2.7, 0.5],
        [P + 4.3, 0.66],
        [P + 5.5, 0.46],
        [P + 6.2, 0.5],
        [P + 6.9, 0.68],
        [hall - 0.1, 0.78],
      ];
      loft(
        out,
        'trim',
        shaft.map(([y, r]) => square(px, pz, y, r, 0.2)),
        c.stone,
      );
    }
    if (lod === 3) {
      // The stair that crosses the big window.
      const w = 2.7 / 9;
      for (let i = 0; i < 9; i++) {
        const k = side === SIDES.street ? 8 - i : i;
        onWall(
          out,
          'trim',
          side,
          [m - 1.35 + k * w, m - 1.35 + (k + 1) * w],
          [P + 4.9 - i * 0.24, P + 5.75 - i * 0.24],
          d,
          [0.09, 0.2],
          c.stone,
        );
      }
    }
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const at = [x + sx * 3.62, z + sz * 3.62];
      round(
        out,
        'trim',
        at,
        [
          [P, 0.8],
          [P + 2.1, 0.76],
        ],
        8,
        c.marble,
      );
      round(
        out,
        'trim',
        at,
        [
          [P + 2.08, 0.86],
          [P + 2.5, 0.7],
          [P + 3.4, 0.78],
          [P + 4.2, 0.66],
          [P + 5.2, 0.8],
          [P + 6.1, 0.66],
          [P + 7.2, 0.78],
          [hall - 0.1, 1.02],
        ],
        8,
        c.stone,
      );
    }
  const slab = (y, h, half, reachOut, wide) => {
    loft(
      out,
      'trim',
      [
        square(x, z, y, half, 1.4),
        square(x, z, y + 0.12, half, 1.4),
        square(x, z, y + h, half - 0.75, 1.1),
      ],
      c.mold,
    );
    for (const side of faces) {
      if (side === SIDES.east || side === SIDES.garden) continue;
      const m = along(side);
      awning(
        out,
        side,
        [m - wide, m + wide],
        reach(side, half - 0.8),
        y + 0.04,
        reachOut - half + 0.8,
        h - 0.06,
        [0.25, 0.25],
      );
    }
  };
  slab(hall - 0.1, 0.6, 4.95, 6.45, 2.65);
  // Shaft.
  loft(
    out,
    'walls',
    [square(x, z, hall, shaftHalf, 1.15), square(x, z, cornice, shaftHalf - 0.12, 1.15)],
    c.terra,
  );
  // Loggias.
  for (const [i, [y0, y1, d, half]] of tiers.entries())
    for (const side of faces) {
      if (side === SIDES.east && y0 < R - 1) continue;
      const m = along(side),
        d0 = reach(side, shaftHalf - 0.1),
        out0 = d - shaftHalf + 0.1;
      onWall(
        out,
        'glazing',
        side,
        [m - 0.95, m + 0.95],
        [y0 + 0.3, y1 - 0.75],
        d0,
        [0.1, 0.18],
        c.window,
      );
      onWall(
        out,
        'trim',
        side,
        [m - half, m + half],
        [y0 - 0.25, y0],
        d0,
        [0, out0 + 0.12],
        c.mold,
      );
      onWall(
        out,
        'trim',
        side,
        [m - half, m + half],
        [y0, y0 + 0.85],
        d0,
        [out0 - 0.22, out0],
        c.relief,
      );
      for (const s of [-1, 1]) {
        onWall(
          out,
          'trim',
          side,
          [m + s * (half - 0.12) - 0.11, m + s * (half - 0.12) + 0.11],
          [y0, y0 + 0.85],
          d0,
          [0.02, out0 - 0.22],
          c.relief,
        );
        const post = m + s * (half - 0.38);
        onWall(
          out,
          'walls',
          side,
          [post - 0.24, post + 0.24],
          [y0, y1 - 0.45],
          d0,
          [out0 - 0.62, out0 - 0.16],
          c.terra,
        );
        if (lod >= 2)
          onWall(
            out,
            'trim',
            side,
            [post - 0.36, post + 0.36],
            [y1 - 0.9, y1 - 0.45],
            d0,
            [out0 - 0.72, out0 - 0.04],
            c.relief,
          );
      }
      onWall(
        out,
        'trim',
        side,
        [m - half + 0.06, m + half - 0.06],
        [y1 - 0.45, y1 - 0.02],
        d0,
        [0, out0 - 0.08],
        c.relief,
      );
      if (i < tiers.length - 1)
        awning(out, side, [m - half, m + half], d0, y1 - 0.02, out0 + 0.42, 0.42, [0.32, 0.32]);
    }
  loft(
    out,
    'trim',
    [
      square(x, z, cornice - 0.15, shaftHalf + 0.05, 1.15),
      square(x, z, cornice + 0.1, shaftHalf + 0.45, 1.2),
      square(x, z, cornice + 0.35, shaftHalf + 0.45, 1.2),
      square(x, z, cornice + 0.55, shaftHalf + 0.05, 1.15),
    ],
    c.mold,
  );
  // Corner shrines on bracket cups.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const at = [x + sx * (shaftHalf - 0.42), z + sz * (shaftHalf - 0.42)];
      const cup = cornice - 4.4;
      round(
        out,
        'trim',
        at,
        [
          [cup, 0.12],
          [cup + 0.3, 0.36],
          [cup + 0.5, 0.3],
          [cup + 1.25, 0.8],
          [cup + 1.45, 0.96],
          [cup + 2.15, 0.96],
        ],
        8,
        c.relief,
      );
      box(out, 'trim', at[0] + sx * 0.12, cup + 2.1, at[1] + sz * 0.12, 0.62, 2.1, 0.62, c.crown);
    }
  // Spire: a square with cut corners that curves in to the neck.
  const at = (h) => {
    const k = Math.max(
        1,
        spire.findIndex(([y]) => y >= h),
      ),
      [y0, a] = spire[k - 1],
      [y1, b] = spire[k];
    return a + ((b - a) * (h - y0)) / (y1 - y0);
  };
  loft(
    out,
    'trim',
    spire.map(([y, half]) => square(x, z, y, half, half * 0.3)),
    c.spire,
  );
  // Eight notched ribs, two on every face.
  const ribs = spire.slice(0, -1).filter(([y]) => y > cornice + 0.4);
  for (const side of faces)
    for (const s of [-1, 1]) {
      const line = ribs.map(([y, half]) => {
        const [px, pz] = side.at(along(side) + s * half * 0.46, reach(side, half + 0.03));
        return [px, y, pz];
      });
      beamPath(out, 'trim', line, 0.46, 0.2, c.rib);
      if (lod === 3)
        for (let h = cornice + 1; h < ribs.at(-1)[0]; h += 0.62) {
          const half = at(h),
            u = along(side) + s * half * 0.46;
          onWall(
            out,
            'trim',
            side,
            [u - 0.29, u + 0.29],
            [h, h + 0.2],
            reach(side, half),
            [0.02, 0.21],
            c.crown,
          );
        }
    }
  // Small spires: one on every face, one on every corner.
  for (const side of faces) {
    const m = along(side),
      y0 = cornice + 0.5,
      y1 = section.tower.faceSpire;
    const [px, pz] = side.at(m, reach(side, shaftHalf - 0.55));
    loft(
      out,
      'trim',
      [
        [y0, 0.95],
        [y0 + 2.6, 0.9],
        [y1, 0.66],
      ].map(([y, r]) => square(px, pz, y, r, 0.2)),
      c.spire,
    );
    melon(out, [px, pz], y1 + 0.75, 0.8, 0.62, lod - 1);
    pinnacle(out, px, pz, y1 + 1.2, 1.65, 0.36, lod - 1);
    if (lod >= 2) {
      onWall(
        out,
        'trim',
        side,
        [m - 0.85, m + 0.85],
        [y0, y0 + 0.75],
        reach(side, shaftHalf + 0.3),
        [0, 0.3],
        c.mold,
      );
      onWall(
        out,
        'trim',
        side,
        [m - 0.5, m + 0.5],
        [y0 + 0.75, y0 + 1.7],
        reach(side, shaftHalf + 0.3),
        [0, 0.22],
        c.crown,
      );
    }
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const p = [x + sx * (shaftHalf - 0.95), z + sz * (shaftHalf - 0.95)],
        y1 = section.tower.cornerSpire;
      round(
        out,
        'trim',
        p,
        [
          [cornice + 0.4, 0.74],
          [y1, 0.52],
        ],
        6,
        c.spire,
      );
      melon(out, p, y1 + 0.42, 0.56, 0.4, lod - 1);
      pinnacle(out, ...p, y1 + 0.72, 0.8, 0.24, lod - 1);
    }
  for (const [y, r, h] of crowns) melon(out, center, y, r, h, lod);
  const [neck, small] = crowns;
  round(
    out,
    'trim',
    center,
    [
      [spire.at(-1)[0] - 0.05, spire.at(-1)[1] * 1.08],
      [neck[0], neck[1] * 0.6],
    ],
    12,
    c.spire,
  );
  round(
    out,
    'trim',
    center,
    [
      [neck[0] + neck[2] * 0.6, neck[1] * 0.42],
      [small[0], small[1] * 0.62],
    ],
    10,
    c.crown,
  );
  round(
    out,
    'trim',
    center,
    [
      [small[0] + small[2] * 0.6, 0.34],
      [small[0] + small[2] * 0.6 + 0.5, 0.28],
      [height - 1.15, 0.58],
      [height - 0.75, 0.36],
      [height - 0.4, 0.34],
      [height, 0.04],
    ],
    10,
    c.crown,
  );
}

/** Ribbed, flattened melon that crowns a spire. */
function melon(out, center, y, radius, half, lod) {
  const profile =
    lod === 2
      ? [
          [-1, 0.6],
          [-0.55, 0.92],
          [0.05, 1],
          [0.6, 0.82],
          [1, 0.42],
        ]
      : lod > 2
        ? [
            [-1, 0.58],
            [-0.72, 0.86],
            [-0.3, 0.99],
            [0.05, 1],
            [0.45, 0.9],
            [0.78, 0.68],
            [1, 0.42],
          ]
        : [
            [-1, 0.6],
            [-0.1, 1],
            [1, 0.42],
          ];
  const lobes = [6, 8, 11, 16][lod];
  const count = lod > 1 ? lobes * 2 : lobes;
  loft(
    out,
    'trim',
    profile.map(([t, r]) =>
      Array.from({ length: count }, (_, i) => {
        const a = Math.PI / 8 - (i / count) * Math.PI * 2,
          q = r * radius * (lod > 1 && i % 2 ? 0.9 : 1);
        return [center[0] + Math.cos(a) * q, y + t * half, center[1] + Math.sin(a) * q];
      }),
    ),
    c.crown,
  );
}

function build(out, lod) {
  far = lod < 2;
  basement(out, lod);
  body(out, lod);
  porch(out, lod);
  crown(out, lod);
  stairBay(out, lod);
  tower(out, lod);
  dome(out, lod);
  pavilion(out, 1, lod);
  pavilion(out, -1, lod);
  pergola(out, lod);
}

export const palaceSkyline = (out) => build(out, 0);
export const palaceDistrict = (out) => build(out, 1);
export const palaceStreet = (out) => build(out, 2);
export const palaceCloseup = (out) => build(out, 3);

const recipe = 'baron-empain-palace-model.mjs';
const camera = [40, 38, 84],
  lookAt = [-1.2, 16.4, 0.5];
const authoredLevels = Object.fromEntries(
  [
    ['district', 'palaceDistrict', 0.36],
    ['street', 'palaceStreet', 0.16],
    ['closeup', 'palaceCloseup', 0.06],
  ].map(([level, entry, errorMeters]) => [level, { export: entry, errorMeters, surfaces }]),
);

export const palaceModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  surfaces,
  build: palaceCloseup,
  category: 'palace',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'The restored Heliopolis palace in terracotta and carved stone: a high ribbed tower on the west corner, a low garden dome, two floors of open galleries on a raised basement, a great arch over the street entrance and two roof pavilions with bell pinnacles.',
  camera,
  lookAt,
  buildingCutout: {
    outline,
    minimumCoverage: 0.9,
    basis: 'Named palace envelope, OpenStreetMap way 24886453.',
  },
  mediumFiContext: {
    scale: 0.89,
    groundY: 0,
  },
  portableGroundY: -0.15,
  embeddedCanonicalGraphs: ['plaster_lime', 'stone_sandstone_raw', 'concrete_plain'],
  qaCameras: [
    {
      name: 'restored-garden-elevation-and-spire',
      position: [-10, 15, 78],
      lookAt: [0.4, 19.6, 0],
    },
    {
      name: 'carved-galleries-dome-and-roof-pavilion',
      position: [-17, 21, 38],
      lookAt: [0.6, 13.2, 6],
    },
    {
      name: 'northwest-entrances-and-tower',
      position: [22, 13, -56],
      lookAt: [-0.6, 17.6, -5],
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `whole-baron-empain-palace-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'palaceSkyline',
    errorMeters: 0.78,
    surfaces,
    authoredLevels,
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license, OpenStreetMap ODbL 1.0, facts read from one CC0 photograph and from CC BY and CC BY-SA 4.0 photographs named in reference-rights/open-review.md.',
};
