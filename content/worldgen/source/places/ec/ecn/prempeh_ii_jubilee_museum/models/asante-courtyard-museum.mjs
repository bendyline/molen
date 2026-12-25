/**
 * Prempeh II Jubilee Museum: four small buildings around a closed court, like an Asante palace.
 * The four plans are the mapped blocks; the finish follows the Asante courtyard houses near Kumasi.
 *
 * Metres. +Z is the outer side of the south block, +X runs along its front. Y = 0 is the yard.
 */
import { beam, loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.9, metallic: 0 },
  coat: { graph: 'earth_rammed', slot: 'wall', roughness: 0.82, metallic: 0 },
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.96, metallic: 0 },
  roof: { graph: 'metal_corrugated', slot: 'roof', roughness: 0.72, metallic: 0.05 },
  trim: { graph: 'wood_plain', slot: 'trim', roughness: 0.88, metallic: 0 },
  dark: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.8, metallic: 0 },
};
const white = [0.86, 0.83, 0.75],
  relief = [0.76, 0.72, 0.62],
  red = [0.56, 0.235, 0.15],
  deepRed = [0.44, 0.17, 0.11],
  sheet = [0.47, 0.215, 0.16],
  wood = [0.3, 0.21, 0.14],
  shade = [0.1, 0.085, 0.07],
  paving = [0.6, 0.53, 0.43],
  yard = [0.66, 0.5, 0.36];
const LOW = -2.2,
  FLOOR = 0.45,
  EAVE = 3.15;

/** Mapped blocks: x0, x1, z0, z1, side that looks into the court, open bays in that side. */
const blocks = [
  { x0: -4.4, x1: 4.6, z0: -7.9, z1: -3.3, court: [0, 1], open: true },
  { x0: -3, x1: 4.3, z0: 3.9, z1: 7.8, court: [0, -1], open: false },
  { x0: -7.3, x1: -3.1, z0: -2.5, z1: 3.9, court: [1, 0], open: true },
  { x0: 3.1, x1: 7.2, z0: -2.5, z1: 3, court: [-1, 0], open: true },
];

/** A wall frame: u along the wall, d outward. */
function frame(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const P = (u, y, d) => [a[0] + ux * u - uz * d, y, a[1] + uz * u + ux * d];
  return { length, P };
}
function slab(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  const a = F.P(u0, y0, d0),
    b = F.P(u1, y1, d1);
  box(
    out,
    slot,
    [Math.min(a[0], b[0]), y0, Math.min(a[2], b[2])],
    [Math.max(a[0], b[0]), y1, Math.max(a[2], b[2])],
    color,
  );
}

/** Raised spirals and crossings of the relief panels, reduced to strips. */
function panel(out, F, u0, u1, y0, y1, d, tier, color, slot) {
  if (tier !== 'master') return;
  const n = Math.max(1, Math.round((u1 - u0) / 0.75));
  const w = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const c = u0 + (i + 0.5) * w,
      m = (y0 + y1) / 2,
      r = Math.min(w, y1 - y0) * 0.4;
    const ring = [
      [c - r, m],
      [c, m + r],
      [c + r, m],
      [c, m - r],
    ];
    for (let k = 0; k < 4; k++) {
      const p = ring[k],
        q = ring[(k + 1) % 4];
      beam(out, slot, F.P(p[0], p[1], d + 0.02), F.P(q[0], q[1], d + 0.02), 0.075, 0.08, color);
    }
  }
}

