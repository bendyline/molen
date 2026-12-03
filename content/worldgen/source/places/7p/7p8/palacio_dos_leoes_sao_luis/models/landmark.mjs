import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  pale: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.88 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
};
const { axis, front, dim, forecourt } = site;
const [w, e, s] = dim.facade;
const c = forecourt.porticoCenter,
  floor = forecourt.floor;
const plaster = rgb('dfddcf'),
  white = rgb('ebe5d5'),
  shade = rgb('c5c2b6');
const gray = rgb('91918c'),
  pale = rgb('d9cfb6'),
  glass = rgb('61716f');
const bronze = rgb('a2673f'),
  bronzeDark = rgb('76533d'),
  timber = rgb('5d5548');
const clay = rgb('ac624a'),
  eave = 11.65;
const W = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const XZ = ([u, v]) => {
  const [x, , z] = W(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(XZ(a), XZ(b));
const tint = (c, s) => c.map((x) => s * x);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const rect = (u0, u1, v0, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];
const prism = (out, slot, p, y0, y1, color, holes = []) =>
  extrude(out, slot, p.map(XZ), y0, y1, color, { holes: holes.map((r) => r.map(XZ)) });
const box = (out, slot, u0, u1, v0, v1, y0, y1, color) =>
  prism(out, slot, rect(u0, u1, v0, v1), y0, y1, color);
const relief = (out, slot, f, m, y, w, h, d, c, d0 = 0.008) =>
  fbox(out, slot, f, m - w * 0.5, m + w * 0.5, y, y + h, d0, d, c);
const up = (out, slot, poly, color) => {
  const [a, b, c] = poly;
  const vertical = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  fan(out, slot, vertical > 0 ? poly : poly.toReversed(), color);
};
const frontWall = F([w, s], [e, s]);
const courtVoid = dim.westCourt.void;

function rails(out, f, a, b, y, level) {
  fbox(out, 'pale', f, a, b, y, y + 0.12, 0.102, 0.34, white);
  fbox(out, 'pale', f, a, b, y + 0.66, y + 0.77, 0.103, 0.34, white);
  const n = Math.max(3, Math.round((b - a) / (level === 1 ? 0.49 : 0.29)));
  for (let i = 0; i <= n; i++) {
    const m = a + ((b - a) * i) / n;
    if (level < 2) {
      quad4(
        out,
        'pale',
        f.P(m - 0.049, y + 0.12, 0.286),
        f.P(m + 0.049, y + 0.12, 0.286),
        f.P(m + 0.049, y + 0.66, 0.286),
        f.P(m - 0.049, y + 0.66, 0.286),
        shade,
      );
    } else {
      fbox(out, 'pale', f, m - 0.039, m + 0.039, y + 0.11, y + 0.67, 0.131, 0.291, pale);
      if (level > 2)
        fbox(out, 'pale', f, m - 0.061, m + 0.061, y + 0.32, y + 0.5, 0.166, 0.315, white);
    }
  }
}

function hood(out, f, m, y, level) {
  const half = 1.41;
  const a = f.P(m - half, y, 0.24),
    b = f.P(m + half, y, 0.24),
    c = f.P(m, y + 0.74, 0.24);
  fbox(out, 'lime', f, m - half - 0.06, m + half + 0.06, y - 0.057, y + 0.087, 0.04, 0.28, white);
  if (level < 2) return;
  tri(out, 'lime', a, b, c, white);
  quad4(out, 'pale', a, c, f.P(m, y + 0.744, 0.032), f.P(m - half, y, 0.032), shade);
  quad4(out, 'pale', c, b, f.P(m + half, y, 0.032), f.P(m, y + 0.744, 0.032), white);
}

function portal(out, level) {
  const y = floor,
    p = frontWall,
    m = c - w,
    v = s + 2.13;
  const WDoor = forecourt.doorWidth;
  opening(out, p, m, y + 0.022, WDoor, 4.6, {
    head: 'round',
    glassSlot: 'wood',
    glass: timber,
    frameSlot: 'pale',
    frame: shade,
    frameWidth: level === 0 ? 0 : 0.193,
    frameDepth: 0.273,
    d: 0.053,
    sill: false,
  });
  box(out, 'base', c - 4.4, c + 4.4, s - 0.04, v + 0.22, -0.41, y, gray);
  box(out, 'pale', c - 4.64, c + 4.64, s - 0.06, v + 0.14, 4.85, 5.12, white);
  const cap = outwardRing(rect(c - 4.64, c + 4.64, s - 0.06, v + 0.14).map(XZ)).toReversed();
  fan(
    out,
    'lime',
    cap.map(([x, z]) => [x, 4.84, z]),
    shade,
  );
  box(out, 'lime', c - 4.68, c + 4.68, s - 0.05, v + 0.18, 5.11, 5.35, white);
  for (const shift of [-3.83, -1.75, 1.75, 3.83]) {
    const u = c + shift;
    box(out, 'pale', u - 0.275, u + 0.275, v - 0.69, v - 0.16, y, 4.85, plaster);
    if (level > 0) {
      box(out, 'pale', u - 0.37, u + 0.37, v - 0.75, v - 0.12, y, y + 0.19, shade);
      box(out, 'lime', u - 0.359, u + 0.359, v - 0.78, v - 0.101, 4.65, 4.87, white);
    }
  }
  const f = F([c - 4.43, v + 0.12], [c + 4.43, v + 0.12]);
  if (level > 0) {
    rails(out, f, 0.1, f.length - 0.1, 5.33, level);
    for (const d of [-1, 1]) {
      const u = c + d * 4.48;
      box(out, 'lime', u - 0.19, u + 0.19, v - 0.03, v + 0.33, 5.26, 6.31, white);
    }
  }
}

function frontWindows(out, level) {
  const f = frontWall,
    n = 17;
  for (let i = 0; i < n; i++) {
    const step = f.length / n,
      m = (i + 0.5) * step;
    const x = w + m;
    const closeToPorch = Math.abs(x - c) < 5.21;
    if (level > 0) {
      const pillar = (i + 0.036) * step;
      relief(out, 'lime', f, pillar, 0.17, 0.46, 10.84, 0.115, white);
      relief(out, 'lime', f, pillar, 10.6, 0.65, 0.31, 0.161, plaster);
      relief(out, 'lime', f, pillar, 0.14, 0.68, 0.26, 0.171, plaster);
    }
    if (!closeToPorch) {
      opening(out, f, m, 1.38, 1.4, 2.16, {
        glassSlot: 'glass',
        glass,
        frameSlot: 'lime',
        frame: pale,
        frameWidth: level > 1 ? 0.128 : 0,
        frameDepth: 0.151,
        d: 0.041,
        sill: level > 1,
      });
      if (level > 0) relief(out, 'lime', f, m, 1.43, 0.054, 2.04, 0.065, pale);
    }
    opening(out, f, m, closeToPorch ? 5.43 : 5.78, 1.88, 3.82, {
      head: 'round',
      glassSlot: 'glass',
      glass,
      frameSlot: 'lime',
      frame: pale,
      frameWidth: level > 1 ? 0.17 : 0,
      frameDepth: 0.199,
      d: 0.045,
      sill: false,
    });
    if (level === 0) continue;
    relief(out, 'lime', f, m, 5.82, 0.074, 3.34, 0.073, pale);
    relief(out, 'lime', f, m, 8.79, 1.8, 0.072, 0.091, pale);
    if (!closeToPorch) rails(out, f, m - 1.22, m + 1.22, 5.07, level);
    if (i % 3 !== 1) hood(out, f, m, 9.88, level);
    if (level > 1) {
      const arch = level === 2 ? [-0.39, 0.39] : [-0.558, -0.254, 0.254, 0.558];
      for (const s of arch) relief(out, 'lime', f, m + s, 8.88, 0.043, 0.368, 0.079, pale);
    }
  }
  for (const [y0, y1, d, col] of [
    [0.24, 0.46, 0.17, shade],
    [4.51, 4.68, 0.16, shade],
    [10.76, 11.0, 0.23, white],
    [11.18, 11.56, 0.37, white],
  ]) {
    fbox(out, 'lime', f, -0.05, f.length + 0.05, y0, y1, 0.017, d, col);
  }
  if (level > 0) {
    const n = Math.floor(f.length / 3.89);
    for (let i = 0; i <= n; i++) {
      const x = 0.19 + ((f.length - 0.38) * i) / n;
      relief(out, 'lime', f, x, 11.66, 0.31, 0.36, 0.246, plaster);
      if (level > 1) relief(out, 'lime', f, x, 12.0, 0.37, 0.12, 0.293, white);
    }
  }
}
function mainBody(out, level) {
  const holes = [courtVoid];
  prism(out, 'base', dim.main, -7.1, 0.35, gray, holes);
  prism(out, 'lime', dim.main, 0.33, eave, plaster, holes);
  prism(out, 'lime', dim.main, eave - 0.25, eave + 0.08, white, holes);
  const bw = [w + 0.3, s + 0.24],
    be = [e + 0.24, s + 0.24];
  const bp = [e - 0.93, 2.2],
    bq = [w + 10.18, 6.53];
  const roofY = 14.44,
    ridgeRight = [e - 10.9, 12.97],
    ridgeLeft = [w + 19, 12.97];
  const start = W(...[bw[0], eave, bw[1]]),
    end = W(be[0], eave, be[1]),
    near = W(bp[0], eave, bp[1]),
    far = W(bq[0], eave, bq[1]);
  const r = W(ridgeRight[0], roofY, ridgeRight[1]),
    l = W(ridgeLeft[0], roofY, ridgeLeft[1]);
  up(out, 'tile', [start, end, r, l], clay);
  up(out, 'tile', [end, near, r], tint(clay, 0.94));
  up(out, 'tile', [near, far, l, r], tint(clay, 0.97));
  up(out, 'tile', [far, start, l], tint(clay, 0.91));
  prism(out, 'tile', dim.westCourt.outline, eave - 0.05, eave + 0.12, clay, holes);
  const [a, b, c, d] = courtVoid;
  const outer = [
    [-40.4, -7.33],
    [-17.77, -8.04],
    [-17.98, 7.01],
    [-43.2, 7.34],
  ];
  for (let i = 0; i < outer.length; i++) {
    const [x, z] = outer[i],
      [xx, zz] = outer[(i + 1) % outer.length];
    const [q, r] = [courtVoid[i], courtVoid[(i + 1) % outer.length]];
    up(
      out,
      'tile',
      [W(x, 12.42, z), W(xx, 12.42, zz), W(r[0], eave + 0.12, r[1]), W(q[0], eave + 0.12, q[1])],
      tint(clay, 1.01 + 0.027 * i),
    );
  }
  const p = dim.eastPavilion;
  const endy = eave + 0.03;
  prism(out, 'lime', p.outline, 0.36, endy, plaster);
  const ring = outwardRing(p.outline.map(XZ));
  const peak = W(p.center[0], eave + 3.21, p.center[1]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    up(
      out,
      'tile',
      [[a[0], endy, a[1]], [b[0], endy, b[1]], peak],
      tint(clay, 0.951 + 0.05 * Math.cos(i * 1.46)),
    );
  }
  frontWindows(out, level);
  portal(out, level);
  const shell = outwardRing(dim.main.map(XZ));
  for (let i = 0; i < shell.length; i++) {
    const f = wallFace(shell[i], shell[(i + 1) % shell.length]);
    if (f.normal[0] * front[0] + f.normal[1] * front[1] > 0.97 && f.length > 70) continue;
    const n = Math.max(0, Math.floor(f.length / 4.86));
    if (level === 0) continue;
    for (let k = 0; k < n; k++) {
      const m = ((k + 0.5) * f.length) / n;
      opening(out, f, m, 6.04, 1.73, 3.08, {
        head: 'round',
        glassSlot: 'glass',
        glass,
        frameSlot: 'lime',
        frame: shade,
        frameWidth: level > 1 ? 0.101 : 0,
        frameDepth: 0.125,
        d: 0.031,
        sill: false,
      });
      if (level > 1) relief(out, 'lime', f, m, 6.15, 0.053, 2.52, 0.072, pale);
      if (level > 1)
        opening(out, f, m, 1.05, 1.35, 2.26, {
          glassSlot: 'glass',
          glass,
          frameSlot: 'lime',
          frame: shade,
          frameWidth: 0.085,
          frameDepth: 0.11,
          d: 0.032,
          sill: false,
        });
    }
  }
}

function gallery(out, level) {
  const foot = (v) => -2.78 + Math.min(v, 0) * 0.078;
  const top = (v) => foot(v) + 5.24;
  const ring = outwardRing(dim.gallery.map(XZ));
  const planes = ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
  const V = ([x, z]) => x * front[0] + z * front[1];
  const pos = ([x, z], y) => [x, y, z];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      va = V(a),
      vb = V(b),
      f = planes[i];
    quad4(
      out,
      'lime',
      pos(a, foot(va) - 0.34),
      pos(b, foot(vb) - 0.34),
      pos(b, top(vb)),
      pos(a, top(va)),
      plaster,
    );
    quad4(
      out,
      'base',
      pos(a, foot(va) - 1.54),
      pos(b, foot(vb) - 1.54),
      pos(b, foot(vb) - 0.333),
      pos(a, foot(va) - 0.333),
      shade,
    );
    if (level === 0) continue;
    const windows = Math.floor(f.length / 5.7);
    for (let k = 0; k < windows; k++) {
      const u = ((k + 0.5) * f.length) / windows;
      const [x, , z] = f.P(u, 0);
      const v = V([x, z]),
        y = foot(v) + 0.88;
      opening(out, f, u, y, 1.48, 2.62, {
        head: 'round',
        glassSlot: 'glass',
        glass,
        frameSlot: 'lime',
        frame: pale,
        frameWidth: level < 2 ? 0 : 0.103,
        frameDepth: 0.118,
        d: 0.026,
        sill: level > 1,
      });
    }
  }
  const [p, q, r, s, t] = dim.gallery;
  const far = mix(q, s, 0.51),
    near = mix(p, t, 0.51);
  const rr = W(far[0], top(far[1]) + 1.7, far[1]);
  const nn = W(near[0], top(near[1]) + 1.7, near[1]);
  const E = ([x, z]) => W(x, top(z) + 0.04, z);
  up(out, 'tile', [E(p), E(q), rr, nn], clay);
  up(out, 'tile', [E(q), E(r), E(s), rr], tint(clay, 0.96));
  up(out, 'tile', [E(s), E(t), nn, rr], tint(clay, 0.94));
  up(out, 'tile', [E(t), E(p), nn], clay);
}

function rounded(out, u, y, v, rx, ry, rz, level, col) {
  const n = [6, 7, 10, 14][level],
    m = level > 1 ? 5 : 3;
  const ring = (t) =>
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      const slope = Math.cos(t);
      return W(u + rx * slope * Math.cos(a), y + ry * Math.sin(t), v + rz * slope * Math.sin(a));
    }).reverse();
  const rows = Array.from({ length: m }, (_, j) =>
    ring(((j + 1) * Math.PI) / (m + 1) - Math.PI * 0.5),
  );
  const low = W(u, y - ry, v),
    hi = W(u, y + ry, v);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    tri(out, 'bronze', rows[0][j], rows[0][i], low, col);
    for (let r = 1; r < m; r++)
      quad4(
        out,
        'bronze',
        rows[r - 1][i],
        rows[r - 1][j],
        rows[r][j],
        rows[r][i],
        tint(col, 0.95 + 0.055 * Math.cos(i * 1.7 + r * 0.39)),
      );
    tri(out, 'bronze', rows.at(-1)[i], rows.at(-1)[j], hi, col);
  }
}

