/**
 * Usina do Gasômetro, Porto Alegre: the 1928 power station on the quay and its concrete chimney.
 *
 * A three-storey wing with a pediment looks at the river; behind it stands the tall boiler hall
 * with a stepped gable, a windowed monitor along its ridge and a higher block at the east end.
 * Local +Z is the west front on the quay, +X runs south to the chimney, y 0 is the quay.
 */
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  base: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.88, metallic: 0 },
  stack: { graph: 'concrete_boardformed', slot: 'trim', roughness: 0.88, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.8, metallic: 0.08 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'steel-framed windows',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.04,
  },
};
const plaster = rgb('d99f74'),
  panel = rgb('c98660'),
  pale = rgb('e8c39a'),
  cream = rgb('eedcbc'),
  plinth = rgb('b09a86'),
  sheet = rgb('8a7f74'),
  flat = rgb('79746c'),
  pane = rgb('46545a'),
  bar = rgb('9aa0a0'),
  concrete = rgb('a3917d'),
  concreteDark = rgb('7f705f');

/** Plan of the mapped outline: half width, west front, line of the tall gable, east end. */
const W = 18.1,
  WEST = 39.8,
  GABLE = 15.9,
  EAST = -39.8;
const FOOT = -3.2;
const WING = 14.9,
  EAVE = 19.5,
  STEP = 25.3,
  SHOULDER = 28.6,
  PEAK = 32.5,
  /** Half width of the raised middle that carries the monitor. */
  MID = 6.2;

const west = facade([0, WEST], [1, 0]),
  south = facade([W, 0], [0, -1]),
  north = facade([-W, 0], [0, 1]),
  gable = facade([0, GABLE], [1, 0]),
  east = facade([0, EAST], [-1, 0]);

/** Steel window in a darker panel, with its glazing bars close up. */
function win(out, F, u, y0, w, h, rank, d = 0.05) {
  const at = (a, b, e) => F.P(u + a, y0 + b, e),
    q = (slot, a, b, A, B, e, c) => quad4(out, slot, at(a, b, e), at(A, b, e), at(A, B, e), at(a, B, e), c);
  q('glass', -w / 2, 0, w / 2, h, d, pane);
  if (rank < 2) return;
  const rows = Math.max(2, Math.round(h / 0.85));
  for (let i = 1; i < rows; i++) q('trim', -w / 2, (h * i) / rows - 0.03, w / 2, (h * i) / rows + 0.03, d + 0.05, bar);
  for (const t of [-0.17, 0.17]) q('trim', t * w - 0.03, 0, t * w + 0.03, h, d + 0.09, bar);
  fbox(out, 'trim', F, u - w / 2 - 0.12, u + w / 2 + 0.12, y0 - 0.2, y0, 0, 0.22, cream);
}
const strip = (out, slot, F, a, b, y0, y1, d, color) =>
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);

const LETTERS = {
  U: ['0,1,1,7', '4,1,5,7', '1,0,4,1'],
  S: ['0,6,5,7', '0,4,1,6', '0,3,5,4', '4,1,5,3', '0,0,5,1'],
  I: ['2,0,3,7'],
  N: ['0,0,1,7', '4,0,5,7', '1,4,2.5,6', '2.5,1,4,4'],
  A: ['0,0,1,6', '4,0,5,6', '1,6,4,7', '1,3,4,4'],
  C: ['0,1,1,6', '1,6,5,7', '1,0,5,1'],
  E: ['0,0,1,7', '1,6,5,7', '1,3,4,4', '1,0,5,1'],
};
function lettering(out, text, y, height) {
  const s = height / 7,
    pitch = 6.6 * s,
    start = (-pitch * text.length) / 2 + 0.8 * s;
  [...text].forEach((c, i) => {
    for (const stroke of LETTERS[c]) {
      const [a, b, A, B] = stroke.split(',').map(Number);
      strip(out, 'trim', west, start + i * pitch + a * s, start + i * pitch + A * s, y + b * s, y + B * s, 0.42, cream);
    }
  });
}

