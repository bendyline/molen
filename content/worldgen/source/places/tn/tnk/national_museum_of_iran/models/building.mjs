/**
 * National Museum of Iran, Tehran: the Museum of Ancient Iran by André Godard and Maxime Siroux, 1935-37. A long brick hall
 * building round two courts whose south front is a screen between two pavilions, opened by one great arch after the vault of
 * Ctesiphon: elliptic, stepping inwards in three groups of orders to a door above a flight of stone steps. Toothed brick
 * half columns stand in pairs beside the arch and on the pavilions; the long sides have flat pilasters and one row of windows.
 *
 * Frame (footprint.json): origin the middle of the plan, +Z the front (south), +X east, Y = 0 the paving of the forecourt.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { archBand, archWall, fbox, flat, panel, pick, quad4, rgb, shape } from './arcade.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.55 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.6 },
};

const BRICK = rgb('d1a68c'),
  BRICK2 = rgb('c2977f'), // the long sides, darker in every photograph
  RIB = rgb('d9b097'),
  TOOTH = rgb('916b5b'), // reveals and the shadows of header bricks
  UNDER = rgb('a98471'), // the undersides of the teeth
  GROOVE = rgb('8e6a58'),
  VAULT = rgb('bd947d'),
  VAULT2 = rgb('a8826f'),
  BAND = rgb('c9bfaa'),
  SILL = rgb('b5aa96'),
  PLINTH = rgb('d3cab8'),
  STEP = rgb('cdc5b5'),
  PAVE = rgb('a29c91'),
  COPING = rgb('8d5a4a'),
  ROOF = rgb('9b968c'),
  GLASS = rgb('4c5558'),
  DARK = rgb('2c2b2a'),
  GRILLE = rgb('c9c5b8'),
  LATTICE = rgb('8d897c'),
  TILE = rgb('2f5a4d'),
  DOOR = rgb('6f4a30');

// The plan, from the mapped outline, squared and made symmetrical.
const W = 20.7, // pavilions, outer face
  I = 11.4, // pavilions, inner face
  S = 17.35, // long sides
  A = 14.35, // north arms, outer face
  N = 5.7; // north arms, inner face
const ZF = 50.3, // front of the pavilions
  ZS = 47.1, // screen
  ZB = 33.6, // back of the pavilions
  ZH = -28.7, // shoulder of the north arms
  ZE = -50.3, // end of the north arms
  ZC = -36.5; // court between them
const COURTS = [
  [-7.9, 6.9, 7.9, 22.3],
  [-7.3, -19.4, 7.3, -3.3],
];
const G = -1.5, // foot of the walls
  P = 1.9, // floor of the galleries, top of the plinth
  C = 13.5, // underside of the stone band
  B = 13.88, // its top
  T = 14.4; // top of the parapet
const OUTLINE = [
  [-W, ZF], [-I, ZF], [-I, ZS], [I, ZS], [I, ZF], [W, ZF], [W, ZB], [S, ZB], [S, ZH], [A, ZH], [A, ZE], [N, ZE], [N, ZC],
  [-N, ZC], [-N, ZE], [-A, ZE], [-A, ZH], [-S, ZH], [-S, ZB], [-W, ZB],
];

const faceZ = (z, s) => facade([0, z], [s, 0]); // looks along s Z, u = s x
const side = (x, s) => facade([x, 0], [0, -s]); // looks along s X, u = -s z

/** The outline moved out by d (in, when negative); every corner is a right angle. */
function grown(ring, d) {
  const n = ring.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += ring[i][0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * ring[i][1];
  const s = area > 0 ? 1 : -1;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const n1 = [Math.sign(p[1] - a[1]) * s, -Math.sign(p[0] - a[0]) * s],
      n2 = [Math.sign(b[1] - p[1]) * s, -Math.sign(b[0] - p[0]) * s];
    return [p[0] + (n1[0] + n2[0]) * d, p[1] + (n1[1] + n2[1]) * d];
  });
}
const rect = ([x0, z0, x1, z1]) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Points of a half ellipse from the left springing to the right one. */
const ellipse = (hw, rise, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n);
    return [i === 0 ? -hw : i === n ? hw : hw * Math.cos(t), i === 0 || i === n ? 0 : rise * Math.sin(t)];
  });

