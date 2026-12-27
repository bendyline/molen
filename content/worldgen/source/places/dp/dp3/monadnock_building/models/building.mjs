/**
 * Monadnock Building, Chicago: the northern half by Burnham & Root (1889-1891), sixteen storeys on brick walls
 * almost two metres thick, and the southern half by Holabird & Roche (1892-1893) with its terracotta base,
 * arcade and cornice.
 *
 * Frame: +Z runs south along Dearborn Street, +X east, Y = 0 is the pavement. The northern half follows the
 * measured drawings of the Historic American Buildings Survey (HABS ILL,16-CHIG,88): storeys, windows, the bays'
 * plan, the flare of the foot and of the parapet, and the corners whose chamfer widens as it climbs. Heights
 * and the houses on the roof come from USGS lidar (2017).
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  terracotta: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const BRICK = rgb('6d5b54'),
  REVEAL = rgb('54433d'),
  GRANITE = rgb('8d6e63'),
  CLAY = rgb('7d6156'),
  CLAYLIGHT = rgb('8c6d61'),
  CLAYDARK = rgb('5f463d'),
  SOUTHBRICK = rgb('6a5750');
const GLASS = rgb('4a535a'),
  SHADE = rgb('b3ad8e'),
  SASH = rgb('3d3733'),
  FAR = rgb('5d5550'),
  SHOP = rgb('3c4043'),
  DOOR = rgb('b08a4c');
const ROOF = rgb('8f8a84'),
  HOUSE = rgb('7a6a61');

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

const HX = 10.1, // half the width
  N = -61, // the north front on Jackson Boulevard
  S = 61,
  JOIN = -0.9;

/** The outer walls' lines, each with u = 0 where the drawings start to count: the north corners and the south ones. */
const NORTH = facade([0, N], [-1, 0]),
  EAST = facade([HX, N], [0, -1]),
  WEST = facade([-HX, N], [0, 1]),
  SOUTH = facade([0, S], [1, 0]),
  SOUTHEAST = facade([HX, S], [0, -1]),
  SOUTHWEST = facade([-HX, S], [0, 1]);
/** An interval t0..t1 metres from the corner, on a side where u runs with s. */
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

const chance = (a, b) => {
  const s = Math.sin(a * 91.7 + b * 47.3) * 9631.1;
  return s - Math.floor(s);
};

/** A window: a blind drawn part of the way, the meeting rail, and, nearby, the brick's thickness round it. */
function sash(out, F, a, b, y, Y, detail, { d = 0, low = d, deep = 0.34, slot = 'brick', color = REVEAL } = {}) {
  if (detail === 2) return quad4(out, 'glass', F.P(a, y, low + 0.05), F.P(b, y, low + 0.05), F.P(b, Y, d + 0.05), F.P(a, Y, d + 0.05), chance(a, y) < 0.42 ? FAR : GLASS);
  const k = -deep;
  flat(out, 'glass', F, a, b, y, Y, k, GLASS);
  quad4(out, slot, F.P(a, y, k), F.P(a, y, low), F.P(a, Y, d), F.P(a, Y, k), color);
  quad4(out, slot, F.P(b, y, low), F.P(b, y, k), F.P(b, Y, k), F.P(b, Y, d), color);
  quad4(out, slot, F.P(a, y, low), F.P(b, y, low), F.P(b, y, k), F.P(a, y, k), color);
  quad4(out, slot, F.P(a, Y, k), F.P(b, Y, k), F.P(b, Y, d), F.P(a, Y, d), color);
  const m = (y + Y) / 2;
  flat(out, 'glass', F, a, b, m - 0.05, m + 0.05, k + 0.07, SASH);
  const h = chance(a * 3.1, y * 1.7);
  if (h < 0.7) flat(out, 'glass', F, a + 0.08, b - 0.08, Y - (Y - y) * (0.18 + h * 0.5), Y - 0.04, k + 0.05, SHADE);
}

