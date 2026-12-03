import { readFileSync } from 'node:fs';
import {
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { MATERIAL_REPEAT_METERS } from '../../../../../../../../packages/worldgen/scripts/standard-materials.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.91),
  molding: surface('trim', 'plaster_lime', 0.86),
  plinth: surface('foundation', 'stone_granite', 0.96),
  roof: surface('roof', 'metal_standing_seam', 0.83, 0.12),
  glass: surface('window', 'window_punched', 0.31),
  leaf: surface('door', 'wood_painted_lap', 0.91),
  hardware: surface('trim', 'metal_painted', 0.71, 0.14),
};
const C = palette({
  wall: 'd3cfc6',
  molding: 'eeebe4',
  plinth: 'a6a09b',
  roof: '777e7d',
  roofSeam: '919a97',
  sash: 'f5f3ea',
  glass: 'b1c2c5',
  glassShade: '8d9eac',
  reveal: 'b5afa6',
  leaf: 'e1dfd8',
  leafRail: 'eeece5',
  leafInset: 'cccac2',
  steel: '424948',
  zinc: '9a9f99',
  dark: '5b625f',
});
const {
  axis: [U, V],
} = JSON.parse(readFileSync(new URL('../hall-plan.json', import.meta.url), 'utf8'));
const orient = ([x, y, z]) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const L = 20.075,
  W = 10.51;
const base = -0.92,
  plinth = 0.14,
  top = 5.39,
  tall = 8.02,
  c = 4.03;
