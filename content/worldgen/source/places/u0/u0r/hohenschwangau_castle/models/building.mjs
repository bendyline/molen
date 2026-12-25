/**
 * Hohenschwangau Castle above the Alpsee (rebuilt 1833–37 by Domenico Quaglio for Crown Prince Maximilian on
 * the medieval walls of Schwanstein): the yellow main block with its battlements, tent roof and four towers,
 * round below and eight-sided above; the gate wing with its two slate-capped turrets; the Fürstenbau with its
 * tall round tower; the Kavaliersbau stepping down the hill under red tiles, with chimneys, a loggia and
 * pepper-pot turrets; the timber sheds and galleries on the north slope; and the battlemented terrace walls.
 *
 * Frame (footprint.json): +X runs northeast from the main block to the Fürstenbau, +Z southeast to the village.
 * Y = 0 is the court, 857.5 m. Plan, eaves, ridges and tower heights come from the open Bavarian LoD2 building
 * model and orthophoto, windows and trim from the photographs in reference-observations.json. `mass` turns roof
 * polygons into closed solids by dropping a wall from every edge no other roof polygon shares.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.86 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.7 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const OCHRE = rgb('e8cc8c'),
  OCHRE_DARK = rgb('cda963'),
  CORBEL = rgb('b58a4e'),
  TILE = rgb('a44d3a'),
  CAP = rgb('b3593f'),
  SLATE = rgb('56626b'),
  LEAD = rgb('4a4f55'),
  ZINC = rgb('8f979b'),
  FRAME = rgb('a5774c'),
  FRAME_PALE = rgb('d9c08a'), // casements of the timber galleries
  HOOD = rgb('96503a'),
  STONE = rgb('c9bda4'),
  TIMBER = rgb('5f4c3f'),
  GLASS = rgb('3c464f'),
  DARK = rgb('2b2724'),
  BLUE = rgb('7f98b2'),
  WHITE = rgb('ece8dc');

const pick = (detail, ...v) => v[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** Closed solid under roof polygons [[x, z, y], …]: roof faces, and a wall below every unshared edge. */
function mass(out, polys, base, { roof = TILE, slot = 'tile', wall = OCHRE, wallSlot = 'wall' } = {}) {
  const key = (p) => p.map((v) => v.toFixed(2)).join();
  const ups = polys.map((p) => {
    let a = 0;
    for (let i = 0; i < p.length; i++) a += p[i][0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * p[i][1];
    return a > 0 ? p.slice().reverse() : p;
  });
  const edges = new Set(ups.flatMap((p) => p.map((q, i) => `${key(q)}|${key(p[(i + 1) % p.length])}`)));
  const at = ([x, z, y]) => [x, y, z];
  for (const p of ups) {
    for (let i = 1; i + 1 < p.length; i++) tri(out, slot, at(p[0]), at(p[i]), at(p[i + 1]), roof);
    for (let i = 0; i < p.length; i++) {
      const a = p[i],
        b = p[(i + 1) % p.length];
      if (edges.has(`${key(b)}|${key(a)}`)) continue;
      quad4(out, wallSlot, [a[0], base, a[1]], [b[0], base, b[1]], at(b), at(a), wall);
    }
  }
}

/** Window with a segmental hood: glass, timber frame, sill and brown hood mould. */
function win(out, F, u, y, w, h, detail, { hood = true, sash = GLASS, lancet = false, frame = FRAME } = {}) {
  const d = pick(detail, 0.12, 0.14, 0.12, 0.1);
  if (detail < 2) return flat(out, 'glass', F, u - w / 2, u + w / 2, y, y + h, d, GLASS);
  const rise = lancet ? w * 0.9 : w * 0.16;
  const head = lancet ? pointedArch(w / 2, rise, 2) : [[-w / 2, 0], [0, rise], [w / 2, 0]];
  const ring = [[u - w / 2, y], [u + w / 2, y], ...head.slice().reverse().map(([a, b]) => [u + a, y + h - rise + b])];
  const grow = 0.16;
  fan(out, 'trim', ring.map(([a, b]) => F.P(u + (a - u) * (1 + (2 * grow) / w), b <= y ? y - 0.05 : b + grow, 0.05)), lancet ? STONE : frame);
  fan(out, 'glass', ring.map(([a, b]) => F.P(a, b, d)), sash);
  flat(out, 'trim', F, u - w / 2 - 0.3, u + w / 2 + 0.3, y - 0.28, y - 0.02, 0.12, LEAD);
  if (detail < 3) return;
  fbox(out, 'trim', F, u - 0.05, u + 0.05, y, y + h - rise * 0.6, d, d + 0.06, frame, { bottom: true });
  fbox(out, 'trim', F, u - w / 2, u + w / 2, y + h * 0.62, y + h * 0.62 + 0.09, d, d + 0.06, frame, { bottom: true });
  if (!hood) return;
  const W = w / 2 + 0.42,
    top = y + h + 0.3;
  for (const [a, b, p, q] of [[-W, 0, top, top + 0.24], [0, W, top + 0.24, top]])
    quad4(out, 'trim', F.P(u + a, p - 0.16, 0.14), F.P(u + b, q - 0.16, 0.14), F.P(u + b, q + 0.04, 0.14), F.P(u + a, p + 0.04, 0.14), HOOD);
  for (const s of [-1, 1]) flat(out, 'trim', F, u + s * W - 0.08, u + s * W + 0.08, y + h - 0.25, top, 0.14, HOOD);
}

/** Battlements on a wall top: corbel frieze, merlons with tiled caps. */
function battle(out, F, u0, u1, y, detail, { h = 1.15, w = 0.9, pitch = 1.7, t = 0.5, d = 0.14, frieze = true } = {}) {
  if (detail === 0 || (detail === 1 && t < 0.7 && !frieze)) return;
  const L = u1 - u0,
    n = Math.max(1, Math.round(L / (detail === 1 ? pitch * 2.6 : pitch))),
    s = L / n,
    m = detail === 1 ? w * 2 : w;
  if (frieze && detail > 1) fbox(out, 'wall', F, u0, u1, y - 0.55, y, -t, d, OCHRE, { bottom: true });
  if (detail > 1) flat(out, 'tile', F, u0, u1, y - 0.14, y + 0.02, d + 0.06, CAP);
  for (let i = 0; i < n; i++) {
    const c = u0 + s * (i + 0.5);
    fbox(out, 'wall', F, c - m / 2, c + m / 2, y - 0.02, y + h, -t, d, OCHRE);
    if (detail > 1) fbox(out, 'tile', F, c - m / 2 - 0.1, c + m / 2 + 0.1, y + h, y + h + 0.2, -t - 0.1, d + 0.12, CAP, { bottom: true });
    if (frieze && detail === 3) {
      const g = c + s / 2;
      if (g < u1 - 0.2) tri(out, 'trim', F.P(g - 0.3, y - 0.95, 0.08), F.P(g + 0.3, y - 0.95, 0.08), F.P(g, y - 0.55, 0.08), CORBEL);
    }
  }
}

const ringAt = (c, r, n, rot) =>
  outwardRing(Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(rot + (i / n) * Math.PI * 2), c[1] + r * Math.sin(rot + (i / n) * Math.PI * 2)]));

