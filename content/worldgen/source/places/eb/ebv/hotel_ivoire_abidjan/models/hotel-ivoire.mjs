/**
 * Hôtel Ivoire above the lagoon of Abidjan: a slim tower on a stepped plan, wrapped in white fins and
 * parapets under a tall blank crown, and a long white slab of balconies, both on low podiums.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.76, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0.05 },
  windows: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.18 },
};
const WHITE = rgb('e6e4dc');
const CREAM = rgb('cfcbc0');
const SHADE = rgb('a9a79f');
const DECK = rgb('bdb8ab');
const STONE = rgb('a79d8c');
const GLASS = rgb('3f5560');
const RECESS = rgb('2f3b42');
const STAIR = rgb('8fa3ab');
const FRAME = rgb('8c9294');
const EDGE = rgb('d9d5ca');
const RETURN = rgb('8f989a');
const RED = rgb('c8432f');
const BLACK = rgb('1b1b1e');
const GOLD = rgb('dcab3a');
const tint = (c, m) => c.map((v) => v * m);
const DEEP = -7;

/** A flat panel on a wall: from u0 to u1 along it, d meters in front. */
const panel = (out, slot, F, u0, u1, y0, y1, d, c) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
/** A level strip between two distances from the wall, seen from above (`up`) or from below. */
const ledge = (out, slot, F, u0, u1, y, d0, d1, c, up = true) =>
  up
    ? quad4(out, slot, F.P(u0, y, d1), F.P(u1, y, d1), F.P(u1, y, d0), F.P(u0, y, d0), c)
    : quad4(out, slot, F.P(u0, y, d0), F.P(u1, y, d0), F.P(u1, y, d1), F.P(u0, y, d1), c);
