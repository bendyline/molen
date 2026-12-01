import {
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  siding: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.92 },
  fascia: { slot: 'trim', graph: 'wood_painted_shingle', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'shingle_asphalt', roughness: 0.96 },
  foot: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.58 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};
const chalk = rgb('eee9db'),
  snow = rgb('f5f1e7'),
  north = rgb('ded9ca'),
  ink = rgb('383636'),
  steel = rgb('484744'),
  slate = rgb('646663'),
  darker = rgb('454746'),
  stone = rgb('9d998a'),
  glass = rgb('4b6260'),
  skyGlass = rgb('779595'),
  bronze = rgb('6f6254'),
  wood = rgb('684f3e');
const { axis, front, corners, grade } = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const F = (a, b) => {
  const q = (p) => {
    const x = P(p[0], 0, p[1]);
    return [x[0], x[2]];
  };
  return wallFace(q(a), q(b));
};
const faced = (u, v) => F([u, v], [u + 1, v]);
const levelBase = 0.9;
const tCenter = 0.44;
const rMin = -9.475,
  rMax = 9.298,
  back = -12.744,
  fore = 12.616;
const c0 = -2.485,
  c1 = 3.36,
  e0 = 12.26,
  e1 = 16.248;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));

function gradeAt(u, v) {
  const i = (u - grade.origin[0]) / grade.spacing,
    j = (v - grade.origin[1]) / grade.spacing;
  const x = Math.floor(i),
    y = Math.floor(j),
    z = grade.values;
  return lerp(lerp(z[y][x], z[y][x + 1], i - x), lerp(z[y + 1][x], z[y + 1][x + 1], i - x), j - y);
}
function rect(out, slot, u0, u1, y0, y1, v0, v1, c, closed = false) {
  fbox(out, slot, faced(0, 0), u0, u1, y0, y1, v0, v1, c, { bottom: closed });
}
function strip(out, slot, f, a, b, h, c) {
  if (h <= 0.01) return;
  fbox(out, slot, f, 0, f.length, a, b, -0.031, h, c, { bottom: true });
}
function fasciaFrame(out, f, base, top, h, level) {
  if (level === 0) return;
  strip(out, 'fascia', f, base + 0.045, base + 0.135, h, ink);
  strip(out, 'fascia', f, top - 0.166, top - 0.064, h, steel);
}
function upward(out, slot, a, b, c, d, color) {
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const p = y > 0 ? [a, b, c, d] : [d, c, b, a];
  tri(out, slot, p[0], p[1], p[2], color);
  tri(out, slot, p[0], p[2], p[3], color);
}
function baseRun(out, u0, u1, v0, v1, y) {
  const pts = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length],
      f = F(b, a);
    const ga = Math.min(y - 0.1, gradeAt(...a) - 0.17),
      gb = Math.min(y - 0.1, gradeAt(...b) - 0.17);
    quad4(out, 'foot', f.P(0, gb), f.P(f.length, ga), f.P(f.length, y), f.P(0, y), stone);
  }
}
function gable(out, u0, u1, v0, v1, eaves, ridge, c, cladding = 'siding', roof = 'roof') {
  const u = (u1 + u0) * 0.5;
  rect(out, cladding, u0, u1, levelBase, eaves, v0, v1, c);
  tri(out, cladding, P(u0, eaves, v1), P(u1, eaves, v1), P(u, ridge, v1), c);
  tri(out, cladding, P(u1, eaves, v0), P(u0, eaves, v0), P(u, ridge, v0), mix(c, north, 0.4));
  upward(out, roof, P(u0, eaves, v0), P(u0, eaves, v1), P(u, ridge, v1), P(u, ridge, v0), slate);
  upward(out, roof, P(u1, eaves, v1), P(u1, eaves, v0), P(u, ridge, v0), P(u, ridge, v1), darker);
}
function angleBar(out, f, a, b, width, c = ink, slot = 'fascia') {
  beam(out, slot, f.P(...a), f.P(...b), width, width * 0.68, c);
}
function window(
  out,
  f,
  u,
  y,
  w,
  h,
  level,
  { large = false, small = false, door = false, depth = 0.079 } = {},
) {
  const doorTone = small ? mix(chalk, north, 0.18) : mix(ink, wood, 0.38);
  if (level === 0) {
    const a = f.P(u - w * 0.5, y, 0.022),
      b = f.P(u + w * 0.5, y, 0.022),
      c = f.P(u + w * 0.5, y + h * 0.81, 0.022),
      d = f.P(u - w * 0.5, y + h * 0.81, 0.022);
    quad4(out, door ? 'wood' : 'glass', a, b, c, d, door ? doorTone : glass);
    tri(out, door ? 'wood' : 'glass', d, c, f.P(u, y + h, 0.022), door ? doorTone : glass);
    return;
  }
  const rise = w * (large ? 0.56 : 0.63);
  const half = w * 0.5,
    spring = y + h - rise;
  const shape = pointedArch(half, rise, level === 1 ? 2 : level === 2 ? 4 : 6);
  const curve = shape.map(([a, b]) => [u + a, spring + b]);
  const ring = [[u - half, y], [u + half, y], ...curve.toReversed()];
  fan(
    out,
    door ? 'wood' : 'glass',
    ring.map(([x, z]) => f.P(x, z, Math.max(0.013, depth - 0.038))),
    door ? doorTone : mix(glass, steel, 0.18),
  );
  const contour = [[u - half, y], ...curve, [u + half, y]];
  for (let i = 1; i < contour.length; i++) {
    const a = contour[i - 1],
      b = contour[i];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      x = ((a[1] - b[1]) * 0.121) / d,
      z = ((b[0] - a[0]) * 0.121) / d;
    quad4(
      out,
      'fascia',
      f.P(...a, depth),
      f.P(...b, depth),
      f.P(b[0] + x, b[1] + z, depth),
      f.P(a[0] + x, a[1] + z, depth),
      ink,
    );
  }
  fbox(
    out,
    'fascia',
    f,
    u - half - 0.09,
    u + half + 0.09,
    y - 0.049,
    y + 0.059,
    0,
    depth + 0.03,
    ink,
  );
  if (level === 1 && small) return;
  const arms = large ? 4 : 2;
  for (let i = 1; i < arms; i++) {
    const x = u - half + (w * i) / arms;
    fbox(
      out,
      'fascia',
      f,
      x - 0.029,
      x + 0.029,
      y + 0.05,
      spring + (large ? rise * 0.08 : rise * 0.34),
      depth - 0.074,
      depth + 0.005,
      mix(ink, north, 0.23),
    );
  }
  if (level > 1) {
    const y2 = spring - (large ? rise * 0.58 : 0.106);
    fbox(
      out,
      'fascia',
      f,
      u - half + 0.073,
      u + half - 0.073,
      y2 - 0.027,
      y2 + 0.03,
      depth - 0.063,
      depth + 0.012,
      mix(ink, north, 0.32),
    );
    if (large) {
      const rosette = (u, y, r, n) => {
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * Math.PI) / n,
            b = ((i + 1) * 2 * Math.PI) / n;
          const p = [u + r * Math.cos(a), y + r * Math.sin(a)],
            q = [u + r * Math.cos(b), y + r * Math.sin(b)];
          angleBar(
            out,
            f,
            [...p, depth + 0.01],
            [...q, depth + 0.01],
            0.043,
            mix(north, steel, 0.31),
          );
        }
      };
      const cy = spring + 0.17;
      rosette(u, cy, 0.67, level === 2 ? 12 : 16);
      rosette(u, cy, 0.18, 8);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          p = [u + 0.43 * Math.cos(a), cy + 0.43 * Math.sin(a)];
        rosette(p[0], p[1], 0.153, 6);
      }
    } else if (!door) {
      const c = mix(skyGlass, glass, 0.42);
      for (const t of [-1, 1]) {
        const x = u + t * w * 0.22;
        quad4(
          out,
          'glass',
          f.P(x - 0.13, y + 0.25, depth - 0.022),
          f.P(x + 0.127, y + 0.25, depth - 0.022),
          f.P(x + 0.128, spring - 0.14, depth - 0.022),
          f.P(x - 0.131, spring - 0.14, depth - 0.022),
          c,
        );
      }
    }
  }
}

