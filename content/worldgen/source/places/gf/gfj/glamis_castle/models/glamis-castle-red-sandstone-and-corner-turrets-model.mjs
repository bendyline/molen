import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.84 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.69 },
};
const C = {
  stone: rgb('ae836b'),
  trim: rgb('bda088'),
  roof: rgb('656964'),
  glass: rgb('565a54'),
};
const y = site.grade;

function decorate(out, input, top, detail) {
  const ring = outwardRing(input);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 1.45) continue;
    if (detail) {
      const len = W.length;
      fbox(out, 'trim', W, 0, len, top - 0.38, top - 0.17, -0.04, 0.11, C.trim);
      let count = Math.max(1, Math.round(len / (detail === 1 ? 6.7 : 4.55)));
      for (let j = 0; j < count; j++) {
        const u = (len * (j + 0.5)) / count;
        const width = Math.min(1.12, (len / count) * 0.37);
        opening(out, W, u, top - 3.48, width, 1.84, {
          d: 0.028,
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: 0.15,
          frameDepth: 0.11,
          sill: true,
        });
        if (detail > 1) {
          opening(out, W, u, top - 7.07, width * 0.92, 1.67, {
            d: 0.027,
            glassSlot: 'glass',
            glass: C.glass,
            frameSlot: 'trim',
            frame: C.trim,
            frameWidth: 0.131,
            frameDepth: 0.094,
          });
          if (j % 2 === 0)
            fbox(out, 'stone', W, u - 0.37, u + 0.37, top - 0.15, top + 0.49, -0.22, 0.07, C.stone);
        }
      }
    }
  }
}

function turret(out, center, radius, from, peak, detail) {
  const eave = peak - Math.min(5.82, radius * 2.58);
  const facets = detail === 0 ? 7 : detail === 1 ? 10 : 17;
  const wall = [
    [from, radius],
    [eave - 0.66, radius * 0.94],
    [eave, radius * 1.034],
  ];
  lathe(
    out,
    'stone',
    center,
    wall.map(([h, r]) => [h, r, r]),
    facets,
    C.stone,
  );
  const cap = [
    [eave - 0.091, radius * 1.07],
    [eave + 1.18, radius * 0.81],
    [peak - 0.35, 0.18],
    [peak, 0.052],
  ];
  lathe(
    out,
    'roof',
    center,
    cap.map(([h, r]) => [h, r, r]),
    facets,
    C.roof,
    { capBottom: true },
  );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  const outline = detail === 0 ? site.outline.filter((_, i) => i % 2 === 0) : site.outline;
  extrude(out, 'stone', outline, site.foundation, y + 14.07, C.stone, {
    holes: site.courts,
    topSlot: 'roof',
    topColor: C.roof,
  });
  decorate(out, outline, y + 14.07, detail);
  const [core, ...courts] = site.coreSite;
  extrude(out, 'stone', core, y + 12.87, y + 28.91, C.stone, {
    holes: courts,
    topSlot: 'roof',
    topColor: C.roof,
  });
  decorate(out, core, y + 28.91, detail);
  for (const t of site.turrets)
    turret(out, t.center, t.size, t.grade - 0.61, t.grade + t.h, detail);
  const high = outwardRing(core)
    .filter((_, i, a) => i % Math.max(1, Math.floor(a.length / 4)) === 0)
    .slice(0, 4);
  for (const [i, p] of high.entries())
    turret(out, p, 1.12, y + 24.72, y + 32.82 + (i % 2) * 0.72, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
