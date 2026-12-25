/**
 * The governor's palace on Praça Cívica: a long three-storey green block behind a small court, a low
 * pillared gallery round the court with two slanting arms, and ground-floor wings with balustraded terraces.
 */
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
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { courtyard, outline, stair } from './site-outline.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.91 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.14, roughness: 0.37 },
  frame: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.72 },
};
export const footing = -2.55;

const green = rgb('6f9c78');
const greenDeep = rgb('618e6d');
const ledge = rgb('8db08f');
const granite = rgb('9a9b95');
const steps = rgb('b89f8e');
const paving = rgb('c9c2b3');
const roof = rgb('9aa094');
const stained = rgb('55504f');
const door = rgb('6c7a7e');
const shutter = rgb('cdd3d3');
const white = rgb('e8eae6');
const water = rgb('35555a');
const curb = rgb('4d5254');

const AXIS = -3.6;
const FLOOR = 0.5;
const SLAB = 4.6;
const SECOND = 8.2;
const EAVE = 11.6;
const TOP = 13.68;
const MAIN = 3.7;
const LEFT = -24.3;
const RIGHT = 23.6;
const REAR = -4.9;

/** Ground-floor rooms behind and beside the court; the galleries stay open. */
const rooms = [
  [-16.6, MAIN],
  [-16.6, 10.71],
  [-33.047, 11.265],
  [-32.945, 2.033],
  [-26.343, 1.937],
  [-26.47, -2.583],
  [-24.388, -2.552],
  [-24.375, -8.524],
  [-19.664, -8.295],
  [-19.753, -5.035],
  [15.698, -5.671],
  [15.463, -10.822],
  [26.859, -10.962],
  [26.872, -4.086],
  [25.968, -4.061],
  [25.93, 1.008],
  [28.642, 0.931],
  [28.521, -6.575],
  [30.877, -6.461],
  [31.049, -9.995],
  [52.474, -10.689],
  [30.183, 10.66],
  [25.936, 10.87],
  [25.796, 12.322],
  [9.331, 12.424],
  [9.331, MAIN],
];
const front = facade([AXIS, MAIN], [1, 0]);
const back = facade([AXIS, REAR], [-1, 0]);

/** Ear-clipped triangles of an outward ring, as index triples. */
function ears(ring) {
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const left = ring.map((_, i) => i);
  const found = [];
  while (left.length > 2) {
    const n = left.length;
    const k = left.findIndex((_, i) => {
      const [a, b, c] = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]].map((j) => ring[j]);
      if (side(a, b, c) > -1e-6) return false;
      return !left.some((j) => {
        const p = ring[j];
        return p !== a && p !== b && p !== c && side(a, b, p) < 1e-9 && side(b, c, p) < 1e-9 && side(c, a, p) < 1e-9;
      });
    });
    if (k < 0) {
      if (left.length === 3) break;
      throw new Error('Roof outline could not be divided into triangles.');
    }
    found.push([left[(k + n - 1) % n], left[k], left[(k + 1) % n]]);
    left.splice(k, 1);
  }
  return found;
}

/** Walls of a ring with a flat top, and an underside where it can be seen. */
function solid(out, slot, points, y0, y1, color, { bottom = false, topSlot = slot, topColor = color } = {}) {
  extrude(out, slot, points, y0, y1, color, { top: false });
  const ring = outwardRing(points);
  for (const [a, b, c] of ears(ring).map((t) => t.map((i) => ring[i]))) {
    tri(out, topSlot, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], topColor);
    if (bottom) tri(out, slot, [c[0], y0, c[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], color);
  }
}

/** Thin projecting slab along the walls of a ring. */
function ledges(out, ring, y0, y1, reach, color, keep = () => true) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const [a, b] = [r[i], r[(i + 1) % r.length]];
    const F = wallFace(a, b);
    if (F.length < 0.9 || !keep(a, b)) continue;
    fbox(out, 'trim', F, -reach * 0.98, F.length + reach * 0.98, y0, y1, -0.2, reach, color, { bottom: true });
  }
}

/** Window with a pale shutter behind a white frame; the wide ones have one middle post. */
function pane(out, F, u, y, w, h, tier, color = shutter) {
  const at = (x, v, d) => F.P(u + x, y + v, d);
  const half = w / 2;
  quad4(out, 'frame', at(-half, 0, 0.04), at(half, 0, 0.04), at(half, h, 0.04), at(-half, h, 0.04), white);
  const e = 0.09;
  const parts = w > 2 && tier > 1 ? [[-half + e, -e / 2], [e / 2, half - e]] : [[-half + e, half - e]];
  for (const [a, b] of parts) {
    const split = h * (tier > 1 ? 0.3 : 0);
    if (split)
      quad4(out, 'glass', at(a, e, 0.08), at(b, e, 0.08), at(b, split, 0.08), at(a, split, 0.08), door);
    quad4(out, 'glass', at(a, split || e, 0.08), at(b, split || e, 0.08), at(b, h - e, 0.08), at(a, h - e, 0.08), color);
  }
  if (tier > 2) fbox(out, 'trim', F, u - half - 0.1, u + half + 0.1, y - 0.12, y, 0, 0.16, ledge);
}

