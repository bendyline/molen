import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  at,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick', 0.96),
  lining: surface('trim', 'brick_flemish', 0.95),
  stone: surface('foundation', 'stone_sandstone_raw', 0.96),
  slate: surface('roof', 'slate', 0.88),
  iron: surface('trim', 'metal_painted', 0.75),
  glass: surface('window', 'window_grid', 0.53),
};
const C = palette({
  warm: 'b1846e',
  court: '9e7160',
  light: 'b98973',
  orange: 'b4795c',
  shade: '9b6455',
  red: 'a9725b',
  rose: 'aa7d6d',
  powder: 'b18d7c',
  soffit: '78574c',
  ring: '915d4c',
  ringLight: 'a87761',
  stone: 'b4a18a',
  stoneShade: '958472',
  slate: '67696e',
  metal: '4e5356',
  gate: '425347',
  darkGate: '38443b',
  glass: '4a4540',
  stoneSill: '998776',
});
const {
  front,
  back,
  outline,
  pathCenter,
  pathSlope,
  apertureHalfWidth: half,
  baseElevation,
  springY,
  crownY,
  roofY,
} = site;
const points = [front, back];
const walls = [edge(front[0], front[1], -1), edge(back[0], back[1], 1)];
const rise = crownY - springY;
const radius = (half * half + rise * rise) / (2 * rise);
const curve = (x) => springY - radius + rise + Math.sqrt(Math.max(0, radius * radius - x * x));
const rows = [5.25, 7.56];

function pathX(wallIndex, offset) {
  const [a, b] = points[wallIndex],
    w = walls[wallIndex];
  return (
    ((pathCenter + pathSlope * a[1] + offset - a[0]) / (b[0] - a[0] - pathSlope * (b[1] - a[1]))) *
    w.length
  );
}

function gallery(out, w, i, lod) {
  const tint = i === 0 ? C.warm : C.court;
  const mid = pathX(i, 0.24);
  let y0 = crownY + 0.27;
  if (i === 1) {
    for (const sill of rows) {
      const halfLight = 0.16,
        head = sill + 0.53;
      const l = mid - halfLight,
        r = mid + halfLight;
      panel(out, 'brick', w, 0, w.length, y0, sill, 0, tint);
      panel(out, 'brick', w, 0, l, sill, head, 0, tint);
      panel(out, 'brick', w, r, w.length, sill, head, 0, tint);
      panel(out, 'glass', w, l, r, sill, head, -0.145, C.glass);
      for (const [j, x] of [l, r].entries())
        face(
          out,
          'lining',
          [w.p(x, sill), w.p(x, head), w.p(x, head, -0.145), w.p(x, sill, -0.145)],
          [j ? -1 : 1, 0, 0],
          C.soffit,
        );
      face(
        out,
        'lining',
        [w.p(l, head), w.p(r, head), w.p(r, head, -0.145), w.p(l, head, -0.145)],
        [0, -1, 0],
        C.soffit,
      );
      face(
        out,
        'stone',
        [
          w.p(l - 0.055, sill, 0.052),
          w.p(r + 0.055, sill, 0.052),
          w.p(r + 0.055, sill, -0.145),
          w.p(l - 0.055, sill, -0.145),
        ],
        up,
        C.stoneSill,
      );
      if (lod >= 1)
        panel(out, 'lining', w, l - 0.061, r + 0.061, head, head + 0.105, 0.018, C.ring);
      if (lod >= 2)
        panel(
          out,
          'iron',
          w,
          mid - 0.013,
          mid + 0.013,
          sill + 0.033,
          head - 0.031,
          -0.113,
          C.metal,
        );
      y0 = head;
    }
  }
  panel(out, 'brick', w, 0, w.length, y0, roofY - (i ? 0.18 : 0), 0, tint);
  if (lod === 0) return;
  const patches = i
    ? [
        [0.18, 0.28, 4.02, 5.2],
        [0.38, 0.7, 6.32, 6.67],
        [0.78, 0.93, 7.1, 8.23],
      ]
    : [
        [0.06, 0.28, 3.9, 5.31],
        [0.29, 0.5, 4.87, 6.18],
        [0.69, 0.82, 6.97, 8.32],
        [0.82, 0.92, 3.96, 5.09],
      ];
  for (const [j, [a, b, lo, hi]] of patches.entries()) {
    panel(
      out,
      'brick',
      w,
      a * w.length,
      b * w.length,
      lo,
      hi,
      0.007,
      [C.rose, C.orange, C.powder, C.shade][j],
    );
  }
  if (lod < 2) return;
  const course = lod === 2 ? 0.31 : 0.089;
  const colors = [C.warm, C.orange, C.red, C.rose, C.warm, C.shade, C.light, C.court];
  for (let j = 0; j < Math.floor((roofY - 0.36 - 3.55) / course); j++) {
    const y = 3.55 + j * course + 0.006;
    const stride = lod === 2 ? 0.61 : 0.244;
    for (let k = 0, x = 0.03 + ((j % 2) * stride) / 2; x < w.length - 0.07; k++, x += stride) {
      const b = Math.min(w.length - 0.019, x + stride - 0.013),
        top = y + course - 0.013;
      if (
        i === 1 &&
        rows.some(
          (sill) => top > sill - 0.024 && y < sill + 0.69 && x < mid + 0.235 && b > mid - 0.235,
        )
      )
        continue;
      const code =
        Math.imul(k + 5, 0x1b873593) ^ Math.imul(j + 1, 0x85ebca6b) ^ Math.imul(i + 1, 0xc2b2ae35);
      const key = ((code ^ (code >>> 11)) >>> 8) % colors.length;
      const offset = ((j * 19 + k * 11) % 3) * 0.001 + 0.012;
      panel(out, 'brick', w, x, b, y, top, offset, i === 1 && key === 6 ? C.court : colors[key]);
    }
  }
}

