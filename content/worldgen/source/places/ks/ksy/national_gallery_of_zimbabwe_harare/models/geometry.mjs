/**
 * National Gallery of Zimbabwe. Plan: OSM way 297170048. Street front: two openly licensed
 * photographs, measured from their vanishing points. Units are metres; y 0 is the entrance floor.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

const ref = 'palette:#ffffff';
export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.85, metallic: 0 },
  trim: { graph: 'concrete_panel', slot: 'trim', roughness: 0.82, metallic: 0 },
  foundation: { graph: 'concrete_boardformed', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.11 },
  tile: { graph: 'tile_glazed', slot: 'wall', roughness: 0.68, metallic: 0 },
  glass: { name: 'glazed-shopfront', slot: 'window', localRef: ref, roughness: 0.24, metallic: 0.22 },
};

const marble = [0.78, 0.71, 0.62];
const concrete = [0.6, 0.57, 0.5];
const column = [0.4, 0.37, 0.31];
const slab = [0.19, 0.17, 0.145];
const beige = [0.56, 0.46, 0.33];
const stone = [0.5, 0.47, 0.4];
const roofGrey = [0.4, 0.39, 0.36];
const glass = [0.2, 0.28, 0.34];
const shade = [0.075, 0.09, 0.095];
const louvre = [0.13, 0.17, 0.19];
const fin = [0.5, 0.51, 0.5];
const white = [0.86, 0.86, 0.84];
const darkTile = [0.03, 0.045, 0.075];
const water = [0.08, 0.19, 0.15];

const { ring, deep, recess, pool, steps } = site;
const front = site.frontZ;
const soffit = 3.65;
const sill = 4.35;
const transom = 5.1;
const head = 7.25;
const top = 8.15;
const back = front - recess.depth;

function face(out, slot, points, color, up = false) {
  const p = up && normalFor(points[0], points[1], points[2])[1] < 0 ? [...points].reverse() : points;
  const normal = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, normal, color);
  else if (p.length === 3) out.addTriangle(slot, ref, p, normal, [[0, 0], [1, 0], [0, 1]], color);
  else out.addConvexPolygon(slot, ref, p, normal, (q) => [q[0], q[1]], color);
}
function edge(a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const span = Math.hypot(dx, dz);
  return { span, at: (t, y, r = 0) => [a[0] + dx * t + (r * dz) / span, y, a[1] + dz * t - (r * dx) / span] };
}
function band(out, f, slot, color, a, b, y0, y1, r = 0) {
  face(out, slot, [f.at(a, y0, r), f.at(a, y1, r), f.at(b, y1, r), f.at(b, y0, r)], color);
}
/** The plan moved out by d metres (in, when negative), corners mitred. */
function grown(plan, d) {
  return plan.map((p, i) => {
    const prev = plan[(i + plan.length - 1) % plan.length];
    const next = plan[(i + 1) % plan.length];
    const n = [[prev, p], [p, next]].map(([a, b]) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    });
    const k = d / (1 + n[0][0] * n[1][0] + n[0][1] * n[1][1]);
    return [p[0] + k * (n[0][0] + n[1][0]), p[1] + k * (n[0][1] + n[1][1])];
  });
}
function flat(out, slot, plan, y, color, up = true) {
  const indices = earcut(plan.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [plan[j][0], y, plan[j][1]]);
    if (normalFor(p[0], p[1], p[2])[1] > 0 !== up) p.reverse();
    face(out, slot, p, color);
  }
}
function sides(out, slot, plan, y0, y1, color, inward = false) {
  plan.forEach((a, i) => {
    const b = plan[(i + 1) % plan.length];
    band(out, inward ? edge(b, a) : edge(a, b), slot, color, 0, 1, y0, y1);
  });
}
/** A level strip between two plans with the same corners. */
function rimStrip(out, slot, outer, inner, y, color, up) {
  outer.forEach((a, i) => {
    const j = (i + 1) % outer.length;
    const p = [a, outer[j], inner[j], inner[i]].map(([x, z]) => [x, y, z]);
    if (normalFor(p[0], p[1], p[2])[1] > 0 !== up) p.reverse();
    face(out, slot, p, color);
  });
}
/** A rectangle on the street front, r metres before the plane z. */
function pane(out, slot, color, x0, x1, y0, y1, r, z = front) {
  face(out, slot, [[x0, y0, z + r], [x1, y0, z + r], [x1, y1, z + r], [x0, y1, z + r]], color);
}

