/**
 * Eastgate Centre: two long concrete wings of 24 bays, ledges and window ribbons on seven office
 * floors over a lattice band and tall shopfronts, four lattice stair towers on each street front,
 * a red mansard strip, 24 brick flues on each wing and a zigzag of glass gables over the atrium.
 * Counts and proportions are read from the open 2008 photograph of the south front
 * (reference-rights/open-review.md); lengths and widths are the mapped outlines.
 */
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { beam, loft, normalFor, radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { graph: 'brick', slot: 'wall', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_boardformed', slot: 'trim', roughness: 0.82, metallic: 0 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.82, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.13 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.08 },
  atrium: {
    name: 'glazed-atrium-canopy',
    localRef: 'palette:#feffff',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.75, 0.89, 0.83, 0.8],
    doubleSided: true,
  },
};

const wallGray = rgb('8f8a7b');
const ledge = rgb('b3ad9b');
const lattice = rgb('a8a28f');
const shade = rgb('3b4142');
const glass = rgb('4d5a5e');
const paneFrame = rgb('8b9190');
const brickRed = rgb('9c6550');
const flue = rgb('a56e57');
const flueCap = rgb('c5b699');
const plinth = rgb('9b978a');
const redRoof = rgb('b8614f');
const flatRoof = rgb('99958a');
const steel = rgb('74887e');
const canopy = rgb('9db5aa');
const vine = rgb('4f6a3a');
const ref = 'palette:#ffffff';

const BAYS = 24;
const STOREY = 3.7;
const OFFICES = 6.7;
const EAVE = 34.2;
const ROOF_TOP = 36.6;
const FOOT = -3.4;
// Stair towers stand on the third and ninth bays from each end of a street front.
const TOWERS = [2, 8, 15, 21];

function face(out, slot, points, color, upward = false) {
  if (upward && normalFor(points[0], points[1], points[2])[1] < 0) points = [...points].reverse();
  const n = normalFor(points[0], points[1], points[2]);
  if (points.length === 4) quad(out, slot, points, n, color);
  else out.addTriangle(slot, ref, points, n, [[0, 0], [1, 0], [0.5, 1]], color);
}

/** A wall line in metres: `at(s, y, o)` is s along it from a, y up, o out from the wall. */
function edge(a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  return { length, at: (s, y, o = 0) => [a[0] + (s * dx + o * dz) / length, y, a[1] + (s * dz - o * dx) / length] };
}

function pane(out, slot, f, s0, s1, y0, y1, o, color) {
  face(out, slot, [f.at(s0, y0, o), f.at(s0, y1, o), f.at(s1, y1, o), f.at(s1, y0, o)], color);
}

/** A bar on the wall: its front, and the top, bottom and ends that are asked for. */
function bar(out, slot, f, s0, s1, y0, y1, o, color, { top = true, bottom = true, ends = true, from = 0 } = {}) {
  pane(out, slot, f, s0, s1, y0, y1, o, color);
  if (top) face(out, slot, [f.at(s0, y1, o), f.at(s0, y1, from), f.at(s1, y1, from), f.at(s1, y1, o)], color);
  if (bottom) face(out, slot, [f.at(s0, y0, from), f.at(s0, y0, o), f.at(s1, y0, o), f.at(s1, y0, from)], color);
  if (ends) {
    face(out, slot, [f.at(s0, y0, from), f.at(s0, y1, from), f.at(s0, y1, o), f.at(s0, y0, o)], color);
    face(out, slot, [f.at(s1, y0, o), f.at(s1, y1, o), f.at(s1, y1, from), f.at(s1, y0, from)], color);
  }
}

/** The two arms of an X in the frame s0..s1, y0..y1, `w` thick. */
function cross(out, f, s0, s1, y0, y1, o, w, color) {
  const l = Math.hypot(s1 - s0, y1 - y0);
  const u = (w / 2) * ((y1 - y0) / l);
  const v = (w / 2) * ((s1 - s0) / l);
  face(out, 'concrete', [f.at(s0 + u, y0 - v, o), f.at(s0 - u, y0 + v, o), f.at(s1 - u, y1 + v, o), f.at(s1 + u, y1 - v, o)], color);
  face(out, 'concrete', [f.at(s0 - u, y1 - v, o + 0.03), f.at(s0 + u, y1 + v, o + 0.03), f.at(s1 + u, y0 + v, o + 0.03), f.at(s1 - u, y0 - v, o + 0.03)], color);
}

