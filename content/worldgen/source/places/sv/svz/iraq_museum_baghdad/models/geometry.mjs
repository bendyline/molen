/**
 * Iraq Museum, Baghdad: brick exhibition wings round three courtyards, the limestone entrance pavilion
 * set diagonally at their corner, the white block between them, and the copy of an Assyrian city gate
 * that faces Museum Square.
 *
 * Meters. The axes follow the wings: +Z looks toward Museum Square (south, 15.7 degrees toward west),
 * +X along the wings toward east; y = 0 is the ground at the entrance. Plans follow OpenStreetMap ways
 * 82805772, 846307269 and 82958761. Heights and parts of the gate, the south wing, the white block and
 * the pavilion were measured in open photographs; the other wings repeat the south wing.
 */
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
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85 },
  render: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Glazed tile, frames and carving', roughness: 0.6 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.45 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.1 },
};

const C = {
  brick: rgb('b7925f'),
  brickDark: rgb('a9854f'),
  white: rgb('e7dfd0'),
  notch: rgb('5d564b'),
  stone: rgb('d2bd92'),
  stoneB: rgb('c8b286'),
  panel: rgb('d9c69d'),
  letters: rgb('4a4032'),
  cream: rgb('eee0c0'),
  creamB: rgb('e6d6b0'),
  groove: rgb('b7a47c'),
  plinth: rgb('e0cda3'),
  blue: rgb('2a69a4'),
  blueB: rgb('4f9cc4'),
  tile: rgb('f0ead8'),
  gold: rgb('d3b160'),
  teal: rgb('2d5c55'),
  green: rgb('4d6f64'),
  greenB: rgb('5f8074'),
  frame: rgb('9d4c2a'),
  door: rgb('7a3a20'),
  leaf: rgb('b06a35'),
  glass: rgb('4d7390'),
  dark: rgb('22282b'),
  mint: rgb('8fa79a'),
  fin: rgb('7d7a6c'),
  eave: rgb('4c4a45'),
  roof: rgb('b5ab97'),
  grey: rgb('b9b4a6'),
  greyB: rgb('a49f92'),
  statue: rgb('bda383'),
};
const FOOT = -1.2;

// Map numbers in the grid of the wings, moved so that the origin lies near the middle of the museum.
const at = (points) => points.map(([a, b]) => [a + 10, b - 45]);
const WINGS = at([
  [-35.6, 117.1], [-35.6, 130.2], [-41, 130.2], [-41, 136.8], [-108.4, 136.8], [-108.4, 125.7], [-112.2, 125.7], [-112.2, 67.8],
  [-107.9, 67.8], [-107.9, 57.3], [-112.2, 57.3], [-112.2, 23.1], [-107.9, 23.1], [-107.9, 14.7],
  [-112.2, 14.7], [-112.2, -30.5], [-107.5, -30.5], [-107.5, -44], [-111.7, -44], [-111.7, -66.2],
  [-92.1, -66.2], [-92.1, -44.8], [-44.9, -44.8], [-44.9, -59.8], [-78.7, -59.8], [-78.7, -75.9],
  [-36.1, -75.9], [-36.1, 12.6], [-0.5, 12.6], [-0.5, -57.7], [-28.3, -57.7], [-28.3, -71.2],
  [7.2, -71.2], [7.2, -32.1], [66.7, -32.1], [66.7, 22.9], [101.9, 22.9], [101.9, 35.6], [66.1, 35.6],
  [66.1, 38.8], [51.9, 38.8], [51.9, -19.6], [19.6, -19.6], [19.6, 22.4], [-35.6, 22.4],
]);
const COURTS = [
  at([[-97.4, 71.2], [-43.1, 71.2], [-43.1, 116.8], [-97.4, 116.8]]),
  at([[-95, 29.5], [-44.5, 29.5], [-44.5, 55.7], [-95, 55.7]]),
  at([[-94, -27.2], [-50.2, -27.2], [-50.2, 13.2], [-94, 13.2]]),
];
/** A right-angled outline moved in by d (out for a negative d); `ring` faces outward. */
function inset(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const [a, b] = [ring[(i + n - 1) % n], ring[(i + 1) % n]];
    const f = wallFace(a, p).normal;
    const g = wallFace(p, b).normal;
    const k = 1 + f[0] * g[0] + f[1] * g[1];
    return [p[0] - ((f[0] + g[0]) / k) * d, p[1] - ((f[1] + g[1]) / k) * d];
  });
}

