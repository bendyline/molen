import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  pale: { slot: 'wall', graph: 'stucco', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.89 },
  base: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.75 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
};
const C = {
  pale: rgb('d5d1c1'),
  trim: rgb('ddd8c9'),
  floor: rgb('af9c83'),
  glass: rgb('4c5959'),
  wood: rgb('6a4b37'),
  roof: rgb('a7aba2'),
  dark: rgb('515653'),
};
const { grade: g, width, depth, axis, cross, front } = site;
const P = (u, v) => front.map((x, i) => x + axis[i] * u + cross[i] * v);
const rect = (c, half, d) =>
  [
    [-half, -d],
    [half, -d],
    [half, d],
    [-half, d],
  ].map(([u, v]) => c.map((x, i) => x + axis[i] * u + cross[i] * v));

function belfry(out, c, detail) {
  const w = width * 0.076;
  const r = outwardRing(rect(c, w, w));
  extrude(out, 'pale', r, g + 0.64, g + 20.4, C.pale);
  extrude(out, 'trim', rect(c, w + 0.19, w + 0.19), g + 19.49, g + 20.66, C.trim);
  extrude(out, 'trim', rect(c, w + 0.17, w + 0.17), g + 25.76, g + 26.34, C.trim);
  for (const [i, a] of r.entries()) {
    const f = wallFace(a, r[(i + 1) % r.length]),
      l = f.length;
    for (const x of [0.16, l - 0.16])
      fbox(out, 'pale', f, x - 0.17, x + 0.17, g + 20.53, g + 25.96, -0.42, 0.171, C.pale);
    if (detail)
      for (const x of [l * 0.34, l * 0.66])
        fbox(out, 'trim', f, x - 0.065, x + 0.065, g + 21.02, g + 25.02, -0.087, 0.067, C.trim);
  }
  const cap = [26.28, 26.68, 27.44, 28.01, 28.47];
  const sphere = [1, 0.99, 0.87, 0.56, 0.055];
  lathe(
    out,
    'roof',
    c,
    cap.map((y, i) => [g + y, w * sphere[i], w * sphere[i]]),
    detail ? 18 : 8,
    C.roof,
  );
  const F = facade(c, axis);
  fbox(out, 'trim', F, -0.051, 0.051, g + 28.43, g + 29.57, -0.047, 0.047, C.trim);
  fbox(out, 'trim', F, -0.29, 0.29, g + 29.02, g + 29.16, -0.043, 0.043, C.trim);
}

function facadeDetails(out, detail) {
  const F = facade(front, axis),
    radius = width * 0.105;
  const opts = {
    head: 'round',
    glassSlot: 'wood',
    glass: C.wood,
    frameSlot: 'trim',
    frame: C.trim,
    d: 0.039,
    frameWidth: detail ? 0.26 : 0,
    frameDepth: 0.25,
    sill: false,
  };
  for (const u of [-width * 0.222, 0, width * 0.222]) {
    opening(out, F, u, g + 0.83, radius * 1.34, 6.59, opts);
    opening(out, F, u, g + 8.9, radius * 0.75, 3.74, {
      ...opts,
      glassSlot: 'glass',
      glass: C.glass,
      frameWidth: detail ? 0.17 : 0,
    });
    if (detail > 1)
      for (const x of [u - radius * 0.73, u + radius * 0.73])
        fbox(out, 'trim', F, x - 0.138, x + 0.137, g + 0.61, g + 5.33, 0.16, 0.49, C.trim);
  }
  fbox(out, 'trim', F, -width * 0.43, width * 0.43, g + 15.55, g + 16.09, -0.35, 0.42, C.trim);
  const mid = g + 16.04,
    H = 3.42,
    n = detail ? 12 : 6;
  const arc = Array.from({ length: n + 1 }, (_, i) => {
    const t = (i * 2) / n - 1;
    return F.P(t * width * 0.25, mid + H * Math.sqrt(Math.max(0, 1 - t * t)), 0.36);
  });
  for (const [i, a] of arc.slice(0, -1).entries()) {
    const b = arc[i + 1];
    quad4(out, 'pale', [a[0], mid - 0.18, a[2]], [b[0], mid - 0.18, b[2]], b, a, C.pale);
  }
  const points = Array.from({ length: detail ? 18 : 8 }, (_, i) => {
    const a = (i * 2 * Math.PI) / (detail ? 18 : 8);
    return F.P(0.89 * Math.cos(a), g + 17.54 + 0.89 * Math.sin(a), 0.386);
  });
  fan(out, 'trim', points, C.trim);
  if (detail) {
    fbox(out, 'glass', F, -0.024, 0.041, g + 17.53, g + 18.14, 0.39, 0.42, C.dark);
    fbox(out, 'glass', F, -0.027, 0.43, g + 17.51, g + 17.59, 0.39, 0.42, C.dark);
  }
  for (let i = 0; i < 4; i++)
    fbox(
      out,
      'base',
      F,
      -width * 0.482,
      width * 0.482,
      g - 0.28,
      g + 0.188 * (i + 1),
      -0.14,
      2.05 - 0.46 * i,
      C.floor,
    );
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'base', site.outline, site.foundation, g + 0.78, C.floor);
  extrude(out, 'pale', site.outline, g + 0.74, g + 15.82, C.pale);
  gableRoof(
    out,
    'roof',
    P(0, -0.09),
    P(0, -depth + 0.18),
    width - 0.19,
    g + 15.79,
    g + 20.86,
    C.roof,
    { overhang: 0.15, endSlot: 'pale', endColor: C.pale },
  );
  const r = width * 0.267;
  const lines = [
    [18.29, 1],
    [19.54, 1.01],
    [20.71, 0.96],
    [22.31, 0.79],
    [23.52, 0.58],
    [24.29, 0.31],
    [24.74, 0.061],
  ];
  lathe(
    out,
    'roof',
    site.domeCenter,
    lines.map(([y, s]) => [g + y, r * s, r * s]),
    detail ? 24 : 10,
    C.roof,
  );
  for (const c of site.towerCenters) belfry(out, c, detail);
  facadeDetails(out, detail);
  if (!detail) return;
  const R = outwardRing(site.outline);
  for (const [i, a] of R.entries()) {
    const f = wallFace(a, R[(i + 1) % R.length]);
    if (f.length < depth * 0.66) continue;
    const n = Math.max(3, Math.round(f.length / 5.8));
    for (let j = 0; j < n; j++)
      opening(out, f, (f.length * (j + 0.5)) / n, g + 8.93, 1.38, 3.44, {
        head: 'round',
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'trim',
        frame: C.trim,
        frameWidth: detail > 1 ? 0.132 : 0,
        sill: false,
      });
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
