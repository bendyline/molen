import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  log: { slot: 'wall', graph: 'wood_log', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  boards: { slot: 'wall', graph: 'wood_vertical', roughness: 0.95 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
};
const {
  axis,
  front,
  shape: { minU, maxU, minV, maxV, belfry, porchEnd, apseStart, crossTop },
} = site;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = (a, b) => wallFace(X(a), X(b));
const W = ([u, v], y) => P(u, y, v);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((c, i) => lerp(c, b[i], t));
const oak = rgb('806653'),
  darkOak = rgb('5a4639'),
  weathered = rgb('917969'),
  cedar = rgb('6d6255'),
  warmGrey = rgb('726b5b'),
  fascia = rgb('493a31'),
  glazed = rgb('34332f'),
  plank = rgb('7a6554'),
  stone = rgb('9c927f'),
  olive = rgb('7e7963'),
  lead = rgb('515450'),
  iron = rgb('4a4c45');
const foundation = -0.4,
  floor = 0.43,
  lowerEave = 3.08,
  galleryFloor = 4.058,
  upperEave = 5.55;
const half = Math.min(-minV, maxV) - 0.1;

function face(out, f, slot, a, b, y0, y1, d, tone) {
  if (b - a < 0.005 || y1 - y0 < 0.005) return;
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), tone);
}
function box(out, slot, u0, u1, v0, v1, y0, y1, tone, bottom = false) {
  fbox(out, slot, { P }, u0, u1, y0, y1, v0, v1, tone, { bottom });
}
function band(out, slot, low, high, y0, y1, tone) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const a = W(low[i], y0),
      b = W(low[j], y0),
      c = W(high[j], y1),
      d = W(high[i], y1);
    if (Math.hypot(c[0] - d[0], c[2] - d[2]) < 1e-7) tri(out, slot, b, a, d, tone);
    else {
      const c0 = mix(tone, olive, 0.07 + (i % 5) * 0.035);
      tri(out, slot, b, a, d, c0);
      tri(out, slot, b, d, c, c0);
    }
  }
}
function rectangular(u, v, w, z = w) {
  return [
    [u - w, v - z],
    [u + w, v - z],
    [u + w, v + z],
    [u - w, v + z],
  ];
}
function basicPlan(w, e, r, shoulder, tip, join) {
  return [
    [w, -r],
    [join, -r],
    [join, -shoulder],
    [e - 0.64, -shoulder],
    [e, -tip],
    [e, tip],
    [e - 0.64, shoulder],
    [join, shoulder],
    [join, r],
    [w, r],
  ];
}

