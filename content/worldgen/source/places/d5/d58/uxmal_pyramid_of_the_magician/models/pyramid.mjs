import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  courses: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  steps: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.95 },
  carving: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.99 },
};
const [stone, light, old, grey, tan, pale, shadow, debris] = [
  'b0a18a',
  'bca98d',
  '9d8e74',
  '96917e',
  'b39c76',
  'c3ad87',
  '5d523e',
  '938673',
].map(rgb);
const shades = ['a89b84', 'aea088', 'b0a28d', 'ad9d86', 'b3a58e', 'a99e8b', 'b1a18a'].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const shell = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const vol = (o, s, r, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(r.map((p) => Q(...p))), y0, y1, c, { bottom: true });
const rect = ([w, e, n, s]) => [
  [w, n],
  [w, s],
  [e, s],
  [e, n],
];
const box = (o, s, bounds, y0, y1, c) => vol(o, s, rect(bounds), y0, y1, c);
const blend = (a, b, t) => a + (b - a) * t;
const frac = (n) => Math.sign(n) * Math.pow(Math.abs(n), 0.69);

const forms = [
  [1.12, 18.88, 31.19],
  [20.98, 11.11, 19.58],
  [21.41, 11.3, 19.83],
  [21.88, 10.68, 19.04],
  [26.06, 8.31, 15.57],
  [26.47, 8.39, 15.63],
  [27.07, 7.72, 14.55],
];
export const flights = {
  east: { side: 1, z: 3.72, xStart: 24.42, xEnd: 7.8, start: 0.61, end: 27.05, width: 20.21 },
  west: { side: -1, z: 6.03, xStart: -24.22, xEnd: -10.68, start: 1.059, end: 21.52, width: 8.08 },
};

function ringOf(n, rx, rz, y, phase = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    const ebb = 1 + (0.006 * Math.sin(3 * a + phase) + 0.005 * Math.cos(5 * a - phase));
    return P(0.018 + rx * frac(Math.cos(a)) * ebb, y, 1.19 + rz * frac(Math.sin(a)) * ebb);
  });
}

function tapered(o, level) {
  const n = [20, 36, 60, 92][level];
  vol(o, 'limestone', site.ring, -2.71, 0.79, old);
  vol(o, 'courses', site.ring, 0.77, 1.13, light);
  const ridge = ringOf(n, forms[0][1], forms[0][2], 1.152);
  fan(o, 'steps', ridge.toReversed(), old);
  const selected = level === 0 ? [forms[0], forms[1], forms[2], forms[4], forms[6]] : forms;
  for (let row = 1; row < selected.length; row++) {
    const [y, w, l] = selected[row - 1],
      [yy, ww, ll] = selected[row];
    const sections = row === 1 ? [1, 2, 6, 14][level] : 1;
    for (let s = 0; s < sections; s++) {
      const u = s / sections,
        v = (s + 1) / sections;
      const lower = ringOf(n, blend(w, ww, u), blend(l, ll, u), blend(y, yy, u));
      const upper = ringOf(n, blend(w, ww, v), blend(l, ll, v), blend(y, yy, v));
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const tint =
          level >= 2 && row === 1
            ? shades[(i * 19 + s * 13 + ((i * s) % 5)) % shades.length]
            : row === 1
              ? stone
              : light;
        quad4(
          o,
          row === 1 || row === 4 ? 'limestone' : 'courses',
          lower[i],
          upper[i],
          upper[j],
          lower[j],
          tint,
        );
      }
    }
  }
  fan(o, 'courses', ringOf(n, forms.at(-1)[1], forms.at(-1)[2], 27.071).toReversed(), light);
}