/** A stretch of wall with a grid of windows let into it. */
function punched(out, slot, F, u0, u1, y0, y1, cols, rows, color, detail, options = {}) {
  if (detail === 3) {
    let at = u0;
    for (const [a, b] of cols) {
      flat(out, slot, F, at, a, y0, y1, 0, color);
      let y = y0;
      for (const [low, high] of rows) {
        flat(out, slot, F, a, b, y, low, 0, color);
        sash(out, F, a, b, low, high, detail, { slot, ...options });
        y = high;
      }
      flat(out, slot, F, a, b, y, y1, 0, color);
      at = b;
    }
    return flat(out, slot, F, at, u1, y0, y1, 0, color);
  }
  flat(out, slot, F, u0, u1, y0, y1, 0, color);
  if (detail === 1) for (const [a, b] of cols) flat(out, 'glass', F, a, b, rows[0][0], rows.at(-1)[1], 0.12, FAR);
  if (detail === 2) for (const [a, b] of cols) for (const [low, high] of rows) sash(out, F, a, b, low, high, detail);
}

/** The outline of a canted bay as [u, d]: half its width at the wall, half its front, how far it stands out. */
const canted = (u, half, front, depth) => [[u - half, 0], [u - front, depth], [u + front, depth], [u + half, 0]];
const plan = (F, ring) => ring.map(([u, d]) => { const p = F.P(u, 0, d); return [p[0], p[2]]; });

/** The faces between two outlines of a bay at two heights. */
function between(out, slot, F, a, y, b, Y, color) {
  for (let i = 0; i + 1 < a.length; i++) {
    const p = [F.P(a[i][0], y, a[i][1]), F.P(a[i + 1][0], y, a[i + 1][1]), F.P(b[i + 1][0], Y, b[i + 1][1]), F.P(b[i][0], Y, b[i][1])];
    tri(out, slot, p[0], p[1], p[2], color);
    tri(out, slot, p[0], p[2], p[3], color);
  }
}

/** A bay's three walls with a window in each side and two in the front. */
function bay(out, F, u, half, front, depth, y0, y1, rows, color, detail, side, pair) {
  const ring = plan(F, canted(u, half, front, depth));
  for (let i = 0; i < 3; i++) {
    const G = wallFace(ring[i], ring[i + 1]),
      c = G.length / 2;
    const cols = i === 1 ? [[c - pair[1], c - pair[0]], [c + pair[0], c + pair[1]]] : [[c - side, c + side]];
    punched(out, 'brick', G, 0, G.length, y0, y1, detail === 1 && i === 1 ? [[c - pair[1], c + pair[1]]] : cols, rows, color, detail, { deep: 0.2 });
  }
}

// ---- The northern half: levels off the measured drawings.
const LINE = 4.5, // the string over the ground floor
  FOOTING = 7.2, // where the flare of the foot has died away
  FLARE = 58.9, // where the parapet begins to swell
  TOP = 61.8;
const STOREY = 3.54;
const THIRD = [8.6, 11.3];
const ROWS = [THIRD, ...Array.from({ length: 12 }, (_, i) => [12.5 + i * STOREY, 14.9 + i * STOREY])];
const LAST = [55.2, 57.5];
const swell = [[FLARE, 0], [59.8, 0.09], [60.7, 0.28], [TOP, 0.62]];
/** How far the corner is cut back at a height, and how far the wall stands out at the foot. */
const chamfer = (y) => Math.max(0, ((y - FOOTING) / (TOP - FOOTING)) * 0.95);
const foot = (y) => (y <= LINE ? 0.32 : Math.max(0, (0.32 * (FOOTING - y)) / (FOOTING - LINE)));

