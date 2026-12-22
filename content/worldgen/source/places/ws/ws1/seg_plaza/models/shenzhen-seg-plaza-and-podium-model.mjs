import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  panes: { slot: 'window', graph: 'window_grid', roughness: 0.57 },
  glazed: { slot: 'window', graph: 'storefront', roughness: 0.63 },
  band: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.73 },
  panels: { slot: 'wall', graph: 'metal_painted', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.95 },
};
const y = site.grade;
const C = {
  glass: rgb('6d8899'),
  dark: rgb('3f5564'),
  blue: rgb('6f8798'),
  silver: rgb('b0b8bb'),
  roof: rgb('8c9191'),
  gray: rgb('a6a39e'),
};

function panel(out, W, slot, a, b, lo, hi, d, color) {
  glassWall(
    out,
    slot,
    [W.P(a, lo, d), W.P(b, lo, d), W.P(b, hi, d), W.P(a, hi, d)],
    2.59,
    3.62,
    color,
  );
}
function podium(out, detail) {
  const top = y + site.podiumTop;
  extrude(out, 'panels', site.outline, site.foundation, top, C.blue, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const ring = outwardRing(site.outline);
  extrude(out, 'stone', ring, site.foundation, y + 2.21, C.gray, { top: false });
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 3) continue;
    panel(out, W, 'glazed', 0.08, W.length - 0.08, y + 6.1, top - 2.83, 0.03, C.glass);
    fbox(out, 'band', W, 0.085, W.length - 0.085, top - 2.82, top - 2.12, -0.014, 0.135, C.silver);
    if (detail > 1) {
      for (const h of [9.7, 13.28, 16.86, 21.86, 25.34, 29.45]) {
        fbox(out, 'band', W, 0.15, W.length - 0.15, y + h, y + h + 0.13, 0.032, 0.116, C.silver);
      }
    }
  }
}
function shell(out, detail) {
  const tower = outwardRing(site.tower),
    base = y + site.podiumTop - 0.019,
    top = y + site.top;
  for (const [i, p] of tower.entries()) {
    const W = wallFace(p, tower[(i + 1) % tower.length]),
      u = W.length;
    const intervals = [
      [base, y + 263.9],
      [y + 266.6, y + 280.1],
      [y + 283.1, top - 2.84],
    ];
    for (const [lo, hi] of intervals) {
      panel(out, W, 'panes', 0.015, u - 0.015, lo, hi, 0.016, C.glass);
      if (!detail) continue;
      panel(out, W, 'glazed', u * 0.41, u * 0.59, lo, hi, 0.04, C.dark);
      if (detail > 1) {
        for (const a of [u * 0.39, u * 0.59])
          quad4(
            out,
            'band',
            W.P(a, lo, 0.055),
            W.P(a + 0.1, lo, 0.055),
            W.P(a + 0.1, hi, 0.055),
            W.P(a, hi, 0.055),
            C.silver,
          );
      }
    }
  }
  extrude(out, 'panels', tower, base, top, C.dark, { topSlot: 'roof', topColor: C.roof });
  for (const [lo, hi] of [
    [263.85, 266.68],
    [280.02, 283.16],
    [288.7, 291.58],
  ]) {
    ribbon(out, 'band', tower, y + lo, y + hi, C.silver, { offset: 0.18 });
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  podium(out, detail);
  shell(out, detail);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