/** Balustrade: two rails and short posts; from far away one low wall. */
function balustrade(out, F, u0, u1, y, tier, d = 0) {
  if (!tier) {
    fbox(out, 'trim', F, u0, u1, y, y + 0.85, d - 0.2, d, ledge);
    return;
  }
  fbox(out, 'trim', F, u0, u1, y, y + 0.16, d - 0.2, d, ledge);
  fbox(out, 'trim', F, u0, u1, y + 0.68, y + 0.86, d - 0.22, d + 0.02, ledge, { bottom: true });
  const length = u1 - u0;
  const bays = Math.max(1, Math.round(length / 3.2));
  for (let i = 0; i <= bays; i++) {
    const u = u0 + 0.18 + ((length - 0.36) * i) / bays;
    fbox(out, 'trim', F, u - 0.18, u + 0.18, y + 0.15, y + 0.7, d - 0.21, d + 0.01, ledge);
  }
  if (tier < 2) return;
  const n = Math.round(length / (tier === 2 ? 0.8 : 0.42));
  for (let i = 0; i < n; i++) {
    const u = u0 + 0.36 + ((length - 0.72) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - 0.08, u + 0.08, y + 0.15, y + 0.7, d - 0.16, d - 0.04, ledge);
  }
}

function mainBlock(out, tier) {
  solid(out, 'wall', rooms, FLOOR - 0.05, SLAB - 0.05, greenDeep, { topSlot: 'roof', topColor: roof });
  const block = [
    [LEFT, REAR],
    [RIGHT, REAR],
    [RIGHT, MAIN],
    [LEFT, MAIN],
  ];
  solid(out, 'wall', block, SLAB - 0.1, TOP - 0.45, green, { topSlot: 'roof', topColor: roof });
  // Lower rear corner room with its own terrace.
  solid(
    out,
    'wall',
    [
      [16.2, -10.4],
      [26.6, -10.5],
      [26.6, -4.2],
      [25.6, -4.1],
      [25.6, 0.9],
      [16.2, 0.9],
    ],
    SLAB - 0.1,
    SECOND,
    green,
    { topSlot: 'roof', topColor: roof },
  );
  ledges(out, block, EAVE, EAVE + 0.2, 0.6, ledge);
  ledges(out, block, SECOND - 0.1, SECOND + 0.08, 0.45, ledge);
  // Raised middle of the parapet with its framed panel.
  fbox(out, 'wall', front, -5.1, 5.1, EAVE + 0.15, TOP, -0.45, 0.12, green);
  if (tier) {
    fbox(out, 'trim', front, -3.2, 3.2, TOP - 0.42, TOP - 0.3, 0.1, 0.2, ledge, { bottom: true });
    fbox(out, 'trim', front, -3.2, 3.2, EAVE + 0.36, EAVE + 0.48, 0.1, 0.2, ledge);
    for (const s of [-1, 1]) {
      fbox(out, 'trim', front, s * 3.2 - 0.06, s * 3.2 + 0.06, EAVE + 0.36, TOP - 0.3, 0.1, 0.2, ledge);
      if (tier > 1)
        fbox(out, 'trim', front, s * 4.35 - 0.4, s * 4.35 + 0.4, EAVE + 0.6, TOP - 0.1, 0.1, 0.18, greenDeep, { bottom: true });
    }
  }
  if (tier > 1)
    for (const u of [-18.6, -14, -9.4, 9.4, 14, 18.6, 23.2])
      fbox(out, 'trim', front, u - 0.12, u + 0.12, EAVE + 0.2, TOP - 0.46, 0, 0.08, greenDeep);
}