/** A half column of toothed brick on a wall, centred on u; in the street view its courses are drawn on as stripes. */
function rib(out, detail, F, u, y0, y1) {
  const sides = detail ? 3 : 2,
    R = 0.35;
  const ring = (y, a, lift = 0) =>
    Array.from({ length: sides + 1 }, (_, k) => {
      const t = Math.PI * (1 - k / sides);
      return F.P(u + (a + lift) * Math.cos(t), y, Math.max(0, a * 1.15 * Math.sin(t) + lift));
    });
  const skin = (a, b, color) => {
    for (let k = 0; k < sides; k++) quad4(out, 'brick', a[k], a[k + 1], b[k + 1], b[k], color);
  };
  if (detail < 3) skin(ring(y0, R), ring(y1, R), RIB);
  if (detail < 2) return;
  const rows = detail === 3 ? 50 : 16,
    step = (y1 - y0) / rows;
  for (let i = 0; i < rows; i++) {
    const y = y0 + i * step;
    if (detail === 3) {
      skin(ring(y, 0.29), ring(y + step * 0.4, R), UNDER);
      skin(ring(y + step * 0.4, R), ring(y + step, 0.29), RIB);
    } else skin(ring(y + step * 0.1, R, 0.012), ring(y + step * 0.45, R, 0.012), UNDER);
  }
}

/** Glass and grille of a round-headed window at depth d. */
function grille(out, detail, F, { u, hw, sill, spring, rise }, d, cols, rowsUp) {
  if (detail < 2) return;
  const nx = detail === 3 ? cols : Math.ceil(cols / 2),
    ny = detail === 3 ? rowsUp : Math.ceil(rowsUp / 3),
    t = detail === 3 ? 0.035 : 0.05,
    top = (x) => spring + rise * Math.sqrt(Math.max(0, 1 - (x / hw) * (x / hw)));
  for (let i = 1; i < nx; i++) {
    const x = -hw + (2 * hw * i) / nx;
    flat(out, 'glass', F, u + x - t / 2, u + x + t / 2, sill, top(x) - 0.03, d, GRILLE);
  }
  for (let i = 1; i < ny; i++) {
    const y = sill + ((spring + rise - sill) * i) / ny,
      x = y <= spring ? hw : hw * Math.sqrt(Math.max(0, 1 - Math.pow((y - spring) / rise, 2)));
    flat(out, 'glass', F, u - x + 0.02, u + x - 0.02, y - t / 2, y + t / 2, d + 0.004, GRILLE);
  }
}

/** A band of wall with one round-headed window at each middle in `at`. */
function windows(out, detail, F, u0, u1, y0, y1, at, w, color, { cols = 7, rows = 14, order = false } = {}) {
  const n = pick(detail, 2, 4, 4, 12),
    rise = w.rise ?? w.hw,
    spring = w.top - rise,
    depth = w.depth ?? 0.4;
  if (detail < 2 || (w.plain && detail < 3 && !w.cut)) {
    // Far off, and for the small ones in the street view: a pane on the wall.
    flat(out, 'brick', F, u0, u1, y0, y1, 0, color);
    for (const u of at)
      if (detail) panel(out, 'glass', F, u, w.sill, spring, ellipse(w.hw, rise, n), 0.03, GLASS);
      else flat(out, 'glass', F, u - w.hw, u + w.hw, w.sill, w.top - rise * 0.3, 0.03, GLASS);
    return;
  }
  archWall(out, 'brick', F, u0, u1, y0, y1, at.map((u) => ({
    u, hw: w.hw, sill: w.sill, spring, pts: ellipse(w.hw, rise, n), depth, back: GLASS, backSlot: 'glass', reveal: TOOTH, floor: SILL, floorSlot: 'stone',
  })), { color });
  for (const u of at) {
    grille(out, detail, F, { u, hw: w.hw, sill: w.sill, spring, rise }, -depth + 0.03, cols, rows);
    if (detail < 2 || w.plain) continue;
    ledge(out, detail, F, u - w.hw - 0.12, u + w.hw + 0.12, w.sill - 0.2, w.sill, 0.1, SILL);
    if (!order) continue;
    archBand(out, 'brick', F, u, w.sill, spring, ellipse(w.hw + 0.14, rise + 0.14, n), 0.13, 0.05, RIB, 0.05);
    if (detail === 3) dots(out, F, u, spring, w.hw + 0.5, rise + 0.5, 15, 0.08);
  }
}

