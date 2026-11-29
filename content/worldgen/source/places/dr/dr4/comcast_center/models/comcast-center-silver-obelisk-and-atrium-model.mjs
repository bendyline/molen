import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glazedLoft } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.49 },
  lowGlass: { slot: 'window', graph: 'window_grid', roughness: 0.58 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.64 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
};
const C = {
  silver: rgb('b8c1c2'),
  glass: rgb('74868e'),
  shade: rgb('677981'),
  atrium: rgb('536b75'),
  concrete: rgb('b3aa9c'),
  roof: rgb('8b918b'),
  grille: rgb('393f40'),
};
const g = site.grade;

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const base = g + 0.52;
  extrude(out, 'base', site.outline, site.foundation, base, C.concrete);
  for (const [i, p] of site.volume.entries()) {
    const tower = i < 5;
    const upper = g + p.top;
    const scale = i > 0 && i < 5 ? 0.82 : 1;
    const levels = tower
      ? [[base - 0.035], [g + 194.36], [upper, scale, scale]]
      : [[Math.max(base, g + p.bottom - 0.17)], [upper]];
    const glass = tower ? 'glass' : 'lowGlass';
    const style = {
      slot: glass,
      frame: 'trim',
      colors: tower ? [C.glass, C.shade, C.glass] : [C.atrium],
      frameColor: C.silver,
      bay: tower ? 1.96 : 2.46,
      floor: tower ? 4.37 : 3.87,
    };
    // Keep the inner shoulder edge anchored to the main shaft as its outer face tapers.
    const direction = p.center.map((value, j) => value - site.center[j]);
    const length = Math.hypot(...direction);
    const axis = direction.map((value) => value / (length || 1));
    const inner = Math.min(
      ...p.ring.map((point) => point.reduce((sum, x, j) => sum + (x - p.center[j]) * axis[j], 0)),
    );
    const pivot = scale === 1 ? p.center : p.center.map((value, j) => value + axis[j] * inner);
    const top = glazedLoft(out, p.ring, pivot, levels, style, detail);
    if (
      !out.addCap(
        'roof',
        'metric:uv',
        top,
        [],
        () => upper,
        [0, 1, 0],
        (q) => q,
        C.roof,
      )
    )
      throw new Error('Comcast Center roof could not be triangulated');
    const rim = outwardRing(top);
    for (const [j, a] of rim.entries()) {
      const f = wallFace(a, rim[(j + 1) % rim.length]);
      if (f.length < 2.45) continue;
      if (i === 0 && f.length > 13) {
        const middle = f.length * 0.5;
        const half = f.length * 0.31;
        fbox(
          out,
          'trim',
          f,
          middle - half,
          middle + half,
          upper - 8.54,
          upper - 4.99,
          0.08,
          0.25,
          C.grille,
        );
      } else if (detail && i >= 5) {
        fbox(
          out,
          'trim',
          f,
          0.01,
          f.length - 0.01,
          upper - 0.48,
          upper - 0.12,
          -0.07,
          0.16,
          C.silver,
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
