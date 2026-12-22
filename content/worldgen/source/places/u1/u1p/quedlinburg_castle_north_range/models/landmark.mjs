import {
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  cutstone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.62 },
  timber: { slot: 'door', graph: 'wood_vertical', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.64, metallic: 0.28 },
};

const { east, south } = site.axes;
const stone = rgb('a59683');
const seam = rgb('736c60');
const plaster = rgb('c7ad83');
const bodyPlaster = rgb('c6a77a');
const sill = rgb('cfc0a7');
const terracotta = rgb('a86143');
const slate = rgb('4d5552');
const glass = rgb('495357');
const wood = rgb('4f4032');
const metal = rgb('766447');
const cream = rgb('e2d2b5');
const mul = (color, v) => color.map((x) => Math.min(0.98, x * v));
const tint = (i, j = 0) => 0.94 + ((i * 21 + j * 13 + 216) % 14) / 100;
const at = (u, y, v) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const xz = ([u, v]) => [u * east[0] + v * south[0], u * east[1] + v * south[1]];
const frame = (u, v) => wallFace(xz(u), xz(v));
const face = (out, slot, f, a, b, lo, hi, d, col) =>
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), col);
const frames = (lp) => outwardRing(lp).map((p, i, r) => frame(p, r[(i + 1) % r.length]));
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const mix = (a, b, t) => a + (b - a) * t;
const projection = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)];

function upper(out, slot, a, b, c, col) {
  const sign = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
  if (sign < 0) tri(out, slot, a, b, c, col);
  else tri(out, slot, a, c, b, col);
}
function panel(out, slot, a, b, c, d, col) {
  upper(out, slot, a, b, c, col);
  upper(out, slot, a, c, d, col);
}
function belt(out, f, lo, h, d, l, r, level, col = sill) {
  if (level < 2) face(out, 'cutstone', f, l, r, lo, lo + h, Math.min(0.08, d), col);
  else fbox(out, 'cutstone', f, l, r, lo, lo + h, -0.015, d, col);
}
function diagonal(out, f, a, b, width, d, col) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    m = Math.hypot(dx, dy);
  const nu = (-width * dy) / m,
    nv = (width * dx) / m;
  quad4(
    out,
    'timber',
    f.P(a[0] + nu, a[1] + nv, d),
    f.P(a[0] - nu, a[1] - nv, d),
    f.P(b[0] - nu, b[1] - nv, d),
    f.P(b[0] + nu, b[1] + nv, d),
    col,
  );
}

function window(out, f, u, y, w, h, level, { ornate = false, sash = true } = {}) {
  const l = u - w / 2,
    r = u + w / 2;
  face(out, 'glass', f, l, r, y, y + h, 0.044, glass);
  if (level < 2) return;
  const b = 0.085,
    depth = 0.119,
    shade = ornate ? cream : sill;
  for (const x of [l - b, r]) {
    fbox(out, 'cutstone', f, x, x + b, y - 0.036, y + h + 0.059, 0.018, depth, shade);
  }
  belt(out, f, y - 0.104, 0.092, 0.161, l - 0.132, r + 0.132, level, shade);
  belt(out, f, y + h + 0.001, 0.109, ornate ? 0.188 : 0.126, l - b, r + b, level, shade);
  if (sash) {
    face(out, 'cutstone', f, u - 0.033, u + 0.033, y + 0.034, y + h - 0.018, 0.078, cream);
    const s = y + h * 0.51;
    face(out, 'cutstone', f, l + 0.022, r - 0.022, s - 0.026, s + 0.026, 0.078, cream);
    if (level === 3)
      for (const v of [-1, 1]) {
        const x = u + v * w * 0.235;
        face(
          out,
          'cutstone',
          f,
          x - 0.01,
          x + 0.01,
          y + 0.021,
          y + h - 0.014,
          0.068,
          mul(cream, 0.97),
        );
      }
  }
}

