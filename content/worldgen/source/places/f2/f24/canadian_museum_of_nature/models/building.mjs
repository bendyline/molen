/**
 * The Canadian Museum of Nature, Ottawa: the Victoria Memorial Museum of 1905-12, David Ewart's battlemented block of rough buff sandstone.
 * Two tall pavilions with eight-sided corner turrets stand at the ends, wings of four storeys join them to the entrance in the middle,
 * whose heavy stone stump carries the glass lantern of 2010 in place of the tower taken down in 1915, and at the back the auditorium bulges
 * out as a great half drum over a grass roof.
 *
 * Frame (footprint.json): the origin is the middle of the mapped building, +Z is the entrance front toward McLeod Street (north, turned 31
 * degrees to the west), +X runs along it to the west. Heights are those of the public lidar survey of 2020 over the paving, Y = 0.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
};
const STONE = rgb('a8a091'),
  PALE = rgb('8f8679'),
  CAST = PALE,
  CARVED = rgb('877d6e'),
  METAL = rgb('9a9d9e'),
  FLAT = rgb('7c7a74'),
  GLASS = rgb('3d494f'),
  SASH = rgb('6e4a42'),
  AQUA = rgb('8fbfbc'),
  AQUA2 = rgb('b7d6d2'),
  STEEL = rgb('dfe8e6'),
  WOOD = rgb('63402c'),
  DARK = rgb('2d2c2a'),
  PAVE = rgb('a49d92'),
  WHITE = rgb('d3d2cc'),
  GRASS = rgb('7f8f58'),
  STRAW = rgb('b3a477'),
  LAMP = rgb('efeee6');
const OVER = ['glass'];
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A window or door: flat- or round-headed, framed, with a sash of glazing bars and an optional cornice or pediment over it. */
function light(out, F, { u, low, half, top, round, frame = 0.24, bars = [1, 2], head, glass = GLASS, trim = PALE, bar = SASH, sill = true, d = 0.05, key }, detail) {
  const steps = [1, 2, 3, 6][detail];
  const at = (h, extra, foot = 0) => (round ? arch({ u, half: h, low: low - foot, spring: top - half, round }, steps) : [[u - h, low - foot], [u - h, top + extra], [u + h, top + extra], [u + h, low - foot]]);
  const o = at(half, 0);
  pane(out, 'glass', F, o, d, glass);
  if (detail < 2) return;
  if (frame) {
    const w = at(half + frame, frame);
    band(out, 'trim', F, o, w, d + 0.14, trim);
    if (detail === 3) {
      reveal(out, 'trim', F, w, w, 0, d + 0.14, trim);
      reveal(out, 'trim', F, o, o, d + 0.14, d, trim);
    }
  }
  if (sill) course(out, F, u - half - frame - 0.06, u + half + frame + 0.06, low - 0.24, low, d + 0.24, trim);
  const [nx, ny] = bars,
    t = detail === 3 ? 0.07 : 0.09;
  const crown = round ? top - half : top;
  for (let i = 1; i <= nx; i++) {
    const m = u - half + (2 * half * i) / (nx + 1);
    const rise = round ? Math.sqrt(Math.max(0, half * half - (m - u) * (m - u))) : 0;
    flat(out, 'trim', F, m - t / 2, m + t / 2, low, crown + rise * 0.97, d + 0.04, bar);
  }
  for (let i = 1; i <= ny; i++) {
    const y = low + ((crown - low) * i) / (ny + (round ? 0 : 1));
    flat(out, 'trim', F, u - half, u + half, y - t / 2, y + t / 2, d + 0.06, bar);
  }
  if (key) fbox(out, 'trim', F, u - 0.17, u + 0.17, top - 0.05, top + frame + 0.22, 0, d + 0.28, trim, { bottom: true });
  if (!head) return;
  const w = half + frame + 0.18,
    y = top + frame + 0.12;
  course(out, F, u - w, u + w, y, y + 0.2, 0.42, trim);
  if (head === 'pediment') gable(out, F, u, w, y + 0.2, w * 0.42, 0.42, trim);
  if (head === 'curve') {
    const p = Array.from({ length: 7 }, (_, i) => [u - w + (2 * w * i) / 6, y + 0.2 + w * 0.36 * Math.sin((i / 6) * Math.PI)]);
    for (let i = 0; i < 6; i++) {
      quad4(out, 'trim', F.P(p[i][0], y + 0.19, 0.36), F.P(p[i + 1][0], y + 0.19, 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i], 0.36), trim);
      quad4(out, 'trim', F.P(...p[i], 0.36), F.P(...p[i + 1], 0.36), F.P(...p[i + 1], 0), F.P(...p[i], 0), trim);
    }
  }
}

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/**
 * A wall from u0 to u1 with rows of windows let into it: `us` their middles, `rows` [low, top] from the ground up, each with its own
 * middles and half width when it has them.
 */
function windowed(out, F, u0, u1, y0, y1, us, half, rows, detail, { slot = 'stone', color = STONE, glass = GLASS, bar = SASH, trim = PALE, deep = 0.35, sill = 0.14, bars = [1, 1] } = {}) {
  if (detail < 2) {
    flat(out, slot, F, u0, u1, y0, y1, 0, color);
    for (const [a, b, own = us, w = half] of rows)
      if (!own.length) continue;
      else if (detail || own.length < 3) for (const u of own) flat(out, 'glass', F, u - w, u + w, a, b, detail ? 0.1 : 0.3, glass);
      else flat(out, 'glass', F, own[0] - w, own.at(-1) + w, a + (b - a) * 0.28, b - (b - a) * 0.28, 0.3, glass);
    return;
  }
  let y = y0;
  for (const [a, b, own = us, w = half] of rows) {
    if (!own.length) continue;
    flat(out, slot, F, u0, u1, y, a, 0, color);
    y = b;
    const edges = [u0, ...own.flatMap((u) => [u - w, u + w]), u1];
    for (let i = 0; i < edges.length; i += 2) flat(out, slot, F, edges[i], edges[i + 1], a, b, 0, color);
    for (const u of own) {
      const l = u - w,
        r = u + w;
      flat(out, 'glass', F, l, r, a, b, -deep, glass);
      quad4(out, slot, F.P(l, a, 0), F.P(l, a, -deep), F.P(l, b, -deep), F.P(l, b, 0), color);
      quad4(out, slot, F.P(r, a, -deep), F.P(r, a, 0), F.P(r, b, 0), F.P(r, b, -deep), color);
      quad4(out, slot, F.P(l, a, 0), F.P(r, a, 0), F.P(r, a, -deep), F.P(l, a, -deep), color);
      quad4(out, slot, F.P(l, b, -deep), F.P(r, b, -deep), F.P(r, b, 0), F.P(l, b, 0), color);
      if (detail < 3) continue;
      const [nx, ny] = bars;
      for (let i = 1; i <= nx; i++) flat(out, 'paint', F, l + ((r - l) * i) / (nx + 1) - 0.04, l + ((r - l) * i) / (nx + 1) + 0.04, a, b, -deep + 0.06, bar);
      for (let i = 1; i <= ny; i++) flat(out, 'paint', F, l, r, a + ((b - a) * i) / (ny + 1) - 0.05, a + ((b - a) * i) / (ny + 1) + 0.05, -deep + 0.09, bar);
      if (sill) course(out, F, l - 0.12, r + 0.12, a - 0.2, a, sill, trim);
    }
  }
  flat(out, slot, F, u0, u1, y, y1, 0, color);
}
/** The four walls of a block [x0, z0, x1, z1], each a facade with u from its left corner, and its width. */
const sides = ([x0, z0, x1, z1]) => ({ s: [facade([x0, z1], [1, 0]), x1 - x0], n: [facade([x1, z0], [-1, 0]), x1 - x0], e: [facade([x1, z1], [0, -1]), z1 - z0], w: [facade([x0, z0], [0, 1]), z1 - z0] });