/** One front of the northern half: `len` long from `u0`, with bays and single windows at the given places. */
function massive(out, F, u0, u1, ends, bays, singles, shops, doors, detail) {
  const cut = (y) => [u0 + (ends[0] ? chamfer(y) - foot(y) : 0), u1 - (ends[1] ? chamfer(y) - foot(y) : 0)];
  const W = 0.8,
    near = detail > 1;
  // Ground floor.
  const [a0, a1] = cut(0);
  flat(out, 'brick', F, a0, a1, -1.2, LINE, 0.32, BRICK);
  // The slope of the foot, with the second floor's windows in it.
  const low = cut(LINE),
    high = cut(FOOTING);
  const holes = [...bays.map((u) => [u - 2.45, u + 2.45]), ...singles.map((u) => [u - W, u + W])].sort((p, q) => p[0] - q[0]);
  const slope = (a, b, y, Y, A = a, B = b) => quad4(out, 'brick', F.P(a, y, foot(y)), F.P(b, y, foot(y)), F.P(B, Y, foot(Y)), F.P(A, Y, foot(Y)), BRICK);
  if (detail < 3) {
    slope(low[0], low[1], LINE, FOOTING, high[0], high[1]);
    if (near) for (const [a, b] of holes) sash(out, F, a, b, 4.7, 6.8, detail, { d: foot(6.8), low: foot(4.7) });
  } else {
    let at = low[0],
      top = high[0];
    for (const [a, b] of holes) {
      slope(at, a, LINE, FOOTING, top, a);
      slope(a, b, LINE, 4.65);
      slope(a, b, 6.85, FOOTING);
      sash(out, F, a, b, 4.65, 6.85, detail, { d: foot(6.85), low: foot(4.65), deep: 0.1 });
      if (b - a > 3) for (const m of [-1.05, 1.05]) flat(out, 'glass', F, (a + b) / 2 + m - 0.07, (a + b) / 2 + m + 0.07, 4.65, 6.85, 0.02, SASH);
      at = top = b;
    }
    slope(at, low[1], LINE, FOOTING, top, high[1]);
  }
  // The shaft: walls between the bays, each with its column of windows, up to the swelling.
  const marks = [...bays.map((u) => [u - 2.85, u + 2.85])].sort((p, q) => p[0] - q[0]);
  let at = null;
  for (let i = 0; i <= marks.length; i++) {
    const a = i ? marks[i - 1][1] : null,
      b = i < marks.length ? marks[i][0] : null;
    const from = a ?? high[0],
      to = b ?? high[1];
    const inner = singles.filter((u) => u > from && u < to).map((u) => [u - W, u + W]);
    // The corner strips narrow as the chamfer grows.
    const l = a ?? (ends[0] ? u0 + 1.15 : u0),
      r = b ?? (ends[1] ? u1 - 1.15 : u1);
    if (a === null && ends[0]) quad4(out, 'brick', F.P(high[0], FOOTING, 0), F.P(l, FOOTING, 0), F.P(l, FLARE, 0), F.P(cut(FLARE)[0], FLARE, 0), BRICK);
    if (b === null && ends[1]) quad4(out, 'brick', F.P(r, FOOTING, 0), F.P(high[1], FOOTING, 0), F.P(cut(FLARE)[1], FLARE, 0), F.P(r, FLARE, 0), BRICK);
    punched(out, 'brick', F, l, r, FOOTING, FLARE, inner, [...ROWS, LAST], BRICK, detail);
    at = b;
  }
  for (const u of bays) {
    const row = [-1.86, -0.6, 0.66, 1.92].map((k) => k - 0.03);
    // Over the bay the wall is itself again, with four windows abreast.
    punched(out, 'brick', F, u - 2.85, u + 2.85, 54.95, FLARE, detail === 1 ? [[u - 2.4, u + 2.4]] : row.map((k) => [u + k - 0.5, u + k + 0.5]), [LAST], BRICK, detail);
    bay(out, F, u, 2.85, 1.79, 0.78, 8.1, 54, ROWS, BRICK, detail, 0.46, [0.2, 1.48]);
    const full = canted(u, 2.85, 1.79, 0.78);
    const steps = near ? [[canted(u, 2.75, 1.7, 0.02), 7.05], [canted(u, 2.8, 1.72, 0.5), 7.25], [canted(u, 2.84, 1.78, 0.72), 7.65], [full, 8.1]] : [[canted(u, 2.75, 1.7, 0.02), 7.05], [full, 8.1]];
    for (let i = 0; i + 1 < steps.length; i++) between(out, 'brick', F, ...steps[i], ...steps[i + 1], BRICK);
    if (near) flat(out, 'brick', F, u - 2.85, u + 2.85, FOOTING - 0.2, 8.2, -0.02, BRICK);
    else flat(out, 'brick', F, u - 2.85, u + 2.85, FOOTING, 8.2, 0, BRICK);
    const cap = canted(u, 3.2, 1.98, 1.08);
    if (near) {
      between(out, 'brick', F, full, 54, canted(u, 2.98, 1.86, 0.88), 54.5, BRICK);
      between(out, 'brick', F, canted(u, 2.98, 1.86, 0.88), 54.5, cap, 54.85, BRICK);
      between(out, 'terracotta', F, cap, 54.85, cap, 55, CLAY);
    } else between(out, 'brick', F, full, 54, cap, 55, BRICK);
    fan(out, 'terracotta', cap.map(([p, d]) => F.P(p, 55, d)), CLAYLIGHT);
  }
  // The parapet swells outward like a papyrus capital.
  const steps = near ? swell : [swell[0], swell[3]];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [y, d] = steps[i],
      [Y, D] = steps[i + 1];
    const p = cut(y),
      q = cut(Y);
    quad4(out, 'brick', F.P(p[0] - (ends[0] ? d : 0), y, d), F.P(p[1] + (ends[1] ? d : 0), y, d), F.P(q[1] + (ends[1] ? D : 0), Y, D), F.P(q[0] - (ends[0] ? D : 0), Y, D), BRICK);
  }
  if (!detail) return;
  // Shop fronts under the bays, doors and small windows between them.
  for (const u of bays) {
    flat(out, 'glass', F, u - 2.45, u + 2.45, 0.5, 3.6, 0.38, SHOP);
    if (detail < 3) continue;
    for (const k of [-2.45, 0.9, 2.3]) flat(out, 'terracotta', F, u + k, u + k + 0.15, 0.1, 3.6, 0.45, SASH);
    flat(out, 'terracotta', F, u - 2.45, u + 2.45, 2.75, 2.9, 0.45, SASH);
    flat(out, 'terracotta', F, u - 2.6, u + 2.6, 3.6, 3.95, 0.45, GRANITE);
  }
  if (near)
    for (const u of singles) {
      if (!doors.includes(u)) {
        if (!shops) flat(out, 'glass', F, u - W, u + W, 1.4, 3.5, 0.38, GLASS);
        continue;
      }
      flat(out, 'terracotta', F, u - 1.6, u + 1.6, -0.2, 3.7, 0.42, GRANITE);
      flat(out, 'glass', F, u - 1, u + 1, 0, 2.7, 0.48, DOOR);
      if (detail > 2) for (const k of [-0.75, 0.15]) flat(out, 'glass', F, u + k, u + k + 0.6, 0.3, 2.5, 0.54, SHOP);
    }
  if (shops) {
    // The Jackson front: a granite wall with the building's name over the way in.
    flat(out, 'terracotta', F, -7.4, 7.4, 0, 4.45, 0.36, GRANITE);
    for (const u of bays) flat(out, 'glass', F, u - 2.2, u + 2.2, 0.4, 3.1, 0.42, SHOP);
    flat(out, 'glass', F, -1.3, 1.3, 0, 3, 0.42, SHOP);
    if (detail > 2) for (const u of bays) for (const k of [-0.75, 0.65]) flat(out, 'terracotta', F, u + k, u + k + 0.1, 0.4, 3.1, 0.48, SASH);
  }
}