/** Ledges and window ribbons of one wall; `street` fronts also carry the vines and the lattice. */
function facade(out, f, detail, { bays, street }) {
  const bay = f.length / bays;
  const inset = detail ? 0.25 : 0;
  // Shopfronts and the open lattice of the plant floor over them.
  pane(out, 'glazing', f, 0.5, f.length - 0.5, 0.9, 4.75, 0.04, glass);
  pane(out, 'glazing', f, 0.5, f.length - 0.5, 5.15, 6.45, 0.04, shade);
  if (detail) bar(out, 'concrete', f, 0, f.length, 4.7, 5.15, 0.9, ledge, { bottom: detail > 1 });
  if (detail > 1 && street) {
    const count = bays * 2;
    for (let i = 0; i < count; i++) cross(out, f, ((i + 0.12) * f.length) / count, ((i + 0.88) * f.length) / count, 5.25, 6.35, 0.12, 0.24, lattice);
  }
  for (let k = 0; k < 7; k++) {
    const y = OFFICES + k * STOREY;
    // The solid band is 1.6 m, the ribbon over it 2.1 m.
    if (detail) {
      if (detail > 1) bar(out, 'concrete', f, 0, f.length, y - 0.15, y + 1.05, 0.42, wallGray);
      bar(out, 'concrete', f, inset, f.length - inset, y + 1.05, y + 1.42, 0.95, ledge, { bottom: detail > 1 });
    }
    pane(out, 'glazing', f, 0.35, f.length - 0.35, y + (detail ? 1.42 : 1.2), y + STOREY - 0.15, 0.05, glass);
    if (detail > 1) {
      pane(out, 'masonry', f, 0.35, f.length - 0.35, y + 1.42, y + 1.68, 0.1, brickRed);
      const fins = street ? 4 : 3;
      // None behind the stair towers, which cover their bays.
      for (let i = 0; i < bays; i++) for (let j = 0; j < fins && !(street && TOWERS.includes(i)); j++) {
        const s = (i + 0.2 + (0.6 * j) / (fins - 1)) * bay;
        pane(out, 'concrete', f, s - 0.17, s + 0.17, y + 1.68, y + STOREY - 0.15, 0.16, paneFrame);
      }
    }
  }
  // Bay piers, with the vines that hang over them on the street fronts.
  if (detail) {
    for (let i = 1; i < bays; i += detail > 1 ? 1 : 2) {
      const s = i * bay;
      pane(out, 'concrete', f, s - 0.45, s + 0.45, 6.55, EAVE - 0.8, 0.46, wallGray);
      if (detail < 2 || !street) continue;
      for (let k = 0; k < 7; k++) {
        const y = OFFICES + k * STOREY + 1.42;
        bar(out, 'concrete', f, s - 0.42, s + 0.42, y, y + 1.55, 0.78, vine, { bottom: false, from: 0.46 });
      }
    }
  }
  bar(out, 'concrete', f, 0, f.length, EAVE - 1.0, EAVE, detail ? 0.6 : 0.1, ledge, { ends: detail > 0, bottom: detail > 1 });
}

/** A lattice stair tower: dark core, corner posts, floor bands and two crosses on every floor. */
function tower(out, f, center, detail) {
  const half = 3.45;
  const depth = 2.1;
  const top = EAVE + 4.4;
  const s0 = center - half;
  const s1 = center + half;
  const core = detail ? 1.75 : depth;
  bar(out, 'concrete', f, s0, s1, FOOT, top, core, detail ? shade : lattice, { bottom: false, from: -2.6 });
  // The back of the head, seen across the flat roof.
  const [wide, high, rear] = detail ? [0.12, top + 0.2, -2.7] : [0, top, -2.6];
  face(out, 'concrete', [f.at(s0 - wide, EAVE, rear), f.at(s1 + wide, EAVE, rear), f.at(s1 + wide, high, rear), f.at(s0 - wide, high, rear)], lattice);
  if (!detail) return;
  for (const s of [s0, s1 - 1.05]) bar(out, 'concrete', f, s - 0.12, s + 1.17, FOOT, top + 0.35, depth + 0.12, lattice, { bottom: false, from: -2.7 });
  if (detail > 1) pane(out, 'concrete', f, center - 0.2, center + 0.2, 1.2, top, depth, lattice);
  for (let k = -1; k < 8; k++) {
    const y = OFFICES + k * STOREY;
    bar(out, 'concrete', f, s0 + 1.05, s1 - 1.05, y - 0.15, y + 0.85, depth, lattice, { ends: false, from: core, top: detail > 1, bottom: detail > 1 });
    if (k < 0) continue;
    for (const [a, b] of [[s0 + 1.1, center - 0.2], [center + 0.2, s1 - 1.1]]) cross(out, f, a, b, y + 1.0, y + STOREY - 0.3, depth - 0.06, 0.42, lattice);
  }
  bar(out, 'concrete', f, s0, s1, top - 0.35, top + 0.2, depth + 0.06, lattice, { ends: false, from: -2.7 });
}