function gable(out, b, tier) {
  // Ridge along the longer side; the sheets reach over the court and the yard.
  const alongX = b.x1 - b.x0 > b.z1 - b.z0;
  const [l0, l1, s0, s1] = alongX ? [b.x0, b.x1, b.z0, b.z1] : [b.z0, b.z1, b.x0, b.x1];
  const mid = (s0 + s1) / 2,
    half = (s1 - s0) / 2;
  const over = 0.85,
    end = 0.45,
    slope = 0.92;
  const ridge = EAVE + half * slope + 0.12,
    low = EAVE + 0.12 - over * slope;
  const at = (l, y, s) => (alongX ? [l, y, s] : [s, y, l]);
  const t = 0.09;
  for (const s of [-1, 1]) {
    const edge = mid + s * (half + over);
    const p = [at(l0 - end, low, edge), at(l1 + end, low, edge), at(l1 + end, ridge, mid), at(l0 - end, ridge, mid)];
    const up = normalFor(p[0], p[1], p[2])[1] > 0 ? p : [...p].reverse();
    quad(out, 'roof', up.map(([x, y, z]) => [x, y + t, z]), normalFor(up[0], up[1], up[2]), sheet);
    const down = [...up].reverse();
    quad(out, 'trim', down, normalFor(down[0], down[1], down[2]), wood);
    // Fascia along the eave.
    const y0 = low - 0.05,
      y1 = low + t + 0.02;
    const a = at(l0 - end, y0, edge),
      c = at(l1 + end, y1, edge + s * 0.06);
    box(
      out,
      'trim',
      [Math.min(a[0], c[0]), y0, Math.min(a[2], c[2])],
      [Math.max(a[0], c[0]), y1, Math.max(a[2], c[2])],
      wood,
    );
  }
  for (const l of [l0 - end, l1 + end]) {
    for (const s of [-1, 1])
      beam(out, 'trim', at(l, low + 0.03, mid + s * (half + over)), at(l, ridge + 0.03, mid), 0.1, 0.17, wood);
  }
  if (tier !== 'skyline') box(out, 'roof', at(l0 - end, ridge + t - 0.05, mid - 0.14).map((v, i) => (i === (alongX ? 2 : 0) ? mid - 0.14 : v)), at(l1 + end, ridge + t + 0.05, mid + 0.14), sheet.map((v) => v * 0.8));
  // Closed triangles under the roof.
  for (const [l, dir] of [
    [l0, -1],
    [l1, 1],
  ]) {
    const p = [at(l, EAVE - 0.05, s0), at(l, EAVE - 0.05, s1), at(l, ridge - 0.02, mid)];
    const n = normalFor(...p);
    const want = alongX ? n[0] * dir : n[2] * dir;
    const q = want > 0 ? p : [...p].reverse();
    out.addTriangle('wall', 'palette:#ffffff', q, normalFor(...q), [[0, 0], [1, 0], [0.5, 1]], white);
  }
}

