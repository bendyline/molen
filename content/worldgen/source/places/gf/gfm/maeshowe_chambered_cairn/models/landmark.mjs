import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  turf: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.95 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Passage interior shadow',
    roughness: 0.98,
  },
};

const grass = rgb('7d8d56');
const crest = rgb('7c9257');
const ditch = rgb('928963');
const dampTurf = rgb('7b8557');
const earth = rgb('77705b');
const rock = rgb('a29a85');
const slab = rgb('b7af9a');
const faded = rgb('a69b84');
const dark = rgb('5d5647');
const iron = rgb('676f62');
const { outline, boundary, entry, siteSurface: field } = site;
const point = (p, y) => [p[0], y, p[1]];

function terrain(x, z) {
  const [nx, nz] = field.count;
  const px = Math.max(0, Math.min(nx - 1, (x - field.origin[0]) / field.step));
  const pz = Math.max(0, Math.min(nz - 1, (z - field.origin[1]) / field.step));
  const i = Math.min(nx - 2, Math.floor(px)),
    j = Math.min(nz - 2, Math.floor(pz));
  const t = px - i,
    s = pz - j;
  const k = j * nx + i;
  return (
    (field.y[k] * (1 - t) + field.y[k + 1] * t) * (1 - s) +
    (field.y[k + nx] * (1 - t) + field.y[k + nx + 1] * t) * s
  );
}

function refine(points, splits) {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    return Array.from({ length: splits }, (_, j) => a.map((x, k) => x + ((b[k] - x) * j) / splits));
  });
}

function layers(out, rings, points, tint, emit = tri) {
  for (let r = 1; r < rings.length; r++)
    for (let i = 0; i < points; i++) {
      const j = (i + 1) % points;
      const a = rings[r - 1],
        b = rings[r];
      const color = tint(r, i);
      emit(out, 'turf', a[i], a[j], b[j], color);
      emit(out, 'turf', a[i], b[j], b[i], color);
    }
}

const side = (x, z) =>
  entry.sideways[0] * (x - entry.mouth[0]) + entry.sideways[1] * (z - entry.mouth[1]);
const distance = (x, z) =>
  entry.axis[0] * (x - entry.mouth[0]) + entry.axis[1] * (z - entry.mouth[1]);
const approachPoint = (d, w) => [
  entry.mouth[0] + entry.axis[0] * d + entry.sideways[0] * w,
  entry.mouth[1] + entry.axis[1] * d + entry.sideways[1] * w,
];
const at = (d, w, y) => point(approachPoint(d, w), y);
const baseY = terrain(...entry.mouth);
const mouthHalf = 1.095;
const notchStart = -entry.span - 0.12;
const notchEnd = 0.06;

function clip(polygon, measure, threshold, keepGreater) {
  const output = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i],
      b = polygon[(i + 1) % polygon.length];
    const va = measure(a[0], a[2]) - threshold,
      vb = measure(b[0], b[2]) - threshold;
    const ina = keepGreater ? va >= 0 : va <= 0,
      inb = keepGreater ? vb >= 0 : vb <= 0;
    if (ina) output.push(a);
    if (ina !== inb) {
      const t = va / (va - vb);
      output.push(a.map((x, k) => x + (b[k] - x) * t));
    }
  }
  return output;
}

