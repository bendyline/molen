import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  floor: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  recess: { slot: 'door', graph: 'wood_plain', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.8 },
};
const C = {
  stone: rgb('c1b298'),
  trim: rgb('d0c2a8'),
  roof: rgb('aa9f88'),
  floor: rgb('aa9e87'),
  wood: rgb('554c3e'),
  metal: rgb('5d5545'),
};
const g = site.grade;
const point = (p, t) => [p[0], g + t, p[1]];
const around = (r, c, t) => r.map((p) => p.map((x, i) => c[i] + (x - c[i]) * t));

function pavilion(out, detail) {
  const ring = outwardRing(site.altar.slice(0, 4)),
    c = site.center;
  extrude(out, 'floor', ring, site.foundation, g + 1.1, C.floor);
  const cap = around(ring, c, 0.53);
  for (const [i, a] of ring.entries()) {
    const j = (i + 1) % ring.length,
      b = ring[j],
      F = wallFace(a, b),
      l = F.length;
    const arch = Math.min(1.13, l * 0.29),
      mid = l * 0.5,
      post = (l - 2 * arch) * 0.5;
    for (const [lo, hi] of [
      [0.03, post],
      [l - post, l - 0.03],
    ])
      fbox(out, 'stone', F, lo, hi, g + 1.05, g + 5.86, -0.57, 0.045, C.stone);
    const samples = detail ? 8 : 4;
    const head = Array.from({ length: samples + 1 }, (_, n) => {
      const x = (2 * n) / samples - 1;
      return [mid + x * arch, 3.6 + 1.24 * Math.sqrt(Math.max(0, 1 - x * x))];
    });
    for (let k = 1; k < head.length; k++) {
      const [a, y] = head[k - 1],
        [b, h] = head[k];
      const P = (x, y, d = 0.045) => F.P(x, g + y, d);
      quad4(out, 'stone', P(a, y), P(b, h), P(b, 5.84), P(a, 5.84), C.stone);
      quad4(out, 'trim', P(a, y, -0.58), P(b, h, -0.58), P(b, h), P(a, y), C.trim);
    }
    quad4(
      out,
      'roof',
      point(a, 5.89),
      point(b, 5.89),
      point(cap[j], 8.63),
      point(cap[i], 8.63),
      C.roof,
    );
  }
  extrude(out, 'trim', around(ring, c, 1.035), g + 5.69, g + 5.91, C.trim);
  extrude(out, 'roof', cap, g + 8.61, g + 8.74, C.roof);
  lathe(
    out,
    'trim',
    c,
    [
      [g + 8.65, 0.48, 0.48],
      [g + 9.01, 0.37, 0.37],
      [g + 9.36, 0.29, 0.29],
      [g + 9.47, 0.18, 0.18],
    ],
    detail ? 12 : 7,
    C.trim,
  );
  lathe(
    out,
    'metal',
    c,
    [
      [g + 1.07, 0.76, 0.76],
      [g + 1.46, 0.74, 0.74],
      [g + 1.67, 0.47, 0.47],
    ],
    detail ? 16 : 8,
    C.metal,
  );
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const shell = outwardRing(site.outline);
  extrude(out, 'stone', shell, site.foundation, g + 4.04, C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (detail)
    for (const [i, p] of shell.entries()) {
      const F = wallFace(p, shell[(i + 1) % shell.length]);
      if (F.length < 6.15) continue;
      const n = Math.max(2, Math.floor(F.length / 3.2));
      for (let j = 0; j < n; j++) {
        const u = (F.length * (j + 0.5)) / n;
        fbox(out, 'trim', F, u - 0.46, u + 0.46, g + 4.01, g + 4.49, -0.22, 0.13, C.trim);
        if (detail > 1 && i % 2 === 0)
          opening(out, F, u, g + 0.13, 0.83, 1.79, {
            head: 'round',
            frameSlot: 'trim',
            frame: C.trim,
            glassSlot: 'recess',
            glass: C.wood,
            frameWidth: 0.09,
            sill: false,
          });
      }
    }
  const [a, b] = site.entry,
    len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const edge = a.map((x, i) => (b[i] - x) / len),
    face = facade(a, edge);
  fbox(out, 'stone', face, -0.68, len + 0.52, g + 3.06, g + 4.09, -1.53, 1.49, C.stone);
  fbox(out, 'stone', face, -0.47, len + 0.43, g + 4.03, g + 8.91, -1.59, 1.56, C.stone);
  fbox(out, 'trim', face, -0.68, len + 0.69, g + 8.7, g + 9.12, -1.73, 1.69, C.trim);
  for (const u of [0, len * 0.5, len])
    fbox(out, 'stone', face, u - 0.27, u + 0.27, g + 9.07, g + 10.29, -1.68, -1.37, C.stone);
  pavilion(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
