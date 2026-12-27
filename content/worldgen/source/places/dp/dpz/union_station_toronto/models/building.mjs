/**
 * Union Station, Toronto: the buff limestone head house of 1914-27 (Ross and Macdonald, Hugh Jones, John Lyle) with its long loggia of
 * twenty-two plain Roman Doric columns along Front Street, three-storey wings, arched corner pavilions and the Great Hall rising behind; and
 * the low Bush train shed of 1930 over the tracks, crossed by the glass roof of 2014, with Bay Street and York Street passing under it.
 *
 * Frame (footprint.json): the origin is the middle of the mapped station, +Z is the front to Front Street (north-north-west), +X runs along
 * it to the west. Heights are those of the public lidar survey of 2023 over the pavement of Front Street, Y = 0.
 */

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const STONE = rgb('b5a68d'),
  PALE = rgb('beb097'),
  GRAVEL = rgb('8b857b'),
  SLATE = rgb('5f6064'),
  SHED = rgb('c3c1b8'),
  PIT = rgb('1f2122'),
  STEEL = rgb('4a5557'),
  CONCRETE = rgb('a39e93'),
  COPPER = rgb('8fb09c'),
  GLASS = rgb('2f3a3d'),
  GREEN = rgb('4b6155'),
  CLOUD = rgb('a9c0b9'),
  PAVE = rgb('a8a49b'),
  SASH = rgb('54604f');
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

/** A column with its base and capital: 'ionic', 'corinthian' or 'doric'. */
function column(out, [x, z], r, y0, y1, detail, { order = 'ionic', color = PALE, slot = 'trim', along = [1, 0], cap = color } = {}) {
  const sides = [6, 8, 12, 20][detail];
  const c = order === 'corinthian' ? r * 2.3 : r * 1.1;
  if (detail < 2) {
    lathe(out, slot, [x, z], [[y0, r, r], [y1, r * 0.88, r * 0.88]], sides, color);
    if (detail) abox(out, slot, [x - r * 1.25, y1 - c, z - r * 1.25], [x + r * 1.25, y1, z + r * 1.25], cap);
    return;
  }
  abox(out, slot, [x - r * 1.36, y0, z - r * 1.36], [x + r * 1.36, y0 + r * 0.4, z + r * 1.36], color, { bottom: false });
  lathe(out, slot, [x, z], [[y0 + r * 0.4, r * 1.3, r * 1.3], [y0 + r * 0.7, r * 1.3, r * 1.3], [y0 + r * 0.8, r * 1.04, r * 1.04], [y0 + (y1 - y0) * 0.35, r, r], [y1 - c, r * 0.86, r * 0.86]], sides, color, { capTop: false });
  if (order === 'corinthian') {
    lathe(out, slot, [x, z], [[y1 - c, r * 0.95, r * 0.95], [y1 - c * 0.62, r * 1.12, r * 1.12], [y1 - c * 0.6, r * 0.98, r * 0.98], [y1 - c * 0.3, r * 1.28, r * 1.28], [y1 - c * 0.14, r * 1.46, r * 1.46]], detail === 3 ? 12 : 8, cap, { capBottom: true });
    abox(out, slot, [x - r * 1.36, y1 - c * 0.14, z - r * 1.36], [x + r * 1.36, y1, z + r * 1.36], cap);
    if (detail === 3)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) abox(out, slot, [x + sx * r * 1.08 - r * 0.2, y1 - c * 0.42, z + sz * r * 1.08 - r * 0.2], [x + sx * r * 1.08 + r * 0.2, y1 - c * 0.13, z + sz * r * 1.08 + r * 0.2], cap);
    return;
  }
  lathe(out, slot, [x, z], [[y1 - c, r * 0.86, r * 0.86], [y1 - c * 0.7, r * 1.2, r * 1.2], [y1 - c * 0.4, r * 1.2, r * 1.2]], sides, cap);
  abox(out, slot, [x - r * 1.22, y1 - c * 0.42, z - r * 1.22], [x + r * 1.22, y1, z + r * 1.22], cap);
  if (order !== 'ionic') return;
  // Volutes at the four corners, their scrolls seen from the front and the back.
  const [ax, az] = along;
  for (const s of [-1, 1]) {
    const cx = x + ax * s * r * 1.22,
      cz = z + az * s * r * 1.22;
    const f = facade([cx - az * r * 1.12, cz + ax * r * 1.12], [ax, az]);
    const n = detail === 3 ? 10 : 6,
      rr = r * 0.44,
      y = y1 - c * 0.62;
    const rim = (d) => Array.from({ length: n }, (_, i) => f.P(rr * Math.cos((i / n) * 6.28318), y + rr * Math.sin((i / n) * 6.28318), d));
    const a = rim(0),
      b = rim(-2.24 * r);
    fan(out, slot, a, cap);
    fan(out, slot, b.slice().reverse(), cap);
    for (let i = 0; i < n; i++) quad4(out, slot, b[i], b[(i + 1) % n], a[(i + 1) % n], a[i], cap);
  }
}