/** A round brick flue with a flaring cap; pale courses ring the shaft close by. */
function chimney(out, [x, z], detail) {
  const sides = [4, 5, 8][detail];
  const turn = detail === 0 ? Math.PI / 4 : 0;
  const at = (y, r) => radialRing(y, r, r, sides, [x, z], turn);
  const r = detail === 0 ? 1.25 : 1.1;
  if (detail === 0) {
    loft(out, 'masonry', [at(ROOF_TOP - 0.1, r), at(41.7, r + 0.15)], flue);
    return;
  }
  loft(out, 'masonry', [at(ROOF_TOP - 0.1, r), at(40.7, r)], flue, { cap: false });
  loft(out, 'concrete', detail > 1 ? [at(40.7, r), at(41.45, 1.6), at(41.75, 1.5)] : [at(40.7, r), at(41.7, 1.6)], flueCap);
}

function footing(out, contour) {
  for (const [i, a] of contour.entries()) {
    const b = contour[(i + 1) % contour.length];
    face(out, 'foundation', [[a[0], FOOT, a[1]], [a[0], 0.6, a[1]], [b[0], 0.6, b[1]], [b[0], FOOT, b[1]]], plinth);
  }
}

/** The ring moved in by d on every side: for the mansard over the eaves. */
function insetRing(ring, d) {
  const cx = ring.reduce((sum, p) => sum + p[0], 0) / ring.length;
  const cz = ring.reduce((sum, p) => sum + p[1], 0) / ring.length;
  return ring.map(([x, z]) => [x - Math.sign(x - cx) * d, z - Math.sign(z - cz) * d]);
}

function wing(out, ring, contour, detail) {
  footing(out, detail > 1 ? contour : ring);
  const outerSign = Math.sign(ring[0][0] + ring[1][0]);
  for (const [i, a] of ring.entries()) {
    const f = edge(a, ring[(i + 1) % ring.length]);
    pane(out, 'concrete', f, 0, f.length, 0.6, EAVE, 0, wallGray);
    const long = f.length > 45;
    const street = long && Math.sign(f.at(f.length / 2, 0, 0)[0] - (ring[0][0] + ring[1][0] + ring[2][0] + ring[3][0]) / 4) === outerSign;
    facade(out, f, detail, { bays: long ? BAYS : 2, street });
    if (street) for (const bay of TOWERS) tower(out, f, ((bay + 0.5) * f.length) / BAYS, detail);
  }
  const inner = insetRing(ring, 2.5);
  for (const [i, a] of ring.entries()) {
    const j = (i + 1) % ring.length;
    const b = ring[j];
    face(out, 'roof', [[a[0], EAVE, a[1]], [inner[i][0], ROOF_TOP, inner[i][1]], [inner[j][0], ROOF_TOP, inner[j][1]], [b[0], EAVE, b[1]]], redRoof);
  }
  face(out, 'foundation', inner.map(([x, z]) => [x, ROOF_TOP, z]), flatRoof, true);
  const along = ring.map((p) => p[1]).sort((a, b) => a - b);
  const [z0, z1] = [(along[0] + along[1]) / 2, (along[2] + along[3]) / 2];
  const middle = (t) => {
    const ends = [ring.filter((p) => p[1] < 0), ring.filter((p) => p[1] > 0)].map((pair) => (pair[0][0] + pair[1][0]) / 2);
    return ends[0] + (ends[1] - ends[0]) * t;
  };
  for (let i = 0; i < BAYS; i++) {
    const t = (i + 0.5) / BAYS;
    chimney(out, [middle(t), z0 + (z1 - z0) * t], detail);
  }
}

