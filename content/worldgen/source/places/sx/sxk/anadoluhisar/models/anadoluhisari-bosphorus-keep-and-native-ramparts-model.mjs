import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  repair: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.95 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  void: { slot: 'door', graph: 'stone_limestone_raw', roughness: 0.99 },
};
const C = { stone: rgb('a29b8f'), trim: rgb('b9b2a2'), court: rgb('918c7f'), void: rgb('504c44') };

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  for (const p of [...site.volumes, ...site.walls]) {
    const ring = outwardRing(p.ring),
      y = p.grade + p.top;
    const tall = p.top > 11;
    const fill = tall ? 0.83 : 0.58;
    extrude(out, tall ? 'stone' : 'rubble', ring, p.foundation, y - fill, C.stone, {
      topSlot: 'rubble',
      topColor: C.court,
    });
    for (const [i, a] of ring.entries()) {
      const F = wallFace(a, ring[(i + 1) % ring.length]);
      if (F.length < 1.65 || !detail) continue;
      fbox(out, 'repair', F, 0, F.length, y - fill - 0.14, y - fill + 0.13, -0.44, 0.034, C.trim);
      if (tall || detail > 1) {
        const n = Math.max(1, Math.floor(F.length / (detail > 1 ? 2.1 : 3.05)));
        for (let j = 0; j < n; j++) {
          const u = (F.length * (j + 0.5)) / n,
            w = Math.min(0.55, (F.length / n) * 0.28);
          fbox(out, 'stone', F, u - w, u + w, y - fill, y, -0.43, 0.041, C.stone);
        }
      }
      if (tall && F.length > 3.8 && detail > 1) {
        for (const h of [0.28, 0.63])
          opening(out, F, F.length * 0.57, p.grade + p.top * h, 0.63, 1.85, {
            head: 'round',
            glassSlot: 'void',
            glass: C.void,
            frameSlot: 'repair',
            frame: C.trim,
            frameWidth: 0.095,
            frameDepth: 0.1,
            sill: false,
          });
      }
    }
    if (!detail) {
      const a = ring[0],
        F = wallFace(a, ring[1]);
      fbox(out, 'repair', F, 0.01, Math.min(1, F.length), y - fill - 0.07, y, -0.34, 0.021, C.trim);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