function pin(out, u, v, b, h, level, spread = 0.35) {
  const taper = (a, y) => [
    [u - a, y, v - a],
    [u + a, y, v - a],
    [u + a, y, v + a],
    [u - a, y, v + a],
  ];
  const levels =
    level === 0
      ? [
          [spread, b],
          [spread * 0.87, b + h * 0.22],
          [0.026, b + h],
        ]
      : [
          [spread, b],
          [spread, b + h * 0.21],
          [spread * 0.74, b + h * 0.28],
          [spread * 0.64, b + h * 0.45],
          [0.028, b + h],
        ];
  const rings = levels.map(([r, y]) => taper(r, y).map((q) => P(...q)));
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(
        out,
        'fascia',
        rings[i - 1][k],
        rings[i - 1][j],
        rings[i][j],
        rings[i][k],
        i === 1 ? mix(ink, north, 0.1) : i === 2 && level > 0 ? chalk : ink,
      );
    }
  if (level > 1) {
    const y = b + h;
    rect(out, 'iron', u - 0.034, u + 0.033, y - 0.014, y + 0.36, v - 0.034, v + 0.033, steel);
    rect(out, 'iron', u - 0.115, u + 0.115, y + 0.194, y + 0.231, v - 0.034, v + 0.035, steel);
  }
}