/** A wall from u0 to u1 with rows of plain windows let into it: `us` their middles, `rows` [low, top] from the ground up. */
function windowed(out, F, u0, u1, y0, y1, us, half, rows, detail, slot = 'stone', color = STONE) {
  if (detail < 2) {
    flat(out, slot, F, u0, u1, y0, y1, 0, color);
    for (const [a, b] of rows)
      if (detail) for (const u of us) flat(out, 'glass', F, u - half, u + half, a, b, 0.12, GLASS);
      else flat(out, 'glass', F, us[0] - half, us.at(-1) + half, a + (b - a) * 0.28, b - (b - a) * 0.28, 0.3, GLASS);
    return;
  }
  const D = -0.45;
  let y = y0;
  for (const [a, b] of rows) {
    flat(out, slot, F, u0, u1, y, a, 0, color);
    y = b;
    const edges = [u0, ...us.flatMap((u) => [u - half, u + half]), u1];
    for (let i = 0; i < edges.length; i += 2) flat(out, slot, F, edges[i], edges[i + 1], a, b, 0, color);
    for (const u of us) {
      const l = u - half,
        r = u + half;
      flat(out, 'glass', F, l, r, a, b, D, GLASS);
      quad4(out, slot, F.P(l, a, 0), F.P(l, a, D), F.P(l, b, D), F.P(l, b, 0), color);
      quad4(out, slot, F.P(r, a, D), F.P(r, a, 0), F.P(r, b, 0), F.P(r, b, D), color);
      quad4(out, slot, F.P(l, a, 0), F.P(r, a, 0), F.P(r, a, D), F.P(l, a, D), color);
      quad4(out, slot, F.P(l, b, D), F.P(r, b, D), F.P(r, b, 0), F.P(l, b, 0), color);
      if (detail < 3) continue;
      const m = (a + b) / 2;
      rib(out, 'paint', F, u - 0.05, u + 0.05, a, b, D, D + 0.1, SASH);
      flat(out, 'paint', F, l, r, m - 0.06, m + 0.06, D + 0.12, SASH);
      course(out, F, l - 0.12, r + 0.12, a - 0.2, a, 0.14);
    }
  }
  flat(out, slot, F, u0, u1, y, y1, 0, color);
}

const FOOT = -1.3,
  C = 1.1, // the middle of the colonnade
  FRONT = 58.2, // the wall of the wings
  REAR = 8.5,
  TOP = 18.7,
  CAP = 12.7; // the top of the columns

/** The two cornices that run round the whole head house: the main one over the frieze and the dentilled one under the parapet. */
function cornices(out, F, a, b, top, detail, ends = 0) {
  if (detail < 1) return;
  course(out, F, a - ends * 0.8, b + ends * 0.8, 15.2, 16, 0.8);
  course(out, F, a - ends * 0.45, b + ends * 0.45, top - 0.8, top, 0.45);
  if (detail < 2) return;
  course(out, F, a - ends * 0.45, b + ends * 0.45, 14.9, 15.2, 0.45);
  course(out, F, a - ends * 0.12, b + ends * 0.12, 13.4, 13.65, 0.14);
  course(out, F, a - ends * 0.15, b + ends * 0.15, FOOT, 0.7, 0.18);
  if (detail < 3) return;
  const n = Math.round((b - a) / 0.62),
    w = ((b - a) / n) * 0.27;
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(out, 'trim', F, u - w, u + w, top - 1.12, top - 0.8, 0, 0.3, PALE, { bottom: true });
  }
}

/** A corner pavilion's face: an arched opening between pairs of pilasters, small windows over it, wreaths in the frieze. */
function pavilion(out, F, w, windows, top, detail, door) {
  const h = 1.75,
    spring = 7.1,
    low = door ? 0.2 : 1;
  flatArch(out, F, 0, w, h, low, spring, top, windows, detail);
  cornices(out, F, 0, w, top, detail, 0);
  if (detail < 2) return;
  for (const u of [0.95, 3, w - 3, w - 0.95]) {
    fbox(out, 'stone', F, u - 0.8, u + 0.8, FOOT, 13.4, 0, 0.2, STONE);
    fbox(out, 'trim', F, u - 0.92, u + 0.92, 12.7, 13.4, 0, 0.32, PALE, { bottom: true });
    if (detail > 2) ring(out, F, u, 14.3, 0.42, 0.12, 12, 0.18);
  }
  if (door) fbox(out, 'trim', F, w / 2 - 0.45, w / 2 + 0.45, spring + h - 0.15, spring + h + 1.2, 0, 0.55, PALE, { bottom: true });
}
function flatArch(out, F, a, b, h, low, spring, top, windows, detail) {
  const u = (a + b) / 2,
    n = [2, 6, 8, 16][detail];
  const row = Array.from({ length: windows }, (_, i) => u + (i - (windows - 1) / 2) * 2.7);
  if (detail < 2) {
    flat(out, 'stone', F, a, b, FOOT, top, 0, STONE);
    pane(out, 'glass', F, arch({ u, half: h, low, spring, round: true }, 3), 0.12, GREEN);
    for (const m of row) flat(out, 'glass', F, m - 0.75, m + 0.75, 10.4, 12.7, 0.12, GLASS);
    return;
  }
  slab(out, 'stone', F, FOOT, [[a, 9.4], [b, 9.4]], [headed(u, h, low, spring, n)], -1, 0, { color: STONE, rear: false, ends: false });
  windowed(out, F, a, b, 9.4, top, row, 0.75, [[10.4, 12.7]], detail);
  const o = arch({ u, half: h, low, spring, round: true }, 6);
  pane(out, 'glass', F, o, -0.9, GREEN);
  if (detail > 2) grille(out, F, u, h, low, spring, -0.9);
}
/** The bronze-green glazing of a tall arch. */
function grille(out, F, u, h, low, spring, d) {
  for (let i = -3; i <= 3; i++) {
    const m = u + (h * i) / 4,
      w = i % 2 ? 0.05 : 0.09;
    rib(out, 'paint', F, m - w, m + w, low, spring + Math.sqrt(h * h - (m - u) * (m - u)) * 0.98, d, d + 0.15, SASH);
  }
  for (const [y, t] of [[low + 2.7, 0.3], [low + 4.4, 0.06], [low + 5.8, 0.06], [spring, 0.12]]) flat(out, 'paint', F, u - h, u + h, y - t, y + t, d + 0.18, SASH);
}

