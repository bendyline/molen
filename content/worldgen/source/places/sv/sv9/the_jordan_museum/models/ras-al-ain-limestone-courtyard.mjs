/**
 * The Jordan Museum, Amman: stepped galleries of rough honey stone and smooth pale stone round an
 * open court. A glass tower stands over the arched entrance between the two main blocks, a white
 * arched gate leads in from the garden, and a low wing with a pergola lies along the street.
 * Frame: +Z faces the street in the south-southwest, +X runs along it to the east, y = 0 is the
 * court. The outline is the mapped one, turned into this frame.
 */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  rough: { graph: 'stone_limestone_raw', slot: 'foundation', metallic: 0, roughness: 0.92 },
  stone: { graph: 'stone_limestone', slot: 'wall', metallic: 0, roughness: 0.86 },
  roof: { graph: 'concrete_plain', slot: 'roof', metallic: 0, roughness: 0.9 },
  bars: { graph: 'metal_painted', slot: 'trim', metallic: 0, roughness: 0.6 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'gray-green glass',
    slot: 'window',
    metallic: 0.15,
    roughness: 0.3,
  },
};
const honey = rgb('bba27d'),
  sand = rgb('c9b793'),
  ivory = rgb('d8cfbd'),
  white = rgb('dfd8ca'),
  deck = rgb('b7aa94'),
  paving = rgb('bcae9a'),
  olive = rgb('9f9b86'),
  glassy = rgb('879792'),
  canopy = rgb('8ea79c'),
  dark = rgb('39423f'),
  frame = rgb('3a4441'),
  gold = rgb('b3924e'),
  door = rgb('9a5a32'),
  brown = rgb('5c4634'),
  machine = rgb('c9c8c0');
const DEEP = -10;
const box = (out, slot, lo, hi, color) => abox(out, slot, lo, hi, color, { bottom: false });
const pane = (out, slot, F, u0, u1, y0, y1, color, d = 0.05) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A block with walls into the ground, a parapet and a roof deck a little lower. */
function block(out, slot, [x0, z0, x1, z1], top, color, deckColor = deck, base = DEEP) {
  box(out, slot, [x0, base, z0], [x1, top - 0.5, z1], color);
  const t = 0.4;
  for (const [a, b] of [
    [[x0, z0], [x1, z0 + t]],
    [[x0, z1 - t], [x1, z1]],
    [[x0, z0 + t], [x0 + t, z1 - t]],
    [[x1 - t, z0 + t], [x1, z1 - t]],
  ])
    box(out, slot, [a[0], top - 0.55, a[1]], [b[0], top, b[1]], color);
  quad4(
    out,
    'roof',
    [x0 + t, top - 0.45, z1 - t],
    [x1 - t, top - 0.45, z1 - t],
    [x1 - t, top - 0.45, z0 + t],
    [x0 + t, top - 0.45, z0 + t],
    deckColor,
  );
}

/** A wall with a round arch: u0..u1 wide, `half` the half width of the opening. */
function archWall(out, F, u0, u1, y0, top, half, spring, depth, color, tier) {
  const mid = (u0 + u1) / 2,
    n = [6, 8, 14][tier];
  pane(out, 'stone', F, u0, mid - half, y0, top, color, 0);
  pane(out, 'stone', F, mid + half, u1, y0, top, color, 0);
  const arc = (i) => {
    const a = Math.PI * (1 - i / n);
    return [mid + half * Math.cos(a), spring + half * Math.sin(a)];
  };
  for (let i = 0; i < n; i++) {
    const [a, ya] = arc(i),
      [b, yb] = arc(i + 1);
    quad4(out, 'stone', F.P(a, ya), F.P(b, yb), F.P(b, top), F.P(a, top), color);
    quad4(out, 'stone', F.P(a, ya, -depth), F.P(b, yb, -depth), F.P(b, yb), F.P(a, ya), color);
  }
  quad4(out, 'stone', F.P(mid - half, y0), F.P(mid - half, y0, -depth), F.P(mid - half, spring, -depth), F.P(mid - half, spring), color);
  quad4(out, 'stone', F.P(mid + half, y0, -depth), F.P(mid + half, y0), F.P(mid + half, spring), F.P(mid + half, spring, -depth), color);
  if (tier > 1)
    for (let i = 0; i < n; i++) {
      // Slightly raised ring of voussoirs.
      const [a, ya] = arc(i),
        [b, yb] = arc(i + 1);
      const out2 = (u, y) => [mid + (u - mid) * 1.14, spring + (y - spring) * 1.14];
      const [c, yc] = out2(b, yb),
        [d, yd] = out2(a, ya);
      quad4(out, 'stone', F.P(a, ya, 0.06), F.P(b, yb, 0.06), F.P(c, yc, 0.06), F.P(d, yd, 0.06), white);
    }
}