function timberWall(out, f, y0, y1, level, n, kind) {
  if (n === 0) {
    face(out, f, 'log', 0, f.length, y0, y1, 0, oak);
    return;
  }
  const first = f.length * 0.13,
    last = f.length * 0.87;
  const low = y0 + (y1 - y0) * 0.36,
    high = Math.min(y1 - 0.06, low + (kind === 'upper' ? 0.52 : 0.79));
  const w = kind === 'upper' ? 0.245 : 0.338;
  face(out, f, 'log', 0, f.length, y0, low, 0, oak);
  face(out, f, 'log', 0, f.length, high, y1, 0, oak);
  let cursor = 0;
  for (let i = 0; i < n; i++) {
    const c = n === 1 ? f.length * 0.5 : lerp(first, last, (i + 0.5) / n),
      a = c - w,
      b = c + w;
    face(out, f, 'log', cursor, a, low, high, 0, oak);
    face(out, f, 'boards', a, b, low, high, level === 0 ? 0.006 : -0.17, glazed);
    if (level === 0) {
      cursor = b;
      continue;
    }
    fbox(out, 'wood', f, a - 0.07, a, low - 0.049, high + 0.05, -0.159, 0.046, weathered);
    fbox(out, 'wood', f, b, b + 0.07, low - 0.049, high + 0.05, -0.159, 0.046, weathered);
    fbox(out, 'wood', f, a - 0.068, b + 0.068, low - 0.065, low, -0.159, 0.049, weathered);
    fbox(out, 'wood', f, a - 0.041, b + 0.041, high, high + 0.061, -0.13, 0.043, weathered);
    if (level > 1) {
      face(out, f, 'wood', c - 0.02, c + 0.022, low, high, -0.136, plank);
      face(
        out,
        f,
        'wood',
        a,
        b,
        (low + high) * 0.5 - 0.019,
        (low + high) * 0.5 + 0.019,
        -0.135,
        plank,
      );
    }
    cursor = b;
  }
  face(out, f, 'log', cursor, f.length, low, high, 0, oak);
}
function walls(out, level) {
  const lo = basicPlan(porchEnd, maxU - 0.047, half, 2.38, 1.23, apseStart);
  const hi = basicPlan(porchEnd, maxU - 0.16, half - 0.3, 2.17, 1.15, apseStart);
  for (let i = 0; i < lo.length; i++) {
    const j = (i + 1) % lo.length,
      f = F(lo[j], lo[i]),
      g = F(hi[j], hi[i]);
    if (i === lo.length - 1) {
      const center = f.length * 0.5,
        h = 0.7,
        top = 2.41;
      face(out, f, 'log', 0, center - h, floor, 5.8, 0, oak);
      face(out, f, 'log', center + h, f.length, floor, 5.8, 0, oak);
      face(out, f, 'log', center - h, center + h, top, 5.8, 0, darkOak);
      face(out, f, 'boards', center - h, center + h, floor, top, -0.13, glazed);
      fbox(
        out,
        'wood',
        f,
        center - h - 0.13,
        center - h,
        floor,
        top + 0.08,
        -0.12,
        0.08,
        weathered,
      );
      fbox(
        out,
        'wood',
        f,
        center + h,
        center + h + 0.13,
        floor,
        top + 0.08,
        -0.12,
        0.08,
        weathered,
      );
      fbox(
        out,
        'wood',
        f,
        center - h - 0.12,
        center + h + 0.12,
        top,
        top + 0.14,
        -0.12,
        0.082,
        weathered,
      );
      continue;
    }
    face(out, f, 'stone', 0, f.length, foundation, floor, 0, stone);
    const n = i === 0 || i === 8 ? 2 : i === 4 || i === 3 || i === 5 ? 1 : 0;
    timberWall(out, f, floor, 3.52, level, n, 'lower');
    timberWall(out, g, 3.45, upperEave + 0.14, level, n, 'upper');
    if (level >= 2 && n > 0)
      for (const p of [0.017, f.length - 0.14])
        fbox(out, 'wood', f, p, p + 0.12, floor + 0.08, 3.39, -0.085, 0.071, darkOak);
  }
}
function archFrieze(out, f, a, b, y0, y1, level, scallop = false) {
  const c = (a + b) / 2,
    h = (b - a) * 0.403;
  const spring = y0 + (y1 - y0) * 0.44,
    rise = (y1 - y0) * 0.392;
  const pp = (
    scallop ? roundArch(h, [2, 3, 6, 8][level]) : pointedArch(h, 1.14 * h, [1, 2, 4, 6][level])
  ).map(([x, y]) => [x + c, spring + (y * rise) / (scallop ? h : 1.14 * h)]);
  const l = c - h,
    r = c + h,
    n = 0.163;
  if (level === 0) {
    face(out, f, 'wood', a, l, y0, y1, 0, oak);
    face(out, f, 'wood', r, b, y0, y1, 0, oak);
  } else {
    fbox(out, 'wood', f, a, l, y0, y1, -n, 0, mix(oak, weathered, 0.17));
    fbox(out, 'wood', f, r, b, y0, y1, -n, 0, mix(oak, weathered, 0.17));
  }
  for (let i = 1; i < pp.length; i++) {
    const [x, s] = pp[i - 1],
      [z, t] = pp[i];
    quad4(out, 'wood', f.P(x, s, 0), f.P(z, t, 0), f.P(z, y1, 0), f.P(x, y1, 0), darkOak);
    if (level === 0) continue;
    quad4(out, 'wood', f.P(z, t, -n), f.P(x, s, -n), f.P(x, y1, -n), f.P(z, y1, -n), darkOak);
    quad4(out, 'wood', f.P(z, t, 0), f.P(x, s, 0), f.P(x, s, -n), f.P(z, t, -n), weathered);
    if (level >= 2) {
      const m = (x + z) / 2,
        y = (s + t) / 2 + 0.025,
        w = (z - x) * 0.47;
      tri(
        out,
        'wood',
        f.P(m - w, y + 0.052, 0.011),
        f.P(m, y, 0.016),
        f.P(m + w, y + 0.055, 0.012),
        weathered,
      );
    }
  }
}
function rail(out, f, start, end, b, t, level) {
  if (end <= start + 0.02) return;
  if (level === 0) {
    face(out, f, 'boards', start, end, b, t, 0, plank);
    return;
  }
  const lip = t - 0.25;
  fbox(out, 'boards', f, start, end, b, lip, -0.13, 0, plank);
  if (level < 2) fbox(out, 'boards', f, start, end, lip, t, -0.14, 0, plank);
  else {
    const count = Math.max(1, Math.floor((end - start) / 0.29)),
      w = (end - start) / count;
    for (let i = 0; i < count; i++) {
      const a = start + i * w,
        b = a + w,
        m = (a + b) * 0.5,
        h = 0.047,
        l = lip + 0.056,
        y = t - 0.061;
      fbox(out, 'boards', f, a, b, lip, l, -0.127, 0, plank);
      fbox(out, 'boards', f, a, b, y, t, -0.127, 0, plank);
      fbox(out, 'boards', f, a, m - h, l, y, -0.127, 0, plank);
      fbox(out, 'boards', f, m + h, b, l, y, -0.127, 0, plank);
    }
  }
  fbox(out, 'wood', f, start, end, t - 0.013, t + 0.051, -0.165, 0.061, weathered);
}
function porch(out, level) {
  const w = minU + 0.035,
    e = porchEnd,
    r = half;
  box(out, 'stone', w, e, -r, r, foundation, floor, stone);
  box(out, 'boards', w, e, -r, r, floor - 0.069, floor + 0.044, plank);
  box(out, 'wood', w, e, -r, r, galleryFloor - 0.133, galleryFloor, weathered);
  const west = F([w, -r], [w, r]);
  const south = F([w, r], [e, r]);
  const north = F([e, -r], [w, -r]);
  for (const [f, entry] of [
    [west, true],
    [south, false],
    [north, false],
  ]) {
    const l = f.length,
      lower = level === 0 ? (entry ? 3 : 1) : entry ? 7 : 3,
      upper = level === 0 ? (entry ? 3 : 1) : entry ? 9 : 3;
    const wl = l / lower;
    for (let i = 0; i < lower; i++) {
      const a = i * wl,
        b = a + wl,
        c = (a + b) * 0.5;
      const opens = entry && i === (lower - 1) / 2;
      const y0 = opens ? floor + 0.043 : 1.21;
      archFrieze(out, f, a, b, opens ? 1.7 : y0, lowerEave - 0.047, level, false);
      if (opens) {
        if (level === 0) {
          face(out, f, 'wood', a, a + 0.115, floor + 0.045, 1.7, 0.002, weathered);
          face(out, f, 'wood', b - 0.115, b, floor + 0.045, 1.7, 0.002, weathered);
        } else {
          fbox(out, 'wood', f, a, a + 0.115, floor + 0.045, 1.7, -0.164, 0.002, weathered);
          fbox(out, 'wood', f, b - 0.115, b, floor + 0.045, 1.7, -0.164, 0.002, weathered);
        }
      } else {
        rail(out, f, a, b, floor + 0.04, y0, level);
      }
    }
    const up = l / upper;
    for (let i = 0; i < upper; i++) {
      const a = i * up,
        b = a + up;
      archFrieze(out, f, a, b, galleryFloor + 0.28, upperEave + 0.06, level, true);
    }
    rail(out, f, 0, l, galleryFloor, galleryFloor + 0.285, 0);
  }
  box(out, 'stone', w - 0.63, w + 0.025, -0.77, 0.77, -0.3, 0.185, stone);
  box(out, 'stone', w - 0.32, w + 0.029, -0.74, 0.74, 0.16, floor, stone);
}
function soffit(out, outline, y) {
  const c = withFootprintCaps(out);
  if (
    !c.addCap(
      'wood',
      'palette:#ffffff',
      outline.map(X),
      [],
      () => y,
      [0, -1, 0],
      (p) => p,
      darkOak,
    )
  )
    throw new Error('Cannot close the timber roof soffit.');
}
function roofing(out, level) {
  const loose = basicPlan(minU - 0.65, maxU + 0.53, half + 0.71, 2.83, 1.42, apseStart - 0.07);
  const close = basicPlan(minU + 0.01, maxU - 0.067, half - 0.025, 2.45, 1.23, apseStart);
  const eave = basicPlan(minU - 0.72, maxU + 0.58, half + 0.56, 2.88, 1.43, apseStart - 0.13);
  const flare = basicPlan(minU - 0.31, maxU + 0.33, half + 0.17, 2.55, 1.35, apseStart);
  const ridge = flare.map(([x], i) => [
    i === 0 || i === 9
      ? minU + 1.25
      : i === 1 || i === 8
        ? Math.min(x, apseStart - 0.14)
        : apseStart + 0.58,
    0,
  ]);
  soffit(out, loose, lowerEave - 0.115);
  band(out, 'wood', loose, loose, lowerEave - 0.12, lowerEave, fascia);
  band(out, 'shingle', loose, close, lowerEave, galleryFloor - 0.035, cedar);
  soffit(out, eave, upperEave - 0.13);
  band(out, 'wood', eave, eave, upperEave - 0.135, upperEave, fascia);
  band(out, 'shingle', eave, flare, upperEave, upperEave + 0.83, cedar);
  band(out, 'shingle', flare, ridge, upperEave + 0.83, 12.21, warmGrey);
  if (level >= 1) {
    band(out, 'wood', eave, eave, upperEave - 0.053, upperEave + 0.04, weathered);
    const w = minU + 1.3,
      e = apseStart + 0.55;
    box(out, 'shingle', w, e, -0.081, 0.081, 12.177, 12.304, cedar);
  }
}
function crosses(out, u, v, y, height, width, level) {
  const m = y + height * 0.65,
    w = level === 0 ? 0.052 : 0.032;
  box(out, 'metal', u - w, u + w, v - w, v + w, y, y + height, iron, true);
  box(out, 'metal', u - width, u + width, v - w, v + w, m - w, m + w, lead, true);
  if (level >= 2)
    box(
      out,
      'metal',
      u - width * 0.58,
      u + width * 0.58,
      v - w,
      v + w,
      m - height * 0.19 - w,
      m - height * 0.19 + w,
      iron,
      true,
    );
}
function spire(out, level) {
  const [u, v] = belfry;
  const shaft = [
    [8.82, 1.51],
    [14.23, 1.57],
    [19.34, 1.52],
    [24.79, 1.49],
  ];
  for (let j = 1; j < shaft.length; j++) {
    const [a, x] = shaft[j - 1],
      [b, z] = shaft[j];
    band(out, 'shingle', rectangular(u, v, x), rectangular(u, v, z), a, b, weathered);
  }
  for (const [h, r] of [
    [18.91, 1.65],
    [24.58, 1.61],
  ]) {
    const lower = rectangular(u, v, r),
      upper = rectangular(u, v, r - 0.11);
    band(out, 'shingle', lower, upper, h, h + 0.4, cedar);
    if (level > 0) band(out, 'wood', lower, lower, h - 0.085, h + 0.015, fascia);
  }
  // Flared west cap integrated into the tall tower above the hall roof.
  const cheek = rectangular(u - 0.32, v, 1.83, 1.73),
    ledge = rectangular(u - 0.21, v, 1.52, 1.51);
  band(out, 'shingle', cheek, ledge, 12.4, 13.25, cedar);
  const base = rectangular(u, v, 1.61),
    wide = rectangular(u, v, 2.1);
  band(out, 'wood', base, wide, 24.72, 25.25, oak);
  const deck = rectangular(u, v, 1.98),
    roof = rectangular(u, v, 2.22);
  box(out, 'boards', u - 1.99, u + 1.99, v - 1.99, v + 1.99, 25.17, 25.38, darkOak, true);
  for (let i = 0; i < deck.length; i++) {
    const j = (i + 1) % deck.length,
      f = F(deck[j], deck[i]),
      n = 3;
    rail(out, f, 0, f.length, 25.32, 26.19, level);
    for (let bay = 0; bay < n; bay++)
      archFrieze(
        out,
        f,
        (bay * f.length) / n,
        ((bay + 1) * f.length) / n,
        26.17,
        28.8,
        level,
        true,
      );
  }
  band(out, 'wood', roof, roof, 28.65, 29.04, fascia);
  box(out, 'shingle', u - 2.24, u + 2.24, v - 2.24, v + 2.24, 29.01, 29.2, cedar, true);
  const origin = X([u, v]),
    angle = Math.atan2(axis[1], axis[0]) + Math.PI / 8;
  lathe(
    out,
    'shingle',
    origin,
    [
      [29.14, 2.29, 2.29],
      [30.62, 1.68, 1.68],
      [33.05, 1.38, 1.38],
      [43.97, 0.73, 0.73],
      [52.77, 0.091, 0.091],
      [52.94, 0, 0],
    ],
    8,
    cedar,
    { rotation: angle },
  );
  for (const su of [-1, 1])
    for (const sv of [-1, 1]) {
      const a = u + su * 1.74,
        b = v + sv * 1.74,
        c = X([a, b]);
      lathe(
        out,
        'shingle',
        c,
        [
          [29.09, 0.35, 0.35],
          [29.38, 0.381, 0.381],
          [30.04, 0.26, 0.26],
          [33.2, 0, 0],
        ],
        level === 0 ? 4 : 8,
        cedar,
        { rotation: angle },
      );
      if (level >= 1) crosses(out, a, b, 33.1, 0.55, 0.12, level);
    }
  crosses(out, u, v, 52.735, crossTop - 52.735, 0.34, level);
}
function build(out, level) {
  walls(out, level);
  porch(out, level);
  roofing(out, level);
  spire(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