/** A flat roof with a low parapet round it, and a court let into it if there is one. */
function deck(out, [x0, z0, x1, z1], y, detail, court) {
  const ringOf = ([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d]];
  if (detail < 2) {
    extrude(out, 'roof', ringOf([x0, z0, x1, z1]), y - 1, y - 0.05, GRAVEL, { holes: court ? [ringOf(court)] : [], bottom: false });
    return;
  }
  const t = 0.5;
  extrude(out, 'trim', ringOf([x0, z0, x1, z1]), y - 0.5, y, PALE, { holes: [ringOf([x0 + t, z0 + t, x1 - t, z1 - t])] });
  extrude(out, 'roof', ringOf([x0 + t, z0 + t, x1 - t, z1 - t]), y - 0.9, y - 0.4, GRAVEL, { holes: court ? [ringOf(court)] : [] });
}
/** A pyramid skylight on its curb. */
function lantern(out, x, z, r, y, detail) {
  const s = r * 0.12;
  if (detail > 2) abox(out, 'paint', [x - r, y - 0.2, z - r], [x + r, y + 0.35, z + r], STEEL, { bottom: false });
  hip(out, 'glass', [x - r, z - r, x + r, z + r], y + (detail > 2 ? 0.35 : 0), [x - s, z - s, x + s, z + s], y + 1.4, CLOUD);
}

/** The long wings either side of the colonnade, three storeys of windows each, with a pavilion at the street corner. */
function wings(out, detail) {
  const rows = [[1.2, 4.1], [6.1, 8.8], [10.7, 13]];
  const spread = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * (i + 0.5)) / n);
  for (const s of [-1, 1]) {
    // s = -1: the east wing towards Bay Street; s = 1: the west wing towards York Street.
    const end = s < 0 ? -110.8 : 117.3,
      inner = s < 0 ? C - 40.1 : C + 40.1,
      pw = 14,
      pd = s < 0 ? 12 : 14,
      top = 20.9;
    const [x0, x1] = [Math.min(end, inner), Math.max(end, inner)];
    // Front Street.
    const N = facade([0, FRONT], [1, 0]),
      [a, b] = s < 0 ? [end + pw, inner] : [inner, end - pw];
    windowed(out, N, a, b, FOOT, TOP, spread(a + (s > 0 ? 0.8 : 0), b - (s < 0 ? 0.8 : 0), s < 0 ? 14 : 15), 0.92, rows, detail);
    cornices(out, N, a, b, TOP, detail);
    // The street at the end of the wing; the pavilion takes the corner.
    const E = facade([end, s < 0 ? 0 : 0], [0, -s]),
      q = (z) => (s < 0 ? z : -z);
    const lo = Math.min(q(REAR), q(FRONT - pd)),
      hi = Math.max(q(REAR), q(FRONT - pd));
    windowed(out, E, lo, hi, FOOT, TOP, spread(lo + 0.6, hi - 0.6, 9), 0.92, rows, detail);
    cornices(out, E, lo, hi, TOP, detail);
    // Towards the tracks only the upper windows show over the shed.
    const S = facade([0, REAR], [-1, 0]);
    windowed(out, S, -x1, -x0, FOOT, TOP, spread(-x1 + 1, -x0 - 1, 16), 0.92, [[10.9, 13], [15, 16.6]], detail);
    if (detail > 1) course(out, S, -x1, -x0, TOP - 0.5, TOP, 0.25);
    const court = s > 0 ? [41.5, 31.6, 92, 40.8] : null;
    deck(out, [x0, REAR, x1, FRONT], TOP, detail, court);
    if (court) {
      const [cx, cz, dx, dz] = court,
        m = (cz + dz) / 2,
        floor = 9.2;
      abox(out, 'roof', [cx, floor - 0.5, cz], [dx, floor, dz], GRAVEL, { bottom: false });
      const inside = [[facade([cx, cz], [1, 0]), dx - cx, 9], [facade([dx, dz], [-1, 0]), dx - cx, 9], [facade([dx, cz], [0, 1]), dz - cz, 2]];
      for (const [F, w, n] of inside) windowed(out, F, 0, w, floor - 0.3, TOP - 0.4, spread(0, w, n), 0.8, [[10.7, 13], [14.6, 16.6]], Math.min(detail, 2));
      if (detail > 2) for (let i = 0; i < 3; i++) lantern(out, cx + 13 + i * 13, m, 1.1, floor, 2);
    }
    // The pavilion.
    const px = s < 0 ? [end - 0.4, end + pw] : [end - pw, end + 0.4],
      pz = [FRONT - pd, FRONT + 0.4];
    pavilion(out, facade([px[0], pz[1]], [1, 0]), pw + 0.4, 3, top, detail, true);
    pavilion(out, facade(s < 0 ? [px[0], pz[0]] : [px[1], pz[1]], [0, -s]), pd + 0.4, 2, top, detail, false);
    for (const [F, w] of [[facade([px[1], pz[0]], [-1, 0]), pw + 0.4], [facade(s < 0 ? [px[1], pz[1]] : [px[0], pz[0]], [0, s]), pd + 0.4]]) flat(out, 'stone', F, 0, w, TOP - 1, top, 0, STONE);
    if (detail > 1) {
      // The small returns where the pavilion stands out from the wings.
      flat(out, 'stone', facade(s < 0 ? [px[1], pz[1]] : [px[0], FRONT], [0, s]), 0, 0.4, FOOT, TOP, 0, STONE);
      flat(out, 'stone', facade(s < 0 ? [end, pz[0]] : [px[1], pz[0]], [-1, 0]), 0, 0.4, FOOT, TOP, 0, STONE);
    }
    deck(out, [px[0], pz[0], px[1], pz[1]], top, detail);
    hip(out, 'paint', [px[0] + 1.6, pz[0] + 1.6, px[1] - 1.6, pz[1] - 1.6], top - 0.45, [(px[0] + px[1]) / 2 - 1.4, (pz[0] + pz[1]) / 2 - 0.4, (px[0] + px[1]) / 2 + 1.4, (pz[0] + pz[1]) / 2 + 0.4], top + 1.5, s < 0 ? GRAVEL : SLATE);
    // Skylights and plant on the roofs.
    if (detail > 1) for (let i = 0; i < 7; i++) lantern(out, inner + s * (6 + i * 8), 53.5, 1.5, TOP - 0.4, detail);
  }
  if (detail < 1) return;
  if (detail > 1) for (let i = 0; i < 6; i++) for (const z of [28, 41]) if (z < 40 || i < 5) lantern(out, -46 - i * 8, z, 1.6, TOP - 0.4, detail);
  abox(out, 'paint', [-88, TOP - 0.6, 14.5], [-76, TOP + 5.6, 24], COPPER, { bottom: false });
  abox(out, 'paint', [-76, TOP - 0.6, 15], [-68, TOP + 3, 20], STEEL, { bottom: false });
  abox(out, 'paint', [-78, TOP - 0.6, 29], [-74, TOP + 4.6, 34.5], STEEL, { bottom: false });
}