const FOOT = -1.4;
// The four storeys of windows: sill and head. The top one has pointed lights.
const ROWS = [[2.7, 6.7], [9.2, 13.5], [16.1, 19.8], [22.2, 25.8]];
const opts = { trim: PALE, bar: SASH, deep: 0.4 };

/** A stepped buttress: tiers [top, depth] from the ground up, each ending in a slope. */
function prop(out, F, u, half, tiers, detail) {
  if (detail < 2) return;
  let y = FOOT;
  tiers.forEach(([Y, d], i) => {
    const e = tiers[i + 1]?.[1] ?? 0,
      r = (d - e) * 1.4;
    fbox(out, 'stone', F, u - half, u + half, y, Y - r, -0.05, d, STONE);
    quad4(out, 'trim', F.P(u - half, Y - r, d), F.P(u + half, Y - r, d), F.P(u + half, Y, e), F.P(u - half, Y, e), PALE);
    tri(out, 'trim', F.P(u + half, Y - r, d), F.P(u + half, Y - r, e), F.P(u + half, Y, e), PALE);
    tri(out, 'trim', F.P(u - half, Y - r, e), F.P(u - half, Y - r, d), F.P(u - half, Y, e), PALE);
    y = Y - r;
  });
}
/** The courses that run round everything, with the plinth. */
function bands(out, F, a, b, detail) {
  if (detail < 1) return;
  course(out, F, a, b, 21, 21.4, 0.22, PALE, 'trim');
  course(out, F, a, b, 27, 27.4, 0.3, PALE, 'trim');
  if (detail < 2) return;
  course(out, F, a, b, 14.9, 15.2, 0.2, PALE, 'trim');
  course(out, F, a, b, 8, 8.3, 0.2, PALE, 'trim');
  fbox(out, 'trim', F, a, b, FOOT, 1.7, 0, 0.3, CARVED);
}
/** The pointed heads of `n` lights in a square window, and the hood over it. */
function heads(out, F, us, half, n, detail, d = -0.2) {
  if (detail < 3) return;
  const [a, b] = ROWS[3],
    w = (2 * half) / n;
  for (const u of us) {
    for (let i = 0; i < n; i++) {
      const l = u - half + i * w,
        m = l + w / 2;
      tri(out, 'trim', F.P(l, b - 0.95, d), F.P(m, b, d), F.P(l, b, d), PALE);
      tri(out, 'trim', F.P(m, b, d), F.P(l + w, b - 0.95, d), F.P(l + w, b, d), PALE);
      if (i) flat(out, 'trim', F, l - 0.08, l + 0.08, a, b, d + 0.02, PALE);
    }
    fbox(out, 'trim', F, u - half - 0.25, u + half + 0.25, b, b + 0.22, 0, 0.2, PALE, { bottom: true });
  }
}
/** A battlemented parapet with taller crests carrying shields. */
function parapet(out, F, a, b, y, crests, detail) {
  crenel(out, F, a, b, y, y + 2, 0.55, detail, { cope: PALE, copeSlot: 'trim', step: 2.5, gap: 0.45 });
  if (detail < 1) return;
  for (const u of crests) {
    fbox(out, 'stone', F, u - 1.5, u + 1.5, y, y + 2.2, -0.6, 0.12, STONE);
    fbox(out, 'stone', F, u - 0.95, u + 0.95, y + 2.2, y + 3, -0.6, 0.12, STONE);
    if (detail < 2) continue;
    pane(out, 'trim', F, [[u, y + 0.7], [u + 0.62, y + 1.4], [u + 0.62, y + 2.5], [u - 0.62, y + 2.5], [u - 0.62, y + 1.4]], 0.18, PALE);
    if (detail > 2) fbox(out, 'trim', F, u - 1.02, u + 1.02, y + 3, y + 3.15, -0.68, 0.2, PALE, { bottom: true });
  }
}
/** A wall of bays: big windows between buttresses, four storeys of them. */
function wall(out, F, a, b, us, props, detail, { half = 1.3, lights = 4, top = 28.6, crests = [], bars = [2, 1] } = {}) {
  us = [...us].sort((p, q) => p - q);
  windowed(out, F, a, b, FOOT, top, us, half, detail < 1 ? ROWS.map(([p, q]) => [p, q]) : ROWS, detail, { ...opts, bars });
  bands(out, F, a, b, detail);
  heads(out, F, us, half, lights, detail);
  for (const u of props) prop(out, F, u, 0.55, [[8, 1.3], [15, 1], [20.4, 0.65]], detail);
  if (detail > 2)
    for (const u of us)
      for (const [y, Y] of [[7.1, 7.9], [13.9, 14.8]]) fbox(out, 'trim', F, u - half, u + half, y, Y, 0, 0.1, CARVED);
  if (detail > 1) for (const u of us) flat(out, 'glass', F, u - half * 0.8, u + half * 0.8, 0.3, 1.1, 0.32, GLASS);
  parapet(out, F, a, b, top, crests, detail);
}

/** An eight-sided corner turret with a window in every storey, a blind arcade under its battlements. `open` are the angles that show. */
function turret(out, at, open, detail) {
  const n = 8,
    turn = Math.PI / 8,
    r = 3.45,
    lath = (rows, color, slot = 'stone', o = {}) => lathe(out, slot, at, rows, n, color, { rotation: turn, ...o });
  if (detail < 1) return lath([[FOOT, r, r], [32.6, r, r]], STONE);
  lath([[FOOT, r + 0.3, r + 0.3], [1.7, r + 0.3, r + 0.3], [1.9, r, r], [28, r, r]], STONE, 'stone', { capTop: false });
  for (const y of detail > 1 ? [8, 14.9, 21, 27] : [21, 27]) lath([[y, r, r], [y, r + 0.22, r + 0.22], [y + 0.35, r + 0.22, r + 0.22], [y + 0.45, r, r]], PALE, 'trim', { capTop: false, capBottom: false });
  lath([[28, r, r], [28.6, r + 0.4, r + 0.4], [30.4, r + 0.4, r + 0.4]], STONE);
  const face = r * Math.cos(Math.PI / 8);
  crown(out, at, r + 0.4, 0.55, 30.3, 33.4, 8, detail, { cope: PALE, copeSlot: 'trim', sides: 8, turn, gap: 0.4 });
  for (const a of open) {
    const F = tangent(at, face + 0.02, a);
    ROWS.forEach(([y, Y], i) => {
      const w = 0.55;
      if (i === 3 && detail > 1) {
        const o = arch({ half: w, low: y, spring: Y - 0.8, rise: 0.8 }, 3);
        pane(out, 'glass', F, o, 0.05, GLASS);
        band(out, 'trim', F, o, arch({ half: w + 0.28, low: y, spring: Y - 0.8, rise: 1.1 }, 3), 0.1, PALE);
        return;
      }
      if (detail > 1) {
        flat(out, 'trim', F, -w - 0.3, w + 0.3, y - 0.3, Y + 0.35, 0.03, PALE);
        if (detail > 2) {
          fbox(out, 'trim', F, -w - 0.36, w + 0.36, y - 0.3, y, 0, 0.2, PALE);
          flat(out, 'trim', F, -w, w, y + (Y - y) * 0.62, y + (Y - y) * 0.68, 0.12, PALE);
          for (const h of [y + (Y - y) * 0.3]) flat(out, 'paint', F, -w, w, h - 0.05, h + 0.05, 0.1, SASH);
        }
      }
      flat(out, 'glass', F, -w, w, y, Y, 0.07, GLASS);
    });
    if (detail > 2) {
      const G = tangent(at, (r + 0.4) * Math.cos(Math.PI / 8) + 0.02, a);
      for (const u of [-0.75, 0, 0.75]) pane(out, 'trim', G, arch({ u, half: 0.27, low: 28.8, spring: 29.6, rise: 0.45 }, 2), 0.02, CARVED);
    }
  }
}