/** A stone sill; in the street view without its ends. */
function ledge(out, detail, F, u0, u1, y0, y1, d, color) {
  if (detail === 3) return fbox(out, 'stone', F, u0, u1, y0, y1, 0, d, color, { bottom: true });
  flat(out, 'stone', F, u0, u1, y0, y1, d, color);
  quad4(out, 'stone', F.P(u0, y1, d), F.P(u1, y1, d), F.P(u1, y1, 0), F.P(u0, y1, 0), color);
}

/** Header bricks standing out along an arch, drawn as their shadows. */
function dots(out, F, u, spring, hw, rise, n, size) {
  for (let i = 0; i < n; i++) {
    const t = Math.PI * ((i + 0.5) / n),
      x = u + hw * Math.cos(t),
      y = spring + rise * Math.sin(t);
    fbox(out, 'brick', F, x - size / 2, x + size / 2, y - size / 2, y + size / 2, 0, 0.05, TOOTH);
  }
}

/** The groups of small openings under the stone band. */
function slots(out, detail, F, u0, u1, at, color, count = 3) {
  const w = 0.42,
    pitch = 0.62,
    lo = 12.6,
    hi = 13.28;
  const mids = at.flatMap((u) => Array.from({ length: count }, (_, i) => u + (i - (count - 1) / 2) * pitch));
  if (detail === 3)
    archWall(out, 'brick', F, u0, u1, 12.4, C, mids.map((u) => ({
      u, hw: w / 2, sill: lo, spring: hi, pts: [[-w / 2, 0], [w / 2, 0]], depth: 0.3, back: DARK, backSlot: 'glass', reveal: TOOTH, floor: SILL,
    })), { color });
  else {
    flat(out, 'brick', F, u0, u1, 12.4, C, 0, color);
    if (detail === 2) for (const u of mids) flat(out, 'glass', F, u - w / 2, u + w / 2, lo, hi, 0.02, DARK);
    if (detail === 1) for (const u of at) flat(out, 'glass', F, u - (count * pitch) / 2 + 0.1, u + (count * pitch) / 2 - 0.1, lo, hi, 0.02, GROOVE);
  }
  if (detail >= 2) for (const u of at) ledge(out, detail, F, u - (count * pitch) / 2 - 0.02, u + (count * pitch) / 2 + 0.02, lo - 0.16, lo, 0.05, SILL);
}

/** Plinth of brick under the stone string course, with a cellar window at each middle in `at`. */
function plinth(out, detail, F, u0, u1, at, color, y0 = G) {
  if (detail >= 2 && at.length) windows(out, detail, F, u0, u1, y0, P, at, { hw: 0.42, sill: 0.55, top: 1.42, depth: 0.25, plain: true }, color, { cols: 6, rows: 6 });
  else flat(out, 'brick', F, u0, u1, y0, P, 0, color);
}
const course = (out, F, u0, u1) => fbox(out, 'stone', F, u0, u1, P, P + 0.3, 0, 0.12, BAND, { bottom: true });

/** A flat pilaster, open where it meets the wall, the course and the band. */
function pilaster(out, detail, F, u, y0, y1) {
  const d = 0.2,
    a = u - 0.24,
    b = u + 0.24;
  if (detail < 2) return flat(out, 'brick', F, a, b, y0, y1, 0.05, BRICK);
  flat(out, 'brick', F, a, b, y0, y1, d, BRICK);
  quad4(out, 'brick', F.P(a, y0, 0), F.P(a, y0, d), F.P(a, y1, d), F.P(a, y1, 0), BRICK);
  quad4(out, 'brick', F.P(b, y0, d), F.P(b, y0, 0), F.P(b, y1, 0), F.P(b, y1, d), BRICK);
}