/** The loggia: four columns stand forward at each end, fourteen between them, under one entablature and a tall inscribed parapet. */
function loggia(out, detail) {
  const N = facade([C, 0], [1, 0]),
    top = 20.3,
    W = 40.1,
    P = [25.2, 39.6],
    IN = FRONT + 0.3,
    OUT = FRONT + 2.9,
    BACK = 52.6;
  // The wall behind the columns.
  const wall = facade([C, BACK], [1, 0]);
  const us = Array.from({ length: 13 }, (_, i) => (i - 6) * 3.5);
  windowed(out, wall, -24.8, 24.8, FOOT, CAP, us, 0.85, [[0.5, 3.2], [4.8, 11]], detail);
  if (detail > 2) for (const u of us) for (const k of [-0.3, 0.3]) rib(out, 'paint', wall, u + k - 0.04, u + k + 0.04, 4.8, 11, -0.45, -0.3, SASH);
  for (const s of [-1, 1]) {
    const mid = s * 32.4,
      F = facade([C + mid, BACK], [1, 0]);
    if (detail < 2) {
      flat(out, 'stone', F, -7.6, 7.6, FOOT, CAP, 0, STONE);
      if (detail < 1) flat(out, 'glass', F, -4.6, 4.6, 0.3, 9.2, 0.3, GREEN);
      else for (const u of [-4.05, 0, 4.05]) pane(out, 'glass', F, arch({ u, half: 1.6, low: 0.3, spring: 8.4, round: true }, 3), 0.12, GREEN);
    } else {
      const holes = [-4.05, 0, 4.05].map((u) => headed(u, 1.62, 0.3, 8.4, detail > 2 ? 14 : 8));
      slab(out, 'stone', F, FOOT, [[-7.6, CAP], [7.6, CAP]], holes, -0.9, 0, { color: STONE, rear: false, ends: false });
      for (const u of [-4.05, 0, 4.05]) {
        pane(out, 'glass', F, arch({ u, half: 1.62, low: 0.3, spring: 8.4, round: true }, 6), -0.8, GREEN);
        if (detail > 2) grille(out, F, u, 1.62, 0.3, 8.4, -0.8);
      }
    }
    // The ends of the loggia and the piers behind the four forward columns.
    const e = s * W;
    flat(out, 'stone', facade([C + e, s < 0 ? FRONT + 0.4 : BACK], [0, s]), 0, FRONT + 0.4 - BACK, FOOT, CAP, 0, STONE);
    if (detail > 1) for (const u of [s * 26.3, s * 38.5]) abox(out, 'stone', [C + u - 0.8, FOOT, BACK], [C + u + 0.8, CAP, BACK + 0.9], STONE, { bottom: false });
    if (detail > 1) for (const u of [26.35, 30.4, 34.4, 38.45]) if (detail > 2 || u < 30) column(out, [C + s * u, 57], 0.85, 0.3, CAP, detail, { order: 'doric' });
  }
  const shaft = (at, r) => (detail ? column(out, at, r, 0.3, CAP, detail, { order: 'doric' }) : abox(out, 'trim', [at[0] - r, 0.3, at[1] - r], [at[0] + r, CAP, at[1] + r], PALE, { bottom: false, top: false }));
  for (let i = 0; i < 14; i++) shaft([C + (i - 6.5) * 3.5, IN - 1.05], 0.92);
  for (const s of [-1, 1]) for (const u of [26.35, 30.4, 34.4, 38.45]) shaft([C + s * u, OUT - 1.1], 0.95);
  // Paving, a step up from the square.
  const plan = (g, x = 0) => [[C - W - x, BACK - 1], [C + W + x, BACK - 1], [C + W + x, IN + g], [C + P[1] + g, IN + g], [C + P[1] + g, OUT + g], [C + P[0] - g, OUT + g], [C + P[0] - g, IN + g], [C - P[0] + g, IN + g], [C - P[0] + g, OUT + g], [C - P[1] - g, OUT + g], [C - P[1] - g, IN + g], [C - W - x, IN + g]];
  extrude(out, 'trim', plan(0.35), FOOT, 0.3, PAVE);
  // The entablature over the columns, then the parapet with its panels, and the roof.
  const mass = (g, y, Y, slot = 'trim', color = PALE) => extrude(out, slot, plan(g), y, Y, color);
  mass(-0.25, CAP, 15.2);
  mass(0.75, 15.2, 16);
  mass(-0.35, 16, detail > 0 ? 19.3 : top, 'stone', STONE);
  if (detail > 0) mass(0.25, 19.3, top);
  if (detail > 0) extrude(out, 'roof', plan(-0.9, -0.6), top - 0.3, top + 0.02, GRAVEL);
  if (detail < 2) return;
  mass(-0.12, 13.6, 13.8);
  mass(0.2, 14.8, 15.2);
  mass(-0.15, 18.7, 19.3);
  const M = facade([C, IN - 0.35], [1, 0]),
    Q = facade([C, OUT - 0.35], [1, 0]);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const u = s * [26.35, 30.4, 34.4, 38.45][i];
      if (detail > 2) ring(out, facade([C, OUT - 0.25], [1, 0]), u, 14.3, 0.5, 0.1, 12, 0.2);
      fbox(out, 'trim', Q, u - 0.6, u + 0.6, 16, 16.35, -0.2, 0.7, PALE);
    }
    for (const u of [27.2, 32.4, 37.6]) fbox(out, 'trim', Q, s * u - (u === 32.4 ? 2 : 0.9), s * u + (u === 32.4 ? 2 : 0.9), 16.5, 18.4, 0, 0.1, PALE);
    // The oval shields at the ends of the inscription.
    lathe(out, 'trim', [C + s * 22.6, IN - 0.35], [[16.4, 0.5, 0.2], [17.35, 0.85, 0.3], [18.4, 0.45, 0.2]], detail > 2 ? 12 : 8, PALE);
  }
  // Dentils, and the inscription as three quiet lines of raised blocks.
  const k = 0.62;
  if (detail > 2) for (let u = -24.4; u < 24.6; u += k) fbox(out, 'trim', M, u, u + k * 0.55, 18.4, 18.72, 0, 0.26, PALE, { bottom: true });
  if (detail > 2) {
    const SHADE = rgb('8d7f68');
    const words = (list, y, h, w, gap) => {
      let u = -list.reduce((t, c) => t + (c ? w + gap : w), -gap) / 2;
      for (const c of list) {
        if (c) flat(out, 'paint', M, u, u + w, y, y + h, 0.02, SHADE);
        u += c ? w + gap : w;
      }
    };
    const letters = 'UNION STATION';
    let u = -10.8;
    for (const c of letters) {
      if (c !== ' ') glyph(out, M, c, u, 17.25, 1, 1.05, SHADE);
      u += c === ' ' ? 1.7 : c === 'I' ? 1.1 : 1.75;
    }
    words([1, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1], 16.7, 0.24, 0.34, 0.2);
  }
  for (let i = -4; i <= 4; i++) lantern(out, C + i * 8, 55.6, 1.7, top, detail);
}
/** A capital letter of strips: enough of the alphabet for the name over the columns. */
function glyph(out, F, c, u, y, w, h, color) {
  const L = { U: [[0, 1, 0, 0.2], [0, 0.2, 0.3, 0], [0.3, 0, 0.7, 0], [0.7, 0, 1, 0.2], [1, 0.2, 1, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], I: [[0.2, 0, 0.2, 1]], O: [[0.3, 0, 0.7, 0], [0.7, 0, 1, 0.3], [1, 0.3, 1, 0.7], [1, 0.7, 0.7, 1], [0.7, 1, 0.3, 1], [0.3, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.3, 0]], S: [[0, 0.15, 0.4, 0], [0.4, 0, 0.9, 0.2], [0.9, 0.2, 0.1, 0.75], [0.1, 0.75, 0.5, 1], [0.5, 1, 0.9, 0.85]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]], A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]] }[c];
  for (const [a, b, p, q] of L) strip(out, 'paint', F, [u + a * w, y + b * h], [u + p * w, y + q * h], 0.03, 0.14, color);
}