/** Upper street glazing: tall panes over a louvre band, narrow fins every 1.1 m. */
function streetGlazing(out, x0, x1, detail) {
  if (!detail) return pane(out, 'glass', glass, x0, x1, sill, head, 0.05);
  pane(out, 'glass', glass, x0, x1, transom, head, 0.05);
  pane(out, 'glass', louvre, x0, x1, sill, transom, 0.05);
  pane(out, 'metal', fin, x0, x1, transom - 0.05, transom + 0.05, 0.09);
  const n = Math.round((x1 - x0) / (detail === 2 ? 1.1 : 2.2));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    if (detail === 2) box(out, 'metal', [x - 0.04, sill, front], [x + 0.04, head, front + 0.14], fin);
    else pane(out, 'metal', fin, x - 0.06, x + 0.06, sill, head, 0.12);
  }
}
/** Mosaic: a newly drawn pattern of discs and shards on a gold ground, in the colours of the original, not a copy. */
const navy = [0.03, 0.06, 0.2];
const blue = [0.08, 0.2, 0.5];
const sky = [0.25, 0.48, 0.7];
const teal = [0.04, 0.3, 0.32];
const plum = [0.25, 0.05, 0.14];
const coral = [0.75, 0.2, 0.13];
const orange = [0.75, 0.32, 0.07];
const cream = [0.78, 0.7, 0.5];
const green = [0.1, 0.32, 0.14];
const gold = [0.5, 0.34, 0.09];
// Corners in metres from the lower left corner of the 9.6 by 2.9 m panel.
const shards = [
  [navy, [[0.6, 0.6], [1.5, 0.4], [1.75, 1.5], [0.75, 1.2]]],
  [green, [[1.2, 1.3], [1.95, 0.75], [2.2, 2.45], [1.35, 2.4]]],
  [blue, [[1.95, 0.5], [2.9, 0.45], [2.75, 2.4], [2.1, 2.35]]],
  [plum, [[3.6, 0.4], [4.5, 0.5], [4.3, 1.4], [3.5, 1.5]]],
  [sky, [[4.4, 0.45], [5.3, 0.4], [5.6, 2.2], [4.9, 2.3]]],
  [teal, [[5.4, 0.55], [6.3, 0.4], [6.5, 2.4], [5.8, 2.45]]],
  [coral, [[6.2, 0.6], [6.75, 0.5], [6.7, 1.6]]],
  [navy, [[7.6, 0.45], [8.3, 0.6], [8.1, 2.3], [7.5, 2.2]]],
  [sky, [[8.2, 0.5], [9, 0.9], [9.1, 2.1], [8.4, 2.35]]],
];
const discs = [
  [1.25, 1.75, 0.55, [cream, green, orange]],
  [3.25, 1.35, 0.95, [teal, orange, cream, plum]],
  [4.75, 1.6, 0.85, [cream, navy, blue]],
  [7.15, 1.7, 0.85, [orange, plum, sky, coral]],
  [8.75, 1.45, 0.45, [cream, green]],
];
function mosaic(out, detail) {
  const [x0, x1] = site.mosaic;
  pane(out, 'tile', gold, x0, x1, sill, head, 0.05);
  const at = (u, v, r) => [x0 + u, sill + v, front + r];
  for (const [color, points] of shards)
    face(out, 'tile', points.map(([u, v]) => at(u, v, 0.09)), color);
  const n = detail === 2 ? 20 : detail ? 12 : 6;
  for (const [u, v, radius, colors] of discs)
    colors.forEach((color, k) => {
      if (!detail && k > 1) return;
      const r = radius * (1 - k / colors.length);
      face(out, 'tile', Array.from({ length: n }, (_, i) => at(u + r * Math.cos((i * 2 * Math.PI) / n), v + r * Math.sin((i * 2 * Math.PI) / n), 0.13 + 0.04 * k)), color);
    });
  if (!detail) return;
  for (const [y, color] of [[0, navy], [0.09, teal], [2.72, green], [2.81, navy]])
    pane(out, 'tile', color, x0, x1, sill + y, sill + y + 0.09, 0.09);
}
/** Ribbon of windows on a side or rear wall; its length follows a plain rule, since no open photo shows these walls. */
function ribbon(out, f, y0, y1, detail) {
  const a = 1.6 / f.span;
  band(out, f, 'glass', shade.map((v) => v * 1.7), a, 1 - a, y0, y1, 0.04);
  if (!detail) return;
  const n = Math.max(1, Math.round((f.span - 3.2) / (detail === 2 ? 2.4 : 4.8)));
  for (let i = 0; i <= n; i++) {
    const t = a + ((1 - 2 * a) * i) / n;
    band(out, f, 'metal', fin, t - 0.05 / f.span, t + 0.05 / f.span, y0, y1, 0.08);
  }
}