/** The long sides: one row of windows, flat pilasters in pairs between them, small openings under the band. */
function hall(out, detail, F, u0, u1, bays, { cellar = true } = {}) {
  const pitch = (u1 - u0) / bays,
    at = Array.from({ length: bays }, (_, i) => u0 + (i + 0.5) * pitch);
  plinth(out, detail, F, u0, u1, cellar ? at : [], BRICK2);
  windows(out, detail, F, u0, u1, P, 7, at, { hw: 0.64, sill: 2.75, top: 6.2 }, BRICK2, { cols: 7, rows: 13 });
  flat(out, 'brick', F, u0, u1, 7, 12.4, 0, BRICK2);
  slots(out, detail, F, u0, u1, at, BRICK2);
  if (detail === 0) return;
  course(out, F, u0, u1);
  for (let i = 0; i <= bays; i++)
    for (const s of [-1, 1]) {
      const u = u0 + i * pitch + s * 0.6;
      if (u < u0 + 0.2 || u > u1 - 0.2) continue;
      pilaster(out, detail, F, u, P + 0.3, C);
      if (detail === 3) for (const g of [-0.09, 0.09]) flat(out, 'brick', F, u + g - 0.025, u + g + 0.025, P + 0.3, C, 0.21, GROOVE);
      if (detail === 3) flat(out, 'brick', F, u + s * 0.3 - 0.05, u + s * 0.3 + 0.05, P + 0.3, C, 0.012, GROOVE);
    }
}

/** A face of the pavilions: two storeys of windows between toothed half columns. */
function pavilion(out, detail, F, u0, u1, at, ribs, cellar) {
  plinth(out, detail, F, u0, u1, cellar ? at : [], BRICK);
  windows(out, detail, F, u0, u1, P, 7, at, { hw: 0.78, sill: 2.4, top: 6.1 }, BRICK, { cols: 9, rows: 18, order: true });
  windows(out, detail, F, u0, u1, 7, 12.4, at, { hw: 0.6, sill: 8.4, top: 10.85, rise: 0.66 }, BRICK, { cols: 8, rows: 14, order: true });
  slots(out, detail, F, u0, u1, at, BRICK);
  if (detail === 3) for (const u of at) for (const k of [-0.42, -0.26, 0.26, 0.42]) fbox(out, 'brick', F, u + k - 0.04, u + k + 0.04, 6.75, 8.2, 0, 0.05, RIB);
  if (detail > 0) course(out, F, u0, u1);
  for (const u of ribs) rib(out, detail, F, u, P + (detail ? 0.3 : 0), C);
}

/** Stone band and parapet standing forward over a group of half columns. */
function block(out, F, u0, u1) {
  fbox(out, 'stone', F, u0 - 0.12, u1 + 0.12, C - 0.02, B + 0.02, 0.2, 0.86, BAND, { bottom: true });
  fbox(out, 'brick', F, u0, u1, B + 0.02, T + 0.12, -0.2, 0.62, BRICK);
}

