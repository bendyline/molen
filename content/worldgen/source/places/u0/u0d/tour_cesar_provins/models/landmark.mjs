import { readFileSync } from 'node:fs';
import {
  abox,
  extrude,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const { annex, turrets, keep, drum, foundationY } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const material = (slot, graph) => ({
  slot,
  graph,
  tint: 'multiply',
});
export const surfaces = {
  wall: material('wall', 'stone_limestone'),
  trim: material('trim', 'stone_limestone_raw'),
  base: material('wall', 'stone_limestone_weathered'),
  clay: material('roof', 'tile_flat'),
  shingles: material('roof', 'shingle_cedar'),
  timber: material('trim', 'wood_plain'),
  iron: material('trim', 'metal_painted'),
};
const colors = {
  wall: rgb('bcb8a6'),
  dressed: rgb('d2cbb7'),
  base: rgb('aaa997'),
  timber: rgb('534a3d'),
  recess: rgb('3c3a34'),
  shingleGray: rgb('777674'),
  roof: [rgb('988069'), rgb('a28769'), rgb('917b64'), rgb('8d785e')],
  annex: rgb('ad7855'),
  metal: rgb('686558'),
};
const average = (ring) =>
  ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]);
const expanded = (ring, scale) => {
  const [x, z] = average(ring);
  return ring.map(([a, b]) => [x + (a - x) * scale, z + (b - z) * scale]);
};
const bottom = (id) => Math.min(...foundationY[id]) - 0.42;
function solid(out, slot, ring, y0, y1, color, cap = false) {
  extrude(out, slot, ring, y0, y1, color, { top: false });
  if (!cap) return;
  const r = outwardRing(ring);
  const indices = earcut(r.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const points = indices.slice(i, i + 3).map((j) => [r[j][0], y1, r[j][1]]);
    const [[x0, , z0], [x1, , z1], [x2, , z2]] = points;
    if ((z1 - z0) * (x2 - x0) - (x1 - x0) * (z2 - z0) < 0) points.reverse();
    tri(out, slot, ...points, color);
  }
}
function cone(out, slot, ring, eaves, apex, shades) {
  const r = outwardRing(ring);
  const [x, z] = average(r);
  for (const [i, p] of r.entries()) {
    const q = r[(i + 1) % r.length];
    tri(
      out,
      slot,
      [p[0], eaves, p[1]],
      [q[0], eaves, q[1]],
      [x, apex, z],
      shades[i % shades.length],
    );
  }
}
function ringWalls(ring, callback) {
  const r = outwardRing(ring);
  for (const [i, p] of r.entries()) {
    const wall = wallFace(p, r[(i + 1) % r.length]);
    if (wall.length > 0.07) callback(wall, i);
  }
}
function face(out, slot, wall, start, end, sill, head, depth, color) {
  if (end - start < 0.014 || head - sill < 0.014) return;
  quad4(
    out,
    slot,
    wall.P(start, sill, depth),
    wall.P(end, sill, depth),
    wall.P(end, head, depth),
    wall.P(start, head, depth),
    color,
  );
}
function gallery(out, face, tier) {
  const U = face.length,
    pad = 0.23,
    posts = tier === 1 ? 2 : 3;
  const low = 9.5,
    high = 11.3;
  const a = face.P(pad, high, 0.44),
    b = face.P(U - pad, high, 0.44);
  const c = face.P(U - pad, 12.22, -0.33),
    d = face.P(pad, 12.22, -0.33);
  quad4(out, 'shingles', a, b, c, d, colors.shingleGray);
  fbox(out, 'timber', face, pad, U - pad, high - 0.16, high, 0.23, 0.42, colors.timber);
  fbox(out, 'timber', face, pad, U - pad, low, low + 0.17, 0.0, 0.32, colors.timber);
  for (let i = 0; i <= posts; i++) {
    const u = pad + ((U - 2 * pad) * i) / posts;
    fbox(out, 'timber', face, u - 0.11, u + 0.11, low + 0.17, high, -0.05, 0.36, colors.timber);
    if (tier < 2) continue;
    if (i > 0)
      tri(
        out,
        'timber',
        face.P(u - 0.63, high - 0.16, 0.29),
        face.P(u - 0.09, high - 0.76, 0.29),
        face.P(u - 0.09, high - 0.16, 0.29),
        colors.timber,
      );
    if (i < posts)
      tri(
        out,
        'timber',
        face.P(u + 0.09, high - 0.76, 0.29),
        face.P(u + 0.63, high - 0.16, 0.29),
        face.P(u + 0.09, high - 0.16, 0.29),
        colors.timber,
      );
  }
}
function bellWall(out, wall, i, tier) {
  const U = wall.length,
    y0 = 16.55,
    y1 = 19.45,
    a = U * 0.29,
    b = U * 0.71;
  if (tier === 0 || i === 0 || i === 5) {
    face(out, 'wall', wall, 0, U, 10.2, 20.15, 0, colors.wall);
    if (i !== 0 && i !== 5) face(out, 'timber', wall, a, b, y0, y1, 0.035, colors.recess);
    return;
  }
  face(out, 'wall', wall, 0, U, 10.2, y0, 0, colors.wall);
  face(out, 'wall', wall, 0, U, y1, 20.15, 0, colors.wall);
  face(out, 'wall', wall, 0, a, y0, y1, 0, colors.wall);
  face(out, 'wall', wall, b, U, y0, y1, 0, colors.wall);
  face(out, 'timber', wall, a, b, y0, y1, -0.48, colors.recess);
  fbox(out, 'wall', wall, a - 0.06, a, y0, y1, -0.53, 0.005, colors.wall);
  fbox(out, 'wall', wall, b, b + 0.06, y0, y1, -0.53, 0.005, colors.wall);
  fbox(out, 'trim', wall, a - 0.18, b + 0.18, y0 - 0.18, y0, -0.48, 0.13, colors.dressed);
  fbox(out, 'trim', wall, a - 0.18, b + 0.18, y1, y1 + 0.2, -0.48, 0.1, colors.dressed);
  const shutterY = tier === 1 ? 2 : 4;
  for (let j = 0; j < shutterY; j++) {
    const y = y0 + 0.38 + (j * (y1 - y0 - 0.76)) / (shutterY - 1);
    fbox(out, 'timber', wall, a, b, y, y + 0.078, -0.4, -0.21, colors.timber);
  }
}
function build(out, tier) {
  const lowKeep = bottom('35184780433542');
  solid(out, 'base', keep, lowKeep, 1.2, colors.base);
  solid(out, 'wall', keep, 1.2, 9.5, colors.wall, true);
  solid(out, 'wall', expanded(keep, 0.94), 9.47, 11.21, colors.wall, true);
  ringWalls(keep, (F, i) => {
    if (F.length < 5.5) return;
    face(out, 'timber', F, 0, F.length, 9.5, 11.22, -0.16, colors.recess);
    if (tier > 0) gallery(out, F, tier);
    if (tier < 2) return;
    const center = F.length / 2;
    opening(out, F, center, 4.1, 1.04, 2.25, {
      head: 'round',
      glassSlot: 'timber',
      frameSlot: 'trim',
      glass: colors.recess,
      frame: colors.dressed,
      frameWidth: 0.18,
      frameDepth: 0.16,
      sill: true,
    });
    if (tier > 2)
      for (let j = 0; j < 5; j++) {
        const u = 0.9 + (j * (F.length - 1.8)) / 4,
          y = 2.48 + ((i * 11 + j * 5) % 7) * 0.19;
        face(out, 'timber', F, u, u + 0.11, y, y + 0.16, 0.009, colors.recess);
      }
  });
  for (const [i, ring] of turrets.entries()) {
    const low = bottom(String(35184780433538 + i));
    solid(out, 'wall', ring, low, 13.87, colors.wall);
    solid(out, 'trim', expanded(ring, 1.025), 13.5, 13.85, colors.dressed);
    cone(out, 'shingles', expanded(ring, 1.06), 13.85, 18.05, [colors.shingleGray]);
    if (tier < 2) continue;
    ringWalls(ring, (F, j) => {
      if ((j + i) % 3 !== 0 || F.length < 0.65) return;
      const center = F.length / 2;
      face(
        out,
        'timber',
        F,
        center - 0.09,
        center + 0.09,
        6.75 + (j % 2),
        7.61 + (j % 2),
        0.012,
        colors.recess,
      );
      if (tier > 2)
        fbox(
          out,
          'trim',
          F,
          center - 0.18,
          center + 0.18,
          6.62 + (j % 2),
          6.75 + (j % 2),
          -0.08,
          0.12,
          colors.dressed,
        );
    });
  }
  ringWalls(drum, (F, i) => bellWall(out, F, i, tier));
  cone(out, 'clay', expanded(drum, 1.065), 20.03, 29.42, colors.roof);
  const [x, z] = average(drum);
  if (tier > 0) {
    abox(out, 'iron', [x - 0.042, 29.34, z - 0.042], [x + 0.042, 30.63, z + 0.042], colors.metal);
    abox(out, 'iron', [x - 0.34, 30.38, z - 0.038], [x + 0.31, 30.46, z + 0.038], colors.metal);
  }
  const lowAnnex = bottom('35184780433537');
  solid(out, 'wall', annex, lowAnnex, 4.6, colors.wall, true);
  const [a, , , d, e, f] = annex;
  const ridgeA = [(a[0] + f[0]) / 2, (a[1] + f[1]) / 2];
  const ridgeB = [(d[0] + e[0]) / 2, (d[1] + e[1]) / 2];
  const width = Math.max(
    Math.hypot(a[0] - f[0], a[1] - f[1]),
    Math.hypot(d[0] - e[0], d[1] - e[1]),
  );
  gableRoof(out, 'clay', ridgeA, ridgeB, width, 4.69, 6.13, colors.annex, {
    overhang: 0.22,
    endSlot: 'wall',
    endColor: colors.wall,
  });
  if (tier > 1)
    ringWalls(annex, (F, i) => {
      if (F.length > 4)
        opening(out, F, F.length * 0.58, i % 2 ? 0.35 : 2.4, 0.68, 1.16, {
          glassSlot: 'timber',
          frameSlot: 'trim',
          glass: colors.recess,
          frame: colors.dressed,
          frameWidth: 0.11,
        });
    });
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
