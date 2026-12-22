import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  post: { slot: 'trim', graph: 'metal_painted', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.87 },
  trace: { slot: 'wall', graph: 'brick_longformat', roughness: 0.98 },
};
const C = {
  soil: rgb('ab9376'),
  steel: rgb('434f4e'),
  roof: [rgb('638c8b'), rgb('739088')],
  edge: rgb('7d8c80'),
  trace: [rgb('9e7a5e'), rgb('a38463'), rgb('95755d')],
};
const p3 = (p, y) => [p[0], y, p[1]];
const y = site.grade;

function shelter(out, roof, detail) {
  const { ring, extent, slices, posts, traces, level, origin, axis } = roof;
  const [a, b] = extent[0];
  const center = (a + b) * 0.5;
  const t = (p) => p.reduce((n, v, i) => n + (v - origin[i]) * axis[i], 0);
  const crown = (p) =>
    y + level + 1.08 * (1 - Math.min(1, Math.abs(t(p) - center) / ((b - a) * 0.5)));
  for (const [face, ...holes] of detail > 1 ? roof.openSlices : slices) {
    if (
      !out.addCap('roof', 'metric:uv', face, holes, crown, [0, 1, 0], (p) => p, C.roof[roof.index])
    )
      throw new Error('A shelter canopy did not triangulate');
    if (
      !out.addCap(
        'roof',
        'metric:uv',
        face,
        holes,
        (p) => crown(p) - 0.05,
        [0, -1, 0],
        (p) => p,
        C.roof[roof.index],
      )
    )
      throw new Error('A shelter soffit did not triangulate');
  }
  const outer = outwardRing(ring);
  for (const [i, A] of outer.entries()) {
    const B = outer[(i + 1) % outer.length];
    const k0 = crown(A),
      k1 = crown(B);
    const W = wallFace(A, B);
    if (W.length < 0.1) continue;
    const z0 = p3(A, k0 - 0.11),
      z1 = p3(B, k1 - 0.11),
      h1 = p3(B, k1 + 0.02),
      h0 = p3(A, k0 + 0.02);
    tri(out, 'post', z0, z1, h1, C.edge);
    tri(out, 'post', z0, h1, h0, C.edge);
  }
  extrude(out, 'soil', ring, y - 1.65, y - 0.86, C.soil);
  const hold = detail === 0 ? 5 : detail === 1 ? 2 : 1;
  for (const [i, p] of posts.entries()) {
    if (i % hold) continue;
    const W = facade(p, axis);
    fbox(out, 'post', W, -0.083, 0.083, y - 1.12, crown(p) - 0.018, -0.084, 0.084, C.steel);
  }
  if (detail > 0)
    for (const [i, trace] of traces.entries()) {
      if (detail === 1 && i % 2) continue;
      const top = (i % 3) * 0.07 - 0.56;
      extrude(out, 'trace', trace, y - 0.87, y + top, C.trace[i % 3]);
    }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, normal, uv, color) {
      // Clipping a roof opening can leave collinear triangles along the canopy edge.
      if (Math.hypot(...normal) < 0.999) return;
      output.addTriangle(slot, ref, points, normal, uv, color);
    },
  });
  for (const roof of site.roofs) shelter(out, roof, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