const EAVE = 9.35;
function wings(out, L) {
  const eave = outwardRing(WINGS);
  const courts = COURTS.map((r) => outwardRing(r));
  const wall = inset(eave, 1.5);
  const inner = courts.map((r) => inset(r, -1.5));
  const side = { top: false };
  extrude(out, 'brick', wall, FOOT, 7.9, C.brick, { holes: inner, ...side });
  extrude(out, 'glass', wall, 7.9, EAVE, C.dark, { holes: inner, ...side });
  extrude(out, 'trim', eave, EAVE, EAVE + 0.22, C.eave, {
    holes: courts,
    bottom: L > 0,
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (L === 0) return;
  extrude(out, 'brick', wall, EAVE + 0.2, 10.3, C.brick, { holes: inner, topSlot: 'roof', topColor: C.roof });
  // Clerestory: pale green posts, a sill and, close by, upright louvres in its lower half.
  for (const ring of [wall, ...inner.map((r) => r.slice().reverse())])
    ring.forEach((a, i) => {
      const F = wallFace(a, ring[(i + 1) % ring.length]);
      if (F.length < (L > 1 ? 2 : 12)) return;
      fbox(out, 'trim', F, 0, F.length, 7.86, 8.08, 0, 0.1, C.mint);
      const bays = Math.max(1, Math.round(F.length / (L > 1 ? 4.4 : 13)));
      for (let k = 0; k <= bays; k++) {
        const u = 0.25 + ((F.length - 0.5) * k) / bays;
        if (L < 2) {
          quad4(out, 'trim', F.P(u - 0.25, 8, 0.05), F.P(u + 0.25, 8, 0.05), F.P(u + 0.25, EAVE, 0.05), F.P(u - 0.25, EAVE, 0.05), C.mint);
          continue;
        }
        fbox(out, 'trim', F, u - 0.25, u + 0.25, 8.08, EAVE, 0, 0.08, C.mint);
      }
      if (L < 3) return;
      const count = Math.floor(F.length / 0.88);
      for (let k = 0; k < count; k++) {
        const u = (F.length * (k + 0.5)) / count;
        quad4(out, 'trim', F.P(u - 0.2, 8.08, 0.04), F.P(u + 0.2, 8.08, 0.04), F.P(u + 0.2, 8.62, 0.04), F.P(u - 0.2, 8.78, 0.04), C.fin);
      }
      // Dark coping on the brick band over the eave.
      fbox(out, 'trim', F, 0, F.length, 10.24, 10.36, -0.05, 0.08, C.eave);
    });
}

/**
 * White stone block at the east end of the south wing, with a row of slits under its edge, and the lower
 * link from it to the pavilion.
 */
function block(out, L) {
  const ring = at([[-48.5, 116.4], [-35.2, 116.4], [-35.2, 130], [-48.5, 130]]);
  const top = 15.5;
  extrude(out, 'stone', ring, FOOT, top, C.white, { topSlot: 'roof', topColor: C.roof });
  const link = at([[-35.8, 104.3], [-22.8, 104.3], [-22.8, 117.3], [-35.8, 117.3]]);
  extrude(out, 'stone', link, FOOT, 10.4, C.white, { topSlot: 'roof', topColor: C.roof });
  if (L === 0) return;
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const F = wallFace(a, r[(i + 1) % 4]);
    fbox(out, 'stone', F, 0, F.length, top - 0.1, top + 0.18, -0.3, 0.06, C.stone);
    const slits = L > 1 ? 10 : 5;
    for (let k = 0; k < slits; k++) {
      const u = 1.7 + ((F.length - 3.4) * k) / (slits - 1);
      const w = L > 1 ? 0.13 : 0.2;
      fbox(out, 'trim', F, u - w, u + w, 13.55, 13.95, 0, 0.03, C.notch);
      if (L > 1) fbox(out, 'trim', F, u - 0.03, u + 0.03, 11.7, 13.55, 0, 0.02, C.groove);
    }
  });
}

