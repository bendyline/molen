import { openArcade } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  cityWallBuilders,
  surfaces as wallSurfaces,
} from '../../../../../structure-catalog/derbent-city-wall-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  ...wallSurfaces,
  void: { slot: 'door', localRef: 'deep-masonry-shadow', roughness: 0.94 },
};
const masonry = rgb('b5ad9a'),
  core = rgb('a59c86'),
  trim = rgb('c6bdab'),
  shadow = rgb('5e5649');
const circuit = cityWallBuilders(site);

function arch(out, gate, detail) {
  const { origin, axis, grade: y, width, limits } = gate;
  const F = facade(origin, axis),
    depth = 3.22;
  const h = width / 2 + 0.49,
    spring = y + 2.42;
  const top = y + 5.46;
  const [x, , z] = F.P(0, 0, depth * 0.5);
  const W = facade([x, z], axis);
  openArcade(
    out,
    { ...W, length: h * 2 },
    {
      count: 1,
      start: -h,
      end: h,
      bottom: y - 1.62,
      top,
      spring,
      depth,
      openRatio: width / (4 * h),
      steps: [5, 8, 12, 16][detail],
      slot: 'ashlar',
      color: trim,
    },
  );
  if (limits[0] < -h) fbox(out, 'rubble', W, limits[0], -h, y - 1.63, y + 4.28, -depth, 0.12, core);
  if (limits[1] > h) fbox(out, 'rubble', W, h, limits[1], y - 1.63, y + 3.88, -depth, 0.12, core);
  for (let i = 0; i < (detail === 0 ? 3 : 8); i++) {
    const n = detail === 0 ? 3 : 8;
    const b = (2 * h) / n,
      u = -h + i * b;
    const ht = [0.67, 0.25, 0.45, 0.8, 0.68, 0.22, 0.53, 0.4][i];
    fbox(out, 'rubble', W, u, u + b - 0.041, top - 0.081, top + ht, -depth * 0.71, -0.06, core);
  }
}

function brokenWall(out, W, foot, crest, detail, side) {
  const thickness = [2.28, 1.88, 2.31, 1.74][side];
  const heights = [
    [0.52, 0.59, 0.66, 0.64, 0.88, 0.97, 0.92, 1, 0.86, 0.82, 0.75, 0.64, 0.49],
    [0.44, 0.48, 0.58, 0.55, 0.59, 0.64, 0.69, 0.62, 0.61, 0.57, 0.6, 0.58, 0.64],
    [0.81, 0.87, 0.94, 0.91, 0.68, 0.7, 0.59, 0.48, 0.6, 0.54, 0.58, 0.51, 0.44],
    [0.49, 0.58, 0.56, 0.67, 0.73, 0.7, 0.61, 0.65, 0.71, 0.76, 0.84, 0.77, 0.81],
  ][side];
  const height = (h) => foot + (crest - foot) * h;
  const stride = detail === 0 ? 4 : detail === 1 ? 2 : 1;
  const top = heights.filter((_, i) => i % stride === 0);
  const n = top.length - 1;
  const vertex = (i, back = false) =>
    W.P((W.length * i) / n, height(top[i]) - (back ? 0.19 : 0), back ? -thickness : 0);
  for (let i = 0; i < n; i++) {
    const a = vertex(i),
      b = vertex(i + 1),
      c = vertex(i + 1, true),
      d = vertex(i, true);
    const u = (W.length * i) / n,
      v = (W.length * (i + 1)) / n;
    quad4(out, 'rubble', W.P(u, foot), W.P(v, foot), b, a, i % 2 ? masonry : core);
    quad4(out, 'rubble', W.P(v, foot, -thickness), W.P(u, foot, -thickness), d, c, core);
    tri(out, 'rubble', a, b, c, masonry);
    tri(out, 'rubble', a, c, d, masonry);
    if (detail > 1) {
      const mid = (u + v) / 2;
      const y = Math.min(a[1], b[1]) - 0.34;
      const half = Math.min(0.54, (v - u) * 0.36);
      fbox(
        out,
        'sandstone',
        W,
        mid - half,
        mid + half,
        y - 0.44,
        y + 0.07,
        -0.19,
        0.093 + 0.072 * (i % 3),
        i % 2 ? trim : masonry,
      );
    }
  }
  const a = vertex(0),
    b = vertex(0, true),
    c = vertex(n),
    d = vertex(n, true);
  quad4(out, 'rubble', W.P(0, foot, -thickness), W.P(0, foot), a, b, core);
  quad4(out, 'rubble', W.P(W.length, foot), W.P(W.length, foot, -thickness), d, c, core);
  if (detail && side !== 1)
    for (const factor of [0.22, 0.71]) {
      opening(out, W, W.length * factor, foot + 3.47, 0.37, 1.24, {
        head: 'round',
        d: 0.026,
        frameWidth: 0,
        glassSlot: 'void',
        glass: shadow,
        sill: false,
      });
    }
}

function keep(out, detail) {
  const { ring, grade, peak } = site.keep;
  const outline = outwardRing(ring);
  for (const [i, a] of outline.entries()) {
    const W = wallFace(a, outline[(i + 1) % outline.length]);
    brokenWall(out, W, grade - 1.5, grade + peak, detail, i);
    const p = (h, d, u) => W.P(u, h, d);
    if (detail > 1 && i % 2 === 0) {
      const start = 0.15,
        end = W.length * 0.13;
      quad4(
        out,
        'rubble',
        p(grade + 0.24, 0.62, start),
        p(grade + 0.24, 0.62, end),
        p(grade + 5.22, 0, end),
        p(grade + 5.82, 0, start),
        core,
      );
    }
  }
}

function build(output, level, detail) {
  circuit[level](output);
  const out = withFootprintCaps(output);
  arch(out, site.gate, detail);
  keep(out, detail);
}
export const buildSkyline = layered(
  outward((out) => build(out, 'buildSkyline', 0), { grade: -28 }),
);
export const buildDistrict = layered(
  outward((out) => build(out, 'buildDistrict', 1), { grade: -28 }),
);
export const buildStreet = layered(outward((out) => build(out, 'buildStreet', 2), { grade: -28 }));
export const buildCloseup = layered(
  outward((out) => build(out, 'buildCloseup', 3), { grade: -28 }),
);
export const buildMaster = buildCloseup;
