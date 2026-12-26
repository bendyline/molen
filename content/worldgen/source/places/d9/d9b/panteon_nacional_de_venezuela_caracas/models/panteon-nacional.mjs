/** The neobaroque Panteón Nacional: a tall open central tower, two flanking belfries and a tiled nave. */
import {
  extrude,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  box,
  profile,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.86 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.83 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.89 },
  pane: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.12, roughness: 0.49 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.49, roughness: 0.73 },
};
export const footprint = [
  [19.187, 40.24],
  [-19.342, 40.098],
  [-19.342, -31.483],
  [19.187, -31.341],
  [20.071, 22.599],
];
export const footing = -9.12;
const white = rgb('eeece6');
const cream = rgb('e6e2d8');
const field = rgb('b3bbc1');
const trim = rgb('ba6a48');
const granite = rgb('2b2d31');
const base = rgb('a9a59b');
const terra = rgb('9c5a42');
const dark = rgb('3a3f42');
const door = rgb('2f2a27');
const iron = rgb('33383a');
const bronze = rgb('4d5a54');
// Floor of the porch, and the heights above it read from the open photographs.
const F = 1.9;
const frontZ = 40.2;

function wall(out, slot, outline, low, high, tint) {
  extrude(out, slot, outline, low, high, tint, { top: false });
}
function gable(out, x, z, X, Z, eave, crown) {
  const m = (x + X) / 2;
  quad4(out, 'tile', [x, eave, z], [x, eave, Z], [m, crown, Z], [m, crown, z], terra);
  quad4(out, 'tile', [X, eave, z], [m, crown, z], [m, crown, Z], [X, eave, Z], terra);
  tri(out, 'wall', [x, eave, Z], [X, eave, Z], [m, crown, Z], cream);
  tri(out, 'wall', [X, eave, z], [x, eave, z], [m, crown, z], cream);
}
/** One tiled slope from an outer eave up to an inner wall. */
function lean(out, x, X, z, Z, low, high) {
  const p = [
    [x, low, z],
    [x, low, Z],
    [X, high, Z],
    [X, high, z],
  ];
  quad4(out, 'tile', ...(X > x ? p : p.toReversed()), terra);
  // Close the wedge under the slope at both ends.
  for (const end of [z, Z]) {
    const t = [
      [x, low, end],
      [X, low, end],
      [X, high, end],
    ];
    tri(out, 'wall', ...(X > x === (end === Z) ? t : t.toReversed()), cream);
  }
}
function block(out, x0, x1, y0, y1, z0, z1, tint = white, slot = 'wall') {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}