function moundFace(out, slot, a, b, c, tint) {
  const original = [a, b, c];
  const sides = original.map((p) => side(p[0], p[2]));
  const stations = original.map((p) => distance(p[0], p[2]));
  if (
    Math.max(...sides) < -mouthHalf ||
    Math.min(...sides) > mouthHalf ||
    Math.max(...stations) < notchStart ||
    Math.min(...stations) > notchEnd
  ) {
    tri(out, slot, a, b, c, tint);
    return;
  }
  const center = clip(clip(original, side, -mouthHalf, true), side, mouthHalf, false);
  const retained = [
    clip(original, side, -mouthHalf, false),
    clip(original, side, mouthHalf, true),
    clip(center, distance, notchStart, false),
    clip(center, distance, notchEnd, true),
  ];
  for (const poly of retained)
    for (let i = 1; i + 1 < poly.length; i++) tri(out, slot, poly[0], poly[i], poly[i + 1], tint);
  const removed = clip(clip(center, distance, notchStart, true), distance, notchEnd, false);
  for (let i = 0; i < removed.length; i++) {
    const a = removed[i],
      b = removed[(i + 1) % removed.length];
    if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-5) continue;
    const d0 = distance(a[0], a[2]),
      d1 = distance(b[0], b[2]);
    const l0 = side(a[0], a[2]),
      l1 = side(b[0], b[2]);
    const cheek = Math.abs(l0 - l1) < 1e-6 && Math.abs(Math.abs(l0) - mouthHalf) < 1e-6;
    const lintel = Math.abs(d0 - notchEnd) < 1e-6 && Math.abs(d1 - notchEnd) < 1e-6;
    if (!cheek && !lintel) continue;
    const bottom = (d) => (lintel ? baseY + 1.61 : baseY + 0.168 + Math.min(0, d) * 0.115);
    const floorA = Math.min(bottom(d0), a[1] - 0.012),
      floorB = Math.min(bottom(d1), b[1] - 0.012);
    const aa = [a[0], floorA, a[2]],
      bb = [b[0], floorB, b[2]];
    tri(out, lintel ? 'turf' : 'stone', bb, aa, a, lintel ? grass : rock);
    tri(out, lintel ? 'turf' : 'stone', bb, a, b, lintel ? grass : rock);
  }
}

function bankAndDitch(out, level) {
  const rim = outwardRing(refine(boundary, [1, 1, 2, 3][level]));
  const profile = [
    [1, 0.012],
    [0.966, 0.29],
    [0.915, 0.17],
    [0.848, -0.58],
    [0.716, -0.67],
    [0.648, -0.16],
    [0.593, 0.15],
    [0.444, 0.18],
  ];
  const rings = profile.map(([radius, elevation]) =>
    rim.map(([x, z]) => {
      const pos = [x * radius, z * radius];
      const lateral = side(...pos),
        station = distance(...pos);
      const causeway =
        station < 0 && station > -41 ? Math.max(0, 1 - Math.abs(lateral + 0.1) * 0.58) : 0;
      const depression = elevation < 0 ? elevation * (1 - causeway * 0.88) : elevation;
      return point(pos, terrain(...pos) + depression);
    }),
  );
  const shades = [grass, crest, grass, dampTurf, ditch, dampTurf, grass, grass];
  layers(out, rings, rim.length, (r) => shades[r]);
  const inner = rings.at(-1).map(([x, _, z]) => [x, z]);
  const recess = [
    approachPoint(-entry.span - 0.27, 1.03),
    approachPoint(2.52, 1.03),
    approachPoint(2.52, -1.03),
    approachPoint(-entry.span - 0.27, -1.03),
  ];
  if (
    !out.addCap(
      'turf',
      'palette:#ffffff',
      inner,
      [recess],
      (p) => terrain(...p) + 0.18,
      [0, 1, 0],
      (p) => p,
      grass,
    )
  )
    throw Error('Maeshowe platform could not be capped');
  for (let i = 0; i < rim.length; i++) {
    const a = rings[0][i],
      b = rings[0][(i + 1) % rim.length];
    quad4(
      out,
      'turf',
      [a[0], Math.min(-1.11, a[1] - 0.53), a[2]],
      [b[0], Math.min(-1.11, b[1] - 0.53), b[2]],
      b,
      a,
      earth,
    );
  }
}