/** A castle tower: round foot to `yS`, eight-sided shaft, corbelled battlements at `top`. */
function castleTower(out, c, rFoot, yS, r, top, detail, { base = -4, rot = Math.PI / 8, windows = [], away = null } = {}) {
  const n = pick(detail, 6, 8, 16, 28),
    o = pick(detail, 4, 8, 8, 8),
    R = r + 0.42;
  if (yS > base) {
    lathe(out, 'wall', c, [[base, rFoot + 0.1, rFoot + 0.1], [yS, rFoot, rFoot]], n, OCHRE);
    if (detail > 0) lathe(out, 'slate', c, [[yS - 0.12, rFoot + 0.18, rFoot + 0.18], [yS + 0.1, rFoot + 0.18, rFoot + 0.18], [yS + 0.6, r, r]], n, LEAD, { capBottom: true });
  }
  if (detail === 0) return lathe(out, 'wall', c, [[yS, r, r], [top - 2.2, r, r], [top - 2.1, R, R], [top, R, R]], o, OCHRE, { rotation: rot });
  lathe(out, 'wall', c, [[yS, r, r], [top - 3.1, r, r], [top - 2.5, R, R], [top - 1.1, R, R]], o, OCHRE, { rotation: rot, capTop: detail === 1 });
  const ring = ringAt(c, R, 8, rot),
    shaft = ringAt(c, r, 8, rot),
    inner = ringAt(c, R - 0.45, 8, rot);
  if (detail > 1) {
    fan(out, 'slate', inner.map(([x, z]) => [x, top - 1.9, z]), LEAD);
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8,
        up = (p, y) => [p[0], y, p[1]];
      quad4(out, 'wall', up(inner[j], top - 1.9), up(inner[i], top - 1.9), up(inner[i], top - 1.1), up(inner[j], top - 1.1), OCHRE_DARK);
      quad4(out, 'tile', up(ring[i], top - 1.1), up(ring[j], top - 1.1), up(inner[j], top - 1.1), up(inner[i], top - 1.1), CAP);
    }
  }
  for (let i = 0; i < 8; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 8]),
      m = F.length / 2,
      w = F.length * 0.3;
    fbox(out, 'wall', F, m - w, m + w, top - 1.12, top - 0.2, -0.45, 0, OCHRE);
    if (detail > 1) fbox(out, 'tile', F, m - w - 0.1, m + w + 0.1, top - 0.2, top, -0.55, 0.1, CAP, { bottom: true });
    if (detail === 3)
      for (const k of [0.17, 0.5, 0.83]) {
        const u = F.length * k,
          g = F.length * 0.13;
        fan(out, 'trim', [[u - g, top - 2.45], [u + g, top - 2.45], [u + g * 0.6, top - 2.1], [u, top - 1.95], [u - g * 0.6, top - 2.1]].map(([a, y]) => F.P(a, y, 0.06)), CORBEL);
      }
    const S = wallFace(shaft[i], shaft[(i + 1) % 8]);
    if (away && S.normal[0] * away[0] + S.normal[1] * away[1] < -0.35) continue;
    if (i % 2) continue;
    for (const [y, w2, h] of windows) win(out, S, S.length / 2, y, Math.min(w2, S.length * 0.6), h, detail, { hood: true, sash: h > 2 ? BLUE : GLASS });
  }
}

const cone = (out, c, r, y, Y, detail, slot = 'slate', color = SLATE) =>
  lathe(out, slot, c, [[y, r, r], [y + (Y - y) * 0.3, r * 0.6, r * 0.6], [Y, 0, 0]], pick(detail, 4, 6, 8, 12), color, { capBottom: true });

// ------------------------------------------------------------------------------------- main block

const MAIN = outwardRing([
  [-10.8, -6.4],
  [-9.9, -2.2],
  [-11.3, -1],
  [-11.7, 0.6],
  [-11.2, 2.2],
  [-9.3, 3.3],
  [-8.8, 6.2],
  [-6.4, 7.3],
  [9.2, 8.5],
  [12.2, 6.4],
  [12.3, 2.3],
  [8.5, -5.8],
  [5.9, -8.9],
  [2, -13.6],
  [-1.8, -13.9],
  [-2.9, -12.6],
  [-3.4, -11.2],
  [-9.6, -8.8],
]);
const TOP = 21.7;
const LEVELS = [
  [2.4, 0.9, 1.3],
  [6.6, 1.25, 2.6],
  [12.2, 1.25, 2.3],
  [17.4, 0.95, 1.3],
];

