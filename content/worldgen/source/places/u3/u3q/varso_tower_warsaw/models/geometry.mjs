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
const canopyGlass = rgb('44687f');
const dark = rgb('426174');
const green = [rgb('5a7151'), rgb('70805a'), rgb('536d54')];
// Read from daylight photographs: deep blue glass in dark-edged bays, pale piers, whitish louvres.
const BLUE = [rgb('48709a'), rgb('547ea6'), rgb('416690'), rgb('4b749c')];
const SLOT_GLASS = rgb('3c5c7a');
const REVEAL = rgb('4a4f55');
const PIER = rgb('b4b5b2');
const BEAM = rgb('9d9a93');
const LOUVRE = rgb('d9d9d6');
const SLAT = rgb('85807d');
const JOINT = rgb('39424b');
const FRAME = rgb('a9b4bb');
const GUARD = rgb('8fb0c4');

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
function side(out, a, b, bottom, top, kind, detail) {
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
  panel('glass', 0, 1, bottom, top, 0, lobby ? canopyGlass : BLUE[1]);
  if (detail === 0) return;
  panel('metal', 0, 1, top - 0.16, top + 0.025, 0.044, silver);
  const panels = Math.max(1, Math.round(span / (lobby ? 3.05 : 2.65)));
  for (let i = 1; i < panels; i++) {
    const f = i / panels, half = (lobby ? 0.077 : 0.055) / span;
    panel('metal', f - half, f + half, bottom, top - 0.12, 0.065, silver);
  }
}
function sides(out, polygons, bottom, top, kind, detail) {
  for (const polygon of polygons)
    for (const ring of polygon)
      for (const [i, b] of ring.slice(1).entries()) side(out, ring[i], b, bottom, top, kind, detail);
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
/* ------------------------------------------------------------------ the shaft */

/**
 * Plan of the shaft, from the mapped outline: straight glass faces with a recess at either short end. The
 * lower volume stops at 177 m, the middle one at 205 m, the L of the highest slab at 230 m.
 */
const P = {
  westEnd: [-31.65, -10.33],
  westIn: [-27, -10.33],
  westOut: [-27, -18.92],
  westCap: [-29.56, -18.92],
  northWest: [-30, -26.53],
  northEast: [6.92, -26.42],
  corner: [9.12, -25],
  eastEnd: [24.87, 0.53],
  eastCap: [24.35, 1.92],
  eastOut: [21.73, 1.92],
  eastIn: [21.73, 10.87],
  southEast: [24.27, 10.87],
  south: [24.72, 18.47],
  mastSouth: [-11.56, 18.4],
  mastWest: [-15.17, 15.86],
  // middle and upper volumes
  middleWest: [-27, -17.96],
  middleNorth: [3.4, -18.17],
  middleEast: [15.91, 3],
  middleSlot: [21.73, 3],
  innerWest: [-20.13, -10.33],
  innerBend: [-9.73, 7.17],
  innerTurn: [-5.58, 9.13],
  innerEast: [16.47, 9.28],
  innerEnd: [16.47, 10.87],
};
const LOWER = [P.westEnd, P.westIn, P.westOut, P.westCap, P.northWest, P.northEast, P.corner, P.eastEnd, P.eastCap, P.eastOut, P.eastIn, P.southEast, P.south, P.mastSouth, P.mastWest];
const MIDDLE = [P.westEnd, P.westIn, P.middleWest, P.middleNorth, P.middleEast, P.middleSlot, P.eastIn, P.southEast, P.south, P.mastSouth, P.mastWest];
const UPPER = [P.westEnd, P.innerWest, P.innerBend, P.innerTurn, P.innerEast, P.innerEnd, P.southEast, P.south, P.mastSouth, P.mastWest];
const ring = (points) => [[...points, points[0]].map(([x, z]) => [x, z])];

const FOOT = 12;
const BELT = 17.5; // louvres above the lobby
const STEP = 15.95; // one tall window: four floors
const ROOF = 230;
const [LOUVRE_LOW, LOUVRE_GLASS, LOUVRE_HIGH] = [193, 205.5, 213.5];
const RECESS = 0.5;

/** Drawing on one face: u in metres along it from `a`, d outwards. */
function wall(out, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], span = Math.hypot(dx, dz), nx = dz / span, nz = -dx / span;
  const at = (u, y, d) => [a[0] + (dx * u) / span + nx * d, y, a[1] + (dz * u) / span + nz * d];
  return {
    span,
    at,
    panel: (slot, l, r, low, high, d, tint) => face(out, slot, at(r, low, d), at(l, low, d), at(l, high, d), at(r, high, d), tint),
  };
}
const pickTint = (i, k) => BLUE[(i * 5 + k * 3 + ((i * k) % 3)) % 4];

