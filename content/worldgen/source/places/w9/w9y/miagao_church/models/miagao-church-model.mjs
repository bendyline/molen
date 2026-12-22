/**
 * Miagao Church: the shared Philippine baroque church builder draws the towers, the carved front and
 * the nave behind it; the broad block across the rear of the mapped outline is drawn here.
 *
 * The nave runs between the towers and has a roof of its own, with its ridge on the middle of the
 * front. One roof over the whole mapped outline put the ridge, and with it the front and its door,
 * 4.5 m off the middle between the towers and half behind a wall, and left the rear gable open.
 */
import { readFileSync } from 'node:fs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/philippine-baroque-church-geometry.mjs';

const controls = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const { nave } = controls;
const [northTower, southTower] = controls.towers;
/** The church builder's adobe, limestone, shutters and roof red. */
const adobe = rgb('a68065'),
  trim = rgb('bfaa8e'),
  shutter = rgb('554941'),
  red = rgb('ac6357');

/** Meters along the church, front to rear, and across it. */
const along = ([x, z]) =>
  (x - nave.origin[0]) * nave.axis[0] + (z - nave.origin[1]) * nave.axis[1];
const across = ([x, z]) =>
  (x - nave.origin[0]) * nave.cross[0] + (z - nave.origin[1]) * nave.cross[1];
const point = (u, v) =>
  [0, 1].map((k) => nave.origin[k] + nave.axis[k] * u + nave.cross[k] * v);

/** A ring with a corner wherever it passes under a ridge, so its walls can rise to the roof. */
function underRidge(ring, ridge) {
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % ring.length],
      t = (ridge - across(p)) / (across(q) - across(p));
    return t > 0.001 && t < 0.999 ? [p, p.map((v, k) => v + (q[k] - v) * t)] : [p];
  });
}
/** The two halves of a ring that crosses its ridge twice, for the two slopes of the roof. */
function slopes(ring, ridge) {
  const onRidge = ring.flatMap((p, i) => (Math.abs(across(p) - ridge) < 1e-6 ? [i] : []));
  const [a, b] = onRidge;
  return [ring.slice(a, b + 1), [...ring.slice(b), ...ring.slice(0, a + 1)]];
}

// Corners of the mapped outline, by what stands there.
const corner = (x, z) =>
  nave.ring.reduce((best, p) =>
    Math.hypot(p[0] - x, p[1] - z) < Math.hypot(best[0] - x, best[1] - z) ? p : best,
  );
const rearSouth = corner(-29.43, 17.17),
  rearNorth = corner(-9.33, 27.89);
const naveSouth = corner(8.15, -19.33),
  naveNorth = corner(21.6, -2.16);
// The front stands back between the towers, where the outline has the portal. The church builder puts
// its gable there, 1.42 m behind the first corner of the outline; the nave begins behind the gable.
const gable = nave.a + 1.42,
  portal = gable + 0.49;
// Beside the towers the nave's walls stand a little inside them: the towers draw in on their way up.
const inset = 0.3;
const inner = {
  south: across(southTower.foot[3]) + inset,
  north: across(northTower.foot[0]) - inset,
};
const behind = {
  south: along(southTower.foot[3]) - inset,
  north: along(northTower.foot[0]) - inset,
};
const middle = (across(naveSouth) + across(naveNorth)) / 2,
  half = Math.abs(across(naveSouth) - across(naveNorth)) / 2;
const junction = point(along(rearSouth), across(naveNorth));
const body = underRidge(
  [
    rearSouth,
    naveSouth,
    point(behind.south, across(naveSouth)),
    point(behind.south, inner.south),
    point(portal, inner.south),
    point(portal, inner.north),
    point(behind.north, inner.north),
    point(behind.north, across(naveNorth)),
    naveNorth,
    junction,
  ],
  middle,
);
const church = {
  ...controls,
  nave: {
    ...nave,
    ring: body,
    foot: body,
    wallPolys: [[body]],
    ridge: middle,
    l: middle - half,
    h: middle + half,
    cells: slopes(body, middle).map((ring) => [ring]),
  },
};

const rear = underRidge(
  [
    corner(-57.35, 15.86),
    corner(-43.63, 2.55),
    rearSouth,
    junction,
    rearNorth,
    corner(-1.43, 36.02),
    corner(-20.13, 54.18),
  ],
  nave.ridge,
);
/** The block across the rear: one broad gable roof, its long rear wall with a row of windows. */
function rearBlock(mesh, detail) {
  const out = withFootprintCaps(mesh);
  const { bottom, eave, peak, ridge, l, h } = nave;
  const height = (p) =>
    eave + Math.max(0, 1 - Math.abs(across(p) - ridge) / ((h - l) / 2)) * (peak - eave);
  extrude(out, 'wall', rear, bottom, eave, adobe, { top: false });
  for (const ring of slopes(rear, ridge))
    out.addCap('roof', 'metric:uv', ring, [], height, [0, 1, 0], (p) => p, red);
  const walls = outwardRing(rear);
  for (const [i, p] of walls.entries()) {
    const q = walls[(i + 1) % walls.length],
      f = wallFace(p, q),
      [a, b] = [height(p), height(q)];
    if (b > eave + 1e-4)
      tri(out, 'wall', f.P(0, eave), f.P(f.length, eave), f.P(f.length, b), adobe);
    if (a > eave + 1e-4) tri(out, 'wall', f.P(0, eave), f.P(f.length, b), f.P(0, a), adobe);
  }
  if (!detail) return;
  const ring = outwardRing(rear.filter((p) => Math.abs(across(p) - ridge) > 1e-6));
  const low = bottom + 0.6;
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    if (f.length < 5.4) continue;
    const count = Math.max(1, Math.round(f.length / (detail === 1 ? 8.8 : 6.5)));
    fbox(out, 'trim', f, 0.035, f.length - 0.035, eave - 0.63, eave - 0.21, -0.18, 0.22, trim);
    for (let j = 0; j < count; j++)
      opening(
        out,
        f,
        (f.length * (j + 0.5)) / count,
        low + (eave - low) * 0.34,
        Math.min(1.56, (f.length / count) * 0.35),
        Math.max(2.2, Math.min(3.8, (eave - low) * 0.34)),
        {
          head: 'round',
          frame: trim,
          glass: shutter,
          frameWidth: detail > 1 ? 0.14 : 0,
          frameDepth: 0.16,
          sill: detail > 1,
          mullions: detail > 1 ? 1 : 0,
        },
      );
  }
}
/** The carved tree's leaves on the far side of its trunk: the church builder draws them facing in. */
function leaves(out, detail) {
  if (!detail) return;
  const f = facade(point(gable, middle), nave.cross),
    stem = nave.eave + 0.21;
  for (let i = 1; i < 5; i++) {
    const y = stem + i * 0.95;
    tri(
      out,
      'trim',
      f.P(0, y, 0.71),
      f.P(0, y + 0.28, 0.71),
      f.P(0.55 * i - 4.05, y - 0.72, 0.71),
      trim,
    );
  }
}
function build(out, detail) {
  buildChurch(out, church, detail);
  leaves(out, detail);
  rearBlock(out, detail);
}

export { surfaces };
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
export const buildMaster = buildCloseup;
