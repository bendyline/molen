import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.91 },
  joinery: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  boards: { slot: 'roof', graph: 'wood_plain', roughness: 0.94 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.84 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Shaded glass',
    metallic: 0.08,
    roughness: 0.28,
  },
};

const wood = rgb('6e604d');
const worn = rgb('827568');
const fresh = rgb('9a8569');
const shadow = rgb('605443');
const logs = rgb('665944');
const stone = rgb('928b77');
const base = rgb('77715f');
const cut = rgb('b5ad99');
const paint = rgb('b3ab9a');
const crossIron = rgb('69645b');
const window = rgb('52606a');
const roof = rgb('635d51');
const domeWood = ['b4b7b4', 'c1c3bd', 'bfc1ba', 'c5c7c2', 'b6b8b1'].map(rgb);
const { u, v } = site.frame;
const [naveX, naveZ] = site.coreCenter;
const map = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const xyz = (x, y, z) => {
  const p = map(x, z);
  return [p[0], y, p[1]];
};
const ring = (pts) => outwardRing(pts.map(([x, z]) => map(x, z)));
const plane = (a, b) => wallFace(map(...a), map(...b));
const rect = (x0, x1, z0, z1) =>
  ring([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);

function box(out, slot, x0, x1, y0, y1, z0, z1, color) {
  const f = plane([x0, z1], [x1, z1]);
  fbox(out, slot, f, 0, x1 - x0, y0, y1, z0 - z1, 0, color);
}

function octagon(cx, cz, radius) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [cx + Math.cos(a) * radius, cz + Math.sin(a) * radius];
  });
}

function octLoft(out, slot, x, z, sections, color) {
  loft(
    out,
    slot,
    sections.map(([y, r]) => ring(octagon(x, z, r)).map(([x, z]) => [x, y, z])),
    color,
    { cap: false },
  );
}

function logWall(out, x0, x1, z0, z1, top, tone) {
  extrude(out, 'logs', rect(x0, x1, z0, z1), 0.49, top, tone, { bottom: false, top: false });
}

/** Horizontal log ends read as rounded joints where a longitudinal wall meets a cross wall. */
function logEnd(out, x, z, y, side, level, tint) {
  const segments = level === 2 ? 4 : 7;
  const loop = (depth, r) =>
    Array.from({ length: segments }, (_, i) => {
      const a = (side * i * Math.PI * 2) / segments;
      return xyz(x + r * Math.cos(a), y + r * Math.sin(a), z + side * depth);
    });
  const inner = loop(-0.07, 0.145),
    edge = loop(0.25, 0.121);
  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    quad4(out, 'logs', inner[i], inner[j], edge[j], edge[i], tint);
    if (i > 0 && i < segments - 1) tri(out, 'joinery', edge[0], edge[i], edge[j], worn);
  }
}

function logCorners(out, xs, w, top, level) {
  if (level < 2) return;
  for (const [i, x] of xs.entries()) {
    for (let j = 0; 0.82 + j * 0.287 < top; j += level === 2 ? 2 : 1)
      for (const s of [-1, 1])
        logEnd(out, x, s * w, 0.82 + j * 0.287, s, level, (i + j) % 4 ? logs : fresh);
  }
}

function timberWindow(out, f, u, lower, width, height, level) {
  if (level === 0) return;
  opening(out, f, u, lower, width, height, {
    head: 'flat',
    glassSlot: 'glass',
    frameSlot: 'joinery',
    glass: window,
    frame: paint,
    frameWidth: level >= 2 ? 0.107 : 0.085,
    frameDepth: 0.074,
    sill: false,
    d: 0.085,
    mullions: level >= 2 ? 1 : 0,
    transoms: level >= 2 ? 2 : 0,
    mullionColor: cut,
  });
  const peak = lower + height + 0.31,
    shoulder = lower + height + 0.061;
  const l = u - width * 0.62,
    r = u + width * 0.62;
  tri(out, 'joinery', f.P(l, shoulder, 0.075), f.P(r, shoulder, 0.075), f.P(u, peak, 0.075), cut);
  if (level < 2) return;
  const p = (x, y) => f.P(x, y, 0.112);
  beam(out, 'joinery', p(l, shoulder), p(u, peak), 0.062, 0.091, worn);
  beam(out, 'joinery', p(u, peak), p(r, shoulder), 0.062, 0.091, worn);
  tri(
    out,
    'joinery',
    p(u - width * 0.52, lower + 0.015),
    p(u, lower - 0.25),
    p(u + width * 0.52, lower + 0.015),
    paint,
  );
}