/** A glass face: bays [from, to] in metres with dark recessed joints between them, crossed every four floors. */
function glazed(out, a, b, bays, top, detail, { from = FOOT, crown = false, seed = 0 } = {}) {
  const w = wall(out, a, b), deep = detail >= 2 ? RECESS : 0;
  let u = 0;
  for (const [l, r] of [...bays, [w.span, w.span]]) {
    if (l - u > 0.02) w.panel('metal', u, l, from, top, -deep, REVEAL);
    u = r;
  }
  const belt = from === FOOT ? BELT : from;
  const glassTop = crown ? LOUVRE_LOW : top;
  const lines = [];
  for (let y = belt; y < glassTop - 0.5; y += STEP) lines.push(y);
  bays.forEach(([l, r], i) => {
    const cells = detail === 0 ? [[belt, glassTop]] : lines.map((y, k) => [y, lines[k + 1] ?? glassTop]);
    cells.forEach(([y, Y], k) => w.panel('glass', l, r, y, Y, 0, detail === 0 ? BLUE[(i + seed) % 4] : pickTint(i + seed, k)));
    if (belt > from) w.panel('metal', l, r, from, belt, 0, SLAT);
    if (crown) {
      w.panel('metal', l, r, LOUVRE_LOW, LOUVRE_GLASS, 0, LOUVRE);
      w.panel('glass', l, r, LOUVRE_GLASS, LOUVRE_HIGH, 0, BLUE[i % 4]);
      w.panel('metal', l, r, LOUVRE_HIGH, top, 0, LOUVRE);
    }
    if (detail < 2) return;
    // Returns into the joints, silver edges, glazing bars and floor lines.
    for (const [e, flip] of [[l, false], [r, true]]) {
      const c = [w.at(e, from, 0), w.at(e, from, -deep), w.at(e, top, -deep), w.at(e, top, 0)];
      face(out, 'metal', ...(flip ? c.reverse() : c), FRAME);
    }
    const thin = detail === 3 ? 0.05 : 0.08;
    for (const e of [l + 0.09, r - 0.09]) w.panel('metal', e - 0.09, e + 0.09, belt, top, 0.05, FRAME);
    const modules = Math.max(1, Math.round((r - l) / 2.4));
    for (let m = 1; m < modules; m++) {
      const e = l + ((r - l) * m) / modules;
      w.panel('metal', e - thin, e + thin, belt, glassTop, 0.05, JOINT);
      if (crown) w.panel('metal', e - thin, e + thin, LOUVRE_GLASS, LOUVRE_HIGH, 0.05, JOINT);
    }
    if (detail === 3)
      for (const [y, Y] of cells)
        for (let f = 1; f < 4; f++) {
          const h = y + (STEP * f) / 4;
          if (h < Y - 0.5) w.panel('metal', l + 0.18, r - 0.18, h - 0.05, h + 0.05, 0.05, JOINT);
        }
    if (belt > from) for (let h = from + 0.6; h < belt - 0.3; h += detail === 3 ? 0.7 : 1.4) w.panel('metal', l, r, h, h + 0.22, 0.05, JOINT);
    if (crown) {
      const count = Math.round((r - l) / (detail === 3 ? 0.62 : 1.24)), half = ((r - l) / count) * 0.2;
      for (const [y, Y] of [[LOUVRE_LOW, LOUVRE_GLASS], [LOUVRE_HIGH, top]])
        for (let s = 0; s < count; s++) {
          const e = l + ((r - l) * (s + 0.5)) / count;
          w.panel('metal', e - half, e + half, y + 0.3, Y - 0.3, 0.05, SLAT);
        }
    }
  });
  // The strong dark line at every fourth floor.
  const first = bays[0][0], last = bays.at(-1)[1], half = [0.42, 0.34, 0.24, 0.2][detail];
  for (const y of [...lines.slice(belt > from ? 0 : 1), ...(crown ? [LOUVRE_LOW, LOUVRE_GLASS, LOUVRE_HIGH] : [])])
    if (detail < 2) w.panel('metal', first, last, y - half, y + half, 0.08, JOINT);
    else for (const [l, r] of bays) w.panel('metal', l, r, y - half, y + half, 0.09, JOINT);
}