function stair(o, flight, level, count, notch) {
  const { side, z, xStart, xEnd, start, end, width } = flight;
  const point = (t, y, w) => P(blend(xStart, xEnd, t), y, z + w);
  const widthAt = (t) => (width / 2) * (1 - 0.129 * t);
  for (let i = 0; i < count; i++) {
    const t = i / count,
      b = (i + 1) / count,
      h0 = blend(start, end, t),
      h1 = blend(start, end, b),
      w = widthAt(t),
      ww = widthAt(b);
    const part = (a, b, c, d, tint) => {
      const rise = [point(t, h0, a), point(t, h0, b), point(t, h1, b), point(t, h1, a)];
      const tread = [
        point(t, h1, a),
        point(t, h1, b),
        point((i + 1) / count, h1, d),
        point((i + 1) / count, h1, c),
      ];
      quad4(o, 'steps', ...(side === 1 ? rise.toReversed() : rise), tint);
      quad4(o, 'courses', ...(side === 1 ? tread.toReversed() : tread), light);
    };
    const tone = level >= 2 && i % 11 === 3 ? old : tan;
    if (notch && h0 > 18.24 && h1 < 20.96) {
      const opening = 0.43;
      part(-w, -opening, -ww, -opening, tone);
      part(opening, w, opening, ww, tone);
      const p = [
        point(t, h0, -opening),
        point(t, h1, -opening),
        point(b, h1, -opening),
        point(b, h0, -opening),
      ];
      const q = [
        point(t, h0, opening),
        point(t, h1, opening),
        point(b, h1, opening),
        point(b, h0, opening),
      ];
      quad4(o, 'rubble', ...p, shadow);
      quad4(o, 'rubble', ...q.toReversed(), shadow);
    } else part(-w, w, -ww, ww, tone);
  }
  for (const sign of [-1, 1]) {
    // Long cheek walls are deliberately a different slope from the stepped tread line.
    const w = widthAt(0) + 0.02,
      e = widthAt(1) + 0.02;
    const a = point(0, start - 0.08, sign * w),
      b = point(1, end + 0.015, sign * e);
    const au = point(0, start - 0.08, sign * (w + 0.47)),
      bu = point(1, end + 0.015, sign * (e + 0.62));
    const toe = P(xStart * 0.993, start - 1.11, z + sign * (w + 0.47));
    const heel = P(blend(xStart, xEnd, 0.53), start - 1.1, z + sign * (e + 0.6));
    const skin = [au, bu, heel, toe];
    quad4(o, 'limestone', ...(side * sign < 0 ? skin.toReversed() : skin), old);
    const cap = [a, b, bu, au];
    quad4(o, 'steps', ...(side * sign > 0 ? cap.toReversed() : cap), light);
  }
}

function stairs(o, level) {
  const counts = [9, 26, 70, 101];
  stair(o, flights.east, level, counts[level], level >= 1);
  stair(o, flights.west, level, [8, 23, 54, 77][level], false);
  const p = [22.57, 24.76, -7.16, 14.77];
  box(o, 'steps', p, 0.126, 0.432, old);
  box(o, 'steps', [22.57, 24.45, -6.82, 14.39], 0.402, 0.708, tan);
  if (level >= 1) {
    // Dark recess behind the upper interruption in the wide east stair.
    const { xStart, xEnd, start, end, z } = flights.east;
    const inside = (h, d) => P(blend(xStart, xEnd, (h - start) / (end - start)) - 0.221, h, z + d);
    quad4(
      o,
      'rubble',
      inside(18.24, -0.432),
      inside(20.96, -0.432),
      inside(20.96, 0.432),
      inside(18.24, 0.432),
      shadow,
    );
  }
  const upperWest = {
    side: -1,
    z: 12.34,
    xStart: -10.49,
    xEnd: -6.22,
    start: 21.55,
    end: 27.13,
    width: 2.58,
  };
  stair(o, upperWest, level, [4, 13, 19, 27][level], false);
  box(o, 'courses', [-6.33, -4.89, 11.03, 13.58], 26.98, 27.2, light);
}

