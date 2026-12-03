import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  court: { slot: 'foundation', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  ridge: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'wood_plain', roughness: 0.97 },
  posts: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.96 },
};
const C = {
  stone: rgb('a39b87'),
  mortar: rgb('b9ada0'),
  court: rgb('a49d89'),
  path: rgb('777d7c'),
  tile: rgb('5c6167'),
  ridge: rgb('bdb8a8'),
  red: rgb('885046'),
  darkRed: rgb('704238'),
  shadow: rgb('533e35'),
  sash: rgb('75574a'),
  green: rgb('6b786a'),
  earth: rgb('a79174'),
};
const paverColors = ['a39e91', 'b1a998', 'a9a397', 'b0a79b', '9a958a', 'a49c8c'].map(rgb);
const mix = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const box = (out, slot, F, [a, b, c, d], y, Y, color, options) =>
  fbox(out, slot, F, a, b, y, Y, c, d, color, options);

function roof(out, F, bounds, base, ridge, level, corner = 0.54) {
  const [a, b, c, d] = bounds,
    mid = (c + d) * 0.5,
    reach = (d - c) * 0.5;
  const n = [1, 2, 4, 8][level],
    rows = level === 0 ? [0, 1] : [0, 0.28, 0.54, 0.79, 1];
  const ends = [
    [-1, 1],
    [1, 1],
    [1, -1],
    [-1, -1],
  ];
  const points = rows.map((t) =>
    ends.flatMap(([u, v], i) => {
      const [U, V] = ends[(i + 1) % 4];
      const ext = (b - a) * 0.5 - Math.min(reach * 0.51, (b - a) * 0.15) * Math.min(1, t * 1.69);
      return Array.from({ length: n }, (_, j) => {
        const f = j / n,
          curl = corner * Math.pow(Math.abs(2 * f - 1), 3) * (1 - t);
        return F.P(
          (a + b) * 0.5 + mix(u, U, f) * ext,
          mix(base, ridge, Math.pow(t, 1.55)) + curl,
          mid + mix(v, V, f) * mix(reach, 0.105, t),
        );
      });
    }),
  );
  for (let j = 1; j < points.length; j++) {
    const row = points[j - 1],
      next = points[j];
    for (let i = 0; i < row.length; i++) {
      const k = (i + 1) % row.length;
      const gable = Math.floor(i / n) % 2 === 1 && j >= 3;
      const slot = gable ? 'wall' : 'tile',
        color = gable ? C.shadow : C.tile;
      tri(out, slot, row[i], row[k], next[k], color);
      tri(out, slot, row[i], next[k], next[i], color);
    }
  }
  const inset = Math.min(reach * 0.51, (b - a) * 0.15);
  box(
    out,
    'ridge',
    F,
    [a + inset, b - inset, mid - 0.125, mid + 0.125],
    ridge - 0.058,
    ridge + 0.15,
    C.ridge,
  );
  if (level === 0) return;
  const lip = points[0];
  for (let i = 0; i < lip.length; i++) {
    const A = lip[i],
      B = lip[(i + 1) % lip.length];
    const atY = ([x, , z], y) => [x, y, z],
      p = atY(A, A[1] - 0.19),
      q = atY(B, B[1] - 0.19);
    quad4(out, 'tile', A, p, q, B, C.tile);
    const xy = F.P((a + b) * 0.5, base - 0.24, mid);
    const inner = (p) => p.map((v, k) => mix(v, xy[k], 0.44));
    tri(out, 'wall', p, inner(p), inner(q), C.shadow);
    tri(out, 'wall', p, inner(q), q, C.shadow);
  }
}

