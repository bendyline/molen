import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { radiusX, radiusZ } from './footprint-controls.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.8, metallic: 0.08 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.56, metallic: 0.12 },
  glaze: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.11 },
  ribbon: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.74, metallic: 0.07 },
};
const tones = {
  pale: rgb('c5c8c1'),
  eave: rgb('d2d4cd'),
  roof: rgb('e2e4df'),
  concrete: rgb('a2a59e'),
  pavers: rgb('a8aba5'),
  shadow: rgb('424949'),
  wall: rgb('555959'),
  panel: rgb('5c6261'),
  glass: rgb('405660'),
};
const tau = 2 * Math.PI;
const blend = (a, b, u) => a + (b - a) * u;
const interpolate = (a, b, u) => a.map((p, i) => blend(p, b[i], u));
function face(out, slot, pts, dir, color) {
  for (let i = 1; i < pts.length - 1; i++) {
    let p = [pts[0], pts[i], pts[i + 1]];
    let n = normalFor(...p);
    if (n.every((v) => v === 0)) continue;
    if (n.reduce((sum, v, j) => sum + v * dir[j], 0) < 0) {
      p = [p[0], p[2], p[1]];
      n = n.map((v) => -v);
    }
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  }
}
function ellipse(a, y, r = 1) {
  return [Math.cos(a) * radiusX * r, y, Math.sin(a) * radiusZ * r];
}
function fullRing(n, at) {
  return Array.from({ length: n }, (_, i) => at((-tau * i) / n));
}
const yEave = (a) => 17.25 - 2.94 * Math.cos(a) + 0.28 * Math.sin(a);

function shell(out, detail) {
  const n = detail > 1 ? 96 : detail === 1 ? 56 : 32;
  const band = (r, y) => fullRing(n, (a) => ellipse(a, typeof y === 'number' ? y : y(a), r));
  loft(out, 'base', [band(0.981, -2.0), band(0.981, 3.78)], tones.shadow, { cap: false });
  loft(out, 'base', [band(0.989, 3.77), band(0.989, 7.43)], tones.pale, { cap: false });
  for (let i = 0; i < n; i++) {
    const a = (-tau * i) / n,
      b = a - tau / n,
      middle = (a + b) / 2;
    const color = detail > 0 && (i % 9 === 2 || i % 9 === 3) ? tones.panel : tones.wall;
    face(
      out,
      'wall',
      [
        ellipse(a, 7.42, 0.977),
        ellipse(b, 7.42, 0.977),
        ellipse(b, yEave(b) - 0.63, 0.989),
        ellipse(a, yEave(a) - 0.63, 0.989),
      ],
      [Math.cos(middle), 0, Math.sin(middle)],
      color,
    );
  }
  loft(
    out,
    'trim',
    [band(0.989, (a) => yEave(a) - 0.66), band(1.001, (a) => yEave(a) - 0.14)],
    tones.shadow,
    { cap: false },
  );
  loft(
    out,
    'roof',
    [band(1.002, (a) => yEave(a) - 0.19), band(1.004, (a) => yEave(a) + 0.64)],
    tones.eave,
    { cap: false },
  );
  const rows = detail > 1 ? 11 : detail === 1 ? 6 : 3;
  const ring = (t, a) => {
    const [x, , z] = ellipse(a, 0, 1.003 * (1 - t));
    const y = blend(yEave(a) + 0.55, 23.95, Math.sin((t * Math.PI) / 2));
    return [x - 10 * t, y, z];
  };
  const arch = Array.from({ length: rows }, (_, r) => fullRing(n, (a) => ring(r / rows, a)));
  loft(out, 'roof', arch, tones.roof, { cap: false });
  const top = arch.at(-1);
  for (let i = 0; i < n; i++) {
    face(out, 'roof', [top[i], top[(i + 1) % n], [-10, 23.95, 0]], [0, 1, 0], tones.roof);
  }
}