/** Three-storey wing on the quay. */
function wing(out, rank) {
  abox(out, 'base', [-W - 0.12, FOOT, GABLE - 0.5], [W + 0.12, 0.7, WEST + 0.12], plinth, { bottom: false });
  abox(out, 'wall', [-W, 0.7, GABLE - 0.4], [W, WING - 0.9, WEST], plaster, { bottom: false });
  abox(out, 'trim', [-W - 0.35, WING - 1, GABLE], [W + 0.35, WING - 0.55, WEST + 0.35], pale);
  abox(out, 'wall', [-W, WING - 0.55, GABLE], [W, WING, WEST], pale);
  quad4(out, 'roof', [-W + 0.4, WING + 0.05, WEST - 0.4], [W - 0.4, WING + 0.05, WEST - 0.4], [W - 0.4, WING + 0.05, GABLE], [-W + 0.4, WING + 0.05, GABLE], flat);
  // River front: a middle bay with the pediment and three window bays either side.
  const rows = [
    [1.5, 3],
    [6.4, 2.6],
    [10.6, 2.5],
  ];
  fan(
    out,
    'wall',
    [west.P(-3.2, 0.7, 0.3), west.P(3.2, 0.7, 0.3), west.P(3.2, 15.6, 0.3), west.P(0, 17.1, 0.3), west.P(-3.2, 15.6, 0.3)],
    panel,
  );
  for (const s of [-1, 1]) {
    // Raked cornice of the pediment, returning along the middle bay's sides.
    const a = [s * 4.4, 15],
      b = [0, 17.6];
    fbox(out, 'trim', west, Math.min(s * 3.05, s * 3.5), Math.max(s * 3.05, s * 3.5), 0.7, 15.4, 0, 0.5, pale);
    const q = [west.P(a[0], a[1] - 0.45, 0.6), west.P(b[0], b[1] - 0.5, 0.6), west.P(b[0], b[1], 0.6), west.P(a[0], a[1], 0.6)];
    quad4(out, 'trim', ...(s < 0 ? q : [q[1], q[0], q[3], q[2]]), cream);
    const back = [west.P(a[0], a[1], -0.6), west.P(b[0], b[1], -0.6)];
    quad4(out, 'trim', ...(s < 0 ? [q[3], q[2], back[1], back[0]] : [q[2], q[3], back[0], back[1]]), cream);
    if (rank > 0) quad4(out, 'wall', ...(s < 0 ? [back[0], back[1], west.P(0, WING, -0.6), west.P(a[0], WING, -0.6)] : [back[1], back[0], west.P(a[0], WING, -0.6), west.P(0, WING, -0.6)]), panel);
  }
  for (const s of [-1, 1]) {
    for (const u of [6, 9.5, 13]) {
      strip(out, 'wall', west, s * u - 1.1, s * u + 1.1, 0.75, 13.6, 0.03, panel);
      if (rank === 0) {
        win(out, west, s * u, 1.5, 1.6, 11.6, 0, 0.08);
        continue;
      }
      for (const [y, h] of rows) win(out, west, s * u, y, 1.65, h, rank, 0.08);
    }
    if (rank > 0) strip(out, 'wall', west, s * 16.1 - 0.5, s * 16.1 + 0.5, 1.6, 12.8, 0.03, panel);
  }
  if (rank > 0) {
    for (const s of [-1, 1]) for (const [y, h] of rows.slice(0, 2)) win(out, west, s * 1.65, y, 1.6, h, rank, 0.36);
    // Round window of the pediment.
    const ring = (r, d, slot, color) => {
      const n = rank === 2 ? 20 : 10;
      fan(out, slot, Array.from({ length: n }, (_, i) => west.P(r * Math.cos((2 * Math.PI * i) / n), 14.6 + r * Math.sin((2 * Math.PI * i) / n), d)), color);
    };
    ring(0.95, 0.4, 'trim', cream);
    ring(0.55, 0.46, 'glass', pane);
    strip(out, 'trim', west, -3.05, 3.05, 9.7, 10.05, 0.4, cream);
  }
  if (rank === 2) {
    lettering(out, 'USINA', 12.3, 0.75);
    lettering(out, 'CEEE', 10.8, 1);
  }
  // Sides: two window bays by the river, then the lower hall's arched windows under a small gable.
  for (const F of [north, south]) {
    const z = (v) => (F === north ? v : -v);
    for (const at of [37, 33.2]) {
      strip(out, 'wall', F, z(at) - 1.1, z(at) + 1.1, 0.75, 13.6, 0.03, panel);
      if (rank === 0) win(out, F, z(at), 1.5, 1.6, 11.6, 0, 0.08);
      else for (const [y, h] of rows) win(out, F, z(at), y, 1.5, h, rank, 0.08);
    }
    fbox(out, 'trim', F, z(30.6) - 0.35, z(30.6) + 0.35, 0.7, WING - 1, 0, 0.35, pale);
    for (const at of [27.4, 23.4, 19.4])
      if (rank === 0) win(out, F, z(at), 5, 1.9, 6, 0);
      else
        opening(out, F, z(at), 5, 2.1, 6.4, {
          head: 'round',
          glassSlot: 'glass',
          frameSlot: 'trim',
          glass: pane,
          frame: cream,
          frameWidth: rank === 2 ? 0.25 : 0,
          mullions: rank === 2 ? 2 : 0,
          transoms: rank === 2 ? 4 : 0,
          mullionColor: bar,
        });
    if (rank > 0) {
      const p = (u, y, d) => F.P(z(23.4) + u, y, d);
      fan(out, 'wall', [p(-6.6, WING - 0.5, 0.4), p(6.6, WING - 0.5, 0.4), p(0, WING + 1.9, 0.4)], pale);
      fan(out, 'wall', [p(6.6, WING - 0.5, -0.4), p(-6.6, WING - 0.5, -0.4), p(0, WING + 1.9, -0.4)], pale);
      quad4(out, 'trim', p(-6.6, WING - 0.5, 0.4), p(0, WING + 1.9, 0.4), p(0, WING + 1.9, -0.4), p(-6.6, WING - 0.5, -0.4), cream);
      quad4(out, 'trim', p(0, WING + 1.9, 0.4), p(6.6, WING - 0.5, 0.4), p(6.6, WING - 0.5, -0.4), p(0, WING + 1.9, -0.4), cream);
    }
  }
}

