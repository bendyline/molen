import {
  loft,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ochre: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.9, metallic: 0 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88, metallic: 0 },
  screen: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  sheet: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.7, metallic: 0.1 },
  garden: { slot: 'roof', graph: 'gravel', roughness: 0.95, metallic: 0 },
  quay: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3, metallic: 0.08 },
};

const cream = [0.7, 0.65, 0.55];
const hollow = [0.105, 0.066, 0.036];
const concrete = [0.35, 0.24, 0.125];
const soffit = [0.33, 0.21, 0.1];
const stained = [0.2, 0.135, 0.07];
const white = [0.78, 0.77, 0.74];
const sheet = [0.2, 0.2, 0.195];
const soil = [0.17, 0.115, 0.06];
const grass = [0.2, 0.185, 0.07];
const paving = [0.42, 0.4, 0.36];
const pane = [0.05, 0.075, 0.085];
const steel = [0.06, 0.06, 0.06];
const gray = [0.32, 0.32, 0.31];
const bark = [0.42, 0.37, 0.31];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const foot = -4;
// +X runs south along the quay, +Z faces the avenue. Lengths follow the map.
const half = 11.33;
const north = 12.6; // north end of the new building, south end of the old roof
const south = 100.6;
const spanNorth = 24.95;
const spanSouth = 87.6;
const under = 6; // eleven rows of one-metre panels above, six more at the foot
const top = 17;
const shed = -73;
const eaves = 10.9;
const ridge = 13.5;
const tip = -100.55;

const put = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);

/** Upright planes: `u` runs to the right as seen from outside, `d` points outward. */
const street = (z) => (u, y, d) => [u, y, z + d];
const water = (z) => (u, y, d) => [-u, y, z - d];
const northEnd = (x) => (u, y, d) => [x - d, y, u];

function face(out, slot, at, points, d, color) {
  const [a, b] = [at(0, 0, 0), at(0, 0, 1)];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    points.map(([u, y]) => at(u, y, d)),
    b.map((v, i) => v - a[i]),
    (p) => [p[0] + p[2], p[1]],
    color,
  );
}
const rect = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];