function mainBlock(out, detail) {
  extrude(out, 'wall', MAIN, -4, TOP, OCHRE, { topSlot: 'slate', topColor: LEAD });
  // Tent roof behind the battlements.
  const c = [0.4, -1.2];
  const inner = MAIN.map(([x, z]) => [c[0] + (x - c[0]) * 0.8, c[1] + (z - c[1]) * 0.8]);
  const a = [-2.7, 26.8, -1.2],
    b = [4.4, 26.8, -0.6];
  const near = (p) => (p[0] < 0.8 ? a : b);
  for (let i = 0; i < inner.length; i++) {
    const p = inner[i],
      q = inner[(i + 1) % inner.length];
    const P = [p[0], TOP - 0.05, p[1]],
      Q = [q[0], TOP - 0.05, q[1]];
    tri(out, 'slate', P, Q, near(q), SLATE);
    if (near(p) !== near(q)) tri(out, 'slate', P, near(q), near(p), SLATE);
  }
  if (detail > 0) {
    // Chimneys and the swan's pedestal.
    for (const [x, z] of [[-4, -5.4], [-4.6, -0.6], [3.3, -1.6]]) {
      abox(out, 'wall', [x - 0.7, 22.5, z - 0.9], [x + 0.7, 27.4, z + 0.9], OCHRE, { bottom: false });
      abox(out, 'tile', [x - 0.85, 27.4, z - 1.05], [x + 0.85, 27.9, z + 1.05], CAP);
    }
    abox(out, 'slate', [-1.4, 25, -1.8], [0, 28.2, -0.4], LEAD, { bottom: false });
    if (detail > 1) lathe(out, 'trim', [-0.7, -1.1], [[28.1, 0.3, 0.3], [28.8, 0.55, 0.4], [29.3, 0.2, 0.2], [30.2, 0, 0]], 6, STONE);
  }
  for (let i = 0; i < MAIN.length; i++) {
    const F = wallFace(MAIN[i], MAIN[(i + 1) % MAIN.length]);
    if (F.length > 1.4) battle(out, F, 0, F.length, TOP, detail, { w: 0.85, pitch: 1.65 });
  }
  if (detail === 0) return;
  const column = (F, u, levels = [0, 1, 2, 3]) => {
    for (const k of levels) win(out, F, u, LEVELS[k][0], LEVELS[k][1], LEVELS[k][2], detail, { sash: k === 1 || k === 2 ? BLUE : GLASS });
  };
  const face = wallFace;
  // South front over the village: loggia, balcony and the great window of the Hall of Heroes.
  const S = face([-6.4, 7.3], [9.2, 8.5]);
  for (const u of [1, 11.6, 14.1]) column(S, u);
  const m = 6.9;
  flat(out, 'glass', S, m - 2, m + 2, 0.4, 4.6, 0.12, DARK);
  if (detail > 1) for (const u of [-2.3, -0.75, 0.75, 2.3]) lathe(out, 'trim', [S.P(m + u, 0, 1)[0], S.P(m + u, 0, 1)[2]], [[0, 0.24, 0.24], [4.8, 0.2, 0.2]], detail === 3 ? 8 : 5, STONE);
  fbox(out, 'trim', S, m - 2.8, m + 2.8, 4.8, 5.4, 0, 1.4, STONE, { bottom: true });
  fbox(out, 'trim', S, m - 2.8, m + 2.8, 5.4, 6.4, 1.25, 1.4, STONE);
  for (const u of [-2.72, 2.72]) fbox(out, 'trim', S, m + u - 0.08, m + u + 0.08, 5.4, 6.4, 0, 1.3, STONE);
  if (detail === 3) for (let i = 0; i < 7; i++) flat(out, 'glass', S, m - 2.5 + i * 0.75, m - 2 + i * 0.75, 5.65, 6.2, 1.46, DARK);
  for (const u of [-1.6, 0, 1.6]) win(out, S, m + u, 6.6, 1.2, u ? 2.6 : 3.2, detail, { hood: !u, sash: BLUE });
  win(out, S, m, 12.2, 4.2, 2.5, detail, { sash: BLUE });
  for (const u of [-1.5, 0, 1.5]) win(out, S, m + u, 17.4, 0.8, 1.2, detail, { hood: false });
  // Lake side: one window each side of the five-sided bay, and the bay itself.
  column(face([-10.8, -6.4], [-9.9, -2.2]), 2.6);
  column(face([-9.3, 3.3], [-8.8, 6.2]), 1);
  for (const [p, q] of [[[-9.9, -2.2], [-11.3, -1]], [[-11.3, -1], [-11.7, 0.6]], [[-11.7, 0.6], [-11.2, 2.2]], [[-11.2, 2.2], [-9.3, 3.3]]]) {
    const F = face(p, q);
    column(F, F.length / 2, detail > 1 ? [0, 1, 2, 3] : [1, 2]);
  }
  // Court side with its balcony.
  const E = face([12.3, 2.3], [8.5, -5.8]);
  for (const u of [1.6, 4.9, 6.9]) column(E, u, [1, 2, 3]);
  balcony(out, E, 5.9, 11.2, 2, detail);
  column(face([8.5, -5.8], [5.9, -8.9]), 1.6, [1, 2, 3]);
  // Gate side.
  const N = face([-3.4, -11.2], [-9.6, -8.8]);
  for (const u of [1.7, 4.3]) win(out, N, u, 17.4, 0.9, 1.2, detail);
  win(out, N, 3, 7, 1.25, 2.4, detail, { sash: BLUE });
  win(out, N, 3, 12, 1.25, 2.3, detail, { sash: BLUE });
  win(out, N, 1.6, 1.4, 0.8, 1.9, detail, { lancet: true });
  balcony(out, N, 3, 11.4, 1.5, detail);
  const G = face([2, -13.6], [-1.8, -13.9]);
  win(out, G, 1.6, 17.4, 0.9, 1.2, detail);
  win(out, G, 1.6, 13.4, 1.1, 2, detail);
  win(out, face([-2.9, -12.6], [-3.4, -11.2]), 0.75, 12.2, 0.8, 2, detail);
  win(out, face([-1.8, -13.9], [-2.9, -12.6]), 0.8, 7, 1, 2.4, detail);
}

function balcony(out, F, u, y, half, detail) {
  if (detail < 1) return;
  fbox(out, 'trim', F, u - half, u + half, y - 0.4, y, 0, 1, STONE, { bottom: true });
  fbox(out, 'trim', F, u - half, u + half, y, y + 0.95, 0.86, 1, STONE);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    fbox(out, 'trim', F, u + s * (half - 0.07) - 0.07, u + s * (half - 0.07) + 0.07, y, y + 0.95, 0, 0.9, STONE);
    fbox(out, 'trim', F, u + s * half * 0.7 - 0.14, u + s * half * 0.7 + 0.14, y - 1.1, y - 0.4, 0, 0.55, STONE, { bottom: true });
  }
  const n = Math.round(half * 2.6);
  for (let i = 0; i < n; i++) flat(out, 'glass', F, u - half + 0.2 + (i * (2 * half - 0.4)) / n, u - half + 0.2 + ((i + 0.66) * (2 * half - 0.4)) / n, y + 0.2, y + 0.75, 1.06, DARK);
}

