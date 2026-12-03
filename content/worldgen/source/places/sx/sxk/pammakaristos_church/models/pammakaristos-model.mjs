import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  rgb,
  ribbon,
  tower,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const C = {
  brick: rgb('a37964'),
  dark: rgb('876653'),
  stone: rgb('c3b193'),
  pale: rgb('b3aa96'),
  lead: rgb('7d817d'),
  tile: rgb('93755c'),
  glass: rgb('5d6360'),
  light: rgb('746458'),
};
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const y = (h) => site.grade + h;
const layers = (points) => points.map(([h, r]) => [y(h), r, r]);
const concentric = (center, r, n, a) =>
  Array.from({ length: n }, (_, i) => [
    center[0] + r * Math.cos(a + (i * 2 * Math.PI) / n),
    center[1] + r * Math.sin(a + (i * 2 * Math.PI) / n),
  ]);

function window(out, W, u, b, width, height, d, slot = 'stone') {
  opening(out, W, u, y(b), width, height, {
    head: 'round',
    glass: C.glass,
    frame: C[slot],
    frameSlot: slot,
    frameWidth: d > 1 ? 0.105 : 0,
    frameDepth: 0.122,
    d: 0.078,
    mullions: d > 1 ? 1 : 0,
    transoms: d === 3 ? 3 : 0,
    sill: d > 1,
  });
}

function rhythm(out, ring, eave, bottom, d, rich = false) {
  if (!d) return;
  for (const b of [bottom + 0.08, bottom + 1.21, eave - 0.56, eave - 0.22])
    ribbon(out, 'stone', ring, y(b), y(b + 0.12), C.stone, {
      offset: 0.041,
      minLength: 0.88,
      inset: 0.04,
    });
  for (const W of courtyardWalls(ring)) {
    if (W.length < 1.57) continue;
    const count = Math.max(1, Math.round(W.length / (rich ? 3.0 : 4.21)));
    for (let i = 0; i < count; i++) {
      const span = W.length / count,
        u = (i + 0.5) * span;
      const height = eave - bottom - (rich ? 0.88 : 1.46);
      if (d > 1 && span > 2.06) {
        opening(out, W, u, y(bottom + 0.035), span * 0.82, height, {
          head: 'round',
          glass: C.dark,
          glassSlot: 'brick',
          frame: C.brick,
          frameSlot: 'brick',
          frameWidth: d === 3 ? 0.178 : 0,
          frameDepth: 0.085,
          d: 0.049,
          transoms: 0,
          sill: false,
        });
        if (rich && d === 3) {
          for (const a of [-1, 1]) {
            const x = u + a * span * 0.423;
            fbox(
              out,
              'stone',
              W,
              x - 0.052,
              x + 0.052,
              y(bottom + 0.09),
              y(eave - 0.54),
              -0.028,
              0.068,
              C.stone,
            );
          }
        }
      }
      let b = bottom + (rich ? 0.84 : 1.13);
      if (d === 3 && i % 3 === 1 && rich && span > 2.8) {
        for (const x of [-0.32, 0.32])
          window(out, W, u + x, b, 0.51, Math.min(height - 0.93, 2.37), d, 'brick');
      } else
        window(out, W, u, b, Math.min(span * 0.49, 1.06), Math.min(height - 0.8, 2.37), d, 'brick');
    }
  }
}