const up = [0, 1, 0];
const dirs = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
];
const surfacesToTint = {
  wall: C.wall,
  molding: C.molding,
  plinth: C.plinth,
  roof: C.roof,
  glass: C.glass,
  leaf: C.leaf,
  hardware: C.steel,
};
function poly(out, slot, points, normal, tint = surfacesToTint[slot]) {
  const placed = points.map(orient),
    dir = orient(normal);
  if (slot === 'leaf' && points.length === 4) {
    // Sample inside one shared painted board. The door leaves are long smooth panels.
    const [u, v] = MATERIAL_REPEAT_METERS.wood_painted_lap;
    const uv = [
      [0, 0.035 * v],
      [0.85 * u, 0.035 * v],
      [0.85 * u, 0.085 * v],
      [0, 0.085 * v],
    ];
    out.addQuad(slot, 'metric:uv', placed, dir, uv, tint);
  } else {
    face(out, slot, placed, dir, tint);
  }
}
function block(out, slot, x0, x1, y0, y1, z0, z1, tint = surfacesToTint[slot]) {
  const corners = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  const lo = corners.map(([x, z]) => [x, y0, z]),
    hi = corners.map(([x, z]) => [x, y1, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    poly(out, slot, [lo[i], lo[j], hi[j], hi[i]], dirs[i], tint);
  }
  poly(out, slot, hi, up, tint);
}

function plane(along, position, side) {
  const normal = along === 0 ? [0, 0, side] : [side, 0, 0];
  const p =
    along === 0
      ? (u, y, d = 0) => [u, y, position + side * d]
      : (u, y, d = 0) => [position + side * d, y, u];
  return { normal, p };
}
function panel(out, slot, wall, a, b, low, high, d, tint) {
  if (a >= b || low >= high) return;
  const p = wall.p;
  poly(out, slot, [p(a, low, d), p(b, low, d), p(b, high, d), p(a, high, d)], wall.normal, tint);
}
function trim(out, slot, wall, a, b, low, high, depth, tint, back = 0) {
  const p = wall.p,
    normal = wall.normal;
  panel(out, slot, wall, a, b, low, high, depth, tint);
  const xaxis = [Math.abs(normal[2]), 0, Math.abs(normal[0])];
  for (const [u, n] of [
    [a, xaxis.map((v) => -v)],
    [b, xaxis],
  ]) {
    poly(
      out,
      slot,
      [p(u, low, back), p(u, low, depth), p(u, high, depth), p(u, high, back)],
      n,
      tint,
    );
  }
  poly(
    out,
    slot,
    [p(a, high, back), p(b, high, back), p(b, high, depth), p(a, high, depth)],
    up,
    tint,
  );
  poly(
    out,
    slot,
    [p(a, low, back), p(b, low, back), p(b, low, depth), p(a, low, depth)],
    [0, -1, 0],
    tint,
  );
}

function pane(out, wall, a, b, lo, hi, columns, rows, depth, tint) {
  const { p, normal } = wall;
  const verts = [p(a, lo, depth), p(b, lo, depth), p(b, hi, depth), p(a, hi, depth)].map(orient);
  const n = orient(normal);
  const [u, v] = MATERIAL_REPEAT_METERS.window_punched;
  const uv = [
    [0, 0],
    [u * columns, 0],
    [u * columns, v * rows],
    [0, v * rows],
  ];
  out.addQuad('glass', 'metric:uv', verts, n, uv, tint);
}
function recess(out, wall, a, b, lo, hi, depth) {
  trim(out, 'molding', wall, a, a + 0.065, lo, hi, 0.017, C.reveal, -depth);
  trim(out, 'molding', wall, b - 0.065, b, lo, hi, 0.017, C.reveal, -depth);
  trim(out, 'molding', wall, a, b, hi - 0.072, hi, 0.017, C.reveal, -depth);
  trim(out, 'molding', wall, a, b, lo, lo + 0.055, 0.032, C.molding, -depth);
}
const opening = (x, width, lo, hi, columns = 3, rows = 6) => ({ x, width, lo, hi, columns, rows });
const frontWing = [-17.65, -14.0, -10.58, -7.08, 6.9, 10.52, 14.14, 17.77].map((x) =>
  opening(x, 1.44, 0.52, 4.26),
);
const rearWing = [-17.4, -13.95, -10.53, -7.0, 6.88, 10.45, 13.92, 17.42].map((x) =>
  opening(x, 1.4, 0.64, 4.21),
);
const highFront = [-2.75, 0, 2.74].map((x) => opening(x, 0.81, 6.43, 7.35, 2, 2));
const header = (x, width, lo, hi, rows = 2) => opening(x, width, lo, hi, 4, rows);
const tallNarrow = (x) => opening(x, 0.67, 0.59, 4.32, 2, 6);

function glazed(out, wall, o, lod) {
  const { x, width, lo, hi, columns, rows } = o;
  const a = x - width * 0.5,
    b = x + width * 0.5;
  const depth = lod === 0 ? 0.012 : 0.122;
  pane(
    out,
    wall,
    a + 0.034,
    b - 0.034,
    lo + 0.037,
    hi - 0.037,
    columns,
    rows,
    -depth,
    Math.abs(Math.round(x * 10)) % 4 === 1 ? C.glassShade : C.glass,
  );
  if (lod === 0) return;
  recess(out, wall, a, b, lo, hi, depth);
  if (lod > 1) {
    trim(out, 'molding', wall, a - 0.085, b + 0.085, lo - 0.055, lo + 0.027, 0.154, C.molding);
    trim(out, 'molding', wall, a - 0.08, b + 0.08, hi - 0.009, hi + 0.067, 0.104, C.sash);
    const splits = rows > 3 ? [1 / 3, 2 / 3] : [0.5];
    for (const t of splits) {
      const y = mix(lo, hi, t);
      trim(
        out,
        'molding',
        wall,
        a + 0.038,
        b - 0.038,
        y - 0.035,
        y + 0.036,
        -0.058,
        C.sash,
        -depth,
      );
    }
    for (let i = 1; i < columns; i++) {
      const px = mix(a, b, i / columns);
      trim(
        out,
        'molding',
        wall,
        px - 0.026,
        px + 0.026,
        lo + 0.055,
        hi - 0.06,
        -0.071,
        C.sash,
        -depth,
      );
    }
  }
}

function door(out, wall, o, lod) {
  const { x, width, lo, hi } = o,
    a = x - width * 0.5,
    b = x + width * 0.5;
  panel(out, 'leaf', wall, a, b, lo, hi, -0.11, C.leaf);
  if (lod === 0) return;
  recess(out, wall, a, b, lo, hi, 0.115);
  trim(out, 'molding', wall, x - 0.045, x + 0.045, lo, hi, -0.036, C.sash, -0.11);
  if (lod < 2) return;
  const unit = (hi - lo) / 3;
  for (const side of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const low = lo + 0.1 + j * unit,
        high = low + unit - 0.18;
      const a0 = x + side * (width * 0.5 - 0.13);
      const a1 = x + side * 0.15;
      const left = Math.min(a0, a1),
        right = Math.max(a0, a1);
      trim(out, 'leaf', wall, left, right, low, high, -0.062, C.leafRail, -0.104);
      panel(
        out,
        'leaf',
        wall,
        left + 0.062,
        right - 0.062,
        low + 0.06,
        high - 0.065,
        -0.056,
        C.leafInset,
      );
    }
  for (const sign of [-1, 1]) {
    const at = x + sign * 0.13;
    trim(
      out,
      'hardware',
      wall,
      at - 0.021,
      at + 0.021,
      lo + 0.81,
      lo + 1.02,
      0.023,
      C.steel,
      -0.06,
    );
  }
}
function arcade(out, wall, a, b, bottom, high, openings, lod) {
  let prev = a;
  for (const o of openings.toSorted((l, r) => l.x - r.x)) {
    const left = o.x - o.width * 0.5,
      right = o.x + o.width * 0.5;
    panel(out, 'wall', wall, prev, left, bottom, high, 0);
    panel(out, 'wall', wall, left, right, bottom, o.lo, 0);
    panel(out, 'wall', wall, left, right, o.hi, high, 0);
    if (o.entry) door(out, wall, o, lod);
    else glazed(out, wall, o, lod);
    prev = right;
  }
  panel(out, 'wall', wall, prev, b, bottom, high, 0);
}
function cornice(out, wall, a, b, y, lod) {
  trim(out, 'molding', wall, a, b, y - 0.19, y - 0.096, 0.118, C.molding);
  trim(out, 'molding', wall, a, b, y - 0.098, y + 0.015, 0.155, C.molding);
  if (lod > 1) trim(out, 'molding', wall, a, b, y - 0.226, y - 0.194, 0.075, C.reveal);
}
function frontLintel(out, wall, x, width, y, lod) {
  const a = x - width * 0.5 - 0.18,
    b = x + width * 0.5 + 0.18;
  trim(out, 'molding', wall, a, b, y + 0.27, y + 0.406, 0.132, C.molding);
  if (lod > 1)
    trim(out, 'molding', wall, a - 0.045, b + 0.045, y + 0.408, y + 0.444, 0.164, C.molding);
}
function doorHeader(out, wall, mid, y, lod) {
  const a = mid - 1.43,
    b = mid + 1.43;
  trim(out, 'molding', wall, a, b, y, y + 0.105, 0.29, C.molding);
  const p = wall.p;
  poly(
    out,
    'molding',
    [p(a, y + 0.108, 0.23), p(b, y + 0.108, 0.23), p(mid, y + 0.765, 0.23)],
    wall.normal,
    C.molding,
  );
  if (lod > 1) {
    poly(
      out,
      'molding',
      [p(a, y + 0.148, 0.3), p(b, y + 0.148, 0.3), p(mid, y + 0.782, 0.3)],
      wall.normal,
      C.sash,
    );
    poly(
      out,
      'molding',
      [p(a + 0.22, y + 0.154, 0.306), p(b - 0.22, y + 0.154, 0.306), p(mid, y + 0.661, 0.306)],
      wall.normal,
      C.wall,
    );
  }
}

function front(out, lod) {
  const f = plane(0, W, 1),
    center = plane(0, W + 0.115, 1);
  for (const side of [-1, 1]) {
    const left = side < 0 ? -L : -c,
      right = side < 0 ? -c : L;
    const windows = frontWing.filter((o) => side * o.x > 0);
    arcade(out, f, left, right, plinth, top, windows, lod);
    cornice(out, f, left, right, top - 0.4, lod);
    for (const o of windows) if (lod > 0) frontLintel(out, f, o.x, o.width, o.hi, lod);
  }
  const frame = (openings) => {
    for (const z of openings)
      if (z.hi - z.lo < 1.4 && lod > 1) frontLintel(out, center, z.x, z.width, z.hi - 0.1, lod);
  };
  const entrance = { ...opening(0, 1.99, -0.37, 2.55), entry: true };
  const narrow = [tallNarrow(-2.68), tallNarrow(2.68)];
  arcade(out, center, -c, c, base, 5.93, [narrow[0], entrance, narrow[1]], lod);
  arcade(out, center, -c, c, 5.93, tall, highFront, lod);
  frame(highFront);
  const p = center.p;
  pane(out, center, -0.96, 0.96, 2.62, 3.99, 4, 3, 0.005, C.glass);
  if (lod > 0) {
    trim(out, 'molding', center, -1.06, 1.06, 3.99, 4.085, 0.18, C.molding);
    trim(out, 'molding', center, -1.02, -0.944, 2.6, 4.07, 0.12, C.molding);
    trim(out, 'molding', center, 0.944, 1.02, 2.6, 4.07, 0.12, C.molding);
    doorHeader(out, center, 0, 4.19, lod);
  }
  if (lod > 1) {
    const oc = -15.75;
    const circle = Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return f.p(oc + Math.cos(a) * 0.425, 4.52 + Math.sin(a) * 0.44, 0.016);
    });
    const glass = Array.from({ length: 24 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return f.p(oc + Math.cos(a) * 0.321, 4.52 + Math.sin(a) * 0.335, 0.021);
    });
    poly(out, 'molding', circle, center.normal, C.sash);
    poly(out, 'glass', glass, f.normal, C.glassShade);
    panel(out, 'molding', f, oc - 0.31, oc + 0.31, 4.5, 4.551, 0.031, C.sash);
  }
  for (const x of [-3.98, -1.73, 1.73, 3.98]) {
    const w = lod === 0 ? 0.57 : 0.69;
    trim(out, 'molding', center, x - w * 0.5, x + w * 0.5, -0.36, tall - 0.13, 0.244, C.wall);
    const d = 0.29;
    trim(
      out,
      'molding',
      center,
      x - w * 0.53,
      x + w * 0.53,
      tall - 0.35,
      tall - 0.23,
      d,
      C.molding,
    );
    trim(
      out,
      'molding',
      center,
      x - w * 0.59,
      x + w * 0.59,
      tall - 0.23,
      tall - 0.09,
      d + 0.077,
      C.molding,
    );
    if (lod > 1)
      trim(out, 'plinth', center, x - w * 0.56, x + w * 0.56, -0.46, 0.18, d - 0.017, C.plinth);
  }
  cornice(out, center, -c - 0.1, c + 0.1, tall, lod);
}

