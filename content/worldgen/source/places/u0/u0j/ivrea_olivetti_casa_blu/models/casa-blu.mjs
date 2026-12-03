import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  blue: { slot: 'wall', graph: 'brick_glazed', roughness: 0.76 },
  foundation: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.96 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  panel: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#e9edf0', roughness: 0.46 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};
const C = {
  main: rgb('4f749b'),
  deep: rgb('3c597b'),
  soft: rgb('58799b'),
  paleTile: rgb('6c88a6'),
  grayTile: rgb('8494a4'),
  wash: rgb('d9d5cb'),
  concrete: rgb('cec9bd'),
  sill: rgb('bcb9ac'),
  roof: rgb('b1b0a8'),
  white: rgb('e2dfd2'),
  cap: rgb('acac9f'),
  dark: rgb('8f8d87'),
  plinth: rgb('a7a7a0'),
  red: rgb('a84b46'),
  redShade: rgb('873e3a'),
  glass: rgb('72888b'),
  dim: rgb('455b62'),
  blind: rgb('a0b1a7'),
};
const {
  plan,
  axes: { u, v },
} = site;
const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const podium = -5.29,
  plinth = -0.54,
  first = 2.31,
  mid = 5.42,
  lowerRoof = 8.56,
  top = 11.72,
  upper = 13.45;