/** The great arch: orders [half width, apex, depth of its face], the reveal of each reaching the next one's face. */
function vault(out, detail, F) {
  const n = pick(detail, 8, 12, 20, 36),
    spring = 6.5;
  const orders = [[4.65, 12.85, 0.14], [4.43, 12.6, 0.28], [4.22, 12.35, 0.42]];
  const group = (hw, top, depth, steps, dHw, dTop) => {
    for (let i = 1; i <= steps; i++) orders.push([hw - (dHw * i) / steps, top - (dTop * i) / steps, depth + (i - 1) * 0.12]);
  };
  group(4.22, 12.35, 1.45, pick(detail, 1, 1, 2, 3), 0.18, 0.45);
  group(4.04, 11.9, 2.9, pick(detail, 1, 1, 3, 4), 0.24, 1);
  group(3.8, 10.9, 4.45, pick(detail, 1, 1, 1, 2), 0.12, 0.25);
  const list = detail ? orders : [orders[2], orders.at(-1)],
    end = 6;
  const outer = { hw: detail ? 4.86 : 4.86, top: 13.1 };
  const line = (hw, top) => [[-hw, 0], ...ellipse(hw, top - spring, n).map(([u, h]) => [u, spring + h]), [hw, 0]];
  // The wall round the arch, up to the small openings' level and the stone band.
  const first = line(outer.hw, outer.top);
  for (let i = 1; i + 2 < first.length; i++) {
    const [a, b] = [first[i], first[i + 1]];
    if (b[0] - a[0] > 1e-5) quad4(out, 'brick', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], C, 0), F.P(a[0], C, 0), BRICK);
  }
  let from = first,
    depth = 0;
  list.forEach(([hw, top, d], k) => {
    const to = line(hw, top),
      color = k < 3 && detail ? RIB : k % 2 ? VAULT : VAULT2;
    for (let i = 0; i + 1 < from.length; i++) {
      quad4(out, 'brick', F.P(from[i + 1][0], from[i + 1][1], -depth), F.P(from[i][0], from[i][1], -depth), F.P(from[i][0], from[i][1], -d), F.P(from[i + 1][0], from[i + 1][1], -d), k < 3 ? BRICK : VAULT);
      quad4(out, 'brick', F.P(from[i][0], from[i][1], -d), F.P(from[i + 1][0], from[i + 1][1], -d), F.P(to[i + 1][0], to[i + 1][1], -d), F.P(to[i][0], to[i][1], -d), color);
    }
    from = to;
    depth = d;
  });
  for (let i = 0; i + 1 < from.length; i++) quad4(out, 'brick', F.P(from[i + 1][0], from[i + 1][1], -depth), F.P(from[i][0], from[i][1], -depth), F.P(from[i][0], from[i][1], -end), F.P(from[i + 1][0], from[i + 1][1], -end), VAULT);
  shape(out, 'brick', F, from.map(([u, y]) => [u, y]).reverse(), -end, VAULT2);
  if (detail === 3) dots(out, F, 0, spring, 4.94, 6.66, 62, 0.1);

  // Paving, the flight of steps and the upper floor.
  const steps = pick(detail, 1, 2, 7, 7),
    z0 = 1.6,
    run = 2.2;
  for (let i = 0; i < steps; i++) {
    const y = (P * (i + 1)) / steps,
      hw = 4.22;
    fbox(out, 'base', F, -hw, hw, i ? (P * i) / steps : 0, y, -end, -(z0 + (run * i) / steps), STEP);
  }
  if (detail === 0) return;
  // The door in its arched hood, the two tile inscriptions beside it.
  const back = -end;
  panel(out, 'brick', F, 0, P, 4.3, ellipse(1.12, 1.12, pick(detail, 4, 6, 10, 18)), back + 0.06, RIB);
  panel(out, 'brick', F, 0, P, 4.25, ellipse(0.84, 0.84, pick(detail, 4, 6, 10, 18)), back + 0.09, VAULT);
  panel(out, 'wood', F, 0, P, 4.2, ellipse(0.62, 0.62, pick(detail, 4, 4, 8, 14)), back + 0.12, DOOR);
  if (detail >= 2) {
    panel(out, 'glass', F, 0, 4.24, 4.26, ellipse(0.5, 0.48, 8), back + 0.14, DARK);
    for (const s of [-1, 1]) flat(out, 'glass', F, s * 2.5 - 1.05, s * 2.5 + 1.05, 4.0, 4.5, back + 0.05, TILE);
  }
  if (detail === 3) for (const s of [-1, 1]) for (const y of [2.1, 2.85, 3.5]) flat(out, 'wood', F, s * 0.29 - 0.2, s * 0.29 + 0.2, y, y + 0.55, back + 0.14, rgb('5a3a25'));
  // Doors and niches in the cheeks of the arch: the first from the paving, the second from the upper floor.
  if (detail >= 2)
    for (const s of [-1, 1])
      for (const [z, y0, top, hw, x] of [[1.02, 0.02, 3.9, 0.36, 4.22], [5.1, P, 4.6, 0.42, 3.68]]) {
        const K = side(s * (x - 0.04), -s),
          u = s * (ZS - z);
        panel(out, 'glass', K, u, y0, top - hw, ellipse(hw, hw, 8), 0, DARK);
      }
  // The stone lamp hanging in the arch is left out; it moves.
}

