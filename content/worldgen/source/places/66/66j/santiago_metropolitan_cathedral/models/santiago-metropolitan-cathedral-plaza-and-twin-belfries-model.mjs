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
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  plinth: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.74 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  copper: { slot: 'roof', graph: 'metal_painted', roughness: 0.85 },
};
const C = {
  stone: rgb('bfb6a4'),
  trim: rgb('d1c8b5'),
  base: rgb('9c9386'),
  roof: rgb('777e77'),
  glass: rgb('5d6a6c'),
  wood: rgb('5e5144'),
  bells: rgb('575d54'),
  cap: rgb('8b9188'),
};
const g = site.grade;
const xyz = ([x, z], h) => [Math.fround(x), Math.fround(g + h), Math.fround(z)];
const scaled = (r, c, t) => r.map((p) => p.map((x, i) => c[i] + (x - c[i]) * t));
const mid = (r) => r.reduce((a, p) => a.map((x, i) => x + p[i] / r.length), [0, 0]);

function belfry(out, ring, base, eave, detail) {
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]),
      l = f.length;
    if (l < 0.24) continue;
    const gap = l * 0.25;
    for (const [a, b] of [
      [0.009, gap],
      [l - gap, l - 0.009],
    ])
      fbox(out, 'stone', f, a, b, g + base, g + eave, -0.52, 0.084, C.stone);
    const n = detail > 1 ? 9 : detail ? 4 : 2;
    const arch = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i * 2) / n - 1,
        rise = Math.sqrt(Math.max(0, 1 - t * t));
      return [l * 0.5 + gap * t, base + (eave - base) * (0.65 + rise * 0.29)];
    });
    for (let j = 1; j < arch.length; j++) {
      const [a, h] = arch[j - 1],
        [b, y] = arch[j];
      quad4(
        out,
        'trim',
        f.P(a, g + h, 0.079),
        f.P(b, g + y, 0.079),
        f.P(b, g + eave, 0.079),
        f.P(a, g + eave, 0.079),
        C.trim,
      );
      if (detail)
        quad4(
          out,
          'stone',
          f.P(a, g + h, -0.5),
          f.P(b, g + y, -0.5),
          f.P(b, g + y, 0.079),
          f.P(a, g + h, 0.079),
          C.stone,
        );
    }
  }
}
function tower(out, t, detail) {
  const r = outwardRing(t.ring),
    c = t.center;
  const center = scaled(r, c, 0.68),
    cap = scaled(r, c, 0.49);
  extrude(out, 'stone', r, g + 12.73, g + 22.81, C.stone, { topSlot: 'roof', topColor: C.roof });
  extrude(out, 'trim', scaled(r, c, 1.055), g + 22.38, g + 23.08, C.trim);
  belfry(out, r, 23.05, 31.19, detail);
  extrude(out, 'trim', scaled(r, c, 1.04), g + 31.07, g + 31.77, C.trim);
  if (detail)
    lathe(
      out,
      'wood',
      c,
      [
        [g + 25.11, 1.11, 1.11],
        [g + 26.5, 0.81, 0.81],
        [g + 27.53, 0.45, 0.45],
      ],
      10,
      C.bells,
    );
  extrude(out, 'stone', center, g + 31.67, g + 33.71, C.stone);
  belfry(out, center, 33.64, 38.91, detail);
  extrude(out, 'trim', cap, g + 38.81, g + 39.39, C.trim);
  const R = Math.min(...cap.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
  const levels = [
    [39.31, 1.13],
    [40.09, 1.02],
    [40.91, 0.73],
    [41.32, 0.57],
    [41.84, 0.39],
    [42.35, 0.17],
    [42.57, 0.035],
  ];
  lathe(
    out,
    'copper',
    c,
    (detail ? levels : levels.filter((_, i) => i % 2 === 0)).map(([h, r]) => [g + h, R * r, R * r]),
    detail ? 16 : 4,
    C.cap,
  );
  const f = facade(c, site.axis);
  fbox(out, 'trim', f, -0.059, 0.059, g + 42.49, g + t.top, -0.058, 0.058, C.trim);
  fbox(out, 'trim', f, -0.43, 0.43, g + 43.38, g + 43.53, -0.044, 0.041, C.trim);
}
function naveRoof(out) {
  const { origin, cross, mid, half } = site.naveFrame;
  const side = ([x, z]) => (x - origin[0]) * cross[0] + (z - origin[1]) * cross[1] - mid;
  const h = (p) => 13.75 + 7 * Math.max(0, 1 - Math.abs(side(p)) / half);
  for (const [r, ...holes] of site.cells)
    if (
      !out.addCap(
        'roof',
        'metric:uv',
        r,
        holes,
        (p) => g + h(p),
        [0, 1, 0],
        (p) => p,
        C.roof,
      )
    )
      throw new Error('Cathedral nave roof did not triangulate');
  // An end wall that crosses the ridge rises to it, so the gable is closed.
  const walls = outwardRing(site.nave).flatMap((p, i, r) => {
    const q = r[(i + 1) % r.length],
      [a, b] = [side(p), side(q)];
    const t = a / (a - b);
    return a * b < 0 ? [p, p.map((v, k) => v + (q[k] - v) * t)] : [p];
  });
  for (const [i, p] of walls.entries()) {
    const q = walls[(i + 1) % walls.length];
    tri(out, 'stone', xyz(p, 13.73), xyz(q, 13.73), xyz(q, h(q)), C.stone);
    tri(out, 'stone', xyz(p, 13.73), xyz(q, h(q)), xyz(p, h(p)), C.stone);
  }
}
function plaza(out, detail) {
  const old = facade(
    site.front,
    site.axis.map((x) => -x * site.back),
  );
  const length = Math.hypot(...site.towers[0].center.map((x, i) => x - site.towers[1].center[i]));
  const d = site.outline.reduce((m, p) => {
    const v = p.map((x, i) => x - site.front[i]);
    const u = v.reduce((n, x, i) => n + x * old.along[i], 0);
    const s = v.reduce((n, x, i) => n + x * old.normal[i], 0);
    return Math.abs(u) < length * 0.62 ? Math.max(m, s) : m;
  }, 0);
  const [x, , z] = old.P(0, 0, d + 0.08),
    f = facade([x, z], old.along);
  const w = length * 0.58;
  fbox(out, 'stone', f, -w, w, g + 0.61, g + 14.69, -0.83, 0.35, C.stone);
  fbox(out, 'trim', f, -w - 0.19, w + 0.19, g + 14.48, g + 14.95, -0.92, 0.46, C.trim);
  const ring = Array.from({ length: detail ? 10 : 6 }, (_, i) => {
    const t = i / ((detail ? 10 : 6) - 1),
      u = (t - 0.5) * w * 1.08;
    return f.P(u, g + 14.87 + 2.37 * Math.sin(Math.PI * t), 0.37);
  });
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1],
      b = ring[i];
    quad4(out, 'stone', [a[0], g + 14.76, a[2]], [b[0], g + 14.76, b[2]], b, a, C.stone);
  }
  for (const u of [-w * 0.68, 0, w * 0.68]) {
    opening(out, f, u, g + 1.02, 3.9, 7.6, {
      head: 'round',
      d: 0.375,
      glassSlot: 'wood',
      glass: C.wood,
      frameSlot: 'trim',
      frame: C.trim,
      frameWidth: detail ? 0.217 : 0,
      frameDepth: 0.15,
      sill: false,
    });
    if (detail)
      opening(out, f, u, g + 9.76, 1.65, 2.8, {
        head: 'round',
        d: 0.375,
        glassSlot: 'glass',
        glass: C.glass,
        frameSlot: 'trim',
        frame: C.trim,
        frameWidth: 0.145,
        frameDepth: 0.13,
        sill: false,
      });
  }
  if (detail)
    for (const u of [-0.94, -0.42, 0.42, 0.94])
      fbox(out, 'trim', f, u * w - 0.24, u * w + 0.24, g + 0.99, g + 14.45, 0.27, 0.57, C.trim);
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const holes = [site.court];
  if (detail) extrude(out, 'plinth', site.outline, site.foundation, g + 1.02, C.base, { holes });
  extrude(out, 'stone', site.outline, detail ? g + 0.97 : site.foundation, g + 13.75, C.stone, {
    holes,
    topSlot: 'roof',
    topColor: C.roof,
  });
  for (const t of site.towers) tower(out, t, detail);
  naveRoof(out);
  const c = mid(site.dome),
    r = Math.max(1.58, Math.min(...site.dome.map((p) => Math.hypot(...p.map((x, i) => x - c[i])))));
  const levels = [
    [13.45, 1],
    [16.3, 1.014],
    [17.9, 0.89],
    [19.29, 0.63],
    [20.41, 0.35],
    [22.9, 0.032],
  ];
  lathe(
    out,
    'copper',
    c,
    levels.map(([y, f]) => [g + y, r * f, r * f]),
    detail > 1 ? 20 : detail ? 14 : 8,
    C.cap,
  );
  plaza(out, detail);
  if (detail)
    for (const [i, p] of outwardRing(site.outline).entries()) {
      const ring = outwardRing(site.outline),
        f = wallFace(p, ring[(i + 1) % ring.length]);
      if (f.length < 3.9) continue;
      const count = Math.max(1, Math.round(f.length / 4.58));
      for (let j = 0; j < count; j++) {
        const u = (f.length * (j + 0.5)) / count;
        opening(out, f, u, g + 4.45, 1.36, 5.46, {
          head: 'round',
          glassSlot: 'glass',
          glass: C.glass,
          frameSlot: 'trim',
          frame: C.trim,
          frameWidth: detail > 1 ? 0.127 : 0,
          frameDepth: 0.16,
          sill: false,
        });
      }
    }
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