function aisles(out, level) {
  const height = 6.12,
    ridge = 12.53;
  baseRun(out, rMin, rMax, back, fore, levelBase + 0.026);
  gable(out, rMin, rMax, back, fore, height, ridge, chalk);
  const outside = [
    { f: F([rMin, back], [rMin, fore]), u: rMin },
    { f: F([rMax, fore], [rMax, back]), u: rMax },
  ];
  for (const { f, u } of outside) {
    fasciaFrame(out, f, levelBase, height, 0.068, level);
    const bays = 6;
    for (let i = 0; i < bays; i++) {
      const a = (f.length * (i + 0.55)) / bays;
      window(out, f, a, 1.88, 1.33, 3.32, level);
      if (level > 0 && i < bays - 1) {
        const b = (f.length * (i + 1)) / bays;
        fbox(out, 'siding', f, b - 0.14, b + 0.14, 1.02, height + 0.05, 0, 0.18, north);
        fbox(out, 'fascia', f, b - 0.153, b + 0.153, height - 0.16, height + 0.08, 0, 0.21, steel);
      }
    }
    for (const v of [-11.94, -7.08, -2.24, 2.73, 7.58]) {
      pin(out, u - Math.sign(u) * 0.29, v, height - 0.05, level === 0 ? 2.63 : 2.76, level, 0.24);
    }
  }
  const face = F([rMin, fore], [rMax, fore]);
  for (const [i, u] of [-7.7, 7.58].entries()) {
    const a = u - 1.62,
      b = u + 1.62,
      v0 = fore - 3.33,
      v1 = fore + 0.042;
    rect(out, 'siding', a, b, levelBase, 7.36, v0, v1, i === 0 ? north : snow);
    tri(out, 'siding', P(a, 7.36, v1), P(b, 7.36, v1), P(u, 8.96, v1), chalk);
    upward(out, 'roof', P(a, 7.36, v0), P(a, 7.36, v1), P(u, 8.96, v1), P(u, 8.96, v0), slate);
    upward(out, 'roof', P(b, 7.36, v1), P(b, 7.36, v0), P(u, 8.96, v0), P(u, 8.96, v1), darker);
    const f = F([a, v1], [b, v1]);
    if (level > 0) {
      angleBar(out, f, [0.04, 7.415, 0.038], [f.length * 0.5, 8.98, 0.038], 0.123, ink);
      angleBar(out, f, [f.length * 0.5, 8.98, 0.038], [f.length - 0.04, 7.415, 0.038], 0.123, ink);
      strip(out, 'fascia', f, 7.25, 7.39, 0.056, ink);
    }
    window(out, f, (b - a) * 0.5, levelBase + 0.075, 1.11, 2.5, level, {
      door: true,
      small: true,
      depth: 0.038,
    });
    if (level > 0) {
      const ctr = (b - a) * 0.5;
      const points = Array.from({ length: 9 }, (_, j) => {
        const q = (2 * Math.PI * j) / 9;
        return f.P(ctr + 0.36 * Math.cos(q), 7.83 + 0.36 * Math.sin(q), 0.024);
      });
      fan(out, 'glass', points, mix(glass, skyGlass, 0.56));
      for (const v of [a + 0.18, b - 0.18]) pin(out, v, v1 - 0.29, 7.15, 4.22, level, 0.248);
    } else for (const v of [a + 0.18, b - 0.18]) pin(out, v, v1 - 0.32, 7.12, 4.27, 0, 0.246);
  }
  for (const u of [-4.92, 5.05])
    window(out, face, u - rMin, 4.88, 0.93, 2.41, level, { small: true, depth: 0.062 });
  if (level > 0) {
    for (const t of [
      [rMin, fore, 0],
      [rMax, fore, 1],
    ]) {
      const u = t[0],
        span = t[2] ? -3.56 : 3.59;
      fbox(
        out,
        'fascia',
        face,
        Math.min(u, u + span) - rMin,
        Math.max(u, u + span) - rMin,
        1.22,
        1.32,
        0,
        0.065,
        ink,
      );
    }
  }
}

