import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  pale: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.73 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
};
const C = {
  pale: rgb('ded9c8'),
  stone: rgb('9a8d77'),
  roof: rgb('687069'),
  green: rgb('477a64'),
  glass: rgb('555d53'),
  trim: rgb('c9baa1'),
  dark: rgb('857766'),
  white: rgb('e1dcd0'),
};
const y = site.grade;
function keep(out, detail) {
  const ring = outwardRing(site.fullKeep),
    upper = outwardRing(site.upper),
    top = y + site.top;
  const floor = y + 10.51,
    cap = y + 36.87;
  extrude(out, 'stone', ring, y - 2.3, floor, C.stone);
  extrude(out, 'pale', ring, floor, y + 24.7, C.white, { topSlot: 'roof', topColor: C.roof });
  extrude(out, 'pale', upper, y + 24.69, cap, C.pale);
  if (detail) ribbon(out, 'trim', upper, cap - 0.48, cap + 0.09, C.trim, { offset: 0.21 });
  const p = site.center,
    r = Math.min(...upper.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))) * 0.91,
    n = [12, 20, 28, 40][detail];
  const profile = [
    [cap - 0.015, r, r],
    [cap + 0.66, r * 1.04, r * 1.04],
    [cap + 2.51, r * 0.96, r * 0.96],
    [cap + 4.03, r * 0.85, r * 0.85],
    [cap + 6.05, r * 0.69, r * 0.69],
    [cap + 7.21, r * 0.44, r * 0.44],
    [top - 1.4, r * 0.27, r * 0.27],
    [top - 0.56, 0.54, 0.54],
    [top, 0, 0],
  ];
  lathe(
    out,
    'copper',
    p,
    detail === 0 ? profile.filter((_, i) => i % 2 === 0) : profile,
    n,
    C.green,
  );
  if (detail >= 2) {
    for (const rim of [ring, upper]) {
      for (const [i, q] of rim.entries()) {
        const W = wallFace(q, rim[(i + 1) % rim.length]);
        if (W.length < 2.9) continue;
        const u = W.length * 0.5,
          m = rim === ring ? floor + 3.0 : y + 26.43;
        for (const level of [m, m + 4.45])
          opening(out, W, u, level, 0.83, 2.16, {
            head: 'round',
            d: 0.035,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.117,
            frameDepth: 0.103,
            sill: false,
          });
      }
    }
  }
}
function range(out, p, detail) {
  const ring = outwardRing(p.ring),
    top = p.grade + p.height;
  extrude(out, 'wall', ring, p.grade - 1.22, top, C.stone, { topSlot: 'roof', topColor: C.roof });
  const c = p.center;
  const roofTop = top + p.rise;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      W = wallFace(a, b);
    const rim = (q) => [c[0] + (q[0] - c[0]) * 0.52, roofTop, c[1] + (q[1] - c[1]) * 0.52];
    quad4(out, 'roof', W.P(0, top), W.P(W.length, top), rim(b), rim(a), C.roof);
    if (!detail || W.length < 3.15) continue;
    for (let j = 2; j < W.length - 0.85; j += 4.1) {
      for (let h = p.grade + 2.64; h < top - 4.33; h += 3.28) {
        if (detail === 1) {
          quad4(
            out,
            'glass',
            W.P(j - 0.53, h, 0.025),
            W.P(j + 0.53, h, 0.025),
            W.P(j + 0.53, h + 1.8, 0.025),
            W.P(j - 0.53, h + 1.8, 0.025),
            C.glass,
          );
        } else
          opening(out, W, j, h, 1.06, 1.8, {
            d: 0.024,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.12,
            frameDepth: 0.072,
            sill: detail >= 2,
          });
      }
    }
  }
  const r = ring.map((q) => q.map((x, i) => c[i] + (x - c[i]) * 0.52));
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      r,
      [],
      () => roofTop,
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw new Error('Vyborg range roof could not be capped');
}
function walls(out, detail) {
  const outer = outwardRing(site.south);
  extrude(out, 'wall', outer, y - 5.14, y + 2.39, C.dark, { topSlot: 'roof', topColor: C.roof });
  for (const w of detail ? site.walls : site.walls.slice(0, 2)) {
    const Y = w.grades.map((g) => Math.min(y + 1.42, Math.max(y - 9.21, g)));
    for (let i = 1; i < w.points.length; i++) {
      const W = wallFace(w.points[i - 1], w.points[i]);
      if (W.length < 0.15) continue;
      const a = Y[i - 1],
        b = Y[i],
        d = w.width;
      quad4(
        out,
        'wall',
        W.P(0, a - 1.3, 0.09),
        W.P(W.length, b - 1.3, 0.09),
        W.P(W.length, b + w.height),
        W.P(0, a + w.height),
        C.dark,
      );
      quad4(
        out,
        'stone',
        W.P(0, a + w.height),
        W.P(W.length, b + w.height),
        W.P(W.length, b + w.height, -d),
        W.P(0, a + w.height, -d),
        C.stone,
      );
      if (detail)
        quad4(
          out,
          'wall',
          W.P(W.length, b - 1.3, -d),
          W.P(0, a - 1.3, -d),
          W.P(0, a + w.height, -d),
          W.P(W.length, b + w.height, -d),
          C.stone,
        );
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  keep(out, detail);
  for (const p of detail ? site.buildings : site.buildings.slice(0, 4)) range(out, p, detail);
  walls(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