/** Round-headed opening with a terracotta surround. p(u, y, depth) places it on its wall. */
function arch(out, p, half, low, spring, tier, tint, edge = 0.2) {
  const n = [4, 6, 10, 14][tier];
  const at = (a, r, d) => p(r * Math.cos(a), spring + r * Math.sin(a), d);
  quad4(out, 'pane', p(-half, low, 0.05), p(half, low, 0.05), p(half, spring, 0.05), p(-half, spring, 0.05), tint);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    tri(out, 'pane', p(0, spring, 0.05), at(a, half, 0.05), at(b, half, 0.05), tint);
  }
  surround(out, p, half, low, spring, tier, edge);
}
function surround(out, p, half, low, spring, tier, edge) {
  const n = [4, 6, 10, 14][tier],
    d = 0.14;
  const at = (a, r) => p(r * Math.cos(a), spring + r * Math.sin(a), d);
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    quad4(out, 'trim', at(a, half), at(a, half + edge), at(b, half + edge), at(b, half), trim);
  }
  for (const x of [-half - edge, half])
    quad4(out, 'trim', p(x, low, d), p(x + edge, low, d), p(x + edge, spring, d), p(x, spring, d), trim);
}
/** Flat plate on a wall. */
function plate(out, p, u0, u1, y0, y1, d, tint, slot = 'trim') {
  quad4(out, slot, p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d), tint);
}
/** The four wall frames of a square tower, front first. */
function sides(x, z, w, d = w) {
  return [
    (a, y, n) => [x + a, y, z + d + n],
    (a, y, n) => [x + w + n, y, z - a],
    (a, y, n) => [x - a, y, z - d - n],
    (a, y, n) => [x - w - n, y, z + a],
  ];
}
/** Square ring with cut corners, counterclockwise from above. */
const cut = (x, z, w, c) => [
  [x + w, z + w - c],
  [x + w, z - w + c],
  [x + w - c, z - w],
  [x - w + c, z - w],
  [x - w, z - w + c],
  [x - w, z + w - c],
  [x - w + c, z + w],
  [x + w - c, z + w],
];
function storey(out, x, z, w, c, y0, y1, tint, slot = 'wall', caps = 2) {
  const ring = cut(x, z, w, c);
  extrude(out, slot, ring, y0, y1, tint, { top: false });
  for (const [y, up] of [
    [y1, true],
    [y0, false],
  ].slice(0, caps))
    for (let i = 1; i < 7; i++) {
      const t = [ring[0], ring[i], ring[i + 1]].map(([a, b]) => [a, y, b]);
      tri(out, slot, ...(up ? t : t.toReversed()), tint);
    }
}
function cornice(out, x, z, w, c, y, h, tier) {
  if (tier > 1) storey(out, x, z, w - 0.28, c, y, y + h * 0.5, trim, 'trim');
  storey(out, x, z, w, c, tier > 1 ? y + h * 0.5 : y, y + h, trim, 'trim', tier ? 2 : 1);
}
function cupola(out, x, z, radius, y, rise, tier) {
  const rings = [3, 4, 6, 8][tier];
  profile(
    out,
    Array.from({ length: rings + 1 }, (_, i) => {
      const a = ((Math.PI / 2) * i) / rings;
      const r = Math.max(0.18, radius * Math.cos(a));
      return [y + rise * Math.sin(a), r, r, 'wall', white];
    }),
    [8, 10, 16, 20][tier],
    [x, z],
  );
}

function belfry(out, x, tier) {
  const z = 36.9,
    w = 3.15;
  // Plinth with a framed white panel, then the tall grey field between white corners.
  block(out, x - w - 0.28, x + w + 0.28, footing, F + 7.1, z - w - 0.2, z + w + 0.2, white);
  const low = sides(x, z, w + 0.28, w + 0.2);
  if (tier) block(out, x - w - 0.42, x + w + 0.42, F + 6.85, F + 7.2, z - w - 0.34, z + w + 0.34, trim, 'trim');
  block(out, x - w, x + w, F + 7.1, F + 17.1, z - w, z + w, white);
  const shaft = sides(x, z, w);
  low.forEach((p, i) => {
    if (i === 2 || (!tier && i)) return;
    plate(out, p, -w - 0.22, w + 0.22, F + 0.1, F + 6.8, 0.05, field, 'wall');
    plate(out, p, -w + 0.75, w - 0.75, F + 0.9, F + 6, 0.09, white, 'wall');
    plate(out, shaft[i], -w + 0.32, w - 0.32, F + 7.25, F + 17, 0.05, field, 'wall');
  });
  storey(out, x, z, 2.75, 1.25, F + 17.1, F + 20.9, white, 'wall', tier ? 2 : 0);
  cornice(out, x, z, 3.3, 1.45, F + 20.7, 0.8, tier);
  const bell = sides(x, z, 2.75);
  for (const p of tier ? bell : bell.slice(0, 1)) {
    arch(out, p, 0.72, F + 17.7, F + 19.4, tier, dark);
    if (tier) plate(out, p, -1.5, 1.5, F + 16.85, F + 17.3, 0.1, trim);
  }
  storey(out, x, z, 2.35, 1.05, F + 21.5, F + 24.1, white, 'wall', tier ? 2 : 0);
  if (tier) for (const p of sides(x, z, 2.35)) plate(out, p, -0.42, 0.42, F + 22.2, F + 23.3, 0.06, dark, 'pane');
  cornice(out, x, z, 2.75, 1.2, F + 23.9, 0.7, tier);
  cupola(out, x, z, 2, F + 24.6, 2.9, tier);
  if (tier) finial(out, x, z, F + 27.4, 1.9, 0.34, tier);
}
function finial(out, x, z, y, h, r, tier) {
  profile(
    out,
    [
      [y, r, r, 'metal', bronze],
      [y + h * 0.35, r * 0.75, r * 0.75, 'metal', bronze],
      [y + h * 0.5, r, r, 'metal', bronze],
      [y + h, 0.04, 0.04, 'metal', bronze],
    ],
    [4, 5, 8, 10][tier],
    [x, z],
  );
}