function flagstones(out, F, ring, y, level) {
  const uv = ring.map(([x, z]) => {
    const a = x - F.origin[0],
      b = z - F.origin[1];
    return [a * F.along[0] + b * F.along[1], a * F.normal[0] + b * F.normal[1]];
  });
  const limits = (axis) => [
    Math.min(...uv.map((p) => p[axis])),
    Math.max(...uv.map((p) => p[axis])),
  ];
  const [left, right] = limits(0),
    [near, far] = limits(1);
  const inside = ([u, v]) =>
    uv.reduce((yes, [a, b], i) => {
      const [c, d] = uv[(i + 1) % uv.length];
      return b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a ? !yes : yes;
    }, false);
  const size = level === 2 ? 1.62 : 0.79,
    side = level === 2 ? 1.36 : 0.69;
  for (let j = 0; j * side < far - near; j++) {
    const v = near + j * side;
    for (let i = 0; i * size < right - left; i++) {
      const u = left + (i + (j % 2) * 0.5) * size;
      const lean = (((i * 13 + j * 7) % 7) - 3) * 0.008;
      const shift = (((i * 7 + j * 11) % 11) - 5) * 0.0045;
      const points = [
        [u + 0.035, v + side - 0.033 + shift],
        [u + size - 0.036, v + side - 0.029 - shift],
        [u + size - 0.035 + lean, v + 0.032],
        [u + 0.041 + lean, v + 0.034 + shift],
      ];
      if (!points.every(inside)) continue;
      const tint = paverColors[(i * 11 + j * 5 + ((i * j) % 7)) % paverColors.length];
      const high = y + 0.012 + ((i + j * 3) % 5) * 0.0014;
      quad4(out, 'court', ...points.map(([u, v]) => F.P(u, high, v)), tint);
    }
  }
}

function podium(out, F, hall, level) {
  const cap = withFootprintCaps(out);
  extrude(cap, 'court', hall.lower, hall.foundation, hall.ground, C.court);
  extrude(cap, 'stone', hall.upper, hall.foundation, hall.upperFloor, C.stone, {
    topSlot: 'court',
    topColor: C.court,
  });
  extrude(cap, 'stone', hall.outline, hall.foundation, hall.upperFloor + 0.39, C.stone);
  if (level >= 2) {
    flagstones(out, F, hall.lower, hall.ground, level);
    flagstones(out, F, hall.upper, hall.upperFloor, level);
  }
  if (level === 0) return;
  const n = level === 1 ? 4 : 6;
  for (const [a, b, c, d] of hall.steps) {
    for (let i = 0; i < n; i++) {
      const next = (i + 1) / n;
      box(
        out,
        'stone',
        F,
        [a, b, c, mix(d, c + 0.08, i / n)],
        hall.ground - 0.08,
        mix(hall.ground, hall.upperFloor, next),
        i % 2 ? C.stone : C.mortar,
      );
    }
    for (const [f, g] of [
      [a - 0.15, a],
      [b, b + 0.15],
    ])
      box(out, 'stone', F, [f, g, c, d - 0.12], hall.ground - 0.05, hall.ground + 0.29, C.stone);
  }
  const [s, t, v, V] = hall.steps[1],
    center = (s + t) * 0.5;
  const front = hall.parts[1].bounds[3] + 1.05;
  quad4(
    out,
    'court',
    F.P(center - 0.39, hall.upperFloor + 0.015, v),
    F.P(center + 0.39, hall.upperFloor + 0.015, v),
    F.P(center + 0.39, hall.upperFloor + 0.015, front),
    F.P(center - 0.39, hall.upperFloor + 0.015, front),
    C.path,
  );
  const [A, B, C0] = hall.gateBounds;
  const axis = (A + B) * 0.5;
  const end = Math.max(
    ...hall.lower.map(
      ([x, z]) => (x - F.origin[0]) * F.normal[0] + (z - F.origin[1]) * F.normal[1],
    ),
  );
  quad4(
    out,
    'court',
    F.P(axis - 0.44, hall.ground + 0.018, end),
    F.P(axis + 0.44, hall.ground + 0.018, end),
    F.P(center + 0.44, hall.ground + 0.018, V),
    F.P(center - 0.44, hall.ground + 0.018, V),
    C.path,
  );
  quad4(
    out,
    'court',
    F.P(axis - 1.22, hall.gateGround + 0.115, C0 + 0.14),
    F.P(axis + 1.22, hall.gateGround + 0.115, C0 + 0.14),
    F.P(axis + 1.22, hall.ground + 0.023, end - 0.046),
    F.P(axis - 1.22, hall.ground + 0.023, end - 0.046),
    C.court,
  );
}