/** The set-back ground floor behind the columns, the entrance doors and the stone end wall. */
function entrance(out, detail) {
  const left = ring[2][0] + 0.4;
  const right = recess.right;
  const [d0, d1] = recess.doors;
  pane(out, 'foundation', slab, left, d0, 0, 1, 0.05, back);
  pane(out, 'glass', shade, left + 0.4, d0 - 3.6, 1.05, 3.05, 0.05, back);
  pane(out, 'foundation', slab, d0 - 3.5, d0, 1, 2.1, 0.05, back);
  pane(out, 'glass', shade, d0, d1, 0.02, 3.05, 0.05, back);
  face(out, 'foundation', [[right - 0.05, 0, back], [right - 0.05, 0, front - 0.45], [right - 0.05, soffit, front - 0.45], [right - 0.05, soffit, back]], beige);
  // Ground floor right of the entrance: plain wall under one strip of high windows.
  const r = front - 0.45;
  pane(out, 'glass', shade, right + 1, ring[1][0] - 1, 2.35, 3.25, 0.05, r);
  if (!detail) return;
  const step = detail === 2 ? 1.2 : 3.6;
  const posts = (a, b, y0, y1, z) => {
    const n = Math.round((b - a) / step);
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      pane(out, 'metal', fin, x - 0.05, x + 0.05, y0, y1, 0.1, z);
    }
  };
  posts(left + 0.4, d0 - 3.6, 1.05, 3.05, back);
  posts(d0, d1, 0.02, 3.05, back);
  posts(right + 1, ring[1][0] - 1, 2.35, 3.25, r);
  pane(out, 'metal', fin, d0, d1, 2.2, 2.3, 0.14, back);
}
/** The long pool the columns stand in, its walkway wall and its pale stone rim. */
function basin(out) {
  const { x0, x1, inner, outer, level } = pool;
  const z0 = front - inner;
  const z1 = front + outer;
  face(out, 'glass', [[x0, level, z0], [x0, level, z1], [x1, level, z1], [x1, level, z0]], water, true);
  face(out, 'tile', [[x0, level - 0.05, z0], [x1, level - 0.05, z0], [x1, 0, z0], [x0, 0, z0]], darkTile);
  face(out, 'tile', [[x0, level - 0.05, front], [x0, level - 0.05, z0], [x0, 0, z0], [x0, 0, front]], darkTile);
  box(out, 'foundation', [x0 - 0.4, deep, z1], [x1 + 0.6, -0.34, z1 + 0.4], stone);
  box(out, 'roof', [x0 - 0.45, -0.34, z1 - 0.05], [x1 + 0.6, -0.26, z1 + 0.45], marble);
  box(out, 'foundation', [x0 - 0.4, deep, front + 0.01], [x0, -0.26, z1], stone);
  box(out, 'foundation', [x1, deep, z0], [x1 + 0.6, 0.02, z1], stone);
}
function stairs(out) {
  const { x0, x1, count, rise, run } = steps;
  for (let i = 0; i < count; i++)
    box(out, 'roof', [x0, i === count - 1 ? deep : -(i + 1) * rise - 0.02, front - 0.02], [x1, -i * rise, front + 1.2 + i * run], concrete);
}
/** Four low glazed ridges over the main hall: an open interior photo shows four roof lights between beams. */
function roofLights(out, y) {
  const { x0, x1, z0, width, gap, rise } = site.roofLights;
  for (let i = 0; i < 4; i++) {
    const a = z0 + i * (width + gap);
    const b = a + width;
    const m = (a + b) / 2;
    const eave = y + 0.35;
    sides(out, 'trim', [[x0, a], [x1, a], [x1, b], [x0, b]], y, eave, concrete);
    face(out, 'glass', [[x0, eave, a], [x0, eave + rise, m], [x1, eave + rise, m], [x1, eave, a]], [0.5, 0.57, 0.58], true);
    face(out, 'glass', [[x0, eave + rise, m], [x0, eave, b], [x1, eave, b], [x1, eave + rise, m]], [0.5, 0.57, 0.58], true);
    face(out, 'trim', [[x0, eave, a], [x0, eave, b], [x0, eave + rise, m]], concrete);
    face(out, 'trim', [[x1, eave, b], [x1, eave, a], [x1, eave + rise, m]], concrete);
  }
}

