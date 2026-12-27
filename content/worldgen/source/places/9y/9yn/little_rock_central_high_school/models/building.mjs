/**
 * Little Rock Central High School (Mann, Almand and others, 1927): a tan brick Collegiate Gothic and Art Deco
 * school with cream stone trim, a tower of 28 m over a white stone portal with three doors and four figures,
 * wings that turn forward to two end blocks, and in front of them the raised terrace with its arcade of five
 * arches, double stairs and the reflecting pool. The auditorium, the fieldhouse and two later annexes stand behind.
 *
 * Frame (footprint.json): origin under the tower, +Z the front (east, Park Street), +X north. Y = 0 is the paving
 * round the pool (111.0 m above sea level); the doors open at 6 m, the garden before the wings lies at 3 m, and
 * the land behind falls to about -3 m. The two wings mirror each other, so they are drawn by side s = 1, -1.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const BRICK = rgb('d3bb95'),
  BRICK_SHADE = rgb('a98f69'),
  MODERN = rgb('c9ae85');
const STONE = rgb('efebe0'),
  STONE_SHADE = rgb('cfc9bb'),
  STONE_DEEP = rgb('a9a294'),
  GREY = rgb('c5c1b6');
const FRAME = rgb('cdac6a'),
  GLASS = rgb('4a555b'),
  DARK = rgb('30363a'),
  DOOR = rgb('6e3524'),
  IRON = rgb('2b2f2e');
const ROOF = rgb('d3d2cc'),
  ROOF_NEW = rgb('e4e1d8'),
  PAVE = rgb('cbbfa8'),
  CONCRETE = rgb('c3beb2'),
  TURF = rgb('7f8562'),
  WATER = rgb('3d4a3c');

const DOOR_Y = 6,
  TERRACE = 4.9,
  GARDEN = 3,
  LOW = -4.5;
/** Rows of windows, sill and head. */
const CELLAR = [-0.6, 1.4],
  GROUND = [3.4, 5.5],
  FIRST = [7.3, 9.4],
  SECOND = [11.1, 13.2],
  THIRD = [15, 17.2];
const TOP = 18.7,
  WING = 15,
  SHOULDER = 23,
  TOWER = 27.1;
const PLUS_Z = [1, 0],
  MINUS_Z = [-1, 0],
  PLUS_X = [0, -1],
  MINUS_X = [0, 1];

const flat = (out, slot, F, a, b, y, Y, d, color) => quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** The wall from a to b (as seen from above on the north side), mirrored for the south side. */
const side = (s, a, b) => (s > 0 ? wallFace(a, b) : wallFace([-b[0], b[1]], [-a[0], a[1]]));
const mirror = (s, ring) => ring.map(([x, z]) => [s * x, z]);
/** A panel with a round head, its top at Y. */
function arched(out, slot, F, u, w, y, Y, d, color, steps) {
  const r = w / 2,
    c = Y - r;
  const head = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (Math.PI * i) / steps;
    return F.P(u + r * Math.cos(t), c + r * Math.sin(t), d);
  });
  fan(out, slot, [F.P(u - r, y, d), F.P(u + r, y, d), ...head], color);
}

/** A window of `n` lights side by side in one ochre frame over a stone sill. */
function win(out, F, u, w, [y, Y], n, detail) {
  const h = w / 2;
  if (detail < 2) return flat(out, 'glass', F, u - h, u + h, y, Y, 0.1, GLASS);
  flat(out, 'paint', F, u - h, u + h, y, Y, 0.05, FRAME);
  if (detail === 2) {
    flat(out, 'stone', F, u - h - 0.12, u + h + 0.12, y - 0.24, y, 0.08, STONE_SHADE);
    for (let i = 0; i < n; i++) flat(out, 'glass', F, u - h + (i * w) / n + 0.1, u - h + ((i + 1) * w) / n - 0.1, y + 0.1, Y - 0.1, 0.1, GLASS);
    return;
  }
  fbox(out, 'stone', F, u - h - 0.14, u + h + 0.14, y - 0.24, y, 0, 0.14, STONE, { bottom: true });
  const m = y + (Y - y) * 0.46;
  for (let i = 0; i < n; i++) {
    const a = u - h + (i * w) / n + 0.09,
      b = u - h + ((i + 1) * w) / n - 0.09;
    flat(out, 'glass', F, a, b, y + 0.1, m - 0.04, 0.09, GLASS);
    for (const [p, q] of [[a, (a + b) / 2 - 0.03], [(a + b) / 2 + 0.03, b]]) flat(out, 'glass', F, p, q, m + 0.04, Y - 0.1, 0.09, GLASS);
  }
}
/** A shallow brick pier that ends above the parapet under a stone cap. */
function pier(out, F, u, w, y0, top, detail, { d = 0.32, cap = 0.9 } = {}) {
  if (detail === 0) return;
  const h = w / 2;
  if (detail === 1) {
    fbox(out, 'stone', F, u - h, u + h, top - 0.6, top + cap, -0.5, d, STONE, { bottom: true });
    return;
  }
  fbox(out, 'brick', F, u - h, u + h, y0, top + cap - 0.35, -0.5, d, BRICK);
  fbox(out, 'stone', F, u - h - 0.05, u + h + 0.05, top + cap - 0.4, top + cap, -0.56, d + 0.06, STONE, { bottom: true });
  quad4(out, 'brick', F.P(u + h, top - 0.7, -0.5), F.P(u - h, top - 0.7, -0.5), F.P(u - h, top + cap - 0.35, -0.5), F.P(u + h, top + cap - 0.35, -0.5), BRICK_SHADE);
}

/** A block with walls, a roof behind a parapet and a stone coping. `open` lists edges (by first corner) without one. */
function block(out, ring, y0, top, detail, { color = BRICK, roof = ROOF, coping = STONE, open = [], drop = 0.7 } = {}) {
  const r = outwardRing(ring);
  if (detail < 2) {
    extrude(out, 'brick', r, y0, top, color, { topSlot: 'roof', topColor: roof });
    if (detail === 1) r.forEach((a, i) => {
      const F = wallFace(a, r[(i + 1) % r.length]);
      if (!open.some((o) => Math.hypot(o[0] - a[0], o[1] - a[1]) < 0.1) && F.length > 3) flat(out, 'stone', F, 0, F.length, top - 0.45, top, 0.1, coping);
    });
    return;
  }
  extrude(out, 'brick', r, y0, top - drop, color, { topSlot: 'roof', topColor: roof });
  r.forEach((a, i) => {
    if (open.some((o) => Math.hypot(o[0] - a[0], o[1] - a[1]) < 0.1)) return;
    const F = wallFace(a, r[(i + 1) % r.length]),
      L = F.length;
    flat(out, 'brick', F, 0, L, top - drop, top - 0.3, 0, color);
    fbox(out, 'stone', F, -0.08, L + 0.08, top - 0.35, top, -0.45, 0.08, coping, { bottom: true });
    quad4(out, 'brick', F.P(L, top - drop, -0.4), F.P(0, top - drop, -0.4), F.P(0, top - 0.3, -0.4), F.P(L, top - 0.3, -0.4), BRICK_SHADE);
  });
}