function mainTowers(out, detail) {
  const up = [[12, 0.95, 2.1], [7.6, 1.05, 2.4], [17.4, 0.75, 1.2]];
  castleTower(out, [-12.3, -7.9], 3.05, 6.4, 2.65, 26.7, detail, { windows: up, away: [-1, -0.4] });
  castleTower(out, [-9, 7.8], 2.75, 8, 2.4, 27.2, detail, { windows: [[12.6, 0.95, 2.1], [9.2, 0.95, 2.1], [17.6, 0.75, 1.2]], away: [-0.8, 0.7] });
  castleTower(out, [12, 9], 3.05, 5.2, 2.7, 26.7, detail, { windows: up, away: [0.6, 0.8] });
  castleTower(out, [4.2, -11.4], 2.7, -4, 2.6, 26, detail, { windows: [[17.4, 0.75, 1.2]], away: [0.5, -0.8] });
  if (detail < 1) return;
  beam(out, 'wood', [-9, 25.4, 7.8], [-9, 34, 7.8], 0.14, 0.14, rgb('d8d8d8'));
  if (detail > 1) {
    const P = (t, y) => [-9 - 1.7 * t, y - 0.5 * t, 7.8 + 0.5 * t];
    quad4(out, 'trim', P(0, 32.4), P(1, 32.4), P(1, 33), P(0, 33), BLUE);
    quad4(out, 'trim', P(0, 33), P(1, 33), P(1, 33.7), P(0, 33.7), WHITE);
    // Bavarian arms painted on the court tower.
    const s = ringAt([12, 9], 2.7, 8, Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const F = wallFace(s[i], s[(i + 1) % 8]);
      if (F.normal[0] < 0.65 || F.normal[1] > -0.2) continue;
      flat(out, 'trim', F, F.length / 2 - 0.75, F.length / 2 + 0.75, 14.9, 16.7, 0.06, HOOD);
      flat(out, 'trim', F, F.length / 2 - 0.45, F.length / 2 + 0.45, 15.1, 16.3, 0.12, BLUE);
    }
  }
  for (const [c, r, y, a] of [[[-9, 7.8], 2.4, 12.1, [-0.38, 0.92]], [[-12.3, -7.9], 2.65, 11.5, [-0.92, -0.38]]]) {
    const F = facade([c[0] + a[0] * r * 0.93, c[1] + a[1] * r * 0.93], [a[1], -a[0]]);
    balcony(out, F, 0, y, 1.05, detail);
  }
}

// ------------------------------------------------------------------------------------- gate wing, chapel terrace, court walls

/** Gate opening [middle, half width, springing height, rise] in a wall face, as arch points [u, y]. */
const gateArch = ([m, half, spring, rise], detail) =>
  roundArch(1, pick(detail, 2, 4, 6, 10)).map(([a, y]) => [m + a * half, spring + y * rise]);

/** Wall of a face from y0 to y1 with a gate opening down to its foot, and a stone border round the opening. */
function gateWall(out, F, gate, y0, y1, foot, detail) {
  const arch = gateArch(gate, detail),
    [m, half, spring] = gate;
  flat(out, 'wall', F, 0, arch[0][0], y0, y1, 0, OCHRE);
  flat(out, 'wall', F, arch.at(-1)[0], F.length, y0, y1, 0, OCHRE);
  const line = [[m - half, foot], ...arch, [m + half, foot]],
    wide = line.map(([u, y]) => [m + (u - m) * 1.17, y <= spring ? y : y + 0.22]);
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, d] = [line[i], line[i + 1], wide[i + 1], wide[i]];
    if (b[0] > a[0]) quad4(out, 'wall', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], y1, 0), F.P(a[0], y1, 0), OCHRE);
    quad4(out, 'trim', F.P(a[0], a[1], 0.06), F.P(b[0], b[1], 0.06), F.P(c[0], c[1], 0.06), F.P(d[0], d[1], 0.06), STONE);
  }
}