function opening(o, f, c, y, h, w, depth, tint = tan) {
  const r = w / 2;
  shell(o, 'courses', f, 0, c - r, y, y + h, -depth, 0, tint);
  shell(o, 'courses', f, c + r, f.length, y, y + h, -depth, 0, tint);
  shell(o, 'courses', f, c - r, c + r, y + h * 0.66, y + h, -depth, 0, tint);
}

function veneer(o, f, u, y, w, h, level) {
  if (level === 0) return;
  const cols = level === 1 ? 2 : 3;
  for (let i = 0; i < cols; i++) {
    const x = u + ((i - (cols - 1) / 2) * w) / cols;
    shell(o, 'carving', f, x - w * 0.088, x + w * 0.088, y, y + h, 0.036, 0.113, pale);
  }
}

function remainder(o, bounds, y, top, level) {
  const [w, e, n, s] = bounds;
  const rims = [
    face([w, n], [w, s]),
    face([w, s], [e, s]),
    face([e, s], [e, n]),
    face([e, n], [w, n]),
  ];
  const counts = [5, 7, 10, 14];
  for (const [edge, f] of rims.entries()) {
    const count = counts[level],
      step = f.length / count;
    for (let i = 0; i < count; i++) {
      const x = i * step,
        u = (i * 137 + edge * 31) % 11;
      const h = top - 0.018 - u * 0.055;
      shell(o, 'rubble', f, x, x + step, y, h, -0.25, 0.012, u % 3 === 0 ? old : debris);
    }
  }
}

function summit(o, level) {
  const bounds = [-4.32, 6.34, -9.14, 11.84],
    [w, e, n, s] = bounds;
  box(o, 'courses', [-5.33, 7.26, -10.25, 12.19], 26.97, 27.32, light);
  box(o, 'steps', bounds, 27.15, 27.49, pale);
  const eastWall = face([e, s], [e, n]),
    westWall = face([w, n], [w, s]);
  const southWall = face([w, s], [e, s]),
    northWall = face([e, n], [w, n]);
  for (const wall of [eastWall, westWall]) {
    opening(o, wall, wall.length * 0.53, 27.47, 3.28, 1.83, 0.72, light);
    shell(o, 'courses', wall, 0, wall.length, 29.73, 29.93, -0.08, 0.215, pale);
    if (level >= 1)
      for (const u of [0.16, 0.31, 0.69, 0.84])
        veneer(o, wall, wall.length * u, 30.04, 1.38, 0.61, level);
  }
  for (const f of [southWall, northWall])
    shell(o, 'courses', f, 0, f.length, 27.47, 30.75, -0.72, 0.06, old);
  box(o, 'rubble', [0.45, 0.91, -2.07, 4.02], 27.48, 30.7, shadow);
  box(o, 'courses', [w - 0.22, e + 0.18, n - 0.23, s + 0.22], 30.68, 31.14, light);
  if (level === 0) {
    box(o, 'rubble', [w + 0.13, e - 0.07, n + 0.09, s - 0.16], 31.12, 31.96, debris);
  } else {
    remainder(o, [w + 0.13, e - 0.07, n + 0.09, s - 0.16], 31.12, 31.99, level);
    box(o, 'rubble', [w + 0.31, e - 0.29, n + 0.42, s - 0.43], 30.97, 31.51, debris);
  }
  // The small crown blocks remain different in height at the ends of the temple.
  for (const [z, h] of [
    [-9.5, 31.54],
    [11.02, 31.85],
  ])
    box(o, 'courses', [w - 0.3, w + 0.76, z - 0.52, z + 0.55], 30.68, h, pale);
}

