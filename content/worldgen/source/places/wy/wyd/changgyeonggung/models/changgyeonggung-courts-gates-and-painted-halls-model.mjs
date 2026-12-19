import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.92 },
  green: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  door: { slot: 'trim', graph: 'wood_vertical', roughness: 0.94 },
};
const C = {
  lacquer: rgb('934c3c'),
  green: rgb('627768'),
  darkGreen: rgb('49594e'),
  granite: rgb('b3aa97'),
  roof: rgb('535a58'),
  cream: rgb('c1a27c'),
};

function hall(out, b, detail) {
  const { ring, origin, axis, cross, grade, h, rise, kind } = b;
  const [[a, c], [v, w]] = b.ranges,
    mid = (v + w) * 0.5;
  const at = (u, v) => origin.map((x, i) => x + u * axis[i] + v * cross[i]);
  const rect = (a, v, c, w) => [at(a, v), at(c, v), at(c, w), at(a, w)];
  const eave = grade + h;
  const gate = kind === 'gate',
    porch = kind === 'porch';
  const elevated = kind === 'royal' ? 0.92 : gate ? 0.17 : 0.43;
  extrude(out, 'stone', ring, grade - 0.57, grade + elevated, C.granite);
  if (gate) {
    const wind = (a + c) * 0.5,
      half = Math.min(1.8, (c - a) * 0.195);
    for (const [lo, hi] of [
      [a + 0.16, wind - half],
      [wind + half, c - 0.16],
    ])
      extrude(
        out,
        'wood',
        rect(lo, v + 0.15, hi, w - 0.15),
        grade + elevated,
        eave - 0.28,
        C.lacquer,
      );
  } else if (porch) {
    const F = facade(origin, axis);
    for (const u of [a + 0.46, c - 0.46])
      for (const x of [v + 0.46, w - 0.46])
        fbox(
          out,
          'wood',
          F,
          u - 0.126,
          u + 0.126,
          grade + elevated,
          eave + 0.03,
          x - 0.126,
          x + 0.126,
          C.lacquer,
        );
  } else extrude(out, 'wood', ring, grade + elevated, eave - 0.13, C.lacquer);
  const roof = (p) => {
    const u = p.reduce((total, x, i) => total + (x - origin[i]) * axis[i], 0);
    const k = p.reduce((total, x, i) => total + (x - origin[i]) * cross[i], 0);
    const middle = Math.max(0, 1 - Math.abs(k - mid) / ((w - v) * 0.5));
    const tip = Math.min(1, Math.max(0.52, 0.52 + 0.11 * Math.min(u - a, c - u)));
    return eave + rise * middle * tip;
  };
  for (const [cap, ...holes] of b.cuts) {
    if (!out.addCap('roof', 'metric:uv', cap, holes, roof, [0, 1, 0], (p) => p, C.roof))
      throw new Error('A palace roof section did not triangulate');
  }
  if (!detail) return;
  const perimeter = outwardRing(ring);
  for (const [i, p] of perimeter.entries()) {
    const q = perimeter[(i + 1) % perimeter.length],
      W = wallFace(p, q),
      l = W.length;
    if (l < 2.38) continue;
    const y0 = roof(p),
      y1 = roof(q);
    const A = W.P(0, y0 - 0.34, 0.085),
      B = W.P(l, y1 - 0.34, 0.085),
      D = W.P(0, y0 + 0.043, 0.085),
      E = W.P(l, y1 + 0.043, 0.085);
    tri(out, 'green', A, B, E, C.green);
    tri(out, 'green', A, E, D, C.green);
    if (gate || porch || kind === 'small' || (kind === 'gallery' && detail === 1)) continue;
    const n = Math.max(1, Math.round(l / (kind === 'gallery' && detail < 3 ? 6.4 : 4.07)));
    for (let k = 0; k < n; k++) {
      const u = (l * (k + 0.5)) / n,
        half = Math.min(0.91, (l / n) * 0.39);
      const P = (a, y) => W.P(a, grade + y, 0.021);
      quad4(
        out,
        'door',
        P(u - half, elevated + 0.094),
        P(u + half, elevated + 0.094),
        P(u + half, h - 0.86),
        P(u - half, h - 0.86),
        C.darkGreen,
      );
      if (detail > 1) {
        const x = Math.min(l - 0.12, (l * (k + 1)) / n);
        fbox(out, 'wood', W, x - 0.12, x + 0.12, grade + elevated, eave - 0.33, 0, 0.13, C.lacquer);
        fbox(out, 'green', W, u - half, u + half, eave - 0.78, eave - 0.46, 0, 0.14, C.green);
      }
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, normal, uv, color) {
      if (Math.hypot(...normal) >= 0.999) output.addTriangle(slot, ref, points, normal, uv, color);
    },
  });
  for (const b of site.buildings) {
    if (detail || b.kind !== 'small') hall(out, b, detail);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -18, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -18 });
export const buildStreet = outward((out) => build(out, 2), { grade: -18 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -18 });
export const buildMaster = buildCloseup;