function galleries(out, tier) {
  // Low outer gallery of rough stone, with a terrace of machines on its roof.
  block(out, 'rough', [-55.2, -25.7, -12.1, 8.4], 6.8, honey);
  // Second step.
  block(out, 'rough', [-50.6, -30, -4, 0.2], 10.6, sand, deck);
  // Main hall and its smooth pale walls.
  block(out, 'stone', [-43.1, -34.7, 15, -10.7], 14, ivory);
  box(out, 'stone', [-34.6, DEEP, -41], [15, 13.4, -34.6], ivory);
  // Second block, east of the entrance.
  block(out, 'stone', [23.2, -41, 38.7, -10.7], 13.8, ivory);
  box(out, 'stone', [14.9, DEEP, -41], [23.3, 13.2, -31], ivory);
  block(out, 'stone', [38.6, -35.6, 47.3, -18.2], 8.4, sand);

  // Glass tower.
  const [x0, x1, z0, z1, top] = [11.8, 26.4, -31.5, -17.4, 18.3];
  box(out, 'glass', [x0, 5, z0], [x1, top, z1], glassy);
  box(out, 'roof', [x0 - 0.15, top - 0.05, z0 - 0.15], [x1 + 0.15, top + 0.35, z1 + 0.15], white);
  if (tier) {
    const sides = [
      [facade([x0, z1], [1, 0]), x1 - x0, 8.4],
      [facade([x1, z1], [0, -1]), z1 - z0, 13.8],
      [facade([x1, z0], [-1, 0]), x1 - x0, 13.4],
      [facade([x0, z0], [0, 1]), z1 - z0, 14],
    ];
    const step = tier > 1 ? 1.45 : 2.9;
    for (const [F, w, y0] of sides) {
      const n = Math.round(w / step);
      for (let i = 0; i <= n; i++) {
        const u = Math.min(w - 0.06, Math.max(0.06, (i * w) / n));
        pane(out, 'bars', F, u - 0.06, u + 0.06, y0, top, frame, 0.05);
      }
      const m = Math.round((top - y0) / step);
      for (let i = 1; i < m; i++) {
        const y = y0 + ((top - y0) * i) / m;
        pane(out, 'bars', F, 0, w, y - 0.05, y + 0.05, frame, 0.09);
      }
    }
  }
  // Arched entrance porch between the blocks, with doors behind and a higher canopy in front.
  const P = facade([15, -13.4], [1, 0]);
  archWall(out, P, 0, 8.2, -0.5, 8.4, 2.3, 4.5, 2.4, ivory, tier);
  quad4(out, 'roof', [15, 8.4, -13.4], [23.2, 8.4, -13.4], [23.2, 8.4, -17.4], [15, 8.4, -17.4], deck);
  const back = facade([15, -15.8], [1, 0]);
  pane(out, 'glass', back, 0, 8.2, 0, 8.4, dark, 0);
  if (tier) for (const u of [1.9, 5]) pane(out, 'bars', back, u, u + 1.3, 0.5, 3.8, door, 0.06);
  abox(out, 'glass', [14.6, 4.3, -13.3], [23.6, 4.45, -7.4], canopy);
  for (const x of [16.2, 22]) box(out, 'bars', [x - 0.2, 0.3, -8.4], [x + 0.2, 4.3, -8], gold);
  box(out, 'roof', [14, 0, -13.3], [24.2, 0.3, -6.4], white);
  box(out, 'roof', [14.6, 0.2, -13.3], [23.6, 0.6, -7], white);

  if (!tier) return;
  for (const [x, z, y] of [[-52, 4.4, 6.3], [-44, 5.2, 6.3], [-30, 4.6, 6.3], [-20.5, 4.8, 6.3], [-17.6, 4.8, 6.3], [-14.8, 4.8, 6.3], [-1, -20, 13.5], [7, -20, 13.5]])
    box(out, 'bars', [x - 0.8, y, z - 0.5], [x + 0.8, y + 1.3, z + 0.5], machine);
  for (let i = 0; i < 4; i++) box(out, 'bars', [-54.2, 6.3, -22 + i * 5], [-51.6, 7.2, -18 + i * 5], machine);
}