function lion(out, u, v, y, level) {
  box(out, 'pale', u - 0.68, u + 0.68, v - 0.68, v + 0.68, y - 0.52, y + 1.74, white);
  box(out, 'pale', u - 0.74, u + 0.74, v - 0.73, v + 0.73, y + 1.61, y + 1.8, plaster);
  const h = y + 1.8;
  rounded(out, u, h + 0.55, v - 0.15, 0.44, 0.57, 0.48, level, bronze);
  rounded(out, u, h + 1.07, v + 0.03, 0.48, 0.61, 0.43, level, bronze);
  rounded(out, u, h + 1.42, v + 0.38, 0.32, 0.3, 0.3, level, bronze);
  const shield = [
    W(u - 0.43, h + 1.01, v + 0.75),
    W(u - 0.37, h + 0.55, v + 0.78),
    W(u, h + 0.12, v + 0.75),
    W(u + 0.37, h + 0.55, v + 0.78),
    W(u + 0.43, h + 1.01, v + 0.75),
  ];
  fan(out, 'bronze', shield, bronzeDark);
  fan(out, 'bronze', shield.toReversed(), bronzeDark);
  if (level < 2) return;
  rounded(out, u, h + 1.27, v + 0.615, 0.224, 0.126, 0.115, level, tint(bronze, 1.13));
  for (const side of [-1, 1]) {
    rounded(out, u + side * 0.265, h + 1.65, v + 0.306, 0.093, 0.102, 0.071, level, bronze);
    rounded(out, u + side * 0.331, h + 0.16, v + 0.23, 0.14, 0.13, 0.405, level, bronze);
    rounded(out, u + side * 0.355, h + 0.61, v + 0.313, 0.121, 0.415, 0.141, level, bronze);
    if (level > 2)
      rounded(out, u + side * 0.108, h + 1.455, v + 0.632, 0.033, 0.032, 0.026, 1, bronzeDark);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  mainBody(out, level);
  gallery(out, level);
  if (level > 0) for (const [u, v] of forecourt.bronzeLionPositions) lion(out, u, v, 0.1, level);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