function gateWing(out, detail) {
  const ring = outwardRing([[0.1, -22.9], [8.9, -21], [7.8, -15.5], [6.4, -9.5], [-1.4, -13.2], [-1.2, -16.2]]);
  const top = 11.5;
  // The castle road runs through the wing: from the west gate up into the forecourt.
  const west = [2.1, 1.4, -1.75, 0.95],
    east = [3.45, 1.4, -1.15, 0.95];
  if (detail < 2) extrude(out, 'wall', ring, -12, top, OCHRE, { topSlot: 'slate', topColor: ZINC });
  else {
    fan(out, 'slate', ring.map(([x, z]) => [x, top, z]), ZINC);
    const sides = ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));
    const near = (F, [x, z]) => Math.hypot(F.P(0, 0, 0)[0] - x, F.P(0, 0, 0)[2] - z) < 0.01;
    const Fw = sides.find((F) => near(F, [0.1, -22.9])),
      Fe = sides.find((F) => near(F, [7.8, -15.5]));
    for (const F of sides) {
      if (F === Fw) gateWall(out, F, west, -12, top, -6.5, detail);
      else if (F === Fe) gateWall(out, F, east, -12, top, -6.5, detail);
      else flat(out, 'wall', F, 0, F.length, -12, top, 0, OCHRE);
    }
    const a = [[west[0] - west[1], -12], ...gateArch(west, detail), [west[0] + west[1], -12]].map(([u, y]) => Fw.P(u, y, 0)),
      b = [[east[0] - east[1], -12], ...gateArch(east, detail), [east[0] + east[1], -12]].map(([u, y]) => Fe.P(u, y, 0)).reverse();
    for (let i = 0; i + 1 < a.length; i++) quad4(out, 'wall', b[i], b[i + 1], a[i + 1], a[i], OCHRE);
  }
  extrude(out, 'wall', [[1.8, -13], [2.2, -16.1], [7.6, -15.2], [6.6, -10.6]], top - 0.5, 14.7, OCHRE, { topSlot: 'slate', topColor: LEAD });
  const W = wallFace([0.1, -22.9], [-1.2, -16.2]),
    E = wallFace([7.8, -15.5], [8.9, -21]),
    N = wallFace([8.9, -21], [0.1, -22.9]);
  if (detail > 0) {
    for (const F of [W, E, N]) {
      fbox(out, 'trim', F, 0, F.length, top - 0.05, top + 1, -0.35, 0.12, STONE, { bottom: true });
      if (detail === 3) for (let i = 0; i < Math.round(F.length / 0.7); i++) flat(out, 'glass', F, i * 0.7 + 0.12, i * 0.7 + 0.55, top + 0.25, top + 0.8, 0.18, DARK);
    }
    for (const u of [2.4, 5.2]) {
      win(out, W, u, 7.6, 1.1, 1.9, detail);
      win(out, W, u, 4.2, 1.1, 2.1, detail);
    }
    for (const u of [1.2, 3.6]) for (const y of [7.6, 4.2, 1.2]) win(out, E, u, y, 1, 1.8, detail);
    for (const u of [2.5, 6.4]) for (const y of [7.6, 4.2]) win(out, N, u, y, 1, 1.8, detail);
    if (detail === 1)
      for (const [F, gate] of [[W, west], [E, east]])
        fan(out, 'glass', [[gate[0] - gate[1], -6.5], [gate[0] + gate[1], -6.5], ...gateArch(gate, detail).reverse()].map(([u, y]) => F.P(u, y, 0.13)), DARK);
    if (detail > 1) {
      // Over the gate a mullioned window between two stone knights, the arms of Hohenschwangau above it.
      const m = west[0];
      win(out, W, m, -0.35, 1.6, 2.15, detail, { hood: false, frame: STONE });
      flat(out, 'trim', W, m - 0.95, m + 0.95, 2.05, 3.75, 0.06, HOOD);
      flat(out, 'trim', W, m - 0.55, m + 0.55, 2.3, 3.5, 0.12, BLUE);
      for (const u of [m - 1.2, m + 1.2]) {
        const [x, , z] = W.P(u, 0, 0.3);
        abox(out, 'trim', [x - 0.34, -0.35, z - 0.34], [x + 0.34, 0.05, z + 0.34], STONE);
        lathe(out, 'trim', [x, z], [[0.05, 0.22, 0.22], [1.5, 0.34, 0.3], [2.1, 0.16, 0.16], [2.6, 0.18, 0.18], [2.85, 0, 0]], 6, STONE);
      }
    }
  }
  for (const c of [[0.6, -22.1], [8.1, -20.8]]) {
    lathe(out, 'wall', c, [[5.5, 0.15, 0.15], [7, 0.95, 0.95], [15.6, 0.95, 0.95], [16, 1.15, 1.15], [16.6, 1.15, 1.15]], pick(detail, 4, 6, 8, 8), OCHRE, { rotation: Math.PI / 8 });
    cone(out, c, 1.3, 16.5, 20.2, detail);
    if (detail > 1) {
      const s = ringAt(c, 0.95, 8, Math.PI / 8);
      for (let i = 0; i < 8; i += 2) {
        const F = wallFace(s[i], s[(i + 1) % 8]);
        win(out, F, F.length / 2, 13.2, 0.35, 1.4, 2, { hood: false });
      }
    }
  }
  // Chapel terrace and the stair to the portal.
  const chapel = outwardRing([[7.4, -15], [13.5, -14.7], [18.9, -12.2], [12.8, -7.8], [9.2, -5.3], [5.4, -9]]);
  extrude(out, 'wall', chapel, -8, 6.2, OCHRE, { topSlot: 'slate', topColor: rgb('b9b2a2') });
  if (detail > 0) {
    const F = wallFace([12.8, -7.8], [18.9, -12.2]),
      P = wallFace([9.2, -5.3], [12.8, -7.8]);
    for (const u of [1.8, 5.2]) win(out, F, u, 2.2, 1, 2, detail, { lancet: true });
    // Pointed portal at the foot of the stair tower.
    const o = [[1.1, 0.2], [3.3, 0.2], ...pointedArch(1.1, 1.6, pick(detail, 1, 2, 3, 6)).reverse().map(([a, y]) => [2.2 + a, 2.6 + y])];
    if (detail > 1) fan(out, 'trim', o.map(([a, y]) => P.P(2.2 + (a - 2.2) * 1.3, y > 1 ? y + 0.5 : y, 0.06)), STONE);
    fan(out, 'glass', o.map(([a, y]) => P.P(a, y, 0.13)), DARK);
    for (let i = 0; i < chapel.length; i++) {
      const G = wallFace(chapel[i], chapel[(i + 1) % chapel.length]);
      if (G.normal[0] < 0.2 && G.normal[1] < 0.2 && G.origin[0] < 13) continue;
      fbox(out, 'trim', G, 0, G.length, 6.2, 7, -0.3, 0.08, STONE, { bottom: true });
    }
  }
}

/** Free-standing wall with battlements along a polyline, outside on the right of travel. */
function curtain(out, path, base, top, detail, t = 0.7) {
  for (let i = 0; i + 1 < path.length; i++) {
    const F = wallFace(path[i], path[i + 1]);
    fbox(out, 'wall', F, -0.25, F.length + 0.25, base, top, -t, 0, OCHRE);
    if (detail > 0) battle(out, F, 0, F.length, top, detail, { h: 0.7, w: 1.1, pitch: 2.1, t: t - 0.1, d: 0.05, frieze: false });
  }
}

function terraces(out, detail) {
  const south = [[23.3, 26], [3.2, 30.6], [-23.6, 0.8], [-36.5, 3.8], [-38.8, 6.8], [-42, 4.9], [-46, 0.3], [-49, -7.3], [-47.2, -17], [-43.9, -20.2], [-24.8, -19.3], [-13.3, -19.3], [-1, -18.6]];
  curtain(out, detail === 0 ? south.filter((_, i) => i % 3 === 0 || i === 2) : south, -10, 1.2, detail);
  const yard = [[25.3, -20.3], [18.3, -23.6], [16.5, -19.6], [8.9, -21]];
  if (detail === 0) curtain(out, [[20.3, -12.1], ...yard], -11, 2.2, detail);
  else {
    // The mapped road passes this wall between forecourt and garden court through an opening.
    const F = wallFace([20.3, -12.1], yard[0]);
    const at = (u) => [F.P(u, 0, 0)[0], F.P(u, 0, 0)[2]];
    curtain(out, [[20.3, -12.1], at(1.85)], -11, 2.2, detail);
    fbox(out, 'wall', F, 2.1, 5, 0.9, 2.2, -0.7, 0, OCHRE, { bottom: true });
    battle(out, F, 2.1, 5, 2.2, detail, { h: 0.7, w: 1.1, pitch: 2.1, t: 0.6, d: 0.05, frieze: false });
    curtain(out, [at(5.25), ...yard], -11, 2.2, detail);
  }
  // Buttress with its arch against the northwest tower.
  if (detail > 0) {
    const F = facade([-13.6, -10.4], [-0.35, -0.94]);
    fbox(out, 'wall', F, 3.4, 5.6, -9, 7.4, -0.8, 0.8, OCHRE);
    fbox(out, 'wall', F, 0, 3.6, 6, 8.2, -0.8, 0.8, OCHRE, { bottom: true });
    fbox(out, 'tile', F, -0.1, 5.8, 8.2, 8.5, -0.95, 0.95, CAP, { bottom: true });
    abox(out, 'wall', [17, -8, -21.3], [18.4, 6.4, -19.9], OCHRE, { bottom: false });
    abox(out, 'tile', [16.8, 6.4, -21.5], [18.6, 6.9, -19.7], CAP);
  }
}

// ------------------------------------------------------------------------------------- Fürstenbau and Kavaliersbau

