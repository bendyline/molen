import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  chalk: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  shell: { slot: 'roof', graph: 'concrete_boardformed', roughness: 0.96 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  color: { slot: 'window', graph: 'window_punched', roughness: 0.84 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  wood: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.91 },
};
const c = {
  white: rgb('f4f0e8'),
  plaster: rgb('e5e1d5'),
  reveal: rgb('e3dfd2'),
  dark: rgb('564f48'),
  cap: rgb('776b61'),
  roof: rgb('67605b'),
  floor: rgb('aba394'),
  gold: rgb('e7c477'),
  blue: rgb('7198a3'),
  red: rgb('a74b37'),
  green: rgb('73937e'),
  smoke: rgb('68746e'),
  steel: rgb('595d53'),
  wood: rgb('4f452e'),
  clay: rgb('795449'),
  window: rgb('6c7875'),
};
const xyz = ([x, z], y) => [x, y, z];
const ring = site.plan.main;
const roofRing = [
  ring[0],
  ring[1],
  [15.18, 8.28],
  [13.12, 12.89],
  [10.88, 17.37],
  [8.53, 13.48],
  [5.92, 11.37],
  ring[7],
  [-3.7, 8.88],
  [-9.8, 7.51],
  [-13.45, 7.42],
  [-16.22, 6.36],
  [-18.08, 3.6],
  [-17.77, -3.75],
  [-15.71, -7.8],
  [-11.6, -10.92],
  [-8.18, -11.0],
  [-4.6, -10.77],
  [-1.4, -11.31],
  ring[27],
  ring[28],
];
const bottom = -1.44;
const under = ([x, z]) => {
  const south = 6.03 + 0.0165 * Math.pow(x + 4.85, 2);
  const north = 5.62 + 0.0055 * Math.pow(x + 3.8, 2);
  const blend = Math.max(0, Math.min(1, (z + 10.9) / 27.8));
  const tip =
    Math.max(0, x - 5.8) * Math.max(0, z - 9) * 0.053 +
    1.48 * Math.pow(Math.max(0, 1 - Math.hypot((x - 10.88) / 5.1, (z - 17.37) / 7.7)), 2);
  return north + (south - north) * blend + tip;
};
const thick = ([x, z]) => {
  const m = Math.max(0, 1 - Math.hypot((x - 0.3) / 19.6, (z - 0.3) / 15.2));
  return 0.156 + 1.83 * m;
};
const rgbLights = [c.smoke, c.gold, c.blue, c.smoke, c.red, c.green, c.smoke, c.blue, c.gold];
const face = (out, f, a, b, lo, hi, d, slot, tone) => {
  if (b - a < 0.002 || hi - lo < 0.002) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  quad4(out, slot, ...p, tone);
};
const capTriangle = (out, slot, a, b, d, height, up, tint) => {
  const cross = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
  if (Math.abs(cross) < 0.00002) return;
  const pair = cross < 0 === up ? [b, d] : [d, b];
  tri(out, slot, xyz(a, height(a)), ...pair.map((v) => xyz(v, height(v))), tint);
};
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function roof(out, detail) {
  const n = [1, 2, 5, 8][detail],
    perimeter = roofRing;
  const ids = earcut(perimeter.flat());
  const top = (p) => under(p) + thick(p);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => perimeter[j]);
    const p = (h, k) => [
      a[0] + (h * (b[0] - a[0]) + k * (d[0] - a[0])) / n,
      a[1] + (h * (b[1] - a[1]) + k * (d[1] - a[1])) / n,
    ];
    for (let j = 0; j < n; j++)
      for (let k = 0; k < n - j; k++) {
        const u = p(j, k),
          v = p(j + 1, k),
          w = p(j, k + 1);
        capTriangle(out, 'shell', u, v, w, top, true, c.roof);
        capTriangle(out, 'shell', u, v, w, under, false, c.cap);
        if (j + k < n - 1) {
          const t = p(j + 1, k + 1);
          capTriangle(out, 'shell', v, t, w, top, true, c.roof);
          capTriangle(out, 'shell', v, t, w, under, false, c.cap);
        }
      }
  }
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i],
      b = perimeter[(i + 1) % perimeter.length];
    for (let k = 0; k < n; k++) {
      const u = mix(a, b, k / n),
        v = mix(a, b, (k + 1) / n);
      quad4(
        out,
        'shell',
        xyz(v, under(v)),
        xyz(u, under(u)),
        xyz(u, top(u)),
        xyz(v, top(v)),
        c.dark,
      );
    }
  }
}
const southPlan = [
  [-13.61, 6.44],
  [-10.29, 6.67],
  [-6.6, 7.79],
  [-2.4, 8.65],
  [2.22, 9.77],
  [5.75, 11.01],
  [7.99, 13.09],
  [9.66, 15.1],
  [10.74, 17.15],
];
const zWall = (x) => {
  const i = Math.max(
    1,
    southPlan.findIndex((q) => q[0] >= x),
  );
  const [a, b] = [southPlan[i - 1], southPlan[i]];
  return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
};
const south = (x, y, d = 0) => [x, y, zWall(x) - y * 0.168 + d];
const sbRoof = (x) => {
  const z = zWall(x);
  let height = under([x, z]);
  for (let i = 0; i < 5; i++) height = under([x, z - height * 0.168]) - 0.12;
  return height;
};
const plain = (out, p, a, b, lo, hi, d, slot, tone) => {
  if (b - a < 0.002) return;
  const l = (x) => (typeof lo === 'function' ? lo(x) : lo),
    h = (x) => (typeof hi === 'function' ? hi(x) : hi);
  if (h((a + b) / 2) - l((a + b) / 2) < 0.003) return;
  quad4(out, slot, p(a, l(a), d), p(b, l(b), d), p(b, h(b), d), p(a, h(a), d), tone);
};
const range = (x, y, w, h) => ({ a: x - w / 2, b: x + w / 2, lo: y - h / 2, hi: y + h / 2 });
const full = [
  range(-10.14, 0.48, 0.53, 0.66),
  range(-8.3, 1.08, 1.27, 1.07),
  range(-6.31, 0.76, 0.44, 0.79),
  range(-4.97, 0.4, 0.56, 0.47),
  range(-2.43, 0.78, 0.72, 1.03),
  range(0.54, 0.94, 0.4, 0.68),
  range(2.01, 0.51, 0.65, 0.46),
  range(5.3, 0.65, 0.33, 0.39),
  range(-10.2, 2.57, 0.66, 0.47),
  range(-8.4, 2.88, 1.24, 0.91),
  range(-5.81, 2.59, 0.57, 0.54),
  range(-4.09, 2.22, 0.68, 0.69),
  range(-1.36, 3.18, 0.46, 0.73),
  range(1.04, 2.56, 1.65, 0.72),
  range(3.03, 3.03, 0.69, 0.63),
  range(5.35, 2.92, 1.82, 1.22),
  range(8.28, 3.1, 0.71, 0.44),
  range(-9.16, 4.12, 0.57, 0.5),
  range(-7.03, 4.51, 0.52, 0.62),
  range(-4.37, 4.55, 0.42, 0.44),
  range(-2.8, 4.27, 0.39, 0.41),
  range(1.29, 4.73, 0.58, 0.49),
  range(4.35, 5.23, 0.63, 0.48),
  range(6.51, 4.85, 0.44, 0.47),
  range(8.7, 5.9, 0.44, 0.62),
];
function colored(out, p, window, i, detail) {
  const { a, b, lo, hi } = window;
  const mid = (a + b) / 2,
    yMid = (lo + hi) / 2,
    scale = detail === 0 ? 0.9 : 0.49;
  const ia = mid + (a - mid) * scale,
    ib = mid + (b - mid) * scale,
    il = yMid + (lo - yMid) * scale,
    ih = yMid + (hi - yMid) * scale;
  const d = detail === 0 ? -0.04 : -0.71;
  if (detail > 0) {
    quad4(out, 'chalk', p(a, lo, 0), p(b, lo, 0), p(ib, il, d), p(ia, il, d), c.plaster);
    quad4(out, 'chalk', p(a, hi, 0), p(a, lo, 0), p(ia, il, d), p(ia, ih, d), c.reveal);
    quad4(out, 'chalk', p(b, lo, 0), p(b, hi, 0), p(ib, ih, d), p(ib, il, d), c.plaster);
    quad4(out, 'chalk', p(b, hi, 0), p(a, hi, 0), p(ia, ih, d), p(ib, ih, d), c.reveal);
  }
  const t = rgbLights[i % rgbLights.length];
  plain(out, p, ia, ib, il, ih, d, 'color', t);
  if (detail >= 3) {
    plain(out, p, mid - 0.009, mid + 0.009, il, ih, d + 0.008, 'metal', c.steel);
    plain(out, p, ia, ib, yMid - 0.013, yMid + 0.013, d + 0.008, 'metal', c.steel);
  }
}
function southWall(out, detail) {
  const door = { a: -13.3, b: -10.9, lo: 0.15, hi: 3.64, door: true };
  const all = [door, ...(detail === 0 ? full.filter((_, i) => i % 2 === 0) : full)];
  const xs = [...new Set([...southPlan.map((p) => p[0]), ...all.flatMap((w) => [w.a, w.b])])].sort(
    (a, b) => a - b,
  );
  for (let j = 1; j < xs.length; j++) {
    const a = xs[j - 1],
      b = xs[j],
      m = (a + b) / 2;
    const cuts = all.filter((w) => m > w.a && m < w.b).toSorted((w, v) => w.lo - v.lo);
    let low = bottom;
    for (const slot of cuts) {
      plain(out, south, a, b, low, slot.lo, 0, 'chalk', c.white);
      low = slot.hi;
    }
    plain(out, south, a, b, low, sbRoof, 0, 'chalk', c.white);
  }
  for (const [i, w] of all.entries()) {
    if (w.door) {
      const a = south(w.a, w.lo),
        b = south(w.b, w.lo),
        g = south(w.b, w.hi),
        h = south(w.a, w.hi),
        l = south(w.a, w.lo, -0.39),
        r = south(w.b, w.lo, -0.39),
        f = south(w.b, w.hi, -0.39),
        k = south(w.a, w.hi, -0.39);
      quad4(out, 'chalk', a, b, r, l, c.plaster);
      quad4(out, 'chalk', h, a, l, k, c.plaster);
      quad4(out, 'chalk', b, g, f, r, c.plaster);
      quad4(out, 'chalk', g, h, k, f, c.plaster);
      plain(out, south, w.a, w.b, w.lo, w.hi, -0.39, 'wood', c.clay);
      if (detail > 0) {
        const m = (w.a + w.b) / 2;
        for (const x of [w.a, m, w.b])
          plain(out, south, x - 0.031, x + 0.031, w.lo, w.hi, -0.36, 'metal', c.steel);
        for (const y of [w.lo + 0.1, 1.58, 2.76, w.hi - 0.094])
          plain(out, south, w.a, w.b, y - 0.026, y + 0.026, -0.36, 'metal', c.steel);
      }
    } else colored(out, south, w, i, detail);
  }
  const t = wallFace([-13.7, 6.64], [-10.72, 6.84]);
  fbox(out, 'slab', t, 0, t.length, -0.52, 0.15, -0.36, 1.2, c.floor);
}
function curvedWall(out, points, detail) {
  const n = detail === 0 ? 1 : 2;
  const nu = points
    .slice(0, -1)
    .flatMap((p, i) => Array.from({ length: n }, (_, j) => mix(p, points[i + 1], j / n)));
  nu.push(points.at(-1));
  for (let i = 0; i < nu.length - 1; i++) {
    const a = nu[i],
      b = nu[i + 1],
      f = wallFace(a, b);
    const hh = (p) => under(p) - 0.155;
    quad4(out, 'chalk', xyz(a, bottom), xyz(b, bottom), xyz(b, hh(b)), xyz(a, hh(a)), c.white);
  }
}
function eastAltar(out, detail) {
  curvedWall(
    out,
    [
      [10.54, 16.75],
      [10.69, 13.72],
      [10.79, 9.94],
      [10.96, 5.89],
      [11.36, 1.4],
      [12.18, -3.9],
      [13.48, -7.95],
      [14.72, -10.28],
    ],
    detail,
  );
  const f = wallFace([10.84, 7.6], [12.11, -3.4]);
  fbox(out, 'slab', f, 3.08, 7.4, -0.81, -0.06, 0, 2.55, c.floor);
  fbox(out, 'slab', f, 3.46, 5.25, -0.06, 0.69, 0.99, 1.77, c.plaster);
  fbox(out, 'slab', f, 3.27, 5.44, 0.69, 0.82, 0.87, 1.92, c.white);
  fbox(out, 'chalk', f, 6.08, 7.95, -0.76, 5.43, -0.26, 1.08, c.white);
  fbox(out, 'wood', f, 8.01, 9.42, -0.18, 2.42, -0.13, 0.37, c.wood);
  fbox(out, 'chalk', f, 1.06, 2.2, -0.51, 1.31, 0.14, 0.84, c.plaster);
  fbox(out, 'slab', f, 0.96, 2.34, 1.31, 1.48, 0.01, 1.02, c.white);
  if (detail >= 2) {
    fbox(out, 'color', f, 1.88, 2.34, 3.24, 4.05, 0.028, 0.067, c.blue);
    fbox(out, 'slab', f, 1.83, 2.39, 3.21, 3.29, 0.004, 0.41, c.plaster);
    fbox(out, 'metal', f, 4.26, 4.3, 0.82, 1.58, 1.14, 1.18, c.steel);
    fbox(out, 'metal', f, 4.04, 4.52, 1.26, 1.31, 1.14, 1.18, c.steel);
  }
}
function towers(out, detail) {
  const details = [
    { x: -16.18, z: 6.52, rx: 3.13, rz: 3.54, height: 14.8, dir: -1.09, topScale: 1.01 },
    { x: -15.15, z: -5.99, rx: 2.08, rz: 2.78, height: 11.1, dir: 3.08, topScale: 1.01 },
    { x: -8.18, z: -8.39, rx: 1.52, rz: 2.29, height: 10.19, dir: -1.25, topScale: 0.98 },
  ];
  for (const t of details) {
    const n = [13, 21, 32, 44][detail];
    const angle = (i) => (2 * Math.PI * i) / n + t.dir;
    const ringAt = (a, d = 0) => [t.x + (t.rx + d) * Math.cos(a), t.z + (t.rz + d) * Math.sin(a)];
    const top = (a) =>
      t.height -
      1.33 * Math.pow(Math.sin(a - t.dir), 2) -
      0.31 * Math.pow(Math.cos((a - t.dir) / 2), 2);
    const glassBase = t.height - 3.19;
    for (let k = 0; k < n; k++) {
      const a = angle(k),
        b = angle(k + 1),
        u = ringAt(a),
        v = ringAt(b),
        l = top(a),
        h = top(b);
      const isScoop = k < Math.round(n * 0.17) || k >= n - Math.round(n * 0.17);
      const rim = ringAt(a, -0.29),
        rimB = ringAt(b, -0.29);
      if (isScoop) {
        quad4(
          out,
          'chalk',
          xyz(v, bottom),
          xyz(u, bottom),
          xyz(u, glassBase),
          xyz(v, glassBase),
          c.white,
        );
        quad4(
          out,
          'chalk',
          xyz(rimB, glassBase),
          xyz(rim, glassBase),
          xyz(rim, l),
          xyz(rimB, h),
          c.plaster,
        );
        if (detail >= 1 && k % 2 === 0) {
          const f = wallFace(v, u);
          fbox(
            out,
            'wood',
            f,
            f.length * 0.26,
            f.length * 0.73,
            glassBase,
            glassBase + 1.02,
            -0.26,
            -0.18,
            c.wood,
          );
        }
      } else {
        quad4(out, 'chalk', xyz(v, bottom), xyz(u, bottom), xyz(u, l), xyz(v, h), c.white);
        if (detail >= 2)
          quad4(
            out,
            'chalk',
            xyz(rim, l - 0.48),
            xyz(rimB, h - 0.48),
            xyz(rimB, h),
            xyz(rim, l),
            c.plaster,
          );
      }
      const dome = [t.x, t.z];
      if (isScoop) {
        quad4(out, 'chalk', xyz(u, l), xyz(v, h), xyz(rimB, h), xyz(rim, l), c.white);
        const limit = Math.round(n * 0.17);
        if (k === limit - 1) {
          quad4(
            out,
            'chalk',
            xyz(v, glassBase),
            xyz(rimB, glassBase),
            xyz(rimB, h),
            xyz(v, h),
            c.white,
          );
        } else if (k === n - limit) {
          quad4(
            out,
            'chalk',
            xyz(rim, glassBase),
            xyz(u, glassBase),
            xyz(u, l),
            xyz(rim, l),
            c.white,
          );
        }
      }
      capTriangle(
        out,
        'chalk',
        u,
        v,
        dome,
        (p) => (p === u ? l : p === v ? h : t.height * t.topScale),
        true,
        c.white,
      );
    }
  }
  const f = wallFace([-17.3, 6.8], [-15.1, 6.55]);
  fbox(out, 'metal', f, 0.98, 1.028, 14.68, 15.47, 0, 0.039, c.steel);
  fbox(out, 'metal', f, 0.71, 1.31, 15.11, 15.151, 0, 0.027, c.steel);
}
function rear(out, detail) {
  curvedWall(
    out,
    [
      [14.72, -10.28],
      [8.49, -10.89],
      [1.68, -11.12],
      [-3.02, -10.67],
      [-4.3, -9.31],
      [-6.5, -9.3],
      [-7.45, -10.42],
      [-11.22, -10.84],
      [-14.17, -9.13],
      [-16.17, -6.6],
    ],
    detail,
  );
  curvedWall(
    out,
    [
      [-16.17, -6.6],
      [-17.47, -3.58],
      [-18.5, 1.97],
      [-18.14, 6.12],
    ],
    detail,
  );
  const wall = wallFace([-9.4, -10.68], [-4.96, -9.84]);
  fbox(out, 'wood', wall, 1.75, 2.55, -0.65, 1.53, 0.008, 0.039, c.wood);
  if (detail >= 1) {
    const f = wallFace([-18.4, -0.76], [-18.05, 1.13]);
    fbox(out, 'shell', f, 0.54, 1.33, 5.67, 5.91, -0.1, 2.48, c.dark);
    fbox(out, 'shell', f, 1.25, 1.44, 5.12, 5.92, 2.36, 2.52, c.dark);
    fbox(out, 'shell', f, 0.44, 0.62, 5.12, 5.91, 2.35, 2.51, c.dark);
    const steps = wallFace([-5.55, -9.82], [-3.33, -10.16]);
    for (let i = 0; i < 5; i++)
      fbox(
        out,
        'slab',
        steps,
        0,
        1.49,
        -0.66,
        -0.63 + 0.155 * (i + 1),
        0.27 * (4 - i),
        1.42,
        c.floor,
      );
  }
}
function build(out, n) {
  roof(out, n);
  southWall(out, n);
  eastAltar(out, n);
  towers(out, n);
  rear(out, n);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