function rear(out, lod) {
  const wall = plane(0, -W, -1);
  arcade(
    out,
    wall,
    -L,
    -c,
    plinth,
    top,
    rearWing.filter((o) => o.x < 0),
    lod,
  );
  arcade(
    out,
    wall,
    c,
    L,
    plinth,
    top,
    rearWing.filter((o) => o.x > 0),
    lod,
  );
  arcade(
    out,
    wall,
    -c,
    c,
    plinth,
    tall,
    [
      opening(-2, 1.19, 0.7, 4.25, 2, 6),
      opening(0.03, 1.74, 0.62, 4.21, 3, 6),
      opening(2.07, 1.2, 0.7, 4.25, 2, 6),
    ],
    lod,
  );
  for (const [a, b] of [
    [-L, -c],
    [c, L],
  ])
    cornice(out, wall, a, b, top - 0.39, lod);
  cornice(out, wall, -c, c, tall, lod);
}

function wingEnd(out, sign, lod) {
  const wall = plane(1, sign * L, sign);
  const gate = { ...opening(0, 1.48, -0.29, 2.19), entry: true };
  const windows = [opening(-5.63, 1.39, 0.55, 4.22), gate, opening(5.68, 1.39, 0.55, 4.22)];
  arcade(out, wall, -W, W, base, top, windows, lod);
  const crown = header(0, 1.43, 2.87, 4.15, 3);
  pane(out, wall, -0.69, 0.69, crown.lo, crown.hi, 3, crown.rows, 0.014, C.glass);
  if (lod > 0) {
    trim(out, 'molding', wall, -0.76, 0.76, crown.lo - 0.067, crown.lo + 0.015, 0.108, C.molding);
    trim(out, 'hardware', wall, -1.08, 1.08, 2.29, 2.435, 0.53, C.steel);
    for (const w of [windows[0], crown, windows[2]])
      frontLintel(out, wall, w.x, w.width, w.hi, lod);
  }
  if (lod > 1) {
    for (const sign of [-1, 1]) {
      const x = sign * 1.31;
      trim(out, 'hardware', wall, x - 0.055, x + 0.055, 2.69, 2.97, 0.16, C.steel);
      trim(out, 'molding', wall, x - 0.088, x + 0.088, 2.64, 2.729, 0.21, C.molding);
      const u = sign * 0.94;
      const p = wall.p,
        n = wall.normal;
      poly(
        out,
        'hardware',
        [
          p(u - 0.019, 3.19, 0.066),
          p(u + 0.019, 3.19, 0.066),
          p(u + 0.019, 2.43, 0.51),
          p(u - 0.019, 2.43, 0.51),
        ],
        n,
        C.steel,
      );
      poly(
        out,
        'hardware',
        [
          p(u - 0.019, 3.19, 0.066),
          p(u + 0.019, 3.19, 0.066),
          p(u + 0.019, 2.43, 0.51),
          p(u - 0.019, 2.43, 0.51),
        ],
        n.map((v) => -v),
        C.steel,
      );
    }
  }
  cornice(out, wall, -W, W, top - 0.4, lod);
}

