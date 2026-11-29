import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  modern: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.66 },
  doors: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const C = {
  wall: rgb('a29a8a'),
  trim: rgb('b8ae98'),
  modern: rgb('c8ae8c'),
  roof: rgb('666762'),
  glass: rgb('4d5453'),
  doors: rgb('785435'),
  metal: rgb('4c4940'),
  base: rgb('7a7468'),
  modernTrim: rgb('bfa588'),
  skylight: rgb('657677'),
};
const G = site.grade;
const F = facade(site.frame.origin, site.frame.axis);
const xy = (u, d) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};
const rect = (a, b, d, e) => [xy(a, d), xy(b, d), xy(b, e), xy(a, e)];
const box = (out, s, S, a, b, h, k, d, e, tint = C[s]) =>
  fbox(out, s, S, a, b, G + h, G + k, d, e, tint);
const point = (S, u, h, d) => S.P(u, G + h, d);
const front = wallFace(xy(60.9, 0.37), xy(-37.47, 0.37));
const entrance = wallFace(site.entrance[1], site.entrance[0]);

function wallShell(out, polygons, slot, high) {
  for (const [ring, ...holes] of polygons)
    extrude(out, slot, ring, site.foundation, G + high, C[slot], {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
}
function raised(out, ring, low, high, slot = 'wall', color = C[slot]) {
  extrude(out, slot, ring, G + low, G + high, color, { topSlot: 'roof', topColor: C.roof });
}
function window(out, S, u, h, w, k, level, slot = 'glass', arched = true) {
  const P = (s, y, d = 0.083) => point(S, u + s, h + y, d);
  const half = w * 0.5;
  if (level >= 2) {
    opening(out, S, u, G + h, w, k, {
      head: arched ? 'round' : 'flat',
      d: 0.09,
      frameSlot: 'trim',
      glassSlot: slot,
      frame: C.trim,
      glass: C[slot],
      frameWidth: 0.13,
      frameDepth: 0.19,
      mullions: slot === 'doors' ? 0 : 1,
      transoms: slot === 'doors' ? 0 : level === 3 ? 2 : 1,
      sill: slot !== 'doors',
    });
  } else if (arched) {
    const ring = roundArch(half, level === 0 ? 4 : 6).reverse();
    fan(out, slot, [P(-half, 0), P(half, 0), ...ring.map(([x, y]) => P(x, k - half + y))], C[slot]);
  } else {
    quad4(out, slot, P(-half, 0), P(half, 0), P(half, k), P(-half, k), C[slot]);
  }
}

function oldElevation(out, S, count, level, entry = false) {
  const l = S.length,
    bay = l / count;
  for (const [h, k, d, tint] of [
    [3.95, 0.43, 0.29, C.base],
    [4.41, 0.29, 0.44, C.trim],
    [11.62, 0.32, 0.3, C.trim],
    [12.08, 0.24, 0.13, C.base],
    [18.5, 0.31, 0.35, C.trim],
    [18.83, 0.46, 0.57, C.trim],
    [19.59, 0.25, 0.42, C.trim],
  ]) {
    if (level === 0 && ![4.41, 11.62, 18.83].includes(h)) continue;
    box(out, 'trim', S, 0, l, h, h + k, -0.09, d, tint);
  }
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) * bay,
      door = entry && Math.abs(i - (count - 1) / 2) <= 1;
    window(
      out,
      S,
      u,
      door ? 4.72 : 5.27,
      Math.min(2.65, bay * 0.66),
      door ? 6.13 : 5.7,
      level,
      door ? 'doors' : 'glass',
    );
    window(out, S, u, 12.43, Math.min(2.61, bay * 0.66), 5.33, level);
    if (level >= 1) {
      const pier = i * bay + 0.07;
      box(out, 'wall', S, pier - 0.18, pier + 0.18, 4.7, 18.45, -0.04, 0.21, C.base);
      if (level >= 2) {
        for (const h of [5.09, 10.43, 12.31, 16.48])
          box(out, 'trim', S, pier - 0.28, pier + 0.28, h, h + 0.24, -0.02, 0.31);
        box(out, 'trim', S, u - 0.33, u + 0.33, 18.93, 19.49, -0.03, 0.44, C.base);
      }
    }
  }
}