/** The cut corners between two fronts of the northern half. */
function corner(out, F, u, G, v, detail) {
  // F ends at +u and G begins at v; both are measured at the wall line.
  const y = [LINE, FOOTING, FLARE, ...(detail > 1 ? [59.8, 60.7] : []), TOP];
  const out2 = (h) => foot(h) + (swell.find(([q]) => q === h)?.[1] ?? 0);
  for (let i = 0; i + 1 < y.length; i++) {
    const p = (h) => F.P(u + out2(h) - chamfer(h), h, out2(h)),
      q = (h) => G.P(v - out2(h) + chamfer(h), h, out2(h));
    const [a, b, c, d] = [p(y[i]), q(y[i]), q(y[i + 1]), p(y[i + 1])];
    tri(out, 'brick', a, c, d, BRICK);
    if (chamfer(y[i]) > 1e-6) tri(out, 'brick', a, b, c, BRICK);
  }
}

function north(out, detail) {
  const len = JOIN - N;
  const bays = [11.55, 22.7, 34.1, 45.3, 56.4],
    singles = [2.8, 6, 17.2, 28.4, 39.7, 51],
    doors = [17.2, 39.7];
  for (const [F, s] of [[EAST, -1], [WEST, 1]]) {
    const [a, b] = span(s, 0, len);
    massive(out, F, a, b, [s > 0, s < 0], bays.map((t) => s * t), singles.map((t) => s * t), false, doors.map((t) => s * t), detail);
  }
  massive(out, NORTH, -HX, HX, [true, true], [-4.75, 4.75], [-8.35, 0, 8.35].map((u) => u * 0.985), true, [], detail);
  corner(out, EAST, 0, NORTH, -HX, detail);
  corner(out, NORTH, HX, WEST, 0, detail);
  // The roof lies just under the rim.
  const k = 0.62 - 0.95;
  quad4(out, 'deck', [-HX - 0.62, TOP, JOIN], [HX + 0.62, TOP, JOIN], [HX + 0.62, TOP, N - k], [-HX - 0.62, TOP, N - k], ROOF);
  quad4(out, 'deck', [-HX - 0.62, TOP, N - k], [HX + 0.62, TOP, N - k], [HX + k, TOP, N - 0.62], [-HX - k, TOP, N - 0.62], ROOF);
}

