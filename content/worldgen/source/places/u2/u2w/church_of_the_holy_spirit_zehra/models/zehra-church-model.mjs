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
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  shingle: { slot: 'roof', graph: 'wood_painted_shingle', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};
const C = {
  wall: rgb('dedbcb'),
  foundation: rgb('ada38d'),
  trim: rgb('c2baa7'),
  shingle: rgb('625b51'),
  metal: rgb('565744'),
  glass: rgb('494b43'),
  door: rgb('725b48'),
  light: rgb('e5dfcf'),
  shadedRoof: rgb('78675a'),
};
const F = facade(site.frame.origin, site.frame.axis),
  G = site.grade;
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const ring = (a, b, c, d) => [xy(a, c), xy(b, c), xy(b, d), xy(a, d)];
const faces = (r) => outwardRing(r).map((a, i, b) => wallFace(a, b[(i + 1) % b.length]));
const box = (out, s, S, a, b, h, k, d, e, t = C[s]) => fbox(out, s, S, a, b, G + h, G + k, d, e, t);

function lancet(out, S, u, h, w, k, level, door = false) {
  const slot = door ? 'door' : 'glass';
  if (level >= 2) {
    opening(out, S, u, G + h, w, k, {
      head: 'pointed',
      rise: w * 0.62,
      frameSlot: 'trim',
      glassSlot: slot,
      frame: C.trim,
      glass: C[slot],
      frameWidth: 0.071,
      frameDepth: 0.098,
      d: 0.054,
      mullions: 0,
      transoms: level === 3 && !door ? 1 : 0,
      sill: !door,
    });
    return;
  }
  const a = w * 0.5,
    P = (x, y) => S.P(u + x, G + h + y, 0.057);
  const arc = pointedArch(a, w * 0.62, level === 0 ? 3 : 5).reverse();
  fan(out, slot, [P(-a, 0), P(a, 0), ...arc.map(([x, y]) => P(x, k - w * 0.62 + y))], C[slot]);
}
function volumes(out, level) {
  extrude(out, 'foundation', site.outline, site.foundation, G + 0.27, C.foundation);
  for (const { kind, eave, polygons } of site.sections)
    for (const [r, ...holes] of polygons) {
      extrude(out, 'wall', r, G + 0.24, G + eave, C.wall, {
        holes,
        topSlot: kind === 'tower' ? 'shingle' : 'wall',
        topColor: kind === 'tower' ? C.shingle : C.wall,
      });
      if (kind === 'tower') continue;
      for (const S of faces(r)) {
        if (S.length < 4.05) continue;
        if (level >= 1)
          box(out, 'trim', S, 0.045, S.length - 0.045, eave - 0.24, eave - 0.06, -0.066, 0.152);
        if (kind === 'sacristy') {
          if (level >= 1) lancet(out, S, S.length * 0.51, 1.29, 0.64, 1.41, 1);
          continue;
        }
        if (S.length > 9.2) {
          for (const p of [0.28, 0.68]) lancet(out, S, p * S.length, 2.62, 0.69, 2.76, level);
        } else lancet(out, S, S.length * 0.55, 2.41, 0.82, 2.41, level);
      }
    }
  const roofs = [
    [4.73, -19.82, -6.48, 11.31, 6.4, 12.21, 'shingle'],
    [5.65, -6.87, 0.035, 11.82, 5.59, 10.21, 'shingle'],
    [-2.65, -15.77, -10.98, 3.18, 4.2, 5.88, 'shingle'],
  ];
  for (const [u, a, b, w, h, k, s] of roofs)
    gableRoof(out, s, xy(u, a), xy(u, b), w, G + h, G + k, C[s], {
      endSlot: 'wall',
      endColor: C.light,
      overhang: 0.22,
    });
  if (level >= 2)
    for (const [u, d, y, w] of [
      [11.59, -4.83, 4.17, 0.17],
      [-0.06, -0.44, 4.71, 0.21],
      [10.1, -10.25, 4.52, 0.16],
    ])
      box(out, 'trim', F, u - w, u + w, 0.2, y, d - w, d + w, C.trim);
}
function tower(out, level) {
  const p = xy(5.3, -22.12),
    S = facade(p, site.frame.axis),
    top = 13.02,
    n = [8, 12, 16, 20][level];
  const canopy = [
    [top - 0.19, 3.1],
    [top + 0.11, 3.12],
    [top + 0.47, 2.23],
    [top + 0.96, 1.71],
    [top + 1.43, 1.68],
    [top + 1.87, 2.22],
    [top + 2.64, 2.48],
    [top + 3.35, 2.19],
    [top + 4.02, 1.55],
    [top + 4.59, 0.74],
    [top + 4.92, 0.54],
    [top + 5.1, 0.35],
  ];
  const rows = level === 0 ? canopy.filter((_, i) => [0, 2, 4, 6, 8, 10, 11].includes(i)) : canopy;
  lathe(
    out,
    'shingle',
    p,
    rows.map(([y, r]) => [G + y, r, r]),
    n,
    C.shingle,
    { rotation: Math.PI / 8 },
  );
  lathe(
    out,
    'metal',
    p,
    [
      [G + 18.08, 0.184, 0.184],
      [G + 18.33, 0.37, 0.37],
      [G + 18.56, 0.22, 0.22],
      [G + 18.75, 0.061, 0.061],
    ],
    n,
    C.metal,
  );
  box(out, 'metal', S, -0.054, 0.054, 18.58, 19.97, -0.054, 0.054);
  box(out, 'metal', S, -0.392, 0.392, 19.4, 19.5, -0.074, 0.074);
  const wall = wallFace(xy(2.71, site.D - 0.12), xy(8.07, site.D - 0.12));
  // The mapped doorway is centered below the tower, facing the uphill stairs.
  const west = wallFace(xy(8.07, site.D - 0.12), xy(2.71, site.D - 0.12));
  lancet(out, west, 2.22, 0.19, 1.35, 2.54, level, true);
  for (const u of [2.24, 2.95]) {
    lancet(out, west, u, 8.83, 0.57, 2.01, level);
    lancet(out, west, u, 11.68, 0.42, 0.91, level);
  }
  if (level >= 1) {
    for (const S of [
      wallFace(xy(2.69, -22.65), xy(2.69, -20.1)),
      wallFace(xy(8.1, -20.05), xy(8.1, -23.17)),
    ])
      lancet(out, S, S.length * 0.58, 10.56, 0.45, 1.31, Math.min(level, 2));
    box(out, 'trim', wall, 0, wall.length, 12.68, 12.83, -0.079, 0.11);
  }
}
function sanctuaryLantern(out, level) {
  const S = facade(xy(5.65, -3.21), site.frame.axis);
  box(out, 'shingle', S, -0.79, 0.79, 9.86, 12.22, -0.78, 0.78);
  box(out, 'shingle', S, -1.03, 1.03, 12.15, 12.37, -1.03, 1.03, C.shadedRoof);
  const n = level === 0 ? 6 : level === 1 ? 8 : 12,
    p = xy(5.65, -3.21);
  const cap = [
    [12.37, 0.92],
    [12.81, 0.49],
    [13.19, 0.83],
    [13.62, 0.88],
    [13.97, 0.51],
    [14.38, 0.165],
  ];
  lathe(
    out,
    'shingle',
    p,
    cap.map(([h, r]) => [G + h, r, r]),
    n,
    C.shingle,
  );
  box(out, 'metal', S, -0.047, 0.047, 14.31, 15.04, -0.047, 0.047);
  box(out, 'metal', S, -0.257, 0.257, 14.75, 14.83, -0.043, 0.043);
  if (level >= 1)
    for (const A of [facade(xy(5.65, -2.42), F.along), wallFace(xy(4.85, -4.0), xy(4.85, -2.41))])
      lancet(out, A, 0.02, 10.77, 0.42, 1.06, 1);
}
function approach(out, level) {
  const { E, D, stepBase } = site,
    n = level === 0 ? 5 : level === 1 ? 8 : 13,
    width = 2.68,
    length = 10.17;
  const rise = G + 0.149 - stepBase;
  for (let i = 0; i < n; i++) {
    const h = stepBase - G + (rise * (i + 1)) / n,
      d = D - length + (i * length) / n;
    box(
      out,
      'foundation',
      F,
      E - width * 0.5,
      E + width * 0.5,
      h - 0.42,
      h,
      d,
      d + length / n + 0.026,
    );
  }
  const gate = D - 8.08;
  for (const sign of [-1, 1]) {
    const u = E + sign * 1.81;
    const base = stepBase - G + rise * 0.24;
    extrude(
      out,
      'wall',
      ring(u - 0.53, u + 0.53, gate - 0.53, gate + 0.53),
      G + base - 0.32,
      G + base + 1.93,
      C.wall,
    );
    gableRoof(
      out,
      'shingle',
      xy(u, gate - 0.56),
      xy(u, gate + 0.56),
      1.13,
      G + base + 1.91,
      G + base + 2.46,
      C.shingle,
      { endSlot: 'wall', endColor: C.wall, overhang: 0.09 },
    );
    const a = sign < 0 ? u - 4.85 : u + 0.33,
      b = sign < 0 ? u - 0.33 : u + 4.85;
    box(out, 'wall', F, a, b, base - 0.44, base + 1.03, gate - 0.22, gate + 0.23);
    box(out, 'shingle', F, a, b, base + 1.02, base + 1.12, gate - 0.29, gate + 0.29);
  }
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  volumes(out, level);
  tower(out, level);
  sanctuaryLantern(out, level);
  approach(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