function princesWing(out, detail) {
  const A = [24.3, 18.1, 9],
    B = [44.7, 6.8, 9],
    R0 = [25.5, 21.1, 13.5],
    R1 = [47, 9.2, 13.5],
    X = [40.8, 12.7, 13.5],
    C = [49.9, 12.4, 8.8],
    D = [46.8, 14.1, 8.8],
    E = [50.4, 18.6, 8.8],
    R2 = [48.3, 21.7, 13.5],
    G = [44.2, 23.9, 9],
    H = [39.5, 17.9, 9],
    I = [28.2, 24.2, 9];
  mass(out, [[A, B, R1, X, R0], [R0, X, H, I], [X, R1, C, D], [X, D, E, R2], [X, R2, G, H]], -9);
  mass(out, [[D, C, [54.9, 17.8, 3.3], [50.9, 18.6, 5.4]].map(([x, z], i) => [x, z, [5.4, 3.4, 3.2, 5.4][i]])], -9, { roof: LEAD, slot: 'slate' });
  castleTower(out, [26.3, 25.3], 2.5, 1.6, 2.05, 17.8, detail, { base: -9, windows: [[13.2, 0.6, 1.5], [9.4, 0.6, 1.5], [5, 0.7, 1.7]], away: [0.4, 0.9] });
  castleTower(out, [51.4, 20.1], 1.95, -9, 1.95, 15.9, detail, { base: -9, windows: [[10.8, 0.55, 1.5], [6.6, 0.55, 1.5], [2, 0.55, 1.5]], away: [0.8, -0.6] });
  if (detail === 0) return;
  const court = wallFace(B, A),
    back = wallFace(I, H),
    end = wallFace(C, B);
  battle(out, court, 0, court.length, 9, detail, { h: 1, w: 0.8, pitch: 1.45 });
  battle(out, back, 0, back.length, 9, detail, { h: 0.9, w: 0.8, pitch: 1.45 });
  if (detail === 3)
    for (let i = 0; i < 16; i++) flat(out, 'trim', court, 0.55 + i * 1.457, 0.95 + i * 1.457, 9.25, 9.75, 0.22, HOOD);
  for (const u of [1.6, 5.4, 13.2, 17.4, 21.5]) {
    win(out, court, u, 5.4, 1.35, 1.9, detail);
    if (u !== 17.4) win(out, court, u, 1.2, 1.35, 2.2, detail);
  }
  // Porch and the painted loggia over the court.
  fbox(out, 'wood', court, 15.6, 19.2, 3.9, 4.2, 0, 2.2, rgb('6d5747'), { bottom: true });
  quad4(out, 'wood', court.P(15.4, 4, 2.4), court.P(19.4, 4, 2.4), court.P(18.6, 5, 0), court.P(16.2, 5, 0), rgb('6d5747'));
  for (const [a, b, c] of [[[15.4, 4, 2.4], [16.2, 5, 0], [15.4, 4, 0]], [[19.4, 4, 2.4], [19.4, 4, 0], [18.6, 5, 0]]]) tri(out, 'wood', court.P(...a), court.P(...b), court.P(...c), rgb('6d5747'));
  flat(out, 'glass', court, 16.4, 18.4, 0.6, 3.5, 0.13, DARK);
  fbox(out, 'trim', court, 7, 12, 4.5, 5.6, 0, 1.1, STONE, { bottom: true });
  fbox(out, 'slate', court, 6.8, 12.2, 7.9, 8.2, 0, 1.4, LEAD, { bottom: true });
  for (let i = 0; i < 4; i++) fbox(out, 'trim', court, 7 + i * 1.57, 7.3 + i * 1.57, 5.6, 7.9, 0.8, 1.1, STONE);
  if (detail > 1) for (let i = 0; i < 3; i++) {
    flat(out, 'trim', court, 7.5 + i * 1.57, 8.3 + i * 1.57, 5.8, 7.6, 0.08, [BLUE, FRAME, HOOD][i]);
    flat(out, 'glass', court, 7.45 + i * 1.57, 8.4 + i * 1.57, 4.8, 5.4, 1.16, DARK);
  }
  if (detail > 1) for (let i = 0; i < 4; i++) fbox(out, 'trim', court, 14.9 - i * 0.3, 19.9 + i * 0.3, -0.6, 0.6 - i * 0.2, 0, 1.4 + i * 0.4, STONE);
  for (let i = 0; i < 6; i++) {
    win(out, back, 1.4 + i * 2.1, 5.8, 0.85, 1.4, detail);
    win(out, back, 1.4 + i * 2.1, 1.8, 0.75, 1, detail, { hood: false });
  }
  // Northeast gable with its broad window.
  win(out, end, end.length / 2, 3.4, 2.4, 3, detail);
  if (detail > 1) for (const u of [-1.3, 0, 1.3]) win(out, end, end.length / 2 + u, u ? 8.6 : 9.4, 0.5, 1.4, 2, { lancet: true });
  coping(out, [B, R1, C], detail, end);
  const T = [R1[0], R1[1]];
  abox(out, 'wall', [T[0] - 0.5, 12.6, T[1] - 0.5], [T[0] + 0.5, 15, T[1] + 0.5], OCHRE, { bottom: false });
  abox(out, 'tile', [T[0] - 0.65, 15, T[1] - 0.65], [T[0] + 0.65, 15.3, T[1] + 0.65], CAP);
  dormers(out, court, 9, 13.5, 3.2, [6, 11, 16], 0.34, detail);
  dormers(out, back, 9, 13.5, 3.9, [4, 8.5], 0.34, detail);
  for (const [x, z] of [[33, 17.4], [44.5, 16.8]]) chimney(out, x, z, 11, 15.4, detail);
  // Timber gallery between the two houses.
  const J = wallFace(G, H);
  fbox(out, 'wood', J, 0.4, 5.8, 4.4, 7.4, -0.1, 1.2, rgb('8c7350'), { bottom: true });
  quad4(out, 'slate', J.P(0.2, 7.3, 1.4), J.P(6, 7.3, 1.4), J.P(6, 8.2, 0), J.P(0.2, 8.2, 0), LEAD);
  if (detail > 1) for (let i = 0; i < 4; i++) flat(out, 'glass', J, 0.7 + i * 1.28, 1.7 + i * 1.28, 5.6, 7, 1.28, GLASS);
}