/**
 * Bays of windows along the wall F from u = a to b: piers at the ends of every bay, two windows of two lights
 * in each bay and row.
 */
function bays(out, F, a, b, n, rows, top, detail, { y0 = LOW, w = 1.3, first = true, last = true, shields = true, cap = 0.9 } = {}) {
  const p = (b - a) / n;
  for (let i = 0; i <= n; i++) if ((i > 0 || first) && (i < n || last)) pier(out, F, a + i * p, w, y0, top, detail, { cap });
  for (let i = 0; i < n; i++) {
    const c = a + (i + 0.5) * p,
      room = p - w - 0.5;
    for (const row of rows) {
      if (detail === 0) {
        if (i === 0) flat(out, 'glass', F, a + 1, b - 1, row[0], row[1], 0.12, rgb('7d7560'));
        continue;
      }
      if (detail === 1 || room < 3) win(out, F, c, Math.max(1.6, room), row, room < 3 ? 2 : 4, detail);
      else for (const s of [-1, 1]) win(out, F, c + (s * (room / 2 + 0.2)) / 2, room / 2 - 0.2, row, 2, detail);
    }
    if (detail === 3 && shields) for (let k = 0; k < 5; k++) {
      const u = c + ((k - 2) * room) / 5;
      fbox(out, 'stone', F, u - 0.17, u + 0.17, top - 1.05, top - 0.6, 0, 0.12, STONE, { bottom: true });
    }
  }
}

