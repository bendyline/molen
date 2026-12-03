import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.63 },
  steel: { slot: 'trim', graph: 'metal_stainless', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.89 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.95 },
};
const C = {
  brick: rgb('a78a72'),
  glaze: rgb('657980'),
  roof: rgb('bfc1b7'),
  frame: rgb('aab0a8'),
  base: rgb('a9a396'),
};
const g = site.grade;
const quad = (out, w, a, b, y, h, depth, color) =>
  quad4(
    out,
    'steel',
    w.P(a, y, depth),
    w.P(b, y, depth),
    w.P(b, h, depth),
    w.P(a, h, depth),
    color,
  );

function cladding(out, ring, detail, inward = false) {
  const r = inward ? outwardRing(ring).reverse() : outwardRing(ring);
  for (const [i, p] of r.entries()) {
    const f = wallFace(p, r[(i + 1) % r.length]),
      l = f.length;
    if (l < (detail ? 2.2 : 5.8)) continue;
    const gallery = i % 4 === 1 || inward;
    const h = gallery ? 5.61 : 5.18,
      y = gallery ? 1.27 : 3.79;
    if (!gallery && i % 5 === 2 && l < 8.21) continue;
    const a = Math.min(0.74, l * 0.12),
      b = l - a;
    glassWall(
      out,
      'glass',
      [f.P(a, g + y, 0.023), f.P(b, g + y, 0.023), f.P(b, g + h, 0.023), f.P(a, g + h, 0.023)],
      gallery ? 2.31 : 1.84,
      gallery ? 2.36 : 1.12,
      C.glaze,
    );
    quad(out, f, 0.016, l - 0.016, g + 6.03, g + 6.44, 0.055, C.frame);
    if (detail) quad(out, f, a, b, g + y - 0.079, g + y + 0.026, 0.051, C.frame);
    if (detail > 1) {
      const n = Math.max(1, Math.floor((b - a) / 2.33));
      for (let j = 0; j <= n; j++) {
        const u = a + ((b - a) * j) / n;
        fbox(
          out,
          'steel',
          f,
          u - 0.051,
          u + 0.051,
          g + y - 0.025,
          g + h + 0.035,
          -0.056,
          0.092,
          C.frame,
        );
      }
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const outline = detail
    ? site.outline
    : site.outline.filter(
        (_, i, a) =>
          Math.hypot(a[i][0] - a[(i + 1) % a.length][0], a[i][1] - a[(i + 1) % a.length][1]) > 1.45,
      );
  const holes = site.courts;
  if (detail) extrude(out, 'footing', outline, site.foundation, g + 0.85, C.base, { holes });
  extrude(out, 'brick', outline, detail ? g + 0.79 : site.foundation, g + 6.45, C.brick, {
    holes,
    topSlot: 'roof',
    topColor: C.roof,
  });
  cladding(out, outline, detail);
  for (const court of holes) cladding(out, court, detail, true);
  for (const [i, panel] of site.panels.entries()) {
    if (!detail && i % 3 === 2) continue;
    const h = g + site.top - (i % 3) * 0.37;
    extrude(out, 'roof', panel, g + 6.43, h, C.roof);
    if (detail) {
      const p = outwardRing(panel);
      for (const [j, a] of p.entries()) {
        const f = wallFace(a, p[(j + 1) % p.length]);
        if (f.length > 3.17)
          glassWall(
            out,
            'glass',
            [
              f.P(0.18, g + 6.85, 0.021),
              f.P(f.length - 0.18, g + 6.85, 0.021),
              f.P(f.length - 0.18, h - 0.14, 0.021),
              f.P(0.18, h - 0.14, 0.021),
            ],
            2.67,
            0.9,
            C.glaze,
          );
      }
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