/** Stepped gable wall in front of a facade frame: slopes, raised middle and its peak. */
function gableWall(out, F, low, rank, windows) {
  const line = [
    [-W, EAVE + 0.5],
    [-MID, STEP + 0.6],
    [-MID, SHOULDER],
    [0, PEAK],
    [MID, SHOULDER],
    [MID, STEP + 0.6],
    [W, EAVE + 0.5],
  ];
  const face = (d, turn) => {
    for (let i = 0; i < 3; i++) {
      const [a, b] = [
        [line[0], line[1]],
        [line[2], line[4]],
        [line[5], line[6]],
      ][i];
      const ring = i === 1 ? [[a[0], low], [b[0], low], b, line[3], a] : [[a[0], low], [b[0], low], b, a];
      const points = ring.map(([u, y]) => F.P(u, y, d));
      fan(out, 'wall', turn ? points.reverse() : points, panel);
    }
  };
  face(0.3, false);
  face(-0.4, true);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    quad4(out, 'trim', F.P(a[0], a[1], 0.45), F.P(b[0], b[1], 0.45), F.P(b[0], b[1], -0.45), F.P(a[0], a[1], -0.45), cream);
    if (rank === 0 || i === 1 || i === 4) continue;
    quad4(out, 'trim', F.P(a[0], a[1] - 0.45, 0.45), F.P(b[0], b[1] - 0.45, 0.45), F.P(b[0], b[1], 0.45), F.P(a[0], a[1], 0.45), cream);
  }
  for (const s of [-1, 1]) strip(out, 'trim', facade(F.P(s * W, 0, s * 0.45).filter((_, i) => i !== 1), [-s * F.normal[0], -s * F.normal[1]]), 0, 0.9, low, EAVE + 0.5, 0, pale);
  if (rank === 0) return;
  const top = (u) => (Math.abs(u) < MID ? STEP : EAVE + 0.5 + ((W - Math.abs(u)) * (STEP + 0.1 - EAVE)) / (W - MID)) - 0.2;
  for (const u of [-15, -7.7, -3.85, 0, 3.85, 7.7, 15]) fbox(out, 'trim', F, u - 0.24, u + 0.24, low, top(u), 0.3, 0.5, pale);
  fbox(out, 'trim', F, -MID, MID, STEP - 0.2, STEP + 0.15, 0.3, 0.55, pale);
  if (windows)
    for (const u of [-2.75, -1.45, 1.45, 2.75]) win(out, F, u, 26.6, 0.85, 1.25, rank > 1 ? 1 : rank, 0.36);
}