/** The central tower: a square shaft with an open slot through it, an octagonal belfry, drum and dome. */
function centralTower(out, tier) {
  const x = 0,
    w = 5.6,
    z = 35.3,
    gap = 0.86,
    slotLow = F + 18.2,
    spring = F + 29.2,
    slotTop = F + 30.1,
    top = F + 33.5;
  block(out, -w, w, F - 0.4, slotLow, z - w, z + w);
  block(out, -w, -gap, slotLow, slotTop, z - w, z + w);
  block(out, gap, w, slotLow, slotTop, z - w, z + w);
  block(out, -w, w, slotTop, top, z - w, z + w);
  const faces = sides(x, z, w);
  faces.forEach((p, i) => {
    if (!tier && i) return;
    if (i % 2) arch(out, p, gap, slotLow, spring, tier, dark, 0.3);
    else {
      // Fill the corners above the arch of the open slot.
      const n = [2, 4, 8, 10][tier];
      for (let k = 0; k < n; k++) {
        const [a, b] = [(Math.PI * k) / n, (Math.PI * (k + 1)) / n];
        const q = (t, y) => p(gap * Math.cos(t), y ?? spring + gap * Math.sin(t), 0.01);
        quad4(out, 'wall', q(a), q(a, slotTop + 0.02), q(b, slotTop + 0.02), q(b), white);
      }
      surround(out, p, gap, slotLow, spring, tier, 0.3);
    }
    for (const u of [-3.85, 3.85]) {
      // Long thin moldings that frame the two corner strips.
      for (const v of [u - 1.5, u + 1.5])
        plate(out, p, v - 0.14, v + 0.14, F + 19.5, F + 33.2, 0.1, trim);
      if (tier) plate(out, p, u - 1.66, u + 1.66, F + 32.9, F + 33.45, 0.17, trim);
    }
    if (tier) {
      plate(out, p, -2.05, -1.5, F + 27.3, F + 30.6, 0.15, trim);
      plate(out, p, 1.5, 2.05, F + 27.3, F + 30.6, 0.15, trim);
      plate(out, p, -1.7, 1.7, F + 30.5, F + 30.95, 0.16, trim);
    }
  });
  // Small windows belong to each corner strip of the shaft.
  if (tier)
    for (const p of faces)
      for (const u of [-3.85, 3.85])
        arch(out, (a, y, d) => p(u + a, y, d), 0.36, F + 30.5, F + 31.8, tier, dark, 0.2);
  storey(out, x, z, 4.55, 1.9, top, F + 37.4, white, 'wall', tier ? 2 : 0);
  for (const p of tier ? sides(x, z, 4.55) : sides(x, z, 4.55).slice(0, 2)) {
    arch(out, p, 0.95, F + 34.3, F + 36, tier, dark, 0.45);
    if (tier) for (const u of [-2.1, 2.1]) plate(out, p, u - 0.3, u + 0.3, F + 34.2, F + 37.3, 0.12, field, 'wall');
  }
  cornice(out, x, z, 5.3, 2.25, F + 37.2, 1.05, tier);
  storey(out, x, z, 4.1, 1.75, F + 38.2, F + 41, white, 'wall', tier ? 2 : 0);
  if (tier)
    for (const p of sides(x, z, 4.1))
      for (const u of [-1.35, 0, 1.35]) plate(out, p, u - 0.4, u + 0.4, F + 39, F + 40.2, 0.06, dark, 'pane');
  cornice(out, x, z, 4.85, 2.05, F + 40.8, 0.95, tier);
  const sidesOf = [8, 12, 18, 24][tier];
  profile(
    out,
    !tier
      ? [
          [F + 41.7, 3.7, 3.7, 'wall', field],
          [F + 44.8, 3.2, 3.2, 'trim', trim],
        ]
      : [
      [F + 41.7, 3.7, 3.7, 'wall', field],
      [F + 43.9, 3, 3, 'wall', field],
      [F + 43.9, 3.4, 3.4, 'trim', trim],
      [F + 44.8, 3.4, 3.4, 'trim', trim],
      [F + 44.8, 2.8, 2.8, 'trim', trim],
    ],
    sidesOf,
    [x, z],
  );
  cupola(out, x, z, 2.85, F + 44.75, 4.2, tier);
  profile(
    out,
    !tier
      ? [
          [F + 48.7, 0.68, 0.68, 'wall', white],
          [F + 51.2, 0.24, 0.24, 'wall', white],
        ]
      : [
      [F + 48.7, 0.68, 0.68, 'wall', white],
      [F + 49.6, 0.62, 0.62, 'wall', white],
      [F + 49.6, 1.15, 1.15, 'trim', trim],
      [F + 49.95, 1.05, 1.05, 'wall', white],
      [F + 51.2, 0.24, 0.24, 'wall', white],
    ],
    [6, 8, 12, 16][tier],
    [x, z],
  );
  finial(out, x, z, F + 51.1, 1.3, 0.3, tier);
}

