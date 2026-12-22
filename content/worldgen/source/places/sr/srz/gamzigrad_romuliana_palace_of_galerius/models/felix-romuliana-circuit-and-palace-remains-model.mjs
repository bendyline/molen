import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_drywall', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
};
const C = { pale: rgb('b3a48c'), dark: rgb('988970'), top: rgb('a69a7e'), brick: rgb('a17458') };
function battlement(out, point, detail) {
  const {
    center: [x, z],
    r,
    h,
    grade: g,
  } = point;
  const n = detail === 0 ? 7 : detail === 1 ? 12 : detail === 2 ? 18 : 24;
  const P = (i, a, y) => [
    x + a * Math.cos((2 * Math.PI * i) / n),
    y,
    z + a * Math.sin((2 * Math.PI * i) / n),
  ];
  for (let i = 0; i < n; i++) {
    const y = g + h - (detail ? ((i * 17) % 5) * h * 0.033 : 0),
      Y = g + h - (detail ? (((i + 1) * 17) % 5) * h * 0.033 : 0);
    const e = r * 0.84,
      b = r * 0.59;
    const a0 = P(i, r, g - 1.2),
      b0 = P(i + 1, r, g - 1.2),
      a1 = P(i, e, y),
      b1 = P(i + 1, e, Y);
    quad4(out, 'wall', b0, a0, a1, b1, C.pale);
    if (detail) {
      const p = P(i, b, y),
        q = P(i + 1, b, Y);
      quad4(out, 'trim', a1, p, q, b1, C.top);
      quad4(out, 'wall', P(i, b, g - 0.3), P(i + 1, b, g - 0.3), q, p, C.dark);
    }
    if (detail >= 2) {
      const edge = h * 0.41;
      quad4(
        out,
        'brick',
        P(i, r * 0.946 + 0.013, g + edge),
        P(i + 1, r * 0.946 + 0.013, g + edge),
        P(i + 1, r * 0.935 + 0.013, g + edge + 0.19),
        P(i, r * 0.935 + 0.013, g + edge + 0.19),
        C.brick,
      );
    }
  }
}
function segment(out, a, b, g0, g1, h, w, detail) {
  const F = wallFace(a, b),
    l = F.length;
  if (l < 0.12) return;
  const low0 = g0 - 0.55,
    low1 = g1 - 0.55,
    high0 = g0 + h,
    high1 = g1 + h;
  quad4(
    out,
    'wall',
    F.P(0, low0, 0.083),
    F.P(l, low1, 0.083),
    F.P(l, high1),
    F.P(0, high0),
    C.pale,
  );
  if (detail) {
    quad4(
      out,
      'stone',
      F.P(l, low1, -w),
      F.P(0, low0, -w),
      F.P(0, high0, -w),
      F.P(l, high1, -w),
      C.dark,
    );
    quad4(out, 'trim', F.P(0, high0), F.P(l, high1), F.P(l, high1, -w), F.P(0, high0, -w), C.top);
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const s of site.segments) segment(out, s.a, s.b, ...s.base, s.height, 1.2, detail);
  for (const t of site.towers) battlement(out, t, detail);
  for (const w of detail ? site.walls : site.walls.filter((w) => w.points.length >= 4)) {
    for (let i = 1; i < w.points.length; i++)
      segment(
        out,
        w.points[i - 1],
        w.points[i],
        w.grades[i - 1],
        w.grades[i],
        w.height,
        w.width,
        detail,
      );
  }
  extrude(out, 'stone', outwardRing(site.traces), site.grade - 0.42, site.grade + 0.41, C.dark);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
