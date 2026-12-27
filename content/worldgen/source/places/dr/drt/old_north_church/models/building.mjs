/**
 * Old North Church (Christ Church), Boston, 1723: a plain brick box with two tiers of round-headed
 * windows and a slate gable roof, a square brick tower on Salem Street, and the white wooden steeple
 * of 1955 on it: a balustrade with corner obelisks, the belfry with its paired louvres, the small
 * window stage where the lanterns hung, and a tapering spire with the banner weathervane.
 *
 * Frame (footprint.json): the middle of the nave is the origin, +Z runs out through the tower to
 * Salem Street. Plan from the map; heights read from a long view up Hull Street, scaled by the tower's
 * mapped width of 6.9 m. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, fan, fbox, lathe, outwardRing, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  white: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const pick = (detail, ...values) => values[detail];

/** A flat rectangle on a wall, d meters in front of it. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An opening's outline from its left foot over the head to its right foot, as [u, y]. `rise` is the
 * height of the curved head: half the width for a round arch, less for a segmental one, 0 for none. */
function outline({ u, half, low, high, rise = 0 }, steps) {
  if (rise <= 0) return [[u - half, low], [u - half, high], [u + half, high], [u + half, low]];
  const spring = high - rise;
  const R = (half * half + rise * rise) / (2 * rise);
  const open = Math.atan2(half, R - rise);
  const head = [];
  for (let i = 0; i <= steps * 2; i++) {
    const a = -open + (i / (steps * 2)) * 2 * open;
    head.push([u + R * Math.sin(a), spring + rise - R + R * Math.cos(a)]);
  }
  head[0] = [u - half, spring];
  head[steps * 2] = [u + half, spring];
  return [[u - half, low], ...head, [u + half, low]];
}

/** An outline filled in: glass, a door, louvres. */
const pane = (out, slot, F, points, d, color) =>
  fan(out, slot, points.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** The sides of an opening between two outlines: front at dA, back at dB, seen from inside it. */
function reveal(out, slot, F, a, b, dA, dB, color, closed = false) {
  const n = a.length;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[j], dB), F.P(...a[j], dA), color);
  }
}

/** A wall u0..u1, y0..y1 with openings cut through it (ordered along u, none above another), each
 * with its sides and a pane `depth` behind the wall. */
