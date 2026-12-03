import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.49 },
  steel: { slot: 'trim', graph: 'metal_stainless', roughness: 0.68 },
  red: { slot: 'wall', graph: 'metal_painted', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.9 },
};
const C = {
  glass: rgb('4b626c'),
  steel: rgb('ccd0c8'),
  red: rgb('a24c3b'),
  roof: { red: rgb('a96255'), blue: rgb('637785') },
};

function tower(out, t, detail) {
  const ring = outwardRing(t.slab);
  const g = t.grade;
  const loft = (p, y) => [p[0] + (t.shift[0] * y) / t.top, g + y, p[1] + (t.shift[1] * y) / t.top];
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length],
      W = wallFace(p, q);
    const length = W.length;
    const point = (u, h, d) =>
      loft(
        p.map((x, i) => x + W.along[i] * u + W.normal[i] * d),
        h,
      );
    glassWall(
      out,
      'glass',
      [point(0, -0.52, 0), point(length, -0.52, 0), point(length, t.top, 0), point(0, t.top, 0)],
      2.08,
      4.25,
      C.glass,
    );
    const brace = (slot, a, b, width, color) => {
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      const L = Math.hypot(dx, dy),
        w = width * 0.5;
      const du = (dy / L) * w,
        dh = (-dx / L) * w;
      const depth = slot === 'red' ? 0.055 : 0.092;
      const corners = [
        point(a[0] + du, a[1] + dh, depth),
        point(b[0] + du, b[1] + dh, depth),
        point(b[0] - du, b[1] - dh, depth),
        point(a[0] - du, a[1] - dh, depth),
      ];
      tri(out, slot, corners[0], corners[1], corners[2], color);
      tri(out, slot, corners[0], corners[2], corners[3], color);
    };
    brace('steel', [0.78, 0], [0.78, t.top], 1.46, C.steel);
    brace('steel', [length - 0.78, 0], [length - 0.78, t.top], 1.46, C.steel);
    brace('steel', [1.3, 2.7], [length - 1.3, t.top - 2.89], 1.69, C.steel);
    brace('steel', [length - 1.3, 2.7], [1.3, t.top - 2.89], 1.69, C.steel);
    for (const y of [1.07, 35.52, 77.18, t.top - 0.76])
      brace('steel', [0.72, y], [length - 0.72, y], 1.36, C.steel);
    if (detail) {
      for (const y of [16.9, 53.2, 93.52, 106.12])
        brace('red', [2.03, y], [length - 2.03, y], 0.25, C.red);
      for (const x of [length * 0.24, length * 0.5, length * 0.76])
        brace('red', [x, 1.2], [x, t.top - 0.83], 0.28, C.red);
    }
  }
  const cap = ring.map((p) => {
    const [x, , z] = loft(p, t.top);
    return [x, z];
  });
  if (
    !out.addCap(
      'roof',
      'metric:uv',
      cap,
      [],
      () => g + t.top,
      [0, 1, 0],
      (p) => p,
      C.roof[t.tone],
    )
  )
    throw new Error('The leaning building roof failed to triangulate');
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const t of site.towers) tower(out, t, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