function entry(out, f, u, y, w, h, level) {
  const r = w / 2,
    s = y + h - r * 0.68,
    d = 0.069;
  const points = roundArch(r, level === 3 ? 12 : 7);
  fan(
    out,
    'timber',
    [
      f.P(u - r, y, d),
      f.P(u + r, y, d),
      ...points.toReversed().map(([a, b]) => f.P(u + a, s + b * 0.68, d)),
    ],
    wood,
  );
  if (level < 2) return;
  const outer = 1 + 0.24 / r;
  const p = ([a, b], factor, depth) => f.P(u + a * factor, s + b * 0.68 * factor, depth);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    quad4(
      out,
      'cutstone',
      p(a, 1, 0.084),
      p(b, 1, 0.084),
      p(b, outer, 0.241),
      p(a, outer, 0.241),
      mul(sill, tint(i)),
    );
  }
  for (const x of [u - r - 0.26, u + r])
    fbox(out, 'cutstone', f, x, x + 0.26, y - 0.11, s, -0.02, 0.23, sill);
  belt(out, f, y - 0.092, 0.1, 0.3, u - r - 0.21, u + r + 0.21, level, sill);
  if (level === 3) {
    face(out, 'timber', f, u - 0.039, u + 0.039, y + 0.083, s + 0.25, 0.081, mul(wood, 0.67));
    for (const dir of [-1, 1]) {
      const x = u + dir * 0.18;
      face(out, 'metal', f, x - 0.036, x + 0.036, y + 1.1, y + 1.24, 0.088, metal);
    }
  }
}

function crest(out, f, u, y, h, w, level) {
  const x = u - w / 2,
    z = u + w / 2;
  const color = mul(plaster, 1.07);
  const widths = [1, 0.86, 0.7, 0.54, 0.37, 0.2];
  const levelHeight = h / widths.length;
  const trim = { ...f, P: (u, y, d = 0) => f.P(u, y, d + 0.157) };
  for (const [i, part] of widths.entries()) {
    const l = u - (part * w) / 2,
      r = u + (part * w) / 2,
      lo = y + levelHeight * i,
      hi = lo + levelHeight + 0.026;
    if (i < 5) {
      face(out, 'plaster', f, l, r, lo, hi, 0.158, color);
      if (level >= 1) belt(out, f, lo + 0.004, 0.14, 0.233, l - 0.13, r + 0.13, level, seam);
      if (level >= 2 && i < 4) {
        const offset = r - l > 0.72 ? w * part * 0.33 : 0;
        for (const s of [-1, 1]) {
          const v = u + s * offset;
          fbox(
            out,
            'cutstone',
            f,
            v - 0.055,
            v + 0.055,
            lo + 0.176,
            hi,
            -0.007,
            0.203,
            mul(seam, 0.94),
          );
        }
      }
      if (level >= 1 && (i === 1 || i === 3)) {
        window(
          out,
          trim,
          u,
          lo + 0.21,
          Math.min(0.69, part * 0.36 * w),
          Math.min(0.86, levelHeight - 0.24),
          level,
          { ornate: true },
        );
      }
    } else {
      tri(out, 'plaster', f.P(l, lo, 0.16), f.P(r, lo, 0.16), f.P(u, hi, 0.16), color);
      belt(out, f, lo - 0.018, 0.109, 0.236, l - 0.12, r + 0.12, level, seam);
    }
    if (level >= 2 && i < 5) {
      const radius = 0.118 + part * 0.127;
      for (const side of [l, r]) {
        const a = side + (side < u ? 0.016 : -0.016);
        const points = Array.from({ length: level === 3 ? 9 : 6 }, (_, j) => {
          const n = level === 3 ? 9 : 6,
            theta = (j * Math.PI * 2) / n;
          return f.P(a + Math.cos(theta) * radius, hi - 0.085 + Math.sin(theta) * radius, 0.186);
        });
        fan(out, 'cutstone', points, mul(seam, 0.87));
      }
    }
  }
  if (level >= 2) {
    belt(out, f, y - 0.23, 0.14, 0.27, x - 0.25, z + 0.25, level, mul(seam, 1.03));
    belt(out, f, y - 0.046, 0.098, 0.29, x - 0.22, z + 0.22, level, sill);
  }
}