/** The Great Hall: a long block over the roofs, a great lunette in each end, and a low hipped roof. */
function greatHall(out, detail) {
  const [x0, z0, x1, z1] = [C - 39.6, 21.3, C + 40.4, 51],
    top = 29.6,
    base = 16;
  const N = facade([C, z1], [1, 0]),
    S = facade([C, z0], [-1, 0]),
    zc = 36.2;
  windowed(out, N, -39.6, 40.4, base, top, [-30, -20, -10, 0, 10, 20, 30], 0.8, [[22.6, 24.6]], detail);
  flat(out, 'stone', S, -40.4, 39.6, base, top, 0, STONE);
  for (const s of [-1, 1]) {
    const F = facade([s < 0 ? x0 : x1, zc], [0, -s]),
      l = s < 0 ? z0 - zc : zc - z1,
      r = s < 0 ? z1 - zc : zc - z0,
      low = s > 0 ? 10 : 18.9,
      foot = s > 0 ? 9 : base,
      h = 5.6,
      spring = 20.6;
    const o = arch({ half: h, low, spring, round: true }, [3, 5, 7, 12][detail]);
    if (detail < 2) {
      flat(out, 'stone', F, l, r, foot, top, 0, STONE);
      pane(out, 'glass', F, o, 0.15, GLASS);
    } else {
      slab(out, 'stone', F, foot, [[l, top], [r, top]], [headed(0, h, low, spring, detail > 2 ? 24 : 14)], -0.8, 0, { color: STONE, rear: false, ends: false });
      pane(out, 'glass', F, o, -0.7, GLASS);
      band(out, 'trim', F, arch({ half: h, low: spring, spring: spring + 0.001, round: true }, detail > 2 ? 12 : 7), arch({ half: h + 0.7, low: spring, spring: spring + 0.001, round: true }, detail > 2 ? 12 : 7), 0.06, PALE);
      const bars = detail > 2 ? 9 : 5;
      for (let i = 1; i < bars; i++) {
        const u = -h + (2 * h * i) / bars;
        rib(out, 'paint', F, u - 0.09, u + 0.09, low, spring + Math.sqrt(h * h - u * u) * 0.98, -0.7, -0.45, SASH);
      }
      for (const y of [low + 2.2, spring, spring + 2.8]) if (y < spring + 1 || detail > 2) {
        const w = y > spring ? Math.sqrt(h * h - (y - spring) * (y - spring)) : h;
        flat(out, 'paint', F, -w, w, y - 0.12, y + 0.12, -0.42, SASH);
      }
    }
    if (detail > 0) course(out, F, l - 0.3, r + 0.3, top - 0.7, top, 0.3);
  }
  if (detail > 0) for (const F of [N, S]) course(out, F, -40.4, 40.4, top - 0.7, top, 0.3);
  hip(out, 'paint', [x0 - 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3], top, [x0 + 14, zc - 0.2, x1 - 14, zc + 0.2], 34.2, SLATE);
  if (detail < 1) return;
  // Chimney at the west end, vents on the slopes and the long skylights over the rooms behind the hall.
  abox(out, 'stone', [x1 - 3.6, 28, 23.2], [x1 - 0.9, 33.8, 25.4], STONE, { bottom: false });
  abox(out, 'stone', [x0 + 1.2, 28, 23.2], [x0 + 3.6, 32.2, 25.4], STONE, { bottom: false });
  if (detail > 1) for (let i = 0; i < 7; i++) for (const s of [-1, 1]) {
    const z = zc + s * 9.6;
    abox(out, 'paint', [C - 27 + i * 9 - 1.2, 30.6, z - 0.6], [C - 27 + i * 9 + 1.2, 31.9, z + 0.6], STEEL, { bottom: false });
  }
  const R = facade([C, 12], [-1, 0]);
  windowed(out, R, -40.1, 40.1, 6, TOP, Array.from({ length: 16 }, (_, i) => (i - 7.5) * 4.8), 0.92, [[10.9, 13], [15, 16.6]], detail);
  deck(out, [C - 40.1, 12, C + 40.1, z0], TOP, detail);
  for (const [a, b] of [[-36, -2], [2, 36]]) {
    const y = TOP - 0.4;
    for (const z of [14.6, 17.8]) {
      quad4(out, 'glass', [C + a, y, z + 1.4], [C + b, y, z + 1.4], [C + b, y + 2.3, z], [C + a, y + 2.3, z], CLOUD);
      quad4(out, 'glass', [C + b, y, z - 1.4], [C + a, y, z - 1.4], [C + a, y + 2.3, z], [C + b, y + 2.3, z], CLOUD);
      for (const [x, d] of [[a, -1], [b, 1]]) tri(out, 'paint', ...(d > 0 ? [[C + x, y, z + 1.4], [C + x, y, z - 1.4]] : [[C + x, y, z - 1.4], [C + x, y, z + 1.4]]), [C + x, y + 2.3, z], STEEL);
    }
  }
}

