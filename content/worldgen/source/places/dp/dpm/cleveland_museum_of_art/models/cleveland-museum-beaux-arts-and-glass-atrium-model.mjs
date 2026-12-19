import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.88 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.77 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.71 },
};
const marble = rgb('dedacd'),
  ivory = rgb('c6c3b8'),
  granite = rgb('a6a6a1'),
  graphite = rgb('535d60');
const blue = rgb('637c88'),
  lead = rgb('687d84'),
  dark = rgb('394e57'),
  shadow = rgb('6d716e');
const [oldHeight, modernHeight] = [site.historicRoof.eave, site.grade + 16.89];
const dot = (p, o, a) => (p[0] - o[0]) * a[0] + (p[1] - o[1]) * a[1];
const add = ([x, z], [u, v], k) => [x + k * u, z + k * v];
const pos = (F, u, v) => add(add(F.origin, F.axis, u), F.cross, v);
const rect = (F, u0, v0, u1, v1) => [
  pos(F, u0, v0),
  pos(F, u1, v0),
  pos(F, u1, v1),
  pos(F, u0, v1),
];
const xyz = ([x, z], y) => [Math.fround(x), Math.fround(y), Math.fround(z)];

function roof(out, r) {
  const { a, b, l, h, ridge, eave, peak, origin, axis, cross } = r;
  const height = (p) => {
    const u = dot(p, origin, axis),
      v = dot(p, origin, cross);
    return (
      eave +
      (peak - eave) *
        Math.max(
          0,
          Math.min(
            1,
            1 - Math.abs(v - ridge) / ((h - l) * 0.5),
            Math.min(u - a, b - u) / ((b - a) * 0.14),
          ),
        )
    );
  };
  for (const [ring, ...holes] of r.cells)
    out.addCap('roof', 'metric:uv', ring, holes, height, [0, 1, 0], (p) => p, lead);
}

function historic(out, detail) {
  extrude(out, 'wall', site.historic, site.foundation, oldHeight, marble);
  roof(out, site.historicRoof);
  const ring = outwardRing(site.historic);
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    if (f.length < 3.1) continue;
    fbox(out, 'base', f, 0, f.length, site.foundation, site.grade + 3.16, -0.1, 0.14, granite);
    fbox(out, 'trim', f, 0, f.length, oldHeight - 0.87, oldHeight - 0.15, -0.12, 0.36, marble);
    if (!detail || f.length < 11) continue;
    for (let j = 0, n = Math.round(f.length / (detail > 1 ? 4.9 : 8.2)); j < n; j++) {
      const u = (f.length * (j + 0.5)) / n;
      opening(out, f, u, site.grade + 4.1, 1.55, 3.05, {
        frame: ivory,
        glass: graphite,
        frameWidth: 0.153,
        frameDepth: 0.16,
        mullions: detail > 1 ? 2 : 0,
      });
    }
  }
  const { portico, entryY } = site;
  const f = facade(portico.position, portico.axis);
  const start = site.grade + 0.15,
    end = entryY;
  const steps = detail > 1 ? 14 : detail ? 7 : 2;
  for (let i = 0; i < steps; i++) {
    const far = 11.7 - (i * 7.13) / steps;
    fbox(
      out,
      'base',
      f,
      -10.5,
      10.5,
      site.foundation,
      start + ((end - start) * (i + 1)) / steps,
      far - 7.13 / steps,
      far,
      granite,
    );
  }
  fbox(out, 'trim', f, -11.3, 11.3, site.foundation, end, -0.92, 4.63, marble);
  const cap = oldHeight - 0.83,
    shaft = cap - 1.27;
  for (const i of [-3, -1, 1, 3]) {
    const u = i * 2.7,
      c = add(add(portico.position, portico.axis, u), portico.cross, 3.74);
    fbox(out, 'trim', f, u - 0.92, u + 0.92, end - 0.03, end + 0.58, 2.87, 4.57, marble);
    tower(out, 'trim', c, 0.69, detail > 1 ? 14 : 8, end + 0.45, shaft - 0.01, marble);
    fbox(out, 'trim', f, u - 0.89, u + 0.89, shaft - 0.26, shaft + 0.15, 2.87, 4.57, ivory);
  }
  fbox(out, 'trim', f, -10.45, 10.45, shaft + 0.11, cap, -1.1, 4.71, marble);
  tri(out, 'trim', f.P(-11.11, cap, 4.66), f.P(11.11, cap, 4.66), f.P(0, cap + 3.15, 4.66), marble);
  tri(out, 'trim', f.P(11.11, cap, -1.1), f.P(-11.11, cap, -1.1), f.P(0, cap + 3.15, -1.1), marble);
  quad4(
    out,
    'roof',
    f.P(-11.11, cap, 4.66),
    f.P(0, cap + 3.15, 4.66),
    f.P(0, cap + 3.15, -1.1),
    f.P(-11.11, cap, -1.1),
    lead,
  );
  quad4(
    out,
    'roof',
    f.P(0, cap + 3.15, 4.66),
    f.P(11.11, cap, 4.66),
    f.P(11.11, cap, -1.1),
    f.P(0, cap + 3.15, -1.1),
    lead,
  );
}