/** Screen walls, porches and the arched door between the towers. */
function front(out, tier) {
  const p = (a, y, d) => [a, y, 40.9 + d];
  arch(out, p, 2.1, F, F + 6.8, tier, door, 0.42);
  // Shelf and scrolled gable over the door, then the quatrefoil.
  block(out, -3.95, 3.95, F + 10.9, F + 11.45, 40.8, 41.6, trim, 'trim');
  const scroll = [
    [-3.3, 11.45],
    [3.3, 11.45],
    [2.9, 12.4],
    [1.7, 12.7],
    [0.9, 13.6],
    [0, 13.9],
    [-0.9, 13.6],
    [-1.7, 12.7],
    [-2.9, 12.4],
  ];
  for (let i = 1; i < scroll.length - 1; i++)
    tri(out, 'wall', ...[scroll[0], scroll[i], scroll[i + 1]].map(([u, y]) => p(u, F + y, 0.1)), field);
  if (tier)
    for (let i = 2; i < scroll.length - 1; i++) {
      const [a, b] = [scroll[i], scroll[i + 1]];
      beam(out, 'trim', p(a[0], F + a[1], 0.12), p(b[0], F + b[1], 0.12), 0.24, 0.3, trim);
    }
  const n = [6, 10, 16, 24][tier];
  for (let i = 0; i < n; i++) {
    const at = (k, r) => p(r * Math.cos((2 * Math.PI * k) / n), F + 15.8 + r * Math.sin((2 * Math.PI * k) / n), 0.05);
    tri(out, 'pane', at(0, 0), at(i, 0.85), at(i + 1, 0.85), dark);
    quad4(out, 'trim', at(i, 0.85), at(i, 1.35), at(i + 1, 1.35), at(i + 1, 0.85), trim);
  }
  for (const s of [-1, 1]) {
    const span = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const [x0, x1] = span(5.5, 12.8);
    // Screen wall that steps down from the central tower to the belfry.
    block(out, x0, x1, F, F + 14.4, 34.4, 35.4, white);
    if (tier) block(out, x0, x1, F + 13.9, F + 14.5, 34.2, 35.72, trim, 'trim');
    if (tier) block(out, ...span(5.5, 7.4), F + 14.4, F + 16.1, 34.45, 35.35, white);
    if (tier) block(out, ...span(5.5, 7.5), F + 16, F + 16.35, 34.3, 35.5, trim, 'trim');
    if (tier) arch(out, (a, y, d) => [s * 8.9 + a, y, 35.4 + d], 0.75, F + 11.7, F + 12.9, tier, dark, 0.22);
    // Porch: dark opening, base, two columns, entablature and balcony parapet.
    block(out, x0, x1, F - 0.6, F + 1.35, 35.2, 40.3, white);
    if (tier) block(out, x0, x1, F + 1.2, F + 1.5, 35.3, 40.42, trim, 'trim');
    plate(out, (a, y, d) => [a, y, 35.5 + d], x0, x1, F + 1.5, F + 7.6, 0, dark, 'pane');
    block(out, x0, x1, F + 7.5, F + 8.9, 35.3, 40.25, white);
    block(out, ...span(5.4, 13), F + 8.85, F + 9.45, 35.3, 40.7, trim, 'trim');
    if (tier) block(out, x0, x1, F + 9.4, F + 10.7, 39.6, 40.2, white);
    if (tier) block(out, x0, x1, F + 10.6, F + 10.85, 39.5, 40.32, trim, 'trim');
    for (const u of tier ? [8.1, 12.2] : [10.1]) {
      const c = [s * u, 39.6];
      if (tier < 2) block(out, c[0] - 0.5, c[0] + 0.5, F + 1.4, F + 7.55, c[1] - 0.5, c[1] + 0.5, field);
      else {
        profile(
          out,
          [
            [F + 1.45, 0.6, 0.6, 'wall', field],
            [F + 7.2, 0.5, 0.5, 'wall', field],
          ],
          14,
          c,
        );
        block(out, c[0] - 0.68, c[0] + 0.68, F + 7.15, F + 7.55, c[1] - 0.68, c[1] + 0.68, trim, 'trim');
        block(out, c[0] - 0.68, c[0] + 0.68, F + 1.45, F + 1.8, c[1] - 0.68, c[1] + 0.68, trim, 'trim');
      }
    }
    if (tier) block(out, ...span(5.5, 6.7), F + 1.4, F + 7.6, 38.9, 40.15, white);
    if (tier) {
      // Dark urns beside the door.
      const urn = [s * 3.4, 42.3];
      block(out, urn[0] - 0.6, urn[0] + 0.6, F - 0.3, F + 0.9, urn[1] - 0.6, urn[1] + 0.6, white);
      profile(
        out,
        [
          [F + 0.9, 0.42, 0.42, 'metal', iron],
          [F + 1.6, 0.16, 0.16, 'metal', iron],
          [F + 2, 0.72, 0.72, 'metal', iron],
          [F + 2.2, 0.2, 0.2, 'metal', iron],
          [F + 2.9, 0.46, 0.46, 'metal', iron],
          [F + 3.2, 0.06, 0.06, 'metal', iron],
        ],
        [4, 5, 8, 10][tier],
        urn,
      );
    }
  }
}