const PASS = [[-150.5, -130], [129.5, 151]], // Bay Street and York Street
  EDGE = 7.6,
  EAVES = 8.6,
  LID = 9.7,
  DECK = 5;
/** The train shed: a concrete viaduct with two streets through it, an open platform hall and a flat roof slit by smoke ducts. */
function shed(out, detail) {
  const parts = [[-177.5, -72.6, -64.6], [-64.6, -86, 177.6]];
  const wallTo = (F, a, b, y, Y, d = 0, color = CONCRETE, slot = 'trim') => b - a > 0.01 && flat(out, slot, F, a, b, y, Y, d, color);
  // Long sides: concrete to the platforms, then darkness behind posts under the eaves.
  const side = (F, a, b, cuts) => {
    const free = [];
    let u = a;
    for (const [p, q] of cuts.sort((i, j) => i[0] - j[0])) {
      if (q < a || p > b) continue;
      free.push([u, p]);
      u = q;
    }
    free.push([u, b]);
    for (const [p, q] of free) wallTo(F, p, q, FOOT, DECK);
    for (const [p, q] of cuts) if (q > a && p < b) wallTo(F, p, q, 4.6, DECK);
    wallTo(F, a, b, DECK, EAVES, -1.4, PIT, 'paint');
    quad4(out, 'trim', F.P(a, DECK, 0), F.P(b, DECK, 0), F.P(b, DECK, -1.4), F.P(a, DECK, -1.4), CONCRETE);
    if (detail > 1) {
      const n = Math.round((b - a) / (detail > 2 ? 9 : 18));
      for (let i = 0; i <= n; i++) {
        const m = a + 0.3 + ((b - a - 0.6) * i) / n;
        fbox(out, 'paint', F, m - 0.2, m + 0.2, DECK, EAVES, -0.5, -0.1, STEEL);
      }
    }
  };
  const flip = PASS.map(([a, b]) => [-b, -a]);
  side(facade([0, -72.6], [-1, 0]), 64.6, 177.5, flip);
  side(facade([0, -86], [-1, 0]), -177.6, 64.6, flip);
  side(facade([0, EDGE], [1, 0]), -177.5, -110.8, PASS);
  side(facade([0, EDGE], [1, 0]), 117.3, 177.6, PASS);
  wallTo(facade([-64.6, -86], [0, 1]), 0, 13.4, FOOT, LID - 0.3);
  // The ends, open to the tracks from the ground up under low arched trusses.
  for (const [x, z0, s] of [[-177.5, -72.6, -1], [177.6, -86, 1]]) {
    const F = facade([x, s < 0 ? z0 : EDGE], [0, -s]),
      L = EDGE - z0;
    wallTo(F, 0, L, FOOT, EAVES, -2.5, PIT, 'paint');
    const n = detail < 1 ? 1 : 5;
    for (let i = 0; i <= n; i++) fbox(out, 'trim', F, Math.max(0, (L * i) / n - 0.5), Math.min(L, (L * i) / n + 0.5), FOOT, EAVES, -2.5, 0, CONCRETE);
    if (detail > 1)
      for (let i = 0; i < n; i++) {
        const a = (L * i) / n,
          w = L / n,
          k = detail > 2 ? 10 : 6;
        for (let j = 0; j < k; j++) {
          const at = (t) => EAVES - 0.1 - 1.9 * Math.pow(Math.abs(2 * t - 1), 2.4);
          const p = j / k,
            q = (j + 1) / k;
          quad4(out, 'paint', F.P(a + w * p, at(p), -0.1), F.P(a + w * q, at(q), -0.1), F.P(a + w * q, EAVES, -0.1), F.P(a + w * p, EAVES, -0.1), STEEL);
        }
      }
  }
  // Under the viaduct: walls of the two street passages and the ceiling over them.
  for (const [a, b] of PASS) {
    const z0 = a < 0 ? -72.6 : -86,
      len = EDGE - z0;
    wallTo(facade([a, EDGE], [0, -1]), 0, len, FOOT, 4.6);
    wallTo(facade([b, z0], [0, 1]), 0, len, FOOT, 4.6);
    quad4(out, 'trim', [a, 4.6, z0], [b, 4.6, z0], [b, 4.6, EDGE], [a, 4.6, EDGE], CONCRETE);
    if (detail > 1) for (let z = z0 + 6; z < EDGE - 4; z += detail > 2 ? 9 : 18) abox(out, 'trim', [(a + b) / 2 - 0.45, FOOT, z - 0.45], [(a + b) / 2 + 0.45, 4.6, z + 0.45], CONCRETE, { bottom: false, top: false });
  }
  // The roof.
  for (const [x0, z0, x1] of parts) {
    const ringOf = (g) => [[x0 - (x0 < -100 ? g : 0), z0 - g], [x1 + (x1 > 100 ? g : 0), z0 - g], [x1 + (x1 > 100 ? g : 0), EDGE], [x0 - (x0 < -100 ? g : 0), EDGE]];
    extrude(out, 'paint', ringOf(0.6), EAVES, LID - 0.35, STEEL, { topColor: SHED });
  }
  // The strip of flat roof between the shed and the head house.
  abox(out, 'roof', [-110.7, 7, EDGE - 0.4], [117.2, 9.1, 12.2], GRAVEL);
  const runs = [[-177.3, -36], [41, 177.4]];
  for (const [a, b] of runs)
    for (let i = 0; i < 10; i++) {
      const z = 3 - i * 8.1;
      if (z < -71 && a < 0) continue;
      const y = LID - 0.35;
      if (detail < 1) {
        if (i % 2) quad4(out, 'paint', [a, y + 0.3, z + 0.8], [b, y + 0.3, z + 0.8], [b, y + 0.3, z - 0.8], [a, y + 0.3, z - 0.8], PIT);
        continue;
      }
      if (detail > 1) for (const s of [-1, 1]) abox(out, 'paint', [a, y - 0.1, z + s * 0.75 - 0.18], [b, y + 0.55, z + s * 0.75 + 0.18], SHED, { bottom: false });
      quad4(out, 'paint', [a, y + 0.12, z + 0.6], [b, y + 0.12, z + 0.6], [b, y + 0.12, z - 0.6], [a, y + 0.12, z - 0.6], PIT);
      if (detail > 1 && i < 9 && !(z < -66 && a < 0)) quad4(out, 'paint', [a, y + 0.1, z - 3.85], [b, y + 0.1, z - 3.85], [b, y + 0.1, z - 4.25], [a, y + 0.1, z - 4.25], STEEL);
    }
  if (detail < 1) return;
  for (const [x, z, w, h] of [[-52, -14, 4, 3.4], [-90, -28, 4.4, 4.6], [68, -7, 5, 3.6], [73, -48, 6, 5], [96, -31, 3.4, 3], [84, -64, 4, 3], [100, -72, 3.4, 3]]) abox(out, 'paint', [x - w / 2, LID - 0.5, z - w / 2], [x + w / 2, LID + h, z + w / 2], STEEL, { bottom: false });
  if (detail < 2) return;
  for (const [x, zs] of [[118, [-1, -13, -29, -45, -61, -70]], [163, [-25, -41, -57, -66]], [-166, [-12, -28, -44, -58]]])
    for (const z of zs) {
      abox(out, 'paint', [x - 2.4, LID - 0.5, z - 1.4], [x + 2.4, LID + 1, z + 1.4], STEEL, { bottom: false });
      hip(out, 'paint', [x - 2.6, z - 1.6, x + 2.6, z + 1.6], LID + 1, [x - 2.6, z - 0.01, x + 2.6, z + 0.01], LID + 2.4, STEEL);
    }
}
/** The glass roof of 2014 over the middle of the platforms, standing clear of the old shed on its glazed sides. */
function atrium(out, detail) {
  const low = 20.6,
    top = 22.8;
  const b = [-31.5, -85, 36.5, 0.2],
    o = [-35.4, -90.5, 40.2, 3.4];
  for (const [F, w] of [[facade([b[0], b[3]], [1, 0]), b[2] - b[0]], [facade([b[2], b[1]], [-1, 0]), b[2] - b[0]], [facade([b[0], b[1]], [0, 1]), b[3] - b[1]], [facade([b[2], b[3]], [0, -1]), b[3] - b[1]]]) {
    flat(out, 'glass', F, 0, w, LID - 0.6, low, 0, GLASS);
    if (detail < 2) continue;
    const n = Math.round(w / (detail > 2 ? 3.4 : 8.5));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(w - 0.12, Math.max(0.12, (w * i) / n));
      rib(out, 'paint', F, u - 0.12, u + 0.12, LID - 0.6, low, 0, 0.25, CLOUD);
    }
    for (const y of [13.4, 17]) fbox(out, 'paint', F, 0, w, y - 0.12, y + 0.12, 0, 0.2, CLOUD, { bottom: true });
  }
  const c = 2.2,
    ringOf = (g) => {
      const [x0, z0, x1, z1] = [o[0] + g, o[1] + g, o[2] - g, o[3] - g];
      return detail < 1 ? [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] : [[x0 + c, z0], [x1 - c, z0], [x1, z0 + c], [x1, z1 - c], [x1 - c, z1], [x0 + c, z1], [x0, z1 - c], [x0, z0 + c]];
    };
  extrude(out, 'glass', ringOf(0), low, top, CLOUD);
  if (detail < 1) return;
  for (let i = 0; i < 7; i++) {
    const z = o[1] + 8 + i * 13;
    abox(out, 'paint', [o[0] + 3, top - 0.1, z - 0.25], [o[2] - 3, top + 0.35, z + 0.25], STEEL, { bottom: false });
  }
  if (detail < 2) return;
  const n = detail > 2 ? 18 : 9;
  for (let i = 1; i < n; i++) {
    const x = o[0] + ((o[2] - o[0]) * i) / n;
    abox(out, 'paint', [x - 0.07, top - 0.1, o[1] + 1], [x + 0.07, top + 0.08, o[3] - 1], rgb('8ea8a0'), { bottom: false });
  }
  if (detail > 2) for (let i = 1; i < 28; i++) abox(out, 'paint', [o[0] + 1, top - 0.1, o[1] + i * 3.35 - 0.05], [o[2] - 1, top + 0.06, o[1] + i * 3.35 + 0.05], rgb('8ea8a0'), { bottom: false });
}