function gable(out, x0, x1, z, width, eave, ridge, infill, level, carved = true) {
  const left = z - width,
    right = z + width;
  quad4(
    out,
    'boards',
    xyz(x0, eave, left),
    xyz(x0, ridge, z),
    xyz(x1, ridge, z),
    xyz(x1, eave, left),
    roof,
  );
  quad4(
    out,
    'boards',
    xyz(x0, ridge, z),
    xyz(x0, eave, right),
    xyz(x1, eave, right),
    xyz(x1, ridge, z),
    roof,
  );
  if (level > 0) {
    quad4(
      out,
      'boards',
      xyz(x1, eave - 0.09, left),
      xyz(x1, ridge - 0.09, z),
      xyz(x0, ridge - 0.09, z),
      xyz(x0, eave - 0.09, left),
      shadow,
    );
    quad4(
      out,
      'boards',
      xyz(x1, ridge - 0.09, z),
      xyz(x1, eave - 0.09, right),
      xyz(x0, eave - 0.09, right),
      xyz(x0, ridge - 0.09, z),
      shadow,
    );
  }
  if (infill) {
    tri(
      out,
      'logs',
      xyz(x0 + 0.045, eave, left + 0.13),
      xyz(x0 + 0.045, eave, right - 0.13),
      xyz(x0 + 0.045, ridge - 0.08, z),
      wood,
    );
    tri(
      out,
      'logs',
      xyz(x1 - 0.045, eave, right - 0.13),
      xyz(x1 - 0.045, eave, left + 0.13),
      xyz(x1 - 0.045, ridge - 0.08, z),
      logs,
    );
  }
  if (level === 0) return;
  for (const x of [x0, x1]) {
    for (const s of [-1, 1]) {
      const a = xyz(x, eave + 0.01, z + s * width),
        b = xyz(x, ridge + 0.03, z);
      beam(out, 'joinery', a, b, 0.075, 0.154, carved ? cut : worn);
      if (level < 2 || !carved) continue;
      const n = Math.floor(width * 3.6);
      for (let i = 0; i < n; i++) {
        const A = xyz(
          x,
          eave - (0.08 + (i % 2) * 0.045) + ((ridge - eave) * i) / n,
          z + s * width * (1 - i / n),
        );
        const B = xyz(
          x,
          eave - (0.16 + (i % 2) * 0.057) + ((ridge - eave) * (i + 0.5)) / n,
          z + s * width * (1 - (i + 0.5) / n),
        );
        const C = xyz(
          x,
          eave - (0.08 + ((i + 1) % 2) * 0.045) + ((ridge - eave) * (i + 1)) / n,
          z + s * width * (1 - (i + 1) / n),
        );
        if ((x === x0) === (s === 1)) tri(out, 'joinery', A, B, C, paint);
        else tri(out, 'joinery', C, B, A, paint);
      }
    }
    if (level >= 2 && carved) {
      // The small pendant below the verge intersection is cut carved wood.
      box(out, 'joinery', x - 0.095, x + 0.095, ridge - 0.59, ridge - 0.03, z - 0.1, z + 0.09, cut);
      tri(
        out,
        'joinery',
        xyz(x - 0.103, ridge - 0.56, z - 0.095),
        xyz(x - 0.103, ridge - 0.56, z + 0.089),
        xyz(x - 0.103, ridge - 0.72, z),
        paint,
      );
    }
  }
}

