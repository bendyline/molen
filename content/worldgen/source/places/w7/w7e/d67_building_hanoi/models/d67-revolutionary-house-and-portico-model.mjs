import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plinth: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
  column: { slot: 'trim', graph: 'stone_travertine', roughness: 0.87 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.63 },
};
const C = {
  plinth: rgb('7f7b6e'),
  wall: rgb('bebeb0'),
  roof: rgb('4e7779'),
  trim: rgb('64878a'),
  column: rgb('94745b'),
  glass: rgb('474f50'),
};
const { u, v, W, D, grade } = site;
const F = facade(site.origin, site.axis);
const rectangle = (u0, d0, u1, d1) =>
  [
    [u0, d0],
    [u1, d0],
    [u1, d1],
    [u0, d1],
  ].map(([x, z]) => {
    const [X, , Z] = F.P(x, 0, z);
    return [X, Z];
  });
const y = (h) => grade + h;

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'plinth', site.outline, y(-0.75), y(0.78), C.plinth);
  extrude(out, 'wall', site.core, y(0.78), y(3.72), C.wall);
  extrude(out, 'roof', site.outline, y(3.68), y(4.48), C.roof, {
    topSlot: 'roof',
    topColor: C.trim,
  });
  for (const x of [-W * 0.46, -W * 0.153, W * 0.153, W * 0.46]) {
    const square = rectangle(u + x - 0.135, v - D + 0.51, u + x + 0.135, v - D + 0.79);
    extrude(out, 'column', square, y(0.78), y(3.71), C.column);
  }
  const steps = detail ? 6 : 4;
  for (let i = 1; i <= steps; i++) {
    const near = v - D - 0.1 - (steps - i) * 0.28;
    extrude(
      out,
      'plinth',
      rectangle(u - 2.3, near, u + 2.3, near + 0.28),
      y(-0.39),
      y((0.78 * i) / steps),
      C.plinth,
    );
  }
  const roof = outwardRing(site.outline);
  for (const [i, p] of roof.entries()) {
    const side = wallFace(p, roof[(i + 1) % roof.length]);
    fbox(out, 'roof', side, 0, side.length, y(3.85), y(3.98), 0, 0.085, C.trim);
  }
  if (detail) {
    const walls = outwardRing(site.core);
    for (const [i, p] of walls.entries()) {
      const W = wallFace(p, walls[(i + 1) % walls.length]);
      const rows = Math.max(2, Math.round(W.length / 4.12));
      for (let k = 0; k < rows; k++) {
        const mid = ((k + 0.5) * W.length) / rows;
        opening(out, W, mid, y(1.19), 1.64, 1.91, {
          d: 0.053,
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'column',
          frame: C.trim,
          frameWidth: 0.115,
          frameDepth: 0.08,
          sill: detail > 1,
        });
      }
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
