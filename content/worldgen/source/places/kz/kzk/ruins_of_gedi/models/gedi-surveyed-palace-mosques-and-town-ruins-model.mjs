import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  pale: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
};
const colors = {
  palace: rgb('ac9c81'),
  town: rgb('a0957c'),
  'great-mosque': rgb('b6a88d'),
  'small-mosque': rgb('ab9b81'),
  'surviving-walls': rgb('a79a80'),
};
const darker = rgb('958a75'),
  pale = rgb('baad91');
const y = (f, u, height, d) => f.P(u, height, d).map(Math.fround);
const lodRuns = site.runs.slice().sort((a, b) => b.length - a.length);

function wall(out, r, detail) {
  const first = r.points[0],
    last = r.points.at(-1);
  const chord = Math.hypot(last[0] - first[0], last[1] - first[1]);
  const pts =
    detail < 2 && !r.way && r.points.length > 2 && chord > r.length * 0.63
      ? [first, last]
      : r.points;
  const H = r.width * 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, z, base, top] = pts[i],
      [X, Z, nextBase, nextTop] = pts[i + 1];
    const f = wallFace([x, z], [X, Z]),
      B = f.length;
    if (B < 0.078) continue;
    const a = y(f, 0, base, H),
      b = y(f, B, nextBase, H),
      A = y(f, 0, base, -H),
      C = y(f, B, nextBase, -H);
    const p = y(f, 0, top, H),
      q = y(f, B, nextTop, H),
      P = y(f, 0, top, -H),
      Q = y(f, B, nextTop, -H);
    const slot = r.region === 'town' || r.region === 'surviving-walls' ? 'rubble' : 'wall';
    const tone = colors[r.region];
    quad4(out, slot, a, b, q, p, tone);
    quad4(out, slot, C, A, P, Q, tone);
    quad4(out, 'pale', p, q, Q, P, r.region === 'town' ? darker : pale);
    if (i === 0) quad4(out, slot, A, a, p, P, tone);
    if (i === pts.length - 2) quad4(out, slot, b, C, Q, q, tone);
  }
}

function well(out, p, detail) {
  const n = detail > 1 ? 18 : 8;
  const circle = (radius) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [p.center[0] + radius * Math.cos(a), p.center[1] + radius * Math.sin(a)];
    });
  const ring = circle(p.radius),
    hole = circle(p.radius - (0.42 + (detail > 1 ? 0.05 : 0)));
  extrude(out, 'wall', ring, p.base, p.base + p.height, pale, { holes: [hole], topSlot: 'pale' });
  if (detail)
    extrude(out, 'rubble', circle(p.radius + 0.12), p.base - 0.16, p.base + 0.24, darker, {
      holes: [hole],
      topSlot: 'pale',
    });
}

function build(mesh, detail) {
  const out = withFootprintCaps(mesh);
  const n = [66, 251, 704, lodRuns.length][detail];
  for (const r of lodRuns.slice(0, n)) wall(out, r, detail);
  for (const r of site.ruling) wall(out, r, Math.max(1, detail));
  for (const p of site.landmarks) well(out, p, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