function porch(out, level) {
  // The visitors enter up the north-side flight and turn across the raised front landing.
  box(out, 'joinery', -15.55, -11.35, 2.0, 2.35, -0.72, 4.83, worn);
  const count = [3, 6, 13, 13][level];
  for (let i = 0; i < count; i++) {
    const a = -5.82 + (5.1 * i) / count,
      b = -5.82 + (5.1 * (i + 1)) / count;
    const y = 0.09 + (2.26 * (i + 1)) / count;
    box(out, 'joinery', -15.31, -12.41, i === 0 ? -0.28 : y - 2.26 / count - 0.055, y, a, b, worn);
  }
  for (const x of [-15.25, -12.53]) {
    beam(out, 'joinery', xyz(x, 0.091, -5.8), xyz(x, 2.22, -0.69), 0.218, 0.34, wood);
    if (level >= 1) {
      beam(out, 'joinery', xyz(x, 0.94, -5.72), xyz(x, 3.07, -0.67), 0.102, 0.113, worn);
      const board = [
        xyz(x, 0.25, -5.72),
        xyz(x, 2.38, -0.67),
        xyz(x, 2.93, -0.67),
        xyz(x, 0.8, -5.72),
      ];
      quad4(out, 'joinery', ...board, worn);
      quad4(out, 'joinery', ...board.toReversed(), wood);
    }
  }
  const posts =
    level === 0
      ? [
          [-15.3, -0.61],
          [-15.3, 4.71],
        ]
      : [
          [-15.3, -0.61],
          [-15.3, 1.06],
          [-15.3, 2.85],
          [-15.3, 4.71],
          [-11.5, 4.71],
        ];
  for (const [i, [x, z]] of posts.entries()) {
    const low = i === 1 || i === 2 ? 2.25 : -0.12;
    box(out, 'joinery', x - 0.12, x + 0.12, low, 4.95, z - 0.12, z + 0.12, wood);
    if (level >= 2)
      for (const y of [2.51, 3.36, 4.58])
        box(out, 'joinery', x - 0.153, x + 0.153, y - 0.084, y + 0.079, z - 0.157, z + 0.157, worn);
  }
  box(out, 'joinery', -15.48, -15.22, 2.29, 3.08, -0.54, 4.77, logs);
  box(out, 'joinery', -15.31, -11.53, 2.29, 3.08, 4.49, 4.76, wood);
  gable(out, -16.13, -11.29, 1.73, 3.64, 4.89, 7.03, true, level);
  quad4(
    out,
    'boards',
    xyz(-16.21, 3.97, -6.2),
    xyz(-16.21, 4.97, -1.86),
    xyz(-11.19, 4.97, -1.86),
    xyz(-11.19, 3.97, -6.2),
    roof,
  );
  for (const x of [-15.25, -12.52]) {
    box(out, 'joinery', x - 0.13, x + 0.13, -0.16, 3.97, -5.81, -5.54, worn);
    if (level > 0) box(out, 'foundation', x - 0.25, x + 0.25, -0.25, 0.16, -5.95, -5.43, base);
  }
  if (level >= 2) {
    beam(out, 'joinery', xyz(-16.22, 3.95, -6.2), xyz(-11.2, 3.95, -6.2), 0.081, 0.162, cut);
    beam(out, 'joinery', xyz(-16.22, 3.95, -6.2), xyz(-16.22, 4.99, -1.86), 0.081, 0.162, cut);
  }
}

function refectory(out, level) {
  const end = naveX - 4.43;
  logWall(out, -11.61, end, -4.47, 4.4, 4.92, wood);
  const walls = [plane([-11.62, 4.409], [end, 4.409]), plane([end, -4.48], [-11.62, -4.48])];
  for (const wall of walls) {
    for (const u of [2.34, 4.17, 8.13, 10.2]) timberWindow(out, wall, u, 1.6, 0.78, 1.51, level);
  }
  gable(out, -12.26, end + 0.52, -0.04, 5.43, 4.86, 8.62, true, level);
  const front = plane([-11.64, -4.47], [-11.64, 4.4]);
  if (level > 0)
    opening(out, front, 5.42, 2.28, 1.23, 1.97, {
      head: 'flat',
      glassSlot: 'joinery',
      frameSlot: 'joinery',
      glass: shadow,
      frame: worn,
      frameWidth: 0.11,
      sill: false,
      d: 0.09,
    });
  logCorners(out, [-11.62, -6.32, end - 0.24], 4.49, 4.59, level);
}

