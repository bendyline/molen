import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  outwardRing,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  mud: { slot: 'wall', graph: 'earth_adobe', roughness: 0.99 },
  roof: { slot: 'roof', graph: 'earth_rammed', roughness: 0.99 },
  plinth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.95 },
  door: { slot: 'door', graph: 'wood_plain', roughness: 0.95 },
};
const C = {
  mud: rgb('ad9270'),
  soil: rgb('aa916f'),
  warm: rgb('bc9e75'),
  roof: rgb('9c8666'),
  beam: rgb('736149'),
  door: rgb('5f5140'),
};
const g = site.grade;
const to3 = ([x, z], y) => [x, g + y, z];
const grow = (p, s) => p.map((x, i) => site.center[i] + (x - site.center[i]) * s);

function minaret(out, detail) {
  const ring = outwardRing(site.tower);
  const layers = [
    [4.81, 1],
    [8.54, 0.87],
    [12.23, 0.72],
    [15.72, 0.53],
    [16.32, 0.46],
    [16.74, 0.27],
  ];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const f = wallFace(a, b);
    const v = (p, [y, r]) => to3(grow(p, r), y);
    for (let j = 1; j < layers.length; j++) {
      const lo = layers[j - 1],
        hi = layers[j];
      const A = v(a, lo),
        B = v(b, lo),
        D = v(a, hi),
        E = v(b, hi);
      tri(out, 'mud', A, B, E, i % 2 === 1 ? C.warm : C.mud);
      tri(out, 'mud', A, E, D, C.mud);
    }
    const count = [2, 4, 7, 8][detail];
    for (let row = 0; row < count; row++) {
      const h = 5.43 + (9.12 * row) / (count - 0.35),
        radius = 1 - 0.045 * (h - 4.81);
      const U = [0.22, 0.51, 0.78].filter((_, i) => detail || i === 1);
      for (const [j, t] of U.entries()) {
        const p = a.map((x, i) => x + (b[i] - x) * (t + ((j + row) % 2) * 0.028));
        const pt = grow(p, radius);
        const start = pt.map((x, i) => x - f.normal[i] * 0.13),
          end = pt.map((x, i) => x + f.normal[i] * (0.55 + 0.11 * (j % 2)));
        beam(out, 'timber', to3(start, h - 0.047), to3(end, h + 0.07), 0.156, 0.137, C.beam);
      }
    }
  }
  lathe(
    out,
    'mud',
    site.center,
    [
      [g + 16.41, 0.96, 0.96],
      [g + 16.79, 0.83, 0.83],
      [g + 17.32, 0.55, 0.55],
      [g + 17.74, 0.27, 0.27],
      [g + 17.86, 0.075, 0.075],
    ],
    detail > 1 ? 16 : 8,
    C.warm,
  );
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const r = outwardRing(site.outline);
  extrude(out, 'plinth', r, site.foundation, g + 0.46, C.soil, { holes: [site.court] });
  extrude(out, 'mud', r, g + 0.43, g + 5.2, C.mud, {
    holes: [site.court],
    topSlot: 'roof',
    topColor: C.roof,
  });
  minaret(out, detail);
  if (!detail) return;
  for (const ring of [r, outwardRing(site.court).reverse()])
    for (const [i, p] of ring.entries()) {
      const f = wallFace(p, ring[(i + 1) % ring.length]),
        l = f.length;
      if (l < 1.71) continue;
      const n = Math.max(1, Math.round(l / (detail > 1 ? 3.93 : 6.05)));
      for (let j = 0; j < n; j++) {
        const u = (l * (j + 0.5)) / n,
          w = Math.min(0.43, (l / n) * 0.24);
        fbox(out, 'mud', f, u - w, u + w, g + 5.17, g + 5.82, -0.57, 0.094, C.warm);
        if (detail > 1 && l > 3.45) {
          fbox(out, 'mud', f, u - 0.25, u + 0.29, g + 0.7, g + 5.24, -0.062, 0.21, C.warm);
          if (i % 2 === 0)
            opening(out, f, Math.min(l - 0.64, u + 0.71), g + 0.52, 0.92, 1.78, {
              head: 'round',
              glassSlot: 'door',
              glass: C.door,
              frameSlot: 'mud',
              frame: C.warm,
              frameWidth: 0.12,
              frameDepth: 0.1,
              sill: false,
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