function historic(out, level) {
  wallShell(out, site.historic, 'wall', 19.98);
  const end = [site.outline[105], site.outline[106], xy(61.14, 30.79), xy(85.28, 30.79)];
  raised(out, end, 19.91, 23.74);
  // The east corner pavilion and the large central gallery both carry slate and glass above the arcade.
  gableRoof(out, 'roof', xy(63.6, 11.5), xy(84.65, 11.5), 37.1, G + 23.72, G + 28.55, C.roof, {
    overhang: 0.17,
    endSlot: 'wall',
    endColor: C.wall,
  });
  gableRoof(out, 'roof', xy(-16.65, 31.6), xy(56.5, 31.6), 28.4, G + 20, G + 26.62, C.roof, {
    overhang: 0.16,
    endSlot: 'wall',
    endColor: C.wall,
  });
  const skylight = (u, d) => point(F, u, 26.64 - Math.abs(d - 31.6) * 0.468, d);
  for (const [d, e] of [
    [29.05, 31.58],
    [31.62, 34.15],
  ])
    quad4(
      out,
      'glass',
      skylight(-15.4, e),
      skylight(55.2, e),
      skylight(55.2, d),
      skylight(-15.4, d),
      C.skylight,
    );
  if (level >= 1)
    for (let u = -14.87; u < 55; u += 4.38)
      quad4(
        out,
        'metal',
        skylight(u, 34.12).map((v, i) => (i === 1 ? v + 0.055 : v)),
        skylight(u + 0.11, 34.12).map((v, i) => (i === 1 ? v + 0.055 : v)),
        skylight(u + 0.11, 29.08).map((v, i) => (i === 1 ? v + 0.055 : v)),
        skylight(u, 29.08).map((v, i) => (i === 1 ? v + 0.055 : v)),
        C.metal,
      );

  const [a, b, c, d] = [site.outline[105], site.outline[106], site.outline[107], site.outline[104]];
  const corner = wallFace(a, b);
  const entryLength = entrance.length;
  oldElevation(out, corner, level === 0 ? 4 : 6, level);
  oldElevation(out, entrance, 5, level, true);
  const arcade = wallFace(xy(61.12, -0.31), xy(-7.02, -0.12));
  box(out, 'wall', arcade, 0, arcade.length, site.foundation - G + 0.02, 19.97, -0.78, 0);
  oldElevation(out, arcade, level === 0 ? 12 : 17, level);
  if (level >= 1) {
    oldElevation(out, wallFace(site.outline[118], site.outline[119]), 1, level);
    oldElevation(out, wallFace(d, a), 4, level);
    oldElevation(out, wallFace(b, c), 2, level);
    for (const R of outwardRing(site.historic[0][0]).map((a, i, arr) =>
      wallFace(a, arr[(i + 1) % arr.length]),
    )) {
      if (R.length < 9 || R.normal[0] * front.normal[0] + R.normal[1] * front.normal[1] > 0.55)
        continue;
      const n = Math.floor(R.length / 5.7);
      for (let i = 0; i < n; i++) {
        const center = (R.length * (i + 0.5)) / n;
        window(out, R, center, 5.7, 1.73, 4.62, Math.min(level, 1));
        window(out, R, center, 12.4, 1.85, 4.62, Math.min(level, 1));
      }
      box(out, 'trim', R, 0, R.length, 18.83, 19.27, -0.1, 0.44);
    }
  }
  for (const [h, k] of [
    [19.88, 20.22],
    [23.31, 23.75],
  ])
    box(out, 'trim', corner, -0.17, corner.length + 0.17, h, k, -0.06, 0.53);
  if (level >= 1)
    for (let i = 0; i < 8; i++)
      window(out, corner, ((i + 0.5) * corner.length) / 8, 20.56, 1.02, 2.14, 1, 'glass', false);
  const n = level <= 1 ? 8 : 15;
  for (let i = 0; i < n; i++) {
    const top = 4.75 - (i / n) * 5.21;
    box(
      out,
      'wall',
      entrance,
      -0.22,
      entryLength + 0.22,
      top - 5.35 / n,
      top,
      -0.1,
      0.7 + ((i + 0.5) * 0.39 * 15) / n,
      C.base,
    );
  }
  if (level >= 2) {
    for (const u of [0.62, entryLength * 0.5, entryLength - 0.62]) {
      fbox(out, 'metal', entrance, u - 0.035, u + 0.035, G + 0.04, G + 1.09, 5.61, 5.68, C.metal);
      fbox(out, 'metal', entrance, u - 0.035, u + 0.035, G + 4.65, G + 5.66, 0.45, 0.52, C.metal);
      quad4(
        out,
        'metal',
        point(entrance, u - 0.033, 5.63, 0.49),
        point(entrance, u + 0.033, 5.63, 0.49),
        point(entrance, u + 0.033, 1.05, 5.64),
        point(entrance, u - 0.033, 1.05, 5.64),
        C.metal,
      );
    }
  }
}