function mound(out, level) {
  const count = [1, 1, 2, 3][level];
  const front = outline[11],
    back = outline[15];
  const shoulders = outline.map((p, i) =>
    i > 11 && i < 15 ? front.map((v, k) => v + ((back[k] - v) * (i - 11)) / 4) : p,
  );
  const rim = outwardRing(refine(shoulders, count));
  const band =
    level < 2
      ? [
          [1, 0],
          [0.88, 1.17],
          [0.7, 2.99],
          [0.51, 4.72],
          [0.31, 6.39],
          [0.16, 7.02],
          [0.055, 7.29],
        ]
      : [
          [1, 0],
          [0.94, 0.45],
          [0.85, 1.37],
          [0.73, 2.58],
          [0.62, 3.63],
          [0.51, 4.73],
          [0.4, 5.72],
          [0.3, 6.44],
          [0.19, 6.99],
          [0.1, 7.22],
          [0.04, 7.32],
        ];
  const rings = band.map(([r, dy]) =>
    rim.map(([x, z], i) => {
      const bearing = Math.atan2(z, x);
      const approx = [17.2 * Math.cos(bearing) - 0.56, 17.8 * Math.sin(bearing) - 0.39];
      const m = Math.min(0.83, (1 - r) * 1.68);
      const pos = [
        r * (x * (1 - m) + approx[0] * m) - 0.53 * (1 - r),
        r * (z * (1 - m) + approx[1] * m) - 0.64 * (1 - r),
      ];
      const base = terrain(...pos) + 0.07;
      const y = base + dy + (level > 1 && r < 0.9 ? Math.sin(i * 0.64) * 0.023 : 0);
      return point(pos, y);
    }),
  );
  layers(
    out,
    rings,
    rim.length,
    (r, i) => (r < 2 && i % 5 === 0 ? dampTurf : r > band.length - 4 ? crest : grass),
    moundFace,
  );
  const crown = rings.at(-1);
  const summit = [-0.55, terrain(-0.55, -0.61) + 7.41, -0.61];
  for (let i = 0; i < crown.length; i++)
    tri(out, 'turf', crown[i], crown[(i + 1) % crown.length], summit, crest);
}

function entryFace(d, halfWidth) {
  return wallFace(approachPoint(d, halfWidth), approachPoint(d, -halfWidth));
}

function portal(out, level) {
  const low = baseY + 0.168;
  const top = low + 1.19;
  const f = entryFace(-0.025, 1.12);
  const center = f.length * 0.5;
  const left = center - 0.35,
    right = center + 0.35;
  fbox(out, 'stone', f, 0, left, low - 0.12, top, -0.82, 0.13, rock);
  fbox(out, 'stone', f, right, f.length, low - 0.12, top, -0.82, 0.13, rock);
  fbox(out, 'paving', f, 0.045, f.length - 0.045, top, top + 0.29, -0.92, 0.18, slab);
  fbox(out, 'stone', f, -0.039, f.length + 0.039, top + 0.23, top + 0.37, -0.48, 0.24, faded);
  fbox(out, 'paving', f, left, right, low - 0.08, low + 0.025, -1.14, 0.27, slab);
  quad4(
    out,
    'shade',
    at(2.57, 0.35, low),
    at(2.57, -0.35, low),
    at(2.57, -0.35, top),
    at(2.57, 0.35, top),
    dark,
  );
  if (level === 0) return;
  // Framed stone passage behind the modern security fence. The chamber is beyond this exterior scope.
  for (const sign of [-1, 1]) {
    for (let i = 0; i < (level === 3 ? 8 : level === 2 ? 5 : 2); i++) {
      const stations = level === 3 ? 8 : level === 2 ? 5 : 2;
      const a = (i * 2.62) / stations,
        b = ((i + 1) * 2.62) / stations;
      const panel = [
        at(a, sign * 0.352, low + 0.03),
        at(b, sign * 0.352, low + 0.03),
        at(b, sign * 0.352, top),
        at(a, sign * 0.352, top),
      ];
      quad4(out, 'stone', ...(sign > 0 ? panel : panel.toReversed()), i % 3 === 0 ? faded : rock);
    }
  }
  quad4(
    out,
    'stone',
    at(0, 0.35, top),
    at(0, -0.35, top),
    at(2.55, -0.35, top),
    at(2.55, 0.35, top),
    rock,
  );
  quad4(
    out,
    'paving',
    at(2.55, 0.35, low),
    at(2.55, -0.35, low),
    at(0, -0.35, low),
    at(0, 0.35, low),
    slab,
  );
  for (const [a, b] of [
    [0.1, left - 0.07],
    [right + 0.07, f.length - 0.1],
  ]) {
    fbox(out, 'paving', f, a, b, low - 0.08, low + 0.14, -0.04, 0.194, slab);
    if (level > 1)
      for (let i = 0; i < 5; i++) {
        const y = low + 0.12 + i * 0.21;
        fbox(
          out,
          'stone',
          f,
          a - 0.017,
          b + 0.021,
          y,
          y + 0.183,
          0.13,
          0.195 + (i % 3) * 0.013,
          i % 2 ? rock : faded,
        );
      }
  }
}