/** Middle: the tower, its two shoulders and the white portal. */
function tower(out, detail) {
  const x = 6.75,
    z = 6.9,
    F = facade([0, z], PLUS_Z);
  extrude(out, 'brick', [[-x, -7.4], [x, -7.4], [x, z], [-x, z]], LOW, TOWER - (detail > 1 ? 0.8 : 0), BRICK, { topSlot: 'roof', topColor: ROOF_NEW });
  const walls = [[F, x], [facade([0, -7.4], MINUS_Z), x], [facade([x, -0.25], PLUS_X), 7.15], [facade([-x, -0.25], MINUS_X), 7.15]];
  // The cream blocks on the four corners, 2.6 m wide on the front.
  for (const sx of [-1, 1]) for (const [a, b] of [[z - 2.6, z], [-7.4, -4.8]]) {
    const lo = [Math.min(sx * (x - 2.55), sx * (x + 0.14)), a === z - 2.6 ? a : a - 0.14],
      hi = [Math.max(sx * (x - 2.55), sx * (x + 0.14)), a === z - 2.6 ? b + 0.14 : b];
    abox(out, 'stone', [lo[0], 25.2, lo[1]], [hi[0], 28, hi[1]], STONE);
    if (detail > 1) {
      const G = facade([(sx * (x - 1.2)), a === z - 2.6 ? hi[1] : lo[1]], a === z - 2.6 ? PLUS_Z : MINUS_Z);
      for (let k = 0; k < 4; k++) arched(out, 'stone', G, -0.72 + k * 0.48, 0.36, 26.2 - (k % 3 ? 0.4 : 0), 27.5, 0.07, STONE_DEEP, detail === 3 ? 6 : 3);
    }
  }
  for (const [G, h] of walls) {
    const w = h - 2.55,
      front = G === F;
    if (detail === 0) { flat(out, 'stone', G, -w, w, front ? 19.5 : 24.6, TOWER, 0.12, STONE); continue; }
    if (detail > 1) {
      flat(out, 'brick', G, -w, w, TOWER - 0.8, 24.6, 0, BRICK);
      quad4(out, 'stone', G.P(w, TOWER - 0.8, -0.5), G.P(-w, TOWER - 0.8, -0.5), G.P(-w, TOWER, -0.5), G.P(w, TOWER, -0.5), STONE_SHADE);
    }
    fbox(out, 'stone', G, -w, w, 24.5, TOWER, -0.5, 0.1, STONE, { bottom: true });
    for (const c of [-2.88, 0, 2.88]) {
      flat(out, 'glass', G, c - 0.95, c + 0.95, 24.95, 26.75, 0.15, DARK);
      if (detail > 1) for (let k = 0; k < 4; k++) {
        const v = c - 0.72 + k * 0.48;
        if (k) flat(out, 'stone', G, v - 0.29, v - 0.19, 24.95, 26.75, 0.2, STONE);
        if (detail === 3) for (const e of [-1, 1]) quad4(out, 'stone', ...((q) => (e > 0 ? q : q.reverse()))([G.P(v + e * 0.24, 26, 0.19), G.P(v + e * 0.24, 26.75, 0.19), G.P(v + e * 0.02, 26.75, 0.19), G.P(v + e * 0.02, 26.62, 0.19)]), STONE);
      }
      if (!front) continue;
      // The tall stone bays with their paired round-headed windows.
      fbox(out, 'stone', F, c - 1.02, c + 1.02, 19.4, 24.5, 0, 0.12, STONE, { bottom: true });
      for (const e of [-1, 1]) arched(out, detail === 1 ? 'glass' : 'paint', F, c + e * 0.52, 0.76, 19.75, 23.05, 0.17, detail === 1 ? GLASS : FRAME, detail === 3 ? 8 : detail === 2 ? 5 : 2);
      if (detail > 1) for (const e of [-1, 1]) arched(out, 'glass', F, c + e * 0.52, 0.58, 19.85, 22.95, 0.22, GLASS, detail === 3 ? 8 : 5);
      if (detail === 3) {
        for (const e of [-1, 1]) flat(out, 'paint', F, c + e * 0.52 - 0.3, c + e * 0.52 + 0.3, 21.2, 21.32, 0.25, FRAME);
        lathe(out, 'stone', [c, z + 0.2], [[19.75, 0.09, 0.09], [22.6, 0.09, 0.09], [22.75, 0.17, 0.17]], 6, STONE);
        arched(out, 'stone', F, c, 0.8, 23.5, 23.95, 0.17, STONE_SHADE, 8);
      }
      win(out, F, c, 2, [16.1, 18.4], 2, detail);
    }
    // Narrow brick piers between the bays, over the parapet.
    for (const c of [-4.2, -1.44, 1.44, 4.2]) if (Math.abs(c) < 4 && detail > 0) {
      if (detail > 1) fbox(out, 'brick', G, c - 0.28, c + 0.28, front ? 16.5 : 18, 27.3, -0.5, 0.36, BRICK);
      fbox(out, 'stone', G, c - 0.32, c + 0.32, detail > 1 ? 27.25 : 24.5, 27.65, -0.56, 0.4, STONE, { bottom: true });
    }
  }
}
function shoulders(out, detail) {
  const z = 7.7;
  for (const s of [-1, 1]) {
    const x0 = 5.95,
      x1 = 13.9,
      F = side(s, [x0, z], [x1, z]);
    extrude(out, 'brick', mirror(s, [[x0, -7.4], [x1, -7.4], [x1, z], [x0, z]]), LOW, SHOULDER - (detail > 1 ? 0.7 : 0), BRICK, { topSlot: 'roof', topColor: ROOF });
    const out1 = side(s, [x1, z], [x1, -7.4]),
      back = side(s, [x1, -7.4], [x0, -7.4]);
    // Cream blocks on the two front corners and a cream parapet with an arcade between them.
    for (const [a, b] of [[x0 - 0.1, 7.9], [12, x1 + 0.12]]) {
      const lo = Math.min(s * a, s * b),
        hi = Math.max(s * a, s * b);
      abox(out, 'stone', [lo, detail === 0 ? 20.4 : 19.4, z - 1.9], [hi, 23.5, z + 0.14], STONE);
      if (detail > 1) {
        const G = facade([(lo + hi) / 2, z + 0.14], PLUS_Z);
        for (const k of [-1, 0, 1]) arched(out, 'stone', G, k * 0.52, 0.4, 20.6, 21.9, 0.06, STONE_SHADE, detail === 3 ? 6 : 3);
        flat(out, 'stone', G, -0.8, 0.8, 22.3, 22.7, 0.06, STONE_SHADE);
      }
    }
    const a = 7.9 - x0,
      b = 12 - x0;
    if (detail === 0) flat(out, 'stone', F, a, b, 20, SHOULDER, 0.1, STONE);
    else {
      fbox(out, 'stone', F, a, b, 19.9, SHOULDER, -0.5, 0.1, STONE, { bottom: true });
      if (detail > 1) {
        quad4(out, 'stone', F.P(b, SHOULDER - 0.7, -0.5), F.P(a, SHOULDER - 0.7, -0.5), F.P(a, SHOULDER, -0.5), F.P(b, SHOULDER, -0.5), STONE_SHADE);
        for (let k = 0; k < 6; k++) arched(out, 'stone', F, a + ((k + 0.5) * (b - a)) / 6, 0.48, 20.35, 21.7, 0.15, STONE_DEEP, detail === 3 ? 6 : 3);
        flat(out, 'stone', F, a, b, 22, 22.4, 0.15, STONE_SHADE);
      }
      for (const [G, y] of [[out1, 0], [back, 0]]) {
        flat(out, 'brick', G, 0, G.length, SHOULDER - 0.7, SHOULDER - 0.3 + y, 0, BRICK);
        fbox(out, 'stone', G, G === out1 ? 1.9 : 0, G.length + 0.08, SHOULDER - 0.35, SHOULDER, -0.45, 0.08, STONE, { bottom: true });
        if (detail > 1) quad4(out, 'brick', G.P(G.length, SHOULDER - 0.7, -0.4), G.P(0, SHOULDER - 0.7, -0.4), G.P(0, SHOULDER - 0.3, -0.4), G.P(G.length, SHOULDER - 0.3, -0.4), BRICK_SHADE);
      }
    }
    for (const u of [8.65, 11.1]) {
      if (detail === 0) { flat(out, 'glass', F, u - x0 - 0.75, u - x0 + 0.75, 7.3, 19, 0.1, rgb('7d7560')); continue; }
      for (const row of [[15.8, 19], [11.1, 13.7], FIRST]) win(out, F, u - x0, 1.65, row, 2, detail);
    }
  }
}
function portal(out, detail) {
  const z0 = 6.9,
    zf = 9,
    F = facade([0, zf], PLUS_Z),
    x = 7.35;
  const pil = [[-7.35, -5.38], [-2.92, -1.24], [1.24, 2.92], [5.38, 7.35]];
  if (detail === 0) {
    abox(out, 'stone', [-x, 1, z0], [x, 16.3, zf], STONE, { bottom: false });
    for (const c of [-4.15, 0, 4.15]) flat(out, 'glass', F, c - 1.15, c + 1.15, DOOR_Y, 12.7, 0.1, DARK);
    return;
  }
  const back = 0.55;
  abox(out, 'stone', [-x + 0.1, 1, z0], [x - 0.1, 16.1, zf - back], STONE, { bottom: false });
  const G = facade([0, zf - back], PLUS_Z);
  for (const [a, b] of pil) {
    abox(out, 'stone', [a, 1, z0 - 0.3], [b, 16.65, zf], STONE, { bottom: false });
    if (detail < 2) continue;
    // One of the four figures (1927) on its bracket, and the lantern below.
    const c = (a + b) / 2;
    fbox(out, 'stone', F, c - 0.42, c + 0.42, 12.85, 13.2, 0, 0.4, STONE, { bottom: true });
    if (detail === 3) {
      flat(out, 'stone', F, c - 0.55, c + 0.55, 13.2, 15.9, 0.04, STONE_SHADE);
      lathe(out, 'stone', [c, zf + 0.12], [[13.2, 0.36, 0.26], [14.2, 0.27, 0.22], [14.85, 0.35, 0.24], [15.15, 0.14, 0.14], [15.3, 0.17, 0.17], [15.55, 0.05, 0.05]], 7, STONE);
      lathe(out, 'paint', [c, zf + 0.34], [[8.1, 0.06, 0.06], [8.3, 0.2, 0.2], [9.2, 0.24, 0.24], [9.6, 0.04, 0.04]], 6, IRON, { capBottom: true });
    } else {
      fbox(out, 'stone', F, c - 0.3, c + 0.3, 13.2, 15.4, 0, 0.3, STONE);
      fbox(out, 'paint', F, c - 0.2, c + 0.2, 8.2, 9.4, 0, 0.45, IRON, { bottom: true });
    }
  }
  const n = detail === 3 ? 14 : detail === 2 ? 8 : 4;
  for (const c of [-4.15, 0, 4.15]) {
    flat(out, detail > 1 ? 'paint' : 'glass', G, c - 1.16, c + 1.16, DOOR_Y, 9.25, 0.06, DOOR);
    arched(out, detail > 1 ? 'paint' : 'glass', G, c, 2.32, 10.15, 12.85, 0.06, detail > 1 ? DOOR : DARK, n);
    if (detail < 2) continue;
    arched(out, 'glass', G, c, 2.1, 10.25, 12.74, 0.11, DARK, n);
    // Three doors, each with panes, under a transom.
    for (const k of [-1, 0, 1]) {
      flat(out, 'glass', G, c + k * 0.75 - 0.24, c + k * 0.75 + 0.24, 6.9, 8.2, 0.11, DARK);
      flat(out, 'glass', G, c + k * 0.75 - 0.3, c + k * 0.75 + 0.3, 8.42, 9.1, 0.11, DARK);
      if (detail === 3) {
        for (const y of [7.32, 7.76]) flat(out, 'paint', G, c + k * 0.75 - 0.24, c + k * 0.75 + 0.24, y - 0.025, y + 0.025, 0.14, DOOR);
        flat(out, 'paint', G, c + k * 0.75 - 0.025, c + k * 0.75 + 0.025, 6.9, 9.1, 0.14, DOOR);
      }
    }
    if (detail === 3) {
      for (const k of [-0.5, 0, 0.5]) flat(out, 'paint', G, c + k - 0.03, c + k + 0.03, 10.25, 12.5, 0.14, DOOR);
      for (const y of [10.9, 11.6]) flat(out, 'paint', G, c - 1.05, c + 1.05, y - 0.03, y + 0.03, 0.14, DOOR);
    }
    // The pierced panel above.
    fbox(out, 'stone', G, c - 1.24, c + 1.24, 13.85, 14.05, 0, 0.35, STONE, { bottom: true });
    flat(out, 'stone', G, c - 1.2, c + 1.2, 14.15, 15.85, 0.06, STONE_DEEP);
    for (let k = 0; k < 7; k++) flat(out, 'stone', G, c - 1.16 + k * 0.36, c - 1.0 + k * 0.36, 14.15, 15.85, 0.12, STONE);
    if (detail === 3) for (const y of [14.55, 15, 15.45]) flat(out, 'stone', G, c - 1.2, c + 1.2, y - 0.06, y + 0.06, 0.15, STONE);
    fbox(out, 'stone', G, c - 1.24, c + 1.24, 15.85, 16.25, -0.1, 0.25, STONE, { bottom: true });
  }
}

