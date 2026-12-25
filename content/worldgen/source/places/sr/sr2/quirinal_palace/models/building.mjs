/**
 * The Quirinal Palace: the president's palace on the highest of Rome's hills, begun in 1583. A long
 * front on Piazza del Quirinale with Maderno's portal and Bernini's loggia of blessings, a taller
 * block over its south-east corner, the arcaded court with Mascarino's loggia and the clock tower
 * (the Torrino) at its end, the round bastion, the wing that steps down Via della Dataria, and the
 * "manica lunga" that runs 230 m along Via del Quirinale to Fuga's small palace.
 *
 * Frame (footprint.json): Y = 0 is the piazza and the court. +Z faces the piazza (south-west), +X
 * Via del Quirinale (south-east). The blocks follow the mapped building parts; walls reach down the
 * slope on the north and west sides, and the long wing climbs with its street in three sections.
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
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const WALL = rgb('eadfcf'),
  CREAM = rgb('e6d8bb'),
  TRIM = rgb('f1eade'),
  STONE = rgb('e4dac8');
const PINK = rgb('e8cdb6'),
  OCHRE = rgb('dcae7c'),
  TILE = rgb('a48b76'),
  BRICK = rgb('b5794f'),
  LEAD = rgb('cfcfcd');
const DARK = rgb('3a4044'),
  SHUT = rgb('86a894'),
  PAVE = rgb('c9c0b0'),
  BLUE = rgb('8fb4d6'),
  GOLD = rgb('c79a3e');
const GREEN = rgb('1f8a4c'),
  RED = rgb('c9302c'),
  WHITE = rgb('f5f5f0'),
  EU = rgb('2b4aa0');

const EAVE = 20,
  HIGH = 28.6;
const pick = (d, ...v) => v[d];
const pane = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** A hipped roof over a rectangle; `ends` false leaves a gable plane to run into a neighbor. */
function hip(out, x0, x1, z0, z1, y, slope, over = 0.9, color = TILE) {
  const a = x0 - over,
    b = x1 + over,
    c = z0 - over,
    d = z1 + over;
  const w = b - a,
    l = d - c,
    r = Math.min(w, l) / 2,
    Y = y + r * slope;
  const p = [[a, y, d], [b, y, d], [b, y, c], [a, y, c]];
  const q = w >= l ? [[a + r, Y, (c + d) / 2], [b - r, Y, (c + d) / 2]] : [[(a + b) / 2, Y, d - r], [(a + b) / 2, Y, c + r]];
  if (w >= l) {
    quad4(out, 'roof', p[0], p[1], q[1], q[0], color);
    tri(out, 'roof', p[1], p[2], q[1], color);
    quad4(out, 'roof', p[2], p[3], q[0], q[1], color);
    tri(out, 'roof', p[3], p[0], q[0], color);
  } else {
    tri(out, 'roof', p[0], p[1], q[0], color);
    quad4(out, 'roof', p[1], p[2], q[1], q[0], color);
    tri(out, 'roof', p[2], p[3], q[1], color);
    quad4(out, 'roof', p[3], p[0], q[0], q[1], color);
  }
  return Y;
}

/** The main cornice round a rectangle: a band, a projecting plate, its brackets close up. */
function cornice(out, x0, x1, z0, z1, y, detail, color = TRIM, sides = [1, 1, 1, 1]) {
  if (detail === 0) return;
  const F = [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]].map(([a, b]) => wallFace(a, b));
  F.forEach((f, i) => {
    if (!sides[i]) return;
    fbox(out, 'stone', f, -0.8, f.length + 0.8, y - 0.45, y, 0, 0.8, color, { bottom: true });
    if (detail < 2) return;
    fbox(out, 'stone', f, -0.25, f.length + 0.25, y - 1.15, y - 0.45, 0, 0.25, color, { bottom: true });
    if (detail < 3) return;
    const n = Math.round(f.length / 1.25);
    for (let k = 0; k < n; k++) {
      const u = (f.length * (k + 0.5)) / n;
      fbox(out, 'stone', f, u - 0.2, u + 0.2, y - 0.85, y - 0.45, 0.25, 0.7, color, { bottom: true });
    }
  });
}