function wing(out, level) {
  const r = outwardRing(site.controls.wing);
  const eave = 15.34,
    peak = 23.19;
  for (const [i, f] of frames(r).entries()) {
    const len = f.length,
      isLong = len > 14,
      town = f.normal[0] * south[0] + f.normal[1] * south[1] < -0.42;
    const slot = town || !isLong ? 'ashlar' : 'plaster';
    const col = slot === 'ashlar' ? stone : bodyPlaster;
    face(out, slot, f, 0, len, -5.3, eave + 0.24, 0, mul(col, tint(i)));
    if (level > 0) {
      const count = Math.round(len / (town ? 2.95 : 3.28));
      const strips = town ? [1.73, 6.26, 10.77] : [2.67, 7.48, 11.64];
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.54) * len) / count;
        for (const [k, y] of strips.entries()) {
          if (town && k < 2 && j % 3 === 1) continue;
          const small = k === 0 && town;
          const w = small ? 0.51 : 1.03;
          window(out, f, u, y + (j % 4 === 2 ? 0.09 : 0), w, small ? 1.02 : 1.7, level, {
            ornate: k === 2,
          });
        }
      }
      belt(out, f, eave - 0.19, 0.17, 0.219, 0, len, level, mul(seam, 1.05));
      if (level >= 2) {
        belt(out, f, 0.09, 0.23, 0.151, 0, len, level, mul(stone, 0.82));
        if (town)
          for (const x of [len * 0.21, len * 0.49, len * 0.79]) {
            const h = 3.72 + (x % 2) * 0.33;
            fbox(out, 'ashlar', f, x - 0.14, x + 0.14, -3.4, h, -0.023, 0.28, mul(stone, 0.91));
            belt(out, f, h - 0.24, 0.19, 0.4, x - 0.22, x + 0.22, level, mul(stone, 1.02));
          }
      }
    }
    if (!isLong) crest(out, f, len / 2, eave, peak - eave + 0.05, len * 0.98, level);
  }
  const [westN, , eastN, eastS, , westS] = site.controls.wing;
  const o = (p, q, d) => [p[0] + (p[0] - q[0]) * d, p[1] + (p[1] - q[1]) * d];
  const nw = o(westN, westS, 0.032),
    ne = o(eastN, eastS, 0.032),
    se = o(eastS, eastN, 0.032),
    sw = o(westS, westN, 0.032);
  const eastR = mid(ne, se),
    westR = mid(nw, sw);
  const y = ([x, z], h) => at(x, h, z);
  panel(out, 'tile', y(nw, eave), y(ne, eave), y(eastR, peak), y(westR, peak), terracotta);
  panel(
    out,
    'tile',
    y(se, eave),
    y(sw, eave),
    y(westR, peak),
    y(eastR, peak),
    mul(terracotta, 1.08),
  );
  if (level >= 2) {
    for (const [point, h] of [
      [projection(westR, eastR, 0.23), 23.73],
      [projection(westR, eastR, 0.68), 24.11],
    ]) {
      const f = frame([point[0] - 0.53, point[1]], [point[0] + 0.53, point[1]]);
      fbox(out, 'ashlar', f, 0.08, 0.97, 22.12, h, -0.25, 0.25, mul(terracotta, 0.77));
      belt(out, f, h - 0.16, 0.14, 0.31, 0.04, 1.016, level, mul(stone, 0.93));
    }
  }
  return eave;
}

function crossGables(out, eave, level) {
  for (const [i, r] of site.controls.crossGables.entries()) {
    const [nw, ne, se, sw] = r;
    const front = frame(ne, nw),
      back = frame(sw, se);
    const n = mid(nw, ne),
      s = mid(sw, se),
      high = 24.23 - (i % 2) * 0.17;
    const y = ([x, z], h) => at(x, h, z);
    panel(
      out,
      'tile',
      y(nw, eave),
      y(sw, eave),
      y(s, high),
      y(n, high),
      mul(terracotta, 0.94 + i * 0.035),
    );
    panel(out, 'tile', y(se, eave), y(ne, eave), y(n, high), y(s, high), mul(terracotta, 1.05));
    // Gable fronts follow each archived perpendicular roof part, with applied stone steps.
    for (const f of [front, back]) {
      const m = f.length / 2;
      tri(
        out,
        'plaster',
        f.P(0, eave, 0.038),
        f.P(f.length, eave, 0.038),
        f.P(m, high, 0.038),
        plaster,
      );
      crest(out, f, m, eave, high - eave + 0.11, f.length * 1.035, level);
      if (level >= 2) {
        belt(out, f, eave - 0.44, 0.16, 0.21, 0.13, f.length - 0.13, level, mul(seam, 0.91));
        belt(out, f, eave - 0.16, 0.15, 0.25, 0, f.length, level, mul(sill, 0.99));
      }
    }
  }
}