function towerOpening(out, f, u, level, end = 18.94) {
  const w = f.length * 0.161;
  const low = 14.1,
    spring = 17.06;
  const a = u - w,
    b = u + w;
  const h = level === 0 ? 0.55 : 0.65;
  const path = roundArch(w, level === 0 ? 3 : level === 1 ? 5 : 8).map(([x, y]) => [
    u + x,
    spring + (y * h) / w,
  ]);
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1],
      [z, t] = path[i];
    quad4(out, 'siding', f.P(x, y), f.P(z, t), f.P(z, end), f.P(x, end), snow);
    quad4(
      out,
      'siding',
      f.P(z, t, -0.29),
      f.P(x, y, -0.29),
      f.P(x, end, -0.29),
      f.P(z, end, -0.29),
      north,
    );
    quad4(out, 'fascia', f.P(z, t), f.P(x, y), f.P(x, y, -0.29), f.P(z, t, -0.29), ink);
    if (level > 0) {
      const k = 0.078;
      quad4(
        out,
        'fascia',
        f.P(x, y, 0.036),
        f.P(z, t, 0.036),
        f.P(z, t + k, 0.036),
        f.P(x, y + k, 0.036),
        ink,
      );
    }
  }
  for (const x of [a, b])
    if (level > 0)
      fbox(out, 'fascia', f, x - 0.065, x + 0.066, low, spring + 0.012, -0.29, 0.042, ink);
  if (level > 0) {
    fbox(out, 'fascia', f, a + 0.05, b - 0.05, low + 0.49, low + 0.566, -0.125, 0.012, ink);
    for (let k = 1; k < 5; k++) {
      const p = lerp(a, b, k / 5);
      fbox(out, 'fascia', f, p - 0.021, p + 0.021, low + 0.066, low + 0.49, -0.111, -0.034, ink);
    }
  }
  return [a, b];
}
function belfryFace(out, f, level) {
  const low = 14.1,
    high = 18.93;
  const first = f.length * 0.3,
    second = f.length * 0.7;
  const [a, b] = towerOpening(out, f, first, level),
    [c, d] = towerOpening(out, f, second, level);
  for (const [x, y] of [
    [0, a],
    [b, c],
    [d, f.length],
  ])
    fbox(out, 'siding', f, x, y, low, high, -0.29, 0, snow);
  strip(out, 'fascia', f, 13.81, 14.062, 0.081, ink);
  strip(out, 'fascia', f, 18.765, 18.966, 0.068, ink);
  const n = level === 0 ? 4 : 6;
  for (let i = 0; i < n; i++) {
    const a = (f.length * (i + 0.07)) / n,
      b = (f.length * (i + 0.93)) / n,
      u = (a + b) * 0.5;
    const start = 19.015,
      top = 19.91;
    tri(out, 'siding', f.P(a, start), f.P(b, start), f.P(u, top), chalk);
    if (level > 0) {
      for (const [x, z] of [
        [a, u],
        [b, u],
      ])
        angleBar(out, f, [x, start, 0.03], [z, top, 0.03], 0.059);
    }
  }
}
function tower(out, level) {
  baseRun(out, -3.25, 4.18, 12.34, 16.29, levelBase + 0.033);
  rect(out, 'siding', c0, c1, levelBase, 14.111, e0, e1, snow);
  const parts = [
    F([c0, e1], [c1, e1]),
    F([c1, e1], [c1, e0]),
    F([c1, e0], [c0, e0]),
    F([c0, e0], [c0, e1]),
  ];
  const [face] = parts;
  for (const [a, b] of [
    [0.049, 0.226],
    [face.length - 0.226, face.length - 0.049],
  ])
    fbox(out, 'fascia', face, a, b, levelBase, 14.078, 0.014, 0.052, ink);
  if (level > 0) {
    const a = F([rMin, fore], [rMax, fore]);
    angleBar(out, a, [3.58, 8.59, 0.058], [a.length * 0.5, 12.57, 0.058], 0.109, ink);
    angleBar(out, a, [a.length * 0.5, 12.57, 0.058], [a.length - 3.58, 8.59, 0.058], 0.109, ink);
    for (const f of [parts[1], parts[3]]) {
      for (const [x, y] of [
        [0.033, 0.16],
        [f.length - 0.162, f.length - 0.035],
      ])
        fbox(out, 'fascia', f, x, y, levelBase, 14.081, 0.011, 0.037, ink);
    }
  }
  const u = tCenter - c0;
  window(out, face, u, levelBase + 0.1, 2.25, 3.29, level, { door: true });
  window(out, face, u, 5.79, 2.61, 5.33, level, { large: true });
  for (const f of parts) belfryFace(out, f, level);
  for (const u of [-3.22, 3.53]) {
    const a = u,
      b = u + 0.619;
    rect(out, 'siding', a, b, levelBase, 13.76, 13.37, 16.287, north);
    if (level > 0) {
      for (const y of [3.26, 6.22, 8.89, 11.63]) {
        rect(out, 'fascia', a - 0.015, b + 0.045, y, y + 0.066, 13.33, 16.31, ink);
      }
    }
  }
  const pair =
    level === 0
      ? [
          [c0 + 0.221, e1 - 0.257, 3.62],
          [c1 - 0.221, e1 - 0.257, 3.24],
        ]
      : [
          [c0 + 0.221, e1 - 0.257, 3.62],
          [c1 - 0.221, e1 - 0.257, 3.23],
          [c0 + 0.221, e0 + 0.271, 3.24],
          [c1 - 0.221, e0 + 0.271, 3.27],
        ];
  for (const [x, z, h] of pair) pin(out, x, z, 18.77, h, level, 0.285);
  if (level > 0) {
    const ridge = 19.48;
    upward(
      out,
      'roof',
      P(c0, 19.01, e0),
      P(c0, 19.01, e1),
      P(tCenter, ridge, e1),
      P(tCenter, ridge, e0),
      darker,
    );
    upward(
      out,
      'roof',
      P(c1, 19.01, e1),
      P(c1, 19.01, e0),
      P(tCenter, ridge, e0),
      P(tCenter, ridge, e1),
      slate,
    );
    if (level > 1) {
      const f = F([c0, e1], [c1, e1]);
      const a = f.length * 0.245,
        b = f.length * 0.755;
      fbox(out, 'iron', f, a, b, 15.23, 15.35, -1.12, -0.91, bronze);
      fbox(out, 'iron', f, a + 0.26, b - 0.23, 14.51, 15.22, -1.07, -0.83, bronze);
    }
  }
}