function foundation(out, lod) {
  const walls = [
    plane(0, -W - 0.018, -1),
    plane(0, W + 0.018, 1),
    plane(1, -L - 0.017, -1),
    plane(1, L + 0.017, 1),
  ];
  for (const [i, wall] of walls.entries()) {
    const extent = i < 2 ? L : W;
    if (i === 1) {
      panel(out, 'plinth', wall, -extent - 0.018, -c, base, plinth, 0.015);
      panel(out, 'plinth', wall, c, extent + 0.018, base, plinth, 0.015);
    } else if (i > 1) {
      panel(out, 'plinth', wall, -extent, -0.76, base, plinth, 0.015);
      panel(out, 'plinth', wall, 0.76, extent, base, plinth, 0.015);
    } else panel(out, 'plinth', wall, -extent, extent, base, plinth, 0.015);
    if (lod > 2) {
      const count = i < 2 ? 24 : 13;
      for (let k = 1; k < count; k++) {
        const x = mix(-extent, extent, k / count);
        if (i === 1 && Math.abs(x) < c) continue;
        if (i > 1 && Math.abs(x) < 0.79) continue;
        panel(out, 'plinth', wall, x - 0.013, x + 0.013, base, plinth - 0.025, 0.016, C.reveal);
      }
    }
  }
  block(out, 'plinth', -1.28, 1.28, -0.67, -0.371, W + 0.064, W + 0.67, C.plinth);
}