function deckBetween(out, start, end, width, detail) {
  const dx = end[0] - start[0],
    dz = end[2] - start[2],
    length = Math.hypot(dx, dz);
  const offset = [dz / length, 0, -dx / length];
  const edge = (point, side, h) =>
    point.map((p, i) => p + ((offset[i] * width) / 2) * side + (i === 1 ? h : 0));
  const p = edge(start, -1, 0),
    q = edge(end, -1, 0),
    r = edge(end, 1, 0),
    s = edge(start, 1, 0);
  face(out, 'base', [p, q, r, s], [0, 1, 0], tones.pavers);
  for (const sign of [-1, 1]) {
    const outward = offset.map((n) => n * sign);
    const a = edge(start, sign, -0.32),
      b = edge(end, sign, -0.32);
    const c = edge(end, sign, 0.19),
      d = edge(start, sign, 0.19);
    face(out, 'base', [a, b, c, d], outward, tones.concrete);
    if (detail > 0) {
      beam(out, 'trim', edge(start, sign, 1.1), edge(end, sign, 1.1), 0.06, 0.066, tones.pale);
      for (const u of [0.05, 0.23, 0.41, 0.59, 0.77, 0.95]) {
        const v = interpolate(start, end, u);
        beam(out, 'trim', edge(v, sign, 0.1), edge(v, sign, 1.1), 0.075, 0.074, tones.pale);
      }
    }
  }
}

const rotunda = [50.0, 58.53];
function around(a, y, r) {
  return [rotunda[0] + r * Math.cos(a), y, rotunda[1] + r * 0.92 * Math.sin(a)];
}
function museumRamp(out, detail) {
  const n = detail > 1 ? 52 : detail === 1 ? 31 : 15;
  const start = 1.9,
    end = 12.0;
  const walk = (u) => around(blend(start, end, u), blend(0.03, 6.66, u), 8.25);
  const side = (u, offset, h) =>
    around(blend(start, end, u), blend(0.03, 6.66, u) + h, 8.25 + offset);
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n,
      m = (i + 0.5) / n;
    face(
      out,
      'base',
      [side(u, -1.57, 0), side(v, -1.57, 0), side(v, 1.57, 0), side(u, 1.57, 0)],
      [0, 1, 0],
      tones.pavers,
    );
    const a = blend(start, end, m);
    for (const direction of [-1, 1]) {
      const offset = direction * 1.57;
      const low = -0.38,
        high = direction === 1 ? 0.58 : 0.11;
      face(
        out,
        'base',
        [side(u, offset, low), side(v, offset, low), side(v, offset, high), side(u, offset, high)],
        [Math.cos(a) * direction, 0, Math.sin(a) * direction],
        tones.concrete,
      );
      if (detail > 0 && direction === 1) {
        beam(out, 'trim', side(u, offset, 0.94), side(v, offset, 0.94), 0.055, 0.057, tones.pale);
      }
    }
    if (detail > 0 && i % 3 === 0) {
      beam(out, 'trim', side(u, 1.55, 0.51), side(u, 1.55, 0.95), 0.065, 0.067, tones.pale);
    }
  }
  box(out, 'glaze', [48.42, -0.61, 56.9], [51.59, 8.52, 60.28], tones.glass);
  box(out, 'trim', [48.24, 8.51, 56.7], [51.77, 8.81, 60.46], tones.concrete);
  const top = walk(1);
  deckBetween(out, top, [46.35, 6.73, 40.76], 3.04, detail);
  deckBetween(out, [48.24, -0.4, 72.57], walk(0), 3.38, detail);
  deckBetween(out, [36.44, 2.04, 55.1], [42.93, 2.55, 55.92], 2.63, detail);
  if (detail > 0)
    for (const [x, z, y] of [
      [55.2, 57.1, 3.15],
      [48.2, 65.61, 4.25],
      [44.3, 55.63, 4.68],
    ]) {
      box(out, 'base', [x - 0.47, -1.29, z - 0.5], [x + 0.47, y, z + 0.5], tones.concrete);
    }
}