function cupola(out, mesh, s, d) {
  const { center, radius, base, rise } = s;
  const theta = Math.atan2(site.axis[1], site.axis[0]);
  const n = d ? 12 : 8,
    rim = concentric(center, radius, n, theta);
  const drumH = radius * 0.61,
    shoulder = base + drumH;
  tower(mesh, 'brick', center, radius, n, y(base - 0.5), y(shoulder), C.brick, { rotation: theta });
  const count = [4, 6, 10, 13][d],
    sides = [10, 20, 28, 40][d];
  const shape = [[y(shoulder - 0.06), radius * 1.069, radius * 1.069]];
  for (let i = 1; i <= count; i++) {
    const a = (i * Math.PI) / (2 * count),
      r = i === count ? 0 : radius * 1.07 * Math.cos(a);
    shape.push([y(shoulder + rise * Math.sin(a)), r, r]);
  }
  lathe(out, 'lead', center, shape, sides, C.lead, { capBottom: true });
  if (d) {
    for (const W of courtyardWalls(rim)) {
      if (W.length < 0.62) continue;
      const u = W.length * 0.5,
        w = W.length * 0.59;
      window(out, W, u, base + 0.22, w, drumH - 0.28, d, 'brick');
    }
    lathe(
      out,
      'stone',
      center,
      layers([
        [shoulder - 0.17, radius * 1.03],
        [shoulder - 0.015, radius * 1.106],
      ]),
      n,
      C.pale,
      { capTop: false, rotation: theta },
    );
  }
  if (radius > 2.9) {
    const top = shoulder + rise;
    lathe(
      out,
      'lead',
      center,
      layers([
        [top - 0.045, 0.13],
        [top + 0.32, 0.13],
        [top + 0.47, 0.18],
        [top + 0.59, 0.095],
        [top + 0.98, 0],
      ]),
      6,
      C.lead,
    );
  }
}

function minaret(out, mesh, d) {
  const center = site.minaret,
    angle = Math.atan2(site.axis[1], site.axis[0]) + Math.PI / 4;
  tower(mesh, 'stone', center, 1.95, 4, site.foundation, y(6.24), C.pale, { rotation: angle });
  const n = [8, 12, 20, 24][d];
  lathe(
    out,
    'stone',
    center,
    layers([
      [6.13, 1.45],
      [6.53, 1.47],
      [7.39, 1.16],
      [8.29, 0.985],
      [16.25, 0.781],
      [16.69, 0.85],
    ]),
    n,
    C.pale,
    { capTop: false, capBottom: true },
  );
  lathe(
    out,
    'stone',
    center,
    layers([
      [16.63, 0.85],
      [17.05, 1.06],
      [17.47, 1.37],
      [18.07, 1.31],
    ]),
    n,
    C.stone,
  );
  lathe(
    out,
    'stone',
    center,
    layers([
      [17.92, 0.7],
      [20.62, 0.67],
    ]),
    n,
    C.pale,
  );
  lathe(
    out,
    'lead',
    center,
    layers([
      [20.56, 0.711],
      [21.39, 0.51],
      [23.46, 0.075],
      [23.72, 0],
    ]),
    n,
    C.lead,
  );
  if (d > 1) {
    for (const W of courtyardWalls(concentric(center, 1.29, 12, angle))) {
      const u = W.length * 0.5;
      fbox(out, 'stone', W, u - 0.052, u + 0.052, y(17.5), y(18.11), -0.03, 0.083, C.pale);
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  // The surveyed shell retains the complete curved east apse at every distance.
  extrude(mesh, 'brick', site.outline, site.foundation, y(6.39), C.brick, {
    topSlot: 'tile',
    topColor: C.tile,
  });
  extrude(mesh, 'brick', site.upper, y(6.38), y(10.27), C.brick, { top: false });
  gableRoof(out, 'tile', P(5.2, 10.275), P(24.4, 10.275), 15.11, y(10.25), y(11.39), C.tile, {
    overhang: 0.19,
    endSlot: 'brick',
    endColor: C.brick,
  });
  extrude(mesh, 'brick', site.chapel, y(6.38), y(10.79), C.brick, { top: false });
  gableRoof(out, 'tile', P(15.07, 21.28), P(27.17, 21.28), 9.2, y(10.78), y(11.69), C.tile, {
    overhang: 0.12,
    endSlot: 'brick',
    endColor: C.brick,
  });
  extrude(mesh, 'brick', site.apse, y(6.36), y(8.99), C.brick, {
    topSlot: 'lead',
    topColor: C.lead,
  });
  for (const s of site.crowns) cupola(out, mesh, s, d);
  minaret(out, mesh, d);
  rhythm(out, site.outline, 6.34, 1.02, d);
  rhythm(out, site.upper, 10.2, 6.57, d, true);
  rhythm(out, site.chapel, 10.78, 6.6, d, true);
  rhythm(out, site.apse, 8.94, 6.44, d);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