function roofs(out, lod) {
  const segments = [
    [-L, -c, top],
    [c, L, top],
    [-c, c, tall],
  ];
  for (const [a, b, y] of segments) {
    block(out, 'roof', a - 0.06, b + 0.054, y - 0.07, y + 0.037, -W - 0.055, W + 0.05, C.roof);
    if (lod > 0) {
      for (const z of [-W + 0.09, W - 0.13])
        block(out, 'molding', a, b, y - 0.015, y + 0.143, z - 0.085, z + 0.085, C.molding);
      if (lod > 1)
        for (let i = 1; i < (b - a) * 0.73; i++) {
          const x = a + i * 1.37;
          block(
            out,
            'roof',
            x - 0.015,
            x + 0.015,
            y + 0.035,
            y + 0.059,
            -W + 0.12,
            W - 0.12,
            C.roofSeam,
          );
        }
    }
  }
  for (const side of [-1, 1]) {
    const wall = plane(1, c * side, side);
    const clerestory = [opening(0, 16.27, 6.03, 7.28, 16, 2)];
    arcade(out, wall, -W, W, top, tall, clerestory, lod);
    cornice(out, wall, -W, W, tall, lod);
  }
  block(out, 'wall', 15.3, 16.59, top, 7.94, 4.65, 5.78, C.wall);
  block(out, 'molding', 15.2, 16.69, 7.89, 8.085, 4.55, 5.88, C.molding);
  if (lod > 1) {
    block(out, 'roof', 15.22, 16.67, 8.077, 8.116, 4.57, 5.86, C.zinc);
    for (const [x, z] of [
      [-14.85, -7.95],
      [-9.25, 6.31],
      [10.1, -7.85],
      [17.41, -4.68],
    ]) {
      block(out, 'roof', x - 0.39, x + 0.39, top + 0.02, top + 0.19, z - 0.24, z + 0.24, C.zinc);
      block(
        out,
        'roof',
        x - 0.32,
        x + 0.32,
        top + 0.18,
        top + 0.28,
        z - 0.17,
        z + 0.17,
        C.roofSeam,
      );
    }
  }
}

function assemble(out, lod) {
  foundation(out, lod);
  front(out, lod);
  rear(out, lod);
  wingEnd(out, -1, lod);
  wingEnd(out, 1, lod);
  roofs(out, lod);
}
export function buildSkyline(out) {
  assemble(out, 0);
}
export function buildDistrict(out) {
  assemble(out, 1);
}
export function buildStreet(out) {
  assemble(out, 2);
}
export function buildCloseup(out) {
  assemble(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