/** One half of the school: the middle wing, the ground floor before it, the diagonal wing and the end block. */
function wing(out, s, detail) {
  const M = (ring) => mirror(s, ring),
    end = s > 0 ? 84.6 : 86.5;
  // Middle wing: three storeys over the ground floor, its corner cut off.
  const mid = [[13.9, 6], [35.5, 6], [39.8, 1.9], [39.8, -4], [36.4, -7.4], [13.9, -7.4]];
  block(out, M(mid), LOW, TOP, detail, { roof: ROOF_NEW });
  const F = side(s, [13.9, 6], [35.5, 6]),
    at = (x) => (s > 0 ? x - 13.9 : 35.5 - x);
  const rows = [FIRST, SECOND, THIRD];
  if (detail === 0) for (const row of rows) flat(out, 'glass', F, 1, 20.6, row[0], row[1], 0.12, rgb('7d7560'));
  else {
    for (const [x, w] of [[20.8, 1.6], [28.3, 1.6], [34.5, 2]]) pier(out, F, at(x), w, GARDEN - 1, TOP, detail);
    for (const row of rows) {
      if (detail === 1) for (const [x, w] of [[17, 5.4], [24.55, 5.6], [31.2, 2.6]]) win(out, F, at(x), w, row, 4, 1);
      else {
        for (const x of [15.55, 18.45, 23.1, 26]) win(out, F, at(x), 2.55, row, 2, detail);
        win(out, F, at(31.2), 2.6, row, 3, detail);
      }
    }
    if (detail === 3) for (const x of [15.2, 16.4, 17.6, 18.8, 22.4, 23.6, 24.8, 26, 27, 30, 31.2, 32.4]) fbox(out, 'stone', F, at(x) - 0.2, at(x) + 0.2, 17.65, 18.15, 0, 0.12, STONE, { bottom: true });
    if (detail === 3) for (const x of [17, 24.55]) fbox(out, 'stone', F, at(x) - 0.17, at(x) + 0.17, 14.1, 14.45, 0, 0.14, STONE, { bottom: true });
    const cut = side(s, [35.5, 6], [39.8, 1.9]);
    for (const row of [SECOND, THIRD]) win(out, cut, cut.length / 2, 1.7, row, 2, detail);
    const tip = side(s, [39.8, 1.9], [39.8, -4]);
    pier(out, tip, tip.length / 2, 1.3, WING, TOP, detail);
  }
  // Behind it a block as deep again beside the auditorium.
  block(out, M([[16.9, -13.2], [28, -13.2], [28, -6], [16.9, -6]]), LOW, TOP - 0.6, detail, { open: [s > 0 ? [28, -6] : [-16.9, -6]] });
  bays(out, side(s, [28, -13.2], [16.9, -13.2]), 0.6, 10.5, 2, [GROUND, FIRST, SECOND, THIRD], TOP - 0.6, detail, { shields: false, cap: 0.5 });
  // The ground floor stands forward, its roof a terrace level with the doors behind a parapet with merlons.
  const base = [[7.4, 12.4], [26.1, 12.4], [27.6, 7.6], [27.6, 5], [7.4, 5]];
  extrude(out, 'brick', M(base), 1, DOOR_Y, BRICK, { topSlot: 'roof', topColor: PAVE });
  const B = side(s, [7.4, 12.4], [26.1, 12.4]);
  fbox(out, 'stone', B, 0, B.length, 6.75, 7, -0.4, 0.1, STONE, { bottom: true });
  if (detail > 0) fbox(out, 'brick', B, 0, B.length, DOOR_Y - 0.1, 6.8, -0.35, 0, BRICK);
  if (detail > 1) {
    quad4(out, 'brick', B.P(B.length, DOOR_Y, -0.35), B.P(0, DOOR_Y, -0.35), B.P(0, 6.8, -0.35), B.P(B.length, 6.8, -0.35), BRICK_SHADE);
    for (let i = 0; i < 6; i++) {
      const u = 0.6 + i * 3.5;
      fbox(out, 'brick', B, u - 0.55, u + 0.55, 1, 7.1, -0.4, 0.25, BRICK);
      fbox(out, 'stone', B, u - 0.6, u + 0.6, 7.05, 7.3, -0.45, 0.3, STONE, { bottom: true });
      if (i < 5) win(out, B, u + 1.75, 1.9, [3.3, 5.35], 2, detail);
    }
  } else if (detail === 1) for (let i = 0; i < 5; i++) win(out, B, 2.35 + i * 3.5, 1.9, [3.3, 5.35], 2, 1);
  // A stair lobby in the corner before the diagonal wing.
  if (detail > 0) block(out, M([[20.9, 10.2], [26.4, 10.2], [27.6, 7.6], [27.6, 5], [20.9, 5]]), DOOR_Y - 1, 10.7, detail, { open: [] });
  const lobby = side(s, [20.9, 10.2], [26.4, 10.2]);
  if (detail > 0) win(out, lobby, lobby.length / 2, 1.1, [7, 9.2], 1, detail);

  // The diagonal wing: a lower range in front, a taller one behind.
  block(out, M([[27.5, 7.6], [48.6, 28.7], [53, 28.7], [53, 25.6], [33, 5.6], [27.5, 5.6]]), LOW, 10.8, detail, { open: s > 0 ? [[53, 28.7], [53, 25.6]] : [[-53, 25.6], [-33, 5.6]] });
  const low = side(s, [27.5, 7.6], [48.4, 28.5]);
  bays(out, low, 2, 28.6, 5, [GROUND, FIRST], 10.8, detail, { y0: 1, shields: false, cap: 0.35 });
  fbox(out, 'stone', low, 0, low.length, 9.95, 10.8, -0.3, 0.2, STONE, { bottom: true });
  if (detail === 3) for (let u = 0.8; u < low.length - 0.6; u += 0.82) arched(out, 'stone', low, u, 0.5, 10.05, 10.45, 0.25, STONE_SHADE, 4);
  const tall = [[31, -16.3], [67.4, 20.1], [62.9, 24.6], [62.9, 34], [53, 34], [53, 25.6], [33, 5.6], [28, -6], [28, -13.3]];
  block(out, M(tall), LOW, WING, detail);
  const high = side(s, [36, 8.6], [53, 25.6]);
  bays(out, high, 0.8, high.length - 0.4, 4, [[11.6, 13.4]], WING, detail, { y0: 10 });
  const rear = side(s, [67.4, 20.1], [31, -16.3]);
  // The later strips along the south diagonal and the canteen beside the north one hide its lower floors.
  if (s > 0) bays(out, rear, 14, 44, 5, [CELLAR, GROUND, FIRST, SECOND], WING, detail, { shields: false });
  else bays(out, rear, 14, 44, 5, [SECOND], WING, detail, { y0: 10.4, shields: false });

  // The end block: a door bay toward the street, windows all round.
  block(out, M([[48.4, 28.7], [62.9, 28.7], [62.9, 32], [end, 32], [end, 51.2], [48.4, 51.2]]), LOW, WING, detail, { open: s > 0 ? [[62.9, 32], [62.9, 28.7]] : [[-48.4, 28.7], [-62.9, 28.7]] });
  const front = side(s, [48.4, 51.2], [end, 51.2]),
    L = front.length,
    o = (x) => (s > 0 ? x - 48.4 : end - x);
  const three = [GROUND, FIRST, SECOND];
  bays(out, front, ...(s > 0 ? [0.65, 6.6] : [L - 6.6, L - 0.65]), 1, three, WING, detail, { y0: -1 });
  bays(out, front, ...(s > 0 ? [13.4, L - 0.65] : [0.65, L - 13.4]), 4, three, WING, detail, { y0: -1 });
  const porch = M([[55.2, 51], [55.2, 52.1], [61.8, 52.1], [61.8, 51]]);
  extrude(out, 'brick', porch, -1, WING + 0.4, BRICK, { topSlot: 'stone', topColor: STONE });
  const P = side(s, [55.2, 52.1], [61.8, 52.1]);
  if (detail > 0) {
    flat(out, 'stone', P, 0, 6.6, WING - 0.3, WING + 0.4, 0.08, STONE);
    for (const row of [FIRST, SECOND]) win(out, P, 3.3, 3.6, row, 3, detail);
    fbox(out, 'stone', P, 1.6, 5, 0.5, 6.4, 0, 0.3, STONE);
    arched(out, 'paint', P, 3.3, 2.1, 0.6, 5.7, 0.36, DOOR, detail === 3 ? 10 : 4);
    if (detail > 1) for (const e of [-0.5, 0.5]) flat(out, 'glass', P, 3.3 + e - 0.35, 3.3 + e + 0.35, 3.3, 4.8, 0.42, DARK);
  }
  void o;
  bays(out, side(s, [48.4, 28.7], [48.4, 51.2]), 0.9, 21.85, 4, three, WING, detail, { y0: 0 });
  bays(out, side(s, [end, 51.2], [end, 32]), 0.65, 18.55, 3, [[-0.2, 1.4], ...three], WING, detail);
  bays(out, side(s, [end, 32], [62.9, 32]), 0.65, L - 14.5, 3, s > 0 ? three : [CELLAR, ...three], WING, detail, { shields: false });
}

