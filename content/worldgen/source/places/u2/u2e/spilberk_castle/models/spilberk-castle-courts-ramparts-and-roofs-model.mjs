import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.97 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  paving: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.95 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.69 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.92 },
};
const y = site.grade;
const C = {
  wall: rgb('e0d4b8'),
  stone: rgb('a49985'),
  brick: rgb('9d6552'),
  dark: rgb('595648'),
  glass: rgb('5e6258'),
  clay: rgb('ac624a'),
  trim: rgb('cdbfa2'),
  shingle: rgb('775c49'),
};
const top = y + 14.7;
/** The roof's eaves along the castle's own axes: its walls without their small jogs. */
const eaves = [
  [-44.48, -38.33],
  [57.2, -38.33],
  [57.2, -28.1],
  [63.87, -28.1],
  [65.63, 1.82],
  [63.01, 2.2],
  [64.48, 25.22],
  [-26.79, 24.41],
  [-33.09, -27.98],
  [-43.57, -27.43],
];
/** The same for the two courts, by their corners in the site's plan. */
const courtEaves = [
  [0, 1, 4, 6, 7],
  [0, 1, 2, 3, 5, 7],
].map((corners, i) => corners.map((k) => site.courts[i][k]));
/** A ring moved to one side by `depth`, corner for corner. */
function beside(ring, depth) {
  const normals = ring.map((a, i) => {
    const b = ring[(i + 1) % ring.length],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
  });
  return ring.map((p, i) => {
    const m = normals[(i + ring.length - 1) % ring.length],
      n = normals[i],
      reach = depth / (1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * reach, p[1] + (m[1] + n[1]) * reach];
  });
}
/** Every wing rises from both its walls at one pitch, with hips and valleys at the corners. */
function roof(out) {
  const half = 4.95,
    low = top + 0.15,
    high = top + 4.52;
  const outer = eaves.map(([u, v]) => [
    site.origin[0] + u * site.axis[0] + v * site.cross[0],
    site.origin[1] + u * site.axis[1] + v * site.cross[1],
  ]);
  // Outer walls one way round and courts the other, so that the roof lies on the same side of both.
  const rings = [outwardRing(outer).reverse(), ...courtEaves.map((r) => outwardRing(r))];
  const ridges = rings.map((r) => beside(r, half));
  for (const [k, ring] of rings.entries())
    for (const [i, a] of ring.entries()) {
      const j = (i + 1) % ring.length,
        [b, c, d] = [ring[j], ridges[k][j], ridges[k][i]];
      quad4(
        out,
        'clay',
        [a[0], low, a[1]],
        [d[0], high, d[1]],
        [c[0], high, c[1]],
        [b[0], low, b[1]],
        C.clay,
      );
    }
  const [ridge, ...openings] = ridges;
  if (!out.addCap('clay', 'metric:uv', ridge, openings, () => high, [0, 1, 0], (p) => p, C.clay))
    throw new Error('Špilberk roof triangulation failed');
}
function facade(out, r, base, head, detail, inside) {
  if (!detail) return;
  for (const [i, p] of r.entries()) {
    const W = wallFace(p, r[(i + 1) % r.length]),
      count = Math.max(1, Math.round(W.length / 3.96));
    if (W.length < 2.3) continue;
    for (let j = 0; j < count; j++) {
      const u = ((j + 0.5) * W.length) / count;
      for (let h = base + 2.21; h + 1.8 < head - 0.53; h += 3.59) {
        const width = Math.min(1.23, (W.length / count) * 0.62);
        if (detail === 1 || (inside && detail === 2)) {
          quad4(
            out,
            'glass',
            W.P(u - width / 2, h, 0.035),
            W.P(u + width / 2, h, 0.035),
            W.P(u + width / 2, h + 1.72, 0.035),
            W.P(u - width / 2, h + 1.72, 0.035),
            C.glass,
          );
        } else
          opening(out, W, u, h, width, 1.75, {
            d: 0.039,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.118,
            frameDepth: 0.085,
            sill: detail === 3,
            mullions: detail === 3 ? 1 : 0,
          });
      }
    }
  }
}
function ramparts(out, detail) {
  for (const w of detail ? site.walls : site.walls.slice(0, 2)) {
    for (let i = 1; i < w.points.length; i++) {
      const W = wallFace(w.points[i - 1], w.points[i]),
        a = w.grades[i - 1],
        b = w.grades[i],
        h = w.height;
      const l = W.length;
      if (l < 0.12) continue;
      quad4(
        out,
        'brick',
        W.P(0, a - 1.08, 0.11),
        W.P(l, b - 1.08, 0.11),
        W.P(l, b + h, 0),
        W.P(0, a + h, 0),
        C.brick,
      );
      quad4(
        out,
        'brick',
        W.P(l, b - 1.08, -1.47),
        W.P(0, a - 1.08, -1.47),
        W.P(0, a + h, -1.47),
        W.P(l, b + h, -1.47),
        C.brick,
      );
      quad4(
        out,
        'stone',
        W.P(0, a + h, 0),
        W.P(l, b + h, 0),
        W.P(l, b + h, -1.47),
        W.P(0, a + h, -1.47),
        C.trim,
      );
      if (detail > 1)
        quad4(
          out,
          'stone',
          W.P(0, a + h - 0.25, 0.028),
          W.P(l, b + h - 0.25, 0.028),
          W.P(l, b + h + 0.07, 0.028),
          W.P(0, a + h + 0.07, 0.028),
          C.trim,
        );
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output),
    outer = outwardRing(site.main);
  extrude(out, 'stone', outer, site.foundation, y + 1.08, C.stone, {
    holes: site.courts,
    top: false,
  });
  extrude(out, 'wall', outer, y + 1.08, top, C.wall, {
    holes: site.courts,
    topSlot: 'paving',
    topColor: C.stone,
  });
  if (detail) {
    ribbon(out, 'trim', outer, top - 0.28, top + 0.15, C.trim, { offset: 0.13 });
    for (const h of site.courts) facade(out, outwardRing(h).reverse(), y + 1.08, top, detail, true);
  }
  roof(out);
  facade(out, outer, y + 1.08, top, detail, false);
  for (const p of site.wings) {
    const head = p.grade + p.height,
      r = outwardRing(p.ring);
    extrude(out, 'wall', r, p.grade - 0.79, head, C.wall, {
      topSlot: p.height < 5.4 ? 'paving' : 'clay',
      topColor: p.height < 5.4 ? C.stone : C.clay,
    });
    if (p.height > 20 && detail)
      ribbon(out, 'trim', r, head - 0.9, head + 0.16, C.trim, { offset: 0.22 });
    facade(out, r, p.grade, head, detail === 3 ? 2 : detail, false);
  }
  extrude(out, 'stone', site.bridge, site.bridgeGrade - 0.46, site.bridgeGrade, C.stone);
  if (detail)
    ribbon(out, 'trim', site.bridge, site.bridgeGrade + 0.61, site.bridgeGrade + 0.95, C.trim, {
      offset: 0.09,
    });
  ramparts(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['paving'], grade: -26, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['paving'], grade: -26, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'], grade: -26, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'], grade: -26 });
export const buildMaster = buildCloseup;