/** An end pavilion, `s` = 1 at the west and -1 at the east. */
function pavilion(out, s, detail) {
  const box = s > 0 ? [40.6, -15.9, 57.1, 21.7] : [-56.7, -16.7, -40.4, 21.2],
    [x0, z0, x1, z1] = box,
    F = faces(box),
    mid = 2.6,
    outer = s > 0 ? 'e' : 'w',
    inner = s > 0 ? 'w' : 'e';
  const zs = [-11.8, -5.9, 0, 5.9, 11.8].map((z) => on(outer, z + mid)),
    bs = [-8.9, -2.95, 2.95, 8.9].map((z) => on(outer, z + mid));
  const span = (k, a, b) => (k === 'n' || k === 'e' ? [-b, -a] : [a, b]);
  wall(out, F[outer], ...span(outer, z0, z1), zs, bs, detail, { half: 1.35, crests: [on(outer, mid - 8.9), on(outer, mid), on(outer, mid + 8.9)] });
  const cx = s > 0 ? [44.7, 49.6] : [-49.3, -44.4],
    m = s > 0 ? 47.15 : -46.85;
  for (const k of ['s', 'n']) wall(out, F[k], ...span(k, x0, x1), cx.map((x) => on(k, x)), [on(k, m), on(k, s > 0 ? 41.2 : -41)], detail, { half: 0.95, lights: 2, crests: [on(k, m)], bars: [1, 1] });
  // The inner sides stand free only beyond the wings.
  wall(out, F[inner], ...span(inner, 10.9, z1), [on(inner, 16.4)], [], detail, { half: 0.95, lights: 2, bars: [1, 1] });
  wall(out, F[inner], ...span(inner, z0, -5.9), [on(inner, -11)], [], detail, { half: 0.95, lights: 2, bars: [1, 1] });
  flat(out, 'stone', F[inner], ...span(inner, -5.9, 10.9), 26, 29.4, 0, STONE);
  quad4(out, 'metal', [x0, 28.9, z1], [x1, 28.9, z1], [x1, 28.9, z0], [x0, 28.9, z0], FLAT);
  const t = s > 0 ? [[56.5, 21.3], [56.9, -15.9]] : [[-56.3, 20.9], [-56.1, -16.3]];
  const q = Math.PI / 4;
  const out0 = s > 0 ? 0 : Math.PI;
  turret(out, t[0], s > 0 ? [-q, 0, q, 2 * q, 3 * q] : [q, 2 * q, 3 * q, 4 * q, 5 * q], detail);
  turret(out, t[1], s > 0 ? [-3 * q, -2 * q, -q, 0, q] : [3 * q, 4 * q, 5 * q, 6 * q, 7 * q], detail);
  // Two chimneys over the middle of the outer side.
  for (const z of [-0.4, 5.8]) {
    const at = [s * 55.7, z];
    if (detail < 2) {
      abox(out, 'trim', [at[0] - 0.8, 29, z - 0.8], [at[0] + 0.8, 34.6, z + 0.8], PALE, { bottom: false });
      continue;
    }
    lathe(out, 'trim', at, [[28.9, 1.15, 1.15], [31.6, 1.15, 1.15], [31.9, 0.85, 0.85], [33.5, 0.8, 0.8], [33.9, 1.1, 1.1], [34.8, 1.1, 1.1], [34.8, 0.75, 0.75], [34.3, 0.7, 0.7]], 8, PALE, { rotation: q / 2 });
  }
  porch(out, s, detail);
}
/** The porch in the middle of a pavilion's outer side: a battlemented box with a pointed door. */
function porch(out, s, detail) {
  const box = s > 0 ? [57, -1.2, 64.4, 6.5] : [-64.1, -1.8, -56.6, 5.9],
    F = faces(box),
    z = (box[1] + box[3]) / 2,
    x = (box[0] + box[2]) / 2,
    k = s > 0 ? 'e' : 'w';
  const span = (j) => (j === 's' ? [box[0], box[2]] : j === 'n' ? [-box[2], -box[0]] : j === 'e' ? [-box[3], -box[1]] : [box[1], box[3]]);
  const P = F[k],
    [a, b] = span(k),
    c = on(k, z);
  if (detail < 2) flat(out, 'stone', P, a, b, FOOT, 7, 0, STONE);
  else {
    slab(out, 'stone', P, FOOT, [[a, 7], [b, 7]], [tudor(c, 1.25, 0, 2.7, 1.5, detail > 2 ? 10 : 6)], -0.9, 0, { color: STONE, inside: PALE, rear: false, ends: false });
    flat(out, 'paint', P, c - 1.3, c + 1.3, 0, 3, -0.85, WOOD);
    flat(out, 'glass', P, c - 1.3, c + 1.3, 3, 4.3, -0.85, GLASS);
    for (const u of [c - 2.6, c + 2.6]) light(out, P, { u, half: 0.42, low: 2.2, top: 4.4, d: 0.05 }, detail);
  }
  if (detail < 1) return abox(out, 'stone', [box[0], FOOT, box[1]], [box[2], 8, box[3]], STONE, { bottom: false });
  for (const j of ['n', 's']) {
    const [p, q] = span(j);
    windowed(out, F[j], p, q, FOOT, 7, [on(j, x)], 1.1, [[2.4, 4.8]], detail, { ...opts, bars: [2, 1] });
    bandsLow(out, F[j], p, q, detail);
    crenel(out, F[j], p, q, 7, 8.4, 0.4, detail, { cope: PALE, copeSlot: 'trim', step: 2 });
  }
  bandsLow(out, P, a, b, detail);
  crenel(out, P, a, b, 7, 8.4, 0.4, detail, { cope: PALE, copeSlot: 'trim', step: 2 });
  if (detail > 1) fbox(out, 'stone', P, c - 1, c + 1, 7, 9.3, -0.45, 0.1, STONE);
  quad4(out, 'metal', [box[0], 7.2, box[3]], [box[2], 7.2, box[3]], [box[2], 7.2, box[1]], [box[0], 7.2, box[1]], FLAT);
}
function bandsLow(out, F, a, b, detail) {
  if (detail < 2) return;
  course(out, F, a, b, 6.7, 7, 0.2, PALE, 'trim');
  fbox(out, 'trim', F, a, b, FOOT, 1.2, 0, 0.22, CARVED);
}