function turret(out, level) {
  const { stairBase, stairTower } = site.controls;
  for (const [i, f] of frames(stairBase).entries()) {
    face(out, 'plaster', f, 0, f.length, -4.24, 11.21, 0, mul(bodyPlaster, tint(i)));
    if (level >= 1 && i % 2 === 0)
      window(out, f, f.length / 2, 5.92, 0.8, 1.41, level, { ornate: true });
    if (level >= 2 && i % 2 === 1) entry(out, f, f.length / 2, 0.021, 1.63, 3.28, level);
    belt(out, f, 10.98, 0.24, 0.16, 0, f.length, level, sill);
  }
  const ring = outwardRing(stairTower),
    framesOct = frames(ring);
  for (const [i, f] of framesOct.entries()) {
    const L = f.length,
      m = L / 2;
    face(out, 'plaster', f, 0, L, 11.16, 21.42, 0, mul(plaster, tint(i)));
    belt(out, f, 16.64, 0.22, 0.18, 0, L, level, mul(seam, 1.02));
    if (level >= 1) {
      window(out, f, m, 14.12, 0.83, 1.58, level, { ornate: true });
      window(out, f, m, 18.08, L * 0.63, 1.9, level, { ornate: true });
      face(out, 'timber', f, 0, L, 17.16, 17.39, 0.07, wood);
      face(out, 'timber', f, 0, L, 19.98, 20.13, 0.069, wood);
      if (level >= 2) {
        for (const u of [0.075, L - 0.075])
          fbox(out, 'timber', f, u - 0.071, u + 0.071, 16.99, 21.45, -0.03, 0.112, wood);
        for (const u of [0.31 * L, 0.69 * L])
          face(out, 'timber', f, u - 0.066, u + 0.066, 17.34, 19.98, 0.078, wood);
        for (const a of [
          [0.15, L - 0.15],
          [L - 0.15, 0.15],
        ])
          diagonal(out, f, [a[0], 17.39], [a[1], 18.09], 0.062, 0.091, wood);
      }
    }
    belt(out, f, 21.18, 0.24, 0.23, 0, L, level, wood);
  }
  const center = ring.reduce(
    ([a, b], p) => [a + p[0] / ring.length, b + p[1] / ring.length],
    [0, 0],
  );
  const c = xz(center);
  const radius = ring.reduce(
    (n, p) => n + Math.hypot(p[0] - center[0], p[1] - center[1]) / ring.length,
    0,
  );
  const wallsTop = 21.41;
  const neck =
    level === 0
      ? [
          [0, 1.1],
          [1.8, 1.03],
          [4.7, 0.54],
          [6.91, 0.071],
          [7.12, 0],
        ]
      : [
          [0, 1.1],
          [0.63, 1.13],
          [1.51, 1.09],
          [2.67, 0.99],
          [3.43, 0.82],
          [4.18, 0.66],
          [5.13, 0.47],
          [6.16, 0.22],
          [6.94, 0.07],
          [7.13, 0],
        ];
  lathe(
    out,
    'slate',
    c,
    neck.map(([a, b]) => [wallsTop + a, radius * b, radius * b]),
    level === 0 ? 8 : level === 1 ? 10 : level === 2 ? 16 : 20,
    slate,
  );
  const f = frame([center[0] - 1, center[1]], [center[0] + 1, center[1]]);
  if (level >= 1) {
    fbox(out, 'metal', f, 0.969, 1.031, 28.48, 29, -0.038, 0.038, metal);
    fbox(out, 'metal', f, 0.894, 1.105, 28.66, 28.8, -0.108, 0.108, metal);
  }
}

function build(out, level) {
  const eave = wing(out, level);
  crossGables(out, eave, level);
  turret(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