function approach(out, level) {
  const low = baseY + 0.168;
  const pathStart = -entry.span - 0.16;
  const rise = 0.195;
  const step = 1.02;
  const treads = [low - rise * 3, low - rise * 2, low - rise, low, low + 0.01];
  const notch = entryFace(pathStart - 0.05, 1.034);
  fbox(out, 'paving', notch, 0, notch.length, low - 0.816, low - 0.615, -7.73, 0.1, earth);
  for (const [i, y] of treads.entries()) {
    const d = pathStart + i * step;
    const face = entryFace(d, 0.7 + (i === 0 ? 0.075 : 0));
    fbox(out, 'paving', face, 0, face.length, y - 0.22, y, -step - 0.025, 0, i % 2 ? slab : faded, {
      bottom: true,
    });
  }
  for (const sign of [-1, 1]) {
    const start = at(pathStart, sign * 1.17, low - 0.52),
      end = at(-0.04, sign * 1.1, low + 0.27);
    beam(out, 'stone', start, end, 0.38, 0.46, rock);
    if (level < 2) continue;
    for (let i = 0; i < 6; i++) {
      const d = pathStart + 0.04 + i * 0.79;
      const y = low - 0.51 + i * 0.147;
      const rail = sign * (1.12 - i * 0.008);
      beam(
        out,
        'paving',
        at(d, rail, y + 0.15),
        at(d + 0.72, rail, y + 0.15 + i * 0.006),
        0.119,
        0.339,
        i % 2 ? rock : faded,
      );
    }
  }
  if (level < 1) return;
  // Stone ridges in the grass of the final visitor approach.
  for (let i = 0; i < (level === 1 ? 4 : level === 2 ? 7 : 11); i++) {
    const d = pathStart - 0.24 - i * (level === 1 ? 0.64 : level === 2 ? 0.39 : 0.25);
    const [x, z] = approachPoint(d, 0);
    const y = terrain(x, z) + 0.13;
    beam(out, 'paving', at(d, -0.69, y), at(d, 0.69, y), 0.058, 0.075, faded);
  }
  const d = pathStart + 0.21;
  const f = entryFace(d, 1.13);
  const y = low - 0.62;
  const count = level === 1 ? 3 : level === 2 ? 4 : 5;
  for (let i = 0; i <= count; i++) {
    const width = i === 0 || i === count ? 0.067 : 0.032;
    const u = (f.length * i) / count;
    beam(out, 'iron', f.P(u, y + 0.1, 0), f.P(u, y + 1.14, 0), width, width, iron);
  }
  for (const h of [0.23, 0.67, 1.13])
    beam(out, 'iron', f.P(0, y + h, 0), f.P(f.length, y + h, 0), 0.047, 0.049, iron);
  if (level > 1) {
    beam(
      out,
      'iron',
      f.P(0.02, y + 0.19, 0.015),
      f.P(f.length * 0.31, y + 1.11, 0.015),
      0.043,
      0.046,
      iron,
    );
    beam(
      out,
      'iron',
      f.P(f.length * 0.69, y + 0.19, 0.015),
      f.P(f.length - 0.02, y + 1.11, 0.015),
      0.043,
      0.046,
      iron,
    );
  }
  if (level > 1)
    for (const side of [-1, 1]) {
      beam(
        out,
        'iron',
        at(d, side * 1.12, y + 1.1),
        at(-0.35, side * 1.12, low + 1.07),
        0.045,
        0.045,
        iron,
      );
      for (const o of [0.48, 1.74, 3.05, 4.39]) {
        const n = y + 0.16 * o;
        beam(
          out,
          'iron',
          at(d + o, side * 1.12, n + 0.18),
          at(d + o, side * 1.12, n + 1.05),
          0.044,
          0.044,
          iron,
        );
      }
    }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  bankAndDitch(out, level);
  mound(out, level);
  approach(out, level);
  portal(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