// ---- The southern half: three storeys of base, twelve of bays, an arcade and an attic under the cornice.
const BASE = 11.3,
  SHELF = 13.1,
  ARCADE = 55.8,
  ATTIC = 59.5,
  EAVES = 62,
  RIM = 64;
const FLOORS = Array.from({ length: 12 }, (_, i) => [13.75 + i * 3.54, 16.1 + i * 3.54]);

function framed(out, F, u0, u1, cells, portals, detail) {
  const near = detail > 1;
  // The base: rusticated piers, and wide windows between them.
  flat(out, 'terracotta', F, u0, u1, -1.2, SHELF, 0, CLAY);
  const edges = [u0, ...cells.slice(1).map((c, i) => (cells[i].u + cells[i].w + c.u - c.w) / 2), u1];
  for (const c of cells) {
    const w = c.kind === 'single' ? c.w - 0.55 : c.w - 0.85;
    const portal = portals.includes(c);
    if (portal && detail) {
      const r = w,
        spring = 7.6 - r;
      pane(out, 'glass', F, arch({ u: c.u, half: r, low: 0, spring, round: true }, near ? (detail > 2 ? 6 : 3) : 2), 0.08, SHOP);
      if (near) band(out, 'terracotta', F, arch({ u: c.u, half: r, low: 0, spring, round: true }, 5), arch({ u: c.u, half: r + 0.35, low: 0, spring, round: true }, 5), 0.18, CLAYLIGHT);
      if (detail > 2) {
        flat(out, 'glass', F, c.u - r + 0.6, c.u + r - 0.6, 0, 2.9, 0.14, DOOR);
        for (const k of [-1, 0, 1]) flat(out, 'glass', F, c.u + k * 0.95 - 0.33, c.u + k * 0.95 + 0.33, 0.4, 2.6, 0.2, SHOP);
        flat(out, 'terracotta', F, c.u - r, c.u + r, 3.3, 4.3, 0.14, CLAYDARK);
        for (const k of [-1, 1]) ring(out, F, c.u + k * (r + 0.1), 7.25, 0.32, 0.17, 8, 0.2, CLAYLIGHT, 'terracotta');
      }
    } else if (detail) {
      flat(out, 'glass', F, c.u - w, c.u + w, 0.5, 3.7, 0.06, SHOP);
      flat(out, 'glass', F, c.u - w, c.u + w, 4.9, 7.4, 0.06, GLASS);
    }
    if (detail) flat(out, 'glass', F, c.u - w, c.u + w, 8.3, 10.9, 0.06, GLASS);
    if (detail > 2) {
      for (const [y, Y] of portal ? [[8.3, 10.9]] : [[0.5, 3.7], [4.9, 7.4], [8.3, 10.9]]) {
        flat(out, 'glass', F, c.u - w + 0.1, c.u + w - 0.1, Y - 0.9, Y - 0.05, 0.1, SHADE);
        if (c.kind !== 'single') for (const k of [-0.55, 0.55]) flat(out, 'glass', F, c.u + k * w - 0.07, c.u + k * w + 0.07, y, Y, 0.13, SASH);
      }
      fbox(out, 'terracotta', F, c.u - w, c.u + w, 7.55, 7.75, 0, 0.16, CLAYLIGHT, { bottom: true });
    }
  }
  if (near)
    for (const [i, e] of edges.entries()) {
      const a = i === 0 ? e : e - 0.72,
        b = i === edges.length - 1 ? e : e + 0.72;
      rib(out, 'terracotta', F, a, b, -1.2, BASE - 0.7, 0, 0.34, CLAY);
      fbox(out, 'terracotta', F, a - 0.12, b + 0.12, BASE - 0.75, BASE, 0, 0.5, CLAYLIGHT, { bottom: true });
      if (detail > 2) for (let y = 0.9; y < BASE - 1; y += 1.15) flat(out, 'terracotta', F, a, b, y, y + 0.09, 0.39, CLAYDARK);
    }
  if (detail) {
    fbox(out, 'terracotta', F, u0 - 0.6, u1 + 0.6, 12.35, 12.75, 0, 0.62, CLAYLIGHT, { bottom: true });
    fbox(out, 'terracotta', F, u0 - 0.4, u1 + 0.4, 12.75, SHELF, 0, 0.42, CLAY);
    if (near) fbox(out, 'terracotta', F, u0 - 0.3, u1 + 0.3, 11.95, 12.35, 0, 0.32, CLAY, { bottom: true });
  }
  // Twelve storeys: canted bays, and flat wall with a window or a pair.
  for (const [i, c] of cells.entries()) {
    const a = edges[i],
      b = edges[i + 1];
    if (c.kind === 'bay') {
      const half = 2.9;
      flat(out, 'brick', F, a, c.u - half, SHELF, ARCADE, 0, SOUTHBRICK);
      flat(out, 'brick', F, c.u + half, b, SHELF, ARCADE, 0, SOUTHBRICK);
      bay(out, F, c.u, half, 1.85, 0.75, SHELF, ARCADE - 0.7, FLOORS, SOUTHBRICK, detail, 0.45, [0.09, 1.5]);
      // The shelf is shallower than the bay: a corbel closes the bay's foot.
      between(out, 'terracotta', F, canted(c.u, half - 0.06, 1.8, 0.6), 12.7, canted(c.u, half, 1.85, 0.75), SHELF + 0.01, CLAY);
      const full = canted(c.u, half, 1.85, 0.75),
        cap = canted(c.u, half + 0.2, 1.98, 0.98);
      between(out, 'terracotta', F, full, ARCADE - 0.7, cap, ARCADE - 0.4, CLAYLIGHT);
      between(out, 'terracotta', F, cap, ARCADE - 0.4, cap, ARCADE - 0.2, CLAYLIGHT);
      fan(out, 'terracotta', cap.map(([p, d]) => F.P(p, ARCADE - 0.2, d)), CLAY);
      flat(out, 'brick', F, c.u - half, c.u + half, ARCADE - 0.25, ARCADE, 0, SOUTHBRICK);
      if (detail > 2)
        for (const [y] of FLOORS) {
          const p = canted(c.u, half, 1.86, 0.8);
          between(out, 'terracotta', F, p, y - 0.16, p, y - 0.02, CLAY);
        }
    } else {
      const cols = c.kind === 'pair' ? (detail > 1 ? [[c.u - 1.75, c.u - 0.12], [c.u + 0.12, c.u + 1.75]] : [[c.u - 1.75, c.u + 1.75]]) : [[c.u - 0.8, c.u + 0.8]];
      punched(out, 'brick', F, a, b, SHELF, ARCADE, cols, FLOORS, SOUTHBRICK, detail, { deep: 0.28 });
      if (detail > 2)
        for (const [y] of FLOORS) flat(out, 'terracotta', F, cols[0][0] - 0.15, cols.at(-1)[1] + 0.15, y - 0.2, y - 0.02, 0.07, CLAY);
    }
    // Rope mouldings climb beside the flat columns of windows.
    if (near && c.kind !== 'bay') for (const e of [a, b]) if (e !== u0 && e !== u1) flat(out, 'terracotta', F, e - 0.16, e + 0.16, SHELF, ARCADE, 0.1, CLAYDARK);
    // The arcade over it.
    if (near) {
      const n = c.kind === 'single' ? 1 : 3,
        r = c.kind === 'single' ? 0.75 : 0.72;
      for (let k = 0; k < n; k++) {
        const u = c.u + (k - (n - 1) / 2) * 1.72;
        const o = arch({ u, half: r, low: 56.4, spring: 58.1, round: true }, detail > 2 ? 4 : 2);
        pane(out, 'glass', F, o, 0.06, GLASS);
        if (detail < 3) continue;
        band(out, 'terracotta', F, o, arch({ u, half: r + 0.2, low: 56.4, spring: 58.1, round: true }, 4), 0.14, CLAYLIGHT);
        flat(out, 'glass', F, u - r, u + r, 57.4, 57.5, 0.1, SASH);
      }
    } else if (detail) flat(out, 'glass', F, c.u - (c.kind === 'single' ? 0.75 : 2.4), c.u + (c.kind === 'single' ? 0.75 : 2.4), 56.4, 58.8, 0.12, FAR);
  }
  flat(out, 'brick', F, u0, u1, ARCADE, EAVES + 0.1, 0, SOUTHBRICK);
  if (near) {
    fbox(out, 'terracotta', F, u0 - 0.15, u1 + 0.15, ATTIC - 0.3, ATTIC, 0, 0.18, CLAYLIGHT, { bottom: true });
    fbox(out, 'terracotta', F, u0 - 0.1, u1 + 0.1, ARCADE - 0.02, ARCADE + 0.25, 0, 0.14, CLAY, { bottom: true });
    const n = Math.round((u1 - u0) / 1.7);
    for (let k = 0; k <= n; k++) {
      const u = u0 + 0.25 + ((u1 - u0 - 0.5) * k) / n;
      if (detail > 2) {
        fbox(out, 'terracotta', F, u - 0.2, u + 0.2, 60.9, EAVES, 0, 1.15, CLAY, { bottom: true });
        fbox(out, 'terracotta', F, u - 0.2, u + 0.2, ATTIC, 60.9, 0, 0.4, CLAY);
      } else rib(out, 'terracotta', F, u - 0.25, u + 0.25, ATTIC, EAVES, 0, 0.8, CLAY);
      if (k < n) flat(out, 'glass', F, u + 0.45, u + 1.25, 59.9, 61.2, 0.05, GLASS);
    }
  }
}