/** One window; kind: 'noble' (pediment), 'hood' (flat hood), 'plain' (frame), 'small', 'dark'. */
function windowAt(out, F, u, y, w, h, kind, detail, shut = SHUT) {
  const a = u - w / 2,
    b = u + w / 2,
    f = detail === 1 ? 0.14 : 0;
  if (detail === 1) {
    pane(out, 'glass', F, a, b, y, y + h, f, kind === 'dark' ? DARK : shut);
    return;
  }
  const framed = kind !== 'small' && kind !== 'dark';
  const d = framed ? 0.14 : 0;
  if (framed) fbox(out, 'stone', F, a - 0.32, b + 0.32, y - 0.25, y + h + 0.32, 0, d, TRIM);
  if (kind === 'dark' || detail === 2) pane(out, 'glass', F, a, b, y, y + h, d + 0.08, kind === 'dark' ? DARK : shut);
  else {
    const s = w * 0.34;
    pane(out, 'glass', F, a, a + s, y, y + h, d + 0.07, shut);
    pane(out, 'glass', F, a + s, b - s, y, y + h, d + 0.07, DARK);
    pane(out, 'glass', F, b - s, b, y, y + h, d + 0.07, shut);
  }
  if (kind !== 'noble' && kind !== 'hood') return;
  const t = y + h + 0.32;
  fbox(out, 'stone', F, a - 0.6, b + 0.6, t + 0.25, t + 0.5, 0, 0.5, TRIM, { bottom: true });
  if (detail < 3) return;
  fbox(out, 'stone', F, a - 0.5, b + 0.5, y - 0.5, y - 0.25, 0, 0.38, TRIM, { bottom: true });
  if (kind === 'noble') {
    tri(out, 'stone', F.P(a - 0.6, t + 0.5, 0.42), F.P(b + 0.6, t + 0.5, 0.42), F.P(u, t + 1.3, 0.42), TRIM);
    quad4(out, 'stone', F.P(b + 0.6, t + 0.5, 0.42), F.P(b + 0.6, t + 0.5, 0), F.P(u, t + 1.3, 0), F.P(u, t + 1.3, 0.42), TRIM);
    quad4(out, 'stone', F.P(a - 0.6, t + 0.5, 0), F.P(a - 0.6, t + 0.5, 0.42), F.P(u, t + 1.3, 0.42), F.P(u, t + 1.3, 0), TRIM);
  }
}

/** Rows of windows along a wall seen from outside, a on its left; rows are [y, height, width, kind]. */
function front(out, a, b, n, rows, detail, options = {}) {
  if (detail === 0) return;
  const F = wallFace(a, b),
    m0 = options.start ?? 0,
    m1 = options.end ?? 0,
    span = F.length - m0 - m1;
  for (let k = 0; k < n; k++) {
    const u = m0 + (span * (k + 0.5)) / n;
    if (options.skip?.(u, k)) continue;
    for (const [y, h, w, kind, from] of rows) {
      if (from !== undefined && !from(u)) continue;
      if (detail === 1 && h < 1.2) continue;
      windowAt(out, F, u, y, w, h, kind, detail, options.shut);
    }
  }
  if (detail > 1 && options.strings) for (const y of options.strings) fbox(out, 'stone', F, 0, F.length, y, y + 0.35, 0, 0.16, TRIM, { bottom: true });
  if (detail > 1 && options.quoins)
    for (const u of options.quoins)
      if (detail === 2) fbox(out, 'stone', F, u - 0.6, u + 0.6, options.base ?? 0, options.top ?? EAVE - 1.2, 0, 0.14, STONE);
      else
        for (let y = options.base ?? 0, k = 0; y < (options.top ?? EAVE - 1.2) - 0.3; y += 0.8, k++) {
          const w = k % 2 ? 0.45 : 0.72;
          fbox(out, 'stone', F, u - w, u + w, y, y + 0.68, 0, 0.16, STONE, { bottom: true });
        }
}

function arch(out, F, u, y, half, spring, d, detail, color, slot = 'glass', trim = TRIM) {
  const steps = pick(detail, 3, 3, 6, 10),
    r = roundArch(half, steps);
  fan(out, slot, [[u - half, y], [u + half, y], ...r.slice().reverse().map(([x, z]) => [u + x, spring + z])].filter((p, i, q) => i === 0 || Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) > 1e-3).map(([x, z]) => F.P(x, z, d)), color);
  if (detail < 2) return;
  const o = roundArch(half + 0.34, steps);
  for (const s of [-1, 1]) fbox(out, 'stone', F, u + (s < 0 ? -half - 0.34 : half), u + (s < 0 ? -half : half + 0.34), y, spring, 0, d + 0.1, trim);
  for (let i = 0; i < steps; i++) quad4(out, 'stone', F.P(u + r[i][0], spring + r[i][1], d + 0.1), F.P(u + r[i + 1][0], spring + r[i + 1][1], d + 0.1), F.P(u + o[i + 1][0], spring + o[i + 1][1], d + 0.1), F.P(u + o[i][0], spring + o[i][1], d + 0.1), trim);
}

const block = (out, x0, x1, z0, z1, y0, y1, color = WALL, slot = 'wall') => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });

const STREET = [[1, 1, 1.3, 'dark'], [3.4, 2.7, 1.5, 'hood'], [11, 3, 1.6, 'noble']];
const PLAIN = [[-3, 1.4, 1.3, 'dark'], [2.6, 2.2, 1.4, 'plain'], [8.4, 3, 1.6, 'plain'], [14.6, 1.3, 1.2, 'small']];
const UPPER = [[21.6, 2.7, 1.5, 'plain'], [25.8, 1, 1.2, 'small']];

function portal(out, detail) {
  const F = facade([33, 50.2], [1, 0]);
  if (detail === 0) return;
  arch(out, F, 0, 0, 1.7, 4.7, 0.2, detail, DARK);
  arch(out, F, 0, 10.6, 1.6, 14, 0.2, detail, SHUT);
  fbox(out, 'stone', F, -3.7, 3.7, 7.8, 8.7, 0, 1.7, TRIM, { bottom: true });
  fbox(out, 'stone', F, -2.6, 2.6, 9.4, 10.5, 0, 1.6, TRIM, { bottom: true });
  for (const s of [-1, 1]) {
    const p = F.P(s * 2.7, 0, 1.05);
    lathe(out, 'stone', [p[0], p[2]], [[0, 0.62, 0.62], [1.1, 0.62, 0.62], [1.2, 0.46, 0.46], [7, 0.4, 0.4], [7.8, 0.62, 0.62]], pick(detail, 4, 4, 6, 12), TRIM, { capTop: false });
    if (detail > 1) {
      fbox(out, 'stone', F, s * 2.6 - 0.35, s * 2.6 + 0.35, 10.5, 16, 0, 0.5, TRIM);
      // The reclining saints on the broken pediment.
      quad4(out, 'stone', ...(s > 0 ? [F.P(1, 8.7, 1.5), F.P(3.6, 8.7, 1.5), F.P(3.4, 9.3, 1.3), F.P(1.2, 10.3, 1.3)] : [F.P(-3.6, 8.7, 1.5), F.P(-1, 8.7, 1.5), F.P(-1.2, 10.3, 1.3), F.P(-3.4, 9.3, 1.3)]), STONE);
    }
  }
  fbox(out, 'stone', F, -3.2, 3.2, 16.1, 16.7, 0, 0.8, TRIM, { bottom: true });
  tri(out, 'stone', F.P(-3.2, 16.7, 0.7), F.P(3.2, 16.7, 0.7), F.P(0, 18.3, 0.7), TRIM);
  for (const s of [-1, 1]) {
    const q = [F.P(s * 3.2, 16.7, 0.7), F.P(s * 3.2, 16.7, 0), F.P(0, 18.3, 0), F.P(0, 18.3, 0.7)];
    quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), TRIM);
  }
  // Three flags over the door: the president's standard, Italy, the European Union.
  if (detail === 3) for (const [u, colors] of [[-2.4, [RED]], [0, [GREEN, WHITE, RED]], [2.4, [EU]]]) {
    beam(out, 'paint', F.P(u, 11, 1.5), F.P(u * 1.25, 14.4, 3.4), 0.1, 0.1, TRIM);
    const at = (h, v, d = 0) => {
      const mix = (a, b, t) => a + (b - a) * t;
      return F.P(mix(u * 1.05 + h, u * 1.25 + 0.9 * h, v), mix(11.2, 14.2 - 0.3 * h, v), mix(2.4 - 0.1 * h, 3.2 - 0.1 * h, v) + d);
    };
    const patch = (c, q) => {
      quad4(out, 'paint', ...q, c);
      quad4(out, 'paint', ...q.slice().reverse(), c);
    };
    const n = colors.length;
    colors.forEach((c, i) => patch(c, [at(i / n, 0), at((i + 1) / n, 0), at((i + 1) / n, 1), at(i / n, 1)]));
    if (u < 0) {
      patch(WHITE, [at(0.5, 0.08, 0.05), at(0.92, 0.5, 0.05), at(0.5, 0.92, 0.05), at(0.08, 0.5, 0.05)]);
      patch(GREEN, [at(0.3, 0.32, 0.1), at(0.7, 0.32, 0.1), at(0.7, 0.68, 0.1), at(0.3, 0.68, 0.1)]);
    }
  }
}

function flag(out, x, z, y0, y1, colors, detail) {
  beam(out, 'paint', [x, y0, z], [x, y1, z], 0.2, 0.2, rgb('d9d9d4'));
  if (detail === 0) return;
  const n = colors.length,
    w = 3.3 / n;
  colors.forEach((c, i) => {
    const q = [[x + 0.1 + i * w, y1 - 2.6, z], [x + 0.1 + (i + 1) * w, y1 - 2.6 - 0.2 * i, z + 0.2], [x + 0.1 + (i + 1) * w, y1 - 0.3 - 0.2 * i, z + 0.2], [x + 0.1 + i * w, y1 - 0.3, z]];
    quad4(out, 'paint', ...q, c);
    quad4(out, 'paint', ...q.slice().reverse(), c);
  });
}