function gallery(out, detail) {
  const [rearRight, right, left, ...rest] = ring;
  const x = recess.right;
  // Base down into the ground, open where the pool passes under the upper floor.
  ring.forEach((a, i) => {
    const f = edge(a, ring[(i + 1) % ring.length]);
    if (i !== site.frontEdge) return band(out, f, 'foundation', stone, 0, 1, deep, 0);
    const t = (v) => (a[0] - v) / f.span;
    band(out, f, 'foundation', stone, 0, t(pool.x1 + 0.6), deep, 0);
    band(out, f, 'foundation', stone, t(pool.x0), 1, deep, 0);
  });
  const p0 = front - pool.inner;
  flat(out, 'trim', [[left[0], back], [x, back], [x, front], [pool.x1 + 0.6, front], [pool.x1 + 0.6, p0], [pool.x0, p0], [pool.x0, front], [left[0], front]], 0, concrete);
  flat(out, 'trim', [[x, front - 0.45], [right[0], front - 0.45], [right[0], front], [x, front]], 0, concrete);
  // Ground floor: set back behind the columns, almost flush right of the entrance.
  const lower = [rearRight, [right[0], front - 0.45], [x, front - 0.45], [x, back], [left[0], back], ...rest];
  sides(out, 'wall', lower, 0, soffit, marble.map((v) => v * 0.93));
  // Upper floor between two projecting marble bands, with a shallow parapet.
  sides(out, 'wall', ring, sill, head, marble);
  const low = grown(ring, 0.2);
  const high = grown(ring, 0.28);
  flat(out, 'wall', low, soffit, concrete, false);
  sides(out, 'wall', low, soffit, sill, marble);
  rimStrip(out, 'wall', low, ring, sill, marble, true);
  rimStrip(out, 'wall', high, ring, head, marble, false);
  sides(out, 'wall', high, head, top, marble);
  const inside = grown(ring, -0.3);
  rimStrip(out, 'wall', high, inside, top, marble, true);
  sides(out, 'wall', inside, top - 0.35, top, marble, true);
  flat(out, 'roof', inside, top - 0.35, roofGrey);
  roofLights(out, top - 0.35);

  streetGlazing(out, site.mosaic[1] + 0.1, right[0] - 0.5, detail);
  mosaic(out, detail);
  ring.forEach((a, i) => {
    if (i === site.frontEdge) return;
    const f = edge(a, ring[(i + 1) % ring.length]);
    if (f.span < 9) return;
    ribbon(out, f, 5.1, 6.9, detail);
    // The end walls of the ground floor stop at the recess.
    if (i !== site.frontEdge + 1) ribbon(out, f, 1.05, 2.85, detail);
  });
  entrance(out, detail);
  basin(out);
  stairs(out);
  for (const cx of site.columns) {
    const wet = cx > pool.x0 && cx < pool.x1;
    tube(out, 'roof', [cx, wet ? pool.level - 0.05 : 0, front - 1.6], [cx, soffit, front - 1.6], 0.25, column, detail === 2 ? 14 : detail ? 8 : 4);
  }
  if (detail !== 2) return;
  const z = front - pool.inner - 0.12;
  box(out, 'metal', [pool.x0, 0.95, z - 0.03], [pool.x1, 1.01, z + 0.03], white);
  box(out, 'metal', [pool.x0, 0.1, z - 0.02], [pool.x1, 0.14, z + 0.02], white);
  for (let v = pool.x0; v <= pool.x1 + 0.01; v += 0.32) pane(out, 'metal', white, v - 0.025, v + 0.025, 0.12, 0.97, 0, z);
}
export const buildSkyline = (out) => gallery(out, 0);
export const buildDistrict = (out) => gallery(out, 1);
export const buildMaster = (out) => gallery(out, 2);