function mainWindows(out, tier) {
  // Stained glass in the middle, two storeys of three lights between green posts.
  for (const [y, h] of [
    [8.55, 2.55],
    [5.0, 2.6],
  ])
    for (const [u, w] of [
      [-2.6, 1.35],
      [0, 3.2],
      [2.6, 1.35],
    ]) {
      quad4(
        out,
        'glass',
        front.P(u - w / 2, y, 0.05),
        front.P(u + w / 2, y, 0.05),
        front.P(u + w / 2, y + h, 0.05),
        front.P(u - w / 2, y + h, 0.05),
        stained,
      );
      if (tier > 1) {
        const n = w > 2 ? 3 : 1;
        for (let i = 1; i < n; i++)
          fbox(out, 'frame', front, u - w / 2 + (w * i) / n - 0.03, u - w / 2 + (w * i) / n + 0.03, y, y + h, 0.04, 0.1, curb);
        for (let k = 1; k < 4; k++)
          fbox(out, 'frame', front, u - w / 2, u + w / 2, y + (h * k) / 4 - 0.025, y + (h * k) / 4 + 0.025, 0.04, 0.1, curb);
      }
    }
  const wide = [-15.9, -11, -6.8, 6.8, 11];
  const small = [-19.2, 14.8, 17.3, 19.9, 22.5, 25];
  for (const y of [9.35, 5.85]) {
    for (const u of wide) pane(out, front, u, y, 3.1, 1.25, tier);
    for (const u of small) pane(out, front, u, y, y > 9 ? 1.5 : 1.9, 1.25, tier);
  }
  if (!tier) return;
  for (const y of [9.35, 5.85])
    for (let i = 0; i < 10; i++) pane(out, back, -25 + i * 4.75, y, 2.3, 1.25, tier - 1);
  for (const [x, along] of [
    [LEFT, 1],
    [RIGHT, -1],
  ])
    pane(out, facade([x, -0.6], [0, along]), 0, 9.35, 2.4, 1.25, tier - 1);
  // Ground-floor rooms: shuttered windows on the longer outer walls.
  const ring = outwardRing(rooms);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 6.4 || (Math.abs(F.normal[1] - 1) < 0.01 && F.length > 20)) continue;
    const n = Math.max(1, Math.round(F.length / 5));
    for (let k = 0; k < n; k++) pane(out, F, (F.length * (k + 0.5)) / n, 1.75, 2.3, 1.5, tier - 1);
  }
}

/** Entrance side of the court: glazed door between round columns under a balustraded balcony. */
function courtFront(out, tier) {
  const [l, r] = [-13.44 - AXIS, 6 - AXIS];
  fbox(out, 'trim', front, l, r, SLAB - 0.25, SLAB, 0, 1.3, ledge, { bottom: true });
  fbox(out, 'trim', front, -4, 4, SLAB - 0.32, SLAB + 0.02, 1.25, 2.2, ledge, { bottom: true });
  balustrade(out, front, l, -4, SLAB, tier, 1.25);
  balustrade(out, front, -4, 4, SLAB, tier, 2.15);
  balustrade(out, front, 4, r, SLAB, tier, 1.25);
  quad4(out, 'glass', front.P(-2, 0.95, 0.06), front.P(2, 0.95, 0.06), front.P(2, 4.05, 0.06), front.P(-2, 4.05, 0.06), door);
  if (!tier) return;
  for (const s of [-1, 1]) {
    const [x, , z] = front.P(s * 2.6, 0, 0.75);
    tube(out, 'wall', [x, FLOOR, z], [x, SLAB - 0.28, z], 0.36, green, [6, 8, 12, 16][tier]);
    pane(out, front, s * 6.6, 1.5, 1.9, 2, tier);
  }
  fbox(out, 'trim', front, -3.2, 3.2, FLOOR, 0.72, 0, 1.7, steps);
  fbox(out, 'trim', front, -3, 3, 0.7, 0.93, 0, 1.3, steps);
  if (tier < 2) return;
  for (let i = 0; i <= 4; i++) fbox(out, 'frame', front, -2 + i - 0.05, -2 + i + 0.05, 0.95, 4.05, 0.05, 0.14, white);
  for (const y of [1.55, 3.1, 3.95]) fbox(out, 'frame', front, -2, 2, y, y + 0.09, 0.05, 0.13, white);
}