/** Raised gable coping: a sloped fin over each verge. */
function coping(out, [a, r, b], detail, F) {
  if (detail < 2) return;
  const n = F.normal;
  for (const [p, q] of [[a, r], [r, b]]) beam(out, 'trim', [p[0] - n[0] * 0.15, p[2] + 0.2, p[1] - n[1] * 0.15], [q[0] - n[0] * 0.15, q[2] + 0.2, q[1] - n[1] * 0.15], 0.55, 0.55, OCHRE);
}

function chimney(out, x, z, y, Y, detail) {
  abox(out, 'wall', [x - 0.7, y, z - 0.7], [x + 0.7, Y, z + 0.7], OCHRE, { bottom: false });
  abox(out, 'tile', [x - 0.9, Y, z - 0.9], [x + 0.9, Y + 0.4, z + 0.9], CAP);
  if (detail === 3) for (const [a, b] of [[-0.3, 0], [0.3, 0]]) abox(out, 'glass', [x + a - 0.14, Y - 0.7, z - 0.76], [x + a + 0.14, Y - 0.2, z + 0.76 + b], DARK);
}

/** Small gabled dormers on the slope behind F, `half` deep, at stations u and height share t. */
function dormers(out, F, eave, ridge, half, stations, t, detail) {
  if (detail < 2) return;
  for (const s of stations) {
    const y = eave + (ridge - eave) * t,
      dep = -half * t;
    fbox(out, 'wood', F, s - 0.45, s + 0.45, y - 0.8, y + 0.9, dep - 1.4, dep, TIMBER);
    const P = (u, yy, k) => F.P(s + u, yy, dep + k);
    const r = P(0, y + 1.7, -1);
    const back = P(0, y + 1.7, -2.4);
    quad4(out, 'slate', P(-0.75, y + 0.75, 0.3), r, back, P(-0.75, y + 0.75, -2), LEAD);
    quad4(out, 'slate', r, P(0.75, y + 0.75, 0.3), P(0.75, y + 0.75, -2), back, LEAD);
    tri(out, 'slate', P(-0.75, y + 0.75, 0.3), P(0.75, y + 0.75, 0.3), r, LEAD);
    flat(out, 'glass', F, s - 0.28, s + 0.28, y, y + 0.7, dep + 0.08, GLASS);
  }
}

function cavaliersHouse(out, detail) {
  const a = [41.6, 25.7, 2.3],
    b = [58.7, 46.2, 2.3],
    r1 = [63.3, 42.3, 10.4],
    c = [68, 38.3, 2.3],
    d = [53.2, 21.1, 2.3],
    r0 = [47.6, 23.2, 10.4];
  mass(out, [[a, b, r1, r0], [r0, r1, c, d], [a, r0, d]], -18);
  if (detail === 0) return;
  const SW = wallFace(a, b),
    SE = wallFace(b, c),
    NE = wallFace(c, d),
    NW = wallFace(d, a);
  battle(out, SW, 0, SW.length, 2.3, detail, { h: 1, w: 0.75, pitch: 1.4 });
  battle(out, NE, 0, NE.length, 2.3, detail, { h: 1, w: 0.75, pitch: 1.4 });
  // Stepped gables.
  for (const [F, m, steps, Y] of [[SE, SE.length / 2, 7, 11.6], [NW, NW.length * 0.54, 7, 11.2]]) {
    const half = Math.min(m, F.length - m);
    const k = detail === 1 ? 4 : steps;
    for (let i = 0; i < k; i++) {
      const h = half * (1 - i / k),
        y0 = 2.3 + ((Y - 2.3) * i) / k,
        y1 = 2.3 + ((Y - 2.3) * (i + 1)) / k;
      fbox(out, 'wall', F, m - h, m + h, y0 - (i ? 0 : 0.6), y1, -0.6, 0.1, OCHRE, { bottom: true });
      if (detail > 1) for (const s of i === k - 1 ? [0] : [-1, 1]) {
        const w = half / k;
        fbox(out, 'slate', F, m + s * (h - w / 2) - w / 2 - (s ? 0 : w / 2), m + s * (h - w / 2) + w / 2 + (s ? 0 : w / 2), y1, y1 + 0.18, -0.75, 0.25, LEAD, { bottom: true });
      }
    }
  }
  const [px, , pz] = SE.P(SE.length / 2, 0, -0.25);
  lathe(out, 'wall', [px, pz], [[11.5, 0.45, 0.45], [13, 0.4, 0.4]], 6, OCHRE);
  cone(out, [px, pz], 0.6, 13, 14.6, detail);
  // Valley gable: loggia, windows in three rows, lancets in the plinth.
  const m = SE.length / 2;
  fbox(out, 'trim', SE, 0, SE.length, -8.3, -8, 0, 0.14, STONE, { bottom: true });
  flat(out, 'wall', SE, 0, SE.length, -18, -8.3, 0.06, OCHRE_DARK);
  for (const u of [m - 4.4, m - 1.3, m + 1.3, m + 4.4]) {
    win(out, SE, u, -7, 1.2, 2.2, detail);
    win(out, SE, u, -2.6, 1.2, 2.4, detail);
  }
  for (const u of [m - 4, m, m + 4]) win(out, SE, u, -12.4, 1.2, 2.6, detail, { lancet: true, hood: false });
  if (detail > 1) {
    for (const u of [-3.1, -2.2, 2.2, 3.1]) win(out, SE, m + u, 3.3, 0.5, 1.5, 2, { hood: false });
    for (const u of [-0.45, 0.45]) win(out, SE, m + u, 6, 0.5, 1.5, 2, { hood: false });
    const n = 10;
    fan(out, 'glass', Array.from({ length: n }, (_, i) => SE.P(m + 0.55 * Math.cos((i / n) * 6.2832), 9.4 + 0.55 * Math.sin((i / n) * 6.2832), 0.18)), HOOD);
  }
  fbox(out, 'trim', SE, m - 2.7, m + 2.7, -3.4, -3, 0, 1.6, STONE, { bottom: true });
  fbox(out, 'wood', SE, m - 2.7, m + 2.7, -3, -2.1, 1.45, 1.6, FRAME);
  for (const u of [-2.6, 2.6]) fbox(out, 'wood', SE, m + u - 0.1, m + u + 0.1, -3, -2.1, 0, 1.5, FRAME);
  for (const u of [-2.6, -0.9, 0.9, 2.6]) fbox(out, 'wood', SE, m + u - 0.1, m + u + 0.1, -2.1, 0.7, 1.4, 1.6, FRAME);
  const L = [SE.P(m - 3.2, 0.6, 2), SE.P(m + 3.2, 0.6, 2), SE.P(m + 1.9, 2, 0), SE.P(m - 1.9, 2, 0), SE.P(m + 3.2, 0.6, 0), SE.P(m - 3.2, 0.6, 0)];
  quad4(out, 'slate', L[0], L[1], L[2], L[3], SLATE);
  tri(out, 'slate', L[1], L[4], L[2], SLATE);
  tri(out, 'slate', L[5], L[0], L[3], SLATE);
  quad4(out, 'wood', L[5], L[4], L[1], L[0], TIMBER);
  for (const p of [b, c]) {
    lathe(out, 'wall', [p[0], p[1]], [[-2.6, 0.2, 0.2], [-0.8, 1, 1], [4.6, 1, 1], [4.8, 1.15, 1.15]], pick(detail, 4, 6, 8, 12), OCHRE);
    cone(out, [p[0], p[1]], 1.3, 4.8, 10, detail);
  }
  // Long fronts.
  for (let i = 0; i < 6; i++) {
    const u = 2.6 + i * 4.3;
    win(out, SW, u, -1.4, 1.2, 2.1, detail, { hood: false });
    if (detail > 2) flat(out, 'trim', SW, u - 1, u + 1, 0.95, 1.2, 0.14, HOOD);
    win(out, SW, u, -5.8, 1.3, 2.4, detail);
    if (i > 2) for (const s of [-0.5, 0.5]) win(out, SW, u + s, -10.4, 0.6, 2, detail, { lancet: true, hood: false });
    if (i && i < 5) win(out, NE, u, -2.2, 1.1, 2.2, detail, { hood: false });
    if (i < 3) win(out, NE, u, -6.6, 1.1, 2.2, detail, { hood: false });
  }
  fbox(out, 'trim', SW, 12, SW.length, -8.3, -8, 0, 0.14, STONE, { bottom: true });
  // Corner buttress.
  fbox(out, 'trim', SW, SW.length - 1.3, SW.length + 0.3, -18, -8.5, 0, 1.2, rgb('a39e93'));
  dormers(out, SW, 2.3, 10.4, 6.1, [4, 9, 14, 19, 24], 0.24, detail);
  dormers(out, SW, 2.3, 10.4, 6.1, [6.5, 16.5], 0.6, detail);
  dormers(out, NE, 2.3, 10.4, 6.1, [4, 9, 14], 0.24, detail);
  dormers(out, NE, 2.3, 10.4, 6.1, [5, 11], 0.6, detail);
  for (const [x, z] of [[50.2, 28.6], [56.6, 36.2], [55.6, 31], [60.2, 36.4]]) chimney(out, x, z, 6, 12.2, detail);
}

