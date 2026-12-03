import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  churchBand,
  churchFaces,
  churchVolume,
  lancet,
  simplifyChurchRing,
} from '../../../../../structure-catalog/spis-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'metal_painted', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76 },
};
const C = {
  ashlar: rgb('bfb39c'),
  stucco: rgb('d9d1bc'),
  trim: rgb('cebf9f'),
  roof: rgb('8a6451'),
  slate: rgb('807a65'),
  glass: rgb('53564d'),
  warmDark: rgb('726c58'),
  stone: rgb('aca18a'),
  gateRoof: rgb('6c6e65'),
  cream: rgb('d7cdb5'),
  oxide: rgb('9d8970'),
};
const G = site.grade,
  F = facade(site.frame.origin, site.frame.axis);
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const box = (out, s, S, a, b, y, h, d, e, c = C[s]) => fbox(out, s, S, a, b, G + y, G + h, d, e, c);
const trim = { slot: 'trim', color: C.trim };
const glass = { glass: { slot: 'glass', color: C.glass }, trim };
const roof = { slot: 'roof', color: C.roof };
const slate = { slot: 'slate', color: C.slate };
function fanRoof(out, polygons, h, u, d, k, slot, tint, level) {
  const peak = F.P(u, k, d);
  for (const [outline] of polygons) {
    const ring = outwardRing(level === 0 ? simplifyChurchRing(outline, 0.55) : outline);
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i],
        [a, b] = ring[(i + 1) % ring.length];
      tri(out, slot, [x, h, z], [a, h, b], peak, tint);
    }
  }
}
function lancets(out, polygons, level, low, high, width) {
  for (const [outline] of polygons) {
    const parts = level === 0 ? simplifyChurchRing(outline, 0.53) : outline;
    for (const S of churchFaces(parts)) {
      if (S.length < (level === 0 ? 3.97 : 2.68)) continue;
      lancet(
        out,
        S,
        S.length * 0.5,
        G + low,
        Math.min(S.length * 0.47, width),
        high,
        Math.min(level, 2),
        glass,
      );
      if (level >= 2) {
        box(out, 'trim', S, -0.02, S.length + 0.02, low - 0.24, low - 0.073, -0.045, 0.18, C.trim);
      }
    }
  }
}
function cathedral(out, level) {
  churchVolume(out, [[site.outline]], site.foundation, G + 6.21, 'ashlar', C.ashlar, roof, level);
  churchVolume(out, site.nave, G + 6.17, G + 15.84, 'ashlar', C.ashlar, roof, level);
  churchVolume(out, site.choir, G + 6.16, G + 16.24, 'stucco', C.cream, roof, level);
  churchVolume(out, site.chapel, G + 6.16, G + 13.17, 'ashlar', C.ashlar, slate, level);
  gableRoof(out, 'roof', xy(-0.8, 10.36), xy(32.68, 10.36), 20.61, G + 15.83, G + 25.89, C.roof, {
    overhang: 0.27,
    endSlot: 'ashlar',
    endColor: C.ashlar,
    ends: [true, false],
  });
  fanRoof(out, site.choir, G + 16.21, 32.68, 10.36, G + 25.89, 'roof', C.roof, level);
  gableRoof(out, 'slate', xy(5.12, 25.79), xy(26.31, 25.79), 10.17, G + 13.08, G + 22.0, C.slate, {
    overhang: 0.28,
    endSlot: 'ashlar',
    endColor: C.ashlar,
    ends: [true, false],
  });
  const end = site.chapel
    .map(([r]) => [r.filter((p) => p[0] > xy(23.7, 24.85)[0])])
    .filter(([r]) => r.length > 2);
  fanRoof(out, end, G + 13.16, 25.9, 25.79, G + 22.0, 'slate', C.slate, level);
  lancets(out, site.choir, level, 4.58, 10.83, 2.11);
  lancets(out, site.chapel, level, 4.22, 7.88, 1.82);
  if (level >= 1) lancets(out, site.nave, level, 5.63, 8.11, 1.78);

  // The screen between the western towers carries a Gothic window and a low balustrade.
  const front = wallFace(xy(-1.29, 7.22), xy(-1.29, 13.43));
  box(out, 'ashlar', front, -0.22, front.length + 0.19, 2.1, 14.25, -0.94, 0.245, C.ashlar);
  const pane = wallFace(xy(-1.55, 7.22), xy(-1.55, 13.43));
  lancet(out, pane, front.length * 0.5, G + 6.19, 2.04, 4.53, level, glass);
  if (level >= 1) {
    box(out, 'trim', front, -0.33, front.length + 0.33, 14.02, 14.25, -0.074, 0.378);
    box(out, 'trim', front, -0.33, front.length + 0.33, 14.84, 15.03, -0.074, 0.372);
    const count = level === 1 ? 7 : 12;
    for (let i = 0; i < count; i++) {
      const u = (front.length * (i + 0.55)) / count;
      box(out, 'trim', front, u - 0.071, u + 0.071, 14.22, 14.85, 0.091, 0.276);
    }
  }
}
function roundWindow(out, S, u, y, w, h, level) {
  const r = w * 0.5,
    P = (s, t, d = 0.052) => S.P(u + s, G + y + t, d),
    arc = roundArch(r, level === 0 ? 4 : 7)
      .slice()
      .reverse()
      .map(([x, k]) => P(x, h - r + k));
  fan(out, 'glass', [P(-r, 0), P(r, 0), ...arc], C.glass);
  if (level >= 2) {
    box(out, 'trim', S, u - r - 0.099, u + r + 0.099, y - 0.151, y - 0.025, -0.066, 0.113, C.cream);
    for (const side of [-1, 1]) {
      const a = u + side * (r + 0.071);
      box(out, 'trim', S, a - 0.06, a + 0.06, y - 0.056, y + h - r + 0.049, -0.03, 0.109);
    }
  }
}
function tower(out, t, level) {
  const { polygons, center, eave, point } = t;
  churchVolume(out, polygons, site.foundation, G + eave, 'ashlar', C.ashlar, slate, level);
  for (const [p] of polygons) {
    const ring = level === 0 ? simplifyChurchRing(p, 0.42) : p;
    for (const S of churchFaces(ring)) {
      if (S.length < (level === 0 ? 3.65 : 2.62)) continue;
      const w = S.length * 0.5,
        pair = S.length > 3.89;
      for (const u of pair ? [w - 0.625, w + 0.625] : [w]) {
        roundWindow(out, S, u, eave - 5.38, 0.89, 2.51, level);
        if (level >= 1) roundWindow(out, S, u, eave - 10.83, 0.68, 2.05, Math.min(level, 2));
      }
      churchBand(out, S, G + eave - 0.47, G + eave - 0.105, 'trim', C.cream, 0.224);
      if (level >= 1) {
        churchBand(out, S, G + eave - 7.5, G + eave - 7.25, 'trim', C.stone, 0.144);
        churchBand(out, S, G + eave - 11.38, G + eave - 11.22, 'trim', C.stone, 0.121);
      }
      if (level >= 2) {
        for (const p of [0.17, S.length - 0.17]) {
          box(
            out,
            'trim',
            S,
            p - 0.131,
            p + 0.131,
            eave - 12.42,
            eave - 0.51,
            -0.073,
            0.103,
            C.cream,
          );
        }
      }
    }
  }
  const sides = level === 0 ? 6 : level === 1 ? 8 : 12;
  const band = [
    [eave - 0.11, 4.42],
    [eave + 0.34, 4.26],
    [eave + 1.87, 3.18],
    [point - 2.86, 0.81],
    [point - 0.45, 0.31],
  ];
  lathe(
    out,
    'slate',
    center,
    band.map(([h, r]) => [G + h, r, r]),
    sides,
    C.slate,
    { rotation: 0.12 },
  );
  const S = facade(center, site.frame.axis);
  box(out, 'slate', S, -0.058, 0.058, point - 0.51, point + 0.99, -0.058, 0.058, C.warmDark);
  box(out, 'slate', S, -0.39, 0.39, point + 0.43, point + 0.55, -0.046, 0.046, C.warmDark);
}