function pierced(out, slot, F, [u0, u1], [y0, y1], holes, color, { d = 0, steps = 4, depth = 0.25, glass = 'glass', tint, sides = slot, sideColor = color } = {}) {
  let at = u0;
  for (const hole of holes) {
    const o = outline(hole, steps);
    const left = hole.u - hole.half,
      right = hole.u + hole.half;
    if (left > at + 0.002) flat(out, slot, F, at, left, y0, y1, d, color);
    if (hole.low > y0 + 0.002) flat(out, slot, F, left, right, y0, hole.low, d, color);
    for (let i = 1; i + 2 < o.length; i++) {
      if (y1 - Math.max(o[i][1], o[i + 1][1]) < 0.002 && Math.abs(o[i][1] - o[i + 1][1]) < 0.002) continue;
      quad4(out, slot, F.P(...o[i], d), F.P(...o[i + 1], d), F.P(o[i + 1][0], y1, d), F.P(o[i][0], y1, d), color);
    }
    const back = d - (hole.depth ?? depth);
    reveal(out, sides, F, o, o, d, back, sideColor, true);
    pane(out, hole.slot ?? glass, F, o, back, hole.tint ?? tint);
    at = right;
  }
  if (u1 > at + 0.002) flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** The same wall at any level: cut through nearby, panes laid on a plain wall from farther off. */
function punched(out, slot, F, span, heights, holes, color, detail, options = {}) {
  const { d = 0, steps = pick(detail, 2, 2, 3, 6), glass = 'glass', tint, proud = pick(detail, 0.14, 0.1, 0.05, 0.05), plain = false } = options;
  if (detail >= 2 && !plain) return pierced(out, slot, F, span, heights, holes, color, { ...options, steps });
  flat(out, slot, F, span[0], span[1], heights[0], heights[1], d, color);
  for (const hole of holes) pane(out, hole.slot ?? glass, F, outline(hole, steps), d + proud, hole.tint ?? tint);
}

/** A raised border round an opening: its face, its outer edge and its inner edge back to the wall. */
function surround(out, slot, F, hole, width, proud, color, detail, { d = 0, steps = pick(detail, 2, 2, 3, 6), sill = 0 } = {}) {
  const wide = { ...hole, half: hole.half + width, high: hole.high + width, rise: hole.rise ? hole.rise + width * (hole.rise / hole.half) : 0 };
  const o = outline(hole, steps),
    w = outline(wide, steps);
  if (detail < 2) return pane(out, slot, F, w, d + proud * 0.5, color);
  for (let i = 0; i + 1 < o.length; i++)
    quad4(out, slot, F.P(...o[i], d + proud), F.P(...o[i + 1], d + proud), F.P(...w[i + 1], d + proud), F.P(...w[i], d + proud), color);
  if (detail === 3) {
    reveal(out, slot, F, o, o, d + proud, d, color);
    reveal(out, slot, F, w, w, d, d + proud, color);
  }
  if (sill > 0) fbox(out, slot, F, wide.u - wide.half - 0.05, wide.u + wide.half + 0.05, hole.low - sill, hole.low, d, d + proud + 0.08, color, { bottom: detail === 3 });
}

/** Glazing bars laid just before a pane: `cols` by `rows` lights, following a curved head. */
function sash(out, slot, F, hole, cols, rows, d, width, color) {
  const { u, half, low, high, rise = 0 } = hole;
  const spring = high - rise;
  const R = rise > 0 ? (half * half + rise * rise) / (2 * rise) : 0;
  const top = (x) => (rise > 0 ? high - R + Math.sqrt(Math.max(0, R * R - x * x)) : high);
  for (let i = 1; i < cols; i++) {
    const x = -half + (2 * half * i) / cols;
    flat(out, slot, F, u + x - width / 2, u + x + width / 2, low, top(Math.abs(x) + width / 2), d, color);
  }
  const bars = rise > 0 ? rows : rows - 1;
  for (let i = 1; i <= bars; i++) {
    const y = low + ((spring - low) * i) / rows;
    flat(out, slot, F, u - half, u + half, y - width / 2, y + width / 2, d + 0.01, color);
  }
}

/** An outward ring moved `d` meters out along its corners' miters. */
function offsetRing(ring, d) {
  const n = ring.length;
  const normal = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return ring.map((p, i) => {
    const a = normal(ring[(i + n - 1) % n], p),
      b = normal(p, ring[(i + 1) % n]);
    const k = d / (1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

/** A profile of [out, up] points carried round a closed plan: cornices, plinths, parapets, or a whole
 * stepped solid, closed on top when `cap` is set. */
function sweep(out, slot, plan, profile, color, { cap = false, capSlot = slot, capColor = color } = {}) {
  const ring = outwardRing(plan);
  const rings = profile.map(([d]) => (d === 0 ? ring : offsetRing(ring, d)));
  for (let j = 0; j + 1 < profile.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      const [a, b, c, e] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      quad4(out, slot, [a[0], profile[j][1], a[1]], [b[0], profile[j][1], b[1]], [c[0], profile[j + 1][1], c[1]], [e[0], profile[j + 1][1], e[1]], color);
    }
  if (cap) {
    const y = profile.at(-1)[1];
    if (!out.addCap(capSlot, 'palette:#ffffff', rings.at(-1), [], () => y, [0, 1, 0], (p) => p, capColor)) throw new Error('sweep: cap failed');
  }
}

/** The four corners of a rectangle in plan. */
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** The four walls of a rectangle in plan: front (+Z), right (+X), back, left, each u = 0 at its left end. */
const sides = (x0, z0, x1, z1) => [
  wallFace([x0, z1], [x1, z1]),
  wallFace([x1, z1], [x1, z0]),
  wallFace([x1, z0], [x0, z0]),
  wallFace([x0, z0], [x0, z1]),
];

/** Small blocks under a cornice along one wall. */
function dentils(out, slot, F, u0, u1, y, Y, d, D, pitch, width, color) {
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    fbox(out, slot, F, u - width / 2, u + width / 2, y, Y, d, D, color, { bottom: true });
  }
}

/** A balustrade on a wall line: rails and balusters up close, a rail over a pale strip from afar. */
function balustrade(out, slot, F, u0, u1, y, Y, d, detail, color, { thick = 0.3, pitch = 0.45, width = 0.18, shade = color } = {}) {
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, u0, u1, y, y + h * 0.16, d - thick, d, color);
  fbox(out, slot, F, u0, u1, Y - h * 0.16, Y, d - thick, d, color, { bottom: true });
  if (detail === 2) pitch *= 2;
  const n = Math.max(1, Math.round((u1 - u0) / pitch));
  const w = detail === 2 ? width * 1.7 : width;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const a = y + h * 0.16,
      b = Y - h * 0.16;
    if (detail === 3) fbox(out, slot, F, u - w / 2, u + w / 2, a, b, d - thick / 2 - w / 2, d - thick / 2 + w / 2, shade);
    else {
      flat(out, slot, F, u - w / 2, u + w / 2, a, b, d - thick / 2, shade);
      quad4(out, slot, F.P(u + w / 2, a, d - thick / 2 - 0.01), F.P(u - w / 2, a, d - thick / 2 - 0.01), F.P(u - w / 2, b, d - thick / 2 - 0.01), F.P(u + w / 2, b, d - thick / 2 - 0.01), shade);
    }
  }
}

/** A turned stone urn or ball finial. */
function urn(out, slot, x, y, z, h, detail, color) {
  const r = h * 0.24;
  if (detail < 2) return lathe(out, slot, [x, z], [[y, r * 0.8, r * 0.8], [y + h * 0.55, r, r], [y + h, 0, 0]], 4, color, { rotation: Math.PI / 4 });
  lathe(out, slot, [x, z], [
    [y, r * 0.8, r * 0.8],
    [y + h * 0.12, r * 0.45, r * 0.45],
    [y + h * 0.3, r * 0.6, r * 0.6],
    [y + h * 0.55, r, r],
    [y + h * 0.68, r * 0.5, r * 0.5],
    [y + h, 0, 0],
  ], pick(detail, 4, 4, 5, 8), color);
}

/** A raw level wrapped for the World: outward faces, then no two materials on one plane. */
const grown = (draw, maxTriangles, over, options = {}) =>
  layered(outward(draw, { maxTriangles, ...options }), { over });

/** A gable roof with a real thickness: ridge along u at d = 0, eaves W to each side. */
function slabRoof(out, slot, F, u0, u1, W, ye, yr, t, color, edge = slot, edgeColor = color) {
  const q = (s, c, ...p) => quad4(out, s, ...p.map((v) => F.P(...v)), c);
  q(slot, color, [u0, ye, W], [u1, ye, W], [u1, yr, 0], [u0, yr, 0]);
  q(slot, color, [u1, ye, -W], [u0, ye, -W], [u0, yr, 0], [u1, yr, 0]);
  q(edge, edgeColor, [u1, ye - t, W], [u0, ye - t, W], [u0, yr - t, 0], [u1, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, -W], [u1, ye - t, -W], [u1, yr - t, 0], [u0, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, W], [u1, ye - t, W], [u1, ye, W], [u0, ye, W]);
  q(edge, edgeColor, [u1, ye - t, -W], [u0, ye - t, -W], [u0, ye, -W], [u1, ye, -W]);
  q(edge, edgeColor, [u0, ye - t, W], [u0, ye, W], [u0, yr, 0], [u0, yr - t, 0]);
  q(edge, edgeColor, [u0, ye - t, -W], [u0, yr - t, 0], [u0, yr, 0], [u0, ye, -W]);
  q(edge, edgeColor, [u1, ye, W], [u1, ye - t, W], [u1, yr - t, 0], [u1, yr, 0]);
  q(edge, edgeColor, [u1, yr - t, 0], [u1, ye - t, -W], [u1, ye, -W], [u1, yr, 0]);
}


const BRICK = rgb('ab7563'),
  WHITE = rgb('efeee8'),
  SHADE = rgb('d3d2ca'),
  SLATE = rgb('7f857c'),
  STONE = rgb('b9b4a4'),
  DOOR = rgb('a5232a'),
  GLASS = rgb('3d454b'),
  LOUVRE = rgb('8d938f'),
  DARK = rgb('2f3a38'),
  GOLD = rgb('c99a3a'),
  IRON = rgb('33363a');

const HX = 7.6,
  Z0 = -10.4,
  Z1 = 10.4,
  EAVE = 10.8,
  RIDGE = 16.6;
const T = 3.45,
  TZ0 = 8.9,
  TZ1 = 15.8,
  TC = (TZ0 + TZ1) / 2;

/** A round-headed sash window with its white frame. */
function sashWindow(out, F, hole, detail, cols = 3, rows = 4) {
  if (detail > 0) surround(out, 'white', F, hole, 0.14, 0.08, WHITE, detail, { sill: detail > 1 ? 0.14 : 0 });
  if (detail === 3) sash(out, 'white', F, hole, cols, rows, -0.16, 0.05, WHITE);
}

function body(out, detail) {
  const [, right, back, left] = sides(-HX, Z0, HX, Z1);
  const tiers = [
    [1.6, 4.2],
    [6.5, 9.1],
  ];
  const MID = 5.2;
  const rows = (F, us, u0, u1) => {
    if (detail < 2) {
      const holes = tiers.flatMap(([low, high]) => us.map((u) => ({ u, half: 0.65, low, high, rise: 0.65 })));
      punched(out, 'brick', F, [u0, u1], [-2.2, EAVE], holes, BRICK, detail, { tint: GLASS });
      if (detail === 1) for (const h of holes) sashWindow(out, F, h, 1);
      return;
    }
    tiers.forEach(([low, high], k) => {
      const holes = us.map((u) => ({ u, half: 0.65, low, high, rise: 0.65 }));
      punched(out, 'brick', F, [u0, u1], k ? [MID, EAVE] : [-2.2, MID], holes, BRICK, detail, { tint: GLASS, depth: 0.22 });
      for (const h of holes) sashWindow(out, F, h, detail);
    });
    flat(out, 'brick', F, u0, u1, MID - 0.1, MID + 0.12, 0.05, rgb('b8826f'));
  };
  const L = Z1 - Z0;
  const bays = [0.1, 0.3, 0.5, 0.7, 0.9].map((t) => t * L);
  rows(right, bays, 0, L);
  rows(left, bays, 0, L);
  const G = facade([0, Z1], [1, 0]);
  rows(G, [-5.55], -HX, -T + 0.01);
  rows(G, [5.55], T - 0.01, HX);
  // The back wall either side of the apse, then above it.
  const K = facade([0, Z0], [-1, 0]);
  rows(K, [-5.4], -HX, -3.2);
  rows(K, [5.4], 3.2, HX);
  if (detail > 1) for (const u of [-3.2, 3.2]) flat(out, 'brick', K, u - 0.02, u + 0.02, -2.2, EAVE, 0, BRICK);
  // Gables, with the little window in the back one.
  const gable = (F, half) => {
    const y = (u) => EAVE + (RIDGE - EAVE) * (1 - Math.abs(u) / (HX + 0.55)) - 0.02;
    fan(out, 'brick', [F.P(-half, EAVE - 0.01, 0), F.P(half, EAVE - 0.01, 0), F.P(half, y(half), 0), F.P(0, y(0), 0), F.P(-half, y(half), 0)], BRICK);
  };
  gable(G, HX);
  gable(K, HX);
  flat(out, 'brick', K, -3.2, 3.2, 9, EAVE, 0, BRICK);
  const attic = { u: 0, half: 0.6, low: 12.6, high: 14.6, rise: 0.6 };
  if (detail > 0) surround(out, 'white', K, attic, 0.14, 0.1, WHITE, detail);
  pane(out, 'glass', K, outline(attic, pick(detail, 2, 2, 3, 6)), pick(detail, 0.14, 0.12, 0.04, 0.04), GLASS);
  // The roof, its white eaves and the raking boards; a cornice crosses the front under the gable.
  slabRoof(out, 'slate', facade([0, Z1 + 0.45], [0, -1]), 0, L + 0.9, HX + 0.55, EAVE + 0.12, RIDGE + 0.1, 0.42, SLATE, 'white', WHITE);
  for (const F of [right, left])
    fbox(out, 'white', F, detail < 2 ? 0 : -0.3, detail < 2 ? L : L + 0.3, EAVE - 0.75, EAVE - 0.1, -0.05, 0.4, WHITE, { bottom: true });
  for (const [a, b] of [[-HX - 0.3, -T], [T, HX + 0.3]]) fbox(out, 'white', G, a, b, EAVE - 0.75, EAVE + 0.02, -0.05, 0.4, WHITE, { bottom: true });
  if (detail === 3)
    for (const F of [right, left]) dentils(out, 'white', F, 0, L, EAVE - 0.95, EAVE - 0.74, 0, 0.16, 0.6, 0.26, WHITE);
}

function apse(out, detail) {
  const n = pick(detail, 4, 6, 8, 12);
  const ring = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * Math.PI;
    return [3.2 * Math.cos(a), Z0 - 2.8 * Math.sin(a)];
  });
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    const at = ([x, z], y, k = 1) => [x * k, y, Z0 + (z - Z0) * k];
    quad4(out, 'brick', at(a, -2.2), at(b, -2.2), at(b, 9.4), at(a, 9.4), BRICK);
    quad4(out, 'white', at(a, 9.4), at(b, 9.4), at(b, 9.5, 1.09), at(a, 9.5, 1.09), WHITE);
    quad4(out, 'white', at(a, 9.5, 1.09), at(b, 9.5, 1.09), at(b, 9.95, 1.09), at(a, 9.95, 1.09), WHITE);
    tri(out, 'slate', at(a, 9.95, 1.09), at(b, 9.95, 1.09), [0, 12.2, Z0 - 0.02], SLATE);
  }
  const F = facade([0, Z0 - 2.8], [-1, 0]);
  const wide = { u: 0, half: 1.15, low: 3.4, high: 8.3, rise: 1.15 };
  if (detail > 0) {
    fbox(out, 'white', F, -1.4, 1.4, 3.1, 3.4, -0.6, 0.18, WHITE, { bottom: true });
    const o = outline({ ...wide, half: 1.4, high: 8.55, rise: 1.4 }, pick(detail, 2, 2, 3, 6));
    reveal(out, 'white', F, o, o, -0.6, 0.12, WHITE);
    pane(out, 'white', F, o, 0.12, WHITE);
  }
  pane(out, 'glass', F, outline(wide, pick(detail, 2, 2, 3, 6)), detail > 0 ? 0.18 : 0.14, GLASS);
  if (detail === 3) sash(out, 'white', F, wide, 4, 6, 0.21, 0.06, WHITE);
}