function south(out, detail) {
  // Cells from the south corner northwards: single, two bays, single, two bays, single, two bays, single.
  const long = [];
  let t = 0;
  for (const kind of ['single', 'bay', 'bay', 'single', 'bay', 'bay', 'single', 'bay', 'bay', 'single']) {
    const w = kind === 'single' ? 2.03 : 3.65;
    long.push({ kind, u: t + w, w });
    t += 2 * w;
  }
  const len = S - JOIN,
    k = len / t;
  for (const [F, s] of [[SOUTHEAST, 1], [SOUTHWEST, -1]]) {
    const cells = long.map((c) => ({ ...c, u: s * c.u * k, w: c.w * k }));
    if (s < 0) cells.reverse();
    const [a, b] = span(s, 0, len);
    framed(out, F, a, b, cells, cells.filter((c) => Math.abs(Math.abs(c.u) - len / 2) < 5 && c.kind === 'bay'), detail);
  }
  const front = [{ kind: 'pair', u: -6.6, w: 3.2 }, { kind: 'bay', u: 0, w: 3.65 }, { kind: 'pair', u: 6.6, w: 3.2 }];
  framed(out, SOUTH, -HX, HX, front, [front[1]], detail);
  // The cornice, the parapet's wall over the northern half, and the roof.
  const o = 1.45;
  extrude(out, 'terracotta', [[-HX - o, JOIN], [HX + o, JOIN], [HX + o, S + o], [-HX - o, S + o]], EAVES, 62.65, CLAY, { topColor: CLAYLIGHT, bottom: true });
  if (detail > 1) extrude(out, 'terracotta', [[-HX - o - 0.18, JOIN], [HX + o + 0.18, JOIN], [HX + o + 0.18, S + o + 0.18], [-HX - o - 0.18, S + o + 0.18]], 62.38, 62.72, CLAYLIGHT, { bottom: true });
  // The top storey stands back behind the cornice.
  extrude(out, 'brick', [[-9.35, JOIN], [9.35, JOIN], [9.35, S - 1.3], [-9.35, S - 1.3]], 62.6, RIM, SOUTHBRICK, { topSlot: 'deck', topColor: ROOF });
  quad4(out, 'brick', [HX, FLARE, JOIN], [-HX, FLARE, JOIN], [-HX, EAVES + 0.05, JOIN], [HX, EAVES + 0.05, JOIN], SOUTHBRICK);
}