/** Timber sheds and covered galleries on the north slope. */
function sheds(out, detail) {
  const o = { wallSlot: 'wood', wall: TIMBER, slot: 'slate' };
  mass(out, [[[31.3, -10.9, 3.6], [42.5, 3.5, 3.6], [48.6, -1.2, 2.2], [37.5, -15.8, 2.2]]], -1.4, { ...o, roof: ZINC });
  mass(out, [[[31.2, -10.8, -1.4], [42.6, 3.6, -1.4], [48.7, -1.2, -1.4], [37.5, -15.9, -1.4]]], -12, { roof: OCHRE_DARK, slot: 'wall', wall: OCHRE_DARK });
  if (detail === 0) return;
  mass(out, [[[20.5, -28.4, 1.6], [22.8, -19.5, 3], [31.3, -11.4, 3.2], [30.4, -24.6, 1.6]]], -11, { ...o, roof: LEAD });
  // The long gallery: timber with a row of casements over a masonry foot.
  mass(out, [[[43, 3.6, 3.2], [55, 18.2, 1.8], [60.4, 16.6, 0.2], [48.2, -0.6, 1.8]]], -2.9, { ...o, roof: LEAD });
  mass(out, [[[42.9, 3.6, -2.9], [55, 18.35, -2.9], [60.6, 16.65, -2.9], [48.25, -0.75, -2.9]]], -10, { roof: OCHRE_DARK, slot: 'wall', wall: OCHRE_DARK });
  // Eight-sided pavilion and the roofed stair down to the Kavaliersbau's door.
  lathe(out, 'wood', [58.2, 20.6], [[-13, 3.5, 3.5], [-0.8, 3.5, 3.5]], 8, TIMBER, { rotation: Math.PI / 8 });
  lathe(out, 'slate', [58.2, 20.6], [[-1, 4.1, 4.1], [2.6, 0.2, 0.2]], 8, LEAD, { rotation: Math.PI / 8, capBottom: true });
  mass(out, [[[58, 26.6, 0], [64.4, 34, -5], [66.6, 32.2, -5.6], [60.2, 24.7, -0.6]]], -14, { ...o, roof: LEAD });
  if (detail < 2) return;
  const s = ringAt([58.2, 20.6], 3.5, 8, Math.PI / 8);
  for (let i = 0; i < 8; i++) {
    const F = wallFace(s[i], s[(i + 1) % 8]);
    if (F.normal[0] > -0.2) for (let k = 0; k < 4; k++) win(out, F, F.length * (0.17 + k * 0.22), -3.4, 0.42, 1.9, 2, { hood: false, frame: FRAME_PALE });
  }
  const F = wallFace([48.6, -1.2], [37.5, -15.8]);
  for (let i = 0; i < 5; i++) win(out, F, 2.4 + i * 3.4, 0, 1.4, 1.2, 2, { hood: false, frame: FRAME_PALE });
  const small = (f, u, y, w, h) => win(out, f, u, y, w, h, detail, { hood: false, frame: FRAME_PALE });
  const G = wallFace([60.4, 16.6], [48.2, -0.6]);
  for (let i = 0; i < 6; i++) small(G, 3.6 + i * 2.9, (0.2 + (1.6 * (3.6 + i * 2.9)) / G.length) - 2.1, 0.85, 1.6);
  const E = wallFace([31.3, -11.4], [30.4, -24.6]);
  for (const u of [8.2, 9.3, 11.9]) small(E, u, -0.4, u > 10 ? 0.6 : 0.85, u > 10 ? 0.8 : 1.3);
  const T = wallFace([66.6, 32.2], [60.2, 24.7]);
  for (const u of [5.6, 6.7, 7.8]) small(T, u, -5.6 + (5 * u) / T.length - 2.3, 0.75, 1.6);
}

function build(out, detail) {
  mainBlock(out, detail);
  mainTowers(out, detail);
  gateWing(out, detail);
  terraces(out, detail);
  princesWing(out, detail);
  cavaliersHouse(out, detail);
  sheds(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['wall', 'tile', 'slate', 'wood', 'trim', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