/** Link with a row of windows along the east side of the court. */
function link(out, tier) {
  block(out, 'stone', [36, -18.4, 49.6, 22.5], 7.4, olive);
  box(out, 'stone', [49.5, DEEP, -18.3], [53.8, 6.2, 0.6], olive);
  const F = facade([36, -10.6], [0, 1]);
  const w = 32.6;
  pane(out, 'glass', F, 0.4, w, 0.2, 3.1, dark, 0.05);
  const n = tier ? 9 : 0;
  for (let i = 0; i < n; i++) {
    const u = 1.6 + (i * (w - 3)) / (n - 1) - 0.2;
    pane(out, 'glass', F, u - 0.95, u + 0.95, 4.2, 6.1, dark, 0.05);
    if (tier > 1) {
      pane(out, 'bars', F, u - 0.05, u + 0.05, 4.2, 6.1, machine, 0.09);
      pane(out, 'stone', F, u - 1.1, u + 1.1, 3.95, 4.2, white, 0.07);
    }
  }
}

/** Low wing on the street: rough wall outside, pale walls toward the court. */
function wing(out, tier) {
  const top = 5.6;
  const roof = (x0, z0, x1, z1) =>
    quad4(out, 'roof', [x0, top - 0.45, z1], [x1, top - 0.45, z1], [x1, top - 0.45, z0], [x0, top - 0.45, z0], deck);
  // Outer walls.
  box(out, 'rough', [-0.6, DEEP, 36.6], [53.9, top, 37.3], honey);
  box(out, 'rough', [53.2, DEEP, 0.5], [53.9, top, 36.7], honey);
  box(out, 'stone', [5.3, DEEP, 25.6], [5.9, top, 36.7], white);
  box(out, 'stone', [5.3, DEEP, 25.4], [28.8, top, 26], white);
  roof(5.9, 26, 36.8, 36.6);
  roof(36.8, 22.4, 53.2, 30);
  roof(49.7, 30, 53.2, 36.6);
  // Sunken yard behind the street wall.
  quad4(out, 'roof', [36.8, 1.2, 36.6], [49.7, 1.2, 36.6], [49.7, 1.2, 30], [36.8, 1.2, 30], rgb('6f6a5e'));
  pane(out, 'stone', facade([36.8, 30], [1, 0]), 0, 12.9, 1.2, top - 0.45, sand, 0);
  pane(out, 'stone', facade([49.7, 36.6], [0, -1]), -0.0, 6.6, 1.2, top - 0.45, sand, 0);
  pane(out, 'stone', facade([36.8, 30], [0, 1]), 0, 6.6, 1.2, top - 0.45, sand, 0);
  // Tall hall with a roof that rises to the east.
  const [a, b, c, d] = [20, 44, 22.2, 33.4];
  const yw = 9,
    ye = 10.6;
  const wall = (p, q, yp, yq, color) => quad4(out, 'stone', [p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], yq, q[1]], [p[0], yp, p[1]], color);
  wall([a, d], [b, d], yw, ye, ivory);
  wall([b, d], [b, c], ye, ye, ivory);
  wall([b, c], [a, c], ye, yw, ivory);
  wall([a, c], [a, d], yw, yw, white);
  quad4(out, 'roof', [a, yw - 0.3, d], [b, ye - 0.3, d], [b, ye - 0.3, c], [a, yw - 0.3, c], deck);
  block(out, 'stone', [36.2, 14.5, 49.4, 22.3], 9.4, ivory, deck, 0);
  if (tier) for (const [x, z] of [[14, 33], [30, 35], [33, 35]]) box(out, 'bars', [x - 0.6, top - 0.5, z - 0.5], [x + 0.6, top + 0.5, z + 0.5], machine);
}

