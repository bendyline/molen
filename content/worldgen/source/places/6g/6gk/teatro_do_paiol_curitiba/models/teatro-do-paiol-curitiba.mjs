import {
  abox,
  facade,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.39 },
};
const ochre = rgb('bc9268');
const pale = rgb('c4a17b');
const rock = rgb('a59c8d');
const corner = rgb('d0b693');
const roof = rgb('777c76');
const shade = rgb('554f46');
const glazing = rgb('5f665c');
const pt = (y, r, angle) => [Math.cos(angle) * r, y, Math.sin(angle) * r];

function course(out, slot, n, y0, y1, r0, r1, colors, cap = false) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    quad4(
      out,
      slot,
      pt(y0, r0, a),
      pt(y1, r1, a),
      pt(y1, r1, b),
      pt(y0, r0, b),
      colors[i % colors.length],
    );
    if (cap) tri(out, slot, [0, y1, 0], pt(y1, r1, b), pt(y1, r1, a), colors[0]);
  }
}
function make(out, detail) {
  const count = detail === 0 ? 20 : detail === 1 ? 35 : 60;
  const box = (s, x0, y0, z0, x1, y1, z1, c) => abox(out, s, [x0, y0, z0], [x1, y1, z1], c);
  course(out, 'base', count, 0, 0.54, 12.01, 11.9, [rock], true);
  course(out, 'wall', count, 0.53, 7.73, 11.54, 11.5, [ochre, ochre, pale, ochre]);
  course(out, 'stone', count, 0.56, 1.16, 11.61, 11.57, [rock]);
  course(out, 'stone', count, 7.17, 7.57, 11.6, 11.67, [pale]);
  course(out, 'wall', count, 7.55, 8.21, 11.62, 11.54, [ochre]);
  course(out, 'roof', count, 7.77, 8.65, 10.92, 7.94, [roof], true);

  const teeth = detail === 0 ? 12 : 22;
  for (let i = 0; i < teeth; i++) {
    const a = (2 * Math.PI * (i + 0.24)) / teeth,
      b = (2 * Math.PI * (i + 0.76)) / teeth;
    const lo = 8.16,
      hi = 9.04,
      inner = 10.59,
      outer = 11.56;
    const A = pt(lo, outer, a),
      B = pt(lo, outer, b),
      C = pt(hi, outer, a),
      D = pt(hi, outer, b);
    const E = pt(lo, inner, a),
      F = pt(lo, inner, b),
      G = pt(hi, inner, a),
      H = pt(hi, inner, b);
    quad4(out, 'wall', A, C, D, B, ochre);
    quad4(out, 'wall', F, H, G, E, pale);
    quad4(out, 'stone', C, G, H, D, corner);
    quad4(out, 'wall', E, G, C, A, pale);
    quad4(out, 'wall', B, D, H, F, pale);
  }
  const portal = facade([0, 11.51], [1, 0]);
  opening(out, portal, 0, 0.49, 3.35, 5.89, {
    head: 'round',
    d: 0.064,
    glassSlot: 'glass',
    frameSlot: 'stone',
    frameWidth: 0.27,
    frameDepth: 0.22,
    glass: shade,
    frame: corner,
    sill: false,
  });
  box('base', -2.18, 0, 11.12, 2.18, 0.33, 17.53, rock);
  box('stone', -1.98, 0.32, 11.47, 1.98, 0.51, 13, pale);
  box('stone', -1.93, 0.48, 11.56, 1.93, 0.62, 12.4, corner);
  box('stone', -0.065, 0.51, 11.56, 0.065, 4.91, 11.68, rock);
  for (const k of [-3, -2, -1, 1, 2, 3, 4, 5, 6]) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 10;
    const r = 11.49,
      nx = Math.cos(a),
      nz = Math.sin(a);
    const F = facade([nx * r, nz * r], [nz, -nx]);
    opening(out, F, 0, 2.36, 1.45, 3.8, {
      head: 'round',
      d: 0.086,
      glassSlot: 'glass',
      frameSlot: 'stone',
      frameWidth: detail === 0 ? 0 : 0.14,
      frameDepth: 0.19,
      glass: glazing,
      frame: corner,
      sill: false,
    });
    if (detail > 1) {
      const y = 3.83;
      quad4(
        out,
        'stone',
        F.P(-0.66, y, 0.094),
        F.P(0.66, y, 0.094),
        F.P(0.66, y + 0.069, 0.094),
        F.P(-0.66, y + 0.069, 0.094),
        rock,
      );
    }
  }
}
export const buildSkyline = outward((out) => make(out, 0));
export const buildDistrict = outward((out) => make(out, 1));
export const buildMaster = outward((out) => make(out, 2));
