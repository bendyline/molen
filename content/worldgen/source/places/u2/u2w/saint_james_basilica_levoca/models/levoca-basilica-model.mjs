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
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_painted', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
};
const C = {
  wall: rgb('d9d3bf'),
  ashlar: rgb('b0a486'),
  trim: rgb('c9bda3'),
  tile: rgb('a46952'),
  lead: rgb('646862'),
  glass: rgb('565855'),
  wood: rgb('725d47'),
  white: rgb('e0d8c3'),
  stone: rgb('c0b399'),
  paint: rgb('996858'),
  clock: rgb('656659'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const glass = { glass: { slot: 'glass', color: C.glass }, trim: { slot: 'trim', color: C.trim } };
const door = { ...glass, glass: { slot: 'wood', color: C.wood } };
const roof = { slot: 'tile', color: C.tile };
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const box = (out, s, S, a, b, y, h, d, e, c = C[s]) => fbox(out, s, S, a, b, G + y, G + h, d, e, c);
function tileGable(out, u, v, d, w, y, top, options = {}) {
  gableRoof(out, 'tile', xy(u, d), xy(v, d), w, G + y, G + top, C.tile, {
    overhang: 0.28,
    endSlot: 'wall',
    endColor: C.wall,
    ...options,
  });
}

function buttressedWalls(out, polygons, level, eave, isChoir) {
  for (const [outline] of polygons) {
    const edges = churchFaces(level === 0 ? simplifyChurchRing(outline, 0.48) : outline);
    for (const S of edges) {
      if (S.length < (level === 0 ? (isChoir ? 3.65 : 6.41) : 2.49)) continue;
      const u = S.length * 0.5;
      const h = isChoir ? 6.33 : 6.54,
        height = isChoir ? 12.04 : 9.53,
        width = Math.min(S.length * 0.45, isChoir ? 2.66 : 2.09);
      lancet(out, S, u, G + h, width, height, Math.min(level, isChoir ? 3 : 2), glass);
      if (level >= 2 && isChoir) {
        churchBand(out, S, G + eave - 0.35, G + eave - 0.13, 'trim', C.trim);
        box(out, 'trim', S, u - width * 0.55, u + width * 0.55, h - 0.24, h - 0.091, -0.05, 0.147);
      }
    }
  }
}

function mainChurch(out, level) {
  const naveEave = 19.82,
    choirEave = 19.82;
  churchVolume(out, [[site.outline]], site.foundation, G + 7.59, 'wall', C.wall, roof, level);
  churchVolume(out, site.nave, G + 7.54, G + naveEave, 'wall', C.wall, roof, level);
  churchVolume(out, site.choir, G + 7.54, G + choirEave, 'wall', C.wall, roof, level);
  tileGable(out, 0.0, 46.05, 5.83, 29.09, naveEave - 0.022, 31.23, { ends: [true, false] });
  const choirRoof = outwardRing(
    [
      [46.03, -8.75],
      [52.86, -8.76],
      [55.6, -2.24],
      [59.58, 2.39],
      [60.14, 9.62],
      [55.94, 14.71],
      [51.39, 20.38],
      [46.03, 20.41],
    ].map(([u, d]) => xy(u, d)),
  );
  const peak = F.P(46.08, G + 31.23, 5.83);
  for (const [i, a] of choirRoof.entries()) {
    const b = choirRoof[(i + 1) % choirRoof.length];
    tri(out, 'tile', [a[0], G + choirEave, a[1]], [b[0], G + choirEave, b[1]], peak, C.tile);
  }
  buttressedWalls(out, site.nave, level, naveEave, false);
  buttressedWalls(out, site.choir, level, choirEave, true);

  for (const [kind, polygons, h, y, s, d0, d1, w, crest] of [
    ['chapel', site.chapel, 12.97, 7.52, 17.94, -14.29, 50.81, 10.65, 20.25],
    ['sacristy', site.sacristy, 8.49, 7.51, 21.19, 23.86, 44.26, 6.12, 11.64],
  ]) {
    churchVolume(out, polygons, G + y, G + h, 'wall', C.white, roof, level);
    tileGable(out, s, d1, d0, w, h, crest);
    if (level >= 1) {
      for (const [outline] of polygons)
        for (const A of churchFaces(outline)) {
          if (A.length < 3.45) continue;
          const u = A.length * 0.5;
          lancet(
            out,
            A,
            u,
            G + (kind === 'chapel' ? 4.2 : 2.43),
            Math.min(A.length * 0.43, 1.45),
            kind === 'chapel' ? 6.81 : 3.75,
            Math.min(level, 2),
            glass,
          );
          if (level >= 2) churchBand(out, A, G + h - 0.35, G + h - 0.18, 'trim', C.trim, 0.113);
        }
    }
  }
  const east = wallFace(xy(51.23, -8.82), xy(51.23, -19.06)),
    u = east.length * 0.5,
    steps = 5;
  for (let i = 0; i < steps; i++) {
    const w = 9.85 * (1 - i / steps),
      h = 13.0 + i * 1.98;
    box(out, 'wall', east, u - w * 0.5, u + w * 0.5, h, h + 2.01, -0.74, 0.23, C.white);
    if (level >= 1) {
      box(
        out,
        'trim',
        east,
        u - w * 0.5 - 0.1,
        u + w * 0.5 + 0.1,
        h + 1.15,
        h + 1.4,
        -0.58,
        0.34,
        C.paint,
      );
      const n = steps - i;
      for (let j = 0; j < n; j++) {
        const v = u - w * 0.5 + ((j + 0.5) * w) / n;
        lancet(out, east, v, G + h + 0.17, 0.68, 0.96, 1, {
          glass: { slot: 'wall', color: C.stone },
          trim: { slot: 'trim', color: C.paint },
          border: 0.073,
        });
      }
    }
  }
}
function clock(out, S, level) {
  const y = 29.54,
    u = S.length * 0.51,
    r = 1.17,
    n = level <= 1 ? 10 : 18;
  const disk = Array.from({ length: n }, (_, i) =>
    S.P(
      u + r * Math.cos((i * 2 * Math.PI) / n),
      G + y + r * Math.sin((i * 2 * Math.PI) / n),
      0.178,
    ),
  );
  fan(out, 'trim', disk, C.clock);
  if (level >= 2) {
    box(out, 'lead', S, u - 0.04, u + 0.04, y - 0.042, y + 0.79, 0.188, 0.229, C.trim);
    box(out, 'lead', S, u - 0.66, u + 0.045, y - 0.043, y + 0.047, 0.189, 0.229, C.trim);
  }
}
function westTower(out, level) {
  const p = site.spire,
    T = facade(p, site.frame.axis);
  churchVolume(
    out,
    site.tower,
    site.foundation,
    G + 30.92,
    'ashlar',
    C.ashlar,
    { slot: 'lead', color: C.lead },
    level,
  );
  const west = wallFace(xy(-5.46, 9.47), xy(-5.46, -0.59));
  if (level >= 1) {
    lancet(out, west, west.length * 0.5, G + 0.87, 2.7, 6.34, Math.min(level, 2), door);
    lancet(out, west, west.length * 0.5, G + 11.19, 1.18, 4.1, level, glass);
  }
  const shaft = Array.from({ length: 8 }, (_, i) => {
    const a = 0.198 + i * Math.PI * 0.25;
    return [p[0] + Math.cos(a) * 4.07, p[1] + Math.sin(a) * 4.07];
  });
  churchVolume(
    out,
    [[shaft]],
    G + 30.78,
    G + 44.86,
    'wall',
    C.white,
    { slot: 'lead', color: C.lead },
    level,
  );
  for (const S of churchFaces(shaft)) {
    const tiers =
      level === 0
        ? [[39.18, 1.22, 3.45]]
        : [
            [34.45, 1.04, 2.64],
            [39.18, 1.22, 3.45],
          ];
    for (const [h, w, k] of tiers)
      lancet(out, S, S.length * 0.51, G + h, w, k, Math.min(level, 2), glass);
    if (level >= 1) {
      churchBand(out, S, G + 31.0, G + 31.25, 'trim', C.stone);
      churchBand(out, S, G + 37.86, G + 38.26, 'trim', C.trim, 0.19);
      churchBand(out, S, G + 44.38, G + 44.97, 'trim', C.white, 0.238);
    }
  }
  const base = level === 0 ? 8 : level === 1 ? 10 : 16;
  lathe(
    out,
    'lead',
    p,
    [
      [G + 44.75, 4.47, 4.47],
      [G + 45.54, 4.2, 4.2],
      [G + 47.55, 3.11, 3.11],
      [G + 55.68, 1.36, 1.36],
      [G + 61.12, 0.22, 0.22],
      [G + 61.65, 0, 0],
    ],
    base,
    C.lead,
    { rotation: 0.198 },
  );
  box(out, 'lead', T, -0.064, 0.064, 61.23, 63.26, -0.064, 0.064);
  box(out, 'lead', T, -0.53, 0.53, 62.71, 62.85, -0.056, 0.056);
  // Clock projections re-use sampled west and east faces of the surveyed base.
  for (const S of [west, wallFace(xy(0.277, -0.62), xy(0.277, 9.38))]) clock(out, S, level);
  if (level >= 1) {
    for (const dir of [-1, 1]) {
      const A = wallFace(xy(-5.18, 4.45 + dir * 4.83), xy(0.17, 4.45 + dir * 4.83));
      churchBand(out, A, G + 25.53, G + 25.92, 'trim', C.trim);
    }
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  mainChurch(out, level);
  westTower(out, level);
}
export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2)));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
