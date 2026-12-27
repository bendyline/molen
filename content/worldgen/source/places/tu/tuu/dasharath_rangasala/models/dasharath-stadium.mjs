import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, profile } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.93 },
  field: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.96 },
  shade: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const dressing = rgb('a8a899'),
  roof = rgb('bfc6be'),
  glazing = rgb('59625d');
const grass = rgb('758e56'),
  track = rgb('9f5d54'),
  paint = rgb('dfdbca');
const colors = ['869daa', '9a9466', '9b726e', '83966e', '788e9e', '8f9774'].map(rgb);
const straightHalf = 44.1;
const inner = 37.4,
  outer = 48.6;

function capsule(radius, y, n) {
  const points = [];
  for (let i = 0; i <= n; i++) {
    const a = (i * Math.PI) / n;
    points.push([radius * Math.cos(a), y, straightHalf + radius * Math.sin(a)]);
  }
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i * Math.PI) / n;
    points.push([radius * Math.cos(a), y, -straightHalf + radius * Math.sin(a)]);
  }
  return points;
}
function strip(out, a, b, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad4(out, 'field', a[i], a[j], b[j], b[i], color);
  }
}
function bowl(out, n, steps) {
  const depth = 13.4;
  for (let j = 0; j < steps; j++) {
    const r = outer + (depth * j) / steps,
      r1 = outer + (depth * (j + 1)) / steps;
    const y = 0.14 + (j * 6.78) / steps,
      y1 = 0.14 + ((j + 1) * 6.78) / steps;
    const a = capsule(r, y, n),
      b = capsule(r, y1, n),
      c = capsule(r1, y1, n),
      outerBase = capsule(r1, 0, n);
    for (let k = 0; k < a.length; k++) {
      const q = (k + 1) % a.length;
      const gate = k === 2 || k === n - 2 || k === n + 3 || k === 2 * n - 1;
      if (gate) continue;
      const seat = colors[Math.floor((k * colors.length) / a.length)];
      quad4(out, 'concrete', a[k], a[q], b[q], b[k], dressing);
      quad4(out, 'trim', b[k], b[q], c[q], c[k], j % 3 === 0 ? dressing : seat);
      if (j === steps - 1) quad4(out, 'concrete', outerBase[q], outerBase[k], c[k], c[q], dressing);
    }
  }
}
// Grey roof of way 654424035, around the east straight and both ends.
// Leave the west straight open for the separate white main stand canopy.
function galleryRoof(out, tier) {
  const n = tier === 2 ? 24 : tier === 1 ? 15 : 9;
  const innerEdge = capsule(50, 13, n);
  const outerEdge = capsule(65, 11.9, n);
  const start = n + 1 + Math.round(n * 0.18);
  const end = Math.round(n * 0.66);
  const lower = ([x, y, z]) => [x, y - 0.48, z];
  const grey = rgb('858787');
  for (let i = start; i !== end; i = (i + 1) % innerEdge.length) {
    const j = (i + 1) % innerEdge.length;
    const a = innerEdge[i], b = innerEdge[j], c = outerEdge[j], d = outerEdge[i];
    quad4(out, 'roof', a, b, c, d, grey);
    quad4(out, 'roof', lower(d), lower(c), lower(b), lower(a), glazing);
    quad4(out, 'roof', a, lower(a), lower(b), b, grey);
    quad4(out, 'roof', d, c, lower(c), lower(d), grey);
    if (i === start) quad4(out, 'roof', a, d, lower(d), lower(a), grey);
    if (j === end) quad4(out, 'roof', b, lower(b), lower(c), c, grey);
    if (tier && i % 2 === 0) {
      const x = a[0] * 0.3 + d[0] * 0.7, z = a[2] * 0.3 + d[2] * 0.7;
      box(out, 'trim', [x - 0.14, 0, z - 0.14], [x + 0.14, 11.94, z + 0.14], paint);
    }
  }
  if (tier) {
    for (let z = -42; z <= 42; z += 14)
      box(out, 'trim', [60.3, 0, z - 0.14], [60.6, 11.94, z + 0.14], paint);
  }
}
function stands(out, tier) {
  box(out, 'concrete', [-74.46, 0, -42.1], [-59.14, 10.81, 49.0], dressing);
  box(out, 'shade', [-59.15, 8.48, -41.88], [-59.09, 11.77, 40.67], glazing);
  box(out, 'roof', [-75.17, 13.02, -43.2], [-48.59, 14.16, 41.73], roof);
  const y0 = 12.94,
    beamY = 14.12;
  if (tier) {
    const n = tier === 2 ? 14 : 8;
    for (let j = 0; j < n; j++) {
      const z = -41 + (81 * j) / (n - 1);
      box(out, 'trim', [-70.49, 10.62, z - 0.147], [-70.19, beamY, z + 0.147], paint);
      quad4(
        out,
        'roof',
        [-70.44, y0, z - 0.1],
        [-49.05, beamY, z - 0.1],
        [-49.05, beamY, z + 0.1],
        [-70.44, y0, z + 0.1],
        roof,
      );
    }
    box(out, 'trim', [-49.18, 12.8, -43.16], [-48.59, 13.22, 41.68], paint);
  }
}
function light(out, x, z, tier) {
  const y = 30.7;
  profile(
    out,
    [
      [0, 0.57, 0.57],
      [y, 0.19, 0.19, 'roof', roof],
    ],
    tier ? 8 : 6,
    [x, z],
  );
  box(out, 'roof', [x - 1.87, y - 0.45, z - 0.41], [x + 1.87, y + 0.76, z + 0.41], glazing);
}
function fieldLines(out, tier) {
  const y = 0.034;
  for (const x of [-33, 33])
    box(out, 'field', [x - 0.08, y, -52.4], [x + 0.08, y + 0.012, 52.4], paint);
  for (const z of [-52.4, 0, 52.4])
    box(out, 'field', [-33, y, z - 0.08], [33, y + 0.012, z + 0.08], paint);
  for (const s of [-1, 1]) {
    for (const x of [-19.7, 19.7]) {
      box(
        out,
        'field',
        [x - 0.08, y, Math.min(36.0 * s, 52.4 * s)],
        [x + 0.08, y + 0.012, Math.max(36.0 * s, 52.4 * s)],
        paint,
      );
    }
    box(out, 'field', [-19.7, y, 36.0 * s - 0.08], [19.7, y + 0.012, 36.0 * s + 0.08], paint);
  }
  const n = tier === 2 ? 32 : 18;
  const circle = (r) =>
    Array.from({ length: n }, (_, i) => [
      r * Math.cos((i * 2 * Math.PI) / n),
      y + 0.014,
      r * Math.sin((i * 2 * Math.PI) / n),
    ]);
  strip(out, circle(8.95), circle(9.14), paint);
}
function build(out, tier) {
  const n = tier === 2 ? 22 : tier === 1 ? 13 : 7;
  const edge = capsule(inner, 0.024, n);
  for (let i = 0; i < edge.length; i++)
    tri(out, 'field', [0, 0.024, 0], edge[(i + 1) % edge.length], edge[i], grass);
  strip(out, capsule(inner, 0.027, n), capsule(outer, 0.027, n), track);
  if (tier) {
    const lanes = tier === 2 ? 7 : 4;
    for (let j = 1; j <= lanes; j++) {
      const r = inner + ((outer - inner) * j) / (lanes + 1);
      strip(out, capsule(r - 0.045, 0.032, n), capsule(r + 0.045, 0.032, n), paint);
    }
    fieldLines(out, tier);
  }
  bowl(out, n, tier === 2 ? 7 : tier === 1 ? 3 : 1);
  stands(out, tier);
  galleryRoof(out, tier);
  for (const [x, z] of [
    [-65, -75],
    [64, -75],
    [-65, 74],
    [64, 74],
  ])
    light(out, x, z, tier);
}
export const buildMaster = layered(outward((out) => build(out, 2)));
export const buildDistrict = layered(outward((out) => build(out, 1)));
export const buildSkyline = layered(outward((out) => build(out, 0)));