function arch(out, lod) {
  const segments = [8, 12, 20, 28][lod];
  const archProfile = Array.from({ length: segments + 1 }, (_, n) =>
    mix(-half, half, n / segments),
  );
  for (const [i, w] of walls.entries()) {
    const l = pathX(i, -half),
      r = pathX(i, half);
    const tint = i === 0 ? C.warm : C.court;
    panel(out, 'stone', w, 0, l, baseElevation, 0.26, 0, C.stoneShade);
    panel(out, 'stone', w, r, w.length, baseElevation, 0.26, 0, C.stoneShade);
    panel(out, 'brick', w, 0, l, 0.26, crownY + 0.27, 0, tint);
    panel(out, 'brick', w, r, w.length, 0.26, crownY + 0.27, 0, tint);
    panel(
      out,
      'stone',
      w,
      Math.max(0.008, l - 0.23),
      l,
      springY - 0.29,
      springY + 0.1,
      0.023,
      C.stone,
    );
    panel(
      out,
      'stone',
      w,
      r,
      Math.min(w.length - 0.008, r + 0.26),
      springY - 0.29,
      springY + 0.1,
      0.023,
      C.stone,
    );
    for (let j = 0; j < segments; j++) {
      const a = archProfile[j],
        b = archProfile[j + 1],
        x = pathX(i, a),
        z = pathX(i, b),
        yA = curve(a),
        yB = curve(b);
      face(
        out,
        'brick',
        [w.p(x, yA), w.p(z, yB), w.p(z, crownY + 0.27), w.p(x, crownY + 0.27)],
        w.normal,
        tint,
      );
      const delta = lod >= 2 ? 0.006 : 0.002;
      face(
        out,
        'lining',
        [
          w.p(x + delta, yA + 0.002, 0.014),
          w.p(z - delta, yB + 0.002, 0.014),
          w.p(z - delta, yB + 0.22, 0.014),
          w.p(x + delta, yA + 0.22, 0.014),
        ],
        w.normal,
        j % 4 === 0 ? C.ringLight : C.ring,
      );
    }
    gallery(out, w, i, lod);
  }
  const [f, b] = walls;
  for (const x of [-half, half]) {
    const a = pathX(0, x),
      z = pathX(1, x),
      tint = x < 0 ? C.stoneShade : C.stone;
    face(
      out,
      'stone',
      [f.p(a, baseElevation), b.p(z, baseElevation), b.p(z, springY), f.p(a, springY)],
      [x < 0 ? 1 : -1, 0, 0],
      tint,
    );
  }
  for (let j = 0; j < segments; j++) {
    const a = archProfile[j],
      d = archProfile[j + 1],
      y0 = curve(a),
      y1 = curve(d);
    face(
      out,
      'lining',
      [f.p(pathX(0, a), y0), f.p(pathX(0, d), y1), b.p(pathX(1, d), y1), b.p(pathX(1, a), y0)],
      [0, -1, 0],
      C.soffit,
    );
  }
}

function roofAndGates(out, lod) {
  const roof = [...front, ...[...back].reverse()];
  const y = [roofY, roofY, roofY - 0.18, roofY - 0.18];
  face(
    out,
    'slate',
    roof.map((p, i) => at(p, y[i] + 0.06)),
    up,
    C.slate,
  );
  front.forEach((a, i) => {
    const b = back[i],
      w = edge(a, b, i === 0 ? -1 : 1);
    face(
      out,
      'brick',
      [at(a, baseElevation), at(b, baseElevation), at(b, roofY - 0.18), at(a, roofY)],
      w.normal,
      C.court,
    );
  });
  for (const [i, w] of walls.entries()) {
    const top = roofY - (i ? 0.18 : 0);
    panel(out, 'iron', w, 0, w.length, top - 0.07, top + 0.059, 0.025, C.metal);
  }
  // The gate leaves fold against the passage sidewalls and leave the footway open.
  const [f, b] = walls;
  for (const offset of [-half + 0.055, half - 0.055]) {
    const a = f.p(pathX(0, offset), 0.13),
      full = b.p(pathX(1, offset), 0.13);
    const step = (t) => a.map((n, i) => mix(n, full[i], t));
    const d = step(0.29),
      lift = ([x, , z], y) => [x, y, z];
    const tone = offset < 0 ? C.darkGate : C.gate;
    beam(out, 'iron', lift(a, 0.21), lift(d, 0.21), 0.043, 0.043, tone);
    beam(out, 'iron', lift(a, 1.91), lift(d, 1.91), 0.041, 0.044, tone);
    for (let j = 0, n = lod === 0 ? 2 : lod === 1 ? 4 : 7; j <= n; j++) {
      const p = step((0.29 * j) / n);
      beam(out, 'iron', lift(p, 0.21), lift(p, 1.95), 0.036, 0.044, tone);
    }
  }
}

function build(out, lod) {
  arch(out, lod);
  roofAndGates(out, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