function torrino(out, detail) {
  const x0 = -94.4,
    x1 = -81.7,
    z0 = 9.2,
    z1 = 22.3,
    top = 37,
    cz = (z0 + z1) / 2;
  block(out, x0, x1, z0, z1, 19, top, CREAM);
  cornice(out, x0, x1, z0, z1, top, detail, TRIM);
  const sides = [[[x1, z1], [x1, z0]], [[x0, z1], [x1, z1]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]];
  if (detail > 0)
    sides.forEach(([a, b], i) => {
      const F = wallFace(a, b),
        c = F.length / 2;
      if (detail > 1) {
        for (const u of [0.35, c - 2.35, c + 2.35, F.length - 0.35]) fbox(out, 'stone', F, u - 0.35, u + 0.35, 26, top - 1.1, 0, 0.16, TRIM);
        fbox(out, 'stone', F, 0, F.length, 25.6, 26, 0, 0.3, TRIM, { bottom: true });
      }
      for (const s of [-1, 1]) {
        windowAt(out, F, c + s * 4, 27.2, 1.7, 4.1, 'plain', detail);
        windowAt(out, F, c + s * 2.6, 24.2, 1, 1.3, 'dark', detail);
      }
      if (i > 0) windowAt(out, F, c, 27.2, 1.8, 4.1, 'plain', detail);
      else {
        // The mosaic of the Madonna and the clock face over it.
        pane(out, 'paint', F, c - 1.5, c + 1.5, 26.6, 31, 0.2, GOLD);
        pane(out, 'paint', F, c - 1.1, c + 1.1, 27, 30.7, 0.34, BLUE);
        const n = pick(detail, 6, 10, 16, 24),
          dial = (r, d, color) => fan(out, 'paint', Array.from({ length: n }, (_, k) => F.P(c + r * Math.cos((k / n) * 2 * Math.PI), 33.4 + r * Math.sin((k / n) * 2 * Math.PI), d)), color);
        dial(1.75, 0.2, WHITE);
        dial(1.45, 0.34, BLUE);
        if (detail === 3) {
          beam(out, 'paint', F.P(c, 33.4, 0.42), F.P(c + 0.3, 34.6, 0.42), 0.14, 0.06, GOLD);
          for (const s of [-1, 1]) fan(out, 'stone', Array.from({ length: 12 }, (_, k) => F.P(c + s * 4 + 0.8 * Math.cos((k / 12) * 2 * Math.PI), 33.6 + 0.8 * Math.sin((k / 12) * 2 * Math.PI), 0.12)), TRIM);
        }
      }
    });
  hip(out, x0, x1, z0, z1, top, 0.2, 0.8, LEAD);
  // The bell gable on the court side, between volutes, with its flags.
  const G = facade([x1 - 0.9, cz], [0, -1]);
  const solid = (a, b, y, Y) => fbox(out, 'stone', G, a, b, y, Y, -1.1, 0, CREAM);
  solid(-4.2, 4.2, top, 39.6);
  if (detail === 0) solid(-1.9, 1.9, 39.6, 45);
  else {
    if (detail > 1) pane(out, 'paint', G, -1.7, 1.7, 37.9, 39.2, 0.1, BLUE);
    for (const s of [-1, 1]) {
      fbox(out, 'stone', G, s < 0 ? -2 : 1, s < 0 ? -1 : 2, 39.6, 44.2, -1.1, 0, CREAM);
      const v = [[s * 4.2, 39.6], [s * 2, 42.4], [s * 2, 39.6]];
      for (const d of [0, -1.1]) tri(out, 'stone', ...(s > 0 === (d === 0) ? v : v.slice().reverse()).map(([u, y]) => G.P(u, y, d)), CREAM);
      const q = [G.P(s * 4.2, 39.6, 0), G.P(s * 4.2, 39.6, -1.1), G.P(s * 2, 42.4, -1.1), G.P(s * 2, 42.4, 0)];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), TRIM);
      const p = G.P(s * 5.4, 0, -0.5);
      lathe(out, 'stone', [p[0], p[2]], [[top, 0.5, 0.5], [top + 1, 0.5, 0.5], [top + 1.3, 0.25, 0.25], [top + 2.4, 0.45, 0.45], [top + 3.6, 0.08, 0.08]], pick(detail, 4, 4, 5, 8), TRIM);
    }
    solid(-2, 2, 43.6, 44.4);
    fbox(out, 'stone', G, -2.3, 2.3, 44.4, 44.8, -1.4, 0.3, TRIM, { bottom: true });
    tri(out, 'stone', G.P(-2.2, 44.8, 0.1), G.P(2.2, 44.8, 0.1), G.P(0, 46.2, 0.1), CREAM);
    tri(out, 'stone', G.P(2.2, 44.8, -1.2), G.P(-2.2, 44.8, -1.2), G.P(0, 46.2, -1.2), CREAM);
    for (const s of [-1, 1]) {
      const q = [G.P(s * 2.2, 44.8, 0.1), G.P(s * 2.2, 44.8, -1.2), G.P(0, 46.2, -1.2), G.P(0, 46.2, 0.1)];
      quad4(out, 'stone', ...(s > 0 ? q : q.reverse()), TRIM);
    }
    const bell = G.P(0, 0, -0.55);
    for (const y of [40.4, 42.2]) lathe(out, 'paint', [bell[0], bell[2]], [[y, 0.55, 0.55], [y + 1, 0.25, 0.25]], pick(detail, 4, 4, 6, 8), rgb('6f6a58'));
  }
  flag(out, x1 - 1.4, cz, 45.8, 57, [GREEN, WHITE, RED], detail);
  if (detail > 0) {
    flag(out, x1 - 1.4, z1 - 0.9, top, 46.5, [RED, GREEN], detail);
    flag(out, x1 - 1.4, z0 + 0.9, top, 46.5, [EU], detail);
  }
}