/** The wings between the pavilions and the middle, with the long metal attic set back on their roofs. */
function wings(out, detail) {
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [8, 40.6] : [-40.4, -8];
    wall(out, facade([0, 10.9], [1, 0]), a, b, [16.3, 23, 29.7, 36.4].map((x) => s * x), [19.6, 26.3, 33].map((x) => s * x), detail, { half: 1.3, top: 27.6, crests: [19.6, 33].map((x) => s * x) });
    wall(out, facade([0, -5.9], [-1, 0]), s > 0 ? -40.6 : 12.6, s > 0 ? -12.6 : 40.4, [17.4, 23.7, 30, 36.3].map((x) => -s * x), [20.5, 26.8, 33.1].map((x) => -s * x), detail, { half: 1.3, top: 27.6, crests: [20.5, 33.1].map((x) => -s * x) });
    // A low roof of standing seams over a sheer edge.
    const [p, q] = s > 0 ? [16.5, 46.4] : [-46.4, -16.5];
    abox(out, 'metal', [a, 27.7, -5.4], [b, 28.2, 10.4], FLAT, { bottom: false });
    const pts = [[-4.7, 28], [9.4, 28], [9.4, 31.8], [3.5, 33.7], [-4.7, 31.4]];
    for (let i = 0; i < pts.length; i++) {
      const [z, y] = pts[i],
        [Z, Y] = pts[(i + 1) % pts.length];
      if (i) quad4(out, 'metal', [q, y, z], [q, Y, Z], [p, Y, Z], [p, y, z], METAL);
    }
    const end = (x, f) => {
      const o = pts.map(([z, y]) => [x, y, z]);
      fan(out, 'metal', f > 0 ? o.reverse() : o, METAL);
    };
    end(p, -1);
    end(q, 1);
    const [c, d] = s > 0 ? [8.2, 17.4] : [-17.4, -8.2];
    abox(out, 'metal', [c, 27.6, 2], [d, 35.4, 9.8], METAL, { bottom: false });
  }
  abox(out, 'metal', [-8.6, 28, -14.4], [8.6, 34.9, -3], METAL, { bottom: false });
  abox(out, 'metal', [-8.3, 27, -3], [8.3, 33.4, 9], METAL, { bottom: false });
}

/** The auditorium at the back: a half drum of the same four storeys with an arcaded cornice, and a slim turret on each side. */
function drum(out, detail) {
  const R = 12.75,
    C = [0, -16.2],
    n = [8, 12, 24, 40][detail],
    arcPts = Array.from({ length: n + 1 }, (_, i) => {
      const a = (Math.PI * i) / n;
      return [C[0] - R * Math.cos(a), C[1] - R * Math.sin(a)];
    });
  extrude(out, 'stone', [[-R, -5.9], ...arcPts, [R, -5.9]], FOOT, 28.6, STONE, { bottom: false, topSlot: 'metal', topColor: FLAT });
  // Straight sides and the round part share their storeys; `a` runs from the west round the back to the east.
  const step = Math.PI / 9;
  const spots = [];
  for (let i = 0; i < 8; i++) spots.push([tangent(C, R, Math.PI + step * (i + 1)), R * step]);
  const ring = (y, Y, d, slot, color) => {
    const pts = (r) => Array.from({ length: n + 1 }, (_, i) => [C[0] + r * Math.cos(Math.PI + (Math.PI * i) / n), C[1] + r * Math.sin(Math.PI + (Math.PI * i) / n)]);
    const o = pts(R + d),
      k = pts(R - 0.1);
    for (let i = 0; i < n; i++) {
      const [p, q, P, Q] = [o[i], o[i + 1], k[i], k[i + 1]];
      quad4(out, slot, [q[0], y, q[1]], [p[0], y, p[1]], [p[0], Y, p[1]], [q[0], Y, q[1]], color);
      quad4(out, slot, [q[0], Y, q[1]], [p[0], Y, p[1]], [P[0], Y, P[1]], [Q[0], Y, Q[1]], color);
      quad4(out, slot, [p[0], y, p[1]], [q[0], y, q[1]], [Q[0], y, Q[1]], [P[0], y, P[1]], color);
    }
  };
  if (detail < 1) return ring(28.6, 30.2, 0, 'stone', STONE);
  for (const [y, h, d] of detail > 1 ? [[8, 0.3, 0.2], [14.9, 0.3, 0.2], [21, 0.4, 0.22], [26.6, 0.35, 0.3]] : [[21, 0.4, 0.22], [27, 0.4, 0.3]]) ring(y, y + h, d, 'trim', PALE);
  if (detail > 1) ring(FOOT, 1.7, 0.3, 'trim', CARVED);
  const face = (F, u) => {
    for (const [i, [y, Y]] of ROWS.entries()) {
      const w = 0.9;
      if (detail < 2) {
        flat(out, 'glass', F, u - w, u + w, y, Y, 0.12, GLASS);
        continue;
      }
      flat(out, 'trim', F, u - w - 0.28, u + w + 0.28, y - 0.3, Y + 0.3, 0.05, PALE);
      flat(out, 'glass', F, u - w, u + w, y, Y, 0.1, GLASS);
      if (detail < 3) continue;
      fbox(out, 'trim', F, u - w - 0.36, u + w + 0.36, y - 0.3, y, 0, 0.25, PALE);
      fbox(out, 'trim', F, u - w - 0.36, u + w + 0.36, Y, Y + 0.25, 0, 0.22, PALE, { bottom: true });
      flat(out, 'trim', F, u - 0.08, u + 0.08, y, Y, 0.16, PALE);
      if (i < 3) flat(out, 'trim', F, u - w, u + w, y + (Y - y) * 0.62, y + (Y - y) * 0.67, 0.15, PALE);
      else
        for (const m of [u - w / 2, u + w / 2]) {
          tri(out, 'trim', F.P(m - w / 2, Y - 0.9, 0.14), F.P(m, Y, 0.14), F.P(m - w / 2, Y, 0.14), PALE);
          tri(out, 'trim', F.P(m, Y, 0.14), F.P(m + w / 2, Y - 0.9, 0.14), F.P(m + w / 2, Y, 0.14), PALE);
        }
    }
  };
  for (const [F] of spots) face(F, 0);
  for (let i = 0; i <= 8; i++) prop(out, tangent(C, R, Math.PI + step * (i + 0.5)), 0, 0.55, [[8, 1.3], [15, 1], [20.4, 0.65]], detail);
  for (const s of [-1, 1]) face(facade([s * R, -8.3], [0, -s]), 0);
  if (detail > 1) for (let i = 0; i < 9; i++) corbels(out, tangent(C, R, Math.PI + step * (i + 0.5)), (-R * step) / 2, (R * step) / 2, 27, 28.6, 0.42, 0.9, detail, { slot: 'trim', color: PALE });
  // The parapet, higher at the back where a shield stands.
  const k = 18,
    da = Math.PI / k;
  sector(out, 'stone', C, R - 0.3, R + 0.4, Math.PI, 2 * Math.PI, 28.6, 29.7, STONE, n, detail > 1);
  for (let i = 0; i < k; i++) {
    const a = Math.PI + da * (i + 0.25),
      mid = Math.abs(i - (k - 1) / 2) < 1,
      up = mid ? 31.6 : i % 5 === 1 ? 31.2 : 30.7;
    if (detail > 1) sector(out, 'stone', C, R - 0.3, R + 0.4, mid ? a - da * 0.25 : a, mid ? a + da * 0.75 : a + da * 0.55, 29.7, up, STONE, 1);
  }
  for (const s of [-1, 1]) {
    const F = facade([s * R, -11], [0, -s]);
    crenel(out, F, -5.2, 5.1, 28.6, 30.6, 0.5, detail, { cope: PALE, copeSlot: 'trim', step: 2.5 });
    // The slim turret with its corbelled head and dome.
    const at = [s * 13.4, -11.6],
      m = [6, 8, 8, 12][detail];
    lathe(out, 'stone', at, [[FOOT, 1.3, 1.3], [30, 1.15, 1.15], [31, 1.5, 1.5], [33.6, 1.5, 1.5]], m, STONE, { capTop: false });
    lathe(out, 'trim', at, [[33.6, 1.5, 1.5], [33.6, 1.7, 1.7], [34.1, 1.7, 1.7], [35, 1.2, 1.2], [35.6, 0.5, 0.5], [36.4, 0.12, 0.12], [36.9, 0, 0]], m, PALE);
  }
}