function chen(o, level) {
  const bounds = [-11.62, -7.32, 1.31, 10.68],
    [w, e, n, s] = bounds;
  box(o, 'steps', [w - 0.29, e + 0.19, n - 0.32, s + 0.26], 21.35, 21.67, pale);
  const door = face([w, n], [w, s]),
    center = door.length * 0.51;
  opening(o, door, center, 21.61, 5.23, 1.59, 1.05, tan);
  box(o, 'courses', [e - 0.66, e, n, s], 21.6, 26.83, old);
  for (const wall of [face([w, s], [e, s]), face([e, n], [w, n])])
    shell(o, 'courses', wall, 0, wall.length, 21.61, 26.87, -0.46, 0, light);
  box(o, 'carving', [w - 0.19, e + 0.11, n - 0.18, s + 0.17], 26.59, 27.11, pale);
  if (level === 0) return;
  const f = door;
  const rows = [
    [21.64, 0.38, 2.42, 0.25],
    [21.97, 0.45, 2.26, 0.41],
    [22.43, 0.41, 1.96, 0.37],
    [24.8, 0.49, 1.75, 0.38],
    [25.24, 0.48, 2.05, 0.41],
    [25.7, 0.43, 2.42, 0.34],
  ];
  for (const [y, h, r, d] of rows)
    for (const sign of [-1, 1]) {
      const u = center + r * sign;
      shell(o, 'carving', f, u - 0.63, u + 0.63, y, y + h, -0.02, d, pale);
      if (level >= 2) {
        shell(
          o,
          'carving',
          f,
          u - 0.42,
          u + 0.42,
          y + 0.043,
          y + h - 0.016,
          d - 0.019,
          d + 0.18,
          tan,
        );
        shell(
          o,
          'rubble',
          f,
          u - 0.21,
          u + 0.25,
          y + 0.072,
          y + h - 0.037,
          d + 0.174,
          d + 0.188,
          old,
        );
      }
    }
  const mouth = [
    [-1.07, 21.67],
    [-1.43, 22.37],
    [-1.43, 23.95],
    [-1.01, 24.62],
    [0, 25.12],
    [1.01, 24.62],
    [1.43, 23.95],
    [1.43, 22.37],
    [1.07, 21.67],
  ];
  beamPath(
    o,
    'carving',
    mouth.map(([u, y]) => f.P(center + u, y, 0.193)),
    0.34,
    0.32,
    pale,
  );
  for (const u of [-1.02, -0.51, 0, 0.51, 1.02])
    shell(o, 'carving', f, center + u - 0.134, center + u + 0.134, 24.66, 25.16, 0.18, 0.28, pale);
  const nRelief = level === 1 ? 3 : level === 2 ? 7 : 12;
  for (const sign of [-1, 1])
    for (let i = 0; i < nRelief; i++) {
      const u = center + sign * (1.77 + 0.081 * (i % 4)),
        y = 22.27 + (i * 3.87) / nRelief;
      shell(o, 'carving', f, u - 0.148, u + 0.148, y, y + 0.183, 0.357, 0.51, pale);
    }
}

function lowerRoom(o, level) {
  const x = -19.53,
    z = 24.35,
    f = face([x, z - 5.1], [x, z + 4.77]);
  opening(o, f, f.length * 0.51, 0.62, 4.6, 1.97, 1.16, light);
  box(o, 'courses', [x + 0.982, x + 2.43, z - 5.08, z + 4.75], 0.59, 5.17, old);
  box(o, 'courses', [x - 0.215, x + 2.52, z - 5.23, z + 4.89], 4.91, 5.44, tan);
  if (level >= 1)
    for (const u of [1.27, 2.33, 7.44, 8.48])
      shell(o, 'carving', f, u - 0.22, u + 0.22, 1.29, 4.76, -0.04, 0.142, pale);
}

function build(o, level) {
  tapered(o, level);
  stairs(o, level);
  summit(o, level);
  chen(o, level);
  lowerRoom(o, level);
}

export const buildSkyline = outward((o) => build(o, 0));
export const buildDistrict = outward((o) => build(o, 1));
export const buildStreet = outward((o) => build(o, 2));
export const buildCloseup = outward((o) => build(o, 3));
export const buildMaster = buildCloseup;