/** Low pillared gallery on three sides of the court, with a slanting arm at each front corner. */
function gallery(out, tier) {
  const slab = (ring) => {
    solid(out, 'wall', ring, SLAB - 0.85, SLAB - 0.12, green, { bottom: true, topSlot: 'roof', topColor: roof });
  };
  const [zi, zo] = [18.5, 24.094];
  slab([[-16.309, zi], [9.5, zi], [9.5, zo], [-16.309, zo]]);
  slab([[-16.6, MAIN + 0.02], [-13.44, MAIN + 0.02], [-13.44, zi], [-16.309, zi], [-16.309, 12], [-16.6, 12]]);
  slab([[6, MAIN + 0.02], [9.331, MAIN + 0.02], [9.331, 12.4], [9.5, 12.4], [9.5, zi], [6, zi]]);
  const arms = [
    [[9.5, 24.094], [14.692, 29.283], [17.602, 26.577], [11.095, 20.427], [9.5, 20.287]],
    [[-16.309, 24.094], [-21.771, 29.315], [-24.834, 26.596], [-17.149, 19.956], [-16.309, 19.93]],
  ];
  for (const ring of arms) slab(ring);
  // Projecting lip of the thin roof along the plaza.
  const F = facade([-16.309, zo], [1, 0]);
  fbox(out, 'trim', F, -0.2, 26, SLAB - 0.14, SLAB + 0.02, -5.5, 0.5, ledge, { bottom: true });
  for (const [a, b] of [
    [arms[0][0], arms[0][1]],
    [arms[0][1], arms[0][2]],
    [arms[1][2], arms[1][1]],
    [arms[1][1], arms[1][0]],
  ].map(([p, q]) => (p[0] < q[0] ? [p, q] : [q, p]))) {
    const G = wallFace(a, b);
    const s = G.normal[1] > 0 ? 0 : 1;
    const H = s ? wallFace(b, a) : G;
    fbox(out, 'trim', H, 0, H.length, SLAB - 0.14, SLAB + 0.02, -0.4, 0.4, ledge, { bottom: true });
  }
  // Piers: broad ones along the plaza with slim shafts at the middle opening, a second row along the court.
  const pier = (G, u, w, d0, d1, color = green) => fbox(out, 'wall', G, u - w / 2, u + w / 2, FLOOR - 0.05, SLAB - 0.8, d0, d1, color);
  const C = facade([AXIS, zo], [1, 0]);
  for (const s of [-1, 1]) {
    for (const u of [4.55, 8.2, 12.1]) pier(C, s * u, 1.35, -1.25, -0.12);
    if (tier) pier(C, s * 3.62, 0.36, -0.75, -0.2, greenDeep);
    for (const u of tier ? [3.9, 8.6] : [8.6]) pier(C, s * u, 0.9, -5.5, -4.7);
  }
  for (const [x, sign] of [
    [-13.44, 1],
    [6, -1],
  ])
    for (const z of tier ? [6.6, 9.6, 12.6, 15.6] : [9.6, 15])
      pier(facade([x, z], [0, -sign]), 0, 0.8, -0.72, -0.05);
  for (const [x, sign, z0] of [
    [-16.3, -1, 14.8],
    [9.45, 1, 16],
  ])
    pier(facade([x, z0], [0, -sign]), 0, 1.2, -0.7, -0.05);
  for (const ring of arms) {
    const [near, far, farIn, nearIn] = ring;
    for (const [a, b] of [
      [near, far],
      [nearIn, farIn],
    ]) {
      const flip = a[0] < b[0];
      const G = flip ? wallFace(a, b) : wallFace(b, a);
      const outer = a === near ? 1 : -1;
      const along = G.normal[1] > 0 ? 1 : -1;
      const inset = outer * along > 0 ? [-0.8, -0.1] : [0.1, 0.8];
      for (const t of tier ? [0.5, 0.93] : [0.93]) {
        const u = flip ? G.length * t : G.length * (1 - t);
        pier(G, u, 1, ...inset);
      }
    }
  }
  if (tier) {
    // Terraces over the ground-floor wings.
    const right = facade([9.331, 12.424], [1, 0]);
    balustrade(out, right, 0.1, 16.4, SLAB, tier, 0.1);
    balustrade(out, facade([9.331, 4.6], [0, 1]), 0, 7.8, SLAB, tier, 0.1);
    const left = wallFace([-33.047, 11.265], [-16.6, 10.71]);
    balustrade(out, left, 0.1, left.length - 0.1, SLAB, tier, 0.1);
    balustrade(out, facade([-16.6, 10.7], [0, -1]), 0, 6, SLAB, tier, 0.1);
  }
}

function ground(out, tier) {
  solid(out, 'base', outline, footing, FLOOR, granite, { topSlot: 'base', topColor: paving });
  const [l, b, r, f] = stair;
  const F = facade([l, f], [1, 0]);
  const n = tier ? 5 : 1;
  for (let i = 0; i < n; i++) {
    const y = tier ? -0.17 + i * 0.165 : 0.2;
    const inset = i * 0.45;
    fbox(out, 'trim', F, inset, r - l - inset, i ? y - 0.17 : -1.4, y, -(f - b) + 0.3, -2.2 - i * 0.42, steps);
  }
  if (!tier) return;
  const [cx, cz] = [AXIS, (courtyard[0][1] + MAIN) / 2 + 0.8];
  const P = facade([cx, cz + 3.4], [1, 0]);
  fbox(out, 'frame', P, -4.6, 4.6, FLOOR - 0.02, FLOOR + 0.42, -7.4, 0, curb);
  quad4(out, 'glass', P.P(-4.2, FLOOR + 0.46, -0.4), P.P(4.2, FLOOR + 0.46, -0.4), P.P(4.2, FLOOR + 0.46, -7), P.P(-4.2, FLOOR + 0.46, -7), water);
}

function build(out, tier) {
  ground(out, tier);
  mainBlock(out, tier);
  mainWindows(out, tier);
  courtFront(out, tier);
  gallery(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