/** An upright rib: its front and both sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, c, top = false) {
  panel(out, slot, F, u0, u1, y0, y1, d1, c);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), tint(c, 0.94));
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), tint(c, 0.94));
  if (top) ledge(out, slot, F, u0, u1, y1, d0, d1, c);
}
const walls = (points) => {
  const ring = outwardRing(points);
  return ring.map((p, i) => {
    const [a, b, c] = [ring.at(i - 1), ring[(i + 1) % ring.length], ring[(i + 2) % ring.length]];
    const turn = (o, q, r) => (q[0] - o[0]) * (r[1] - q[1]) - (q[1] - o[1]) * (r[0] - q[0]) < 0;
    // Whether the wall starts and ends at an outer corner.
    return { ...wallFace(p, b), starts: turn(a, p, b), ends: turn(p, b, c) };
  });
};

const TOWER = { foot: 5.4, first: 5.7, story: 3.13, floors: 22, crown: 82.9, top: 92.8 };
function tower(out, detail) {
  const { foot, first, story, floors, crown, top } = TOWER;
  const { ring, center } = site.westWing;
  const upper = first + floors * story;
  // Sills: one to each floor, and wider apart in the two tall stories under the crown.
  const bands = Array.from({ length: floors }, (_, i) => [first + i * story, 1.15]);
  bands.push([upper, 0.9], [upper + 4, 1], [crown - 0.5, 0.9]);
  for (const F of walls(ring)) {
    const L = F.length;
    const bays = Math.max(1, Math.round(L / 3.3));
    // From afar the narrow returns are one tone between glass and parapet.
    const plain = detail.far && bays === 1;
    if (plain) panel(out, 'white', F, 0, L, foot, crown, 0, RETURN);
    else for (let i = 0; i < bays; i++)
      panel(out, 'windows', F, (i * L) / bays, ((i + 1) * L) / bays, foot, crown, 0, tint(GLASS, i % 2 ? 0.92 : 1.05));
    panel(out, 'white', F, 0, L, crown, top - 0.5, 0.1, CREAM);
    for (const [k, [y, h]] of bands.entries()) {
      if (plain || (detail.far && k % 2 && k < floors)) continue;
      panel(out, 'white', F, 0, L, y, y + (detail.far ? h * 1.5 : h), 0.3, WHITE);
      if (!detail.fine) continue;
      ledge(out, 'white', F, 0, L, y + h, 0, 0.3, EDGE);
      ledge(out, 'white', F, 0, L, y, 0, 0.3, SHADE, false);
    }
    for (let i = 0; i <= bays; i++) {
      if ((i === 0 && !F.starts) || (i === bays && !F.ends)) continue;
      const u = Math.min(L - 0.22, Math.max(0.22, (i * L) / bays));
      if (detail.far) panel(out, 'white', F, u - 0.22, u + 0.22, foot, top, 0.6, WHITE);
      else rib(out, 'white', F, u - 0.22, u + 0.22, foot, top, 0, 0.6, WHITE, true);
    }
    if (!detail.fine) continue;
    for (let i = 0; i < bays; i++) {
      const u = ((i + 0.5) * L) / bays;
      panel(out, 'trim', F, u - 0.05, u + 0.05, foot, crown, 0.05, FRAME);
    }
  }
  extrude(out, 'white', ring, top - 1.5, top - 0.5, CREAM, { topSlot: 'roof', topColor: DECK });
  // The set-back plant floors on the roof.
  const [x, z] = center;
  for (const [a, b, y0, y1, c] of [
    [8.4, 5.6, top - 0.6, 97.2, CREAM], [5.6, 8.6, top - 0.6, 97.2, CREAM], [5.4, 5.4, 97.1, 98.8, WHITE], [2.4, 2.4, 98.7, 100, SHADE],
  ]) abox(out, 'white', [x - a, y0, z - b], [x + a, y1, z + b], c, { bottom: false });
  if (!detail.fine) return;
  for (const [a, b] of [[8.4, 5.6], [5.6, 8.6]]) for (const s of [-1, 1]) {
    const lo = b > a ? [x - a + 0.6, 93.6, z + s * (b + 0.05) - 0.03] : [x + s * (a + 0.05) - 0.03, 93.6, z - b + 0.6];
    const hi = b > a ? [x + a - 0.6, 94.9, z + s * (b + 0.05) + 0.03] : [x + s * (a + 0.05) + 0.03, 94.9, z + b - 0.6];
    abox(out, 'trim', lo, hi, FRAME);
  }
}

const SLAB = { deck: 7.9, first: 10.2, story: 3, floors: 13, x0: 56.8, x1: 136.8, z0: -9.09, z1: 11.03 };
const STAIRS = [4, 13];
function slab(out, detail) {
  const { deck, first, story, floors, x0, x1, z0, z1 } = SLAB;
  const top = first + story * floors;
  const roof = top + 0.7;
  const deep = 1.4;
  const units = 20;
  const wide = (x1 - x0) / units;
  // The recessed floor on the deck, with pillars under the rooms.
  extrude(out, 'windows', [[x0 + 3, z0 + 3], [x0 + 3, z1 - 3], [x1 - 3, z1 - 3], [x1 - 3, z0 + 3]], deck - 0.2, first, RECESS);
  extrude(out, 'white', [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], first - 0.35, first, EDGE, { bottom: true });
  for (const south of [true, false]) {
    const F = south ? wallFace([x0, z1], [x1, z1]) : wallFace([x1, z0], [x0, z0]);
    const L = F.length;
    const unit = (i) => (south ? i : units - 1 - i);
    for (let i = 0; i < units; i++) {
      const [u0, u1] = [i * wide, (i + 1) * wide];
      if (!detail.far) for (const u of i % 5 ? [] : [u0 + 0.5]) rib(out, 'white', F, u, u + 0.5, deck, first, -0.9, -0.4, WHITE);
      if (STAIRS.includes(unit(i))) {
        panel(out, 'windows', F, u0, u1, first, top, -0.35, STAIR);
        for (const u of [u0, u1 - 0.7]) if (detail.far) panel(out, 'white', F, u, u + 0.7, first, roof, 0.3, WHITE);
        else rib(out, 'white', F, u, u + 0.7, first, roof, -deep, 0.3, WHITE, true);
        if (detail.far) continue;
        for (let k = 1; k < floors; k++) panel(out, 'white', F, u0 + 0.7, u1 - 0.7, first + k * story - 0.25, first + k * story + 0.25, -0.2, WHITE);
        if (detail.fine) panel(out, 'trim', F, (u0 + u1) / 2 - 0.05, (u0 + u1) / 2 + 0.05, first, top, -0.3, FRAME);
        continue;
      }
      panel(out, 'windows', F, u0, u1, first, top, -deep, tint(RECESS, i % 2 ? 0.9 : 1.1));
      if (detail.fine) panel(out, 'trim', F, u0 + wide * 0.45, u0 + wide * 0.45 + 0.09, first, top, -deep + 0.05, FRAME);
    }
    // Balconies between the two stairs and the ends: a parapet, its floor and the underside.
    const cuts = STAIRS.map((s) => (south ? s : units - 1 - s)).sort((a, b) => a - b);
    const spans = [[0, cuts[0]], [cuts[0] + 1, cuts[1]], [cuts[1] + 1, units]];
    for (const [a, b] of spans) {
      const [u0, u1] = [a * wide, b * wide];
      for (let k = 0; k < floors; k++) {
        const y = first + k * story;
        if (detail.far && k % 2) continue;
        panel(out, 'white', F, u0, u1, y - (k ? 0.12 : 0.35), y + (detail.far ? 1.9 : 1.12), 0, WHITE);
        if (detail.far) continue;
        ledge(out, 'white', F, u0, u1, y + 1.12, -0.18, 0, EDGE);
        if (k) ledge(out, 'white', F, u0, u1, y - 0.12, -deep, 0, SHADE, false);
        if (detail.fine) panel(out, 'white', F, u0, u1, y + 1.3, y + 1.38, 0.02, EDGE);
      }
      panel(out, 'white', F, u0, u1, top - 0.12, roof, 0, WHITE);
      ledge(out, 'white', F, u0, u1, top - 0.12, -deep, 0, SHADE, false);
      for (let i = a; i <= b; i += detail.far ? b - a : 1) {
        const u = Math.min(L - 0.13, Math.max(0.13, i * wide));
        if (detail.far) panel(out, 'white', F, u - 0.13, u + 0.13, first, roof, 0.06, WHITE);
        else rib(out, 'white', F, u - 0.13, u + 0.13, first, roof, -deep, 0.06, WHITE);
      }
    }
  }
  // The two narrow ends: plain walls with one column of corridor windows.
  for (const F of [wallFace([x1, z1], [x1, z0]), wallFace([x0, z0], [x0, z1])]) {
    panel(out, 'white', F, 0, F.length, first - 0.35, roof, 0, CREAM);
    if (detail.far) continue;
    for (let k = 0; k < floors; k++) panel(out, 'windows', F, F.length / 2 - 1, F.length / 2 + 1, first + k * story + 0.7, first + k * story + 2.4, 0.06, GLASS);
  }
  extrude(out, 'white', [[x0 + 0.01, z0 + 0.01], [x0 + 0.01, z1 - 0.01], [x1 - 0.01, z1 - 0.01], [x1 - 0.01, z0 + 0.01]], roof - 0.6, roof - 0.3, CREAM, { topSlot: 'roof', topColor: DECK });
  nameBand(out, detail);
  // A set-back roof story and the plant house toward the east.
  abox(out, 'white', [x0 + 4.2, roof - 0.4, z0 + 3], [x0 + 74.2, roof + 3.1, z1 - 3], WHITE, { bottom: false });
  abox(out, 'white', [x0 + 53.5, roof + 3, z0 + 5], [x0 + 70.7, roof + 6.2, z1 - 5], CREAM, { bottom: false });
  if (detail.far) return;
  for (const z of [z0 + 2.95, z1 - 2.95]) abox(out, 'windows', [x0 + 6, roof + 0.4, z - 0.03], [x0 + 72.4, roof + 1.5, z + 0.03], RECESS);
}

// Strokes of the letters on the roof sign, in a field one wide and one high: u0, u1, y0, y1.
const LETTERS = {
  S: [[0, 1, 0, 0.18], [0.76, 1, 0.18, 0.42], [0, 1, 0.42, 0.6], [0, 0.24, 0.6, 0.82], [0, 1, 0.82, 1]],
  O: [[0, 0.24, 0, 1], [0.76, 1, 0, 1], [0.24, 0.76, 0, 0.18], [0.24, 0.76, 0.82, 1]],
  F: [[0, 0.24, 0, 1], [0.24, 1, 0.82, 1], [0.24, 0.8, 0.42, 0.6]],
  I: [[0.38, 0.62, 0, 1]],
  T: [[0.38, 0.62, 0, 0.82], [0, 1, 0.82, 1]],
  E: [[0, 0.24, 0, 1], [0.24, 1, 0, 0.18], [0.24, 0.85, 0.42, 0.6], [0.24, 1, 0.82, 1]],
  L: [[0, 0.24, 0, 1], [0.24, 1, 0, 0.18]],
  H: [[0, 0.24, 0, 1], [0.76, 1, 0, 1], [0.24, 0.76, 0.42, 0.6]],
  R: [[0, 0.24, 0, 1], [0.24, 1, 0.82, 1], [0.76, 1, 0.6, 0.82], [0.24, 1, 0.42, 0.6]],
};
/** The black band with the hotel's name in gold along the roof edge, on the side of the lagoon. */
function nameBand(out, detail) {
  const { first, story, floors, x0, x1, z1 } = SLAB;
  const low = first + story * floors + 0.1;
  const F = wallFace([x0, z1], [x1, z1]);
  if (detail.far) return panel(out, 'trim', F, 0, F.length, low - 0.3, low + 2.6, 0.2, BLACK);
  abox(out, 'trim', [x0 - 0.1, low, z1 + 0.08], [x1 + 0.1, low + 2.6, z1 + 0.32], BLACK, { bottom: true });
  const [y, high] = [low + 0.5, 1.6];
  if (!detail.fine) {
    for (const [u0, u1] of [[9.7, 30], [37.6, 39.4], [45, 65.5]]) panel(out, 'trim', F, u0, u1, y + 0.4, y + 1.2, 0.36, tint(GOLD, 0.7));
    return;
  }
  const slant = (u0, u1, y0, y1, wide) =>
    quad4(out, 'trim', F.P(u0, y0, 0.36), F.P(u0 + wide, y0, 0.36), F.P(u1 + wide, y1, 0.36), F.P(u1, y1, 0.36), GOLD);
  const write = (text, start, pitch, wide) => {
    for (const [i, letter] of [...text].entries()) {
      const u = start + i * pitch;
      if (letter === 'V') {
        slant(u + wide * 0.38, u, y, y + high, wide * 0.24);
        slant(u + wide * 0.38, u + wide * 0.76, y, y + high, wide * 0.24);
      }
      if (letter === 'R') slant(u + wide * 0.76, u + wide * 0.4, y, y + high * 0.42, wide * 0.24);
      for (const [a, b, c, d] of LETTERS[letter] ?? [])
        panel(out, 'trim', F, u + a * wide, u + b * wide, y + c * high, y + d * high, 0.36, GOLD);
    }
  };
  write('SOFITEL', 9.7, 3.1, 1.6);
  write('HOTEL IVOIRE', 45, 1.75, 1.25);
  // The ring between the two names.
  const point = (r, k) => F.P(38.5 + r * Math.cos((k * Math.PI) / 5), y + 0.8 + r * Math.sin((k * Math.PI) / 5), 0.36);
  for (let k = 0; k < 10; k++) quad4(out, 'trim', point(0.62, k), point(0.95, k), point(0.95, k + 1), point(0.62, k + 1), GOLD);
}