const P1 = at([[-9.8, 128.9]])[0]; // left front corner of the pavilion
const P2 = at([[4.4, 115.9]])[0]; // right front corner
const WIDE = Math.hypot(P2[0] - P1[0], P2[1] - P1[1]);
const DEEP = 24.2;
const FLOOR = 0.45;
const SOFFIT = 5.37;
const TOP = 11.5;
const PORCH = 4.14;
function pavilion(out, L) {
  const F = facade(P1, [P2[0] - P1[0], P2[1] - P1[1]]);
  const g = (u, v) => {
    const p = F.P(u, 0, -v);
    return [p[0], p[2]];
  };
  extrude(out, 'stone', [g(0, 0), g(WIDE, 0), g(WIDE, DEEP), g(0, DEEP)], SOFFIT, TOP, C.stone, {
    bottom: true,
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(out, 'stone', [g(0, PORCH), g(WIDE, PORCH), g(WIDE, DEEP), g(0, DEEP)], FOOT, SOFFIT, C.stone, { top: false });
  // The range behind it that runs with the wings.
  const bar = at([[-23, 102.2], [-2.5, 102.2], [-2.5, 115.8], [-8.4, 121.2], [-23, 121.2]]);
  extrude(out, 'stone', bar, FOOT, TOP - 0.02, C.stone, { topSlot: 'roof', topColor: C.roof });
  // Porch floor and three green steps.
  for (let i = 0; i < 3; i++)
    fbox(out, 'marble', F, -0.4 + i * 0.05, WIDE + 0.4 - i * 0.05, FOOT, FLOOR - 0.15 * (2 - i), -PORCH, 1.5 - i * 0.42, i % 2 ? C.greenB : C.green);
  for (const u of [0.32, 4.8, WIDE - 4.95, WIDE - 0.32])
    fbox(out, 'marble', F, u - 0.3, u + 0.3, FLOOR, SOFFIT, -0.62, -0.02, C.green);
  if (L === 0) return;

  const window = (G, u0, u1, y0, y1, panes) => {
    fbox(out, 'stone', G, u0 - 0.1, u1 + 0.1, y0 - 0.14, y0, 0, 0.12, C.panel);
    fbox(out, 'trim', G, u0, u1, y0, y1, 0, 0.05, C.frame);
    const w = (u1 - u0) / panes;
    const mid = y0 + (y1 - y0) * 0.64;
    for (let i = 0; i < panes; i++)
      for (const [a, b] of L > 1 && panes > 1 ? [[y0, mid], [mid, y1]] : [[y0, y1]]) {
        const [x0, x1] = [u0 + i * w + 0.06, u0 + (i + 1) * w - 0.06];
        quad4(out, 'glass', G.P(x0, a + 0.06, 0.07), G.P(x1, a + 0.06, 0.07), G.P(x1, b - 0.06, 0.07), G.P(x0, b - 0.06, 0.07), C.glass);
      }
  };
  // u runs from the left on every face; the photographs count from the right front corner.
  const right = (a, b) => [WIDE - b, WIDE - a];
  window(F, ...right(1.28, 4.35), 6.65, 8.43, 4);
  window(F, ...right(6.95, 12.14), 6.65, 8.43, 5);
  window(F, ...right(14.76, 17.75), 6.65, 8.43, 4);
  // Name panel at the upper edge, with its two lines of raised letters.
  const [n0, n1] = right(6.83, 12.5);
  fbox(out, 'stone', F, n0, n1, 9.61, TOP - 0.02, 0, 0.05, C.panel);
  const E = facade(P2, [-F.normal[0], -F.normal[1]]); // side beside the lawn, u from the front
  const Wm = facade(g(0, DEEP), F.normal); // side toward the wing, u from the rear
  for (const G of [E, Wm]) {
    const flip = (a, b) => (G === E ? [a, b] : [DEEP - b, DEEP - a]);
    window(G, ...flip(1.02, 3.6), 6.65, 8.45, 4);
    window(G, ...flip(5.4, 7.95), 6.65, 8.45, 4);
    if (L > 1) {
      window(G, ...flip(9.35, 9.88), 7.26, 8.46, 1);
      for (const u of [5.11, 6.37, 7.58, 9.4]) window(G, ...flip(u, u + 0.58), 1.8, 3.03, 1);
      fbox(out, 'marble', G, ...flip(PORCH, 10.2), FOOT, 0.62, 0, 0.04, C.green);
    }
  }
  const S = facade(g(0, PORCH), F.along); // wall behind the porch
  fbox(out, 'trim', S, ...right(8.24, 11.74), FLOOR, 4.55, 0, 0.09, C.door);
  if (L > 1) {
    const [d0, d1] = right(8.24, 11.74);
    const arch = [[d1, 4.55]];
    for (let i = 1; i < 6; i++) arch.push([d1 - ((d1 - d0) * i) / 6, 4.55 + 0.35 * Math.sin((Math.PI * i) / 6)]);
    fan(out, 'trim', [...arch, [d0, 4.55]].map(([u, y]) => S.P(u, y, 0.09)), C.door);
    fbox(out, 'glass', S, d0 + 0.75, d1 - 0.75, FLOOR, 2.75, 0.09, 0.13, C.dark);
    for (const [a, b] of [[d0 + 0.06, d0 + 0.7], [d1 - 0.7, d1 - 0.06]]) fbox(out, 'trim', S, a, b, FLOOR, 2.75, 0.09, 0.14, C.leaf);
    for (let i = 0; i < 4; i++) fbox(out, 'trim', S, d0 + 0.14 + i * 0.83, d0 + 0.87 + i * 0.83, 2.95, 4.45, 0.09, 0.14, C.leaf);
    for (const [a, b] of [right(4.0, 4.85), right(14.35, 15.2)]) fbox(out, 'trim', S, a, b, FLOOR, 3.05, 0, 0.08, C.leaf);
    for (const u of [1.1, 3.1, 15.55, 17.5]) window(S, ...right(u, u + 0.55), 1.8, 3.03, 1);
    // Letters of the name panel: Arabic above, Latin below.
    const words = [[0.5, 0.45, 0.42, 0.7, 0.3, 0.55, 0.62, 0.35], [0.12, 0.3, 0.3, 0.32, 0, 0.36, 0.28, 0.27, 0.27, 0.28, 0.36]];
    words.forEach((widths, line) => {
      const total = widths.reduce((s, w) => s + w + 0.09, 0);
      let u = (n0 + n1 - total) / 2;
      widths.forEach((w, i) => {
        const rise = line ? 0 : [0.05, 0.18, 0, 0.1, 0.22, 0, 0.14, 0.04][i];
        if (w) fbox(out, 'trim', F, u, u + w, (line ? 9.8 : 10.42) + rise, line ? 10.18 : 10.82 + rise, 0.05, 0.1, C.letters);
        u += w + 0.09;
      });
    });
  }
  // Slits in the range behind: four and four toward the lawn, two toward the square.
  const b = outwardRing(bar);
  b.forEach((a, i) => {
    const G = wallFace(a, b[(i + 1) % b.length]);
    if (L < 2) return;
    if (G.normal[0] > 0.9)
      for (let k = 0; k < 4; k++)
        for (const [y0, y1] of [[1.8, 3.03], [7.26, 8.46]]) window(G, G.length - 5.75 + k * 1.4, G.length - 5.17 + k * 1.4, y0, y1, 1);
    if (G.normal[1] > 0.9)
      for (const u of [1.6, 3.6]) for (const [y0, y1] of [[1.8, 3.03], [7.26, 8.46]]) window(G, u, u + 0.58, y0, y1, 1);
  });
  // Statue of Nabu on its stone plinth in front of the right corner.
  const q = g(WIDE + 6.7, -8.5);
  const T = facade(q, F.along);
  for (let i = 0; i < (L > 1 ? 4 : 1); i++) {
    const h = L > 1 ? 0.46 : 2.08;
    fbox(out, 'stone', T, -1.55, 1.55, i ? 0.24 + i * h : FOOT, i ? 0.21 + (i + 1) * h : 0.67 + (L > 1 ? 0 : 1.41), -1.55, 1.55, i % 2 ? C.stoneB : C.stone);
  }
  if (L > 1) {
    fbox(out, 'stone', T, -0.55, 0.55, 2.06, 2.5, -0.5, 0.5, C.statue);
    lathe(out, 'stone', q, [[2.45, 0.42, 0.42], [3.2, 0.36, 0.36], [3.9, 0.33, 0.32], [4.35, 0.42, 0.34], [4.62, 0.33, 0.28], [4.7, 0.2, 0.2], [4.82, 0.24, 0.24], [5.02, 0.25, 0.25], [5.1, 0.22, 0.22], [5.26, 0.12, 0.12]], 8, C.statue, { capTop: true });
    fbox(out, 'stone', T, -0.36, 0.36, 3.86, 4.06, 0.2, 0.52, C.statue);
    fbox(out, 'stone', T, -0.13, 0.13, 4.5, 4.86, 0.1, 0.34, C.statue);
  }
}

const TOWER = 13.8;
const WING = 10.6;
function gate(out, L) {
  const [gx, gz] = at([[-102, 161.3]])[0];
  const F = facade([gx, gz], [1, 0]);
  const B = facade([gx + 23.8, gz - 10.7], [-1, 0]);
  const [t0, t1, t2, t3] = [1.96, 8.28, 15.52, 21.84];
  const [v0, v1] = [1.91, 8.8]; // the lower parts stand back behind the towers' front
  const mid = 11.9;
  const half = 2.15;
  const spring = 4.2;
  const rect = (u0, u1, a, b) => [[gx + u0, gz - a], [gx + u1, gz - a], [gx + u1, gz - b], [gx + u0, gz - b]];
  // Stepped battlements over a band of blue tiles, round a rectangle.
  const crown = (u0, u1, a, b, y, sides) => {
    const ring = outwardRing(rect(u0, u1, a, b));
    ring.forEach((p, i) => {
      const G = wallFace(p, ring[(i + 1) % 4]);
      const side = G.normal[1] > 0.5 ? 'S' : G.normal[1] < -0.5 ? 'N' : G.normal[0] > 0 ? 'E' : 'W';
      if (!sides.includes(side)) return;
      if (L === 0) {
        quad4(out, 'trim', G.P(0, y, 0.03), G.P(G.length, y, 0.03), G.P(G.length, y + 0.4, 0.03), G.P(0, y + 0.4, 0.03), C.blue);
        return;
      }
      fbox(out, 'trim', G, 0, G.length, y, y + 0.4, -0.1, 0.05, C.blue);
      fbox(out, 'render', G, -0.12, G.length + 0.12, y + 0.4, y + 0.72, -0.3, 0.14, C.cream, { bottom: true });
      if (L < 2) {
        fbox(out, 'render', G, 0, G.length, y + 0.72, y + 1.02, -0.3, 0.08, C.cream);
        return;
      }
      const count = Math.max(2, Math.round(G.length / 0.66));
      for (let k = 0; k < count; k++) {
        const u = (G.length * (k + 0.5)) / count;
        fbox(out, 'render', G, u - 0.24, u + 0.24, y + 0.72, y + 0.95, -0.28, 0.08, C.cream);
        fbox(out, 'render', G, u - 0.13, u + 0.13, y + 0.95, y + 1.15, -0.28, 0.08, C.cream);
        // White figures in the blue band and a gold flower under every step.
        quad4(out, 'trim', G.P(u - 0.17, y + 0.06, 0.07), G.P(u + 0.17, y + 0.06, 0.07), G.P(u + 0.09, y + 0.35, 0.07), G.P(u - 0.09, y + 0.35, 0.07), C.tile);
        if (L > 2) {
          const f = [];
          for (let j = 0; j < 6; j++) f.push(G.P(u + 0.12 * Math.cos((j * Math.PI) / 3), y + 0.56 + 0.12 * Math.sin((j * Math.PI) / 3), 0.16));
          fan(out, 'trim', f, C.gold);
        }
      }
    });
  };
  const roof = { topSlot: 'roof', topColor: C.roof };
  const rise = L ? 0.5 : 0.95;
  for (const [a, b] of [[t0, t1], [t2, t3]]) {
    extrude(out, 'render', rect(a, b, 0, 10.7), FOOT, TOWER + rise, C.cream, roof);
    crown(a, b, 0, 10.7, TOWER, 'NESW');
  }
  extrude(out, 'render', rect(0, t0 + 0.1, v0, v1), FOOT, WING + rise, C.cream, roof);
  extrude(out, 'render', rect(t3 - 0.1, 23.8, v0, v1), FOOT, WING + rise, C.cream, roof);
  crown(0, t0, v0, v1, WING, 'NSW');
  crown(t3, 23.8, v0, v1, WING, 'NES');
  crown(t1, t2, v0, v1, WING, 'NS');
  // The wall between the towers with its vaulted passage.
  const steps = [6, 8, 14, 18][L];
  const arc = Array.from({ length: steps + 1 }, (_, i) => {
    const w = Math.PI - (Math.PI * i) / steps;
    return [mid + half * Math.cos(w), spring + half * Math.sin(w)];
  });
  const inside = facade([gx, gz - v0], [1, 0]);
  const behind = facade([gx + 23.8, gz - v1], [-1, 0]);
  const deep = v1 - v0;
  for (const [G, turn] of [
    [inside, (u) => u],
    [behind, (u) => 23.8 - u],
  ]) {
    const q = (a, b, c, d) => (G === inside ? quad4(out, 'render', a, b, c, d, C.cream) : quad4(out, 'render', b, a, d, c, C.cream));
    const p = (u, y) => G.P(turn(u), y, 0);
    q(p(t1, FOOT), p(mid - half, FOOT), p(mid - half, spring), p(t1, spring));
    q(p(mid + half, FOOT), p(t2, FOOT), p(t2, spring), p(mid + half, spring));
    q(p(t1, spring), p(mid - half, spring), p(mid - half, WING), p(t1, WING));
    q(p(mid + half, spring), p(t2, spring), p(t2, WING), p(mid + half, WING));
    for (let i = 0; i < steps; i++) q(p(...arc[i]), p(...arc[i + 1]), p(arc[i + 1][0], WING), p(arc[i][0], WING));
  }
  const tunnel = (a, b) => quad4(out, 'render', inside.P(a[0], a[1], 0), inside.P(a[0], a[1], -deep), inside.P(b[0], b[1], -deep), inside.P(b[0], b[1], 0), C.creamB);
  tunnel([mid - half, FOOT], [mid - half, spring]);
  for (let i = 0; i < steps; i++) tunnel(arc[i], arc[i + 1]);
  tunnel([mid + half, spring], [mid + half, FOOT]);
  extrude(out, 'render', rect(t1 - 0.1, t2 + 0.1, v0 + 0.02, v1 - 0.02), WING, WING + rise, C.cream, roof);
  if (L === 0) return;

  // Tile ring round the arch and the band that carries it on to the towers.
  for (const [G, turn] of L > 1 ? [[inside, 1], [behind, -1]] : [[inside, 1]]) {
    const m = G === inside ? mid : 23.8 - mid;
    const ring = (r, w, d) => G.P(m - r * Math.cos(w) * turn * turn, spring + r * Math.sin(w), d);
    const parts = [
      [half, half + 0.16, 0.05, C.tile],
      [half + 0.16, half + 0.3, 0.13, C.blueB],
      [half + 0.3, half + 0.86, 0.12, C.blue],
      [half + 0.86, half + 1, 0.13, C.blueB],
    ];
    for (let i = 0; i < steps; i++) {
      const [a, b] = [(Math.PI * i) / steps, (Math.PI * (i + 1)) / steps];
      for (const [r0, r1, d, color] of L > 1 ? parts : [[half + 0.1, half + 1, 0.12, C.blue]])
        quad4(out, 'trim', ring(r0, a, d), ring(r0, b, d), ring(r1, b, d), ring(r1, a, d), color);
      quad4(out, 'trim', ring(half + 1, a, 0.13), ring(half + 1, b, 0.13), ring(half + 1, b, 0), ring(half + 1, a, 0), C.blueB);
      quad4(out, 'trim', ring(half + 0.16, b, 0.13), ring(half + 0.16, a, 0.13), ring(half + 0.16, a, 0), ring(half + 0.16, b, 0), C.blueB);
    }
    for (const s of [-1, 1]) {
      const [a, b] = [m + s * (half + 0.16), m + s * ((t2 - t1) / 2)].sort((x, y) => x - y);
      fbox(out, 'trim', G, a, b, spring - 0.05, spring + 0.75, 0, 0.11, C.blue, { bottom: true });
    }
    if (L > 1)
      for (let i = 0; i < 13; i++) {
        const w = (Math.PI * (i + 0.5)) / 13;
        const [u, y] = [m - (half + 0.58) * Math.cos(w), spring + (half + 0.58) * Math.sin(w)];
        for (const [r, d, color] of [[0.19, 0.14, C.tile], [0.08, 0.15, C.gold]]) {
          const f = [];
          for (let j = 0; j < 8; j++) f.push(G.P(u + r * Math.cos((j * Math.PI) / 4), y + r * Math.sin((j * Math.PI) / 4), d));
          fan(out, 'trim', f, color);
        }
      }
  }
  for (const G of [F, B])
    for (const c of [(t0 + t1) / 2, (t2 + t3) / 2]) {
      const u = G === F ? c : 23.8 - c;
      const w = (t1 - t0) / 2;
      // Block courses at the foot under a thin blue line, string course, nested frames, small windows.
      fbox(out, 'brick', G, u - w - 0.04, u + w + 0.04, FOOT, 1.6, 0, 0.05, C.plinth);
      fbox(out, 'trim', G, u - w - 0.04, u + w + 0.04, 1.6, 1.7, 0, 0.06, C.blue);
      fbox(out, 'render', G, u - w, u + w, 12.1, 12.2, 0, 0.06, C.creamB);
      const nested = L > 1 ? 5 : 2;
      for (let k = 0; k < nested; k++) {
        const step = L > 1 ? 0.33 : 0.8;
        const [h, y] = [1.72 - step * k, 11.5 - step * k];
        const d = 0.13 - 0.02 * k;
        for (const s of [-1, 1]) fbox(out, 'render', G, s < 0 ? u - h : u + h - 0.17, s < 0 ? u - h + 0.17 : u + h, 1.7, y, 0, d, C.creamB);
        fbox(out, 'render', G, u - h, u + h, y - 0.17, y, 0, d, C.creamB, { bottom: true });
      }
      if (L > 1) for (const s of [-1, 1]) fbox(out, 'trim', G, u + s * 2.5 - 0.04, u + s * 2.5 + 0.04, 1.75, 11.5, 0, 0.015, C.groove);
      if (L > 1)
        for (const x of [-1.75, 0, 1.75]) {
          const f = (r, h, color, d) => {
            const o = [[u + x + r, 12.6], [u + x + r, 13]];
            for (let j = 1; j < 5; j++) o.push([u + x + r * Math.cos((j * Math.PI) / 5), 13 + h * Math.sin((j * Math.PI) / 5)]);
            o.push([u + x - r, 13], [u + x - r, 12.6]);
            fan(out, 'trim', o.map(([a, b]) => G.P(a, b, d)), color);
          };
          f(0.23, 0.26, C.teal, 0.02);
          f(0.13, 0.15, C.cream, 0.03);
          f(0.06, 0.08, C.dark, 0.04);
        }
    }
  // Relief of a royal chariot over the arch.
  fbox(out, 'trim', inside, mid - 1.95, mid + 1.95, 8.55, 10.1, 0, 0.1, C.blue, { bottom: true });
  fbox(out, 'trim', inside, mid - 1.84, mid + 1.84, 8.66, 9.99, 0.1, 0.12, C.tile);
  if (L > 1) {
    const r = (u0, u1, y0, y1, color = C.grey, slot = 'trim') => fbox(out, slot, inside, mid + u0, mid + u1, 8.6 + y0, 8.6 + y1, 0.12, 0.18, color, { bottom: true });
    for (const u of [-1.62, -1.12, 1.42]) {
      r(u - 0.13, u + 0.13, 0.12, 0.85);
      r(u - 0.07, u + 0.07, 0.88, 1.05);
    }
    r(-0.82, -0.2, 0.42, 0.6);
    r(-0.62, -0.42, 0.6, 1.1);
    r(-0.36, -0.2, 0.6, 1.02);
    r(0.02, 0.8, 0.55, 0.8);
    r(0.76, 0.98, 0.68, 1.12);
    for (const u of [0.06, 0.26, 0.6, 0.76]) r(u, u + 0.08, 0.14, 0.55);
    r(-0.3, 0.8, 0.84, 0.88, C.greyB);
    const wheel = [];
    for (let j = 0; j < 10; j++) wheel.push(inside.P(mid - 0.52 + 0.27 * Math.cos((j * Math.PI) / 5), 8.98 + 0.27 * Math.sin((j * Math.PI) / 5), 0.19));
    fan(out, 'trim', wheel, C.greyB);
  }
  // Two winged bulls with human heads carry the arch at the front.
  for (const s of [-1, 1]) {
    const u = mid + s * (half + 0.02);
    const b = (a0, a1, y0, y1, d0, d1, color = C.grey) => {
      const [x0, x1] = [u + s * a0, u + s * a1].sort((x, y) => x - y);
      fbox(out, 'stone', inside, x0, x1, y0, y1, d0, d1, color, { bottom: true });
    };
    if (L < 2) {
      b(-0.55, 0.55, FOOT, 4.2, -2.4, 0.75);
      continue;
    }
    b(-0.68, 0.68, FOOT, 0.32, -2.7, 0.95, C.greyB);
    for (const [a0, a1] of [[-0.5, -0.12], [0.12, 0.5]]) b(a0, a1, 0.32, 1.5, 0.3, 0.72);
    b(-0.52, -0.1, 0.32, 1.4, -1.1, -0.7);
    b(-0.52, -0.1, 0.32, 1.4, -2.4, -1.95);
    b(-0.55, 0.5, 1.4, 2.45, -2.45, 0.6);
    b(-0.42, 0.42, 1.9, 2.9, 0, 0.78, C.greyB);
    b(-0.24, 0.24, 2.2, 3.1, 0.5, 0.92, C.greyB);
    b(-0.33, 0.33, 2.85, 3.5, 0.05, 0.75);
    b(-0.4, 0.4, 2.95, 3.4, 0, 0.5, C.greyB);
    b(-0.37, 0.37, 3.5, 4.2, 0, 0.68);
    b(-0.62, -0.5, 2, 3.6, -2.3, 0.05, C.greyB); // wing on the side of the passage
  }
}

const build = (L) =>
  layered(
    outward((out) => {
      wings(out, L);
      block(out, L);
      pavilion(out, L);
      gate(out, L);
    }),
    { over: ['roof', 'brick', 'render', 'stone', 'marble', 'trim', 'glass'], grade: 0 },
  );

export const buildCloseup = build(3);
export const buildStreet = build(2);
export const buildDistrict = build(1);
export const buildSkyline = build(0);