function chancel(out, level) {
  const y = 8.26;
  const wings = [
    [-9.45, -6.13, -12.82, -12.31],
    [-6.0, -2.21, -13.86, -12.52],
    [3.34, 9.25, -13.855, -12.51],
  ];
  for (const [a, b, p, q] of wings) {
    baseRun(out, a, b, p, q, levelBase + 0.032);
    rect(out, 'siding', a, b, levelBase, 6.07, p, q, chalk);
    rect(out, 'roof', a, b, 6.065, 6.19, p, q, mix(slate, north, 0.44));
  }
  const shape = corners
    .slice(9, 16)
    .map(([x, v]) => [lerp(0.45, x, 0.985), lerp(-13.52, v, 0.972)]);
  const ring = [[-2.26, -12.49], ...shape, [3.278, -12.49]].toReversed();
  const c = ring.map(([u, v]) => P(u, y, v));
  // Fill the attached polygonal chancel; the faceted roof steps down toward Townsend Street.
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      f = F(a, b);
    const ga = Math.min(0.51, gradeAt(...a) - 0.15),
      gb = Math.min(0.51, gradeAt(...b) - 0.15);
    quad4(
      out,
      'siding',
      f.P(0, levelBase),
      f.P(f.length, levelBase),
      f.P(f.length, y),
      f.P(0, y),
      north,
    );
    quad4(
      out,
      'foot',
      f.P(0, ga),
      f.P(f.length, gb),
      f.P(f.length, levelBase + 0.028),
      f.P(0, levelBase + 0.028),
      stone,
    );
    if (i > 0 && i < ring.length - 1 && f.length > 0.7)
      window(out, f, f.length * 0.5, 2.05, Math.min(0.9, f.length * 0.68), 4.02, level, {
        small: true,
        depth: 0.033,
      });
    const tip = P(0.45, 10.41, -13.26);
    tri(out, 'roof', c[i], c[(i + 1) % c.length], tip, i % 2 ? slate : darker);
  }
  if (level > 0) {
    const f = F([9.25, -13.855], [3.34, -13.855]);
    window(out, f, 1.67, levelBase + 0.035, 1.11, 2.71, level, {
      small: true,
      door: true,
      depth: 0.037,
    });
  }
}

function build(out, level) {
  aisles(out, level);
  chancel(out, level);
  tower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