function hall(out, rank) {
  abox(out, 'base', [-W - 0.1, FOOT, EAST - 0.1], [W + 0.1, 0.7, GABLE], plinth, { bottom: false });
  abox(out, 'wall', [-W, 0.7, EAST], [W, EAVE - 0.7, GABLE], plaster, { bottom: false });
  abox(out, 'trim', [-W - 0.4, EAVE - 0.7, EAST], [W + 0.4, EAVE - 0.2, GABLE], pale);
  abox(out, 'wall', [-W, EAVE - 0.2, EAST], [W, EAVE, GABLE], pale);
  gableWall(out, gable, WING, rank, true);
  gableWall(out, east, EAVE, rank, false);
  // Roof slopes with their rooflight strips, the monitor and its roof.
  for (const s of [-1, 1]) {
    const at = (x, y, z) => [s * x, y, z],
      slope = (x0, x1, lift, slot, color) => {
        const y = (x) => EAVE + ((W - x) * (STEP - EAVE)) / (W - MID) + lift;
        const q = [at(x0, y(x0), GABLE - 0.4), at(x0, y(x0), EAST + 0.4), at(x1, y(x1), EAST + 0.4), at(x1, y(x1), GABLE - 0.4)];
        quad4(out, slot, ...(s > 0 ? q : q.reverse()), color);
      };
    slope(W, MID, 0, 'roof', sheet);
    if (rank > 0) slope(12.6, 10.2, 0.08, 'glass', rgb('8f9a9c'));
    const F = s > 0 ? facade([MID, 0], [0, -1]) : facade([-MID, 0], [0, 1]),
      u = (z) => (s > 0 ? -z : z),
      lo = Math.min(u(GABLE - 0.4), u(EAST + 0.4)),
      hi = Math.max(u(GABLE - 0.4), u(EAST + 0.4));
    strip(out, 'wall', F, lo, hi, STEP, 27.7, 0, plaster);
    if (rank === 0) strip(out, 'glass', F, lo + 5, hi - 5, 26.1, 27, 0.06, pane);
    else {
      const n = rank === 2 ? 11 : 6;
      for (let i = 0; i < n; i++) {
        const z = 11 - (i * 40) / (n - 1);
        for (const e of rank === 2 ? [-0.75, 0.75] : [0]) win(out, F, u(z) + e, 26, rank === 2 ? 1.1 : 2.6, 1.05, 1);
      }
      fbox(out, 'trim', F, lo, hi, 27.55, 27.85, 0, 0.3, pale);
    }
    const ridge = [at(MID + 0.2, 27.85, GABLE - 0.4), at(MID + 0.2, 27.85, EAST + 0.4), at(0, 28.7, EAST + 0.4), at(0, 28.7, GABLE - 0.4)];
    quad4(out, 'roof', ...(s > 0 ? ridge : ridge.reverse()), sheet);
  }
  // Raised ends of the monitor: a short one behind the west gable, a broad block at the east end.
  for (const [half, z0, z1, top] of [
    [MID, GABLE - 4.6, GABLE - 0.4, SHOULDER],
    [11.6, EAST + 0.4, EAST + 9.4, 31],
  ]) {
    abox(out, 'wall', [-half, EAVE + 1.5, z0], [half, top, z1], plaster, { bottom: false });
    abox(out, 'trim', [-half - 0.2, top, z0 - 0.2], [half + 0.2, top + 0.35, z1 + (z1 > 0 ? 0 : 0.2)], pale);
    if (rank > 0 && z1 < 0)
      for (const u of [-8.5, 0, 8.5]) win(out, facade([0, z1], [1, 0]), u, 27.9, 1.6, 1.5, 1);
    if (z1 < 0) {
      for (const s of [-1, 1]) {
        const x = [s * (half + 0.2), half * 0 + top + 0.36, z0 - 0.2],
          q = [x, [s * (half + 0.2), top + 0.36, z1 + 0.2], [0, top + 1.6, z1 + 0.2], [0, top + 1.6, z0 - 0.2]];
        quad4(out, 'roof', ...(s < 0 ? q : q.reverse()), sheet);
      }
      const p = (z) => [[-half - 0.2, top + 0.36, z], [half + 0.2, top + 0.36, z], [0, top + 1.6, z]];
      fan(out, 'wall', p(z1 + 0.2), pale);
      fan(out, 'wall', p(z0 - 0.2).reverse(), pale);
    }
  }
  // Long sides: twelve bays between pale piers, tall windows above and smaller ones below.
  const bays = 12,
    pitch = (GABLE - EAST) / bays;
  for (const F of [north, south])
    for (let i = 0; i < bays; i++) {
      const z = GABLE - (i + 0.5) * pitch,
        u = F === north ? z : -z;
      strip(out, 'wall', F, u - 1.45, u + 1.45, 4.4, EAVE - 1.6, 0.03, panel);
      if (rank === 0) {
        if (i % 2 === 0) strip(out, 'glass', F, u - 1.2 - (F === north ? pitch : 0), u + 1.2 + (F === north ? 0 : pitch), 10, 16.6, 0.07, pane);
        continue;
      }
      win(out, F, u, 10, 2.2, 6.6, rank, 0.08);
      win(out, F, u, 5.4, 2.2, 3.4, rank, 0.08);
      if (rank === 2) {
        const e = F === north ? z + pitch / 2 : -z - pitch / 2;
        fbox(out, 'trim', F, e - 0.32, e + 0.32, 0.7, EAVE - 0.8, 0, 0.22, pale);
      }
    }
  // East end above the annex.
  if (rank > 0)
    for (const u of [-14.5, -9.7, -4.9, 0, 4.9, 9.7, 14.5]) win(out, east, u, 13, 2, 4, rank, 0.08);
  // Two-storey annex towards the avenue.
  for (const [x0, x1, z0, z1] of [
    [-9.6, 10.5, -47.4, EAST],
    [-9.55, 1.7, -60.8, -47.4],
  ]) {
    abox(out, 'wall', [x0, FOOT, z0], [x1, 11, z1], plaster, { bottom: false });
    abox(out, 'trim', [x0 - 0.2, 11, z0 - 0.2], [x1 + 0.2, 11.4, z1], pale, { bottom: true });
    quad4(out, 'roof', [x0, 11.45, z1], [x1, 11.45, z1], [x1, 11.45, z0], [x0, 11.45, z0], flat);
  }
  if (rank > 0) {
    const E = facade([0, -60.8], [-1, 0]),
      N = facade([-9.6, 0], [0, 1]),
      S = facade([1.7, 0], [0, -1]),
      T = facade([10.5, 0], [0, -1]);
    for (const [y, h] of [
      [4.4, 2.2],
      [7.9, 2.2],
    ]) {
      for (const u of [-0.4, 3.9, 8.2]) win(out, E, u, y, 1.9, h, 1);
      for (const z of [-58, -54, -50, -46, -42]) win(out, N, z, y, 1.9, h, 1);
      for (const z of [58, 54, 50]) win(out, S, z, y, 1.9, h, 1);
      win(out, T, 43.6, y, 1.9, h, 1);
    }
  }
}

