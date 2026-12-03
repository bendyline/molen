import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

const surface = (slot, graph, roughness, metallic = 0) => ({
  slot,
  graph,
  roughness,
  metallic,
  tint: 'multiply',
});
export const surfaces = {
  white: surface('wall', 'concrete_plain', 0.86),
  glass: surface('window', 'window_grid', 0.42, 0.04),
  frame: surface('trim', 'metal_painted', 0.6, 0.14),
  roof: surface('roof', 'membrane', 0.92),
  plinth: surface('foundation', 'brick_glazed', 0.8),
};
const c = {
  white: rgb('e8e7e1'),
  bright: rgb('ece9e1'),
  shade: rgb('d9dad5'),
  dark: rgb('31383a'),
  glass: ['5b7179', '566b72', '637780'].map(rgb),
  rail: rgb('abb5b7'),
  roof: rgb('555d60'),
  skirt: rgb('373938'),
};
const contour = outwardRing(site.outline);
const [lower, upper] = site.bounds.barrels;
const [x0, z0] = lower,
  [x1, z1] = upper;
const ey = 7.15,
  rise = 1.5;
const midpoint = (a, b) => (a + b) * 0.5;
const panel = (out, slot, f, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), color);
function cap(out, slot, ring, y, color) {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    const [[a, , b], [d, , e], [x, , z]] = p;
    if ((e - b) * (x - a) - (d - a) * (z - b) < 0) p.reverse();
    tri(out, slot, ...p, color);
  }
}
function strip(out, f, begin, end, base, head, count, tier) {
  panel(out, 'glass', f, begin, end, base, head, 0.014, c.glass[0]);
  if (tier === 0) return;
  const stride = (end - begin) / count;
  for (let i = 0; i < count; i++) {
    const u = begin + i * stride;
    panel(out, 'frame', f, u - 0.028, u + 0.028, base, head, 0.031, c.rail);
    if (tier > 1)
      panel(
        out,
        'glass',
        f,
        u + 0.048,
        u + stride - 0.048,
        base + 0.04,
        head - 0.04,
        0.023,
        c.glass[i % 3],
      );
  }
  if (tier > 1)
    panel(
      out,
      'frame',
      f,
      begin,
      end,
      midpoint(base, head) - 0.026,
      midpoint(base, head) + 0.026,
      0.043,
      c.rail,
    );
  if (tier === 3) {
    panel(out, 'frame', f, begin, end, base + 0.13, base + 0.177, 0.043, c.rail);
    panel(out, 'frame', f, begin, end, head - 0.177, head - 0.13, 0.043, c.rail);
  }
}
function skirt(out, tier) {
  for (let i = 0; i < contour.length; i++) {
    const p = contour[i],
      q = contour[(i + 1) % contour.length],
      f = wallFace(p, q),
      len = f.length;
    const a = site.foundation[site.outline.indexOf(p)] + 0.3;
    const b = site.foundation[site.outline.indexOf(q)] + 0.3;
    const vestibule = midpoint(p[0], q[0]) > 11 && midpoint(p[1], q[1]) > 9;
    const y = vestibule ? 5.28 : 4.27;
    quad4(
      out,
      'plinth',
      f.P(0, site.baseElevation - 0.14, 0),
      f.P(len, site.baseElevation - 0.14, 0),
      f.P(len, b, 0),
      f.P(0, a, 0),
      c.skirt,
    );
    quad4(out, 'white', f.P(0, a, 0), f.P(len, b, 0), f.P(len, y, 0), f.P(0, y, 0), c.white);
    const pump = midpoint(p[1], q[1]) < -11 && len > 17;
    if (pump) {
      strip(out, f, 0.24, len - 0.32, 1.07, 3.92, Math.ceil(len / (tier > 2 ? 1.29 : 1.8)), tier);
      if (tier > 1) fbox(out, 'frame', f, 0.16, len - 0.22, 0.92, 1.05, 0, 0.17, c.rail);
    } else if (vestibule && len > 0.7) {
      strip(out, f, 0.065, len - 0.065, 2.2, 4.66, Math.max(1, Math.round(len / 1.1)), tier);
    } else if (f.normal[0] < -0.8 && len > 10) {
      for (const at of [0.29, 0.7]) {
        const u = len * at;
        strip(out, f, u - 0.88, u + 0.88, 1.33, 2.92, 2, tier);
      }
    } else if (f.normal[1] > 0.75 && len > 10) {
      const width = Math.min(3.7, len * 0.21);
      for (const at of [0.23, 0.51, 0.79]) {
        const u = len * at;
        strip(
          out,
          f,
          u - width / 2,
          u + width / 2,
          2.47,
          3.7,
          Math.max(2, Math.round(width / 1.1)),
          tier,
        );
      }
    }
  }
  cap(out, 'roof', contour, 4.27, c.roof);
  const rounded = contour.filter(([x, z]) => x > 11 && z > 9);
  if (rounded.length > 2) {
    const enclosed = [[10, 9], ...rounded, [10, 15]];
    extrude(out, 'white', enclosed, 5.12, 5.46, c.bright, { top: false });
    cap(out, 'roof', enclosed, 5.46, c.roof);
  }
}
function barrel(out, zlo, zhi, tier) {
  const mid = midpoint(zlo, zhi),
    radius = (zhi - zlo) / 2;
  const samples = [6, 10, 16, 24][tier];
  const points = Array.from({ length: samples + 1 }, (_, i) => {
    const a = (Math.PI * i) / samples;
    return [mid - radius * Math.cos(a), ey + rise * Math.sin(a)];
  });
  for (let i = 0; i < samples; i++) {
    const [a, y] = points[i],
      [b, h] = points[i + 1];
    quad4(out, 'roof', [x0, y, a], [x0, h, b], [x1, h, b], [x1, y, a], c.roof);
    tri(out, 'white', [x0, ey, mid], [x0, h, b], [x0, y, a], c.bright);
    tri(out, 'white', [x1, ey, mid], [x1, y, a], [x1, h, b], c.shade);
  }
  const west = wallFace([x0, zlo], [x0, zhi]);
  const east = wallFace([x1, zhi], [x1, zlo]);
  for (const f of [west, east]) {
    const u = f.length / 2,
      w = 1.28;
    strip(out, f, u - w, u + w, ey + 0.4, ey + 1.01, 4, tier);
    if (tier > 2)
      fbox(
        out,
        'frame',
        f,
        u - w - 0.05,
        u + w + 0.05,
        ey + 0.33,
        ey + 0.395,
        -0.008,
        0.095,
        c.rail,
      );
  }
}
function model(out, tier) {
  skirt(out, tier);
  const wall = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  extrude(out, 'white', wall, 4.21, ey, c.white, { top: false });
  const back = wallFace([x1, z1], [x1, z0]);
  strip(out, back, back.length * 0.19, back.length * 0.79, 5.43, 6.32, 8, tier);
  const a = midpoint(z0, z1);
  barrel(out, z0, a, tier);
  barrel(out, a, z1, tier);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
