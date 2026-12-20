import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95 },
  dock: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98 },
  paint: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  pane: { slot: 'window', graph: 'window_sliding', roughness: 0.77 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  ground: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.96 },
};
const c = {
  chalk: rgb('d7cfbc'),
  raw: rgb('c3bcac'),
  wall: rgb('c9c2b1'),
  shade: rgb('a69e8f'),
  down: rgb('a29785'),
  floor: rgb('afab9b'),
  glass: rgb('687b81'),
  bay: rgb('6a6d61'),
  blue: rgb('405b79'),
  green: rgb('386743'),
  red: rgb('a3413d'),
  yellow: rgb('c29c39'),
  cream: rgb('e4e1c7'),
  iron: rgb('666a62'),
  clay: rgb('b87c62'),
};
const { u, v } = site.axes;
const transform = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const writer = (out) => ({
  addQuad(slot, ref, p, n, tint, color) {
    out.addQuad(slot, ref, p.map(transform), transform(n), tint, color);
  },
  addTriangle(slot, ref, p, n, tint, color) {
    out.addTriangle(slot, ref, p.map(transform), transform(n), tint, color);
  },
});
const west = -12.065,
  east = 12.205,
  north = -67.49,
  south = 69.87,
  shoulder = 55.75;
const profile = [
  [west, north],
  [west, shoulder],
  [-11.06, shoulder],
  [-11.12, south],
  [10.72, south],
  [10.71, shoulder],
  [east, shoulder],
  [east, north],
];
const deckHeight = 48.31,
  bodyBottom = 6.94,
  baseline = -4.2;