/** Tapering chimney on the lawn south of the hall, with its gallery near the top and a ladder. */
function chimney(out, rank) {
  const x = 33,
    z = -19.2,
    ground = 3,
    top = ground + 104,
    n = rank === 2 ? 32 : rank === 1 ? 16 : 8,
    r = (y) => 4 - (2.05 * Math.max(0, y - ground)) / 104;
  const levels = rank === 2 ? 12 : rank === 1 ? 4 : 1;
  loft(out, 'stack', [radialRing(FOOT, 4, 4, n, [x, z]), radialRing(ground, 4, 4, n, [x, z])], concrete, { cap: false });
  for (let i = 0; i < levels; i++) {
    const a = ground + (104 * i) / levels,
      b = ground + (104 * (i + 1)) / levels;
    loft(out, 'stack', [radialRing(a, r(a), r(a), n, [x, z]), radialRing(b, r(b), r(b), n, [x, z])], i % 2 ? rgb('9d8b77') : concrete, { cap: i === levels - 1 });
  }
  loft(
    out,
    'stack',
    [radialRing(top - 5, 2, 2, n, [x, z]), radialRing(top - 3.6, 2.85, 2.85, n, [x, z]), radialRing(top - 3, 2.85, 2.85, n, [x, z])],
    concreteDark,
  );
  if (rank > 0) loft(out, 'stack', [radialRing(top - 1, 2.25, 2.25, n, [x, z]), radialRing(top - 0.4, 2.25, 2.25, n, [x, z])], concreteDark);
  if (rank < 2) return;
  const F = facade([x, z], [-1, 0]);
  for (let i = 0; i < 24; i++) {
    const a = ground + 6 + i * 4,
      b = a + 4,
      d = r(b) + 0.35;
    fbox(out, 'stack', F, -0.3, 0.3, a, b - 0.2, r(a) - 0.2, d, concreteDark, { bottom: true });
  }
  fbox(out, 'trim', west, x - 0.9, x + 0.9, ground, ground + 6, z - WEST + 3.6, z - WEST + 4.05, rgb('8d9496'));
}
function station(out, rank) {
  wing(out, rank);
  hall(out, rank);
  chimney(out, rank);
}
export const buildMaster = layered(outward((out) => station(out, 2), { maxTriangles: 16000 }));
export const buildDistrict = layered(outward((out) => station(out, 1), { maxTriangles: 4000 }));
export const buildSkyline = layered(outward((out) => station(out, 0), { maxTriangles: 1000 }));
