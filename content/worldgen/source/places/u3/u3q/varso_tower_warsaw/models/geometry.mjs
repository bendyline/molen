import {
  abox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { plan } from './plan.mjs';

export const surfaces = {
  stone: { graph: 'stone_granite', slot: 'foundation', roughness: 0.82 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.24 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.89 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.18 },
  trees: { localRef: 'palette:#ffffff', name: 'Terrace foliage', slot: 'trim', roughness: 0.93 },
};
const floor = rgb('a39f92');
const paleStone = rgb('cbc5b2');
const silver = rgb('b3bdc1');
const anodized = rgb('788c96');
const roofTint = rgb('858c8f');
const glazing = rgb('7394a1');
const bright = rgb('87a6b4');
const lowIron = rgb('617e8e');
const dark = rgb('426174');
const canopyGlass = rgb('527784');
const green = [rgb('5a7151'), rgb('70805a'), rgb('536d54')];

function face(out, slot, a, b, c, d, tint) {
  triangle(out, slot, a, b, c, tint);
  triangle(out, slot, a, c, d, tint);
}
function triangle(out, slot, a, b, c, tint) {
  const [x, y, z] = b.map((v, i) => v - a[i]);
  const [u, v, w] = c.map((s, i) => s - a[i]);
  if (Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u) > 0.0003)
    tri(out, slot, a, b, c, tint);
}
function horizontal(out, polygons, y, slot, tint, underside = false) {
  for (const polygon of polygons) {
    const rings = polygon.map((ring) => ring.slice(0, -1));
    const vertices = rings.flat();
    const holes = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
    const indices = earcut(vertices.flat(), holes);
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = indices.slice(i, i + 3).map((j) => vertices[j]);
      const upward = ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])) > 0;
      const corners = (upward !== underside ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y, z]);
      triangle(out, slot, ...corners, tint);
    }
  }
}
function side(out, a, b, bottom, top, kind, detail, index) {
  const dx = b[0] - a[0], dz = b[1] - a[1], span = Math.hypot(dx, dz);
  if (span < 0.024) return;
  const nx = dz / span, nz = -dx / span;
  const at = (f, y, d) => [a[0] + dx * f + nx * d, y, a[1] + dz * f + nz * d];
  const panel = (slot, l, r, low, high, depth, tint) =>
    face(out, slot, at(r, low, depth), at(l, low, depth), at(l, high, depth), at(r, high, depth), tint);
  if (kind === 'base') {
    panel('stone', 0, 1, bottom, top, 0, floor);
    return;
  }
  if (kind === 'canopy') {
    panel('metal', 0, 1, bottom, top, 0, silver);
    return;
  }
  const lobby = kind === 'lobby';
  const rail = kind === 'rail';
  const tint = lobby ? canopyGlass : rail ? bright : [glazing, bright, lowIron, glazing][index % 4];
  panel('glass', 0, 1, bottom, top, 0, tint);
  panel('metal', 0, 1, top - 0.16, top + 0.025, 0.044, silver);
  if (!lobby && !rail && detail > 0) {
    const spacing = detail === 3 ? 4.17 : detail === 2 ? 8.34 : 16.68;
    for (let y = 12 + spacing; y < top - 0.38; y += spacing) {
      if (y <= bottom + 0.18) continue;
      panel('metal', 0, 1, y, y + (detail >= 2 ? 0.18 : 0.31), 0.047, anodized);
    }
  }
  if (detail === 0 && !lobby) return;
  const bay = lobby ? 3.05 : rail ? 2.65 : [12, 5.9, 3.9, 1.98][detail];
  const panels = Math.max(1, Math.round(span / bay));
  for (let i = 1; i < panels; i++) {
    const f = i / panels, half = (lobby ? 0.077 : 0.055) / span;
    panel('metal', f - half, f + half, bottom, top - 0.12, 0.065, silver);
    if (detail >= 2 && !rail && !lobby && i % 3 === 0) {
      const x = f + half * 1.43;
      panel('glass', f + half * 1.6, Math.min(1, x + 0.34 / span), bottom, top - 0.17, 0.055, lowIron);
    }
  }
}
function sides(out, polygons, bottom, top, kind, detail) {
  for (const polygon of polygons)
    for (const ring of polygon)
      for (const [i, b] of ring.slice(1).entries()) side(out, ring[i], b, bottom, top, kind, detail, i);
}
function frontDoor(out, entry, detail) {
  const at = (u, y, d) => [
    entry.mid[0] + u * entry.tangent[0] + d * entry.normal[0],
    y,
    entry.mid[1] + u * entry.tangent[1] + d * entry.normal[1],
  ];
  const { threshold, toeDepth } = entry;
  for (let i = 1; i < entry.toes.length; i++) {
    const [a, y] = entry.toes[i - 1], [b, z] = entry.toes[i];
    face(out, 'stone', at(a, y, toeDepth), at(a, threshold, -0.18), at(b, threshold, -0.18), at(b, z, toeDepth), paleStone);
    face(out, 'stone', at(a, y, toeDepth), at(b, z, toeDepth), at(b, -1.1, toeDepth), at(a, -1.1, toeDepth), floor);
  }
  for (const [u, y] of [entry.toes[0], entry.toes.at(-1)]) {
    const corners = [at(u, y, toeDepth), at(u, threshold, -0.18), at(u, -1.1, -0.18), at(u, -1.1, toeDepth)];
    if (u > 0) corners.reverse();
    face(out, 'stone', ...corners, floor);
  }
  const half = entry.width / 2;
  const panel = (slot, left, right, lo, hi, depth, tint) =>
    face(out, slot, at(right, lo, depth), at(left, lo, depth), at(left, hi, depth), at(right, hi, depth), tint);
  panel('glass', -half, half, threshold - 0.075, threshold + 3.35, 0.095, dark);
  panel('metal', -half, half, threshold + 3.22, threshold + 3.39, 0.118, silver);
  if (detail > 0)
    for (const u of [-half + 0.045, -half * 0.36, 0, half * 0.36, half - 0.045])
      panel('metal', u - 0.044, u + 0.044, threshold - 0.075, threshold + 3.35, 0.12, silver);
}
function antenna(out, detail) {
  const [shoe, barrel, tip] = plan.mast;
  const n = [6, 8, 10, 12][detail];
  const ring = (y, r, c) => radialRing(y, r, r, n, c);
  loft(out, 'metal', [ring(225, shoe.radius, shoe.centre), ring(234, 1.43, shoe.centre), ring(260, 0.71, barrel.centre), ring(260.12, tip.radius, tip.centre), ring(288, 0.32, tip.centre), ring(310, 0.082, tip.centre)], silver);
  if (detail >= 2) {
    for (const [y, radius, c] of [[234, 1.47, shoe.centre], [259.65, 0.75, barrel.centre], [273.55, 0.54, tip.centre], [293.55, 0.29, tip.centre]])
      loft(out, 'metal', [ring(y, radius, c), ring(y + 0.49, radius * 0.99, c)], anodized);
  }
}
function garden(out, detail) {
  if (detail === 0) return;
  for (const [i, [x, z]] of plan.trees.entries()) {
    if (detail === 1 && i % 2) continue;
    abox(out, 'stone', [x - 0.84, 205.061, z - 0.84], [x + 0.84, 205.28, z + 0.84], floor);
    const crown = 1.18 + 0.11 * (i % 3);
    if (detail >= 2) abox(out, 'trees', [x - 0.07, 205.26, z - 0.07], [x + 0.07, 207.53, z + 0.07], rgb('887665'));
    sphere(out, 'trees', [x, 207.35 + 0.2 * (i % 3), z], [crown, crown * 1.11, crown], green[i % 3], detail === 3 ? 10 : 6, detail === 3 ? 5 : 3);
  }
}
function build(out, detail) {
  sides(out, plan.lobby, plan.foundation, 0.17, 'base', detail);
  sides(out, plan.lobby, 0.17, 12, 'lobby', detail);
  sides(out, plan.tower, 12, 177, 'tower', detail);
  sides(out, plan.stage205, 177, 205, 'tower', detail);
  sides(out, plan.stage230, 205, 230, 'tower', detail);
  sides(out, plan.stage230, 230, 233.85, 'rail', detail);
  for (const [polygons, height] of [[plan.roofs.podiumRoof, 12], [plan.roofs.aboveShoulder, 177], [plan.roofs.exposedTerrace, 205], [plan.roofs.upperTerrace, 230]])
    horizontal(out, polygons, height, 'roof', roofTint);
  sides(out, plan.canopies, 11.52, 12, 'canopy', detail);
  horizontal(out, plan.canopies, 12, 'metal', silver);
  horizontal(out, plan.canopies, 11.52, 'metal', anodized, true);
  for (const entry of plan.entrances) frontDoor(out, entry, detail);
  antenna(out, detail);
  garden(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