const core = outwardRing(plan);
const setback = outwardRing([
  [-32.25, -12.91],
  [-14.04, -12.91],
  [-14.04, -8.54],
  [1.44, -8.54],
  [1.44, -26.02],
  [8.78, -26.02],
  [8.78, -2.11],
  [38.62, -2.11],
  [38.62, 4.75],
  [1.8, 4.75],
  [1.8, 26.0],
  [-9.18, 26.0],
  [-9.18, 5.4],
  [-7.86, 5.4],
  [-7.86, -1.23],
  [-32.25, -1.23],
]);
const capRing = outwardRing([
  [-7.14, -3.11],
  [-1.32, -3.11],
  [-1.32, 2.98],
  [-7.14, 2.98],
]);
function shade(c, i, n = 0.095) {
  const w = 1 + n * ((Math.imul(i + 71, 0x3c441239) >>> 16) / 32767 - 1);
  return c.map((v) => v * w);
}
function face(out, F, slot, a, b, y0, y1, d, c) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
}
function faceFloor(out, slot, p, y, c, up = true) {
  const ring = outwardRing(p),
    t = earcut(ring.flat());
  const at = (i) => [ring[i][0], y, ring[i][1]];
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, d] = t.slice(i, i + 3).map(at);
    const area = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
    if (Math.abs(area) < 0.000001) continue;
    if (area < 0 === up) tri(out, slot, a, b, d, c);
    else tri(out, slot, a, d, b, c);
  }
}
function ledge(out, ring, bottom, roof, stage) {
  faceFloor(out, 'roof', ring, roof, C.roof);
  if (stage > 0) faceFloor(out, 'panel', ring, bottom, C.wash, false);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    face(out, F, 'concrete', 0, F.length, bottom, roof, 0, shade(C.wash, i * 91, 0.049));
    if (stage >= 2 && F.length > 1.5)
      face(out, F, 'metal', 0.012, F.length - 0.012, roof - 0.021, roof + 0.047, 0.04, C.cap);
  }
}
function measure(center, a, b) {
  const bounds = [Math.min(a, b), Math.max(a, b)];
  return center >= bounds[0] && center <= bounds[1];
}
function windows(out, F, a, b, y0, y1, stage, seed, entry) {
  const width = b - a,
    low = y0 + (entry ? 0.25 : 0.91),
    high = y1 - 0.24;
  if (high - low < 0.5) return;
  const depth = stage >= 2 ? -0.103 : 0.024;
  face(out, F, 'panel', a, b, y0, low, depth, shade(C.white, seed * 83, 0.06));
  face(
    out,
    F,
    'glass',
    a,
    b,
    low,
    high,
    depth + 0.018,
    shade(seed % 6 === 0 ? C.blind : seed % 4 === 0 ? C.dim : C.glass, 51 * seed, 0.18),
  );
  face(out, F, 'panel', a, b, high, y1, depth, C.wash);
  if (stage === 0) return;
  const mid = (a + b) * 0.5,
    transom = low + (high - low) * (entry ? 0.42 : 0.68);
  if (stage >= 2) {
    face(out, F, 'concrete', a - 0.075, a + 0.007, y0, y1, 0.014, C.sill);
    face(out, F, 'concrete', b - 0.007, b + 0.065, y0, y1, 0.014, C.sill);
    quad4(
      out,
      'concrete',
      F.P(a, y0, 0),
      F.P(a, y0, depth),
      F.P(a, y1, depth),
      F.P(a, y1, 0),
      C.sill,
    );
    quad4(
      out,
      'concrete',
      F.P(b, y0, depth),
      F.P(b, y0, 0),
      F.P(b, y1, 0),
      F.P(b, y1, depth),
      C.sill,
    );
  }
  for (const x of stage === 1 ? [a + 0.052, b - 0.052] : [a + 0.052, mid, b - 0.052])
    face(
      out,
      F,
      'metal',
      x - 0.045,
      x + 0.047,
      low,
      high,
      depth + 0.054,
      shade(C.red, seed * 35 + x, 0.12),
    );
  for (const y of stage === 1 ? [transom] : [low + 0.042, transom, high - 0.042])
    face(
      out,
      F,
      'metal',
      a,
      b,
      y - 0.039,
      y + 0.043,
      depth + 0.066,
      shade(C.redShade, seed * 91 + y, 0.11),
    );
  if (stage >= 3 && seed % 17 === 0) lineHandle(out, F, mid + 0.15, low + 0.18, depth + 0.113);
}
function lineHandle(out, F, x, y, d) {
  beam(out, 'metal', F.P(x, y, d), F.P(x, y + 0.233, d), 0.044, 0.033, C.red);
}
function primary(out, F, i, stage, y0, y1, level, grade) {
  const w = F.length,
    tint = shade(level === 2 ? C.deep : C.main, 193 * i + 61 * level, 0.094);
  const p = stage === 0 ? 1 : Math.round(w / (stage === 1 ? 7.9 : 4.7));
  const end = F.P(w, 0),
    start = F.P(0, 0),
    front = Math.abs(start[2] - end[2]) < 0.09 && start[2] > 6.92;
  const isMainEntry = front && measure(12.3, start[0], end[0]) && w > 17 && level === 1;
  function subterranean(a, b) {
    const at = (x) => grade[0] + ((grade[1] - grade[0]) * x) / w;
    return level === 0 && Math.max(at(a), at(b)) > 0.28;
  }
  if (w < 5.28) {
    face(out, F, 'blue', 0, w, y0, y1, 0.002, tint);
    if (stage >= 2 && w > 1.2) {
      face(out, F, 'concrete', 0.035, Math.min(0.22, w - 0.08), y0, y1, 0.028, C.concrete);
      face(out, F, 'concrete', Math.max(w - 0.23, 0.08), w - 0.036, y0, y1, 0.028, C.concrete);
    }
    return;
  }
  if (stage === 0) {
    face(out, F, 'blue', 0, w, y0, y1, 0, tint);
    if (!subterranean(0.68, w - 0.68))
      windows(out, F, 0.68, w - 0.68, y0 + 0.22, y1 - 0.32, stage, i + level * 23, false);
    return;
  }
  const bay = w / Math.max(2, p);
  const margin = stage === 1 ? 0.49 : 0.41;
  for (let j = 0; j < Math.max(2, p); j++) {
    const a = j * bay,
      b = (j + 1) * bay,
      m = (a + b) * 0.5;
    const entry = isMainEntry && (j === 1 || j === 2);
    const wid = entry
      ? bay - margin * 2
      : Math.min(bay - 1.17, 2.03 + ((j + i + level) % 3) * 0.19);
    const low = y0 + 0.098,
      high = y1 - 0.221;
    const panel = tintedBlue(tint, i, j, level);
    if (subterranean(m - wid * 0.5, m + wid * 0.5)) {
      face(out, F, 'blue', a, b, y0, y1, 0, panel);
      continue;
    }
    if (stage === 1) face(out, F, 'blue', a, b, y0, y1, 0, panel);
    else {
      face(out, F, 'blue', a, m - wid / 2, y0, y1, 0, panel);
      face(out, F, 'blue', m + wid / 2, b, y0, y1, 0, panel);
      face(out, F, 'blue', m - wid / 2, m + wid / 2, y0, low, 0, panel);
      face(out, F, 'blue', m - wid / 2, m + wid / 2, high, y1, 0, panel);
      if (stage >= 3)
        for (let k = 0; k < 5; k++) {
          const length = Math.max(0.15, (bay - wid) / 2 - margin);
          const x =
            a +
            0.302 +
            (length * ((Math.imul(731 + j * 43 + i * 11 + k * 13, 0x33f851) >>> 16) % 1023)) / 1023;
          const y = y0 + 0.28 + (((k + j * 17 + level * 61) % 8) * (y1 - y0 - 0.53)) / 8;
          face(
            out,
            F,
            'blue',
            x,
            Math.min(x + 0.193, m - wid / 2 - 0.026),
            y,
            y + 0.063,
            0.014,
            k === 1 ? C.grayTile : shade(C.paleTile, j * 69 + k * 89),
          );
        }
    }
    const verticalTint = shade(C.concrete, i * 537 + j * 711 + level * 23, 0.065);
    if (stage === 1)
      face(out, F, 'concrete', a + 0.025, a + margin * 0.53, y0, y1, 0.042, verticalTint);
    else
      fbox(out, 'concrete', F, a + 0.031, a + margin * 0.63, y0, y1, -0.138, 0.095, verticalTint);
    windows(
      out,
      F,
      m - wid / 2,
      m + wid / 2,
      low,
      high,
      stage,
      i * 137 + j * 211 + level * 71,
      entry,
    );
  }
}
function tintedBlue(base, f, j, k) {
  if ((f * 3 + j * 73 + k * 11) % 23 === 0) return shade(C.soft, f * 379 + j * 19, 0.065);
  return shade(base, f * 137 + j * 73 + k * 31, 0.083);
}
function eaveBand(out, F, y, stage, i, upperBand) {
  const depth = upperBand ? 0.418 : 0.112;
  if (stage <= 1) {
    face(out, F, 'concrete', 0, F.length, y - 0.23, y + 0.066, depth, shade(C.wash, i * 53));
    return;
  }
  fbox(
    out,
    'concrete',
    F,
    0,
    F.length,
    y - 0.27,
    y + 0.071,
    -0.03,
    depth,
    shade(C.wash, i * 53, 0.062),
    { bottom: true },
  );
}
function sideSet(out, ring, y0, y1, stage, level) {
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    const grade =
      level === 0
        ? [a, ring[(i + 1) % ring.length]].map((p) => site.cornerElevations[plan.indexOf(p)])
        : [];
    primary(out, F, i, stage, y0, y1, level, grade);
    eaveBand(out, F, y1, stage, i, level >= 2);
  }
}
function roofCourse(out, p, y0, y1, stage) {
  const ring = outwardRing(p),
    offsets = ring.map((a, i) => {
      const b = ring[(i + 1) % ring.length],
        c = ring[(i + ring.length - 1) % ring.length];
      const n1 = wallFace(c, a).normal,
        n2 = wallFace(a, b).normal,
        den = 1 + n1[0] * n2[0] + n1[1] * n2[1];
      return a.map((v, j) => v + (0.54 * (n1[j] + n2[j])) / Math.max(0.3, den));
    });
  ledge(out, offsets, y0, y1, stage);
}
function parapet(out, ring, stage) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    if (stage === 0) face(out, F, 'blue', 0, F.length, lowerRoof, lowerRoof + 0.52, 0.012, C.main);
    else
      fbox(
        out,
        'blue',
        F,
        0,
        F.length,
        lowerRoof - 0.061,
        lowerRoof + 0.691,
        -0.19,
        0.026,
        shade(C.main, i * 81, 0.055),
      );
    if (stage >= 2)
      face(
        out,
        F,
        'concrete',
        0.016,
        F.length - 0.022,
        lowerRoof + 0.642,
        lowerRoof + 0.692,
        0.041,
        shade(C.sill, i * 211, 0.076),
      );
  }
}
function steps(out, stage) {
  if (stage < 1) return;
  const F = wallFace([8.9, 7.034], [18.7, 7.034]);
  for (let i = 0; i < 4; i++) {
    const y = 2.226 - i * 0.156,
      d = i * 0.349;
    fbox(out, 'foundation', F, 0.15, F.length - 0.16, y - 0.22, y, d - 0.14, d + 0.41, C.concrete);
  }
  if (stage >= 2)
    for (const x of [0.22, F.length - 0.23]) {
      beam(out, 'metal', F.P(x, 2.49, 1.3), F.P(x, 3.21, 0), 0.054, 0.051, C.redShade);
      for (let i = 0; i < 3; i++) {
        const p = i * 0.604,
          y = 2.91 - i * 0.176;
        beam(out, 'metal', F.P(x, y - 0.71, p), F.P(x, y + 0.014, p), 0.043, 0.042, C.redShade);
      }
    }
}
function build(out, stage) {
  const target = Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((fn) => [
      fn,
      (s, r, p, n, uv, c) => out[fn](s, r, p.map(rotate), rotate(n), uv, c),
    ]),
  );
  for (const [i, a] of core.entries()) {
    const F = wallFace(a, core[(i + 1) % core.length]),
      w = F.length;
    face(target, F, 'foundation', 0, w, podium, plinth, 0, shade(C.plinth, i * 311, 0.07));
    if (stage >= 1 && w > 6.8)
      for (let k = 1; k <= Math.floor(w / 5.14); k++) {
        const x = (w * k) / (Math.floor(w / 5.14) + 1);
        face(
          target,
          F,
          'glass',
          x - 0.79,
          x + 0.79,
          -2.17,
          -1.22,
          0.036,
          shade(C.dim, 31 * i + k * 71, 0.15),
        );
        if (stage >= 2)
          face(target, F, 'metal', x - 0.027, x + 0.027, -2.17, -1.22, 0.052, C.redShade);
      }
  }
  sideSet(target, core, plinth, first, stage, 0);
  sideSet(target, core, first, mid, stage, 1);
  sideSet(target, core, mid, lowerRoof, stage, 2);
  ledge(target, core, lowerRoof - 0.242, lowerRoof, stage);
  parapet(target, core, stage);
  sideSet(target, setback, lowerRoof, top, stage, 3);
  roofCourse(target, setback, top - 0.132, top + 0.315, stage);
  if (stage >= 2)
    for (const [i, a] of capRing.entries()) {
      const F = wallFace(a, capRing[(i + 1) % capRing.length]);
      face(target, F, 'blue', 0, F.length, top + 0.305, upper, 0, C.deep);
      windows(target, F, 0.39, F.length - 0.39, top + 0.31, upper - 0.09, stage, i * 74, true);
    }
  ledge(target, capRing, upper - 0.072, upper + 0.211, stage);
  steps(target, stage);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