function apse(out, level) {
  const footprint = [
    [9.11, -4.61],
    [12.74, -4.61],
    [15.34, -2.53],
    [15.36, 2.19],
    [12.51, 4.58],
    [9.11, 4.58],
  ];
  extrude(out, 'logs', ring(footprint), 0.43, 5.13, shadow, { bottom: false, top: false });
  const eaves = [
    [8.91, -5.23],
    [12.81, -5.23],
    [15.7, -2.89],
    [15.71, 2.53],
    [12.56, 5.12],
    [8.91, 5.12],
  ];
  const ridge = xyz(12.84, 8.0, -0.08),
    ringPoints = eaves.map(([x, z]) => xyz(x, 5.07, z));
  for (const [i, a] of ringPoints.entries()) {
    const b = ringPoints[(i + 1) % ringPoints.length];
    tri(out, 'boards', b, a, ridge, roof);
    if (level > 0) beam(out, 'joinery', a, b, 0.077, 0.102, worn);
  }
  const faces = [
    plane([10.97, 4.51], [12.65, 4.51]),
    plane([12.67, -4.58], [10.94, -4.58]),
    plane([15.38, 2.19], [15.38, -2.51]),
  ];
  for (const f of faces) timberWindow(out, f, f.length * 0.55, 2.51, 0.72, 1.35, level);
}

function nave(out, level) {
  const x = naveX,
    z = naveZ,
    west = x - 4.69,
    east = x + 4.71;
  logWall(out, west, east, -4.58, 4.53, 9.64, logs);
  extrude(out, 'boards', rect(west - 0.09, east + 0.09, -4.67, 4.61), 9.59, 9.68, roof, {
    bottom: false,
  });
  octLoft(
    out,
    'boards',
    x,
    z,
    [
      [9.54, 4.54],
      [9.6, 5.58],
    ],
    shadow,
  );
  octLoft(
    out,
    'boards',
    x,
    z,
    [
      [9.6, 5.58],
      [10.76, 4.82],
    ],
    roof,
  );
  octLoft(
    out,
    'logs',
    x,
    z,
    [
      [10.71, 4.82],
      [16.68, 4.92],
    ],
    wood,
  );
  octLoft(
    out,
    'logs',
    x,
    z,
    [
      [16.66, 4.92],
      [18.13, 5.71],
    ],
    fresh,
  );
  octLoft(
    out,
    'joinery',
    x,
    z,
    [
      [18.11, 5.71],
      [18.45, 5.7],
    ],
    worn,
  );
  octLoft(
    out,
    'boards',
    x,
    z,
    [
      [18.44, 5.68],
      [19.4, 0.64],
      [19.43, 0.25],
    ],
    roof,
  );
  const sides = [plane([west, 4.54], [east, 4.54]), plane([east, -4.59], [west, -4.59])];
  for (const f of sides) {
    for (const h of [2.72, 6.43]) {
      timberWindow(out, f, f.length * 0.3, h, 0.77, 1.49, level);
      timberWindow(out, f, f.length * 0.71, h, 0.77, 1.49, level);
    }
  }
  logCorners(out, [west + 0.06, east - 0.12], 4.6, 9.38, level);
  if (level === 0) return;
  const rim = octagon(x, z, 5.04);
  for (const [i, a] of rim.entries()) {
    const b = rim[(i + 1) % rim.length],
      f = plane(a, b);
    const count = level === 1 ? 1 : 3;
    for (let j = 0; j < count; j++) {
      const k = f.length / count,
        l = j * k;
      const p = f.P(l, 16.19, 0.031),
        q = f.P(l + k * 0.5, 17.03, 0.031),
        r = f.P(l + k, 16.19, 0.031);
      beam(out, 'joinery', p, q, 0.103, 0.143, cut);
      beam(out, 'joinery', q, r, 0.103, 0.143, cut);
    }
  }
}