function upperGate(out, level) {
  const { ring, piers, grade, foundation } = site.gate,
    spring = grade + 1.86,
    top = grade + 3.57,
    roofTop = grade + 10.57;
  const H = grade + 7.54;
  churchVolume(out, piers, foundation, top, 'stucco', C.stucco, slate, level, { top: false });
  churchVolume(out, [[ring]], top, H, 'stucco', C.stucco, slate, level);
  fanRoof(out, [[ring]], H, -22.8, -1.7, roofTop, 'slate', C.gateRoof, level);
  const center = -1.06,
    r = 1.36,
    path = roundArch(r, [4, 6, 9, 12][level]);
  const P = (d, h, front) =>
    F.P(front ? -26.24 - 0.337 * (d + center) : -20.12 - 0.262 * (d + center), h, d + center);
  for (let i = 0; i < path.length - 1; i++) {
    const [a, y] = path[i],
      [b, z] = path[i + 1],
      ay = spring + y,
      bz = spring + z;
    quad4(
      out,
      'stucco',
      P(a, ay, true),
      P(b, bz, true),
      P(b, top, true),
      P(a, top, true),
      C.stucco,
    );
    quad4(
      out,
      'stucco',
      P(b, bz, false),
      P(a, ay, false),
      P(a, top, false),
      P(b, top, false),
      C.stucco,
    );
    quad4(out, 'trim', P(b, bz, true), P(a, ay, true), P(a, ay, false), P(b, bz, false), C.trim);
    if (level >= 1)
      quad4(
        out,
        'trim',
        P(a, ay, true),
        P(b, bz, true),
        P(b * 1.11, bz + 0.15, true),
        P(a * 1.11, ay + 0.15, true),
        C.stone,
      );
  }
  const sides = churchFaces(ring);
  for (const S of sides) {
    if (S.length < 3.85) continue;
    const n = S.normal[0] * F.along[0] + S.normal[1] * F.along[1];
    if (Math.abs(n) < 0.54) continue;
    roundWindow(out, S, S.length * 0.5, grade - G + 5.16, 0.91, 1.24, level);
    if (level >= 1) churchBand(out, S, H - 0.206, H - 0.015, 'trim', C.cream, 0.173);
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  cathedral(out, level);
  for (const t of site.towers) tower(out, t, level);
  upperGate(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