/** The screen between the pavilions with its arch, pairs of half columns and tall latticed windows. */
function screen(out, detail) {
  const F = faceZ(ZS, 1);
  const hw = 4.86;
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-I, -hw] : [hw, I],
      u = s * 10.62;
    flat(out, 'brick', F, a, b, G, P, 0, BRICK);
    if (detail === 0) {
      flat(out, 'brick', F, a, b, P, C, 0, BRICK);
      flat(out, 'glass', F, u - 0.42, u + 0.42, P, 10.6, 0.03, DARK);
    } else {
      windows(out, detail, F, a, b, P, 12.4, [u], { hw: 0.42, sill: 1.98, top: 10.8, plain: true, cut: true, depth: 0.35 }, BRICK, { cols: 1, rows: 1 });
      slots(out, detail, F, a, b, [u], BRICK, 2);
      if (detail >= 2) archBand(out, 'brick', F, u, 1.98, 10.38, ellipse(0.52, 0.52, pick(detail, 2, 4, 6, 12)), 0.1, 0.05, RIB, 0.05);
      // The lattice: bars crossing both ways.
      const k = pick(detail, 0, 0, 9, 24),
        lo = 1.98,
        hi = 10.35,
        step = (hi - lo) / Math.max(1, k),
        t = detail === 3 ? 0.03 : 0.05;
      for (let i = 0; i < k; i++)
        for (const m of [-1, 1]) {
          const y = lo + i * step,
            d = -0.32 + (m > 0 ? 0.004 : 0);
          quad4(out, 'glass', F.P(u - m * 0.41, y, d), F.P(u + m * 0.41, y + step - t, d), F.P(u + m * 0.41, y + step, d), F.P(u - m * 0.41, y + t, d), LATTICE);
        }
    }
    // Stone foot under the half columns, forward of the wall.
    fbox(out, 'base', F, Math.min(s * 5, s * 9.95), Math.max(s * 5, s * 9.95), G, P, 0, detail ? 0.2 : 0.4, PLINTH);
    if (detail) for (const c of [5.8, 9.14]) fbox(out, 'base', F, s * c - 0.88, s * c + 0.88, G, P + 0.02, 0.2, 0.46, PLINTH);
    for (const c of [5.37, 6.23, 8.71, 9.57]) rib(out, detail, F, s * c, P, C);
    if (detail) block(out, F, Math.min(s * 4.92, s * 9.98), Math.max(s * 4.92, s * 9.98));
  }
  vault(out, detail, F);
}

/** Walls of a court: two rows of plain windows (not seen in any photograph). */
function court(out, detail, [x0, z0, x1, z1]) {
  const run = (F, u0, u1, bays) => {
    const pitch = (u1 - u0) / bays,
      at = Array.from({ length: bays }, (_, i) => u0 + (i + 0.5) * pitch);
    if (detail < 2) {
      flat(out, 'brick', F, u0, u1, 0, B, 0, BRICK2);
      if (detail) for (const u of at) for (const y of [2.6, 8.2]) flat(out, 'glass', F, u - 0.6, u + 0.6, y, y + 2.6, 0.03, GLASS);
      return;
    }
    const plain = { hw: 0.6, plain: true, depth: 0.3 };
    windows(out, 2, F, u0, u1, 0, 7, at, { ...plain, sill: 2.6, top: 5.6 }, BRICK2, { cols: 4, rows: 6 });
    windows(out, 2, F, u0, u1, 7, B, at, { ...plain, sill: 8.2, top: 11 }, BRICK2, { cols: 4, rows: 6 });
  };
  run(side(x0, 1), -z1, -z0, 4);
  run(side(x1, -1), z0, z1, 4);
  run(faceZ(z0, 1), x0, x1, 4);
  run(faceZ(z1, -1), -x1, -x0, 4);
  extrude(out, 'base', rect([x0, z0, x1, z1]), -0.3, 0.05, PAVE, {});
}