/** A podium of glass between white floor bands, with its stone foot below the lowest ground. */
function podium(out, detail, points, top, lines, edge, reach, red = () => false) {
  extrude(out, 'base', points, DEEP, top - 0.2, STONE, { topSlot: 'roof', topColor: DECK });
  for (const F of walls(points)) {
    const L = F.length;
    if (L < 1) continue;
    const low = lines.at(-1) - 3.2;
    // Where the fronts are red, a plain red story lies over dark openings between pale piers.
    const [start, out1] = [F.P(0, 0, 0), F.P(0, 0, 1)];
    const banded = red([out1[0] - start[0], out1[2] - start[2]], start);
    panel(out, 'windows', F, 0, L, low, banded ? lines[0] : top - 1, 0.06, banded ? RECESS : GLASS);
    if (banded) panel(out, 'white', F, 0, L, lines[0], top - 1, 0.14, RED);
    for (const y of detail.far ? [top] : [top, ...lines]) {
      const [h, d] = y === top ? [1.05, reach] : [0.7, 0.2];
      panel(out, 'white', F, y === top && F.starts ? -d : 0, y === top && F.ends ? L + d : L, y - h, y + (y === top ? 0.35 : 0), d, y === top ? edge : WHITE);
      if (detail.far) continue;
      ledge(out, 'white', F, 0, L, y - h, 0, d, SHADE, false);
      ledge(out, 'white', F, y === top && F.starts ? -d : 0, y === top && F.ends ? L + d : L, y + (y === top ? 0.35 : 0), y === top ? -0.25 : 0, d, EDGE);
    }
    if (detail.far || L < 3) continue;
    const n = Math.max(1, Math.round(L / (detail.fine ? 4 : 8)));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(L - 0.2, Math.max(0.2, (i * L) / n));
      panel(out, 'white', F, u - 0.2, u + 0.2, low, banded ? lines[0] : top - 1, 0.13, WHITE);
    }
  }
}