/** Mascarino's front at the end of the court: two storeys of five arches between projecting bays. */
function loggia(out, detail) {
  if (detail === 0) return;
  const F = wallFace([-73.6, 30.1], [-73.6, 4.2]),
    c = F.length / 2;
  for (let k = -2; k <= 2; k++) {
    const u = c + k * 4.5;
    arch(out, F, u, 0.4, 1.45, 4.6, 0.16, detail, DARK);
    arch(out, F, u, 10.4, 1.45, 14.4, 0.16, detail, SHUT);
    if (detail === 3) for (const s of [-0.5, 0.5]) for (const [y, Y] of [[0.4, 5.6], [10.4, 15.4]]) fbox(out, 'stone', F, u + s - 0.06, u + s + 0.06, y, Y, 0.16, 0.24, TRIM);
  }
  for (let k = -3; k <= 2; k++) if (detail > 1) for (const [y, Y] of [[0, 7.4], [9.4, 17.4]]) fbox(out, 'stone', F, c + (k + 0.5) * 4.5 - 0.3, c + (k + 0.5) * 4.5 + 0.3, y, Y, 0, 0.36, TRIM);
  fbox(out, 'stone', F, 0.6, F.length - 0.6, 7.5, 7.9, 0, 2.6, LEAD, { bottom: true });
  if (detail > 1) fbox(out, 'stone', F, 0, F.length, 8.8, 10, 0, 0.3, TRIM, { bottom: true });
  for (const [a, b] of [[37.4, 30.1], [4.2, -4.5]]) {
    const W = wallFace([-62.2, a], [-62.2, b]);
    windowAt(out, W, W.length / 2, 2.4, 1.6, 2.4, 'plain', detail);
    windowAt(out, W, W.length / 2, 11, 1.7, 2.8, 'noble', detail);
    if (detail > 1) for (const y of [8.8]) fbox(out, 'stone', W, 0, W.length, y, y + 0.5, 0, 0.25, TRIM, { bottom: true });
  }
}

/** An arcaded side of the court. */
function arcade(out, a, b, n, detail) {
  const F = wallFace(a, b);
  for (let k = 0; k < n; k++) {
    const u = (F.length * (k + 0.5)) / n;
    if (detail === 0) continue;
    arch(out, F, u, 0.3, 1.75, 5, 0.16, detail, DARK, 'glass', STONE);
    windowAt(out, F, u, 10.6, 1.6, 2.8, 'noble', detail);
    if (detail > 1) windowAt(out, F, u, 16.2, 1.2, 1.1, 'small', detail);
  }
  if (detail > 1) fbox(out, 'stone', F, 0, F.length, 8.5, 8.9, 0, 0.22, TRIM, { bottom: true });
}