/** The entrance: three arched doors between clasping buttresses, the name over them, the window of seven lights and the glass lantern. */
function entrance(out, detail) {
  const X = 8.3,
    Z = 26.9,
    TOP = 16.3,
    F = facade([0, Z], [1, 0]);
  const sideF = [facade([-X, Z], [0, 1]), facade([X, Z], [0, -1])];
  if (detail < 2) {
    flat(out, 'stone', F, -X, X, FOOT, TOP, 0, STONE);
    if (detail) for (const [u, h] of [[-4.2, 1.15], [0, 1.35], [4.2, 1.15]]) pane(out, 'glass', F, tudorLine(u, h, 0, 3.5, 1.3, 4), 0.12, DARK);
    flat(out, 'glass', F, -3.5, 3.5, 9.3, 12.9, 0.15, GLASS);
  } else {
    const n = detail > 2 ? 12 : 6;
    slab(out, 'stone', F, FOOT, [[-X, TOP], [X, TOP]], [tudor(-4.2, 1.6, 0, 3.6, 1.6, n), tudor(0, 1.8, 0, 3.6, 1.8, n), tudor(4.2, 1.6, 0, 3.6, 1.6, n), square(0, 3.5, 9.3, 12.9)], -0.7, 0, { color: STONE, inside: PALE, rear: false, ends: false });
    for (const [u, h, r] of [[-4.2, 1.6, 1.6], [0, 1.8, 1.8], [4.2, 1.6, 1.6]]) {
      fbox(out, 'paint', F, u - h, u + h, 0, 2.7, -1.2, -0.75, WOOD);
      flat(out, 'glass', F, u - h, u + h, 2.7, 3.6 + r, -0.72, GLASS);
      band(out, 'trim', F, tudorLine(u, h, 0, 3.6, r, n / 2), tudorLine(u, h + 0.4, 0, 3.6, r + 0.4, n / 2), 0.1, PALE);
      if (detail < 3) continue;
      fbox(out, 'trim', F, u - h, u + h, 2.6, 2.85, -0.75, -0.55, PALE, { bottom: true });
      for (let i = 1; i < 5; i++) rib(out, 'trim', F, u - h + (2 * h * i) / 5 - 0.06, u - h + (2 * h * i) / 5 + 0.06, 2.8, 3.6 + r * (i === 1 || i === 4 ? 0.7 : 0.95), -0.72, -0.6, PALE);
      for (const y of [0.5, 1, 1.5, 2]) for (let i = 0; i < 4; i++) flat(out, 'paint', F, u - h + (2 * h * (i + 0.18)) / 4, u - h + (2 * h * (i + 0.82)) / 4, y, y + 0.32, -0.72, rgb('4c2f20'));
    }
    tracery(out, F, 0, 3.5, 9.3, 12.9, 7, detail);
    // The name on a carved band.
    fbox(out, 'trim', F, -6.4, 6.4, 6.9, 8.5, 0, 0.12, CARVED);
    if (detail > 2) name(out, F, 'VICTORIA MEMORIAL MUSEUM', 7.2, 0.95);
    course(out, F, -X, X, 8.5, 8.8, 0.3, PALE, 'trim');
    course(out, F, -X, X, 14.4, 14.7, 0.22, PALE, 'trim');
    if (detail > 2) for (const u of [-2.1, 2.1]) moose(out, F, u);
  }
  sideF.forEach((S, i) => {
    const [a, b] = i ? [0, 16] : [-16, 0],
      c = i ? 8.6 : -8.6;
    if (detail < 2) flat(out, 'stone', S, a, b, FOOT, TOP, 0, STONE);
    else {
      slab(out, 'stone', S, FOOT, [[a, TOP], [b, TOP]], [square(c, 3.5, 9.3, 12.9)], -0.6, 0, { color: STONE, inside: PALE, rear: false, ends: false });
      tracery(out, S, c, 3.5, 9.3, 12.9, 7, detail);
      for (const y of [8.5, 14.4]) course(out, S, a, b, y, y + 0.3, 0.25, PALE, 'trim');
      fbox(out, 'trim', S, a, b, FOOT, 1.7, 0, 0.3, CARVED);
    }
  });
  quad4(out, 'metal', [-X, TOP, Z], [X, TOP, Z], [X, TOP, 10.9], [-X, TOP, 10.9], FLAT);
  for (const s of [-1, 1]) {
    // Stepped buttresses clasp the corners.
    const b = (x0, x1, z0, z1, y, Y) => abox(out, 'stone', [Math.min(s * x0, s * x1), y, z0], [Math.max(s * x0, s * x1), Y, z1], STONE, { bottom: false });
    b(6.6, 9.9, 24.4, 28.8, FOOT, 8.3);
    b(6.8, 9.6, 24.7, 28.4, 8.3, 14.4);
    b(6.9, 9.2, 24.9, 27.9, 14.4, 17.2);
    if (detail < 2) continue;
    for (const [x0, x1, z0, z1, y] of [[6.5, 10, 24.3, 28.9, 8], [6.7, 9.7, 24.6, 28.5, 14.1], [6.75, 9.35, 24.75, 28.05, 17]]) abox(out, 'trim', [Math.min(s * x0, s * x1), y, z0], [Math.max(s * x0, s * x1), y + 0.35, z1], PALE);
    abox(out, 'trim', [Math.min(s * 6.4, s * 10.2), FOOT, 24.2], [Math.max(s * 6.4, s * 10.2), 1.6, 29.1], CARVED, { bottom: false });
  }
  if (detail > 1) fbox(out, 'trim', F, -6.8, 6.8, TOP, TOP + 0.35, -0.8, 0.2, PALE, { bottom: true });
  lantern(out, detail);
}
/** A square window of pointed lights with tracery in its head. */
function tracery(out, F, u, half, low, top, n, detail) {
  flat(out, 'glass', F, u - half, u + half, low, top, -0.5, GLASS);
  const w = (2 * half) / n;
  for (let i = 0; i <= n; i++) if (i % n) flat(out, 'trim', F, u - half + i * w - 0.08, u - half + i * w + 0.08, low, top, -0.38, PALE);
  if (detail > 2)
    for (let i = 0; i < n; i++) {
      const l = u - half + i * w,
        m = l + w / 2,
        y = top - 1.1;
      for (const [a, b, c] of [[[l, y - 0.7], [m, y], [l, y]], [[m, y], [l + w, y - 0.7], [l + w, y]], [[l, top - 0.6], [m, top], [l, top]], [[m, top], [l + w, top - 0.6], [l + w, top]]]) tri(out, 'trim', F.P(...a, -0.36), F.P(...b, -0.36), F.P(...c, -0.36), PALE);
      flat(out, 'trim', F, l, l + w, y - 0.05, y + 0.1, -0.35, PALE);
    }
  for (const [a, b, c, d] of [[u - half - 0.7, u + half + 0.7, top + 0.2, top + 0.55], [u - half - 0.4, u + half + 0.4, low - 0.35, low]]) fbox(out, 'trim', F, a, b, c, d, 0, 0.3, PALE, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'trim', F, u + s * (half + 0.55) - 0.15, u + s * (half + 0.55) + 0.15, top - 0.8, top + 0.2, 0, 0.3, PALE, { bottom: true });
}
/** A line of capitals made of strips. */
function name(out, F, text, y, h) {
  const L = { V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]], I: [[0.5, 0, 0.5, 1]], C: [[1, 0.85, 0.3, 1], [0.3, 1, 0, 0.5], [0, 0.5, 0.3, 0], [0.3, 0, 1, 0.15]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], O: [[0.3, 0, 0.7, 0], [0.7, 0, 1, 0.5], [1, 0.5, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0, 0.5], [0, 0.5, 0.3, 0]], R: [[0, 0, 0, 1], [0, 1, 0.9, 0.8], [0.9, 0.8, 0, 0.5], [0.3, 0.5, 1, 0]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]], M: [[0, 0, 0.1, 1], [0.1, 1, 0.5, 0.3], [0.5, 0.3, 0.9, 1], [0.9, 1, 1, 0]], E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.9, 0]], L: [[0, 1, 0, 0], [0, 0, 0.9, 0]], S: [[0, 0.1, 0.8, 0.05], [0.8, 0.05, 0.9, 0.4], [0.9, 0.4, 0.1, 0.65], [0.1, 0.65, 0.3, 1], [0.3, 1, 1, 0.9]], U: [[0, 1, 0.1, 0.1], [0.1, 0.1, 0.9, 0.1], [0.9, 0.1, 1, 1]] };
  const wide = { I: 0.2, M: 0.5, ' ': 0.36 },
    size = [...text].map((c) => (wide[c] ?? 0.38) * h),
    gap = 0.14,
    all = size.reduce((a, b) => a + b + gap, -gap);
  let u = -all / 2;
  [...text].forEach((c, i) => {
    for (const [a, b, p, q] of L[c] ?? []) strip(out, 'trim', F, [u + a * size[i], y + b * h], [u + p * size[i], y + q * h], 0.17, 0.09, STONE);
    u += size[i] + gap;
  });
}
/** A moose's head on the wall between two doors. */
function moose(out, F, u) {
  const p = (a, y, d) => F.P(u + a, y, d);
  limb(out, 'trim', p(0, 5.7, 0.1), p(0, 5.5, 0.6), 0.3, 0.24, 6, PALE);
  limb(out, 'trim', p(0, 5.5, 0.6), p(0, 4.8, 0.85), 0.22, 0.15, 6, PALE);
  for (const s of [-1, 1]) {
    limb(out, 'trim', p(s * 0.1, 5.8, 0.5), p(s * 0.6, 6, 0.4), 0.08, 0.1, 5, PALE);
    limb(out, 'trim', p(s * 0.6, 6, 0.4), p(s * 1.05, 6.5, 0.35), 0.17, 0.05, 5, PALE);
    limb(out, 'trim', p(s * 0.55, 6, 0.4), p(s * 0.7, 6.6, 0.4), 0.09, 0.04, 5, PALE);
  }
}
/** The glass box over the entrance: panes in a grid of steel, its floor a storey above the parapet. */
function lantern(out, detail) {
  const [x0, x1, z0, z1, y0, y1] = [-7.25, 7.25, 9.8, 26.3, 16.3, 36.6];
  const lit = 33.4;
  abox(out, 'glass', [x0, y0, z0], [x1, detail < 1 ? y1 : lit, z1], AQUA, { bottom: false, top: detail < 1 });
  if (detail < 1) return;
  abox(out, 'glass', [x0, lit, z0], [x1, y1, z1], AQUA2, { bottom: false });
  if (detail < 2) return;
  const nx = 9,
    nz = 10,
    ny = 8,
    w = detail > 2 ? 0.045 : 0.09;
  const sidesOf = [[facade([x0, z1], [1, 0]), x1 - x0, nx, y0], [facade([x0, z0], [0, 1]), z1 - z0, nz, y0], [facade([x1, z1], [0, -1]), z1 - z0, nz, y0], [facade([x1, z0], [-1, 0]), x1 - x0, nx, 35]];
  for (const [F, l, n, low] of sidesOf) {
    for (let i = 0; i <= n; i++) {
      const u = Math.min(l - w, Math.max(w, (l * i) / n));
      rib(out, 'paint', F, u - w, u + w, low, y1 + (detail > 2 ? 0.5 : 0.1), 0, 0.1, STEEL);
    }
    for (let i = 1; i <= ny; i++) {
      const y = y0 + ((y1 - y0) * i) / ny;
      if (y > low) flat(out, 'paint', F, 0, l, y - w, y + w * 0.6, 0.12, STEEL);
    }
  }
  // Columns and the whale's gallery seen through the panes.
  if (detail > 2) {
    const F = sidesOf[0][0];
    for (const u of [3.1, 3.7, 4.3, 10.2, 10.8, 11.4]) flat(out, 'paint', F, u - 0.13, u + 0.13, 16.4, 28, 0.04, STEEL);
  }
}