/** The recess at a short end: set-back glass behind beams at every other floor, a dark plant floor half way and on top. */
function ladder(out, a, b, detail) {
  const w = wall(out, a, b);
  w.panel('glass', 0, w.span, FOOT, 97.2, 0, SLOT_GLASS);
  w.panel('metal', 0, w.span, 97.2, 105, 0, REVEAL);
  w.panel('glass', 0, w.span, 105, 198.4, 0, SLOT_GLASS);
  w.panel('metal', 0, w.span, 198.4, 205, 0, REVEAL);
  if (detail >= 2)
    for (let i = 1; i < 5; i++) {
      const e = (w.span * i) / 5;
      w.panel('metal', e - 0.09, e + 0.09, FOOT, 205, 0.05, JOINT);
    }
  const every = detail === 0 ? STEP : STEP / 2;
  for (let y = BELT; y < 206; y += every) {
    const [low, high, d] = [y - 0.55, y + 0.55, 0.9];
    w.panel('metal', 0, w.span, low, high, d, BEAM);
    if (detail === 0) continue;
    face(out, 'metal', w.at(w.span, high, d), w.at(0, high, d), w.at(0, high, 0), w.at(w.span, high, 0), BEAM);
    face(out, 'metal', w.at(w.span, low, 0), w.at(0, low, 0), w.at(0, low, d), w.at(w.span, low, d), REVEAL);
  }
}

function shaft(out, detail) {
  const face30 = (a, b, top, options) => glazed(out, a, b, options.bays, top, detail, options);
  // North face, its corner and the east face stop at 177 m.
  face30(P.northWest, P.northEast, 177, { bays: [[0, 3.7], [4.75, 11.8], [12.85, 19.9], [20.9, 28.1], [29.1, 36.1]] });
  face30(P.northEast, P.corner, 177, { bays: [[0.35, 2.1]], seed: 2 });
  face30(P.corner, P.eastEnd, 177, { bays: [[0.2, 7.17], [8.07, 15.24], [16.14, 23.31], [24.2, 29.9]], seed: 1 });
  face30(P.westCap, P.northWest, 177, { bays: [[1, 7.4]], seed: 3 });
  // South-east end, south face, the corner by the mast and the west face rise to 230 m.
  face30(P.southEast, P.south, ROOF, { bays: [[1.1, 7.4]], crown: true });
  face30(P.south, P.mastSouth, ROOF, { bays: [[0.2, 3.65], [4.7, 11.75], [12.74, 19.97], [20.96, 27.96], [28.94, 35.2]], crown: true, seed: 1 });
  face30(P.mastSouth, P.mastWest, ROOF, { bays: [[0.8, 3.6]], seed: 2 });
  face30(P.mastWest, P.westEnd, ROOF, { bays: [[0.6, 7.5], [8.4, 15.57], [16.5, 23.65], [24.55, 30.8]], crown: true, seed: 3 });
  // Set-back faces of the middle volume and the louvred inner faces of the highest slab.
  face30(P.middleWest, P.middleNorth, 205, { from: 177, bays: [[0.2, 6.9], [7.8, 14.7], [15.6, 22.5], [23.4, 30.2]] });
  face30(P.middleNorth, P.middleEast, 205, { from: 177, bays: [[0.2, 7.6], [8.5, 16.1], [17, 24.4]], seed: 2 });
  for (const [a, b, bays] of [[P.innerWest, P.innerBend, 3], [P.innerBend, P.innerTurn, 1], [P.innerTurn, P.innerEast, 3]]) {
    const w = wall(out, a, b), each = w.span / bays;
    w.panel('metal', 0, w.span, 205, ROOF, 0, LOUVRE);
    if (detail > 0) for (let i = 0; i <= bays; i++) w.panel('metal', Math.max(0, i * each - 0.45), Math.min(w.span, i * each + 0.45), 205, ROOF, 0.06, REVEAL);
    if (detail >= 2) {
      const count = Math.round(w.span / (detail === 3 ? 0.7 : 1.4));
      for (let s = 0; s < count; s++) {
        const e = (w.span * (s + 0.5)) / count;
        if (Math.abs(e / each - Math.round(e / each)) * each > 0.7) w.panel('metal', e - 0.13, e + 0.13, 205.4, ROOF - 0.4, 0.05, SLAT);
      }
    }
  }
  // Plain cheeks beside the recesses.
  for (const [a, b, low, high] of [
    [P.eastEnd, P.eastCap, FOOT, 177],
    [P.middleEast, P.middleSlot, 177, 205],
    [P.innerEast, P.innerEnd, 205, ROOF],
    [P.innerEnd, P.eastIn, 205, ROOF],
    [P.westEnd, [-30.9, -10.33], FOOT, ROOF],
    [P.westIn, P.innerWest, 205, ROOF],
  ]) {
    const w = wall(out, a, b);
    w.panel('metal', 0, w.span, low, high, 0, REVEAL);
  }
  ladder(out, [21.73, 3.05], [21.73, 9.93], detail);
  ladder(out, [-27, -11.27], [-27, -17.98], detail);
  // Two pale piers stand on either side of each recess and rise over the roofs beside them.
  for (const [x, X, z, Z, low, high] of [
    [21.7, 24.9, 1.9, 3.08, plan.foundation, 209],
    [21.7, 24.85, 9.9, 10.89, plan.foundation, 231.6],
    [-30.9, -26.97, -11.3, -10.3, 11.9, 231.6],
    [-30.1, -26.97, -18.95, -17.95, 11.9, 209],
  ])
    abox(out, 'metal', [x, low, z], [X, high, Z], PIER);
  if (detail > 0) horizontal(out, [ring(LOWER)], FOOT, 'metal', SLAT, true);
  horizontal(out, [ring(LOWER)], 177, 'roof', roofTint);
  horizontal(out, [ring(MIDDLE)], 205, 'roof', roofTint);
  horizontal(out, [ring(UPPER)], ROOF, 'roof', roofTint);
  // Glass guard rails round the terraces.
  const guards = [
    [P.northWest, P.northEast, 177], [P.northEast, P.corner, 177], [P.corner, P.eastEnd, 177], [P.westCap, P.northWest, 177],
    [P.middleWest, P.middleNorth, 205], [P.middleNorth, P.middleEast, 205],
    [P.southEast, P.south, ROOF], [P.south, P.mastSouth, ROOF], [P.mastSouth, P.mastWest, ROOF], [P.mastWest, P.westEnd, ROOF],
  ];
  if (detail > 0)
    for (const [a, b, y] of guards) {
      const w = wall(out, a, b);
      for (const d of [0, -0.12]) {
        const [l, r] = d ? [w.span, 0] : [0, w.span];
        w.panel('glass', l, r, y, y + 1.3, d, GUARD);
      }
      face(out, 'metal', w.at(w.span, y + 1.3, 0), w.at(0, y + 1.3, 0), w.at(0, y + 1.3, -0.12), w.at(w.span, y + 1.3, -0.12), FRAME);
    }
}