function mainPalace(out, detail) {
  const deep = -16;
  // Lower mass: piazza front, east side of the court, north side, Mascarino's palace.
  block(out, -73.4, 36, 37.4, 50.2, deep, EAVE);
  block(out, 29.2, 36, -4.5, 37.5, -1.2, EAVE);
  block(out, -77.4, -34, -24.5, -4.5, deep, EAVE);
  block(out, -103.2, -73.6, -6.8, 42.5, deep, EAVE, CREAM);
  block(out, -118.5, -103, -6.8, 7.7, deep, EAVE, CREAM);
  block(out, -73.8, -62.2, -4.6, 4.2, -1.2, EAVE, CREAM);
  block(out, -73.8, -62.2, 30.1, 37.6, -1.2, EAVE, CREAM);
  // The taller ranges over the corner and the north side.
  block(out, 35.9, 58.5, -37.2, 49.8, -5, EAVE);
  block(out, 36.3, 58.1, -36.8, 49.4, EAVE - 0.1, HIGH);
  block(out, -34.3, 36.2, -24.5, -4.4, deep, HIGH);
  block(out, 23.3, 39.8, -30.2, -24, -4, 14);
  block(out, 29, 39.6, -42.9, -30, -4, 14);
  const s = 0.38;
  hip(out, -73.4, 44, 37.4, 50.2, EAVE, s);
  hip(out, 29.2, 44, -4.5, 40, EAVE, 0.3);
  hip(out, -77.4, -25, -24.5, -4.5, EAVE, s);
  hip(out, -103.2, -73.6, -6.8, 42.5, EAVE, s);
  hip(out, -118.5, -92, -6.8, 7.7, EAVE, s);
  hip(out, -84, -62.2, -4.6, 4.2, EAVE, s);
  hip(out, -84, -62.2, 30.1, 40, EAVE, s);
  hip(out, 36.3, 58.1, -36.8, 49.4, HIGH, s);
  hip(out, -34.3, 47, -24.5, -4.4, HIGH, s);
  hip(out, 29, 39.6, -42.9, -24, 14, 0.3, 0.6);
  hip(out, 23.3, 38, -30.2, -24, 14, 0.3, 0.6);
  cornice(out, -73.4, 36, 37.4, 50.2, EAVE, detail, TRIM, [1, 0, 1, 1]);
  cornice(out, 29.2, 36, -4.5, 37.5, EAVE, detail, TRIM, [0, 0, 0, 1]);
  cornice(out, 35.9, 58.5, -37.2, 49.8, EAVE, detail, TRIM, [1, 1, 1, 0]);
  cornice(out, 36.3, 58.1, -36.8, 49.4, HIGH, detail);
  cornice(out, -34.3, 36.2, -24.5, -4.4, HIGH, detail, TRIM, [1, 0, 1, 1]);
  cornice(out, -34.3, 36.2, -24.5, -4.4, EAVE, detail > 1 ? 1 : 0, TRIM, [1, 0, 0, 0]);
  cornice(out, -77.4, -34, -24.5, -4.5, EAVE, detail, TRIM, [1, 0, 1, 1]);
  cornice(out, -103.2, -73.6, -6.8, 42.5, EAVE, detail, TRIM, [1, 1, 0, 1]);
  cornice(out, -118.5, -103, -6.8, 7.7, EAVE, detail, TRIM, [1, 0, 1, 1]);
  // Piazza front: twenty bays, the portal bay, three bays under the tall corner.
  front(out, [-73.4, 50.2], [30, 50.2], 20, STREET, detail, { strings: [8.8], quoins: [0.8, 82.7], skip: () => false });
  front(out, [-73.4, 50.2], [-42, 50.2], 6, [[17, 1.1, 1.2, 'small']], detail);
  front(out, [36, 49.8], [58.5, 49.8], 3, STREET, detail, { strings: [8.8], quoins: [21.8], start: 1.2, end: 1.2 });
  portal(out, detail);
  front(out, [36.3, 49.4], [58.1, 49.4], 3, UPPER, detail, { start: 1, end: 1 });
  front(out, [58.5, 49.8], [58.5, -37.2], 15, STREET, detail, { strings: [8.8], quoins: [0.7] });
  front(out, [58.1, 49.4], [58.1, -36.8], 15, UPPER, detail);
  front(out, [36.3, -4.4], [36.3, 37], 7, UPPER, detail);
  front(out, [36.3, 38], [36.3, 49.4], 2, UPPER, detail);
  front(out, [58.1, -36.8], [36.3, -36.8], 3, UPPER, detail);
  front(out, [-34.3, -4.4], [36, -4.4], 13, UPPER, detail);
  front(out, [36, -24.5], [-34.3, -24.5], 13, [...UPPER, [8.4, 3, 1.6, 'plain'], [14.6, 1.3, 1.2, 'small'], [2.6, 2.2, 1.4, 'plain']], detail, { skip: (u) => u < 13 });
  front(out, [-34.3, -24.5], [-34.3, -4.4], 3, UPPER, detail);
  front(out, [-34.3, -24.5], [-77.4, -24.5], 8, PLAIN, detail);
  front(out, [-77.4, -24.5], [-77.4, -6.8], 3, PLAIN, detail);
  front(out, [-77.4, -6.8], [-118.5, -6.8], 7, PLAIN, detail);
  front(out, [-118.5, -6.8], [-118.5, 7.7], 3, PLAIN, detail);
  front(out, [-103.2, 7.7], [-103.2, 42.5], 7, PLAIN.slice(2), detail);
  front(out, [-103.2, 42.5], [-73.4, 42.5], 6, PLAIN, detail);
  arcade(out, [29.2, 37.4], [-62.2, 37.4], 17, detail);
  arcade(out, [-62.2, -4.5], [29.2, -4.5], 17, detail);
  if (detail > 0) {
    const E = wallFace([29.2, -4.4], [29.2, 37.4]);
    arch(out, E, E.length / 2, 0.3, 2.1, 5.6, 0.2, detail, DARK);
    for (const k of [-3, -2, -1, 0, 1, 2, 3]) {
      if (k) arch(out, E, E.length / 2 + k * 5.6, 0.3, 1.75, 5, 0.16, detail, DARK, 'glass', STONE);
      windowAt(out, E, E.length / 2 + k * 5.6, 10.6, 1.6, 2.8, 'noble', detail);
    }
  }
  loggia(out, detail);
  torrino(out, detail);
  // Court paving, the western terrace, chimneys.
  abox(out, 'stone', [-73.8, -0.8, -4.6], [29.4, 0.3, 37.6], PAVE, { bottom: false });
  extrude(out, 'stone', [[-118.4, 7.6], [-103, 7.6], [-103, 43], [-114.2, 43], [-115.6, 45.3], [-123.5, 40.4], [-118.3, 32.8]], -14, 8, STONE);
  if (detail > 1) {
    const rail = [[-103, 43], [-114.2, 43], [-115.6, 45.3], [-123.5, 40.4], [-118.3, 32.8], [-118.4, 7.6]];
    for (let i = 0; i + 1 < rail.length; i++) {
      const W = wallFace(rail[i + 1], rail[i]);
      fbox(out, 'stone', W, 0, W.length, 8, 9.1, -0.35, 0, TRIM);
    }
    for (const [x, z, y] of [[-55, 41, 23], [-20, 46, 23], [10, 41, 23], [-60, -10, 23], [-90, 34, 25], [-88, -2, 24], [44, 20, 32], [52, -10, 32], [0, -18, 32], [-22, -10, 32]]) {
      abox(out, 'brick', [x - 0.6, y - 2, z - 0.6], [x + 0.6, y + 1.6, z + 0.6], BRICK, { bottom: false });
      abox(out, 'stone', [x - 0.75, y + 1.6, z - 0.75], [x + 0.75, y + 1.85, z + 0.75], STONE);
    }
  }
}