/** A lamp of five globes. */
function lamp(out, [x, z], detail, globes = 5) {
  lathe(out, 'paint', [x, z], [[-0.4, 0.3, 0.3], [0.7, 0.24, 0.24], [0.9, 0.11, 0.11], [4, 0.08, 0.08]], detail > 2 ? 8 : 4, DARK);
  const m = detail > 2 ? 8 : 5;
  ball(out, 'paint', [x, 4.35, z], [0.3, 0.32, 0.3], m, detail > 2 ? 6 : 4, LAMP);
  if (globes < 2) return;
  for (let i = 0; i < 4; i++) {
    const [a, b] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i];
    if (detail > 2) limb(out, 'paint', [x, 3.2, z], [x + a * 0.55, 3.45, z + b * 0.55], 0.05, 0.05, 4, DARK);
    ball(out, 'paint', [x + a * 0.58, 3.75, z + b * 0.58], [0.25, 0.27, 0.25], m, detail > 2 ? 6 : 4, LAMP);
  }
}
/** The paving round the building, the plaza before the doors, the grass roof at the back with its long wall, and the glass pavilion. */
function grounds(out, detail) {
  const y = 0.08;
  const lot = [[-9.2, 60.3], [-9.2, 36.3], [-67.4, 34.8], [-70.8, 32.6], [-71.8, 29], [-71.7, -35], [-35, -35], [-35, -12], [36.6, -12], [36.6, -33], [68.6, -33], [68.6, 35.4], [7.8, 36], [7.8, 60.4]];
  extrude(out, 'paint', lot, FOOT, y, PAVE);
  // The roof garden over the galleries at the back.
  const [x0, z0, x1, z1] = [-35, -48.2, 36.6, -12],
    top = 2.2;
  abox(out, 'paint', [x0, FOOT, z0], [x1, top, z1], WHITE, { bottom: false, top: false });
  quad4(out, 'paint', [x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0], GRASS);
  abox(out, 'paint', [x0, top, z0], [x1, 2.9, z0 + 0.6], WHITE, { bottom: false });
  if (detail > 0) {
    for (const s of [-1, 1]) abox(out, 'paint', [s > 0 ? x1 - 0.4 : x0, top, z0], [s > 0 ? x1 : x0 + 0.4, 2.9, z1], WHITE, { bottom: false });
    abox(out, 'paint', [x0 + 1, top, z0 + 0.7], [x1 - 1, 3.4, z0 + 1.9], STRAW, { bottom: false });
    for (const [a, b, c, d] of [[-33, -40, 34, -37.8], [16.6, -37.8, 18.8, -13], [-19, -37.8, -16.8, -13]]) quad4(out, 'paint', [a, top + 0.03, d], [c, top + 0.03, d], [c, top + 0.03, b], [a, top + 0.03, b], PAVE);
    flat(out, 'paint', facade([x0, 0], [0, 1]), -45, -38.5, 0, 2.05, 0.05, DARK);
    if (detail > 1) flat(out, 'paint', facade([0, z0], [-1, 0]), 20, 33, 0, 2.1, 0.05, DARK);
  }
  // The pavilion of glass at the south-west corner.
  const G = [41.1, -43, 53.7, -35.6];
  abox(out, 'paint', [G[0] - 0.4, FOOT, G[1] - 0.4], [G[2] + 0.4, 0.15, G[3] + 0.4], WHITE, { bottom: false });
  abox(out, 'glass', [G[0], 0.15, G[1]], [G[2], 4.9, G[3]], rgb('8aa7ab'), { bottom: false, top: false });
  abox(out, 'paint', [G[0] - 0.25, 4.9, G[1] - 0.25], [G[2] + 0.25, 5.3, G[3] + 0.25], WHITE);
  if (detail < 1) return;
  if (detail > 1)
    for (const [F, w] of Object.values(sides(G))) {
      const n = Math.round(w / 1.5);
      for (let i = 0; i <= n; i++) flat(out, 'paint', F, Math.max(0, (w * i) / n - 0.05), Math.min(w, (w * i) / n + 0.05), 0.15, 4.9, 0.05, WHITE);
      flat(out, 'paint', F, 0, w, 2.3, 2.42, 0.07, WHITE);
      for (const u of [w * 0.3, w * 0.7]) flat(out, 'paint', F, u - 0.35, u + 0.35, 0.15, 4.9, 0.03, STEEL);
    }
  if (detail < 2) return;
  for (const x of [-11.2, 9.8]) for (const z of [33.2, 45, 56.5]) lamp(out, [x, z], detail);
  for (const x of [-62, -48, -34, -21, 20, 33, 47, 61]) lamp(out, [x, 32.6], detail, 1);
  if (detail > 2) {
    for (const x of [-6, -3, 0.2, 3.4, 6]) abox(out, 'paint', [x - 0.22, 0, 58.6], [x + 0.22, 1.05, 59], WHITE, { bottom: false });
    for (const x of [-7.4, 7.2]) lathe(out, 'paint', [x, 31.4], [[0, 0.55, 0.55], [1, 0.75, 0.75], [1.1, 0.7, 0.7], [1.6, 0.5, 0.5], [1.9, 0, 0]], 10, GRASS);
  }
}

