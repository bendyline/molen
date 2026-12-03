import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  cap: { slot: 'roof', graph: 'metal_copper', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};
const C = {
  wall: rgb('d6c9ad'),
  stone: rgb('a59982'),
  trim: rgb('c6b79b'),
  roof: rgb('a5664c'),
  cap: rgb('6d776b'),
  glass: rgb('52524a'),
  red: rgb('945d4c'),
  pale: rgb('e0d4bb'),
};
const G = site.grade,
  F = facade(site.frame.origin, site.frame.axis);
const xy = (S, u, d) => {
  const [x, , z] = S.P(u, 0, d);
  return [x, z];
};
const box = (out, s, S, a, b, h, k, d, e, t = C[s]) => fbox(out, s, S, a, b, G + h, G + k, d, e, t);
const faces = (r) => outwardRing(r).map((a, i, b) => wallFace(a, b[(i + 1) % b.length]));
function window(out, S, u, h, w, k, level, arch = false) {
  const r = w * 0.5,
    P = (s, t) => S.P(u + s, G + h + t, 0.052);
  if (level >= 2 && w > 1.1) {
    opening(out, S, u, G + h, w, k, {
      head: arch ? 'round' : 'flat',
      glassSlot: 'glass',
      frameSlot: 'trim',
      glass: C.glass,
      frame: C.trim,
      frameWidth: 0.081,
      d: 0.056,
      frameDepth: 0.127,
      mullions: 1,
      transoms: level === 3 ? 1 : 0,
    });
  } else if (arch) {
    const a = roundArch(r, 5)
      .reverse()
      .map(([x, y]) => P(x, k - r + y));
    fan(out, 'glass', [P(-r, 0), P(r, 0), ...a], C.glass);
  } else quad4(out, 'glass', P(-r, 0), P(r, 0), P(r, k), P(-r, k), C.glass);
}
function gable(out, S, u, w, base, level) {
  const count = level <= 1 ? 4 : 6,
    high = 20.3 - base;
  for (let i = 0; i < count; i++) {
    const f = 1 - i / count,
      a = u - w * f * 0.5,
      b = u + w * f * 0.5,
      y = base + (high * i) / count,
      cap = base + (high * (i + 1)) / count;
    box(out, 'wall', S, a, b, y, cap, -0.49, 0.15, C.pale);
    if (level >= 1)
      box(out, 'trim', S, a - 0.108, b + 0.108, cap - 0.19, cap + 0.03, -0.46, 0.255, C.red);
    if (level >= 2 && i < count - 2)
      box(out, 'trim', S, u - 0.045, u + 0.045, y + 0.086, cap - 0.27, 0.171, 0.235, C.red);
  }
}
function hall(out, level) {
  extrude(out, 'wall', site.outline, site.foundation, G + 11.55, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  gableRoof(
    out,
    'roof',
    xy(F, 9.45, -23.4),
    xy(F, 9.45, -0.05),
    17.8,
    G + 11.4,
    G + 19.17,
    C.roof,
    { endSlot: 'wall', endColor: C.pale, overhang: 0.23 },
  );
  const S = wallFace(site.outline[22], site.outline[19]);
  gable(out, S, S.length * 0.52, 15.9, 11.48, level);
  if (level >= 1) {
    const rear = wallFace(xy(F, 18.64, -21.44), xy(F, 0.4, -21.44));
    gable(out, rear, rear.length * 0.49, 10.93, 11.54, level);
    for (const A of faces(site.outline)) {
      if (A.length < 4.35) continue;
      const n = Math.floor(A.length / 4.32);
      for (let i = 0; i < n; i++) {
        const u = (A.length * (i + 0.5)) / n;
        window(out, A, u, 1.98, 1.18, 2.42, Math.min(level, 2));
        window(out, A, u, 8.28, 1.01, 2.14, level);
      }
    }
  }
  for (const [u, d] of [
    [3.2, -5.21],
    [15.6, -5.21],
    [2.95, -16.96],
    [16.1, -17.4],
  ]) {
    box(out, 'wall', F, u - 0.33, u + 0.33, 13.63, 17.25, d - 0.36, d + 0.36);
    if (level > 0) box(out, 'trim', F, u - 0.41, u + 0.41, 17.16, 17.39, d - 0.43, d + 0.43, C.red);
  }
}
function arcadeElevation(out, S, count, level) {
  const span = S.length / count;
  const depth = 1.0,
    r = Math.min(span * 0.391, 1.55);
  for (const y of [0.2, 4.31]) {
    const spring = y + 1.68,
      top = y + 3.93;
    for (let i = 0; i <= count; i++) {
      const x = i * span,
        half = (span - 2 * r) * 0.5;
      const a = Math.max(0, x - half),
        b = Math.min(S.length, x + half);
      box(out, 'stone', S, a, b, y, top, -depth, 0.03);
      if (level >= 1)
        box(
          out,
          'trim',
          S,
          a - 0.071,
          b + 0.071,
          spring - 0.148,
          spring + 0.038,
          -depth - 0.07,
          0.14,
        );
    }
    const arc = roundArch(r, level === 0 ? 4 : level === 1 ? 6 : level === 2 ? 9 : 12);
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * span,
        P = (u, h, d = 0) => S.P(x + u, G + h, d);
      for (let j = 0; j < arc.length - 1; j++) {
        const [a, y] = arc[j],
          [b, z] = arc[j + 1],
          py = y + spring,
          pz = z + spring;
        quad4(out, 'wall', P(a, py), P(b, pz), P(b, top), P(a, top), C.wall);
        if (level >= 1) {
          quad4(out, 'trim', P(b, pz), P(a, py), P(a, py, -depth), P(b, pz, -depth), C.trim);
          quad4(
            out,
            'wall',
            P(b, pz, -depth),
            P(a, py, -depth),
            P(a, top, -depth),
            P(b, top, -depth),
            C.wall,
          );
        }
        if (level >= 2)
          quad4(
            out,
            'trim',
            P(a, py, 0.061),
            P(b, pz, 0.061),
            P(b + (b * 0.102) / r, pz + 0.17, 0.061),
            P(a + (a * 0.102) / r, py + 0.17, 0.061),
            C.trim,
          );
      }
    }
    if (level >= 1)
      box(out, 'trim', S, 0, S.length, top - 0.119, top + 0.08, -depth - 0.039, 0.168);
  }
}
function arcade(out, level) {
  const [A, B] = [wallFace(...site.northWalk), wallFace(...site.southWalk)];
  extrude(out, 'stone', site.arc, site.foundation, G + 0.205, C.stone);
  extrude(out, 'stone', site.arc, G + 4.08, G + 4.313, C.stone);
  extrude(out, 'roof', site.arc, G + 8.18, G + 8.59, C.roof);
  for (const [S, n] of [
    [A, level === 0 ? 4 : 8],
    [B, level === 0 ? 4 : 7],
  ]) {
    arcadeElevation(out, S, n, level);
    const a = xy(S, 0.04, -0.3),
      b = xy(S, S.length - 0.04, -0.3);
    const c = xy(S, 0.9, -2.47),
      d = xy(S, S.length - 0.56, -2.47);
    quad4(
      out,
      'roof',
      [a[0], G + 8.52, a[1]],
      [b[0], G + 8.52, b[1]],
      [d[0], G + 9.94, d[1]],
      [c[0], G + 9.94, c[1]],
      C.roof,
    );
  }
}
function bellTower(out, level) {
  const p = site.towerCenter,
    T = facade(p, site.towerFrame.axis);
  extrude(out, 'wall', site.tower, site.foundation, G + 23.68, C.wall);
  extrude(out, 'wall', site.link, G + 0.02, G + 8.03, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(out, 'wall', site.stair, G + 0.04, G + 3.52, C.wall, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const S of faces(site.tower)) {
    if (S.length < 2.75) continue;
    const u = S.length * 0.51;
    window(out, S, u, 17.49, 1.59, 4.38, level, true);
    if (level >= 1) box(out, 'trim', S, 0, S.length, 22.62, 22.97, -0.046, 0.19);
    if (level >= 1) {
      window(out, S, u, 12.44, 0.93, 2.51, 1);
      box(out, 'trim', S, 0, S.length, 16.91, 17.05, -0.059, 0.124);
    }
  }
  const sides = [6, 8, 10, 14][level];
  const profile = [
    [23.57, 6.69],
    [24.18, 6.78],
    [25.32, 5.23],
    [27.09, 3.9],
    [27.88, 2.62],
    [29.47, 1.96],
    [32.34, 1.51],
    [35.66, 0.61],
    [36.81, 0.24],
  ];
  const rings = level === 0 ? profile.filter((_, i) => ![1, 4, 6].includes(i)) : profile;
  lathe(
    out,
    'cap',
    p,
    rings.map(([y, r]) => [G + y, r, r]),
    sides,
    C.cap,
    { rotation: Math.PI / 8 },
  );
  box(out, 'trim', T, -0.061, 0.061, 36.68, 38.13, -0.061, 0.061, C.red);
  box(out, 'trim', T, -0.42, 0.42, 37.68, 37.77, -0.056, 0.056, C.red);
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  hall(out, level);
  arcade(out, level);
  bellTower(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