function bastion(out, detail) {
  const c = [-4.4, 53.8],
    n = pick(detail, 8, 12, 20, 36);
  lathe(out, 'stone', c, [[-2, 7.5, 7.5], [5.2, 6.9, 6.9]], n, STONE, { capTop: false });
  if (detail > 1) lathe(out, 'stone', c, [[5.1, 7.05, 7.05], [5.5, 7.05, 7.05]], n, TRIM, { capBottom: true });
  lathe(out, 'brick', c, [[5.2, 6.8, 6.8], [10.9, 6.8, 6.8]], n, BRICK);
  if (detail > 1)
    for (let k = 0; k < 3; k++) {
      const a = (-0.95 + 0.95 * k) * 1;
      const F = facade([c[0] + 6.75 * Math.sin(a), c[1] + 6.75 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
      fbox(out, 'stone', F, -1.9, 1.9, 10.5, 12, -0.6, 0.15, TRIM, { bottom: true });
    }
}

/** The wing down Via della Dataria: its own frame, u along the street, d back from it. */
function dataria(out, detail) {
  const F = wallFace([-99.2, 128.2], [-8.8, 59.2]),
    L = F.length;
  const ground = (u) => -1.5 - ((L - u) / L) * 13;
  const at = (u, d) => {
    const p = F.P(u, 0, -d);
    return [p[0], p[2]];
  };
  const body = (u0, u1, d1, eave, color) => {
    extrude(out, 'wall', [at(u0, 0), at(u1, 0), at(u1, d1), at(u0, d1)], -18, eave, color);
    const o = 0.7,
      r = d1 / 2 + o,
      Y = eave + r * 0.36;
    const P = (u, d, y) => {
      const p = at(u, d);
      return [p[0], y, p[1]];
    };
    quad4(out, 'roof', P(u0 - o, -o, eave), P(u1 + o, -o, eave), P(u1 - r, d1 / 2, Y), P(u0 + r, d1 / 2, Y), TILE);
    quad4(out, 'roof', P(u1 + o, d1 + o, eave), P(u0 - o, d1 + o, eave), P(u0 + r, d1 / 2, Y), P(u1 - r, d1 / 2, Y), TILE);
    tri(out, 'roof', P(u1 + o, -o, eave), P(u1 + o, d1 + o, eave), P(u1 - r, d1 / 2, Y), TILE);
    tri(out, 'roof', P(u0 - o, d1 + o, eave), P(u0 - o, -o, eave), P(u0 + r, d1 / 2, Y), TILE);
  };
  body(64, L - 1, 13.8, 9, PINK);
  body(0, 65.4, 19.4, 9, OCHRE);
  extrude(out, 'wall', [[-99.2, 128.2], [-123.5, 105.7], [-114.7, 96.5], [-90, 119]].reverse(), -18, 9, OCHRE);
  extrude(out, 'roof', [[-99.2, 128.2], [-123.5, 105.7], [-114.7, 96.5], [-90, 119]].reverse(), 9, 9.4, TILE);
  extrude(out, 'wall', [[-65.5, 49.8], [-46.3, 49.8], [-41.5, 66.8], [-50.8, 74.2], [-58.5, 75.6]].reverse(), -16, 8.6, PINK);
  extrude(out, 'roof', [[-65.8, 49.8], [-46, 49.8], [-41.3, 66.8], [-50.8, 74.2], [-58.7, 75.9]].reverse(), 8.6, 9, TILE);
  extrude(out, 'wall', [[-33, 49.8], [-5, 49.8], [-21.1, 63.4], [-26.6, 56]].reverse(), -10, 8.6, PINK);
  extrude(out, 'roof', [[-33.2, 49.8], [-5, 49.8], [-21.1, 63.4], [-26.8, 56.2]].reverse(), 8.6, 9, TILE);
  if (detail === 0) return;
  const rows = [6.2, 2.4, -1.4, -5.2, -9].map((y, i) => [y, i % 2 ? 1.9 : 1.6, 1.2, detail > 2 || i % 2 ? 'plain' : 'small', (u) => ground(u) + 1 < y]);
  front(out, [-99.2, 128.2], [-8.8, 59.2], 24, rows, detail, { end: 3, strings: [5] });
  front(out, [-123.5, 105.7], [-99.2, 128.2], 6, rows.map((r) => r.slice(0, 4)), detail);
}

/** The long wing: three sections that climb with the street, then Fuga's palace at the corner. */
function longWing(out, detail) {
  const rows = (y) => [[y + 1.8, 1.6, 1.3, 'plain'], [y + 5.6, 2.4, 1.4, 'hood'], [y + 10.6, 1.5, 1.3, 'plain']];
  const S = [[-37, -114, 0.2, 14], [-114, -191, 2.9, 16.2], [-191, -268, 4.8, 18]];
  S.forEach(([z1, z0, y, eave], i) => {
    const x0 = i === 0 ? 38.6 : 40.8;
    block(out, x0, 58.5, z0, z1 + 0.5, y - 6, eave, WALL);
    hip(out, x0, 58.5, z0 - (i < 2 ? 6 : 0), z1 + 6, eave, 0.36);
    cornice(out, x0, 58.5, z0, z1, eave, Math.min(detail, 2), TRIM, [0, 1, 0, 1]);
    front(out, [58.5, z1], [58.5, z0], 14, rows(y), detail, { strings: [y + 4.6] });
    front(out, [x0, z0], [x0, z1], 14, rows(y).slice(1), detail === 3 ? 3 : Math.min(detail, 1));
  });
  block(out, 37.7, 58.4, -310.1, -268, -2, 19.2, CREAM);
  hip(out, 37.7, 58.4, -310.1, -268, 19.2, 0.36);
  cornice(out, 37.7, 58.4, -310.1, -268, 19.2, detail);
  block(out, 23.7, 38, -310, -292.4, -2, 15.5, CREAM);
  hip(out, 23.7, 41, -310, -292.4, 15.5, 0.32);
  const fuga = [[7.8, 2.4, 1.5, 'hood'], [13, 2.6, 1.5, 'noble']];
  front(out, [58.4, -268], [58.4, -310.1], 8, fuga, detail, { quoins: [0.7, 41.4], base: 5, top: 18 });
  front(out, [58.4, -310.1], [37.7, -310.1], 4, fuga, detail);
  front(out, [37.7, -292.4], [37.7, -268], 4, fuga, detail);
}

function build(out, detail) {
  mainPalace(out, detail);
  bastion(out, detail);
  dataria(out, detail);
  longWing(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['wall', 'stone', 'brick', 'roof', 'glass', 'paint'] });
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
