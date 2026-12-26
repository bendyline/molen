import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.41, metallic: 0.22 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.28 },
  screen: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.64, metallic: 0.24 },
  deck: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
};
const C = {
  glass: rgb('6f939e'),
  pale: rgb('a3b5b7'),
  bands: rgb('bccbca'),
  roof: rgb('838b89'),
  crown: rgb('c8d1cf'),
  lobby: rgb('66828c'),
  mullion: rgb('8e9da2'),
  grille: rgb('778085'),
  deck: rgb('a09e92'),
};
const g = (h) => site.grade + h;
const shaft = site.parts[0];
const roof = site.parts.slice(1, 5);
const plants = site.parts.slice(5);
const pitch = 4.19;

function glazed(out, W, a, b, lo, hi, offset, columns, rows, color) {
  const p = (u, h) => W.P(u, g(h), offset);
  out.addQuad(
    'glazing',
    'metric:uv',
    [p(a, lo), p(b, lo), p(b, hi), p(a, hi)],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, 0],
      [columns, 0],
      [columns, rows],
      [0, rows],
    ],
    color,
  );
}

function officeShaft(out, mesh, detail) {
  extrude(mesh, 'deck', shaft.ring, site.foundation, g(0.35), C.deck);
  for (const [i, W] of courtyardWalls(shaft.ring).entries()) {
    const L = W.length;
    const bays = Math.max(0.6, L / 2.66);
    const regular = L > 10;
    const tint = i % 4 === 2 ? C.pale : C.glass;
    const entry = regular && W.normal[0] * site.cross[0] + W.normal[1] * site.cross[1] > 0.7;
    glazed(out, W, 0, L, 8.15, shaft.hi - 0.08, -0.012, bays, (shaft.hi - 8.15) / pitch, tint);
    glazed(out, W, 0, L, 0.35, 8.15, entry ? -0.34 : -0.054, bays, 1.87, C.lobby);
    fbox(out, 'metal', W, 0, L, g(7.86), g(8.55), -0.372, 0.17, C.bands);
    const stride = detail >= 2 ? 1 : detail ? 4 : 11;
    for (let k = 0; k < 42; k += stride) {
      const h = 8.37 + k * pitch;
      fbox(out, 'metal', W, 0, L, g(h), g(h + (detail ? 0.43 : 0.49)), -0.08, 0.093, C.bands);
    }
    if (detail && regular) {
      const n = Math.round(bays);
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * L) / n;
        fbox(out, 'metal', W, u - 0.077, u + 0.077, g(0.31), g(8.28), -0.38, 0.086, C.mullion);
      }
      if (entry) entryBay(out, W, L, detail);
    }
  }
  extrude(mesh, 'deck', shaft.ring, g(shaft.hi - 0.13), g(shaft.hi), C.roof);
}

function entryBay(out, W, length, detail) {
  const u = length * 0.51;
  const d = detail > 1 ? 2.23 : 1.87;
  fbox(out, 'metal', W, u - 6.4, u + 6.4, g(5.57), g(5.88), -0.31, d, C.mullion, { bottom: true });
  for (const sign of [-1, 1]) {
    const a = u + sign * 3.49;
    fbox(out, 'metal', W, a - 0.14, a + 0.14, g(0.19), g(5.75), d - 0.53, d - 0.24, C.mullion);
    glazed(out, W, a - 1.89, a + 1.89, 0.38, 4.52, 0.04, 2, 1, C.glass);
    if (detail > 2) {
      for (const b of [a - 1.77, a, a + 1.77])
        fbox(out, 'metal', W, b - 0.055, b + 0.055, g(0.37), g(4.57), 0.025, 0.129, C.mullion);
    }
  }
  fbox(out, 'deck', W, u - 6.9, u + 6.9, site.foundation, g(0.35), -0.055, 3.3, C.deck);
}

function top(out, mesh, detail) {
  for (const part of roof) {
    extrude(mesh, 'screen', part.ring, g(part.lo), g(part.hi), C.crown);
    if (!detail) continue;
    const W = courtyardWalls(part.ring).reduce((a, b) => (a.length >= b.length ? a : b));
    const bands = detail > 1 ? 4 : 2;
    for (let i = 0; i < bands; i++) {
      const h = part.lo + ((part.hi - part.lo) * (i + 0.53)) / bands;
      fbox(out, 'metal', W, 0.2, W.length - 0.2, g(h), g(h + 0.17), -0.033, 0.094, C.bands);
    }
  }
  for (const part of plants) {
    extrude(mesh, 'screen', part.ring, g(part.lo), g(part.hi), C.grille, {
      topSlot: 'deck',
      topColor: C.roof,
    });
    if (detail < 2) continue;
    for (const W of courtyardWalls(part.ring)) {
      for (let i = 0; i < 5; i++) {
        const h = part.lo + ((part.hi - part.lo) * (i + 0.7)) / 6;
        fbox(out, 'metal', W, 0.19, W.length - 0.19, g(h), g(h + 0.12), -0.027, 0.07, C.mullion);
      }
      if (detail > 2) {
        const sections = Math.ceil(W.length / 2.86);
        for (let i = 1; i < sections; i++) {
          const u = (W.length * i) / sections;
          fbox(
            out,
            'metal',
            W,
            u - 0.043,
            u + 0.043,
            g(part.lo + 0.13),
            g(part.hi - 0.1),
            -0.024,
            0.097,
            C.grille,
          );
        }
      }
    }
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  officeShaft(out, mesh, detail);
  top(out, mesh, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