/** The mast at the south-west corner: a slim tube with four broad rings and a small one. */
function antenna(out, detail) {
  const [x, z] = plan.mast[0].centre, centre = [x, z];
  const n = [5, 6, 8, 12][detail];
  const tube = (y, r) => radialRing(y, r, r, n, centre);
  loft(out, 'metal', [tube(193, 1.5), tube(234, 1.3), tube(262, 0.75), tube(290, 0.42), tube(310, 0.09)], silver);
  for (const [y, r] of [[233.5, 3.5], [243, 3.4], [252.5, 3.3], [264.5, 3.2], [287, 1.7]].slice(0, detail === 0 ? 4 : 5)) {
    const t = 0.35;
    if (detail < 2) loft(out, 'metal', [tube(y - t, 0.4), tube(y, r), tube(y + t, 0.4)], silver);
    else loft(out, 'metal', [tube(y - t, 0.4), tube(y - t, r), tube(y + t, r), tube(y + t, 0.4)], silver);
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
  horizontal(out, plan.roofs.podiumRoof, 12, 'roof', roofTint);
  // A second sheet just below, without the hole for the shaft, closes the slits at its joints and piers.
  if (detail > 0) horizontal(out, plan.lobby.map(([outer]) => [outer]), 11.96, 'roof', roofTint);
  shaft(out, detail);
  if (detail > 0) sides(out, plan.canopies, 11.52, 12, 'canopy', detail);
  horizontal(out, plan.canopies, 12, 'metal', silver);
  horizontal(out, plan.canopies, 11.52, 'metal', anodized, true);
  if (detail > 0) for (const entry of plan.entrances) frontDoor(out, entry, detail);
  antenna(out, detail);
  garden(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