function noise(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One pierced panel, one metre square: a stem and three tapering twigs. */
function twigs(out, at, u, y, d, seed) {
  const r = noise(seed);
  const turn = Math.floor(r() * 4);
  const p = (a, b) => {
    const [c, e] = [a - 0.5, b - 0.5];
    const [f, g] = [
      [c, e],
      [-e, c],
      [-c, -e],
      [e, -c],
    ][turn];
    return [u + 0.5 + f, y + 0.5 + g];
  };
  const [a, b] = [0.32 + r() * 0.36, 0.3 + r() * 0.4];
  const w = 0.075;
  face(
    out,
    'screen',
    at,
    [p(a - w, 0.03), p(a + w, 0.03), p(b + w * 0.8, 0.97), p(b - w * 0.8, 0.97)],
    d,
    cream,
  );
  const first = r() < 0.5 ? 1 : -1;
  for (let i = 0; i < 3; i++) {
    const side = i % 2 ? -first : first;
    const s = 0.14 + i * 0.23 + r() * 0.1;
    const x = a + (b - a) * s;
    const end = side > 0 ? 0.96 : 0.04;
    const rise = Math.min(0.97, s + 0.12 + r() * 0.3);
    const base = [p(x, s - 0.09), p(x, s + 0.1)];
    const point = p(end, rise);
    face(
      out,
      'screen',
      at,
      side > 0 ? [base[0], point, base[1]] : [base[1], point, base[0]],
      d,
      cream,
    );
  }
}

/** The screen of one-metre panels along one long side. `mirror` marks the water side. */
function screen(out, at, mirror, detail) {
  const [u0, u1] = mirror ? [-south, -north] : [north, south];
  const [f0, f1] = mirror ? [-south, -spanSouth] : [spanSouth, south];
  const joint = 0.055;
  const cell = mix(hollow, cream, detail === 2 ? 0 : 0.3);
  const back = detail ? cell : mix(hollow, cream, 0.45);
  face(out, 'screen', at, rect(u0, u1, under, top), -0.2, back);
  face(out, 'screen', at, rect(f0, f1, 0, under), -0.2, back);
  if (!detail) return;
  const columns = Math.round(u1 - u0);
  const isFoot = (i) => (mirror ? i < 13 : i >= columns - 13);
  for (let i = 0; i <= columns; i++) {
    const u = u0 + i;
    const low = isFoot(i) || isFoot(i - 1) ? 0 : under;
    face(
      out,
      'screen',
      at,
      rect(Math.max(u0, u - joint), Math.min(u1, u + joint), low, top),
      0,
      cream,
    );
  }
  for (let y = 0; y <= top; y++) {
    const [a, b] = y < under ? [f0, f1] : [u0, u1];
    face(
      out,
      'screen',
      at,
      rect(a, b, Math.max(0, y - joint), Math.min(top, y + joint)),
      -0.03,
      cream,
    );
  }
  if (detail < 2) return;
  for (let i = 0; i < columns; i++)
    for (let y = isFoot(i) ? 0 : under; y < top; y++)
      twigs(out, at, u0 + i, y, -0.06, (mirror ? 7e5 : 1e5) + i * 131 + y * 7919);
}

function addition(out, detail) {
  const inner = half - 0.4;
  // Closed core behind the screens, the underside, the foot and the end walls.
  put(out, 'screen', north + 0.1, south - 0.1, under + 0.05, top - 0.05, -inner, inner, hollow);
  put(
    out,
    'ochre',
    spanNorth - 0.5,
    spanSouth + 0.3,
    under,
    under + 0.3,
    -half + 0.3,
    half - 0.3,
    soffit,
  );
  put(out, 'screen', spanSouth + 0.1, south - 0.1, foot, under + 0.1, -inner, inner, hollow);
  put(
    out,
    'ochre',
    spanSouth,
    spanSouth + 0.3,
    foot,
    under + 0.1,
    -half + 0.1,
    half - 0.1,
    concrete,
  );
  put(out, 'ochre', south - 0.3, south + 0.02, foot, top, -half + 0.1, half - 0.1, concrete);
  put(out, 'ochre', north - 0.02, north + 0.3, under, top, -half + 0.1, half - 0.1, concrete);
  put(
    out,
    'garden',
    north + 0.2,
    south - 0.2,
    top - 0.1,
    top + 0.06,
    -half + 0.1,
    half - 0.1,
    soil,
  );
  if (detail)
    for (const s of [-1, 1])
      put(
        out,
        'screen',
        north,
        south,
        top - 0.05,
        top + 0.12,
        Math.min(s * (half + 0.04), s * (half - 0.24)),
        Math.max(s * (half + 0.04), s * (half - 0.24)),
        cream,
      );
  screen(out, street(half), false, detail);
  screen(out, water(-half), true, detail);
}

/** Restaurant and terrace on the roof. */
function rooftop(out, detail) {
  const y = top;
  const depth = 8.5;
  const block = (x0, x1, h, z0 = -depth, z1 = depth) => {
    put(out, 'ochre', x0, x1, y, y + h, z0, z1, concrete);
    put(
      out,
      'garden',
      x0 + 0.25,
      x1 - 0.25,
      y + h - 0.1,
      y + h + 0.08,
      z0 + 0.25,
      z1 - 0.25,
      grass,
    );
  };
  if (!detail) {
    put(out, 'ochre', 18.7, 30.2, y, y + 3, -depth, depth, concrete);
    put(out, 'ochre', 46, 96.3, y, y + 4, -depth, depth, concrete);
    put(out, 'garden', 47, 95, y + 3.9, y + 4.06, -depth + 0.5, depth - 0.5, grass);
    for (const at of [street(depth), water(-depth)]) {
      const s = at(1, 0, 0)[0];
      face(
        out,
        'glass',
        at,
        s > 0 ? rect(47, 84.4, y + 0.2, y + 3.1) : rect(-84.4, -47, y + 0.2, y + 3.1),
        0.06,
        pane,
      );
    }
    return;
  }
  block(18.7, 24.4, 2.8);
  block(24.9, 30.2, 3.2);
  block(84.6, 88.6, 4);
  block(88.9, 96.3, 4);
  face(out, 'glass', street(depth), rect(26.4, 28.2, y + 0.1, y + 2.1), 0.05, steel);
  // Glazed dining room under a deep concrete roof with a planted top.
  const [x0, x1] = [46, 84.7];
  put(out, 'ochre', x0, x1, y + 3.05, y + 4, -depth, depth, concrete);
  put(out, 'garden', x0 + 0.3, x1 - 0.3, y + 3.9, y + 4.08, -depth + 0.3, depth - 0.3, grass);
  put(out, 'glass', x0 + 0.5, x1, y, y + 3.1, -depth + 0.9, depth - 0.9, pane);
  const bays = 6;
  for (let i = 0; i <= bays; i++) {
    const x = x0 + 0.35 + ((x1 - x0 - 0.7) * i) / bays;
    for (const z of [-depth + 0.35, depth - 0.35])
      put(out, 'ochre', x - 0.16, x + 0.16, y, y + 3.1, z - 0.2, z + 0.2, concrete);
    if (i && i < bays)
      put(out, 'screen', x - 0.3, x + 0.3, y + 3.95, y + 4.35, -depth + 0.1, depth - 0.1, cream);
    if (detail < 2 || i === bays) continue;
    const step = (x1 - x0 - 0.7) / bays / 4;
    for (let k = 1; k < 4; k++)
      for (const z of [-depth + 0.86, depth - 0.86])
        put(
          out,
          'glass',
          x + k * step - 0.04,
          x + k * step + 0.04,
          y + 0.05,
          y + 3.1,
          z - 0.06,
          z + 0.06,
          steel,
        );
  }
  // Steel pergola over the open terrace.
  put(out, 'sheet', 32.5, 43.5, y + 3, y + 3.16, -5.5, 5.5, gray);
  for (const x of [32.8, 38, 43.2])
    for (const z of [-5.2, 5.2])
      put(out, 'glass', x - 0.09, x + 0.09, y, y + 3.05, z - 0.09, z + 0.09, stained);
  if (detail < 2) return;
  for (const [x, z, r] of [
    [98.4, 9.6, 0.7],
    [98.8, 6.8, 0.8],
    [98.6, -8.6, 0.75],
    [15.2, 9.5, 0.7],
    [16.4, 6.2, 0.8],
    [15.4, -7.5, 0.75],
    [44.6, 9.4, 0.65],
  ])
    sphere(out, 'garden', [x, y + r * 0.7, z], [r, r * 0.95, r], [0.09, 0.12, 0.035], 7, 5);
}

/** The old port warehouse, Armazém 10. */
function warehouse(out, detail) {
  const w = half - 0.4;
  put(out, 'plaster', shed, north + 0.05, foot, eaves, -w, w, white);
  put(out, 'plaster', north, spanNorth, foot, under + 0.1, -w, w, white);
  const gable = [
    [-w, eaves],
    [w, eaves],
    [0, ridge - 0.12],
  ];
  const run = (slot, points, x0, x1, color) =>
    loft(
      out,
      slot,
      // Seen from the north end the section runs counterclockwise from street to water.
      [points.map(([z, y]) => [x1, y, -z]), points.map(([z, y]) => [x0, y, -z])].map((ring) =>
        [...ring].reverse(),
      ),
      color,
    );
  run('plaster', gable, shed, north, white);
  run(
    'sheet',
    [
      [-w - 0.35, eaves - 0.12],
      [w + 0.35, eaves - 0.12],
      [w + 0.35, eaves + 0.12],
      [0, ridge],
      [-w - 0.35, eaves + 0.12],
    ],
    shed + 0.25,
    north - 0.02,
    sheet,
  );
  if (!detail) return;
  // Shallow piers, base course and steel gates; the gates are an estimate.
  for (const [at, s] of [
    [street(w), 1],
    [water(-w), -1],
  ]) {
    const span = (a, b, y0, y1, d, slot, color) =>
      face(out, slot, at, s > 0 ? rect(a, b, y0, y1) : rect(-b, -a, y0, y1), d, color);
    span(shed, spanNorth, 0, 0.7, 0.04, 'plaster', gray);
    for (let i = 0; i < 5; i++) {
      const x = shed + 8.6 + i * 17.1;
      span(x - 2.1, x + 2.1, 0.1, 4.4, 0.08, 'glass', gray);
      if (detail < 2) continue;
      span(x - 0.04, x + 0.04, 0.1, 4.4, 0.11, 'glass', steel);
      span(x - 2.1, x + 2.1, 4.4, 4.6, 0.11, 'screen', paving);
      for (const k of [-1.4, -0.7, 0.7, 1.4])
        span(x + k - 0.025, x + k + 0.025, 0.2, 4.3, 0.11, 'glass', steel);
    }
  }
  if (detail === 2)
    for (let i = 0; i <= 10; i++) {
      const x = shed + 0.25 + i * 8.52;
      for (const s of [-1, 1])
        put(
          out,
          'plaster',
          x - 0.22,
          x + 0.22,
          foot,
          eaves - 0.1,
          Math.min(s * (w - 0.1), s * (w + 0.12)),
          Math.max(s * (w - 0.1), s * (w + 0.12)),
          white,
        );
    }
  // Glazed entrance below the canopy; its place is an estimate.
  const end = northEnd(shed);
  face(out, 'glass', end, rect(-4.5, 4.5, 0.1, 3.4), 0.06, pane);
  if (detail === 2)
    for (let i = 0; i <= 6; i++)
      face(out, 'glass', end, rect(-4.54 + i * 1.5, -4.46 + i * 1.5, 0.1, 3.4), 0.1, steel);
}

/** Concrete canopy with the round opening, on four short walls. */
function canopy(out, detail) {
  const [x0, x1, z0, z1] = [tip, shed + 0.05, -half, half];
  const [low, high] = [5.4, 6.7];
  const [cx, cz, r] = [-87.3, 0.54, 6.45];
  const n = [12, 24, 40][detail];
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ].map(([x, z]) => Math.atan2(z - cz, x - cx));
  const angles = [
    ...corners,
    ...Array.from({ length: n }, (_, i) => -Math.PI + (2 * Math.PI * (i + 0.5)) / n),
  ]
    .sort((a, b) => a - b)
    .filter((a, i, all) => !i || a - all[i - 1] > 1e-3);
  const rim = (a) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = Math.min(
      c > 0 ? (x1 - cx) / c : (x0 - cx) / c,
      s > 0 ? (z1 - cz) / s : (z0 - cz) / s,
    );
    return [cx + c * k, cz + s * k];
  };
  const hole = (a) => [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  const poly = (points, normal, color) =>
    out.addConvexPolygon(
      'ochre',
      'palette:#ffffff',
      points,
      normal,
      (p) => (normal[1] ? [p[0], p[2]] : [p[0] + p[2], p[1]]),
      color,
    );
  for (let i = 0; i < angles.length; i++) {
    const [a, b] = [angles[i], angles[(i + 1) % angles.length]];
    const [p, q, s, t] = [hole(a), hole(b), rim(b), rim(a)];
    // Counterclockwise from above in (x, -z) is a falling angle in (x, z).
    poly(
      [q, p, t, s].map(([x, z]) => [x, high, z]),
      [0, 1, 0],
      mix(soffit, stained, 0.6),
    );
    poly(
      [p, q, s, t].map(([x, z]) => [x, low, z]),
      [0, -1, 0],
      soffit,
    );
    const m = a + ((b - a + 2 * Math.PI) % (2 * Math.PI)) / 2;
    poly(
      [
        [p[0], low, p[1]],
        [p[0], high, p[1]],
        [q[0], high, q[1]],
        [q[0], low, q[1]],
      ].reverse(),
      [-Math.cos(m), 0, -Math.sin(m)],
      concrete,
    );
  }
  for (const [points, normal] of [
    [
      [
        [x0, z1],
        [x1, z1],
      ],
      [0, 0, 1],
    ],
    [
      [
        [x1, z1],
        [x1, z0],
      ],
      [1, 0, 0],
    ],
    [
      [
        [x1, z0],
        [x0, z0],
      ],
      [0, 0, -1],
    ],
    [
      [
        [x0, z0],
        [x0, z1],
      ],
      [-1, 0, 0],
    ],
  ]) {
    const [a, b] = points;
    poly(
      [
        [a[0], low, a[1]],
        [b[0], low, b[1]],
        [b[0], high, b[1]],
        [a[0], high, a[1]],
      ],
      normal,
      mix(concrete, stained, 0.55),
    );
  }
  for (const x of [tip + 0.35, shed - 1])
    for (const [a, b] of [
      [6.4, 11.2],
      [-11.1, -7.6],
    ])
      put(out, 'ochre', x, x + 0.55, foot, low + 0.05, a, b, concrete);
  if (!detail) return;
  // Round planter with its bench and the bare tree under the opening.
  const sides = detail === 2 ? 24 : 12;
  tube(out, 'ochre', [cx, foot, cz], [cx, 0.42, cz], 2.55, stained, sides);
  tube(out, 'ochre', [cx, 0.42, cz], [cx, 0.52, cz], 3, concrete, sides);
  tube(out, 'ochre', [cx, 0.5, cz], [cx, 1.6, cz], 2.6, concrete, sides);
  tube(out, 'garden', [cx, 1.5, cz], [cx, 1.64, cz], 2.4, soil, sides);
  const r2 = noise(11);
  tube(out, 'garden', [cx, 1.6, cz], [cx, 3, cz], 0.2, bark, 5);
  const limbs = detail === 2 ? 7 : 4;
  for (let i = 0; i < limbs; i++) {
    const a = (2 * Math.PI * (i + r2() * 0.5)) / limbs;
    const p = [cx + Math.cos(a) * 1.3, 5 + r2(), cz + Math.sin(a) * 1.3];
    tube(out, 'garden', [cx, 2.7, cz], p, 0.1, bark, 4);
    if (detail < 2) continue;
    for (const s of [-0.45, 0.1, 0.5]) {
      const q = [
        p[0] + Math.cos(a + s) * 1.5,
        p[1] + 1.4 + r2() * 0.9,
        p[2] + Math.sin(a + s) * 1.5,
      ];
      tube(out, 'garden', p, q, 0.045, bark, 3);
    }
  }
}

function museum(out, detail) {
  // Quay floor under the whole row.
  put(out, 'quay', tip, south, foot, 0.12, -half + 0.02, half - 0.02, paving);
  addition(out, detail);
  rooftop(out, detail);
  warehouse(out, detail);
  canopy(out, detail);
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildMaster = (out) => museum(out, 2);
