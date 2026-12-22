import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  clear: { slot: 'window', graph: 'window_grid', roughness: 0.55 },
  frit: { slot: 'window', graph: 'glass_frit_triangular', roughness: 0.63 },
  metal: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.73 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.93 },
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.91 },
};
const Y = site.grade;
const T = [rgb('638993'), rgb('80a1a5'), rgb('486882'), rgb('627b8c'), rgb('a2afb2')];
const dark = rgb('343f50'),
  silver = rgb('a4b3b9'),
  roof = rgb('697e87');

function roofAt(slab, [x, z]) {
  if (!slab.rise) return Y + slab.height;
  const [a, b] = slab.direction;
  const [low, high] = slab.range;
  const u = Math.max(0, Math.min(1, (a * x + b * z - low) / (high - low)));
  const factor = slab.roof === 'round' ? Math.sqrt(1 - (2 * u - 1) ** 2) : 1 - u;
  return Y + slab.height - slab.rise * (1 - factor);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'stone', site.outline, site.foundation, Y + 5.9, rgb('8d8271'), {
    topSlot: 'roof',
    topColor: roof,
  });
  for (const slab of site.slabs) {
    const ring = outwardRing(slab.ring);
    const roofY = (p) => roofAt(slab, p);
    for (const [i, p] of ring.entries()) {
      const face = wallFace(p, ring[(i + 1) % ring.length]);
      const n =
        detail === 0
          ? 1
          : Math.max(
              1,
              Math.min(detail === 1 ? 4 : 12, Math.round(face.length / (detail === 3 ? 2.1 : 3.7))),
            );
      for (let j = 0; j < n; j++) {
        const a = (face.length * j) / n,
          b = (face.length * (j + 1)) / n;
        const pass = (u, v) => face.P(u, v, 0);
        const capAt = (u) => {
          const [x, , z] = pass(u, 0);
          return roofY([x, z]);
        };
        const endA = capAt(a),
          endB = capAt(b);
        const color = j % 7 === 2 ? dark : T[(slab.id + i + j * 2) % T.length];
        glassWall(
          out,
          j % 7 === 2 ? 'frit' : 'clear',
          [pass(a, Y + 5.9), pass(b, Y + 5.9), pass(b, endB), pass(a, endA)],
          2.16,
          3.81,
          color,
        );
        if (detail < 2 || j === 0) continue;
        const D = (u, y) => face.P(u, y, 0.028);
        quad4(
          out,
          'metal',
          D(a, Y + 5.9),
          D(a + 0.095, Y + 5.9),
          D(a + 0.095, endA - 0.085),
          D(a, endA - 0.085),
          silver,
        );
      }
    }
    if (
      !out.addCap(
        slab.rise ? 'clear' : 'roof',
        'metric:uv',
        ring,
        [],
        roofY,
        [0, 1, 0],
        (p) => p,
        slab.rise ? T[1] : roof,
      )
    ) {
      throw new Error('One57 roof fails to triangulate: ' + slab.id);
    }
  }
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
