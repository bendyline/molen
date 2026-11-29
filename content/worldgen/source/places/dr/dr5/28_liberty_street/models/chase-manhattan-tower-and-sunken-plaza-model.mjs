import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.41, metallic: 0.18 },
  aluminium: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.29 },
  screen: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.72 },
  plaza: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.94 },
  rock: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.99 },
};
const C = {
  glass: rgb('71888e'),
  glassShade: rgb('55676d'),
  light: rgb('bac2bf'),
  mullion: rgb('7a8688'),
  spandrel: rgb('414849'),
  screen: rgb('686e6f'),
  plaza: rgb('b9af9e'),
  limestone: rgb('b7b6ad'),
  roof: rgb('949891'),
  weir: rgb('757770'),
  rock: rgb('6d716b'),
};
const Y = (h) => site.grade + h;

function glass(out, W, lo, hi, d, repeat, color) {
  const length = W.length;
  const along = Math.round(length / 2.4);
  out.addQuad(
    'glass',
    'metric:uv',
    [W.P(0, Y(lo), d), W.P(length, Y(lo), d), W.P(length, Y(hi), d), W.P(0, Y(hi), d)],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, 0],
      [along, 0],
      [along, repeat],
      [0, repeat],
    ],
    color,
  );
}

function tower(out, mesh, detail) {
  const ring = site.body;
  const low = site.heightBase;
  const high = site.top - 9.65;
  const pitch = (high - low) / 57;
  const full = courtyardWalls(ring);
  for (const [i, W] of full.entries()) {
    const { length } = W;
    const long = length > 50;
    const shade = i % 2 === 0 ? C.glass : C.glassShade;
    glass(out, W, low, high, -0.008, 57, shade);
    glass(out, W, 0.36, low, -1.65, 2.15, C.glassShade);
    fbox(out, 'aluminium', W, 0, length, Y(low - 0.7), Y(low + 0.31), -1.66, 0.08, C.light, {
      bottom: true,
    });
    const stride = detail >= 2 ? 1 : detail ? 4 : 10;
    for (let k = 0; k < 57; k += stride) {
      const h = low + k * pitch + 0.17;
      fbox(out, 'screen', W, 0, length, Y(h), Y(h + 0.88), -0.021, 0.08, C.spandrel);
    }
    if (detail) {
      const count = long ? 35 : 13;
      for (let k = 0; k < count; k++) {
        const u = ((k + 0.5) * length) / count;
        fbox(
          out,
          'aluminium',
          W,
          u - 0.079,
          u + 0.079,
          Y(0.35),
          Y(low - 0.47),
          -1.682,
          -1.53,
          C.mullion,
        );
        if (detail > 1)
          fbox(
            out,
            'aluminium',
            W,
            u - 0.073,
            u + 0.073,
            Y(low),
            Y(high),
            -0.023,
            0.064,
            C.mullion,
          );
      }
      if (detail > 2) {
        for (const h of [2.19, 3.59, 7.83, 10.56])
          fbox(
            out,
            'aluminium',
            W,
            0.062,
            length - 0.062,
            Y(h),
            Y(h + 0.118),
            -1.662,
            -1.487,
            C.mullion,
          );
      }
    }
    fbox(out, 'screen', W, 0, length, Y(high - 0.12), Y(site.top), -0.91, -0.04, C.screen);
    if (detail) {
      const n = detail > 1 ? 8 : 3;
      for (let k = 0; k <= n; k++) {
        const h = high + 0.37 + ((site.top - high - 0.94) * k) / n;
        fbox(out, 'aluminium', W, 0, length, Y(h), Y(h + 0.15), -0.09, 0.038, C.mullion);
      }
    }
  }
  for (const { ring: column } of site.columns) {
    extrude(mesh, 'aluminium', column, Y(-0.26), Y(site.top), C.light);
  }
  extrude(mesh, 'roof', ring, Y(site.top - 0.19), Y(site.top), C.roof);
}

function forecourt(out, mesh, detail) {
  const { garden } = site;
  extrude(mesh, 'plaza', site.plaza, site.foundation, Y(0.015), C.plaza, { holes: [garden.ring] });
  extrude(mesh, 'plaza', garden.ring, site.foundation + 0.11, garden.base, C.limestone);
  if (!detail) return;
  const walls = courtyardWalls(garden.ring);
  const xs = garden.ring.map((p) => p[0]);
  const zs = garden.ring.map((p) => p[1]);
  const x = (Math.min(...xs) + Math.max(...xs)) * 0.5;
  const z = (Math.min(...zs) + Math.max(...zs)) * 0.5;
  for (const W of walls) {
    fbox(out, 'aluminium', W, -0.021, W.length + 0.021, Y(0.02), Y(0.19), -0.19, 0.12, C.light);
    if (detail > 1) {
      fbox(out, 'aluminium', W, 0, W.length, Y(0.93), Y(1.014), -0.046, 0.052, C.mullion);
      const u = W.length * 0.5;
      fbox(out, 'aluminium', W, u - 0.045, u + 0.045, Y(0.083), Y(0.968), -0.048, 0.047, C.mullion);
    }
  }
  const r = Math.min(Math.max(...xs) - x, Math.max(...zs) - z) - 0.81;
  lathe(
    out,
    'roof',
    [x, z],
    [
      [garden.base - 0.068, r, r],
      [garden.base + 0.092, r, r],
    ],
    22,
    C.weir,
  );
  for (const [j, [dx, dz, scale]] of [
    [-2.41, 1.34, 1.06],
    [1.47, 2.42, 0.83],
    [2.08, -1.95, 0.69],
    [-1.4, -2.38, 0.94],
  ].entries()) {
    const h = garden.base + 0.09;
    lathe(
      out,
      'rock',
      [x + dx, z + dz],
      [
        [h, scale * 0.91, scale * 0.58],
        [h + scale * 0.39, scale, scale * 0.62],
        [h + scale * 0.74, scale * 0.38, scale * 0.41],
        [h + scale * 0.82, 0, 0],
      ],
      5 + (j % 3),
      C.rock,
      {
        rotation: j * 0.64,
      },
    );
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  forecourt(out, mesh, detail);
  tower(out, mesh, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