function build(out, detail) {
  screen(out, detail);

  const mid = (I + W) / 2;
  for (const s of [-1, 1]) {
    // Pavilions: front, outer side, inner return, back.
    const front = faceZ(ZF, 1),
      c = s * mid;
    const lo = c - 4.65,
      hi = c + 4.65;
    pavilion(out, detail, front, lo, hi, [c - 2.05, c + 2.05], [c - 3.5, c - 0.62, c + 0.62, c + 3.5], false);
    if (detail) block(out, front, c - 3.95, c + 3.95);
    const flank = side(s * W, s),
      m = (-s * (ZF + ZB)) / 2,
      half = (ZF - ZB) / 2,
      pitch = 3.95;
    pavilion(out, detail, flank, m - half, m + half, [m - pitch, m, m + pitch], [-1.5, -0.5, 0.5, 1.5].flatMap((k) => [m + k * pitch - 0.46, m + k * pitch + 0.46]), true);
    if (detail) block(out, flank, m - 1.5 * pitch - 0.92, m + 1.5 * pitch + 0.92);
    const inner = side(s * I, -s);
    const [r0, r1] = s > 0 ? [ZS, ZF] : [-ZF, -ZS];
    flat(out, 'brick', inner, r0, r1, G, C, 0, BRICK);
    if (detail) course(out, inner, r0, r1);
    const back = faceZ(ZB, -1),
      [b0, b1] = s > 0 ? [-W, -S] : [S, W];
    flat(out, 'brick', back, b0, b1, G, C, 0, BRICK);
    if (detail) course(out, back, b0, b1);

    // The long side, then the shoulder and the north arm (their bays an estimate).
    const [l0, l1] = s > 0 ? [-ZB, -ZH] : [ZH, ZB];
    hall(out, detail, side(s * S, s), l0, l1, 17);
    const [h0, h1] = s > 0 ? [-S, -A] : [A, S];
    flat(out, 'brick', faceZ(ZH, -1), h0, h1, G, C, 0, BRICK2);
    if (detail) course(out, faceZ(ZH, -1), h0, h1);
    const [a0, a1] = s > 0 ? [-ZH, -ZE] : [ZE, ZH];
    hall(out, detail, side(s * A, s), a0, a1, 6);
    const [e0, e1] = s > 0 ? [-A, -N] : [N, A];
    hall(out, detail, faceZ(ZE, -1), e0, e1, 2);
    const [n0, n1] = s > 0 ? [ZE, ZC] : [-ZC, -ZE];
    hall(out, detail, side(s * N, -s), n0, n1, 4, { cellar: false });
  }
  hall(out, detail, faceZ(ZC, -1), -N, N, 3, { cellar: false });

  for (const c of COURTS) court(out, detail, c);

  // Stone band, brick parapet with its coping, roof.
  const holes = COURTS.map(rect);
  extrude(out, 'stone', grown(OUTLINE, detail ? 0.4 : 0.3), C, B, BAND, { holes, top: true, bottom: true });
  extrude(out, 'brick', grown(OUTLINE, 0.18), B, T, BRICK, { holes: [grown(OUTLINE, -0.35)], top: true, topColor: COPING });
  extrude(out, 'roof', grown(OUTLINE, -0.3), B, B + 0.06, ROOF, { holes, top: true });
  for (const [x0, z0, x1, z1] of COURTS) extrude(out, 'brick', grown(rect([x0, z0, x1, z1]), 0.35), B, T, BRICK2, { holes: [rect([x0, z0, x1, z1])], top: true, topColor: COPING });

  // Forecourt between the pavilions and the low stone step before the arch.
  abox(out, 'base', [-I, -0.3, ZS - 2], [I, 0.04, ZF + 0.4], PAVE);
  if (detail) abox(out, 'base', [-6.8, 0, ZS + 0.02], [6.8, 0.16, ZS + 1.7], STEP);
  if (detail >= 2) abox(out, 'base', [-7.2, 0, ZS + 0.02], [7.2, 0.09, ZS + 2.1], STEP);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['base', 'roof', 'brick', 'stone', 'glass', 'wood'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