function slab(out, points, heightAt) {
  const idx = earcut(points.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const p = idx.slice(i, i + 3).map((k) => [points[k][0], heightAt(...points[k]), points[k][1]]);
    face(out, 'foundation', p, plinth, true);
  }
}

function atrium(out, detail) {
  const x = 11.94;
  const { east, west } = site;
  const valley = 36.5;
  const peak = 39.9;
  const gables = 22;
  for (let j = 0; j < gables; j++) {
    const a = east + ((west - east) * j) / gables;
    const b = east + ((west - east) * (j + 1)) / gables;
    const m = (a + b) / 2;
    face(out, 'atrium', [[-x, valley, a], [x, valley, a], [x, peak, m], [-x, peak, m]], canopy, true);
    face(out, 'atrium', [[-x, peak, m], [x, peak, m], [x, valley, b], [-x, valley, b]], canopy, true);
    if (!detail) continue;
    for (const s of [-1, 1]) {
      face(out, 'atrium', s > 0 ? [[x, valley, b], [x, valley, a], [x, peak, m]] : [[-x, valley, a], [-x, valley, b], [-x, peak, m]], canopy);
      if (detail > 1) for (const [p, q] of [[a, m], [m, b]]) beam(out, 'metal', [s * (x + 0.06), p === a ? valley : peak, p], [s * (x + 0.06), p === a ? peak : valley, q], 0.16, 0.16, steel);
    }
  }
  for (const s of [-1, 1]) box(out, 'metal', [s * x - 0.2, valley - 0.35, east], [s * x + 0.2, valley - 0.03, west], steel);
  if (!detail) return;
  // Steel legs carry the glass over the flat roofs on both sides.
  for (let j = 0; j <= gables; j += detail > 1 ? 2 : 11) {
    const z = east + ((west - east) * j) / gables;
    beam(out, 'metal', [-x, valley - 0.2, z], [x, valley - 0.2, z], 0.24, 0.24, steel);
  }
  for (let i = 0; i < 4; i++) {
    const z = east + ((i + 0.5) / 4) * (west - east);
    for (const k of [1, 3, 5]) {
      const y = OFFICES + k * STOREY;
      box(out, 'metal', [-x, y, z - 0.92], [x, y + 0.32, z + 0.92], steel);
      for (const s of [-1, 1]) beam(out, 'metal', [-x, y + 1.2, z + s * 0.89], [x, y + 1.2, z + s * 0.89], 0.1, 0.1, steel);
    }
  }
  for (const [i, z] of [east, west].entries()) {
    const threshold = site.entryLevels[i === 0 ? 1 : 0];
    const y0 = threshold + 0.25;
    const inside = z + (i === 0 ? 0.65 : -0.65);
    const posts = detail > 1 ? 13 : 7;
    for (let k = 1; k < posts; k++) {
      const xk = -x + (2 * x * k) / posts;
      beam(out, 'metal', [xk, y0 + 4.2, inside], [xk, valley - 0.2, inside], 0.12, 0.14, steel);
    }
    for (const y of [y0 + 4.2, 13.6, 21, 28.4]) beam(out, 'metal', [-x, y, inside], [x, y, inside], 0.22, 0.24, steel);
    beam(out, 'concrete', [-11.6, y0 + 4.6, z], [11.6, y0 + 4.6, z], 1.2, 0.3, ledge);
    const apron = site.aprons[i === 0 ? 1 : 0];
    const mark = site.landings[i === 0 ? 1 : 0];
    slab(out, apron, (along, station) => {
      const t = Math.max(0, Math.min(1, (Math.abs(station - z) - 0.23) / 2.42));
      const bank = along < 0 ? mark.sideStep[0] : mark.sideStep[1];
      return threshold + t * (mark.toe - threshold + Math.abs(along / 7) * bank);
    });
  }
  slab(out, site.rings[0], (_x, z) => {
    const blend = Math.max(0, Math.min(1, (z - east) / (west - east)));
    return site.entryLevels[1] * (1 - blend) + site.entryLevels[0] * blend;
  });
}

function build(out, detail) {
  wing(out, site.rings[1], site.perimeter[0], detail);
  wing(out, site.rings[2], site.perimeter[1], detail);
  atrium(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
