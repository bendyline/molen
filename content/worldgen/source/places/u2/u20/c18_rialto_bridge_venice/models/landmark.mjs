import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  gableRoof,
  opening,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  buildMappedBridge,
  surfaces,
} from '../../../../../structure-catalog/surveyed-bridge-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const stone = rgb('d3cbbc');
const dado = rgb('b1a797');
const roof = rgb('aca092');
const recess = rgb('514d46');
const [deck] = site.decks;
const [start, end] = deck.path;
const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
const axis = start.map((v, i) => (end[i] - v) / length);
const across = [-axis[1], axis[0]];
const pos = (t, d) => start.map((v, i) => v + axis[i] * t * length + across[i] * d);
const y = (t) => (t <= 0.5 ? 2.5 + (9.81 - 2.5) * t * 2 : 2.45 + (9.81 - 2.45) * (1 - t) * 2);
const band = (a, b, c, d) => [pos(a, c), pos(b, c), pos(b, d), pos(a, d)];

function arcadedShops(out, detail) {
  const bays = [3, 4, 6, 7][detail];
  for (const side of [-1, 1]) {
    const lane = side * 4.97;
    for (const bank of [0, 1]) {
      const edge = (v) => (bank === 0 ? v : 1 - v);
      for (let i = 0; i < bays; i++) {
        const a = edge(0.073 + (0.355 * i) / bays);
        const b = edge(0.073 + (0.355 * (i + 1)) / bays);
        const mid = (a + b) / 2;
        const slab = y(mid) - 0.35;
        const cap = y(mid) + 3.37;
        const ring = band(a, b, lane - 1.98, lane + 1.98);
        extrude(out, 'stone', ring, slab, cap, stone);
        gableRoof(out, 'roof', pos(a, lane), pos(b, lane), 3.97, cap - 0.01, cap + 0.79, roof, {
          overhang: 0.13,
          endSlot: 'stone',
        });
        if (detail) {
          const outer = outwardRing(ring);
          for (let q = 0; q < outer.length; q++) {
            const F = wallFace(outer[q], outer[(q + 1) % outer.length]);
            const portion = length * Math.abs(b - a);
            const dx = outer[(q + 1) % outer.length][0] - outer[q][0];
            const dz = outer[(q + 1) % outer.length][1] - outer[q][1];
            if (Math.abs(axis[0] * dx + axis[1] * dz) < portion * 0.94) continue;
            opening(out, F, F.length / 2, slab + 0.48, Math.min(1.91, F.length * 0.76), 2.66, {
              head: 'round',
              glass: recess,
              frame: dado,
              frameSlot: 'stone',
              frameWidth: detail >= 2 ? 0.108 : 0,
              sill: false,
            });
          }
        }
      }
    }
  }
}

function crown(out, detail) {
  const low = y(0.5);
  for (const side of [-1, 1]) {
    const edge = side * 7.83;
    for (const t of [0.438, 0.562])
      extrude(
        out,
        'stone',
        band(t - 0.013, t + 0.013, edge - 0.64, edge + 0.64),
        low - 0.68,
        low + 4.9,
        stone,
      );
    const roofStart = pos(0.425, edge);
    const roofEnd = pos(0.575, edge);
    const F = wallFace(roofStart, roofEnd);
    const sections = [5, 7, 12, 16][detail];
    const arc = Array.from({ length: sections + 1 }, (_, i) => {
      const a = (i * Math.PI) / sections;
      return F.P(F.length / 2 - 2.24 * Math.cos(a), low + 2.38 + 2.48 * Math.sin(a));
    });
    beamPath(out, 'stone', arc, 0.48, 1.41, stone);
    extrude(
      out,
      'stone',
      band(0.419, 0.581, edge - 0.73, edge + 0.73),
      low + 4.89,
      low + 5.49,
      dado,
    );
  }
  gableRoof(out, 'roof', pos(0.5, -8.59), pos(0.5, 8.59), 7.86, low + 5.43, low + 6.81, roof, {
    overhang: 0.27,
    endSlot: 'stone',
    endColor: stone,
  });
}

function build(sink, detail) {
  buildMappedBridge(sink, { ...site, decks: [{ ...deck, shops: 0 }] }, detail);
  const out = withFootprintCaps(sink);
  arcadedShops(out, detail);
  crown(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