/** Auditorium, fieldhouse, canteen and the smaller additions, all plain. */
function behind(out, detail) {
  block(out, [[-18.3, -46.6], [16.5, -46.6], [16.5, -7], [-18.3, -7]], LOW, TOP, detail, { roof: ROOF_NEW, open: [[16.5, -7], [-18.3, -7]] });
  block(out, [[-18.3, -54.2], [15.6, -54.2], [15.6, -46], [-18.3, -46]], LOW, 9.8, detail, { roof: ROOF_NEW, open: [[15.6, -46]] });
  if (detail > 0) block(out, [[-22, -36], [-18, -36], [-18, -13], [-22, -13]], LOW, 4.4, detail, { roof: ROOF_NEW, open: [[-18, -13], [-18, -36]] });
  block(out, [[16, -41], [35.5, -41], [35.5, -21.5], [31, -15], [28, -13], [16, -13]], LOW, 3.2, detail, { roof: ROOF, open: [[35.5, -21.5], [28, -13], [31, -15], [16, -13]] });
  if (detail > 0) for (const G of [facade([-18.3, -27], MINUS_X), facade([16.5, -27], PLUS_X)]) for (const u of [-18.6, -9.3, 0, 9.3, 18]) {
    if (detail === 1) flat(out, 'brick', G, u - 0.8, u + 0.8, 5, TOP - 0.5, 0.15, BRICK_SHADE);
    else {
      fbox(out, 'brick', G, u - 0.8, u + 0.8, 3, TOP - 0.9, 0, 0.5, BRICK);
      if (u < 18) for (const v of [3, 6.3]) win(out, G, u + v, 1.7, [11, 14.6], 2, detail);
    }
  }
  const stage = facade([-1.35, -54.2], MINUS_Z);
  if (detail > 0) for (const u of [-11, 0, 11]) flat(out, 'brick', stage, u - 3.4, u + 3.4, -2, 8.4, 0.12, BRICK_SHADE);

  // Fieldhouse: a low ridge along X, brick over a concrete foot.
  const g = { x0: 35.3, x1: 82.9, z0: -65.3, z1: -31, eave: 10, ridge: 11.8 },
    zm = (g.z0 + g.z1) / 2;
  const W = [[facade([g.x1, g.z0], MINUS_Z), 47.6], [facade([g.x0, g.z1], PLUS_Z), 47.6]];
  for (const [F, L] of W) quad4(out, 'brick', F.P(0, LOW, 0), F.P(L, LOW, 0), F.P(L, g.eave, 0), F.P(0, g.eave, 0), MODERN);
  fan(out, 'brick', [[g.x1, LOW, g.z1], [g.x1, LOW, g.z0], [g.x1, g.eave, g.z0], [g.x1, g.ridge, zm], [g.x1, g.eave, g.z1]], MODERN);
  fan(out, 'brick', [[g.x0, LOW, g.z0], [g.x0, LOW, g.z1], [g.x0, g.eave, g.z1], [g.x0, g.ridge, zm], [g.x0, g.eave, g.z0]], MODERN);
  const e = 0.35;
  quad4(out, 'roof', [g.x0 - e, g.eave, g.z1 + e], [g.x1 + e, g.eave, g.z1 + e], [g.x1 + e, g.ridge + 0.12, zm], [g.x0 - e, g.ridge + 0.12, zm], ROOF);
  quad4(out, 'roof', [g.x1 + e, g.eave, g.z0 - e], [g.x0 - e, g.eave, g.z0 - e], [g.x0 - e, g.ridge + 0.12, zm], [g.x1 + e, g.ridge + 0.12, zm], ROOF);
  if (detail > 0) for (const [F, L] of W) {
    fbox(out, 'stone', F, -e, L + e, g.eave - 0.55, g.eave, 0, e, GREY, { bottom: true });
    if (detail > 1) fbox(out, 'stone', F, 0, L, LOW, -1.4, 0, 0.12, GREY);
  }
  if (detail > 1) for (const x of [-59.3, -48.7, -38.1]) for (const z of [-60.5, -36.5]) abox(out, 'paint', [-x - 0.8 + (x === -48.7 ? 11 : 0), 10.2, z - 0.6], [-x + 0.8 + (x === -48.7 ? 11 : 0), 11.6, z + 0.6], GREY, { bottom: true });
  block(out, [[35.3, -31.5], [81.5, -31.5], [81.5, -21.2], [43.9, -21.2], [35.3, -21.2]], LOW, 4.8, detail, { color: MODERN, coping: GREY, open: [[81.5, -31.5], [35.3, -31.5]] });
  if (detail > 0) block(out, [[82.5, -52.2], [89.8, -52.2], [89.8, -30.4], [82.5, -30.4]], LOW, 4.8, detail, { color: MODERN, coping: GREY, open: [[82.5, -30.4], [82.5, -52.2]] });

  // Canteen beside the north diagonal, and the strip of 2023 along the south one.
  const can = [[65.4, -16.1], [90.6, -15.7], [90.6, 23.7], [84.5, 23.7], [72, 11.8], [65.4, 12], [61.5, 15.5], [58, 12], [64, 6]];
  block(out, can, LOW, 7.4, detail, { color: MODERN, coping: STONE, roof: ROOF_NEW });
  if (detail > 0) for (const [F, a, b] of [[wallFace([90.6, -15.7], [65.4, -16.1]), 1, 24], [wallFace([90.6, 23.7], [90.6, -15.7]), 1, 38], [wallFace([64, 6], [65.4, -16.1]), 0, 0]]) for (let u = a + 2; u < b - 1; u += 4.4) win(out, F.length ? F : F, u, 3, [2.6, 5.4], 3, detail);
  const strip = [[-67.4, 13.3], [-39.6, -14.5], [-36.4, -11.3], [-64.2, 16.5]];
  block(out, strip, LOW, 10.6, detail, { roof: ROOF_NEW });
  if (detail > 0) {
    const F = wallFace([-39.6, -14.5], [-67.4, 13.3]);
    for (let u = 3; u < F.length - 2; u += 4.15) for (const row of [CELLAR, GROUND, FIRST]) win(out, F, u, 2.7, row, 3, detail);
  }
}