const paneUv = [
  [0.16, 0.2],
  [0.83, 0.2],
  [0.83, 0.82],
  [0.16, 0.82],
];
const slice = [
  bodyBottom,
  9.45,
  12.16,
  14.55,
  16.96,
  19.35,
  21.77,
  24.2,
  26.71,
  28.91,
  31.01,
  33.49,
  35.92,
  38.39,
  40.88,
  43.32,
  45.82,
  48.31,
];
const commercial = [8, 9];
const shadeColors = [
  c.cream,
  c.green,
  c.cream,
  c.red,
  c.blue,
  c.cream,
  c.yellow,
  c.cream,
  c.red,
  c.green,
  c.cream,
  c.blue,
  c.cream,
  c.cream,
  c.yellow,
  c.cream,
];
const plane = (out, slot, F, left, right, lo, hi, depth, tint) => {
  if (right - left < 0.008 || hi - lo < 0.008) return;
  const p = [
    F.P(left, lo, depth),
    F.P(right, lo, depth),
    F.P(right, hi, depth),
    F.P(left, hi, depth),
  ];
  if (slot === 'pane')
    out.addQuad(slot, 'metric:uv', p, [F.normal[0], 0, F.normal[1]], paneUv, tint);
  else quad4(out, slot, ...p, tint);
};
function cap(out, poly, y, tint, top = true) {
  const ids = earcut(poly.flat()),
    p = (a) => [a[0], y, a[1]];
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => poly[j]);
    const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    const [l, r] = cross < 0 === top ? [b, d] : [d, b];
    tri(out, 'dock', p(a), p(l), p(r), tint);
  }
}
function mass(out, poly, y0, y1, tint, roofTint = tint) {
  const ring = outwardRing(poly);
  for (let i = 0; i < ring.length; i++) {
    const f = wallFace(ring[i], ring[(i + 1) % ring.length]);
    plane(out, 'concrete', f, 0, f.length, y0, y1, 0, tint);
  }
  cap(out, ring, y1, roofTint);
}
function roofAndTransfer(out, detail) {
  cap(out, profile, bodyBottom, c.down, false);
  cap(out, profile, deckHeight, c.floor);
  const ring = outwardRing(profile);
  for (let j = 0; j < ring.length; j++) {
    const f = wallFace(ring[j], ring[(j + 1) % ring.length]);
    if (detail === 0) {
      plane(out, 'concrete', f, 0, f.length, bodyBottom - 0.8, bodyBottom + 0.15, 0.055, c.shade);
      plane(out, 'concrete', f, 0, f.length, deckHeight - 0.13, deckHeight + 1.04, 0.047, c.chalk);
    } else {
      fbox(
        out,
        'concrete',
        f,
        0,
        f.length,
        bodyBottom - 0.8,
        bodyBottom + 0.15,
        -0.51,
        0.055,
        c.shade,
      );
      fbox(
        out,
        'concrete',
        f,
        0,
        f.length,
        deckHeight - 0.13,
        deckHeight + 1.04,
        -0.27,
        0.047,
        c.chalk,
      );
    }
    if (detail >= 2)
      plane(out, 'steel', f, 0, f.length, deckHeight + 0.88, deckHeight + 1.062, 0.007, c.iron);
  }
}
function loggiaFace(out, F, detail, phase, startU = 0, endU = F.length) {
  if (detail === 0) {
    for (let row = 0; row < slice.length - 1; row++) {
      const y = slice[row],
        hi = slice[row + 1];
      plane(out, 'concrete', F, startU, endU, y - 0.032, y + 0.65, 0, c.chalk);
      plane(
        out,
        'pane',
        F,
        startU,
        endU,
        y + 0.65,
        hi - 0.02,
        -0.075,
        commercial.includes(row) ? c.bay : c.glass,
      );
      if (!commercial.includes(row)) {
        const x = startU + ((endU - startU) * (((phase + row * 7) % 13) + 2)) / 16;
        plane(
          out,
          'paint',
          F,
          x,
          x + 0.6,
          y + 0.67,
          hi - 0.032,
          -0.052,
          shadeColors[(phase + row) % shadeColors.length],
        );
      }
    }
    return;
  }
  plane(out, 'concrete', F, startU, endU, bodyBottom, deckHeight, -2.1, c.down);
  const span = endU - startU;
  const bays = Math.max(3, Math.round(span / (detail === 1 ? 10.23 : 3.51))),
    W = span / bays;
  for (let row = 0; row < slice.length - 1; row++) {
    const y = slice[row],
      top = slice[row + 1],
      comm = commercial.includes(row);
    const waist = y + (comm ? 0.38 : row % 2 ? 0.57 : 0.72),
      head = top - 0.22;
    plane(out, 'concrete', F, startU, endU, y - 0.058, waist, 0, c.chalk);
    plane(out, 'concrete', F, startU, endU, head, top + 0.058, 0, c.raw);
    if (detail >= 2 && !comm) {
      const outerDepth = row % 2 ? 1.56 : 1.17;
      fbox(out, 'dock', F, startU, endU, y - 0.03, y + 0.24, -outerDepth, 0.053, c.floor, {
        bottom: true,
      });
    }
    const setback = detail === 0 ? 0.13 : comm ? 0.53 : detail === 1 ? 0.37 : row % 2 ? 1.53 : 1.15;
    plane(out, 'concrete', F, startU, endU, head - 0.026, top + 0.028, -setback + 0.013, c.shade);
    plane(out, 'concrete', F, startU, endU, y - 0.028, waist + 0.026, -setback + 0.013, c.shade);
    for (let i = 0; i < bays; i++) {
      const a = startU + i * W,
        b = a + W,
        gap = comm ? Math.min(0.085, W * 0.07) : detail <= 1 ? 0.16 : 0.13,
        h = comm ? head : head - 0.016;
      const shadow = shadeColors[(i * 5 + row * 3 + phase) % shadeColors.length];
      plane(
        out,
        'pane',
        F,
        a + gap,
        b - gap,
        waist + 0.025,
        h - 0.015,
        -setback,
        comm ? c.bay : c.glass,
      );
      if (detail >= 2) {
        const aa = F.P(a + gap, waist, 0),
          bb = F.P(a + gap, waist, -setback),
          CC = F.P(a + gap, h, -setback),
          DD = F.P(a + gap, h, 0);
        quad4(out, 'paint', aa, bb, CC, DD, shadow);
        const ee = F.P(b - gap, waist, 0),
          ff = F.P(b - gap, h, 0),
          gg = F.P(b - gap, h, -setback),
          hh = F.P(b - gap, waist, -setback);
        quad4(out, 'concrete', ee, ff, gg, hh, c.shade);
      }
      plane(out, 'concrete', F, a - gap, a + gap, waist, head, 0.004, c.chalk);
      if (detail <= 1 && !comm && i % 3 === 1)
        plane(
          out,
          'paint',
          F,
          a + gap,
          b - gap,
          waist + 0.017,
          waist + 0.215,
          -setback + 0.023,
          shadow,
        );
      if (detail >= 3) {
        const t = a + gap + (b - a - gap * 2) * 0.66;
        plane(
          out,
          'steel',
          F,
          t - 0.013,
          t + 0.014,
          waist + 0.023,
          h - 0.02,
          -setback + 0.01,
          c.iron,
        );
        for (const high of [waist + 0.33, waist + 0.53])
          plane(out, 'steel', F, a + gap, b - gap, high, high + 0.024, -0.22, c.iron);
      }
    }
    plane(out, 'concrete', F, endU - 0.113, endU + 0.048, waist, head, 0.004, c.raw);
  }
}
function elevations(out, detail) {
  const pair = [
    wallFace([west, north], [west, shoulder]),
    wallFace([east, shoulder], [east, north]),
  ];
  for (const [i, f] of pair.entries()) loggiaFace(out, f, detail, 6 * i);
  const ends = [
    wallFace([west, shoulder], [-11.06, shoulder]),
    wallFace([-11.06, shoulder], [-11.12, south]),
    wallFace([10.72, south], [10.71, shoulder]),
    wallFace([10.71, shoulder], [east, shoulder]),
    wallFace([east, north], [west, north]),
  ];
  for (const f of ends)
    plane(out, 'concrete', f, 0, f.length, bodyBottom, deckHeight, 0.004, c.raw);
  const sunny = wallFace([-11.12, south], [10.72, south]);
  loggiaFace(out, sunny, detail, 7, 0.45, sunny.length - 0.44);
  plane(out, 'concrete', sunny, 0, 0.45, bodyBottom, deckHeight, 0.005, c.raw);
  plane(
    out,
    'concrete',
    sunny,
    sunny.length - 0.44,
    sunny.length,
    bodyBottom,
    deckHeight,
    0.005,
    c.raw,
  );
  const blank = ends.at(-1);
  if (detail > 0) {
    for (const p of [2.3, 5.2, 8.3, 11.3, 14.5, 17.2, 20.5])
      plane(out, 'concrete', blank, p, p + 0.045, bodyBottom, deckHeight, 0.012, c.shade);
    for (let y = 9.25; y < deckHeight; y += 2.48)
      plane(out, 'concrete', blank, 0, blank.length, y, y + 0.021, 0.013, c.shade);
  }
  // The mapped northern emergency staircase is an open concrete stair stack.
  const stairs = site.plan.main.slice(12, 29);
  const landings = [7.43, 12.17, 16.96, 21.76, 26.71, 31.01];
  for (const [i, y] of landings.entries()) {
    const xx = -8.28 + (i % 2) * 0.45;
    abox(out, 'dock', [xx, y - 0.23, -71.93], [-3.02, y, -66.23], c.raw);
    abox(out, 'concrete', [xx, y, -71.93], [xx + 0.14, y + 1.03, -66.25], c.shade);
    if (detail >= 2 && i > 0) {
      const lo = landings[i - 1],
        f = wallFace([xx, -70.65], [xx + 3.93, -70.65]);
      for (let j = 0; j < 9; j++) {
        const t = (j + 1) / 9;
        fbox(
          out,
          'concrete',
          f,
          j * 0.43,
          (j + 1) * 0.435,
          lo + (y - lo) * t - 0.2,
          lo + (y - lo) * t,
          -1.12,
          0.16,
          c.raw,
        );
      }
    }
  }
  const spine = stairs.filter((_, i) => i % 2 === 0);
  mass(out, spine, baseline, 7.4, c.shade, c.raw);
}
function pilotis(out, detail) {
  const stations = Array.from({ length: 17 }, (_, i) => -61.15 + i * 7.59);
  const n = detail === 0 ? 4 : detail === 1 ? 6 : 10;
  for (const z of stations) {
    for (const x of [-7.88, 7.88]) {
      const rim = (y, k) => {
        const a = (k / n) * Math.PI * 2,
          t = y === baseline ? 0 : 1;
        return [
          x * (1 - 0.11 * t) + Math.cos(a) * (1.08 + 0.41 * t),
          y,
          z + Math.sin(a) * (1.27 + 0.76 * t),
        ];
      };
      for (let i = 0; i < n; i++)
        quad4(
          out,
          'concrete',
          rim(baseline, i + 1),
          rim(baseline, i),
          rim(bodyBottom, i),
          rim(bodyBottom, i + 1),
          c.down,
        );
    }
    if (detail >= 1)
      abox(out, 'dock', [-10.61, 5.84, z - 0.42], [10.58, bodyBottom + 0.025, z + 0.42], c.shade);
  }
  // The main lift lobby is limited to the original transverse entrance bay.
  abox(out, 'concrete', [-3.35, baseline, 12.84], [3.31, 7.0, 19.24], c.raw);
  abox(out, 'concrete', [3.21, baseline, 15.13], [11.68, 5.44, 18.87], c.shade);
  const front = wallFace([east, 19.7], [east, 11.7]);
  fbox(out, 'concrete', front, 0, front.length, baseline, 7.1, -0.57, 0.018, c.wall);
  fbox(out, 'dock', front, 0.3, 7.6, 3.72, 4.28, 0.0, 3.52, c.chalk, { bottom: true });
  if (detail > 0) {
    plane(out, 'pane', front, 0.8, 7.2, 0.4, 3.68, 0.027, c.glass);
    for (const w of [1.93, 3.12, 4.75, 5.95])
      fbox(out, 'steel', front, w, w + 0.067, 0.37, 3.69, 0.018, 0.103, c.iron);
  }
  const y = 0.43;
  const pedestal = wallFace([11.9, 20.27], [11.9, 22.78]);
  fbox(out, 'ground', pedestal, 0, 2.5, baseline, y, -0.47, 1.35, c.shade);
}
function roofFurniture(out, detail) {
  const y = deckHeight;
  // North gymnasium, sculpted vents, nursery and independent terrace forms.
  const gym = [
    [-7.73, -44.6],
    [-7.73, -13.3],
    [-5.55, -11.1],
    [4.58, -11.1],
    [6.5, -13.2],
    [6.5, -44.6],
  ];
  mass(out, gym, y, 52.99, c.raw, c.chalk);
  const dome = wallFace([-7.53, -44.5], [6.33, -44.5]);
  const segments = detail + 4;
  for (let i = 0; i < segments; i++) {
    const r = i / segments,
      t = (i + 1) / segments;
    const H = (f) => 53.0 + 1.1 * Math.sin(f * Math.PI);
    const a = dome.P(r * dome.length, H(r), 0),
      b = dome.P(t * dome.length, H(t), 0);
    const c0 = dome.P(r * dome.length, H(r), 30.48),
      d = dome.P(t * dome.length, H(t), 30.48);
    quad4(out, 'dock', b, a, c0, d, c.chalk);
    quad4(
      out,
      'concrete',
      dome.P(t * dome.length, 52.983, 0),
      dome.P(r * dome.length, 52.983, 0),
      a,
      b,
      c.raw,
    );
    quad4(
      out,
      'concrete',
      dome.P(r * dome.length, 52.983, 30.48),
      dome.P(t * dome.length, 52.983, 30.48),
      d,
      c0,
      c.raw,
    );
  }
  const nursery = wallFace([-7.8, 19.67], [7.21, 19.67]);
  fbox(out, 'concrete', nursery, 0, nursery.length, y, 52.07, -9.78, 0.071, c.wall);
  if (detail > 1)
    for (let i = 0; i < 10; i++) {
      const start = 0.71 + i * 1.45,
        col = shadeColors[(i * 3 + 5) % shadeColors.length];
      plane(out, 'pane', nursery, start, start + 0.92, y + 0.73, 51.54, 0.095, c.glass);
      plane(out, 'paint', nursery, start + 0.98, start + 1.12, y + 0.82, 51.57, 0.109, col);
    }
  abox(out, 'dock', [-8.49, 51.97, 9.16], [7.93, 52.3, 20.34], c.raw);
  if (detail > 0)
    for (const row of [
      [-8.05, -7.81, 25.42, 38.63],
      [-2.29, -2.05, 25.42, 38.63],
      [-7.8, -2.3, 25.42, 25.68],
      [-7.8, -2.3, 38.37, 38.63],
    ]) {
      const [x1, x2, z1, z2] = row;
      abox(out, 'concrete', [x1, y, z1], [x2, y + 0.73, z2], c.shade);
    }
  abox(out, 'dock', [-7.82, y + 0.08, 25.65], [-2.27, y + 0.195, 38.43], c.blue);
  // The broad tapered ventilation cowl reads above the flat roof at skyline distance.
  for (const [x, z, h, R] of [
    [4.79, -5.14, 7.69, 1.96],
    [-4.45, 49.63, 5.3, 1.49],
    [4.19, -54.8, 4.2, 1.74],
  ]) {
    const n = detail > 0 ? 12 : 6;
    const opening = Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return [x + R * 0.94 * Math.cos(a), z + R * 1.18 * Math.sin(a)];
    });
    cap(out, opening, y + h - 0.28, c.down);

    for (let i = 0; i < n; i++) {
      const p = (j, top) => {
        const a = (Math.PI * 2 * j) / n,
          r = R * (top ? 1.18 : 0.74);
        return [
          x + r * Math.cos(a),
          y + (top ? h : 0) + 0.14 * (top ? Math.sin(a) : 0),
          z + r * 1.26 * Math.sin(a),
        ];
      };
      quad4(out, 'concrete', p(i + 1, false), p(i, false), p(i, true), p(i + 1, true), c.chalk);
    }
  }
  if (detail >= 2) {
    const track = wallFace([-10.78, 54.9], [-10.78, -56.36]);
    for (const a of [0.13, 0.36, 0.61])
      fbox(out, 'dock', track, 0, track.length, y + 0.005, y + 0.012, -a - 0.021, -a, c.clay);
    for (const [x, z] of [
      [-1.8, -3],
      [3.1, 31.7],
      [7.1, 48.11],
    ]) {
      abox(out, 'concrete', [x - 1.1, y, z - 0.38], [x + 1.1, y + 0.55, z + 0.38], c.chalk);
    }
  }
}
function build(out, detail) {
  const target = writer(out);
  roofAndTransfer(target, detail);
  elevations(target, detail);
  pilotis(target, detail);
  roofFurniture(target, detail);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