function building(out, b, tier) {
  const { x0, x1, z0, z1, court } = b;
  box(out, 'ground', [x0 - 0.7, LOW, z0 - 0.7], [x1 + 0.7, 0.16, z1 + 0.7], paving);
  // Sides in order: north, east, south, west, seen from outside.
  const sides = [
    [[x1, z0], [x0, z0], [0, -1]],
    [[x1, z1], [x1, z0], [1, 0]],
    [[x0, z1], [x1, z1], [0, 1]],
    [[x0, z0], [x0, z1], [-1, 0]],
  ];
  const isCourt = (n) => n[0] === court[0] && n[1] === court[1];
  // Core: whole block, or set back behind an open hall on the court side.
  const depth = b.open ? 1.5 : 0;
  const core = [
    [x0 + (court[0] < 0 ? depth : 0), z0 + (court[1] < 0 ? depth : 0)],
    [x1 - (court[0] > 0 ? depth : 0), z1 - (court[1] > 0 ? depth : 0)],
  ];
  box(out, 'coat', [x0, 0.1, z0], [x1, FLOOR, z1], deepRed);
  box(out, 'wall', [core[0][0], FLOOR - 0.05, core[0][1]], [core[1][0], EAVE, core[1][1]], white);
  if (b.open) {
    // Lintel over the open hall.
    const [lx0, lx1] = court[0] === 0 ? [x0, x1] : court[0] > 0 ? [x1 - 0.42, x1] : [x0, x0 + 0.42];
    const [lz0, lz1] = court[1] === 0 ? [z0, z1] : court[1] > 0 ? [z1 - 0.42, z1] : [z0, z0 + 0.42];
    box(out, 'wall', [lx0, 2.62, lz0], [lx1, EAVE, lz1], white);
    // Side cheeks of the hall.
    if (court[0] === 0) {
      const [c0, c1] = [z1 - depth, z1];
      for (const [a, c] of [[x0, x0 + 0.35], [x1 - 0.35, x1]]) box(out, 'wall', [a, FLOOR - 0.05, c0 - 0.02], [c, 2.7, c1], white);
    } else {
      const [c0, c1] = court[0] > 0 ? [x1 - depth, x1] : [x0, x0 + depth];
      for (const [a, c] of [[z0, z0 + 0.35], [z1 - 0.35, z1]]) box(out, 'wall', [c0 - 0.02, FLOOR - 0.05, a], [c1 + (court[0] < 0 ? 0.02 : 0), 2.7, c], white);
    }
  }
  for (const [a, c, n] of sides) {
    const F = frame(a, c);
    const L = F.length;
    if (isCourt(n) && b.open) {
      const bays = Math.max(2, Math.round(L / 2.2));
      for (let i = 1; i < bays; i++) {
        const u = (i * L) / bays;
        slab(out, 'wall', F, u - 0.21, u + 0.21, FLOOR, 2.65, -0.42, 0, white);
        slab(out, 'coat', F, u - 0.3, u + 0.3, FLOOR - 0.3, 1.3, -0.5, 0.09, red);
        panel(out, F, u - 0.28, u + 0.28, FLOOR, 1.25, 0.09, tier, deepRed, 'coat');
      }
      if (tier !== 'skyline') {
        // Dark back wall with a door inside the hall.
        slab(out, 'dark', F, L * 0.42, L * 0.42 + 0.95, FLOOR, 2.35, -depth - 0.05, -depth + 0.06, shade);
        slab(out, 'coat', F, 0.36, L - 0.36, FLOOR, 1.15, -depth - 0.05, -depth + 0.05 - 0.02, red);
      }
      slab(out, 'coat', F, L * 0.3, L * 0.3 + 1.3, 0.12, 0.3, 0, 0.36, deepRed);
      continue;
    }
    // Red relief base and corner piers on closed sides.
    slab(out, 'coat', F, -0.06, L + 0.06, 0.1, 1.18, -0.2, 0.07, red);
    if (tier === 'skyline') continue;
    slab(out, 'coat', F, -0.1, L + 0.1, 0.08, 0.42, -0.2, 0.16, deepRed);
    for (const u of [0.24, L - 0.24]) slab(out, 'wall', F, u - 0.24, u + 0.24, 1.1, EAVE, -0.1, 0.09, white);
    panel(out, F, 0.5, L - 0.5, 0.48, 1.12, 0.07, tier, deepRed, 'coat');
    const door = n[1] === 1 && !b.open;
    if (door) {
      const u = L * 0.5;
      slab(out, 'dark', F, u - 0.65, u + 0.65, FLOOR, 2.5, -0.1, 0.12, shade);
      slab(out, 'trim', F, u - 0.8, u - 0.65, FLOOR, 2.62, -0.1, 0.2, wood);
      slab(out, 'trim', F, u + 0.65, u + 0.8, FLOOR, 2.62, -0.1, 0.2, wood);
      slab(out, 'trim', F, u - 0.8, u + 0.8, 2.5, 2.68, -0.1, 0.22, wood);
      slab(out, 'coat', F, u - 1, u + 1, 0.1, 0.3, 0, 0.75, deepRed);
      slab(out, 'coat', F, u - 0.85, u + 0.85, 0.12, 0.45, 0, 0.42, red);
      for (const [p, q] of [[0.55, u - 1.05], [u + 1.05, L - 0.55]]) panel(out, F, p, q, 1.35, 2.75, 0, tier, relief, 'wall');
      continue;
    }
    const windows = Math.max(1, Math.round(L / 3));
    for (let i = 0; i < windows; i++) {
      const u = ((i + 0.5) * L) / windows;
      slab(out, 'dark', F, u - 0.38, u + 0.38, 1.62, 2.42, -0.1, 0.05, shade);
      for (const y of [1.57, 2.42]) slab(out, 'wall', F, u - 0.48, u + 0.48, y - 0.05, y + 0.05, -0.1, 0.12, relief);
      if (tier === 'master') for (const k of [-0.13, 0.13]) slab(out, 'wall', F, u + k - 0.045, u + k + 0.045, 1.6, 2.42, -0.1, 0.1, relief);
    }
  }
  gable(out, b, tier);
}

/** Walls that close the court between the buildings, with their own small sheets. */
function corners(out, tier) {
  const links = [
    [-4.2, -3.6, -3.3, -2.5],
    [3.7, 4.3, -3.3, -2.5],
    [-3.7, -3.1, 3.9, 4.6],
    [3.5, 4.1, 3, 3.9],
  ];
  for (const [x0, x1, z0, z1] of links) {
    box(out, 'wall', [x0, LOW, z0 - 0.1], [x1, 2.35, z1 + 0.1], white);
    if (tier !== 'skyline') box(out, 'coat', [x0 - 0.06, 0.1, z0 - 0.05], [x1 + 0.06, 1.18, z1 + 0.05], red);
    box(out, 'roof', [x0 - 0.18, 2.33, z0 - 0.1], [x1 + 0.18, 2.47, z1 + 0.1], sheet);
  }
}

function build(out, tier) {
  // Trodden court.
  box(out, 'ground', [-3.2, LOW, -3.4], [3.2, 0.1, 4], yard);
  for (const b of blocks) building(out, b, tier);
  corners(out, tier);
}
const options = { grade: LOW };
export const buildMaster = outward((out) => build(out, 'master'), options);
export const buildDistrict = outward((out) => build(out, 'district'), { ...options, maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { ...options, maxTriangles: 1000 });