function bayDoors(out, F, part, base, top, front, level) {
  const [a, b] = part.bounds;
  const A = a + 0.82,
    B = b - 0.82,
    pitch = (B - A) / part.bays;
  for (let i = 0; i < part.bays; i++) {
    const u = A + (i + 0.5) * pitch;
    const w = pitch * 0.36;
    const lower = base + 0.37,
      upper = top - 1.22;
    box(out, 'wall', F, [u - w, u + w, front - 0.042, front + 0.045], lower, upper, C.darkRed);
    if (level >= 2) {
      for (const k of [-1, 0, 1])
        box(
          out,
          'posts',
          F,
          [u + k * w - 0.046, u + k * w + 0.046, front + 0.031, front + 0.095],
          lower,
          upper,
          C.sash,
        );
      const count = level === 3 ? 4 : 2;
      for (let j = 0; j < count; j++) {
        const y = mix(lower + 0.24, upper - 0.17, j / (count - 1));
        box(out, 'posts', F, [u - w, u + w, front + 0.04, front + 0.09], y, y + 0.092, C.sash);
      }
    }
  }
}

function shrineRange(out, F, hall, part, level) {
  const [a, b, c, d] = part.bounds;
  const eave = hall.upperFloor + part.eave;
  const base = hall.upperFloor + 0.37,
    top = eave - 0.11;
  const front = d - 2.08,
    row = d - 0.51;
  box(out, 'wall', F, [a + 0.37, b - 0.37, c + 0.53, front], base, top, C.red);
  box(
    out,
    'stone',
    F,
    [a + 0.08, b - 0.08, c + 0.2, d - 0.12],
    hall.upperFloor - 0.045,
    base,
    C.mortar,
  );
  box(
    out,
    'wall',
    F,
    [a + 0.38, b - 0.38, front - 0.12, row + 0.095],
    top - 0.54,
    top + 0.055,
    C.darkRed,
    { bottom: true },
  );
  if (level === 0) {
    box(
      out,
      'posts',
      F,
      [(a + b) * 0.5 - 0.12, (a + b) * 0.5 + 0.12, row - 0.12, row + 0.12],
      base,
      top,
      C.red,
    );
  } else {
    const n = part.bays,
      start = a + 0.82,
      end = b - 0.82;
    for (let i = 0; i <= n; i++) {
      const u = mix(start, end, i / n);
      const p = xz(F.P(u, 0, row));
      if (level === 3)
        lathe(
          out,
          'posts',
          p,
          [
            [base + 0.18, 0.152, 0.152],
            [top - 0.11, 0.128, 0.128],
          ],
          10,
          C.red,
        );
      else
        box(
          out,
          'posts',
          F,
          [u - 0.13, u + 0.13, row - 0.13, row + 0.13],
          base + 0.18,
          top - 0.1,
          C.red,
        );
      box(
        out,
        'stone',
        F,
        [u - 0.22, u + 0.22, row - 0.21, row + 0.21],
        base - 0.035,
        base + 0.2,
        C.stone,
      );
      if (level >= 2) {
        box(
          out,
          'posts',
          F,
          [u - 0.26, u + 0.26, row - 0.31, row + 0.23],
          top - 0.45,
          top - 0.26,
          C.darkRed,
          { bottom: true },
        );
        box(
          out,
          'posts',
          F,
          [u - 0.34, u + 0.34, row - 0.43, row + 0.36],
          top - 0.28,
          top - 0.13,
          C.green,
          { bottom: true },
        );
      }
    }
    bayDoors(out, F, part, base, top, front, level);
  }
  roof(out, F, part.bounds, eave, hall.upperFloor + part.high - 0.15, level, 0.55);
}