/** Pool house: a ground floor drawn back behind posts, an open terrace over it and a broad flat roof. */
function poolHouse(out, detail, ring) {
  const [cx, cz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
  const shrink = (m) =>
    ring.map(([x, z]) => [x - Math.sign(x - cx) * m, z - Math.sign(z - cz) * m]);
  const [floor, deck, roof, top] = [-1.7, 0.95, 3.7, 4.9];
  if (detail.far) {
    extrude(out, 'windows', shrink(2), DEEP, roof + 0.1, RECESS);
    return extrude(out, 'white', ring, roof, top, WHITE, { topSlot: 'roof', topColor: DECK });
  }
  extrude(out, 'base', ring, DEEP, floor, STONE, { topSlot: 'roof', topColor: DECK });
  extrude(out, 'white', shrink(4.2), floor - 0.1, deck, CREAM);
  extrude(out, 'white', ring, deck - 0.1, deck + 0.95, WHITE, { bottom: true, topSlot: 'roof', topColor: DECK });
  extrude(out, 'white', ring, roof, top, WHITE, { bottom: true, topSlot: 'roof', topColor: DECK });
  // The kitchen and bar in the middle, set back from all four sides.
  extrude(out, 'windows', shrink(5), deck, roof + 0.1, tint(RED, 0.55));
  const [low, rail, high] = [shrink(1.1), shrink(0.12), shrink(0.3)];
  for (let i = 0; i < ring.length; i++) {
    const n = (i + 1) % ring.length;
    const along = Math.hypot(ring[n][0] - ring[i][0], ring[n][1] - ring[i][1]);
    const posts = Math.max(2, Math.round(along / 4.6));
    for (let k = 0; k < (detail.fine ? posts : 1); k++) {
      const at = (r) => [0, 1].map((q) => r[i][q] + ((r[n][q] - r[i][q]) * k) / posts);
      const [x, z] = at(high);
      abox(out, 'white', [x - 0.09, deck + 0.9, z - 0.09], [x + 0.09, roof + 0.05, z + 0.09], WHITE, { bottom: false });
      if (k % 2) continue;
      const [u, v] = at(low);
      abox(out, 'white', [u - 0.3, floor - 0.05, v - 0.3], [u + 0.3, deck, v + 0.3], WHITE, { bottom: false });
    }
    if (!detail.fine) continue;
    const [a, b] = [rail[i], rail[n]];
    const [lo, hi] = [[Math.min(a[0], b[0]), Math.min(a[1], b[1])], [Math.max(a[0], b[0]), Math.max(a[1], b[1])]];
    if (hi[0] - lo[0] > 1.5 && hi[1] - lo[1] > 1.5) continue;
    abox(out, 'trim', [lo[0] - 0.03, deck + 1.25, lo[1] - 0.03], [hi[0] + 0.03, deck + 1.33, hi[1] + 0.03], WHITE);
  }
}

function grounds(out, detail) {
  const [t0, t1] = [[-31.704, -0.412], [-35.527, -6.174]];
  podium(out, detail, [
    [-87.251, 12.298], [-86.488, 0.778], [-61.977, 2.094], [-73.618, -7.96], [-79.036, -18.6], [-79.453, -25.748], [-65.199, -26.875],
    [-40.015, -27.156], t1, t0, [-31.711, 12.201], [-50.043, 14.209],
  ], 5.5, [2.4, -0.6], EDGE, 0.7, () => true);
  const [m0, m1] = [[14.47, -19.896], [19.205, 9.158]];
  podium(out, detail, [
    t1, [-38.379, -19.882], [-28.667, -19.162], [-27.915, -11.762], [9.879, -5.73], m0, m1, [15.97, 5.415], [12.019, 2.974], [6.68, 1.332],
    [0.374, 1.328], [-14.175, 4.6], [-20.818, 4.344], [-27.25, 3.458], t0,
  ], 5.1, [2.2, -0.8], EDGE, 0.4);
  podium(out, detail, [
    m0, [23.732, -43.436], [26.256, -46.798], [36.896, -52.216], [46.012, -38.799], [58.454, -33.664], [58.705, -29.795], [193.2, -25.815],
    [194.396, 18.458], [112.661, 22.283], [27.44, 20.598], [27.315, 17.613], [22.564, 17.989], m1,
  ], 7.9, [4.4, 1], EDGE, 0.5, ([, south], [x]) => south > 0.8 && x < 113);
  // Entrance roof on the north side, covered way and pool house on the south side, each about 5 m
  // above its own ground.
  for (const { ring, roof, feet } of site.lowParts) {
    if (!roof) {
      poolHouse(out, detail, ring);
      continue;
    }
    const height = ring[0][1] < 0 ? 6.8 : 3.9;
    extrude(out, 'white', ring, height - 0.6, height, EDGE, { bottom: true, topSlot: 'roof', topColor: DECK });
    if (detail.far) continue;
    const [cx, cz] = [0, 1].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    for (const [px, , pz] of feet) {
      const [x, z] = [px + Math.sign(cx - px) * 0.7, pz + Math.sign(cz - pz) * 0.7];
      abox(out, 'white', [x - 0.25, DEEP, z - 0.25], [x + 0.25, height - 0.5, z + 0.25], WHITE, { bottom: false });
    }
  }
}

function ivoire(out, detail) {
  grounds(out, detail);
  tower(out, detail);
  slab(out, detail);
}
const level = (detail, options) =>
  layered(outward((out) => ivoire(out, detail), { grade: -7, ...options }), { over: ['white', 'trim', 'windows'] });
export const buildMaster = level({ fine: true });
export const buildDistrict = level({}, { maxTriangles: 4000 });
export const buildSkyline = level({ far: true }, { maxTriangles: 1000 });