function museumRibbon(out, start, height, colors, detail) {
  const count = detail > 1 ? 25 : detail === 1 ? 17 : 9;
  const y = (u, v) => 0.28 + height * u + (v - 0.5) * 2.05 * Math.sin(Math.PI * u);
  const point = (u, v, r) =>
    around(
      start + 1.13 * u + (v - 0.5) * (0.12 + 0.62 * Math.sin(Math.PI * u)),
      y(u, v),
      r + 0.7 * u + 0.42 * Math.sin(Math.PI * u),
    );
  const openings = [
    [0.3, 0.135, 0.32],
    [0.68, 0.153, 0.36],
  ];
  const hole = (u, mid, width, depth) => {
    const t = (u - mid) / width;
    return Math.sqrt(Math.max(0, 1 - t * t)) * depth;
  };
  for (let i = 0; i < count; i++) {
    const u = i / count,
      v = (i + 1) / count,
      a = start + (1.13 * (u + v)) / 2;
    const opening = openings.find(([mid, width]) => Math.abs((u + v) / 2 - mid) < width);
    const left = opening ? hole(u, ...opening) : 0,
      right = opening ? hole(v, ...opening) : 0;
    const tone = colors[Math.min(colors.length - 1, Math.floor(u * colors.length))];
    for (const thickness of detail > 0 ? [0, -0.19] : [0]) {
      const r = 10.2 + thickness;
      const dir = thickness < 0 ? -1 : 1;
      const radial = [Math.cos(a) * dir, 0, Math.sin(a) * dir];
      if (detail > 0 && opening) {
        face(
          out,
          'ribbon',
          [point(u, 0, r), point(v, 0, r), point(v, 0.5 - right, r), point(u, 0.5 - left, r)],
          radial,
          tone,
        );
        face(
          out,
          'ribbon',
          [point(u, 0.5 + left, r), point(v, 0.5 + right, r), point(v, 1, r), point(u, 1, r)],
          radial,
          tone,
        );
      } else {
        face(
          out,
          'ribbon',
          [point(u, 0, r), point(v, 0, r), point(v, 1, r), point(u, 1, r)],
          radial,
          tone,
        );
      }
    }
  }
}

function entries(out, detail) {
  const panels = [
    [-0.53, 12.73, ['6e86ca', '9679ac', 'df9caa']],
    [1.06, 9.73, ['5a98a3', '328a94', '8bbca4']],
    [2.65, 10.81, ['6c65a0', '8375b4', 'b17fb5']],
    [4.1, 12.21, ['d69a73', 'c77275', 'd3879a']],
  ];
  museumRamp(out, detail);
  for (const [a, h, tints] of panels) museumRibbon(out, a, h, tints.map(rgb), detail);
  const westFront = [40.4, 51.2];
  for (let i = 0; i < (detail > 0 ? 10 : 5); i++) {
    const n = detail > 0 ? 10 : 5;
    const x0 = blend(...westFront, i / n),
      x1 = blend(...westFront, (i + 1) / n) - 0.1;
    const z = (x) => radiusZ * Math.sqrt(1 - (x / radiusX) ** 2) + 0.07;
    face(
      out,
      'glaze',
      [
        [x0, 6.74, z(x0)],
        [x1, 6.74, z(x1)],
        [x1, 10.77, z(x1)],
        [x0, 10.77, z(x0)],
      ],
      [0, 0, 1],
      tones.glass,
    );
  }
  deckBetween(out, [-54.8, 0.21, 46.1], [-22.5, 2.12, 56.0], 2.8, detail);
  deckBetween(out, [-22.5, 2.12, 56.0], [0, 2.32, 58.4], 2.8, detail);
  deckBetween(out, [0, 2.32, 58.4], [24.1, 2.5, 61.3], 2.8, detail);
  deckBetween(out, [24.1, 2.5, 61.3], [36.44, 2.04, 55.1], 2.8, detail);
  deckBetween(out, [-0.42, -0.41, -69.1], [-0.42, 1.34, -55.28], 4.78, detail);
  box(out, 'glaze', [-3.12, 1.31, -55.7], [2.27, 4.52, -55.13], tones.glass);
  box(out, 'trim', [-3.25, 4.51, -55.74], [2.4, 4.67, -55.08], tones.pale);
  for (const x of [-3.2, -0.47, 2.33]) {
    box(out, 'trim', [x - 0.08, 1.3, -55.73], [x + 0.08, 4.56, -55.11], tones.pale);
  }
}

function build(out, detail) {
  shell(out, detail);
  entries(out, detail);
}
export const buildModel = (out) => build(out, 2);
export const buildMaster = buildModel;
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