function gate(out, F, hall, level) {
  const [a, b, c, d] = hall.gateBounds;
  const base = hall.gateGround,
    eave = base + 3.82,
    mid = (a + b) * 0.5;
  if (level === 0) {
    for (const [u, U] of [
      [a + 0.43, mid - (b - a) * 0.177],
      [mid + (b - a) * 0.177, b - 0.43],
    ])
      box(out, 'wall', F, [u, U, c + 0.62, d - 0.62], base, eave, C.red);
    roof(out, F, hall.gateBounds, eave, base + 5.61, level, 0.43);
    return;
  }
  box(
    out,
    'stone',
    F,
    [a + 0.11, b - 0.11, c + 0.11, d - 0.1],
    Math.min(base - 0.26, hall.foundation),
    base + 0.11,
    C.stone,
  );
  for (const u of [a + 0.46, mid - (b - a) * 0.16, mid + (b - a) * 0.16, b - 0.46]) {
    for (const v of [c + 0.54, d - 0.54]) {
      box(
        out,
        'stone',
        F,
        [u - 0.23, u + 0.23, v - 0.23, v + 0.23],
        base + 0.11,
        base + 0.4,
        C.mortar,
      );
      box(out, 'posts', F, [u - 0.152, u + 0.152, v - 0.16, v + 0.16], base + 0.39, eave, C.red);
    }
  }
  for (const [u, U] of [
    [a + 0.5, mid - (b - a) * 0.177],
    [mid + (b - a) * 0.177, b - 0.5],
  ])
    box(
      out,
      'wall',
      F,
      [u, U, (c + d) * 0.5 - 0.19, (c + d) * 0.5 + 0.15],
      base + 0.34,
      eave - 0.4,
      C.red,
    );
  box(
    out,
    'posts',
    F,
    [a + 0.39, b - 0.39, c + 0.51, d - 0.49],
    eave - 0.49,
    eave - 0.1,
    C.darkRed,
    { bottom: true },
  );
  roof(out, F, hall.gateBounds, eave, base + 5.61, level, 0.43);
}

function ancillary(out, F, part, level) {
  const mesh = withFootprintCaps(out);
  const eave = part.ground + 2.92;
  extrude(mesh, 'stone', part.outline, part.foundation, part.ground + 0.29, C.stone);
  extrude(mesh, 'wall', part.outline, part.ground + 0.28, eave - 0.17, C.red);
  roof(out, F, part.bounds, eave, part.ground + 4.33, level, 0.36);
  if (level >= 1) {
    const [a, b, , d] = part.bounds;
    const n = Math.max(2, Math.round((b - a) / 4.32));
    for (let i = 0; i < n; i++) {
      const u = mix(a, b, (i + 0.5) / n);
      box(
        out,
        'posts',
        F,
        [u - 0.55, u + 0.55, d - 0.083, d + 0.072],
        part.ground + 0.39,
        eave - 0.61,
        C.darkRed,
      );
    }
  }
}

function perimeter(out, level) {
  for (const { ends, ground } of site.wallElements) {
    const F = wallFace(...ends),
      r = F.length;
    if (r < 0.08) continue;
    const [a, b] = ground;
    const panel = (slot, lo, hi, d, c) =>
      quad4(
        out,
        slot,
        F.P(0, a + lo, d),
        F.P(r, b + lo, d),
        F.P(r, b + hi, d),
        F.P(0, a + hi, d),
        c,
      );
    panel('earth', -0.35, 1.81, 0.19, C.earth);
    quad4(
      out,
      'earth',
      F.P(r, b - 0.35, -0.19),
      F.P(0, a - 0.35, -0.19),
      F.P(0, a + 1.81, -0.19),
      F.P(r, b + 1.81, -0.19),
      C.earth,
    );
    quad4(
      out,
      'tile',
      F.P(0, a + 1.78, 0.28),
      F.P(r, b + 1.78, 0.28),
      F.P(r, b + 1.99, 0),
      F.P(0, a + 1.99, 0),
      C.tile,
    );
    quad4(
      out,
      'tile',
      F.P(r, b + 1.78, -0.28),
      F.P(0, a + 1.78, -0.28),
      F.P(0, a + 1.99, 0),
      F.P(r, b + 1.99, 0),
      C.tile,
    );
    if (level >= 2) panel('stone', -0.19, 0.37, 0.196, C.stone);
  }
}

function build(out, level) {
  for (const hall of site.halls) {
    const F = facade(hall.origin, hall.axis);
    podium(out, F, hall, level);
    for (const part of hall.parts) shrineRange(out, F, hall, part, level);
    gate(out, F, hall, level);
    for (const part of hall.links) ancillary(out, F, part, level);
  }
  perimeter(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
