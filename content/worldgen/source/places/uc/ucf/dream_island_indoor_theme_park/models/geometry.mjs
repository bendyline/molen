/** Dream Island: castle front, side gates, ring of seven glazed roofs and the towered theme park hall. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { extrude, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  hall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.88, metallic: 0 },
  glaze: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue glazed promenade roofs',
    roughness: 0.22,
    metallic: 0.12,
  },
  tiles: { slot: 'roof', graph: 'metal_painted', roughness: 0.77, metallic: 0.11 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.13 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'windows and stained entrance glass',
    roughness: 0.37,
    metallic: 0.15,
  },
};

const stone = rgb('ccb48f');
const cream = rgb('e3d2a9');
const inner = rgb('ddd3b6');
const hallStone = rgb('b7a08a');
const hallTrim = rgb('dccdb0');
const membrane = rgb('cbc5b7');
const plant = rgb('9aa0a0');
const red = rgb('a5402b');
const topRed = rgb('b95a45');
const pane = rgb('4a5d68');
const frost = rgb('c9d4d6');
const shop = rgb('3b444a');
const white = rgb('e6e6e0');
const flagRed = rgb('b32a2c');
const yellow = rgb('efc21f');
const green = rgb('2c8a45');
const ruby = rgb('b01f2b');
const blue = rgb('2857a8');
const cyan = rgb('2ea6cf');
const navy = rgb('2b3a70');
const plum = rgb('8f2a5e');
const sky = [rgb('34729f'), rgb('3a7cac'), rgb('4585b3'), rgb('306b98')];

const bottom = -7;
const uv = [[0, 0], [1, 0], [0, 1]];
const MASTER = 3;
const DISTRICT = 2;

// Main building, OpenStreetMap way 589096510, in the frame of the west front (+X south, +Z west).
const wingOutline = [
  [-111.6, 300], [-208.9, 50], [-268, 42], [38.4, -76.4], [-34.1, -48.1], [111.6, 300],
];
const deckOutline = [[-208.9, 50], [-235.8, 60.1], [-262, 54.4], [-266, 42.6], [-204, 17.3]];
// The hall front steps back where the rear glazed roof meets it.
const hallOutline = [
  [-275.1, 47.7], [-297.7, -5], [-306.2, -78.2], [-313.6, -152.5], [-305.9, -242.3],
  [-305.9, -267.5], [-237.6, -269.6], [-149.5, -238.9], [14, -182.4], [38.4, -76.4],
  [-72, -33.6], [-82, -59.6], [-182, -21], [-172, 5],
];

function face(out, slot, points, color, toward) {
  const n = normalFor(points[0], points[1], points[2]);
  const flip = toward && n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0;
  const p = flip ? [...points].reverse() : points;
  const normal = flip ? n.map((v) => -v) : n;
  if (p.length === 3) out.addTriangle(slot, '', p, normal, uv, color);
  else quad(out, slot, p, normal, color);
}

// A wall frame: u runs to the right along the wall, y up, d out of the wall.
function frame(x, z, tx, tz) {
  const at = (u, y, d) => [x + tx * u - tz * d, y, z + tz * u + tx * d];
  return { at, out: [-tz, 0, tx], right: [tx, 0, tz], sub: (u, d, k) => {
    const [ox, , oz] = at(u, 0, d);
    const [a, b] = [[tx, tz], [tz, -tx], [-tx, -tz], [-tz, tx]][k];
    return frame(ox, oz, a, b);
  } };
}

const pane4 = (out, F, slot, u0, u1, y0, y1, d, color) =>
  face(out, slot, [F.at(u0, y0, d), F.at(u1, y0, d), F.at(u1, y1, d), F.at(u0, y1, d)], color, F.out);

function block(out, F, slot, [u0, u1, d0, d1], y0, y1, color, { top = true, back = true, under = false } = {}) {
  const p = (u, y, d) => F.at(u, y, d);
  const left = F.right.map((v) => -v);
  const rear = F.out.map((v) => -v);
  face(out, slot, [p(u0, y0, d1), p(u1, y0, d1), p(u1, y1, d1), p(u0, y1, d1)], color, F.out);
  face(out, slot, [p(u1, y0, d1), p(u1, y0, d0), p(u1, y1, d0), p(u1, y1, d1)], color, F.right);
  face(out, slot, [p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0)], color, left);
  if (back) face(out, slot, [p(u1, y0, d0), p(u0, y0, d0), p(u0, y1, d0), p(u1, y1, d0)], color, rear);
  if (top) face(out, slot, [p(u0, y1, d1), p(u1, y1, d1), p(u1, y1, d0), p(u0, y1, d0)], color, [0, 1, 0]);
  if (under) face(out, slot, [p(u0, y0, d1), p(u1, y0, d1), p(u1, y0, d0), p(u0, y0, d0)], color, [0, -1, 0]);
}

// Four sloped sides between two rectangles, with a flat cap unless the upper one is a point.
function hip(out, F, slot, a, y0, b, y1, color, cap = true, capColor = color) {
  const c = ([u0, u1, d0, d1], y) => [[u0, d1], [u1, d1], [u1, d0], [u0, d0]].map(([u, d]) => F.at(u, y, d));
  const lo = c(a, y0);
  const hi = c(b, y1);
  const mid = F.at((a[0] + a[1]) / 2, (y0 + y1) / 2, (a[2] + a[3]) / 2);
  const point = b[1] - b[0] < 0.01 && b[3] - b[2] < 0.01;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const away = [0, 1, 2].map((k) => (k === 1 ? 0.2 : (lo[i][k] + lo[j][k]) / 2 - mid[k]));
    face(out, slot, point ? [lo[i], lo[j], hi[i]] : [lo[i], lo[j], hi[j], hi[i]], color, away);
  }
  if (cap && !point) face(out, slot, hi, capColor, [0, 1, 0]);
}

const grow = ([u0, u1, d0, d1], v) => [u0 - v, u1 + v, d0 - v, d1 + v];
const square = (h) => [-h, h, -h, h];

function cornice(out, F, rect, y0, y1, color, tier, reach = 0.8) {
  if (tier < DISTRICT) return;
  if (tier === MASTER) {
    hip(out, F, 'wall', rect, y0, grow(rect, reach), y1 - 0.45, color, false);
    block(out, F, 'wall', grow(rect, reach), y1 - 0.45, y1, color);
  } else hip(out, F, 'wall', rect, y0, grow(rect, reach), y1, color);
}

// Panel with a round head: rows of colored panes below, a fan above.
function archPanel(out, F, u, half, y0, spring, d, rows, fan, steps) {
  let y = y0;
  for (const [height, colors] of rows) {
    const y1 = Math.min(spring, y + height);
    const w = (2 * half) / colors.length;
    colors.forEach((c, i) => pane4(out, F, 'glass', u - half + i * w, u - half + (i + 1) * w, y, y1, d, c));
    y = y1;
  }
  for (let i = 0; i < steps; i++) {
    const p = (k) => F.at(u + half * Math.cos((Math.PI * k) / steps), spring + half * Math.sin((Math.PI * k) / steps), d);
    face(out, 'glass', [F.at(u, spring, d), p(i), p(i + 1)], fan[i % fan.length], F.out);
  }
}

// Pale moulding round an arched opening.
function archTrim(out, F, u, half, y0, spring, d, width, steps, color = cream) {
  const ring = (r) => [
    F.at(u + r, y0, d),
    ...Array.from({ length: steps + 1 }, (_, k) =>
      F.at(u + r * Math.cos((Math.PI * k) / steps), spring + r * Math.sin((Math.PI * k) / steps), d)),
    F.at(u - r, y0, d),
  ];
  const a = ring(half);
  const b = ring(half + width);
  for (let i = 0; i + 1 < a.length; i++) face(out, 'wall', [a[i], b[i], b[i + 1], a[i + 1]], color, F.out);
}

const rowsTall = [
  [0.9, [green, yellow, green, yellow]], [2.4, [yellow]], [2.5, [ruby]], [1.2, [yellow, green, yellow]],
  [1.0, [green]], [0.9, [yellow, green, yellow]], [1.2, [ruby, yellow, yellow, ruby]],
  [1.1, [yellow, ruby, ruby, yellow]], [0.8, [green, ruby, green]], [1.3, [ruby, yellow, yellow, ruby]],
  [9, [green, ruby, yellow, green]],
];
const rowsGate = [
  [2.6, [green, ruby, ruby, green]], [1.6, [yellow, green, yellow]], [0.8, [ruby, yellow, ruby, yellow]],
  [9, [yellow, ruby, yellow, ruby, yellow]],
];
const rowsMain = [
  [3.2, [green, ruby, green, green, ruby, green]], [0.8, [ruby]], [1.3, [green, blue, yellow, green, blue]],
  [1.1, [ruby, green, blue, ruby, green]], [1.2, [blue, yellow, ruby, green, blue, yellow]],
  [9, [green, ruby, blue, yellow, green]],
];
const flat = (rows) => rows.map(([h, c]) => [h, [c[Math.floor(c.length / 2)]]]);

function dormer(out, F, u, y, d, w, h, run, roofRun = run) {
  // d: roof surface at the sill; run: how far the roof recedes over the dormer height.
  const front = d + 0.25;
  const p = (a, b, c) => F.at(a, b, c);
  const l = u - w / 2;
  const r = u + w / 2;
  const back = d - run - 0.2;
  pane4(out, F, 'wall', l, r, y, y + h, front, cream);
  pane4(out, F, 'glass', l + 0.22, r - 0.22, y + 0.2, y + h - 0.1, front + 0.04, frost);
  face(out, 'wall', [p(l, y + h, front), p(r, y + h, front), p(u, y + h + w * 0.55, front)], cream, F.out);
  for (const [e, s] of [[l, -1], [r, 1]]) {
    face(out, 'wall', [p(e, y, front), p(e, y + h, front), p(e, y + h, back)], cream, F.right.map((v) => v * s));
    const eave = e + s * 0.2;
    face(out, 'tiles', [
      p(eave, y + h - 0.12, front + 0.2), p(u, y + h + w * 0.55 + 0.12, front + 0.2),
      p(u, y + h + w * 0.55 + 0.12, d - roofRun - 1), p(eave, y + h - 0.12, back),
    ], red, [F.right[0] * s, 1, F.right[2] * s]);
  }
}

// Steep pyramid roof with a flared foot, tiers of dormers on all sides and a flag.
function spire(out, F, half, y0, y1, tiers, tier, flag = true) {
  if (tier < DISTRICT) {
    hip(out, F, 'tiles', square(half), y0, square(0), y1, red);
    return;
  }
  const foot = y0 + (y1 - y0) * 0.16;
  const waist = half * 0.74;
  hip(out, F, 'tiles', square(half), y0, square(waist), foot, red, false);
  hip(out, F, 'tiles', square(waist), foot, square(0), y1, red);
  if (tier < MASTER) return;
  const surface = (y) => (waist * (y1 - y)) / (y1 - foot);
  for (let k = 0; k < 4; k++) {
    const G = F.sub(0, 0, k);
    for (const [y, count, w, h] of tiers) {
      const d = surface(y);
      const pitch = Math.min(w * 1.45, (1.8 * d) / count);
      for (let i = 0; i < count; i++) dormer(out, G, (i - (count - 1) / 2) * pitch, y, d, w, h, d - surface(y + h));
    }
  }
  if (!flag) return;
  block(out, F, 'trim', square(0.07), y1 - 0.3, y1 + 3.6, white);
  for (const s of [1, -1])
    face(out, 'tiles', [F.at(0, y1 + 1.9, 0.02 * s), F.at(-2.3, y1 + 1.6, 0.02 * s), F.at(-2.3, y1 + 3.1, 0.02 * s), F.at(0, y1 + 3.5, 0.02 * s)], flagRed, F.out.map((v) => v * s));
}

function tower(out, F, u, d, half, corniceY, apex, tiers, tier, reach = 0.8, foundation = true) {
  const T = F.sub(u, d, 0);
  block(out, T, 'wall', square(half), foundation ? bottom : 0, tier < DISTRICT ? corniceY : corniceY - 1.3, half < 4 ? cream : stone, { top: false });
  cornice(out, T, square(half), corniceY - 1.3, corniceY, cream, tier, reach);
  spire(out, T, half + reach - 0.15, corniceY, apex, tiers, tier);
  return T;
}

function arched(out, F, u, half, y0, spring, d, tier, color = pane) {
  if (tier < MASTER) {
    pane4(out, F, 'glass', u - half, u + half, y0, spring + half * 0.8, d, color);
    return;
  }
  archPanel(out, F, u, half, y0, spring, d, [[99, [color]]], [color], 6);
  archTrim(out, F, u, half, y0 - 0.3, spring, d + 0.03, 0.45, 6);
}

// Two storeys of shops and windows under a red mansard strip, as between all the towers.
function range(out, F, u0, u1, d, tier, { eave = 15.3, ridge = 19.4, windows = 0, dormers = 0, shops = true, depth = 9.5, wall = stone, mullions = 5 } = {}) {
  const p = (u, y, e) => F.at(u, y, e);
  pane4(out, F, 'wall', u0, u1, bottom, tier < DISTRICT ? eave : eave - 1.1, d, wall);
  if (tier >= DISTRICT) block(out, F, 'wall', [u0, u1, d - 1, d + 0.35], eave - 1.1, eave, cream, { back: false, under: true });
  face(out, 'tiles', [p(u0, eave, d + 0.1), p(u1, eave, d + 0.1), p(u1, ridge, d - 2.1), p(u0, ridge, d - 2.1)], red, F.out);
  face(out, 'tiles', [p(u0, ridge, d - 2.1), p(u1, ridge, d - 2.1), p(u1, ridge + 0.4, d - depth), p(u0, ridge + 0.4, d - depth)], topRed, [0, 1, 0]);
  face(out, 'wall', [p(u0, 13, d - depth), p(u1, 13, d - depth), p(u1, ridge + 0.4, d - depth), p(u0, ridge + 0.4, d - depth)], inner, F.out.map((v) => -v));
  if (tier < DISTRICT) return;
  for (const [e, s] of [[u0, -1], [u1, 1]]) {
    const side = F.right.map((v) => v * s);
    face(out, 'wall', [p(e, bottom, d), p(e, bottom, d - depth), p(e, eave, d - depth), p(e, eave, d)], wall, side);
    face(out, 'wall', [p(e, eave, d), p(e, eave, d - depth), p(e, ridge + 0.4, d - depth), p(e, ridge, d - 2.1)], inner, side);
  }
  if (shops) pane4(out, F, 'glass', u0 + 0.8, u1 - 0.8, 0.5, 4.1, d + 0.04, shop);
  const at = (i, n) => u0 + ((i + 0.5) * (u1 - u0)) / n;
  for (let i = 0; i < windows; i++) arched(out, F, at(i, windows), 1.15, 6.7, 9.5, d + 0.05, tier);
  if (tier < MASTER) return;
  if (shops) for (let u = u0 + 0.8 + mullions; u < u1 - 1; u += mullions) block(out, F, 'wall', [u - 0.25, u + 0.25, d, d + 0.12], 0.3, 4.3, cream, { top: false, back: false });
  for (let i = 0; i < dormers; i++) {
    const u = at(i, dormers);
    face(out, 'trim', [p(u - 0.55, eave + 1.2, d - 0.3), p(u + 0.55, eave + 1.2, d - 0.3), p(u, eave + 2.9, d - 0.9)], white, F.out);
  }
}

// Pair of slim towers with tall stained windows.
function twins(out, F, u, d, tier) {
  for (const s of [-1, 1]) {
    const c = u + s * 5.55;
    const T = tower(out, F, c, d - 4.1, 4.1, 21.1, 32.8, [[24.3, 1, 1.9, 2.6]], tier, 0.9);
    if (tier === MASTER) {
      archPanel(out, T, 0, 2.5, 0.5, 15.6, 4.16, rowsTall, [yellow, ruby, green, yellow, ruby, green, yellow, ruby], 8);
      archTrim(out, T, 0, 2.5, 0.2, 15.6, 4.2, 0.45, 8);
    } else if (tier === DISTRICT)
      archPanel(out, T, 0, 2.5, 0.5, 15.6, 4.16, [[5.2, [yellow]], [4, [ruby]], [9, [green]]], [yellow, ruby], 4);
    else pane4(out, T, 'glass', -2.4, 2.4, 0.5, 17.5, 4.16, yellow);
  }
  if (tier >= DISTRICT) block(out, F, 'wall', [u - 1.5, u + 1.5, d - 5, d - 1.6], bottom, 19.8, cream);
}

// Arched entrance between two pointed gate towers.
function gate(out, F, u, d, tier, { spread, half, turret, turretTop, turretApex, arch, forward }) {
  const wall = 18.15;
  const w = spread - half;
  block(out, F, 'wall', [u - w - 0.5, u + w + 0.5, d - 8, d], bottom, wall, cream, { back: false });
  hip(out, F, 'tiles', [u - w - 0.4, u + w + 0.4, d - 9, d - 0.5], wall, [u - w - 0.1, u + w + 0.1, d - 7, d - 4.4], 27.6, red);
  const spring = 16.6 - arch;
  if (tier === MASTER) {
    archPanel(out, F, u, arch, 0.4, spring, d + 0.06, rowsMain, [blue, yellow, ruby, blue, yellow, green, blue, ruby, yellow, blue], 10);
    const disc = (r, c, e) => {
      for (let i = 0; i < 10; i++) {
        const q = (k) => F.at(u + r * Math.cos((Math.PI * k) / 5), spring + arch * 0.42 + r * Math.sin((Math.PI * k) / 5), d + e);
        face(out, 'glass', [F.at(u, spring + arch * 0.42, d + e), q(i), q(i + 1)], c[i % c.length], F.out);
      }
    };
    disc(arch * 0.36, [blue, yellow], 0.1);
    disc(arch * 0.2, [ruby], 0.14);
    archTrim(out, F, u, arch, 0.2, spring, d + 0.18, 0.6, 12);
    for (const e of [-0.5, 0.5]) block(out, F, 'trim', [u + e * arch - 0.08, u + e * arch + 0.08, d, d + 0.2], 0.4, spring, white, { back: false });
    for (let i = 0; i < 6; i++) {
      const c = u + (i - 2.5) * ((2 * w - 1.6) / 6);
      block(out, F, 'wall', [c - 0.42, c + 0.42, d - 0.45, d + 0.05], wall, wall + 1.8, cream, { top: false });
      hip(out, F, 'wall', [c - 0.42, c + 0.42, d - 0.45, d + 0.05], wall + 1.8, [c - 0.15, c + 0.15, d - 0.3, d - 0.1], wall + 2.3, cream);
    }
    for (const e of [-1, 0, 1]) {
      const c = u + e * w * 0.5;
      face(out, 'trim', [F.at(c - 0.55, 22.4, d - 1.9), F.at(c + 0.55, 22.4, d - 1.9), F.at(c, 24.2, d - 2.5)], white, F.out);
    }
  } else archPanel(out, F, u, arch, 0.4, spring, d + 0.06, tier === DISTRICT ? flat(rowsMain) : [[99, [green]]], [blue, yellow, ruby], tier === DISTRICT ? 6 : 3);
  for (const s of [-1, 1]) {
    const T = tower(out, F, u + s * spread, d + forward - half, half, turret, turretApex, [], tier, 0.9);
    if (tier === MASTER) {
      const y = turret + 2.7;
      const reach = half + 0.75;
      const e = 0.74 * reach * (1 - (y - turret - (turretApex - turret) * 0.16) / ((turretApex - turret) * 0.84));
      dormer(out, T, 0, y, e, 1.9, 2.9, 1.1);
      const g = half * 0.62;
      const top = turretTop - g;
      archPanel(out, T, 0, g, 0.5, top, half + 0.05, rowsGate, [yellow, ruby, yellow, green, yellow, ruby, yellow, green], 8);
      archTrim(out, T, 0, g, 0.2, top, half + 0.09, 0.45, 8);
      block(out, T, 'wall', [-half - 0.1, half + 0.1, half - 0.4, half + 0.14], 11.0, 11.55, cream);
      pane4(out, T, 'glass', -1.35, 1.35, 12.8, 15.1, half + 0.05, frost);
    } else if (tier === DISTRICT) pane4(out, T, 'glass', -half * 0.6, half * 0.6, 0.5, turretTop - 0.8, half + 0.05, yellow);
  }
}

// Side gate: the arched entrance with two broad wings, 79 m long.
function sideGate(out, F, u, tier) {
  gate(out, F, u, 1.2, tier, { spread: 14.3, half: 5, turret: 19.6, turretTop: 10.6, turretApex: 33.5, arch: 6.3, forward: 3.4 });
  for (const s of [-1, 1]) {
    const a = u + s * 19.3;
    const b = u + s * 39.4;
    range(out, F, Math.min(a, b), Math.max(a, b), 0.8, tier, { eave: 18.2, ridge: 24.2, windows: 2, depth: 10 });
    if (tier === MASTER)
      for (const e of [0.3, 0.7]) dormer(out, F, a + (b - a) * e, 19.4, 0.4, 1.7, 2.3, 0.85);
  }
}

function cornerBlock(out, F, u0, u1, tier) {
  const box = [u0, u1, -21, 0.6];
  block(out, F, 'wall', box, bottom, 22.4, stone, { top: false });
  cornice(out, F, box, 22.4, 23.5, cream, tier, 0.55);
  hip(out, F, 'tiles', grow(box, 0.35), 23.5, grow(box, -2.1), 31.2, red, true, topRed);
  if (tier < DISTRICT) return;
  const sides = [[F, u0, u1, 0.6], [F.sub(u1, 0, 1), 0, 21, 0], [F.sub(u0, 0, 3), -21, 0, 0]];
  for (const [G, a, b, d] of sides) {
    const w = (b - a - 3) / 4;
    for (let i = 0; i < 4; i++) arched(out, G, a + 1.5 + (i + 0.5) * w, w * 0.4, 0.5, 4, d + 0.05, tier, shop);
    if (tier === MASTER) for (const e of [-3, 3]) dormer(out, G, (a + b) / 2 + e, 25, d - 0.1, 2.1, 2.7, 0.9);
  }
}

function clockTower(out, F, tier) {
  const T = F.sub(2.8, -5.6, 0);
  if (tier < DISTRICT) {
    block(out, T, 'wall', square(3.4), 0, 65.6, stone, { top: false });
    hip(out, T, 'tiles', square(4.2), 65.6, square(1.35), 73, red);
    return;
  }
  block(out, T, 'wall', square(3.5), 0, 43, stone, { top: false });
  cornice(out, T, square(3.5), 43, 44.5, cream, tier, 0.7);
  block(out, T, 'wall', square(3.35), 44.5, 63.8, stone, { top: false });
  cornice(out, T, square(3.35), 63.8, 65.6, cream, tier, 1.2);
  hip(out, T, 'tiles', square(4.2), 65.6, square(2.5), 68.2, red, false);
  hip(out, T, 'tiles', square(2.5), 68.2, square(1.35), 73, red);
  for (let k = 0; k < 4; k++) {
    const G = T.sub(0, 0, k);
    const round = (u, y, rx, ry, d, color, n) => {
      const p = (i) => G.at(u + rx * Math.cos((2 * Math.PI * i) / n), y + ry * Math.sin((2 * Math.PI * i) / n), d);
      for (let i = 0; i < n; i++) face(out, 'glass', [G.at(u, y, d), p(i), p(i + 1)], color, G.out);
    };
    const master = tier === MASTER;
    if (master) round(0, 62.1, 1.35, 1.35, 3.38, white, 12);
    round(0, 62.1, 1.12, 1.12, 3.42, pane, master ? 12 : 6);
    if (!master) continue;
    for (const u of [-2.25, 0, 2.25]) round(u, 40.6, 1, 1.65, 3.55, frost, 10);
    for (const [y, h, w] of [[52.2, 3.6, 0.75], [34.5, 2, 0.3]]) pane4(out, G, 'glass', -w, w, y, y + h, y > 44 ? 3.4 : 3.55, pane);
    dormer(out, G, 0, 66.6, 3.5, 1.7, 2.9, 1.3);
  }
  if (tier < MASTER) return;
  block(out, T, 'trim', square(1.7), 73, 73.15, white);
  for (const [u0, u1, d0, d1] of [[-1.7, 1.7, 1.62, 1.7], [-1.7, 1.7, -1.7, -1.62], [1.62, 1.7, -1.62, 1.62], [-1.7, -1.62, -1.62, 1.62]])
    block(out, T, 'trim', [u0, u1, d0, d1], 73.9, 74.0, white, { under: true });
  hip(out, T, 'trim', square(0.5), 73.15, square(0.08), 75, white);
  block(out, T, 'trim', square(0.08), 75, 80.4, white);
  for (const s of [1, -1])
    face(out, 'tiles', [T.at(0, 77.6, 0.02 * s), T.at(-3.9, 77, 0.02 * s), T.at(-3.9, 79.4, 0.02 * s), T.at(0, 80.2, 0.02 * s)], flagRed, T.out.map((v) => v * s));
}

function castle(out, tier) {
  const F = frame(0, 300, 1, 0);
  gate(out, F, 0, 3.5, tier, { spread: 10.15, half: 4.1, turret: 17.7, turretTop: 9.9, turretApex: 31.4, arch: 5.35, forward: 3.1 });
  clockTower(out, F, tier);
  for (const s of [-1, 1]) {
    const T = tower(out, F, s * 13.9, -3.4, 5.6, 36.9, 54.9, [[40.2, 3, 1.55, 2.6], [46.4, 2, 1.4, 2.4]], tier, 0.85);
    tower(out, F, s * 33.9, -3.6, 3.7, 27.3, 39.5, [[28.9, 2, 1.35, 2.1], [32.6, 1, 1.25, 2]], tier, 0.8);
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    range(out, F, ...span(19.5, 30.2), -0.5, tier, { eave: 21.5, ridge: 27.5, depth: 10 });
    range(out, F, ...span(37.6, 52.9), -1.5, tier, { windows: 2, dormers: 2 });
    range(out, F, ...span(74.9, 90), -1.5, tier, { windows: 3, dormers: 2 });
    twins(out, F, s * 64.3, 0.4, tier);
    cornerBlock(out, F, ...span(90, 111.6), tier);
    if (tier < DISTRICT) continue;
    const [a, b] = span(23.6, 27.5);
    block(out, F, 'glass', [a, b, -0.6, 0.35], 10, 17.2, pane, { back: false, under: true });
    pane4(out, F, 'glass', s * 33.9 - 1, s * 33.9 + 1, 20.7, 24.2, 0.15, pane);
    if (tier < MASTER) continue;
    block(out, F, 'tiles', [a - 0.2, b + 0.2, -0.6, 0.5], 17.2, 17.7, red, { back: false, under: true });
    for (const e of [0.33, 0.67]) block(out, F, 'trim', [a + (b - a) * e - 0.07, a + (b - a) * e + 0.07, 0.3, 0.42], 10, 17.2, white, { back: false });
    dormer(out, F, s * 25, 22.8, -0.9, 1.7, 2.3, 0.85);
    arched(out, F, s * 33.9, 1.4, 6.9, 8.6, 0.15, tier);
    arched(out, F, s * 17, 1.3, 0.4, 6.6, 2.25, tier, shop);
    pane4(out, T, 'glass', -1, 1, 30.5, 32.2, 5.65, pane);
    block(out, F, 'wall', [s * 25 - 5.4, s * 25 + 5.4, -0.6, -0.36], 11.7, 12.3, cream, { back: false });
    block(out, T, 'wall', [-5.7, 5.7, 5, 5.75], 11.7, 12.3, cream, { back: false });
  }
}

// Side walls: each runs along the mapped edge; positions from the aerial and the north side photograph.
function sides(out, tier) {
  const south = frame(111.6, 300, -145.7 / 377.36, -348.1 / 377.36);
  const north = frame(-208.9, 50, 97.3 / 268.27, 250 / 268.27);
  const long = { shops: false, depth: 9.5 };
  range(out, south, 20.4, 118, 0, tier, { ...long, windows: 7, dormers: 8 });
  sideGate(out, south, 157.5, tier);
  range(out, south, 197, 297.6, 0, tier, { ...long, windows: 7, dormers: 8 });
  sideGate(out, south, 337, tier);
  range(out, north, 0, 47.4, 0, tier, { ...long, windows: 3, dormers: 4 });
  twins(out, north, 57.6, 2.4, tier);
  range(out, north, 67.8, 94.7, 0, tier, { ...long, windows: 2, dormers: 3 });
  sideGate(out, north, 134.1, tier);
  range(out, north, 173.5, 200.4, 0, tier, { ...long, windows: 2, dormers: 3 });
  twins(out, north, 210.6, 2.4, tier);
  range(out, north, 220.8, 267.6, 0, tier, { ...long, windows: 4, dormers: 5 });
}

function flatRoof(out, outline, y, color) {
  const index = triangulate(outline.flat());
  for (let i = 0; i < index.length; i += 3)
    face(out, 'roof', index.slice(i, i + 3).map((j) => [outline[j][0], y, outline[j][1]]), color, [0, 1, 0]);
}

const springY = 18;
// Almond-shaped glazed roof between two tips.
function almond(out, [ax, az], [bx, bz], half, rise, tier, shade) {
  const along = { 3: 22, 2: 10, 1: 5 }[tier];
  const across = { 3: 12, 2: 6, 1: 2 }[tier];
  const length = Math.hypot(bx - ax, bz - az);
  const [nx, nz] = [-(bz - az) / length, (bx - ax) / length];
  const point = (i, j) => {
    const u = i / along;
    const w = Math.sin(Math.PI * u) ** 0.85;
    const a = Math.PI * (j / across);
    const side = -Math.cos(a) * half * w;
    return [ax + (bx - ax) * u + nx * side, springY + rise * w * Math.sin(a) ** 0.9, az + (bz - az) * u + nz * side];
  };
  shell(out, point, along, across, tier, shade, false);
}

// Curved glazed vault along an arc, open arches of glass at both ends.
function crescent(out, outer, innerLine, rise, tier, shade) {
  const across = { 3: 10, 2: 5, 1: 2 }[tier];
  const along = { 3: 14, 2: 6, 1: 2 }[tier];
  const on = (line, u) => {
    const t = u * (line.length - 1);
    const i = Math.min(line.length - 2, Math.floor(t));
    const f = t - i;
    const at = (k) => line[Math.max(0, Math.min(line.length - 1, k))];
    const h = (k) => 0.5 * (2 * at(i)[k] + (at(i + 1)[k] - at(i - 1)[k]) * f + (2 * at(i - 1)[k] - 5 * at(i)[k] + 4 * at(i + 1)[k] - at(i + 2)[k]) * f * f + (3 * at(i)[k] - at(i - 1)[k] - 3 * at(i + 1)[k] + at(i + 2)[k]) * f * f * f);
    return [h(0), h(1)];
  };
  const point = (i, j) => {
    const u = i / along;
    const [ox, oz] = on(outer, u);
    const [ix, iz] = on(innerLine, u);
    const a = Math.PI * (j / across);
    const v = (1 - Math.cos(a)) / 2;
    return [ox + (ix - ox) * v, springY + rise * Math.sin(a), oz + (iz - oz) * v];
  };
  shell(out, point, along, across, tier, shade, true);
}

function shell(out, point, along, across, tier, shade, ends) {
  const center = (i) => {
    const a = point(i, 0);
    const b = point(i, across);
    return [(a[0] + b[0]) / 2, springY - 6, (a[2] + b[2]) / 2];
  };
  const area = (a, b, c) => Math.hypot((b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const add = (slot, p, color, toward) => {
    if (area(p[0], p[1], p[2]) > 0.02) face(out, slot, p, color, toward);
  };
  for (let i = 0; i < along; i++) {
    const c = center(i);
    const e = center(i + 1);
    const axis = [(c[0] + e[0]) / 2, c[1], (c[2] + e[2]) / 2];
    for (let j = 0; j < across; j++) {
      const q = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
      const color = sky[(i * 3 + j * 5 + shade + ((i * j) % 3)) % sky.length];
      const mid = [0, 1, 2].map((k) => (q[0][k] + q[2][k]) / 2 - axis[k]);
      add('glaze', [q[0], q[1], q[2]], color, mid);
      add('glaze', [q[0], q[2], q[3]], color, mid);
    }
    // White ring beam and the curb under it.
    for (const j of [0, across]) {
      const a = point(i, j);
      const b = point(i + 1, j);
      const mid = [(a[0] + b[0]) / 2 - axis[0], 0, (a[2] + b[2]) / 2 - axis[2]];
      add('trim', [a, b, [b[0], 13.5, b[2]], [a[0], 13.5, a[2]]], white, mid);
      if (tier < MASTER) continue;
      const l = Math.hypot(mid[0], mid[2]) || 1;
      const o = (p, y) => [p[0] + (mid[0] / l) * 1.3, y, p[2] + (mid[2] / l) * 1.3];
      add('trim', [a, b, o(b, springY - 0.5), o(a, springY - 0.5)], white, [0, 1, 0]);
      add('trim', [o(a, springY - 0.5), o(b, springY - 0.5), o(b, springY - 1.2), o(a, springY - 1.2)], white, mid);
    }
  }
  if (!ends || tier < DISTRICT) return;
  for (const [i, k] of [[0, 1], [along, along - 1]]) {
    const c = center(i);
    const d = center(k);
    const away = [c[0] - d[0], 0, c[2] - d[2]];
    const foot = [c[0], springY, c[2]];
    for (let j = 0; j < across; j++) add('glaze', [foot, point(i, j), point(i, j + 1)], sky[3], away);
    const a = point(i, 0);
    const b = point(i, across);
    add('trim', [a, b, [b[0], 13.5, b[2]], [a[0], 13.5, a[2]]], white, away);
  }
}

function roofs(out, tier) {
  flatRoof(out, wingOutline, 14.5, membrane);
  flatRoof(out, hallOutline.slice(-4), 14.5, membrane);
  almond(out, [-36, 262], [54, 254], 20, 18, tier, 0);
  almond(out, [-144, 141], [-6, 95], 28, 23, tier, 1);
  almond(out, [-170, -4], [-74, -42], 21, 20, tier, 2);
  crescent(out, [[-125, 160], [-112, 193], [-99, 213], [-82, 237], [-60, 259]], [[-113, 150], [-101, 170], [-79, 202], [-65, 224], [-44, 243]], 12, tier, 0);
  crescent(out, [[4, 104], [24, 128], [40, 160], [51, 192], [58, 236]], [[-11, 125], [8, 152], [25, 184], [33, 209], [37, 230]], 12, tier, 2);
  crescent(out, [[-176, 6], [-172, 30], [-159, 75], [-149, 100]], [[-160, 4], [-157, 32], [-150, 58], [-139, 90]], 9, tier, 1);
  crescent(out, [[-66, -36], [-54, -22], [-33, 14], [-21, 58]], [[-78, -24], [-63, 0], [-47, 31], [-36, 66]], 9, tier, 3);
  // Cinema and theatre boxes inside the two rings.
  const W = frame(-30, 173, 0.932, -0.363);
  const V = frame(-101, 44, 0.932, -0.363);
  for (const [F, r, y] of [[W, [-22, 23, -45, 44], 30], [V, [-23, 23, -20, 20], 36]]) {
    block(out, F, 'hall', r, 13, y, inner, { top: false });
    face(out, 'roof', [F.at(r[0], y - 0.6, r[3]), F.at(r[1], y - 0.6, r[3]), F.at(r[1], y - 0.6, r[2]), F.at(r[0], y - 0.6, r[2])], membrane, [0, 1, 0]);
    if (tier < DISTRICT) continue;
    for (const [u0, u1, d0, d1] of [[r[0], r[1], r[3] - 0.4, r[3]], [r[0], r[1], r[2], r[2] + 0.4], [r[0], r[0] + 0.4, r[2] + 0.4, r[3] - 0.4], [r[1] - 0.4, r[1], r[2] + 0.4, r[3] - 0.4]])
      block(out, F, 'hall', [u0, u1, d0, d1], y - 0.6, y + 0.1, inner);
  }
  if (tier >= DISTRICT) block(out, W, 'hall', [-36, -22, -12, 24], 13, 23, inner);
  if (tier < MASTER) return;
  // Roof plant: positions and sizes are representative.
  for (const [F, y, list] of [
    [W, 29.4, [[-14, -34, 7, 5, 2.4], [-2, -34, 6, 5, 2.4], [10, -33, 8, 5, 2.6], [-12, -8, 5, 4, 2], [6, -12, 9, 3, 1.6], [6, 2, 9, 3, 1.6], [-8, 22, 6, 4, 2.2], [12, 26, 5, 5, 2]]],
    [V, 35.4, [[-6, 0, 12, 7, 3], [10, 8, 6, 5, 2.4]]],
    [frame(0, 0, 1, 0), 14.5, [
      [-113, 222, 8, 11, 3], [-101, 249, 9, 7, 3], [-73, 275, 14, 6, 2.6], [-170, 98, 7, 9, 3.2], [-187, 62, 8, 9, 3],
      [-10, 62, 7, 10, 3.2], [2, 84, 7, 8, 3], [-25, 14, 6, 9, 3], [70, 262, 9, 7, 3], [62, 282, 12, 6, 2.6],
    ]],
  ])
    for (const [u, d, w, l, h] of list) block(out, F, 'roof', [u - w / 2, u + w / 2, d - l / 2, d + l / 2], y, y + h, plant);
}

// Square tower on the hall wall: tall colored window, flared bracket cornice and a red hipped cap.
function hallTower(out, x, z, tx, tz, tier, faces = [0]) {
  const half = 8.6;
  // The tower stands 4.6 m out of the wall.
  const F = frame(x + tz * 4, z - tx * 4, tx, tz);
  if (tier < DISTRICT) {
    block(out, F, 'hall', square(half), bottom, 38, hallStone, { top: false });
    hip(out, F, 'tiles', square(half + 1.6), 38, square(4.9), 45.8, red);
    return;
  }
  block(out, F, 'hall', square(half), bottom, 38, hallStone, { top: false });
  hip(out, F, 'trim', square(half + 0.1), 37.4, square(half + 2.1), 40.6, hallTrim, false);
  block(out, F, 'trim', square(half + 2.1), 40.6, 41.1, hallTrim);
  hip(out, F, 'tiles', square(half + 1.2), 41.1, square(4.9), 45.8, red);
  for (const k of faces) {
    const G = F.sub(0, 0, k);
    const d = half + 0.06;
    if (tier === DISTRICT) {
      archPanel(out, G, 0, 3.8, 3, 26.2, d, [[6, [yellow]], [6.5, [navy]], [99, [ruby]]], [cyan], 4);
      continue;
    }
    archPanel(out, G, 0, 3.8, 3, 26.2, d, [[3.6, [plum]], [4.2, [yellow, yellow]], [6.6, [navy, navy, navy]], [99, [ruby, ruby]]], [cyan], 10);
    for (let i = 0; i < 12; i++) {
      const p = (n) => G.at(3.7 * Math.cos((Math.PI * n) / 6), 25.6 + 4.2 * Math.sin((Math.PI * n) / 6), d + 0.05);
      face(out, 'glass', [G.at(0, 25.6, d + 0.05), p(i), p(i + 1)], cyan, G.out);
    }
    archTrim(out, G, 0, 3.8, 3, 26.2, d + 0.1, 0.7, 10, hallTrim);
  }
  if (tier < MASTER) return;
  for (let k = 0; k < 4; k++) {
    const G = F.sub(0, 0, k);
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) * 3.7;
      const rib = (w) => [G.at(u + w, 37.3, half + 0.3), G.at(u + w, 40.6, half + 2.05), G.at(u + w, 40.6, half + 0.3)];
      for (const s of [-1, 1]) face(out, 'trim', rib(s * 0.4), hallTrim, G.right.map((v) => v * s));
      face(out, 'trim', [G.at(u - 0.4, 37.3, half + 0.45), G.at(u + 0.4, 37.3, half + 0.45), G.at(u + 0.4, 40.6, half + 2.4), G.at(u - 0.4, 40.6, half + 2.4)], cream, G.out);
    }
  }
}

function hall(out, tier) {
  extrude(out, 'hall', hallOutline, bottom, 36.6, hallStone, { top: false });
  flatRoof(out, hallOutline, 35.9, membrane);
  extrude(out, 'base', deckOutline, bottom, 20.4, inner, { top: false });
  flatRoof(out, deckOutline, 20.4, membrane);
  const towers = [
    [-272, 41, 0.394, 0.919, [0, 1]], [-296.4, -7, 0.27, 0.963, [0]], [-305, -78, 0.1, 0.995, [0]],
    [-312, -152.4, 0, 1, [0]], [-306, -224, -0.086, 0.996, [0]], [-300, -262, 0, 1, [0, 3]],
    [-176, -246.8, -0.944, -0.329, [0]], [-113, -225, -0.945, -0.326, [0]], [-50, -203, -0.945, -0.326, [0]],
    [10, -179, -0.975, 0.22, [3, 0]], [36, -78, -0.225, -0.974, [0, 3]],
  ];
  for (const [x, z, tx, tz, faces] of towers) hallTower(out, x, z, tx, tz, tier, faces);
  if (tier < DISTRICT) return;
  for (let i = 0; i < deckOutline.length - 2; i++) {
    const [ax, az] = deckOutline[i];
    const [bx, bz] = deckOutline[i + 1];
    const l = Math.hypot(bx - ax, bz - az);
    const F = frame(bx, bz, (ax - bx) / l, (az - bz) / l);
    for (let y = 1.4; y < 18; y += 4) pane4(out, F, 'glass', 0.8, l - 0.8, y, y + 1.9, 0.05, shop);
  }
  if (tier < MASTER) return;
  // Low red-roofed gallery between the towers on the river sides.
  for (const [a, b] of [[2, 1], [3, 2], [4, 3], [9, 8], [8, 7], [7, 6]]) {
    const [ax, az] = towers[a];
    const [bx, bz] = towers[b];
    const l = Math.hypot(bx - ax, bz - az);
    const F = frame(ax, az, (bx - ax) / l, (bz - az) / l);
    const u0 = 8.7;
    const u1 = l - 8.7;
    block(out, F, 'hall', [u0, u1, -4, 5.6], bottom, 12.6, hallStone, { top: false, back: false });
    face(out, 'tiles', [F.at(u0, 12.6, 6.1), F.at(u1, 12.6, 6.1), F.at(u1, 16.2, -1), F.at(u0, 16.2, -1)], red, F.out);
  }
  for (let i = 0; i < 34; i++) {
    const u = -250 + (i % 9) * 32;
    const z = -205 + Math.floor(i / 9) * 42 + (i % 2) * 9;
    if ((z > -60 && u > -200) || (z < -190 && u > -100) || u > -20) continue;
    const w = 3 + ((i * 7) % 5);
    block(out, frame(u, z, 0.945, 0.326), 'roof', [-w / 2, w / 2, -1.7, 1.7], 35.9, 37.4 + ((i * 3) % 4) * 0.5, plant);
  }
}

function dream(out, tier) {
  hall(out, tier);
  roofs(out, tier);
  sides(out, tier);
  castle(out, tier);
}
export const buildModel = (out) => dream(out, MASTER);
export const buildDistrict = (out) => dream(out, DISTRICT);
export const buildSkyline = (out) => dream(out, 1);