/** Stair and lift houses, tanks and vents on the two roofs. */
function roofs(out, detail) {
  const HOUSES = [
    [-7.5, -55.5, 9, -50, 66], [1.5, -50, 9, -23.5, 65.7], [-5, -49.5, -0.6, -37, 67.1], [-7, -32, -4.5, -29, 68.4], [-4.5, -30, 0, -16.5, 68], [-4.6, -10, 5.4, -4, 66.4],
    [-3.4, 12.6, 6, 19.6, 66], [-5.5, 19.6, 5, 32, 69.4], [-6.6, 39.6, -2.6, 49, 67.4], [-2.6, 32, 6, 50, 66.2],
  ];
  for (const [x, z, X, Z, y] of HOUSES) abox(out, 'brick', [x, z < JOIN ? TOP - 0.1 : RIM - 0.1, z], [X, y, Z], HOUSE, { bottom: false });
  if (detail > 2) for (const [x, z, X, Z, y] of HOUSES) abox(out, 'deck', [x - 0.12, y - 0.05, z - 0.12], [X + 0.12, y + 0.12, Z + 0.12], ROOF);
}

function skyline(out) {
  abox(out, 'brick', [-HX, -1.2, N], [HX, TOP, JOIN], BRICK, { bottom: false });
  abox(out, 'brick', [-HX, SHELF, JOIN], [HX, EAVES, S], SOUTHBRICK, { bottom: false });
  abox(out, 'terracotta', [-HX - 0.4, -1.2, JOIN], [HX + 0.4, SHELF, S + 0.4], CLAY, { bottom: false });
  extrude(out, 'terracotta', [[-HX - 1.4, JOIN], [HX + 1.4, JOIN], [HX + 1.4, S + 1.4], [-HX - 1.4, S + 1.4]], EAVES, 62.65, CLAY, { bottom: true });
  abox(out, 'deck', [-9.35, 62.6, JOIN], [9.35, RIM, S - 1.3], ROOF, { bottom: false });
  // Each bay and each column of windows as one upright.
  for (const [F, s] of [[EAST, -1], [WEST, 1]])
    for (const t of [11.55, 22.7, 34.1, 45.3, 56.4]) {
      between(out, 'brick', F, canted(s * t, 2.85, 1.79, 0.78), 7.4, canted(s * t, 2.85, 1.79, 0.78), 55, BRICK);
      flat(out, 'glass', F, s * t - 1.4, s * t + 1.4, 8.6, 53.8, 0.95, FAR);
    }
  for (const [F, s] of [[EAST, -1], [WEST, 1]]) {
    for (const t of [2.8, 6, 17.2, 28.4, 39.7, 51]) flat(out, 'glass', F, s * t - 0.7, s * t + 0.7, 8.6, 57.4, 0.15, FAR);
    for (const t of [69.7, 77, 91.5, 98.9, 113.3, 120.6]) flat(out, 'glass', F, s * t - 2.4, s * t + 2.4, 14, 55, 0.15, FAR);
  }
  for (const u of [-4.75, 4.75]) flat(out, 'glass', NORTH, u - 1.9, u + 1.9, 8.6, 57.4, 0.15, FAR);
  for (const u of [-6.6, 0, 6.6]) flat(out, 'glass', SOUTH, u - 1.75, u + 1.75, 14, 58.8, 0.15, FAR);
  roofs(out, 0);
}

function build(out, detail) {
  north(out, detail);
  south(out, detail);
  roofs(out, detail);
}

const OVER = ['brick', 'terracotta', 'deck', 'glass'];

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