function atrium(out, detail) {
  const r = site.atriumRoof;
  const [a, b] = r.au,
    [l, h] = r.av;
  const base = site.grade + 16.1;
  // Segment the shallow barrel across the native atrium ring.
  const crown = (p) => {
    const z = (dot(p, r.origin, r.cross) - (l + h) * 0.5) / ((h - l) * 0.5);
    return base + 6.15 * Math.sqrt(Math.max(0, 1 - z * z));
  };
  for (const [i, [ring, ...holes]] of r.cells.entries())
    out.addCap(
      'glass',
      'metric:uv',
      ring,
      holes,
      crown,
      [0, 1, 0],
      (p) => p,
      i % 3 === 0 ? blue : dark,
    );
  // The walls turn where the vault does, so the two ends are closed up to its curve.
  const joints = r.cells.flat(2);
  const ring = outwardRing(site.atrium).flatMap((p, i, all) => {
    const q = all[(i + 1) % all.length],
      length = Math.hypot(q[0] - p[0], q[1] - p[1]),
      along = q.map((v, k) => (v - p[k]) / length);
    const cuts = joints
      .filter((j) => Math.abs(dot(j, p, [-along[1], along[0]])) < 0.01)
      .map((j) => dot(j, p, along))
      .filter((t) => t > 0.05 && t < length - 0.05)
      .sort((c, d) => c - d)
      .filter((t, k, sorted) => k === 0 || t - sorted[k - 1] > 0.05);
    return [p, ...cuts.map((t) => add(p, along, t))];
  });
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    quad4(
      out,
      'glass',
      xyz(p, site.foundation),
      xyz(q, site.foundation),
      xyz(q, crown(q)),
      xyz(p, crown(p)),
      dark,
    );
  }
  if (!detail) return;
  for (let i = 1, n = detail > 1 ? 19 : 10; i < n; i++) {
    const u = a + ((b - a) * i) / n;
    for (let j = 0; j < 10; j++) {
      const v = l + ((h - l) * j) / 10,
        w = l + ((h - l) * (j + 1)) / 10;
      const pts = [
        pos(r, u - 0.092, v + 0.62),
        pos(r, u + 0.092, v + 0.62),
        pos(r, u + 0.092, w - 0.62),
        pos(r, u - 0.092, w - 0.62),
      ];
      if (pts.some((p) => !inside(site.atrium, p))) continue;
      quad4(
        out,
        'trim',
        ...pts
          .slice()
          .reverse()
          .map((p) => xyz(p, crown(p) + 0.14)),
        marble,
      );
    }
  }
}

function inside(ring, [x, z]) {
  let crossed = false;
  for (const [i, [a, b]] of ring.entries()) {
    const [c, d] = ring[(i + 1) % ring.length];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) crossed = !crossed;
  }
  return crossed;
}

function modern(out, detail) {
  for (const [ring, ...holes] of site.modern) {
    extrude(out, 'concrete', ring, site.foundation, modernHeight, ivory, {
      holes,
      topSlot: 'roof',
      topColor: granite,
    });
  }
  const f = site.atriumRoof;
  const [a, b] = f.au,
    [l] = f.av;
  for (const u of [a + 4, b - 4]) {
    const r = rect(f, u - 4.2, l - 10.9, u + 4.2, l - 2.7);
    extrude(out, 'concrete', r, modernHeight - 0.12, site.grade + site.top, ivory, {
      topSlot: 'roof',
      topColor: granite,
    });
  }
  if (!detail) return;
  const ring = outwardRing(site.outline);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      wall = wallFace(p, q);
    if (wall.length < 4.5 || inside(site.historic, wall.origin)) continue;
    const u0 = 0.08,
      u1 = wall.length - 0.08;
    if (dot(p, f.origin, f.cross) < l - 10 && dot(q, f.origin, f.cross) < l - 10) {
      for (let j = 0; j < 5; j++) {
        const y = site.grade + 2.12 + j * 2.39;
        fbox(out, 'base', wall, u0, u1, y, y + 0.55, -0.019, 0.081, shadow);
      }
    } else {
      fbox(out, 'glass', wall, u0, u1, site.grade + 4.01, site.grade + 6.39, -0.02, 0.068, blue);
      fbox(out, 'trim', wall, u0, u1, modernHeight - 0.62, modernHeight + 0.02, -0.12, 0.15, ivory);
    }
  }
}

function build(mesh, detail) {
  const out = withFootprintCaps(mesh);
  historic(out, detail);
  modern(out, detail);
  atrium(out, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -7 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -7 });
export const buildMaster = buildCloseup;