/** Letters of the name as strokes on a grid 2 wide and 4 high. */
const FONT = {
  L: [[0, 0, 0, 4], [0, 0, 2, 0]], I: [[1, 0, 1, 4]], T: [[1, 0, 1, 4], [0, 4, 2, 4]], E: [[0, 0, 0, 4], [0, 0, 2, 0], [0, 2, 1.6, 2], [0, 4, 2, 4]],
  R: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [0, 2, 2, 2], [0.8, 2, 2, 0]], O: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 0], [0, 0, 2, 0]], C: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 0, 2, 0]],
  K: [[0, 0, 0, 4], [0, 2, 2, 4], [0, 2, 2, 0]], N: [[0, 0, 0, 4], [0, 4, 2, 0], [2, 0, 2, 4]], A: [[0, 0, 1, 4], [1, 4, 2, 0], [0.5, 1.4, 1.5, 1.4]], H: [[0, 0, 0, 4], [2, 0, 2, 4], [0, 2, 2, 2]],
  G: [[0, 0, 0, 4], [0, 4, 2, 4], [0, 0, 2, 0], [2, 0, 2, 1.8], [1.1, 1.8, 2, 1.8]], S: [[0, 0, 2, 0], [2, 0, 2, 2], [0, 2, 2, 2], [0, 2, 0, 4], [0, 4, 2, 4]],
};
function lettering(out, F, text, width, y, h) {
  const step = width / text.length,
    w = step * 0.66;
  [...text].forEach((ch, i) => {
    for (const [a, b, c, d] of FONT[ch] ?? []) {
      const u0 = -width / 2 + i * step + (a / 2) * w,
        u1 = -width / 2 + i * step + (c / 2) * w,
        v0 = y + (b / 4) * h,
        v1 = y + (d / 4) * h,
        L = Math.hypot(u1 - u0, v1 - v0),
        nx = ((v1 - v0) / L) * 0.035,
        ny = (-(u1 - u0) / L) * 0.035;
      const q = [F.P(u0 + nx, v0 + ny, 0.07), F.P(u1 + nx, v1 + ny, 0.07), F.P(u1 - nx, v1 - ny, 0.07), F.P(u0 - nx, v0 - ny, 0.07)];
      quad4(out, 'paint', ...q, IRON);
    }
  });
}