function build(out, detail) {
  for (const s of [-1, 1]) pavilion(out, s, detail);
  wings(out, detail);
  drum(out, detail);
  entrance(out, detail);
  grounds(out, detail);
}
/** The whole block from kilometres away. */
function skyline(out) {
  build(out, 0);
}

/** An opening through a wall, from `low` to a level head at `top`. */
const square = (u, half, low, top) => ({ us: [u - half, u + half], lo: () => low, hi: () => top });

/**
 * A wall between depths d0 and d1 with openings right through it. `top` runs from left to right as [u, y] (two points at one u make a step),
 * `y0` is its foot.
 */
function slab(out, slot, F, y0, top, holes, d0, d1, { color, back = color, inside = color, cope = color, ends = true, rear = true }) {
  const us = [...top.map((p) => p[0]), ...holes.flatMap((h) => h.us)].sort((a, b) => a - b).filter((u, i, a) => !i || u - a[i - 1] > 1e-5);
  for (let i = 0; i + 1 < us.length; i++) {
    const a = us[i],
      b = us[i + 1],
      m = (a + b) / 2;
    const k = top.findIndex((p, j) => j + 1 < top.length && p[0] <= m && top[j + 1][0] >= m);
    const at = (u) => top[k][1] + ((top[k + 1][1] - top[k][1]) * (u - top[k][0])) / (top[k + 1][0] - top[k][0]);
    const run = holes.filter((h) => h.us[0] < m && h.us.at(-1) > m).sort((p, q) => p.lo(m) - q.lo(m));
    let lo = () => y0;
    for (const hi of [...run.map((h) => h.lo), at]) {
      quad4(out, slot, F.P(a, lo(a), d1), F.P(b, lo(b), d1), F.P(b, hi(b), d1), F.P(a, hi(a), d1), color);
      if (rear) quad4(out, slot, F.P(b, lo(b), d0), F.P(a, lo(a), d0), F.P(a, hi(a), d0), F.P(b, hi(b), d0), back);
      const h = run.find((q) => q.lo === hi);
      if (!h) break;
      lo = h.hi;
      quad4(out, slot, F.P(a, hi(a), d1), F.P(b, hi(b), d1), F.P(b, hi(b), d0), F.P(a, hi(a), d0), inside);
      quad4(out, slot, F.P(a, lo(a), d0), F.P(b, lo(b), d0), F.P(b, lo(b), d1), F.P(a, lo(a), d1), inside);
    }
    quad4(out, slot, F.P(a, at(a), d1), F.P(b, at(b), d1), F.P(b, at(b), d0), F.P(a, at(a), d0), cope);
  }
  // The upright sides of the openings, of the steps in the top and of the wall itself.
  const side = (u, y, Y, right, c) => (right ? quad4(out, slot, F.P(u, y, d1), F.P(u, y, d0), F.P(u, Y, d0), F.P(u, Y, d1), c) : quad4(out, slot, F.P(u, y, d0), F.P(u, y, d1), F.P(u, Y, d1), F.P(u, Y, d0), c));
  for (const h of holes) {
    const a = h.us[0],
      b = h.us.at(-1);
    if (h.hi(a) - h.lo(a) > 1e-3) side(a, h.lo(a), h.hi(a), true, inside);
    if (h.hi(b) - h.lo(b) > 1e-3) side(b, h.lo(b), h.hi(b), false, inside);
  }
  for (let i = 0; i + 1 < top.length; i++) if (Math.abs(top[i][0] - top[i + 1][0]) < 1e-5 && Math.abs(top[i][1] - top[i + 1][1]) > 1e-3) side(top[i][0], Math.min(top[i][1], top[i + 1][1]), Math.max(top[i][1], top[i + 1][1]), top[i][1] > top[i + 1][1], color);
  if (!ends) return;
  side(top[0][0], y0, top[0][1], false, color);
  side(top.at(-1)[0], y0, top.at(-1)[1], true, color);
}

/** The four faces of a block; along each, the position is the model's own x or z (use `on` to place something there). */
const faces = ([x0, z0, x1, z1]) => ({ n: facade([0, z0], [-1, 0]), s: facade([0, z1], [1, 0]), e: facade([x1, 0], [0, -1]), w: facade([x0, 0], [0, 1]) });
const on = (side, c) => (side === 'n' || side === 'e' ? -c : c);