/** Black granite steps on three sides of the porch, running down into the sloping plaza. */
function steps(out, tier) {
  const n = [2, 5, 10, 14][tier],
    low = -2.9;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1 || 1),
      y = F - 0.02 - t * (F - low) * 0.92;
    block(out, -14 - 5 * t, 14 + 5 * t, i === n - 1 ? -6.5 : y - (F - low) / n - 0.2, y, 40.35, 43 + 7.6 * t, granite, 'stone');
  }
}

function nave(out, tier) {
  const eave = F + 10.4;
  wall(out, 'stone', footprint, footing, F - 0.6, base);
  // The nave stops behind the towers; the porches fill the front corners.
  const body = [
    [-19.342, 34.2],
    [19.52, 34.2],
    [20.071, 22.599],
    [19.187, -31.341],
    [-19.342, -31.483],
  ];
  wall(out, 'wall', body, F - 0.65, eave, white);
  lean(out, -19.3, -9.9, -31.4, 34, eave, eave + 2.4);
  lean(out, 19.6, 9.9, -31.3, 34, eave, eave + 2.4);
  block(out, -10, 10, eave - 0.3, F + 14.2, -31.3, 34.1, cream);
  gable(out, -10.6, -31.4, 10.6, 34.15, F + 14.15, F + 17.9);
  // Raised crossing toward the mausoleum end, with its own hipped tile roof.
  block(out, -11.6, 11.6, eave, F + 17, -22.5, -7.5, cream);
  const e = F + 16.95,
    top = F + 20.6;
  const [a, b, c, d] = [
    [-12.4, e, -6.7],
    [12.4, e, -6.7],
    [12.4, e, -23.3],
    [-12.4, e, -23.3],
  ];
  const [l, r] = [
    [-5, top, -15],
    [5, top, -15],
  ];
  quad4(out, 'tile', a, b, r, l, terra);
  quad4(out, 'tile', c, d, l, r, terra);
  tri(out, 'tile', b, c, r, terra);
  tri(out, 'tile', d, a, l, terra);
  // Free-standing west wall: two scrolled gables with portals, pilaster strips and oval windows.
  const west = (u, y, n) => [-19.342 - n, y, u];
  for (const z of [-1.2, -24.4]) {
    const shape = [
      [-5, 0],
      [5, 0],
      [4.6, 1],
      [2.6, 1.7],
      [1.6, 3.1],
      [0, 3.6],
      [-1.6, 3.1],
      [-2.6, 1.7],
      [-4.6, 1],
    ].map(([u, y]) => [z + u, eave - 0.02 + y]);
    for (const n of [0, -0.5])
      for (let i = 1; i < shape.length - 1; i++) {
        const t = [shape[0], shape[i], shape[i + 1]].map(([u, y]) => west(u, y, n));
        tri(out, 'wall', ...(n ? t.toReversed() : t), white);
      }
    for (let i = 2; i < shape.length; i++) {
      const [m, k] = [shape[i], shape[(i + 1) % shape.length]];
      if (tier) beam(out, 'trim', west(...m, -0.25), west(...k, -0.25), 0.62, 0.3, trim);
    }
    if (!tier) continue;
    arch(out, (u, y, n) => west(z + u, y, n), 1.1, F, F + 4, tier, rgb('8a5a3c'), 0.55);
    for (const u of [-2.3, 2.3]) plate(out, west, z + u - 0.35, z + u + 0.35, F, F + 7.4, 0.12, trim);
    plate(out, west, z - 1.5, z + 1.5, F + 5.9, F + 6.4, 0.15, trim);
    plate(out, west, z - 0.5, z + 0.5, F + 6.4, F + 9.2, 0.12, trim);
  }
  plate(out, west, -31.4, 33.8, F - 0.6, F + 0.35, 0.09, trim);
  if (tier) {
    for (const z of [5.6, 11.4, 17.2, 23, 28.8]) {
      plate(out, west, z - 0.2, z + 0.2, F + 0.35, eave, 0.1, trim);
      block(out, -19.9, -19.25, eave - 0.1, eave + 1, z - 0.4, z + 0.4, trim, 'trim');
    }
    block(out, -19.55, -18.9, eave - 0.05, eave + 0.3, 4.2, 33.6, trim, 'trim');
    for (const z of [8.5, 14.3, 20.1, 25.9, -12.8]) arch(out, (u, y, n) => west(z + u, y, n), 0.55, F + 4, F + 5.6, tier, dark, 0.2);
    const east = (z) => 19.187 + ((20.071 - 19.187) * (z + 31.341)) / (22.599 + 31.341);
    for (const z of [-24, -14, -4, 6, 16])
      arch(out, (u, y, n) => [east(z - u) + n, y, z - u], 0.7, F + 4, F + 6, tier, dark, 0.2);
  }
}

function build(out, tier) {
  nave(out, tier);
  front(out, tier);
  steps(out, tier);
  for (const x of [-15.75, 15.75]) belfry(out, x, tier);
  centralTower(out, tier);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildMaster = layered((out) => build(out, 3));