function brickTower(out, detail) {
  // Each storey steps in a little at its string course.
  const steps = [
    [-2.2, 3.9, 0.12],
    [3.9, 9.9, 0.08],
    [9.9, 17.1, 0.04],
    [17.1, 22.6, 0],
  ];
  const door = { u: 0, half: 0.88, low: 0.35, high: 3.42, rise: 0.88 };
  const window = { u: 0, half: 1.02, low: 5.4, high: 9.4, rise: 1.02 };
  const louvre = { u: 0, half: 0.98, low: 19, high: 22.1, rise: 0.98, tint: LOUVRE, depth: 0.15 };
  const inside = 0.2;
  steps.forEach(([y, Y, d], k) => {
    const plan = rect(-T - d, TZ0 - d, T + d, TZ1 + d);
    const faces = sides(-T - d, TZ0 - d, T + d, TZ1 + d);
    faces.forEach((F, i) => {
      if (i === 2 && k < 2) return; // inside the church
      const at = (h) => ({ ...h, u: F.length / 2 });
      const holes = [];
      if (k === 3) holes.push(at(louvre));
      if (i === 0 && k === 0) holes.push({ ...at(door), tint: DOOR, slot: 'white', depth: 0.3 });
      if (i === 0 && k === 1) holes.push(at(window));
      punched(out, 'brick', F, [0, F.length], [y, Y], holes, BRICK, detail, { tint: GLASS, depth: inside });
      if (k === 3) {
        const h = holes[0];
        if (detail > 0) surround(out, 'white', F, h, 0.16, 0.08, WHITE, detail, { sill: detail > 1 ? 0.16 : 0 });
        if (detail === 3) for (let j = 1; j < 8; j++) {
          const v = h.low + j * 0.34;
          const w = v > h.high - h.rise ? Math.sqrt(Math.max(0, h.rise ** 2 - (v + 0.06 - h.high + h.rise) ** 2)) : h.half;
          flat(out, 'white', F, h.u - w, h.u + w, v - 0.06, v + 0.06, -0.12, WHITE);
        }
        if (detail > 0 && detail < 3) pane(out, 'glass', F, outline(h, pick(detail, 1, 2, 3)), detail === 1 ? 0.12 : -0.14, LOUVRE);
      }
    });
    if (k < 3 && detail > 1) sweep(out, 'brick', plan, [[0, Y - 0.12], [0.06, Y - 0.1], [0.06, Y + 0.02], [-0.06, Y + 0.05]], rgb('b8826f'));
    else if (k < 3) sweep(out, 'brick', plan, [[0, Y], [-0.05, Y]], BRICK);
  });
  const F = facade([0, TZ1], [1, 0]);
  // The red doors under their fanlight.
  if (detail === 0) pane(out, 'white', F, outline(door, 2), 0.26, DOOR);
  else {
    surround(out, 'white', F, { ...door, low: 0.1 }, 0.3, 0.16, WHITE, detail, { d: 0.12 });
    const dw = detail === 1 ? 0.3 : -0.12;
    const fanlight = outline({ ...door, low: 2.42 }, pick(detail, 2, 2, 3, 6));
    pane(out, 'glass', F, fanlight, dw + 0.02, GLASS);
    if (detail === 1) pane(out, 'white', F, outline({ u: 0, half: 0.88, low: 0.35, high: 2.42 }, 1), dw, DOOR);
    if (detail > 1) fbox(out, 'white', F, -0.88, 0.88, 2.36, 2.5, -0.18, 0.02, WHITE, { bottom: true });
    if (detail === 3) {
      for (const u of [-0.44, 0.44])
        for (const [y, Y] of [[0.55, 1.15], [1.35, 2.2]]) fbox(out, 'white', F, u - 0.28, u + 0.28, y, Y, -0.18, -0.13, rgb('b8343a'), { bottom: true });
      flat(out, 'white', F, -0.015, 0.015, 0.35, 2.36, -0.15, rgb('6d1519'));
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9])
        beam(out, 'white', F.P(0, 2.5, dw + 0.05), F.P(Math.sin(a) * 0.84, 2.5 + Math.cos(a) * 0.84, dw + 0.05), 0.04, 0.03, WHITE);
      for (const s of [-1, 1]) {
        fbox(out, 'white', F, s * 1.06 - 0.18, s * 1.06 + 0.18, 0, 0.35, 0.1, 0.36, WHITE);
        fbox(out, 'white', F, s * 1.06 - 0.2, s * 1.06 + 0.2, 2.44, 2.62, 0.1, 0.36, WHITE, { bottom: true });
      }
    }
    fbox(out, 'white', F, -1.5, 1.5, -2.2, 0.16, 0, 1.3, STONE);
    fbox(out, 'white', F, -1.35, 1.35, -2.2, 0.34, -0.2, 0.75, STONE);
  }
  // The tall window over the door, the great tablet, the plaque and the sign.
  if (detail > 0) {
    surround(out, 'white', F, window, 0.18, 0.1, WHITE, detail, { d: 0.08, sill: detail > 1 ? 0.18 : 0 });
    if (detail === 1) pane(out, 'glass', F, outline(window, 2), 0.22, GLASS);
    if (detail === 3) sash(out, 'white', F, window, 5, 5, -0.08, 0.05, WHITE);
  }
  if (detail > 1) {
    fbox(out, 'white', F, -1.66, 1.66, 12.2, 14.1, 0, 0.14, STONE, { bottom: true });
    flat(out, 'white', F, -1.5, 1.5, 12.34, 13.96, 0.17, rgb('cbc7b8'));
    if (detail === 3)
      for (let i = 0; i < 6; i++) flat(out, 'white', F, -2.2 + (i % 2) * 0.2, 1.2 - (i % 2) * 0.2, 13.62 - i * 0.22, 13.7 - i * 0.22, 0.19, rgb('8c897c'));
    fbox(out, 'white', F, -0.85, 0.85, 4.35, 4.95, 0, 0.14, rgb('5c4a44'), { bottom: true });
    fbox(out, 'white', F, 1.5, 2.85, 1.55, 2.6, 0, 0.2, rgb('3a3230'), { bottom: true });
    // Small oval lights in the flanks.
    for (const E of [wallFace([T, TZ1], [T, TZ0]), wallFace([-T, TZ0], [-T, TZ1])])
      for (const [y, r, d] of [[2.4, 0.55, 0.12], [13.2, 0.45, 0.04]]) {
        const u = E.P === undefined ? 0 : 2.6;
        const ringAt = (k, h) => Array.from({ length: 12 }, (_, i) => E.P(u + Math.cos((i / 12) * 2 * Math.PI) * r * 0.72 * k, y + Math.sin((i / 12) * 2 * Math.PI) * r * k, d + h));
        fan(out, 'white', ringAt(1.3, 0.05), WHITE);
        fan(out, 'glass', ringAt(1, 0.09), GLASS);
      }
  } else flat(out, 'white', F, -1.66, 1.66, 12.2, 14.1, 0.14, STONE);
}