function court(out, tier) {
  // Paved court and entrance walk.
  box(out, 'roof', [-12.6, DEEP, -10.8], [36.1, 0.06, 37], paving);
  // Gate: a square pavilion with an arch on every side.
  const [x0, x1, z0, z1, top] = [-12.2, -4, 10.2, 18.4, 7.8];
  const G = [
    [facade([x0, z1], [1, 0]), x1 - x0],
    [facade([x1, z1], [0, -1]), z1 - z0],
    [facade([x1, z0], [-1, 0]), x1 - x0],
    [facade([x0, z0], [0, 1]), z1 - z0],
  ];
  for (const [F, w] of G) {
    archWall(out, F, 0, w, DEEP, top, 2.75, 3.3, 1, white, tier);
    if (tier) pane(out, 'stone', F, 0, w, top - 0.45, top + 0.1, ivory, 0.1);
  }
  quad4(out, 'roof', [x0, top - 0.3, z1], [x1, top - 0.3, z1], [x1, top - 0.3, z0], [x0, top - 0.3, z0], deck);
  quad4(out, 'stone', [x0, 6.4, z0], [x1, 6.4, z0], [x1, 6.4, z1], [x0, 6.4, z1], white);
  // Glass canopy round the court on stone posts.
  const y = 3.2;
  const slab = (a, b, c, d) => abox(out, 'glass', [a, y, b], [c, y + 0.14, d], canopy);
  slab(5, -7.8, 8, 22.4);
  slab(5, -10.6, 14.6, -7.8);
  slab(23.6, -10.6, 36, -7.8);
  slab(33, -7.8, 36, 22.4);
  slab(8, 19.4, 33, 22.4);
  slab(-4, 12.6, 5, 16);
  if (!tier) return;
  const post = (x, z, r, h, color) => box(out, 'stone', [x - r, 0, z - r], [x + r, h, z + r], color);
  const gap = tier > 1 ? 4.6 : 9.2;
  for (let z = -6; z <= 19; z += gap) {
    post(7.6, z, 0.28, y, honey);
    post(33.4, z, 0.28, y, honey);
  }
  for (let x = 12.2; x <= 31; x += gap) {
    if (x < 14 || x > 24.4) post(x, -8.2, 0.28, y, honey);
    post(x, 19.8, 0.28, y, honey);
  }
  // Two free pillars and the pergola west of the wing.
  post(0.6, 20.6, 0.65, 5.2, white);
  post(2.4, 23.2, 0.65, 5.2, white);
  for (let i = 0; i < 6; i++) post(-0.2, 25 + i * 2.2, 0.35, 3.7, white);
  const slats = tier > 1 ? 14 : 5;
  for (let i = 0; i < slats; i++) {
    const z = 24.4 + ((i + 0.5) * 12.2) / slats,
      r = (12.2 / slats) * 0.3;
    box(out, 'bars', [-1, 3.72, z - r], [5.3, 3.95, z + r], brown);
  }
  // Low wall with the name and two white planters beside the steps.
  box(out, 'rough', [24.6, 0, -6.6], [31.4, 1.1, -6], honey);
  for (const x of [7.4, 32.6]) box(out, 'stone', [x - 1.8, 0, -5.9], [x + 1.8, 0.6, -5.2], white);
  // Fountain in the court.
  for (let i = 0; i < 8; i++) {
    const p = (k, r, h) => [21.3 + r * Math.cos((k * Math.PI) / 4), h, 7.4 + r * Math.sin((k * Math.PI) / 4)];
    quad4(out, 'stone', p(i + 1, 2.1, 0), p(i, 2.1, 0), p(i, 2.1, 0.5), p(i + 1, 2.1, 0.5), white);
    tri(out, 'glass', [21.3, 0.5, 7.4], p(i + 1, 2.1, 0.5), p(i, 2.1, 0.5), glassy);
  }
}
function build(out, tier) {
  galleries(out, tier);
  link(out, tier);
  wing(out, tier);
  court(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