function cross(out, x, z, y, height, level) {
  const q = (dx, dy, dz = 0) => xyz(x + dx, y + dy, z + dz);
  const d = height * 0.037;
  if (level === 0) {
    for (const [left, right, bottom, top] of [
      [-d * 0.5, d * 0.5, 0, height],
      [-height * 0.285, height * 0.285, height * 0.74, height * 0.78],
    ]) {
      const plane = [q(left, bottom), q(right, bottom), q(right, top), q(left, top)];
      quad4(out, 'iron', ...plane, crossIron);
      quad4(out, 'iron', ...plane.toReversed(), crossIron);
    }
    return;
  }
  beam(out, 'iron', q(0, 0), q(0, height), d, d, crossIron);
  beam(
    out,
    'iron',
    q(-height * 0.285, height * 0.76),
    q(height * 0.285, height * 0.76),
    d * 0.83,
    d * 0.82,
    crossIron,
  );
  beam(
    out,
    'iron',
    q(-height * 0.15, height * 0.89),
    q(height * 0.15, height * 0.89),
    d * 0.66,
    d * 0.6,
    crossIron,
  );
  beam(
    out,
    'iron',
    q(-height * 0.162, height * 0.37),
    q(height * 0.16, height * 0.49),
    d * 0.67,
    d * 0.61,
    crossIron,
  );
}

function cupola(out, x, z, y, domeHeight, radius, crossHeight, index, level) {
  const stem = 1.08 + (index === 8 ? 0.36 : 0),
    tier = y + stem;
  const sides = [6, 8, 14, 20][level];
  octLoft(
    out,
    'logs',
    x,
    z,
    [
      [y, radius * 0.73],
      [tier - 0.09, radius * 0.73],
    ],
    logs,
  );
  if (level > 0)
    octLoft(
      out,
      'boards',
      x,
      z,
      [
        [tier - 0.09, radius * 0.84],
        [tier + 0.17, radius * 0.68],
      ],
      roof,
    );
  const show =
    level === 0
      ? [
          [0, 0.52],
          [0.24, 0.49],
          [0.53, 1],
          [0.69, 0.86],
          [1, 0.026],
        ]
      : [
          [0, 0.49],
          [0.12, 0.53],
          [0.22, 0.59],
          [0.31, 0.82],
          [0.41, 0.962],
          [0.5, 1],
          [0.59, 0.968],
          [0.68, 0.848],
          [0.76, 0.658],
          [0.84, 0.408],
          [0.91, 0.203],
          [0.96, 0.077],
          [1, 0.024],
        ];
  const profile = show.map(([dy, r]) => [
    tier + 0.11 + dy * domeHeight,
    r * radius,
    r * radius * 0.986,
  ]);
  lathe(out, 'shingles', map(x, z), profile, sides, domeWood[index % domeWood.length], {
    capTop: false,
  });
  cross(out, x, z, tier + 0.11 + domeHeight, crossHeight, level);
}

function crown(out, level) {
  for (const [
    i,
    {
      center: [x, z],
      radius,
    },
  ] of site.crown.entries()) {
    if (i === 8) cupola(out, x, z, 19.32, 3.84, radius * 1.32, 2.28, i, level);
    else cupola(out, x, z, 18.42, 2.39, radius * 1.185, 1.5, i, level);
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  const walls = [
    [-12.0, -4.58],
    [12.82, -4.58],
    [15.56, -2.53],
    [15.58, 2.31],
    [12.49, 4.54],
    [-11.98, 4.54],
  ];
  extrude(out, 'foundation', ring(walls), -2.1, 0.56, stone, { bottom: false });
  if (level > 0)
    extrude(
      out,
      'foundation',
      ring(walls.map(([x, z]) => [x * 0.998, z * 0.996])),
      0.45,
      0.68,
      base,
      { bottom: false, top: false },
    );
  nave(out, level);
  refectory(out, level);
  apse(out, level);
  porch(out, level);
  crown(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