/** The copper-roofed link over York Street with the entrance building beyond it, the glass-covered moats before the wings and the square. */
function ground(out, detail) {
  // Link and entrance building.
  const L = [[facade([117.3, 19.5], [1, 0]), 0, 34], [facade([117.3, EDGE], [-1, 0]), -34, 0]];
  for (const [F, a, b] of L) {
    flat(out, 'stone', F, a, b, 4.6, 11.6, 0, STONE);
    if (F === L[0][0]) for (let i = 0; i < 6; i++) flat(out, 'glass', F, 2.6 + i * 5.4, 6 + i * 5.4, 6.6, 9.8, 0.08, GLASS);
  }
  quad4(out, 'trim', [117.3, 4.6, EDGE], [151.3, 4.6, EDGE], [151.3, 4.6, 19.5], [117.3, 4.6, 19.5], CONCRETE);
  quad4(out, 'paint', [117.3, 11.6, 19.7], [151.3, 11.6, 19.7], [151.3, 12.6, 13.5], [117.3, 12.6, 13.5], COPPER);
  quad4(out, 'paint', [151.3, 11.6, EDGE], [117.3, 11.6, EDGE], [117.3, 12.6, 13.5], [151.3, 12.6, 13.5], COPPER);
  abox(out, 'trim', [117.3, FOOT, EDGE], [129.5, 4.6, 19.5], CONCRETE, { bottom: false });
  abox(out, 'stone', [151, FOOT, 4], [178, 13.6, 21.6], STONE, { bottom: false, topSlot: 'roof', topColor: GRAVEL });
  if (detail > 1) {
    const F = facade([151, 21.6], [1, 0]);
    course(out, F, 0, 27, 12.8, 13.6, 0.3);
    for (let i = 0; i < 6; i++) flat(out, 'glass', F, 2 + i * 4.2, 4.2 + i * 4.2, 6.4, 10, 0.06, GLASS);
    for (let i = 0; i < 4; i++) flat(out, 'glass', F, 3 + i * 6, 6.6 + i * 6, 0.2, 3.2, 0.06, GLASS);
  }
  // Moats.
  for (const [a, b, z] of [[-96.4, -41.6, 68.6], [45.6, 103.4, 69]]) {
    const zi = FRONT + 0.05;
    extrude(out, 'glass', [[a + 0.5, zi], [b - 0.5, zi], [b - 0.5, z - 0.5], [a + 0.5, z - 0.5]], FOOT, 0.75, CLOUD);
    const w = [[facade([a, z], [1, 0]), b - a], [facade([a, zi], [0, 1]), z - zi], [facade([b, z], [0, -1]), z - zi]];
    for (const [F, l] of w) fbox(out, 'trim', F, 0, l, FOOT, 1.1, -0.5, 0, PALE);
    if (detail > 1) for (let i = 1, n = detail > 2 ? 22 : 11; i < n; i++) abox(out, 'paint', [a + ((b - a) * i) / n - 0.08, 0.6, zi], [a + ((b - a) * i) / n + 0.08, 0.86, z - 0.4], rgb('d6dcd8'), { bottom: false });
  }
  // The square along Front Street, to the curb.
  extrude(out, 'paint', [[-118, 50], [118, 50], [118, 75.5], [112, 78.5], [-112, 78.5], [-118, 75.5]], FOOT, 0.12, PAVE);
  if (detail > 2) {
    const dark = rgb('77756f');
    for (const s of [-1, 1]) {
      const m = C + s * 32.4;
      quad4(out, 'paint', [m - 7.4, 0.15, 78], [m + 7.4, 0.15, 78], [m + 7.4, 0.15, 61.8], [m - 7.4, 0.15, 61.8], dark);
    }
    for (let x = -108; x < 112; x += 24) for (const z of [74.6]) lathe(out, 'paint', [x, z], [[0, 0.16, 0.16], [7.4, 0.09, 0.09], [7.5, 0.34, 0.34], [8.2, 0.3, 0.3], [8.5, 0, 0]], 8, STEEL);
  }
}

function build(out, detail) {
  wings(out, detail);
  loggia(out, detail);
  greatHall(out, detail);
  shed(out, detail);
  atrium(out, detail);
  ground(out, detail);
}
/** The whole station from kilometres away. */
function skyline(out) {
  build(out, 0);
}

/** An opening through a wall under a half-round head that springs at `spring`. */
const headed = (u, half, low, spring, n) => ({
  us: Array.from({ length: n + 1 }, (_, i) => u - half * Math.cos((Math.PI * i) / n)),
  lo: () => low,
  hi: (x) => spring + Math.sqrt(Math.max(0, half * half - (x - u) * (x - u))),
});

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