/** A tapering corner obelisk on its block, with a gilt ball. */
function obelisk(out, x, z, r, y, top, detail) {
  lathe(out, 'white', [x, z], [[y, r, r], [top, r * 0.18, r * 0.18]], 4, WHITE, { rotation: Math.PI / 4, capTop: true });
  if (detail > 1) sphere(out, 'white', [x, top + r * 0.35, z], [r * 0.42, r * 0.42, r * 0.42], GOLD, pick(detail, 4, 4, 5, 10), pick(detail, 3, 3, 4, 6));
  if (detail === 3) lathe(out, 'white', [x, z], [[top + r * 0.6, 0.05, 0.05], [top + r * 1.6, 0.02, 0.02]], 4, GOLD);
}

function steeple(out, detail) {
  const at = (h) => rect(-h, TC - h, h, TC + h);
  const walls = (h) => sides(-h, TC - h, h, TC + h);
  const fine = detail > 1;
  // The great cornice on the brickwork.
  sweep(out, 'white', at(T), fine
    ? [[0, 22.55], [0.14, 22.55], [0.14, 22.95], [0.24, 23.02], [0.24, 23.2], [0.5, 23.3], [0.55, 23.62], [0.62, 23.72], [0.62, 23.8], [0.1, 23.92]]
    : [[0, 22.55], [0.14, 22.55], [0.2, 23.1], [0.6, 23.35], [0.6, 23.8], [0.1, 23.9]], WHITE, { cap: true });
  if (fine) for (const F of walls(T)) dentils(out, 'white', F, -0.1, F.length + 0.1, 22.96, 23.2, 0.2, 0.44, detail === 3 ? 0.55 : 1.1, detail === 3 ? 0.26 : 0.5, WHITE);
  // Balustrade between corner blocks that carry obelisks.
  const B = T - 0.62;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const x = sx * B,
      z = TC + sz * B;
    sweep(out, 'white', rect(x - 0.6, z - 0.6, x + 0.6, z + 0.6), fine ? [[0, 23.8], [0, 25], [0.06, 25.02], [0.06, 25.16], [0, 25.2]] : [[0, 23.8], [0, 25.2]], WHITE, { cap: true });
    obelisk(out, x, z, 0.46, 25.2, 28.9, detail);
    if (detail === 3) for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) urn(out, 'white', x + a, 25.2, z + b, 0.5, 2, WHITE);
  }
  if (detail > 0) for (const F of walls(T - 0.12)) balustrade(out, 'white', F, 1.1, F.length - 1.1, 23.85, 24.95, 0, detail, WHITE, { thick: 0.26, pitch: 0.36, width: 0.15 });
  // The clapboarded base, then the belfry with two louvred arches a side.
  const S = 2.35,
    L = 1.95;
  sweep(out, 'white', at(S), fine ? [[0, 23.8], [0, 26.75], [0.12, 26.8], [0.12, 27.05], [-0.4, 27.2]] : [[0, 23.8], [0, 27], [-0.4, 27.1]], WHITE);
  if (detail === 3) for (const F of walls(S)) for (let y = 25.2; y < 26.7; y += 0.36) flat(out, 'white', F, 0.05, F.length - 0.05, y, y + 0.05, 0.05, SHADE);
  for (const F of walls(L)) {
    const holes = [-0.86, 0.86].map((u) => ({ u: L + u, half: 0.56, low: 27.5, high: 30.6, rise: 0.56, tint: DARK, depth: 0.2 }));
    punched(out, 'white', F, [0, 2 * L], [27.05, 31.4], holes, WHITE, detail, { tint: DARK, proud: 0.12 });
    if (!fine) continue;
    for (const h of holes) {
      if (detail === 3) {
        surround(out, 'white', F, h, 0.1, 0.07, WHITE, 3);
        for (let j = 1; j < 8; j++) flat(out, 'white', F, h.u - (j > 6 ? 0.42 : 0.56), h.u + (j > 6 ? 0.42 : 0.56), h.low + j * 0.36 - 0.05, h.low + j * 0.36 + 0.05, -0.17, rgb('6c7774'));
      }
    }
    for (const u of [0.2, L, 2 * L - 0.2]) {
      fbox(out, 'white', F, u - 0.13, u + 0.13, 27.1, 31.05, 0, 0.12, WHITE);
      fbox(out, 'white', F, u - 0.17, u + 0.17, 31.05, 31.25, 0, 0.18, WHITE, { bottom: true });
    }
  }
  sweep(out, 'white', at(L), fine
    ? [[0, 31.2], [0.12, 31.25], [0.12, 31.5], [0.42, 31.65], [0.46, 31.9], [0.54, 31.98], [0.54, 32.08], [0, 32.25]]
    : [[0, 31.35], [0.5, 31.6], [0.5, 32.1], [0, 32.25]], WHITE, { cap: true });
  if (detail === 3) for (const F of walls(L)) dentils(out, 'white', F, 0, F.length, 31.42, 31.62, 0.1, 0.36, 0.42, 0.18, WHITE);
  // The window stage, small obelisks round it.
  const W = 1.3;
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    if (detail > 0) obelisk(out, sx * 1.95, TC + sz * 1.95, 0.2, 32.1, 34.2, Math.min(detail, 2));
    if (detail === 3) urn(out, 'white', sx * 1.6, 32.15, TC + sz * 1.95, 0.9, 2, WHITE);
  }
  for (const F of walls(W)) {
    const h = { u: W, half: 0.5, low: 32.7, high: 34.85, rise: 0.5 };
    punched(out, 'white', F, [0, 2 * W], [32.1, 35.3], [h], WHITE, detail, { tint: GLASS, proud: 0.1, depth: 0.16 });
    if (detail === 3) {
      surround(out, 'white', F, h, 0.1, 0.06, WHITE, 3, { sill: 0.1 });
      sash(out, 'white', F, h, 3, 4, -0.13, 0.05, WHITE);
    }
    if (fine) for (const u of [0.22, 2 * W - 0.22]) fbox(out, 'white', F, u - 0.13, u + 0.13, 32.2, 35.2, 0, 0.1, WHITE);
  }
  sweep(out, 'white', at(W), fine
    ? [[0, 35.05], [0.12, 35.1], [0.14, 35.3], [0.4, 35.45], [0.42, 35.72], [0.46, 35.85], [-0.12, 36]]
    : [[0, 35.1], [0.42, 35.45], [0.42, 35.85], [-0.12, 36]], WHITE, { cap: true });
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    if (detail === 0) continue;
    const x = sx * 0.98,
      z = TC + sz * 0.98;
    sweep(out, 'white', rect(x - 0.2, z - 0.2, x + 0.2, z + 0.2), [[0, 35.9], [0, 36.85]], WHITE, { cap: true });
    urn(out, 'white', x, 36.85, z, 1.05, detail, WHITE);
  }
  if (fine) for (const F of walls(1.02)) fbox(out, 'white', F, 0.2, F.length - 0.2, 35.95, 36.7, -0.16, 0, WHITE);
  // The spire: eight sides, a gilt ball, the compass arms and the swallow-tailed banner.
  const n = 8;
  lathe(out, 'white', [0, TC], fine
    ? [[35.9, 0.95, 0.95], [36.9, 0.95, 0.95], [37.05, 0.86, 0.86], [48.6, 0.12, 0.12]]
    : [[35.9, 0.92, 0.92], [48.6, 0.12, 0.12]], n, WHITE, { rotation: Math.PI / n });
  lathe(out, 'white', [0, TC], [[48.5, 0.1, 0.1], [53, 0.05, 0.05]], detail > 1 ? 6 : 3, IRON);
  if (detail === 0) return;
  const seg = pick(detail, 4, 4, 6, 12);
  sphere(out, 'white', [0, 48.95, TC], [0.26, 0.26, 0.26], GOLD, seg, pick(detail, 3, 3, 4, 8));
  sphere(out, 'white', [0, 52.95, TC], [0.24, 0.24, 0.24], GOLD, seg, pick(detail, 3, 3, 4, 8));
  // The banner turns about the staff in the plane across the street front.
  const V = facade([0, TC], [Math.cos(0.35), Math.sin(0.35)]);
  const board = [[0.1, 51.55], [1.15, 51.85], [0.95, 52.1], [1.2, 52.4], [0.1, 52.1]];
  for (const s of [1, -1]) {
    const tail = board.map(([u, y]) => V.P(u, y, 0.03 * s));
    if (s < 0) tail.reverse();
    fan(out, 'white', [tail[0], tail[1], tail[2], tail[4]].filter(Boolean), GOLD);
    const point = [V.P(-0.95, 51.72, 0.03 * s), V.P(-0.1, 51.52, 0.03 * s), V.P(-0.1, 51.95, 0.03 * s)];
    if (s < 0) point.reverse();
    fan(out, 'white', point, GOLD);
  }
  if (detail > 1)
    for (const [dx, dz] of [[1, 0], [0, 1]]) beam(out, 'white', [-0.55 * dx, 50.2, TC - 0.55 * dz], [0.55 * dx, 50.2, TC + 0.55 * dz], 0.06, 0.06, IRON);
}

function build(out, detail) {
  body(out, detail);
  apse(out, detail);
  brickTower(out, detail);
  steeple(out, detail);
}

const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
const OVER = ['brick', 'slate', 'white', 'glass'];
export const buildSkyline = grown(raw.skyline, 1000, OVER);
export const buildDistrict = grown(raw.district, 4000, OVER);
export const buildStreet = grown(raw.street, 16000, OVER);
export const buildCloseup = grown(raw.closeup, 64000, OVER);