function contemporary(out, level) {
  wallShell(out, site.modern, 'modern', 16.93);
  const tower = site.outline.slice(1, 36);
  const towerFootprint = level === 0 ? tower.filter((_, i) => i % 2 === 0) : tower;
  raised(out, towerFootprint, 16.65, 25.31, 'modern');
  if (level >= 1) raised(out, tower, 24.86, 25.47, 'modern', C.modernTrim);
  raised(out, rect(-73.25, -48.1, 9.2, 31.5), 16.82, 21.9, 'modern');
  raised(out, rect(-82.6, -46.48, 33.3, 51.4), 16.83, 20.25, 'modern', C.modernTrim);
  raised(out, rect(-69.7, -45.8, 13.3, 19.4), 21.8, 24.35, 'modern');
  const steps = wallFace(site.outline[121], site.outline[0]);
  box(out, 'modern', steps, 0.64, steps.length - 1.2, 4.68, 6.09, -0.38, 0.53, C.modernTrim);
  box(out, 'glass', steps, 3.2, steps.length - 2.25, 0.4, 4.56, -0.16, 0.079);
  for (const i of [2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32]) {
    if (level === 0) continue;
    const a = tower[i],
      b = tower[i + 1],
      S = wallFace(a, b);
    if (S.length < 0.27) continue;
    const height = i % 4 === 0 ? 8.13 : 5.95,
      u = S.length * 0.5;
    box(
      out,
      'glass',
      S,
      u - 0.078,
      u + 0.078,
      height,
      height + (i % 3 === 2 ? 7.55 : 5.18),
      0.02,
      0.053,
    );
    if (level >= 2)
      box(
        out,
        'modern',
        S,
        u - 0.12,
        u + 0.12,
        height - 0.14,
        height + 0.026,
        -0.015,
        0.078,
        C.modernTrim,
      );
  }
  if (level === 0) return;
  const slit = wallFace(tower[20], tower[21]);
  box(out, 'glass', slit, 0.41, 0.59, 13.04, 21.3, 0.02, 0.055);
  box(out, 'glass', slit, 0.06, 0.95, 18.67, 18.83, 0.022, 0.058);
  for (const [u, span] of [
    [-66.5, 1.03],
    [-62.1, 0.84],
    [-57.7, 0.94],
    [-53.1, 0.63],
    [-46.1, 0.64],
  ]) {
    const S = wallFace(xy(u + span, 8.92), xy(u - span, 8.92));
    box(out, 'glass', S, span - 0.15, span + 0.15, 8.82, 15.2, 0.016, 0.045);
  }
  const west = wallFace(xy(-87.77, 14.52), xy(-87.77, 30.96));
  for (let i = 0; i < 7; i++) {
    const u = ((i + 0.7) * west.length) / 7.5;
    box(out, 'glass', west, u - 0.2, u + 0.2, 1.33 + i * 0.45, 8.42 + i * 0.45, 0.004, 0.05);
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  historic(out, level);
  contemporary(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