/** The terrace before the doors with its arcade and stairs, the garden, the court and the pool. */
function site(out, detail) {
  const zw = 23.8,
    zf = 29.4,
    court = 0.6;
  // Garden before the wings, held by brick walls.
  const curve = detail === 0 ? [[13.1, zf], [27, zf], [40, 42], [40.6, 49.6]] : [[13.1, zf], [22, zf], [29, 31], [35, 34.8], [39, 40.6], [40.4, 45], [40.6, 49.6]];
  for (const s of [-1, 1]) {
    const ring = [[6.9, 5], [27.5, 5], [27.5, 7.6], [48.6, 28.7], [48.6, 49.6], ...curve.slice().reverse(), [13.1, zw], [6.9, zw - 0.6]];
    extrude(out, 'brick', mirror(s, ring), -1.6, GARDEN, BRICK, { topSlot: 'roof', topColor: TURF });
    if (detail === 0) continue;
    for (let i = 0; i + 1 < curve.length; i++) {
      const W = side(s, curve[i], curve[i + 1]);
      fbox(out, 'stone', W, -0.05, W.length + 0.05, GARDEN, GARDEN + 0.45, -0.45, 0.1, STONE_SHADE, { bottom: true });
      if (detail > 1) quad4(out, 'stone', W.P(W.length, GARDEN, -0.45), W.P(0, GARDEN, -0.45), W.P(0, GARDEN + 0.45, -0.45), W.P(W.length, GARDEN + 0.45, -0.45), STONE_SHADE);
    }
    // The path from the stairs along the wings to the street.
    const path = [[13.2, 21.4], [27.6, 21.4], [33, 23.4], [37, 26.6], [41, 31.2], [43.4, 37], [43.8, 43], [43.4, 49.55]];
    for (let i = 0; i + 1 < path.length; i++) {
      const across = (k) => {
        const [p0, p1] = [path[Math.max(0, k - 1)], path[Math.min(path.length - 1, k + 1)]],
          L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        return [-(p1[1] - p0[1]) / L, (p1[0] - p0[0]) / L].map((v) => v * 0.95);
      };
      const [m, n] = [across(i), across(i + 1)],
        [c, d] = [path[i], path[i + 1]],
        y = GARDEN + 0.05;
      const q = [[s * (c[0] + m[0]), y, c[1] + m[1]], [s * (d[0] + n[0]), y, d[1] + n[1]], [s * (d[0] - n[0]), y, d[1] - n[1]], [s * (c[0] - m[0]), y, c[1] - m[1]]];
      quad4(out, 'roof', ...(s > 0 ? q : q.reverse()), PAVE);
    }
  }
  // Terrace.
  abox(out, 'brick', [-7.2, GARDEN - 0.4, 5], [7.2, TERRACE - 0.02, zw - 1.6], BRICK, { bottom: false });
  abox(out, 'roof', [-7.2, TERRACE - 0.3, 8], [7.2, TERRACE, zw], PAVE, { bottom: false });
  const F = facade([0, zw], PLUS_Z);
  const steps = detail === 3 ? 7 : detail === 2 ? 4 : 1;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    abox(out, 'roof', [-7.1, TERRACE - 0.1, 8.5], [7.1, DOOR_Y - 1.1 * t, 9.2 + 2.4 * (t + 1 / steps)], CONCRETE, { bottom: false });
  }
  // Curved cheek walls beside the doors.
  if (detail > 0) for (const s of [-1, 1]) {
    const a = 7.3 * s,
      b = 9.1 * s,
      line = [[8.8, 7.4], [10.4, 7.1], [11.6, 6.1], [13.2, 5.6]],
      lo = Math.min(a, b),
      hi = Math.max(a, b);
    for (let i = 0; i < 3; i++) quad4(out, 'stone', [lo, line[i + 1][1], line[i + 1][0]], [hi, line[i + 1][1], line[i + 1][0]], [hi, line[i][1], line[i][0]], [lo, line[i][1], line[i][0]], STONE);
    const cheek = [...line.map(([z, y]) => [y, z]), [2.5, 13.2], [2.5, 8.8]];
    fan(out, 'stone', cheek.map(([y, z]) => [hi, y, z]).reverse(), STONE);
    fan(out, 'stone', cheek.map(([y, z]) => [lo, y, z]), STONE);
    quad4(out, 'stone', [lo, 2.5, 13.2], [hi, 2.5, 13.2], [hi, 5.6, 13.2], [lo, 5.6, 13.2], STONE);
  }
  if (detail === 0) {
    fan(out, 'brick', [[-13.1, -1.6, zw], [13.1, -1.6, zw], [13.1, GARDEN + 0.6, zw], [6.9, 5.5, zw], [-6.9, 5.5, zw], [-13.1, GARDEN + 0.6, zw]], BRICK);
    extrude(out, 'brick', [[-11, 38], [11, 38], [11, 48], [-11, 48]], -0.5, 0.4, WATER, { topSlot: 'glass' });
    return;
  }
  // Front wall of the terrace: level over the arcade, then falling with the stairs behind it.
  const crown = 5.2,
    foot = -1.6,
    r = 0.62,
    p = 1.58,
    span = 2.5 * p,
    spring = court + 2.62;
  for (const s of [-1, 1]) {
    const L = side(s, [span, zw], [13.1, zw]),
      u = (x) => (s > 0 ? x - span : 13.1 - x);
    const q = [L.P(u(span), foot, 0), L.P(u(13.1), foot, 0), L.P(u(13.1), GARDEN + 0.35, 0), L.P(u(6.9), crown, 0), L.P(u(span), crown, 0)];
    fan(out, 'brick', s > 0 ? q : q.reverse(), BRICK);
    // Coping: over the level part and down the slope.
    const slope = [[0, crown], [6.9, crown], [13.1, GARDEN + 0.35]];
    for (let i = 0; i < 2; i++) {
      const [x0, y0] = slope[i],
        [x1, y1] = slope[i + 1],
        X = (x) => s * x,
        d = zw + 0.14,
        e = zw - 0.5,
        h = 0.32;
      const top = [[X(x0), y0 + h, d], [X(x1), y1 + h, d], [X(x1), y1 + h, e], [X(x0), y0 + h, e]],
        face = [[X(x0), y0, d], [X(x1), y1, d], [X(x1), y1 + h, d], [X(x0), y0 + h, d]],
        rearFace = [[X(x1), y1 - 0.6, e], [X(x0), y0 - 0.6, e], [X(x0), y0 + h, e], [X(x1), y1 + h, e]],
        under = [[X(x0), y0, zw], [X(x1), y1, zw], [X(x1), y1, d], [X(x0), y0, d]];
      for (const f of [top, face, rearFace, under]) quad4(out, 'stone', ...(s > 0 ? f : f.reverse()), STONE_SHADE);
    }
    // Stair down to the garden behind the wall.
    const n = detail === 3 ? 10 : detail === 2 ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const xa = 7.2 + (5.9 * i) / n,
        xb = 7.2 + (5.9 * (i + 1)) / n,
        y = TERRACE - ((TERRACE - GARDEN) * (i + 0.5)) / n;
      abox(out, 'roof', [Math.min(s * xa, s * xb), GARDEN - 0.1, zw - 4.4], [Math.max(s * xa, s * xb), y, zw - 0.4], CONCRETE, { bottom: false });
    }
    abox(out, 'brick', [Math.min(s * 7.2, s * 13.1), GARDEN - 0.1, zw - 4.9], [Math.max(s * 7.2, s * 13.1), TERRACE + 0.3, zw - 4.4], BRICK, { bottom: false });
    // Lower stair, between the arcade wall and the front wall.
    for (let i = 0; i < n; i++) {
      const xa = 6.2 + (6.9 * i) / n,
        xb = 6.2 + (6.9 * (i + 1)) / n,
        y = court + ((GARDEN - court) * (i + 0.5)) / n;
      abox(out, 'roof', [Math.min(s * xa, s * xb), -1.6, zw], [Math.max(s * xa, s * xb), y, zf - 0.4], CONCRETE, { bottom: false });
    }
    // Front wall with its coping falling toward the middle.
    const W = side(s, [6.2, zf], [13.1, zf]),
      v = (x) => (s > 0 ? x - 6.2 : 13.1 - x);
    const f = [W.P(v(6.2), foot, 0), W.P(v(13.1), foot, 0), W.P(v(13.1), GARDEN, 0), W.P(v(12.4), GARDEN, 0), W.P(v(8.9), 1.5, 0), W.P(v(6.2), 1.5, 0)];
    fan(out, 'brick', s > 0 ? f : f.reverse(), BRICK);
    const cope = [[6.1, 1.5], [8.9, 1.5], [12.4, GARDEN], [13.1, GARDEN]];
    for (let i = 0; i < 3; i++) {
      const [x0, y0] = cope[i],
        [x1, y1] = cope[i + 1],
        h = 0.45,
        a = zf + 0.1,
        b = zf - 0.45;
      const g = [
        [[s * x0, y0 + h, a], [s * x1, y1 + h, a], [s * x1, y1 + h, b], [s * x0, y0 + h, b]],
        [[s * x0, y0, a], [s * x1, y1, a], [s * x1, y1 + h, a], [s * x0, y0 + h, a]],
        [[s * x1, y1 - 1.5, b], [s * x0, y0 - 1.2, b], [s * x0, y0 + h, b], [s * x1, y1 + h, b]],
      ];
      for (const c of g) quad4(out, 'stone', ...(s > 0 ? c : c.reverse()), STONE_SHADE);
    }
    quad4(out, 'brick', ...((q2) => (s > 0 ? q2 : q2.reverse()))([[s * 6.15, foot, zf - 0.45], [s * 6.15, foot, zf + 0.05], [s * 6.15, 1.95, zf + 0.05], [s * 6.15, 1.95, zf - 0.45]]), BRICK);
  }
  // The arcade.
  if (detail < 2) {
    flat(out, 'brick', F, -span, span, foot, crown, 0, BRICK);
    if (detail === 1) for (let i = -2; i <= 2; i++) arched(out, 'glass', F, i * p, 2 * r, court, spring + r, 0.08, rgb('6d6455'), 5);
  } else {
    const n = detail === 3 ? 12 : 7,
      deep = -1.5;
    const pts = Array.from({ length: n + 1 }, (_, i) => [r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n)]);
    for (let k = -2; k <= 2; k++) {
      const c = k * p;
      for (let i = 0; i < n; i++) {
        const [a, ya] = pts[i],
          [b, yb] = pts[i + 1];
        quad4(out, 'brick', F.P(c + b, yb, 0), F.P(c + a, ya, 0), F.P(c + a, crown, 0), F.P(c + b, crown, 0), BRICK);
        quad4(out, 'paint', F.P(c + a, ya, 0), F.P(c + b, yb, 0), F.P(c + b, yb, deep), F.P(c + a, ya, deep), rgb('d9c9a4'));
        if (detail === 3) {
          const R = (r + 0.32) / r;
          quad4(out, 'brick', F.P(c + a, ya, 0.05), F.P(c + a * R, spring + (ya - spring) * R, 0.05), F.P(c + b * R, spring + (yb - spring) * R, 0.05), F.P(c + b, yb, 0.05), BRICK_SHADE);
        }
      }
      for (const e of [-1, 1]) flat(out, 'brick', F, e > 0 ? c + r : c - p / 2, e > 0 ? c + p / 2 : c - r, spring, crown, 0, BRICK);
      arched(out, 'brick', F, c, 0.6, spring - 0.55, spring + 0.3, deep + 0.06, BRICK_SHADE, 5);
    }
    // Back wall: speckled grey below, brick above; the ends; the soffit over the columns.
    flat(out, 'stone', F, -span, span, court - 0.4, court + 1.75, deep + 0.05, STONE_DEEP);
    flat(out, 'brick', F, -span, span, court + 1.75, crown - 0.4, deep, BRICK);
    for (const e of [-1, 1]) {
      const q = [[e * (span - 0.17), foot, zw], [e * (span - 0.17), foot, zw + deep], [e * (span - 0.17), spring, zw + deep], [e * (span - 0.17), spring, zw]];
      quad4(out, 'brick', ...(e > 0 ? q : q.reverse()), BRICK);
      flat(out, 'brick', F, e > 0 ? span - 0.17 : -span, e > 0 ? span : -span + 0.17, foot, spring, 0, BRICK);
      fbox(out, 'stone', F, e > 0 ? span - 0.2 : -span - 0.25, e > 0 ? span + 0.25 : -span + 0.2, spring - 0.35, spring, -0.4, 0.06, STONE, { bottom: true });
    }
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      const c = [k * p, zw - 0.24];
      quad4(out, 'stone', [c[0] - 0.17, spring, zw + deep], [c[0] + 0.17, spring, zw + deep], [c[0] + 0.17, spring, zw], [c[0] - 0.17, spring, zw], STONE_SHADE);
      lathe(out, 'stone', c, [[court, 0.24, 0.24], [court + 0.12, 0.17, 0.17], [spring - 0.38, 0.15, 0.15], [spring - 0.3, 0.19, 0.19], [spring, 0.27, 0.27]], detail === 3 ? 10 : 6, STONE, { capTop: false });
    }
    if (detail === 3) lettering(out, F, 'LITTLE ROCK CENTRAL HIGH SCHOOL', 10.4, 4.5, 0.42);
    else flat(out, 'paint', F, -5.2, 5.2, 4.62, 4.8, 0.06, rgb('8c7a5f'));
  }
  // Pavement before the arcade, five steps, and the court round the pool.
  abox(out, 'roof', [-6.2, -1.6, zw - 1.6], [6.2, court, zf], PAVE, { bottom: false });
  const m = detail > 1 ? 4 : 1;
  for (let i = 0; i < m; i++) abox(out, 'roof', [-6.1, -1.2, zf - 0.1], [6.1, court - (court * (i + 1)) / (m + 1), zf + (1.6 * (i + 1)) / m], CONCRETE, { bottom: false });
  const oval = (k, n) => {
    const a = 11.3 - 5.2,
      rr = 5.2 + k;
    return [...Array.from({ length: n + 1 }, (_, i) => [a + rr * Math.sin((Math.PI * i) / n), 42.9 - rr * Math.cos((Math.PI * i) / n)]), ...Array.from({ length: n + 1 }, (_, i) => [-a - rr * Math.sin((Math.PI * i) / n), 42.9 + rr * Math.cos((Math.PI * i) / n)])];
  };
  const n = [0, 5, 8, 14][detail];
  extrude(out, 'roof', [[-5.8, zf + 1], [5.8, zf + 1], [5.8, 57], [-5.8, 57]], -1.2, 0, CONCRETE, {});
  extrude(out, 'roof', oval(2.3, n), -1.2, 0.03, CONCRETE, {});
  extrude(out, 'brick', oval(0.55, n), -0.5, 0.4, BRICK, { holes: [oval(0, n)], topSlot: 'brick' });
  extrude(out, 'glass', oval(0, n), 0.03, 0.18, WATER, {});
  if (detail < 2) return;
  // Low brick kerbs at the foot of the court, the benches of the Little Rock Nine and the flagpole.
  for (const s of [-1, 1]) abox(out, 'brick', [Math.min(s * 5.2, s * 5.8), -1.2, 50.6], [Math.max(s * 5.2, s * 5.8), 0.5, 57], BRICK, { bottom: false });
  if (detail === 3) for (const [x, z, turn] of [[-9, 34.6, 0], [9, 34.6, 0], [-14.6, 39, 1], [14.6, 39, 1], [-14.6, 46.8, 1], [14.6, 46.8, 1], [-9, 51.2, 0], [9, 51.2, 0], [0, 55.8, 0]]) {
    const [a, b] = turn ? [0.24, 0.85] : [0.85, 0.24];
    abox(out, 'stone', [x - a, 0.38, z - b], [x + a, 0.52, z + b], STONE_SHADE);
    for (const e of [-0.55, 0.55]) abox(out, 'stone', turn ? [x - 0.18, -1, z + e - 0.12] : [x + e - 0.12, -1, z - 0.18], turn ? [x + 0.18, 0.39, z + e + 0.12] : [x + e + 0.12, 0.39, z + 0.18], STONE_SHADE, { bottom: false });
  }
  lathe(out, 'stone', [23.4, 42], [[-1.6, 1.1, 1.1], [0.5, 1.1, 1.1], [0.5, 0.75, 0.75], [1.2, 0.6, 0.6], [1.6, 0.35, 0.35]], 8, STONE_SHADE);
  lathe(out, 'paint', [23.4, 42], [[1.5, 0.17, 0.17], [17, 0.09, 0.09]], 6, GREY);
}

export function build(out, detail) {
  tower(out, detail);
  shoulders(out, detail);
  portal(out, detail);
  for (const s of [1, -1]) wing(out, s, detail);
  behind(out, detail);
  site(out, detail);
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['glass', 'paint', 'stone', 'roof', 'brick'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
