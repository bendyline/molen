/** Eleven stepped octagonal brick storeys over a square platform with an east stair. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  tri,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.92 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: 0.52, metallic: 0.07 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.66, metallic: 0.18 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const terra = rgb('9b8e79'),
  mortar = rgb('a69e92'),
  shadow = rgb('7e756a'),
  stone = rgb('938a7b');
const edge = rgb('a19786'),
  pale = rgb('a9a294'),
  glass = rgb('45443d'),
  recess = rgb('786e60');
const lead = rgb('45483f'),
  jade = rgb('558172'),
  jadeLight = rgb('678f7b');
const tau = 2 * Math.PI;
const [cx, cz] = site.center;
export const measuredTowerOutline = site.outline;
const scale = (c, s) => c.map((x) => x * s);
const towerPoint = (r, y, a) => [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
const circle = (r, y, n = 8) =>
  Array.from({ length: n }, (_, i) => towerPoint(r, y, (tau * i) / n - Math.PI / n));
const course = (out, slot, a, b, color) => {
  for (let i = 0; i < a.length; i++) {
    const next = (i + 1) % a.length;
    quad4(out, slot, a[i], a[next], b[next], b[i], scale(color, 0.94 + (i % 5) * 0.027));
  }
};
const radial = (out, slot, r, y, topR, topY, color, n = 8) =>
  course(out, slot, circle(r, y, n), circle(topR, topY, n), color);
const square = (d, y) => {
  const [x, z] = site.plinth.center;
  return [
    [x - d, y, z + d],
    [x + d, y, z + d],
    [x + d, y, z - d],
    [x - d, y, z - d],
  ];
};
function plinth(out, detail) {
  const y = site.plinth.surface;
  const layers = [
    [13, site.plinth.foot, stone],
    [13, 0.19, stone],
    [12.81, 0.36, shadow],
    [12.78, 2.27, mortar],
    [12.93, 2.42, stone],
    [13, y, pale],
  ];
  const layout = detail ? layers : [layers[0], layers[3], layers.at(-1)];
  for (let i = 1; i < layout.length; i++) {
    const [a, b] = layout.slice(i - 1, i + 1);
    course(out, 'foundation', square(a[0], a[1]), square(b[0], b[1]), b[2]);
  }
  quad4(out, 'foundation', ...square(13, y), pale);
  const stairs = site.staircase;
  const { x, z, width, depth, top, floor, skew } = stairs;
  const count = detail ? stairs.count : 4;
  const lowL = x - width * 0.5,
    lowR = x + width * 0.5;
  for (let i = 0; i < count; i++) {
    const a = z + (depth * i) / count,
      b = z + (depth * (i + 1)) / count,
      s = i / (count - 1);
    const f = top + (floor - top) * s,
      yl = f - skew * width * 0.5 * s,
      yr = f + skew * width * 0.5 * s;
    quad4(out, 'foundation', [lowL, yl, b], [lowR, yr, b], [lowR, yr, a], [lowL, yl, a], pale);
    quad4(
      out,
      'foundation',
      [lowL, site.plinth.foot, b],
      [lowR, site.plinth.foot, b],
      [lowR, yr, b],
      [lowL, yl, b],
      mortar,
    );
    quad4(
      out,
      'foundation',
      [lowL, site.plinth.foot, a],
      [lowL, site.plinth.foot, b],
      [lowL, yl, b],
      [lowL, yl, a],
      stone,
    );
    quad4(
      out,
      'foundation',
      [lowR, site.plinth.foot, b],
      [lowR, site.plinth.foot, a],
      [lowR, yr, a],
      [lowR, yr, b],
      stone,
    );
  }
}
const courses = [12.68, 18.41, 23.94, 29.3, 34.38, 39.2, 43.78, 48.14, 52.25, 56.05, 59.62];
const widths = [6.532814824, 6.115, 5.73, 5.392, 5.035, 4.696, 4.368, 4.041, 3.734, 3.488, 3.196];
function faceFrame(l, r0, r1, bottom, top) {
  const a = (tau * l) / 8,
    sn = Math.sin(a),
    cs = Math.cos(a),
    half = Math.cos(Math.PI / 8);
  const P = (u, y, d = 0) => {
    const ratio = Math.max(0, Math.min(1, (y - bottom) / (top - bottom)));
    const r = (r0 + (r1 - r0) * ratio) * half + d;
    return [cx + sn * r + cs * u, y, cz + cs * r - sn * u];
  };
  return { P };
}
function panel(out, slot, F, u0, u1, y0, y1, d, color) {
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
}
function windowArch(out, F, sill, spring, rise, width, opening, detail) {
  const h = width * 0.5,
    n = detail >= 2 ? 9 : 5;
  const color = opening ? glass : recess;
  const d = 0.062;
  panel(out, opening ? 'dark' : 'brick', F, -h, h, sill, spring, d, color);
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    const v = (theta, delta, d) =>
      F.P((h + delta) * Math.cos(theta), spring + (rise + delta) * Math.sin(theta), d);
    const one = v(a, 0, d),
      two = v(b, 0, d);
    tri(out, opening ? 'dark' : 'brick', F.P(0, spring, d), one, two, color);
    if (detail >= 1)
      quad4(
        out,
        'brick',
        one,
        v(a, 0.18, 0.103),
        v(b, 0.18, 0.103),
        two,
        i % 3 === 0 ? edge : mortar,
      );
  }
  if (detail >= 1) {
    panel(out, 'brick', F, -h - 0.18, -h, sill, spring, 0.105, edge);
    panel(out, 'brick', F, h, h + 0.18, sill, spring, 0.105, edge);
  }
  if (detail >= 2)
    fbox(out, 'foundation', F, -h - 0.26, h + 0.26, sill - 0.1, sill + 0.025, 0.05, 0.19, stone);
}
function circularWindow(out, F, mid, r, opening, detail) {
  const n = detail >= 2 ? 12 : 8;
  const center = F.P(0, mid, 0.063);
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    const q = (t, dist) => F.P(dist * Math.cos(t), mid + dist * Math.sin(t), 0.069);
    tri(out, opening ? 'dark' : 'brick', center, q(a, r), q(b, r), opening ? glass : recess);
    quad4(out, 'brick', q(a, r), q(a, r + 0.12), q(b, r + 0.12), q(b, r), mortar);
  }
}
function niches(out, index, r0, r1, lo, hi, detail) {
  for (let f = 0; f < 8; f++) {
    const F = faceFrame(f, r0, r1, lo, hi);
    if (index === 0 && f === 0) {
      windowArch(
        out,
        F,
        site.plinth.surface + 0.04,
        site.plinth.surface + 3.34,
        1.02,
        2.63,
        true,
        detail,
      );
      if (detail > 0) {
        windowArch(
          out,
          F,
          site.plinth.surface + 0.06,
          site.plinth.surface + 2.37,
          0.66,
          1.29,
          true,
          detail,
        );
        panel(
          out,
          'metal',
          F,
          -0.062,
          0.062,
          site.plinth.surface + 0.07,
          site.plinth.surface + 2.67,
          0.152,
          lead,
        );
        fbox(
          out,
          'foundation',
          F,
          -1.44,
          1.44,
          site.plinth.surface - 0.03,
          site.plinth.surface + 0.095,
          0.03,
          0.49,
          pale,
        );
      }
      continue;
    }
    if (detail === 0) continue;
    const face = f % 2 === 0;
    if (index === 10) {
      circularWindow(out, F, lo + (hi - lo) * 0.46, 0.39, face, detail);
      continue;
    }
    const open =
      (index === 0 && f === 0) ||
      (index > 1 &&
        ((index % 2 === 1 && [0, 4].includes(f)) || (index % 2 === 0 && [2, 6].includes(f))));
    if (index > 1 && !face && detail < 3) continue;
    const gap = hi - lo;
    const bottom = lo + Math.max(0.59, gap * 0.21);
    const spring = bottom + Math.max(0.92, gap * (index < 2 ? 0.24 : 0.29));
    const w = index < 2 ? 1.42 : Math.max(0.84, r0 * 0.32);
    windowArch(out, F, bottom, spring, index < 2 ? 0.58 : 0.41, w, open, detail);
  }
}
function bells(out, r, y, detail) {
  if (detail < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8 - Math.PI / 8;
    const low = towerPoint(r, y - 0.47, a),
      high = towerPoint(r, y - 0.19, a);
    beam(out, 'metal', low, high, 0.058, 0.059, lead);
    const p = (v, h, j) => [
      low[0] + v * Math.sin((tau * j) / 6),
      h,
      low[2] + v * Math.cos((tau * j) / 6),
    ];
    for (let j = 0; j < 6; j++)
      quad4(
        out,
        'metal',
        p(0.123, y - 0.7, j),
        p(0.123, y - 0.7, j + 1),
        p(0.067, y - 0.46, j + 1),
        p(0.067, y - 0.46, j),
        lead,
      );
  }
}
function tower(out, detail) {
  let start = site.plinth.surface;
  for (let i = 0; i < courses.length; i++) {
    const end = courses[i],
      width = widths[i],
      finish = end - (i === 0 ? 1.32 : 1.01);
    const taper = width - (i === 0 ? 0.45 : 0.27),
      cap = taper + (i === 0 ? 0.93 : 0.68);
    radial(out, 'brick', width, start, taper, finish, terra);
    niches(out, i, width, taper, start, finish, detail);
    if (detail > 0) {
      const bands = [
        [taper, finish],
        [taper + 0.18, finish + 0.19],
        [taper + 0.34, finish + 0.35],
        [taper + 0.52, finish + 0.51],
        [cap - 0.03, end - 0.4],
        [cap, end - 0.31],
        [cap, end - 0.21],
        [widths[i + 1] ?? 2.95, end],
      ];
      for (let j = 1; j < bands.length; j++)
        radial(out, 'brick', ...bands[j - 1], ...bands[j], j % 2 === 0 ? edge : terra);
      bells(out, cap - 0.13, end - 0.33, detail);
    } else {
      radial(out, 'brick', taper, finish, cap, end - 0.23, edge);
      radial(out, 'brick', cap, end - 0.23, widths[i + 1] ?? 2.95, end, stone);
    }
    start = end;
  }
}
function crown(out, detail) {
  const rows = [
    [2.95, 59.62],
    [3.15, 59.82],
    [3.12, 60.04],
    [2.87, 60.21],
    [2.35, 60.63],
    [1.76, 61.15],
    [1.19, 61.7],
    [0.76, 62.2],
  ];
  const n = detail >= 2 ? 12 : 8;
  const shape = detail ? rows : [rows[0], rows[2], rows[4], rows.at(-1)];
  for (let i = 1; i < shape.length; i++)
    radial(out, 'brick', ...shape[i - 1], ...shape[i], i % 2 === 0 ? mortar : terra);
  const finial = [
    [0.76, 62.2],
    [0.89, 62.34],
    [1.02, 62.63],
    [0.86, 63.01],
    [0.56, 63.31],
    [0.39, 63.66],
    [0.29, 64.14],
    [0.08, 64.5],
  ];
  const glassProfile = detail ? finial : [finial[0], finial[2], finial[4], finial.at(-1)];
  for (let i = 1; i < glassProfile.length; i++)
    radial(
      out,
      'glaze',
      ...glassProfile[i - 1],
      ...glassProfile[i],
      i % 2 === 0 ? jade : jadeLight,
      n,
    );
  const ring = circle(0.08, 64.5, n);
  for (let i = 0; i < n; i++)
    tri(out, 'glaze', [cx, 64.5, cz], ring[i], ring[(i + 1) % n], jadeLight);
}
function pagoda(out, detail) {
  plinth(out, detail);
  tower(out, detail);
  crown(out, detail);
}
export const buildSkyline = (out) => pagoda(out, 0);
export const buildDistrict = (out) => pagoda(out, 1);
export const buildStreet = (out) => pagoda(out, 2);
export const buildCloseup = (out) => pagoda(out, 3);
