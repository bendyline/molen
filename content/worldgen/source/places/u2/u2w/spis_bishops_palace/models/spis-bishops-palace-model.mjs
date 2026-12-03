import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  churchFaces,
  churchVolume,
  simplifyChurchRing,
} from '../../../../../structure-catalog/spis-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  shingles: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  wall: rgb('d4c6aa'),
  base: rgb('a79c86'),
  stone: rgb('bdb297'),
  shingles: rgb('676257'),
  glass: rgb('606866'),
  wood: rgb('746049'),
  ochre: rgb('baaa8e'),
  cream: rgb('e0d4ba'),
  shadow: rgb('a89f88'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const box = (out, s, S, a, b, y, k, d, e, t = C[s]) => fbox(out, s, S, a, b, G + y, G + k, d, e, t);
const L = ([x, z]) =>
  [F.along, F.normal].map(([u, d]) => (x - F.origin[0]) * u + (z - F.origin[1]) * d);
const cap = { slot: 'shingles', color: C.shingles };

function pane(out, S, u, y, w, h, level, { round = false, door = false, ornate = false } = {}) {
  const r = w * 0.5,
    P = (x, k, d = 0.052) => S.P(u + x, G + y + k, d),
    s = door ? 'wood' : 'glass';
  if (level >= 2 && (ornate || door)) {
    opening(out, S, u, G + y, w, h, {
      head: round ? 'round' : 'flat',
      frameSlot: 'stone',
      glassSlot: s,
      frame: C.stone,
      glass: C[s],
      frameWidth: 0.095,
      frameDepth: 0.147,
      d: 0.049,
      mullions: door ? 0 : 1,
      transoms: door ? 0 : level === 3 ? 2 : 1,
      sill: !door,
    });
    return;
  }
  if (round) {
    const arc = roundArch(r, level === 0 ? 4 : 7)
      .slice()
      .reverse();
    fan(out, s, [P(-r, 0), P(r, 0), ...arc.map(([x, y]) => P(x, h - r + y))], C[s]);
  } else quad4(out, s, P(-r, 0), P(r, 0), P(r, h), P(-r, h), C[s]);
  if (level >= 1 && !door) {
    box(out, 'stone', S, u - r - 0.093, u + r + 0.093, y - 0.12, y - 0.027, -0.023, 0.17, C.cream);
    quad4(
      out,
      'stone',
      P(-0.022, 0.031, 0.081),
      P(0.022, 0.031, 0.081),
      P(0.022, h - 0.14, 0.081),
      P(-0.022, h - 0.14, 0.081),
      C.cream,
    );
  }
}

function hip(out, a, b, c, d, y, h) {
  const p = (u, v, t = y) => F.P(u, G + t, v);
  const A = p(a, c),
    B = p(b, c),
    C0 = p(b, d),
    D = p(a, d);
  if (b - a >= d - c) {
    const inset = Math.min((d - c) * 0.59, (b - a) * 0.29),
      e = (c + d) * 0.5;
    const U = p(a + inset, e, h),
      V = p(b - inset, e, h);
    quad4(out, 'shingles', B, A, U, V, C.shingles);
    tri(out, 'shingles', C0, B, V, C.shingles);
    quad4(out, 'shingles', D, C0, V, U, C.shingles);
    tri(out, 'shingles', A, D, U, C.shingles);
  } else {
    const inset = Math.min((b - a) * 0.59, (d - c) * 0.29),
      e = (a + b) * 0.5;
    const U = p(e, c + inset, h),
      V = p(e, d - inset, h);
    tri(out, 'shingles', B, A, U, C.shingles);
    quad4(out, 'shingles', C0, B, U, V, C.shingles);
    tri(out, 'shingles', D, C0, V, C.shingles);
    quad4(out, 'shingles', A, D, V, U, C.shingles);
  }
}
function entrance(out, level) {
  const S = wallFace(site.outline[29], site.outline[28]),
    u = S.length * 0.46;
  box(out, 'wall', S, u - 1.31, u + 1.31, 0.08, 3.19, -0.1, 0.144, C.ochre);
  const P = (v, h, d = 0.17) => S.P(u + v, G + h, d);
  const alcove = roundArch(0.645, level === 0 ? 4 : 8).reverse();
  const niche = [
    P(-0.645, 3.91, 0.188),
    P(0.645, 3.91, 0.188),
    ...alcove.map(([x, y]) => P(x, 5.36 + y, 0.188)),
  ];
  fan(out, 'stone', niche, C.shadow);
  const [x, , z] = P(0, 0, 0.235);
  const door = facade([x, z], S.along);
  pane(out, door, 0, 0.16, 1.84, 2.92, level, { door: true, round: true, ornate: true });
  box(out, 'stone', S, u - 1.16, u + 1.16, 3.09, 3.29, 0.017, 0.31, C.cream);
  box(out, 'base', S, u - 1.03, u + 1.03, -0.24, 0.123, -0.06, 0.49, C.base);
  if (level >= 1) {
    box(out, 'stone', S, u - 0.72, u + 0.72, 3.73, 3.91, -0.02, 0.29, C.cream);
    const [a, , b] = P(0, 0, 0.245);
    const rings = [
      [3.912, 0.23],
      [4.16, 0.201],
      [4.91, 0.11],
      [5.01, 0.154],
      [5.24, 0.11],
    ];
    lathe(
      out,
      'stone',
      [a, b],
      rings.map(([h, r]) => [G + h, r, r * 0.69]),
      level === 1 ? 5 : 8,
      C.stone,
    );
    for (const t of [-1, 1])
      box(
        out,
        'stone',
        S,
        u + t * 0.86 - 0.067,
        u + t * 0.86 + 0.067,
        3.76,
        5.31,
        -0.029,
        0.14,
        C.stone,
      );
  }
}
function frontage(out, level) {
  const ring = site.outline;
  for (const S of churchFaces(level === 0 ? simplifyChurchRing(ring, 0.41) : ring)) {
    if (S.length < (level === 0 ? 3.08 : 2.11)) continue;
    const [u, d] = L(S.origin),
      inward = S.normal[0] * F.normal[0] + S.normal[1] * F.normal[1];
    const street = inward > 0.7 && d > -4 && u >= -1.1 && u < 69.4,
      west = u < 20.4 && d < -18.7;
    if (u < -6.5 && d > 2.2) continue;
    const roofY = west ? 9.05 : 9.43;
    if (level >= 1) {
      box(
        out,
        'stone',
        S,
        0.015,
        S.length - 0.015,
        roofY - 0.23,
        roofY + 0.01,
        -0.068,
        0.172,
        C.cream,
      );
      if (street) box(out, 'base', S, 0, S.length, 0.11, 0.33, -0.054, 0.106, C.base);
    }
    if (!street && level === 0 && S.length < 5.3) continue;
    const count = Math.max(1, Math.round(S.length / (level === 0 ? 5.28 : 4.1)));
    for (let i = 0; i < count; i++) {
      const center = (S.length * (i + 0.5)) / count;
      const front = street && Math.abs(u - 26.16) < 0.12 && S.length > 4.55 && S.length < 5.42;
      pane(out, S, center, 6.23, 1.32, 1.85, Math.min(level, street ? 3 : 2), {
        ornate: street && i % 2 === 0,
      });
      if (!front) {
        pane(out, S, center, 3.56, 1.01, 1.4, Math.min(level, 2), {
          round: level >= 1 && !street && u > 12,
        });
        if (street && level >= 1) pane(out, S, center + 0.12, 1.11, 0.84, 0.92, Math.min(level, 1));
      }
    }
  }
  for (const i of [14, 17, 21, 25, 30, 34]) {
    const p = ring[i],
      next = ring[(i + ring.length - 1) % ring.length];
    const S = wallFace(p, next);
    if (S.length < 0.8) continue;
    const u = S.length * 0.5;
    if (level >= 1) {
      box(out, 'wall', S, u - 0.211, u + 0.211, 0.36, 9.12, -0.05, 0.29, C.ochre);
      for (const y of [5.31, 7.76, 9.03])
        box(out, 'stone', S, u - 0.236, u + 0.236, y, y + 0.13, 0.05, 0.34, C.cream);
    }
  }
  entrance(out, level);
}
function build(sink, level) {
  const out = withFootprintCaps(sink),
    r = level === 0 ? simplifyChurchRing(site.outline, 0.54) : site.outline;
  extrude(out, 'base', r, site.foundation, G + 0.52, C.base, { top: false });
  extrude(out, 'wall', r, G + 0.51, G + 6.25, C.wall, {
    topSlot: 'shingles',
    topColor: C.shingles,
  });
  for (const wing of site.wings)
    churchVolume(out, wing.polygons, G + 6.24, G + wing.eave, 'wall', C.wall, cap, level);
  hip(out, -0.83, 20.89, -9.04, 0.12, 9.43, 12.41);
  hip(out, 19.99, 65.51, -14.83, -1.69, 9.43, 13.92);
  hip(out, 63.51, 69.47, -8.42, -0.14, 9.48, 12.47);
  hip(out, -0.91, 18.11, -44.61, -21.27, 9.05, 13.41);
  hip(out, 2.12, 19.95, -26.23, -12.41, 9.05, 12.43);
  frontage(out, level);
  if (level >= 1) {
    for (const [u, d, h] of [
      [7.13, -4.61, 12.4],
      [24.92, -8.51, 13.92],
      [47.73, -8.36, 13.92],
      [12.83, -35.24, 13.4],
    ]) {
      box(out, 'wall', F, u - 0.261, u + 0.261, h - 0.9, h + 0.48, d - 0.316, d + 0.316, C.ochre);
      box(out, 'stone', F, u - 0.321, u + 0.321, h + 0.42, h + 0.57, d - 0.373, d + 0.373, C.stone);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