/** The tangent plane of a round tower at angle `a` (0 is +X, a quarter turn is +Z). */
const tangent = ([x, z], r, a) => facade([x + r * Math.cos(a), z + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** A battlemented parapet on a wall between depths -t and 0: solid up to the sills, then merlons with copings. */
function crenel(out, F, u0, u1, y, Y, t, detail, { slot = 'stone', color = STONE, cope = CAST, copeSlot = 'cast', step = 2, gap = 0.42 } = {}) {
  const h = Y - y,
    sill = y + h * 0.52;
  if (detail < 2) return fbox(out, slot, F, u0, u1, y, y + h * 0.8, -t, 0, color);
  fbox(out, slot, F, u0, u1, y, sill, -t, 0, color);
  if (detail === 3) fbox(out, copeSlot, F, u0, u1, sill, sill + 0.1, -t - 0.05, 0.07, cope, { bottom: true });
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    s = (u1 - u0) / (n + 1 - gap);
  for (let i = 0; i <= n; i++) {
    const a = u0 + (i * (u1 - u0 - s * (1 - gap))) / n,
      b = a + s * (1 - gap);
    fbox(out, slot, F, a, b, sill, Y - (detail === 3 ? 0.14 : 0), -t, 0, color);
    if (detail === 3) fbox(out, copeSlot, F, a - 0.05, b + 0.05, Y - 0.14, Y, -t - 0.06, 0.08, cope, { bottom: true });
  }
}

/** A block of a ring between radii r0 and r1 and angles a0 and a1. */
function sector(out, slot, [x, z], r0, r1, a0, a1, y, Y, color, m = 1, bottom = false) {
  const p = (r, a, h) => [x + r * Math.cos(a), h, z + r * Math.sin(a)];
  for (let i = 0; i < m; i++) {
    const a = a0 + ((a1 - a0) * i) / m,
      b = a0 + ((a1 - a0) * (i + 1)) / m;
    quad4(out, slot, p(r1, b, y), p(r1, a, y), p(r1, a, Y), p(r1, b, Y), color);
    quad4(out, slot, p(r0, a, y), p(r0, b, y), p(r0, b, Y), p(r0, a, Y), color);
    quad4(out, slot, p(r1, b, Y), p(r1, a, Y), p(r0, a, Y), p(r0, b, Y), color);
    if (bottom) quad4(out, slot, p(r1, a, y), p(r1, b, y), p(r0, b, y), p(r0, a, y), color);
  }
  if (a1 - a0 > 6.28) return;
  quad4(out, slot, p(r1, a0, y), p(r0, a0, y), p(r0, a0, Y), p(r1, a0, Y), color);
  quad4(out, slot, p(r0, a1, y), p(r1, a1, y), p(r1, a1, Y), p(r0, a1, Y), color);
}

/** The battlements round a tower: a solid ring and `n` merlons; `lift(angle)` raises some of them. */
function crown(out, at, r, t, y, Y, n, detail, { slot = 'stone', color = STONE, cope = CAST, copeSlot = 'cast', turn = 0, gap = 0.42, sides, lift = () => 0 } = {}) {
  const h = Y - y,
    m = sides ?? [8, 12, 20, 32][detail];
  if (detail < 2) return sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, y + h * 0.78, color, m);
  const sill = y + h * 0.5;
  sector(out, slot, at, r - t, r, turn, turn + 6.28319, y, sill, color, m);
  for (let i = 0; i < n; i++) {
    const a = turn + ((i + gap / 2) / n) * 6.28319,
      b = turn + ((i + 1 - gap / 2) / n) * 6.28319;
    const up = Y + lift((a + b) / 2);
    sector(out, slot, at, r - t, r, a, b, sill, up - (detail === 3 ? 0.14 : 0), color, detail === 3 && !sides ? 2 : 1);
    if (detail === 3) sector(out, copeSlot, at, r - t - 0.06, r + 0.07, a - 0.02, b + 0.02, up - 0.14, up, cope, 1, true);
  }
}

/** Blocks in a row under something that stands out from a wall: machicolation. */
function corbels(out, F, u0, u1, y, Y, d, step, detail, { slot = 'cast', color = CAST } = {}) {
  if (detail < 2) return;
  const n = Math.max(1, Math.round((u1 - u0) / step)),
    s = (u1 - u0) / n;
  for (let i = 0; i < n; i++) {
    const m = u0 + s * (i + 0.5),
      w = s * 0.27;
    if (detail === 3) {
      fbox(out, slot, F, m - w, m + w, y + (Y - y) * 0.45, Y, -0.02, d, color, { bottom: true });
      fbox(out, slot, F, m - w, m + w, y, y + (Y - y) * 0.5, -0.02, d * 0.5, color, { bottom: true });
    } else rib(out, slot, F, m - w, m + w, y, Y, 0, d * 0.7, color);
  }
}

/** The head of a four-centred arch as heights over its springing, from left to right. */
const tudorHead = (half, rise, n) => Array.from({ length: n + 1 }, (_, i) => {
  const t = -Math.cos((Math.PI * i) / n);
  return [half * t, rise * (0.6 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.4 * (1 - Math.abs(t)))];
});
/** An opening right through a wall (see `slab`) under a four-centred arch. */
function tudor(u, half, low, spring, rise, n) {
  const p = tudorHead(half, rise, n);
  return {
    us: p.map(([a]) => u + a),
    lo: () => low,
    hi: (x) => {
      const t = Math.min(1, Math.abs(x - u) / half);
      return spring + rise * (0.6 * Math.sqrt(Math.max(0, 1 - t * t)) + 0.4 * (1 - t));
    },
  };
}
/** The outline of such an arch on a wall. */
const tudorLine = (u, half, low, spring, rise, n) => [[u - half, low], ...tudorHead(half, rise, n).map(([a, y]) => [u + a, spring + y]), [u + half, low]];

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

/** A round bar tapering from a to b (3D points): a limb, a pole, a barrel. */
function limb(out, slot, a, b, ra, rb, n, color, caps = 3) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const s = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
  const u0 = cr(t, s),
    m = Math.hypot(...u0),
    u = u0.map((v) => v / m),
    w = cr(t, u);
  const at = (c, r, i) => { const q = (i / n) * 2 * Math.PI; return c.map((v, k) => v + r * (Math.cos(q) * u[k] + Math.sin(q) * w[k])); };
  for (let i = 0; i < n; i++) {
    const p = [at(a, ra, i), at(a, ra, i + 1), at(b, rb, i + 1), at(b, rb, i)];
    if (rb < 1e-4) tri(out, slot, p[0], p[1], b, color);
    else quad4(out, slot, ...p, color);
  }
  const ring = (c, r) => Array.from({ length: n }, (_, i) => at(c, r, i));
  if (caps & 1 && ra > 1e-4) fan(out, slot, ring(a, ra).reverse(), color);
  if (caps & 2 && rb > 1e-4) fan(out, slot, ring(b, rb), color);
}

const POSE = { lf: [-0.07, 0, 0.02], lk: [-0.065, 0.26, 0.02], rf: [0.07, 0, 0], rk: [0.065, 0.26, 0.03], hip: [0, 0.5, 0], neck: [0, 0.83, 0], le: [-0.17, 0.62, 0], lh: [-0.15, 0.46, 0.06], re: [0.17, 0.62, 0], rh: [0.15, 0.46, 0.06] };

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

