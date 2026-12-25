/**
 * Royal Opera House Muscat, 2011: a cream-coloured group of stepped boxes and square towers in the manner of Omani forts. A
 * white stone portal and arcades stand on a marble square; above them rise the hall with its row of seven pointed windows on
 * each long side and the stage tower. The shops of the Opera Galleria run off to the west in two-storey wings.
 *
 * Frame (footprint.json): origin at the story's coordinate inside the building, +Z the entrance front (west-south-west, over
 * the square), +X south-south-east along that front, Y = 0 the square. The street on the far side lies about 5 m lower, so the
 * walls go well below Y = 0. Ground plan after the mapped outline, the masses above it after four photographs.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archBand, archWall, fbox, flat, lathe, panel, pick, rgb } from './arcade.mjs';

export const surfaces = {
  render: { slot: 'wall', graph: 'stucco', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.35 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.7 },
};

const RENDER = rgb('e9dfcd'),
  EDGE = rgb('f0e8d9'),
  SHADE = rgb('cfc3ae'),
  STONE = rgb('e6e1d6'),
  STONE2 = rgb('d5cfc2'),
  ROOF = rgb('d9d1c1'),
  PAVE = rgb('d6c5a7'),
  GLASS = rgb('3b2f27'),
  SLIT = rgb('5a4f43'),
  BRONZE = rgb('33302e'),
  WOOD = rgb('6a4630'),
  RED = rgb('a8232c'),
  WHITE = rgb('e4e4dc'),
  LEAF = rgb('5d6f3b');

const faceZ = (z, s) => facade([0, z], [s, 0]), // looks along s·Z, u = s·x
  side = (x, s) => facade([x, 0], [0, -s]); // looks along s·X, u = -s·z

const LOW = -10; // the street side stands on lower ground

/** The four walls of a box: [facade, from, to], +Z, -Z, +X, -X. */
const walls = ([x0, x1, z0, z1]) => [
  [faceZ(z1, 1), x0, x1],
  [faceZ(z0, -1), -x1, -x0],
  [side(x1, 1), -z1, -z0],
  [side(x0, -1), z0, z1],
];

/**
 * A plain box with the top `p` metres set back a little, as every wall here ends; narrow slits in that parapet close up.
 * `open` names walls (0 +Z, 1 -Z, 2 +X, 3 -X) that get no slits.
 */
function mass(out, detail, [x0, x1, z0, z1], y0, y1, { slot = 'render', color = RENDER, p = 1.1, set = 0.35, slits = 3.2, skip = [] } = {}) {
  if (detail < 2 || p === 0) return abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  abox(out, slot, [x0, y0, z0], [x1, y1 - p, z1], color, { bottom: false });
  const inner = [x0 + set, x1 - set, z0 + set, z1 - set];
  abox(out, slot, [inner[0], y1 - p, inner[2]], [inner[1], y1, inner[3]], color, { bottom: false });
  if (detail < 3 || !slits) return;
  walls(inner).forEach(([F, a, b], i) => {
    if (skip.includes(i)) return;
    const n = Math.max(1, Math.round((b - a) / slits));
    for (let k = 0; k < n; k++) {
      const u = a + ((k + 0.5) * (b - a)) / n;
      flat(out, 'dark', F, u - 0.07, u + 0.07, y1 - p + 0.08, y1 - 0.25, 0.03, SLIT);
    }
  });
}

/** A row of little round-headed hollows, the scalloped band under a parapet. */
function scallops(out, F, u0, u1, y, pitch, r) {
  const n = Math.max(1, Math.floor((u1 - u0) / pitch)),
    a = (u0 + u1) / 2 - ((n - 1) * pitch) / 2,
    pts = arch(r, r, 2, 'round');
  for (let i = 0; i < n; i++) panel(out, 'render', F, a + i * pitch, y, y + 0.12, pts, 0.03, SHADE);
}

/** Square tower: three slits on the walls given, a step in the wall and a scalloped top. */
function tower(out, detail, box, y0, y1, faces = [0, 2, 3]) {
  const [x0, x1, z0, z1] = box,
    y = y1 - 8.6;
  if (detail > 1) abox(out, 'render', [x0 - 0.22, y0, z0 - 0.22], [x1 + 0.22, y, z1 + 0.22], RENDER, { bottom: false });
  mass(out, detail, box, y0, y1, { p: 0.9, set: 0.25, slits: 0 });
  if (detail === 0) return;
  const all = walls(box);
  for (const i of faces) {
    const [F, a, b] = all[i],
      m = (a + b) / 2;
    for (let k = -1; k < 2; k++) flat(out, 'dark', F, m + k * 0.95 - 0.17, m + k * 0.95 + 0.17, y1 - 5.5, y1 - 2.9, 0.03, GLASS);
    if (detail > 1) flat(out, 'dark', F, m - 0.2, m + 0.2, y - 3.2, y - 1.9, 0.26, GLASS);
    if (detail > 2) scallops(out, F, a + 0.2, b - 0.2, y1 - 1.55, 1.05, 0.4);
  }
}

/** Pointed window in a deep arched recess. `bays` are its middles along the wall. */
function recesses(out, detail, F, u0, u1, y0, y1, bays, { hw = 1.32, sill, spring, rise, d = 0, slot = 'render', color = RENDER } = {}) {
  if (detail < 2) {
    for (const u of bays) panel(out, 'dark', F, u, sill, spring, arch(hw * (detail ? 0.85 : 1), rise, 1, 'point'), d + 0.03, detail ? GLASS : SLIT);
    return false;
  }
  const pts = arch(hw, rise, pick(detail, 1, 1, 3, 5));
  archWall(out, slot, F, u0, u1, y0, y1, bays.map((u) => ({ u, hw, sill, spring, pts, depth: 0.68, back: SHADE })), { color, d, reveal: color });
  const inner = arch(hw * 0.62, rise * 0.75, pick(detail, 1, 1, 2, 4));
  for (const u of bays) {
    panel(out, 'dark', F, u, sill + 0.25, spring, inner, d - 0.64, GLASS);
    if (detail > 2) archBand(out, slot, F, u, sill + 0.25, spring, inner, 0.14, d - 0.58, EDGE, 0.08);
  }
  return true;
}

/** Blind arches with a dark opening in the middle, for walls no photograph shows close by. */
function arches(out, detail, F, bays, { hw = 1.45, y0 = 0, spring = 2.6, rise = 1.7, color = SHADE, slot = 'render', back = GLASS, frame = EDGE } = {}) {
  if (detail === 0) return;
  const pts = arch(hw, rise, pick(detail, 1, 2, 3, 4), detail < 2 ? 'point' : 'four');
  for (const u of bays) {
    panel(out, detail < 2 ? 'dark' : slot, F, u, y0, spring, pts, 0.03, detail < 2 ? SLIT : color);
    if (detail > 1) panel(out, 'dark', F, u, y0, spring - 0.1, arch(hw * 0.62, rise * 0.8, pick(detail, 1, 1, 2, 3)), 0.06, back);
    if (detail > 2) archBand(out, slot, F, u, y0, spring, pts, 0.28, 0.12, frame, 0.12);
  }
}

/** An arcade one can look into: arched openings with a shaded wall behind. */
function arcade(out, detail, F, u0, u1, y1, bays, { hw, spring, rise, slot, color, depth = 3.2, sill = 0, y0 = -1, d = 0, back = SHADE }) {
  if (detail < 2) {
    for (const u of bays) panel(out, 'dark', F, u, Math.max(sill, 0), spring, arch(hw, rise, pick(detail, 1, 2), 'point'), d + 0.03, SLIT);
    return;
  }
  const pts = arch(hw, rise, pick(detail, 1, 1, 4, 6));
  archWall(out, slot, F, u0, u1, y0, y1, bays.map((u) => ({ u, hw, sill, spring, pts, depth, back, backSlot: slot })), { color, d, reveal: STONE2, floorSlot: 'marble', floor: PAVE });
  for (const u of bays) {
    panel(out, 'dark', F, u + 0.1, sill, spring - 0.5, arch(hw * 0.5, rise * 0.7, pick(detail, 1, 1, 2, 3)), d - depth + 0.04, GLASS);
    if (detail > 2) archBand(out, slot, F, u, sill, spring, pts, 0.3, d + 0.07, color, 0.07);
  }
}

const row = (n, middle, pitch) => Array.from({ length: n }, (_, i) => middle + (i - (n - 1) / 2) * pitch);

/** The hall, the stage tower and the broad step they stand on. */
function hall(out, detail) {
  const M = [-63.5, -9.5, -18, 22],
    SILL = 22.8,
    [x0, x1, z0, z1] = [-61.5, -11.5, -16, 20],
    stage = -42;
  mass(out, detail, M, 4, SILL, { p: 2.1, set: 0.4, slits: 0 });
  // Stage tower to the north, the hall behind its parapets, a pair of low towers at the southern corners.
  mass(out, detail, [x0, stage, z0, z1], SILL, 34.2, { p: 0.7, set: 0.3, slits: 0 });
  abox(out, 'render', [stage, SILL, z0], [x1, 28.3, z1], RENDER, { bottom: false });
  mass(out, detail, [x1 - 10, x1, 11.5, z1], SILL, 31.2, { p: 0.7, set: 0.3, slits: 0 });
  mass(out, detail, [x1 - 10, x1, z0, -7.5], SILL, 31.2, { p: 0.7, set: 0.3, slits: 0 });
  if (detail > 0) abox(out, 'roof', [stage, 28.3, z0 + 4], [x1 - 12, 29.6, z1 - 4], ROOF, { bottom: false });
  // Walls with the windows stand a little in front; the row of seven looks both ways.
  const W = 0.75,
    T = 28.9,
    bays = { sill: 23.25, spring: 25, rise: 1.35 };
  for (const [F, m] of [[faceZ(z1, 1), -36.7], [faceZ(z0, -1), 36.7]]) {
    const s = F.along[0],
      [a, b] = [Math.min(-57 * s, -17 * s), Math.max(-57 * s, -17 * s)],
      us = row(7, m, 4.5);
    if (recesses(out, detail, F, a, b, SILL, T, us, { ...bays, d: W })) {
      fbox(out, 'render', F, a, b, T - 0.02, T, 0, W, EDGE);
      flat(out, 'render', { P: (u, y, d) => F.P(a, y, u) }, 0, W, SILL, T, 0, RENDER);
      flat(out, 'render', { P: (u, y, d) => F.P(b, y, u) }, W, 0, SILL, T, 0, RENDER);
    } else fbox(out, 'render', F, a, b, SILL, T, 0, W, RENDER);
    if (detail > 0)
      for (const x of [-52.8, -49, -45.2]) flat(out, 'dark', F, x * s - 0.22, x * s + 0.22, 30, 31.5, 0.03, GLASS);
    if (detail > 1) for (const x of [-55.4, -18.8]) flat(out, 'dark', F, x * s - 0.2, x * s + 0.2, 24, 25.3, W + 0.03, GLASS);
  }
  // Three windows over the square's side, four on the stage end.
  for (const [F, a, b, us, T2] of [[side(x1, 1), -10.5, 6.5, row(3, -2, 4.5), 27.6], [side(x0, -1), -11.5, 15.5, row(4, 2, 4.4), 28.2]]) {
    if (recesses(out, detail, F, a, b, SILL, T2, us, { ...bays, d: W })) {
      fbox(out, 'render', F, a, b, T2 - 0.02, T2, 0, W, EDGE);
      flat(out, 'render', { P: (u, y) => F.P(a, y, u) }, 0, W, SILL, T2, 0, RENDER);
      flat(out, 'render', { P: (u, y) => F.P(b, y, u) }, W, 0, SILL, T2, 0, RENDER);
    } else fbox(out, 'render', F, a, b, SILL, T2, 0, W, RENDER);
  }
  if (detail > 0) for (const u of row(7, 2, 4.4)) flat(out, 'dark', side(x0, -1), u - 0.22, u + 0.22, 29.6, 31.1, 0.03, GLASS);
  if (detail > 2) for (const [F, a, b] of walls(M)) scallops(out, F, a + 1, b - 1, SILL - 3.1, 2.25, 0.62);
  if (detail > 1) for (const [F, a, b] of walls(M)) for (const u of row(Math.floor((b - a) / 9), (a + b) / 2, 9)) flat(out, 'dark', F, u - 0.22, u + 0.22, 16.6, 18.4, 0.03, GLASS);
}

/** Lower blocks and towers round the hall. */
function body(out, detail) {
  mass(out, detail, [-76, -8.2, -28, 29], 0, 14);
  mass(out, detail, [-97.6, -75, -35, 29.6], LOW, 12, { p: 1.9 });
  mass(out, detail, [-109.6, -97, -13.2, 22.9], LOW, 11.6, { p: 1.9 });
  mass(out, detail, [-63.5, -40.2, 28.5, 34.4], 0, 11.5);
  mass(out, detail, [-63.4, -17, -31.2, -27.5], 0, 11);
  for (const [x0, x1, top] of [[-70, -63.5, 17.6], [-40.2, -34, 18.4], [-17.1, -11.2, 19.2]]) {
    tower(out, detail, [x0, x1, 27, 36], 0, top, [0, 2, 3]);
    tower(out, detail, [x0, x1, -32.6, -25], 0, top, [1, 2, 3]);
  }
  mass(out, detail, [-34, -22, 27, 31.6], 0, 16.4, { p: 0.9 });
  mass(out, detail, [-32, -22, -32, -27], 0, 15.6, { p: 0.9 });
  mass(out, detail, [-21.8, -17.1, 27, 34.4], 0, 15.4, { p: 0.9 });
  if (detail > 1) {
    flat(out, 'dark', side(-22, 1), -30.8, -29.4, 13, 14.6, 0.03, GLASS);
    for (const u of [25, 26.9]) flat(out, 'dark', faceZ(-32, -1), u, u + 1.4, 11.6, 13.6, 0.03, GLASS);
    for (const [F, u] of [[faceZ(34.4, 1), -47], [faceZ(34.4, 1), -56], [faceZ(34.4, 1), -19.4], [faceZ(29, 1), -73.5]]) flat(out, 'dark', F, u - 0.2, u + 0.2, 7, 8.6, 0.03, GLASS);
  }
  // The bay with the tall framed niche between two of the towers.
  const F = faceZ(40.5, 1);
  mass(out, detail, [-31.4, -18.6, 28, 40.5], 0, 12.4, { p: 0.8 });
  if (detail > 0) {
    if (detail > 1) for (const [a, b, c, e] of [[-28.7, -27.9, 4.5, 11], [-22.1, -21.3, 4.5, 11], [-27.9, -22.1, 10.2, 11]]) fbox(out, 'render', F, a, b, c, e, 0, 0.3, EDGE);
    flat(out, 'render', F, -27.9, -22.1, 5.4, 10.2, 0.03, SHADE);
    panel(out, 'render', F, -25, 5.4, 7.8, arch(1.7, 1.6, pick(detail, 1, 1, 3, 5)), 0.07, EDGE);
    flat(out, 'wood', F, -25.8, -24.2, 5.4, 7.9, 0.1, RED);
  }
  // Block with one large arched window beside the service yard.
  mass(out, detail, [-95.3, -88.4, 29, 37.5], 0, 10.3);
  if (detail > 0) {
    const A = faceZ(37.5, 1);
    panel(out, 'render', A, -91.8, 1.4, 5.4, arch(2.3, 2.3, pick(detail, 1, 2, 3, 5)), 0.03, SHADE);
    panel(out, 'dark', A, -91.8, 2.2, 5.2, arch(1.15, 1.5, pick(detail, 1, 1, 3, 5)), 0.06, GLASS);
    if (detail > 2) archBand(out, 'render', A, -91.8, 2.2, 5.2, arch(1.15, 1.5, 5), 0.45, 0.16, EDGE, 0.1);
  }
  if (detail > 1) {
    logo(out, detail, side(-109.6, -1), 5, 7.4, 1.5);
    // Slits of the parapets round the back stage.
    for (const u of row(9, 4.9, 3.6)) flat(out, 'dark', side(-109.6, -1), u - 0.2, u + 0.2, 10.1, 10.9, -0.32, GLASS);
    for (const u of row(5, -81.5, 3.2)) flat(out, 'dark', faceZ(29.6, 1), u - 0.2, u + 0.2, 10.5, 11.3, -0.32, GLASS);
  }
}

/** The house's sign: a scroll over two lines of writing. */
function logo(out, detail, F, u, y, k) {
  if (detail < 2) return;
  flat(out, 'dark', F, u - 1.45 * k, u + 1.45 * k, y - 0.03 * k, y + 0.03 * k, 0.05, BRONZE);
  const o = arch(0.75 * k, 0.6 * k, pick(detail, 1, 1, 2, 4));
  archBand(out, 'dark', F, u, y, y, o, 0.07 * k, 0.05, BRONZE);
  for (const s of [-1, 1]) archBand(out, 'dark', F, u + s * 0.62 * k, y - 0.05 * k, y - 0.05 * k, arch(0.32 * k, 0.3 * k, pick(detail, 1, 1, 2, 3), 'round'), 0.06 * k, 0.05, BRONZE);
  // Letters as separate strokes.
  for (let i = 0; i < 18; i++) {
    const a = u + (i - 9) * 0.16 * k,
      gap = [5, 11].includes(i);
    if (!gap) flat(out, 'dark', F, a, a + 0.115 * k, y - 0.72 * k, y - 0.58 * k, 0.05, BRONZE);
    if (i % 5 !== 3) flat(out, 'dark', F, a, a + 0.14 * k, y - 0.42 * k, y - (i % 3 ? 0.3 : 0.2) * k, 0.05, BRONZE);
  }
}

/** Foyers and the stone storey at the southern end, with the tower beside the portal. */
function south(out, detail) {
  mass(out, detail, [-10, 18, -18, 30], 0, 17, { p: 1.2 });
  tower(out, detail, [8.7, 14.4, 28, 34.2], 0, 19.6, [0, 2, 3]);
  // The wall behind the arcades with its arched windows.
  const B = [-17, 14.6, 28.6, 43],
    F = faceZ(43, 1);
  mass(out, detail, B, 0, 10.7, { p: 1 });
  if (detail > 0)
    for (const x of [-12.4, 8.3, 12.3]) {
      panel(out, 'render', F, x, 5.5, 7.2, arch(1.15, 1.4, pick(detail, 1, 2, 3, 5)), 0.03, SHADE);
      panel(out, 'dark', F, x, 5.7, 7.1, arch(0.82, 1.1, pick(detail, 1, 1, 3, 5)), 0.06, GLASS);
      if (detail > 2) archBand(out, 'stone', F, x, 5.5, 7.2, arch(0.95, 1.2, 5), 0.24, 0.14, STONE, 0.1);
    }
  const stone = { slot: 'stone', color: STONE };
  mass(out, detail, [14.6, 22.8, -25, 42.9], LOW, 9.9, stone);
  mass(out, detail, [22.6, 39.6, -7, 21], LOW, 10.8, { ...stone, p: 1.2 });
  mass(out, detail, [-10.4, 5, -39.6, -17], LOW, 14.6, { ...stone, p: 1.6 });
  // Arches of the southern block and of the drive's porch, after the view from the air.
  arches(out, detail, side(39.6, 1), row(6, -7, 4.1), { hw: 1.1, y0: -0.4, spring: 5, rise: 1.7, slot: 'stone', color: STONE2, frame: STONE });
  for (const [F2, us] of [[faceZ(-7, -1), [-34.8, -29.2]], [faceZ(21, 1), [27.4, 33]]]) arches(out, detail, F2, us, { hw: 1.6, y0: -0.4, spring: 5.2, rise: 2.2, slot: 'stone', color: STONE2, frame: STONE });
  arches(out, detail, faceZ(-39.6, -1), row(3, 2.7, 4.6), { hw: 1.25, y0: -1, spring: 4.6, rise: 1.9, slot: 'stone', color: STONE2, frame: STONE });
  arches(out, detail, side(5, 1), [35.6], { hw: 2.1, y0: -1, spring: 5, rise: 2.6, slot: 'stone', color: STONE2, frame: STONE });
  if (detail > 1) {
    for (const u of [-1.6, 6.8]) flat(out, 'dark', faceZ(-39.6, -1), u - 0.2, u + 0.2, 10, 11, 0.03, GLASS);
    for (const y of [1.6, 5.6]) for (const u of [2, 6, 10, 14, 18, 22]) flat(out, 'dark', side(22.8, 1), u - 0.4, u + 0.4, y, y + 1.3, 0.03, GLASS);
  }
}

/** The stone storey: base of the whole block, portal, arcades and garden gate on the square. */
function front(out, detail) {
  const base = [
    [-100.2, -37.6], [-92, -37.6], [-92, -43], [-67.5, -43.4], [-67.5, -37.6], [-44.4, -37.6], [-44.4, -33.3], [-8, -32.4], [6.6, -30.4], [28.6, -30.1], [28.6, -25], [22.7, -25],
    [22.7, 42.8], [-44.7, 42.8], [-44.7, 37.6], [-61, 37.6], [-61, 35.4], [-97.4, 35.4], [-97.4, 23], [-100.2, 23],
  ];
  extrude(out, 'stone', base, LOW, 5.3, STONE, { bottom: false, topSlot: 'roof', topColor: ROOF });
  // Lower terrace over the service yard.
  extrude(out, 'stone', [[-97.2, 35], [-60, 35], [-60, 50], [-62, 50], [-62, 54.8], [-94, 55.4], [-94, 47.6], [-97.2, 47.6]], LOW, 1.2, STONE, { bottom: false, topSlot: 'roof', topColor: ROOF });
  arches(out, detail, facade([-94, 55.4], [32, -0.6]), row(7, 15.4, 4.2), { hw: 1.05, y0: -4.2, spring: -2, rise: 1.5, slot: 'stone', color: STONE2, frame: STONE });
  arches(out, detail, side(-97.4, -1), [27, 31.2], { hw: 1.5, y0: -5, spring: -1.6, rise: 1.9, slot: 'stone', color: STONE2, frame: STONE });
  if (detail > 1) for (const u of row(9, 24, 4)) flat(out, 'dark', facade([0, -32.6], [-1, -0.024]), u - 0.45, u + 0.45, 0.6, 2.3, 0.05, GLASS);

  // Arcades on the square.
  const S = { slot: 'stone', color: STONE, hw: 1.35, spring: 2.4, rise: 1.45 },
    TOP = 5.3;
  const strip = (F, u0, u1, z0, z1, x0, x1, bays, more) => {
    if (detail < 2) {
      abox(out, 'stone', [x0, -1, z0], [x1, TOP, z1], STONE, { bottom: false });
      arcade(out, detail, F, u0, u1, TOP, bays, { ...S, ...more });
      return;
    }
    arcade(out, detail, F, u0, u1, TOP - 0.9, bays, { ...S, ...more });
    abox(out, 'stone', [x0 + 0.02, TOP - 0.9, z0 + 0.02], [x1 - 0.25, TOP, z1 - 0.25], STONE, { bottom: false });
    abox(out, 'stone', [x0 + 0.01, TOP - 0.95, z0 + 0.01], [x1, TOP - 0.9, z1], STONE, { bottom: true });
  };
  strip(faceZ(50, 1), -21, -6, 42.7, 50, -21, -6, [-14.4, -10.4], { sill: 0.9 });
  strip(faceZ(50, 1), 8.2, 19, 42.7, 50, 8.2, 19, [10.2, 13.9, 17.5]);
  strip(side(-17.6, 1), -66, -50, 50, 66, -24.4, -17.6, [-64, -60, -56, -52].map((u) => u), { depth: 3.3 });
  flat(out, 'stone', faceZ(66, 1), -21, -17.6, -1, TOP - 0.9, 0, STONE);
  arches(out, detail, faceZ(66, 1), [-19.3], { hw: 1.1, spring: 2.4, rise: 1.3, slot: 'stone', color: STONE2, frame: STONE });

  // Portal: three openings under the sign, one arch on each flank.
  const [x0, x1, z0, z1] = [-6, 8.2, 42.7, 56.5],
    H = 9.6,
    P = faceZ(z1, 1),
    m = 1.1;
  if (detail < 2) {
    abox(out, 'stone', [x0, -1, z0], [x1, H, z1], STONE, { bottom: false });
    for (const [u, hw, sp, r] of [[m, 1.35, 3.8, 2.1], [m - 3.35, 0.8, 3.6, 1.4], [m + 3.35, 0.8, 3.6, 1.4]]) panel(out, 'dark', P, u, 0.3, sp, arch(hw, r, detail + 1, 'point'), 0.03, SLIT);
  } else {
    const n = pick(detail, 1, 1, 4, 6),
      o = [[m, 1.32, 3.75, 1.95], [m - 3.35, 0.78, 3.6, 1.3], [m + 3.35, 0.78, 3.6, 1.3]].map(([u, hw, spring, rise]) => ({ u, hw, sill: 0.3, spring, pts: arch(hw, rise, n), depth: 3.6, back: STONE2, backSlot: 'stone' }));
    archWall(out, 'stone', P, x0, x1, -1, H - 0.9, o, { color: STONE, reveal: STONE2, floorSlot: 'marble', floor: PAVE });
    for (const q of o) {
      panel(out, 'dark', P, q.u, 0.3, q.spring - 1.1, arch(q.hw * 0.72, 1.2, pick(detail, 1, 1, 3, 4)), -3.55, GLASS);
      if (q.hw > 1) flat(out, 'wood', P, q.u - 0.7, q.u + 0.7, 0.3, 2.4, -3.5, WOOD);
      if (detail > 2) archBand(out, 'stone', P, q.u, 0.9, q.spring, q.pts, q.hw > 1 ? 0.38 : 0.3, 0.09, STONE, 0.09);
    }
    for (const s of [1, -1]) {
      const F = side(s > 0 ? x1 : x0, s),
        [a, b] = s > 0 ? [-z1, -z0] : [z0, z1],
        u = -s * 53.2,
        w = { u, hw: 1.5, sill: 0.3, spring: 3.75, pts: arch(1.5, 2, n), depth: 0.7, back: SLIT, backSlot: 'dark' };
      archWall(out, 'stone', F, a, b, -1, H - 0.9, [w], { color: STONE, reveal: STONE2, floorSlot: 'marble', floor: PAVE });
      if (detail > 2) archBand(out, 'stone', F, u, 0.9, 3.75, w.pts, 0.34, 0.09, STONE, 0.09);
    }
    abox(out, 'stone', [x0, H - 0.92, z0], [x1, H - 0.9, z1], STONE, { bottom: false });
    abox(out, 'stone', [x0 + 0.55, H - 0.9, z0], [x1 - 0.55, H + 0.55, z1 - 0.55], STONE, { bottom: false });
    for (const u of [m - 3.5, m + 3.5]) flat(out, 'dark', P, u - 0.17, u + 0.17, 7.1, 7.75, 0.03, SLIT);
    // Plinths, blind niches, lanterns.
    for (const [a, b] of [[x0 - 0.18, m - 4.35], [m - 2.4, m - 1.45], [m + 1.45, m + 2.4], [m + 4.35, x1 + 0.18]]) fbox(out, 'stone', P, a, b, -1, 0.95, 0, 0.18, STONE);
    logo(out, detail, P, m, 7.75, 1);
    if (detail > 2)
      for (const s of [-1, 1]) {
        panel(out, 'stone', P, m + s * 5.75, 1.3, 2.4, arch(0.3, 0.35, 3), 0.03, STONE2);
        archBand(out, 'stone', P, m + s * 5.75, 2.1, 2.4, arch(0.32, 0.36, 3), 0.18, 0.08, STONE, 0.08);
        lathe(out, 'dark', [m + s * 2.1, z1 + 0.32], [[3.5, 0.03, 0.03], [3.75, 0.13, 0.13], [4.55, 0.16, 0.16], [4.7, 0.05, 0.05]], 6, BRONZE, { capTop: true });
      }
    abox(out, 'marble', [x0 - 3, -0.5, z1 - 1], [x1 + 3, 0.15, z1 + 2.4], PAVE, { bottom: false });
    abox(out, 'marble', [x0 - 0.1, -0.5, z1 - 1.5], [x1 + 0.1, 0.3, z1 + 1.6], PAVE, { bottom: false });
  }

  // Small portal and the wall with the tall gate to the garden.
  mass(out, detail, [19, 23.8, 42.7, 51.2], -1, 8.3, { slot: 'stone', color: STONE, p: 0.9 });
  arches(out, detail, faceZ(51.2, 1), [21.4], { hw: 1.35, y0: 0, spring: 3.2, rise: 1.8, slot: 'stone', color: STONE2, frame: STONE });
  const G = faceZ(43.2, 1),
    R = faceZ(36.8, -1),
    gate = { u: 26, hw: 1.55, sill: 0, spring: 5, pts: arch(1.55, 2.1, pick(detail, 1, 2, 4, 6)), depth: 6.4, floor: PAVE };
  archWall(out, 'stone', G, 22.8, 31.5, -3, 10.4, [gate], { color: STONE, reveal: STONE2, floorSlot: 'marble' });
  archWall(out, 'stone', R, -31.5, -22.8, -3, 10.4, [{ ...gate, u: -26, depth: 0.01, floor: false }], { color: STONE });
  flat(out, 'stone', side(31.5, 1), -43.2, -36.8, -3, 10.4, 0, STONE);
  flat(out, 'stone', side(22.8, -1), 36.8, 43.2, 8, 10.4, 0, STONE);
  flat(out, 'stone', { P: (u, y) => [u, 10.4, y] }, 22.8, 31.5, 43.2, 36.8, 0, STONE);
}

/** Two-storey wings of shops, west and north-west of the square. */
function shops(out, detail) {
  const F = side(-21, 1),
    G = 6.4,
    bays = Array.from({ length: 9 }, (_, i) => -(69.3 + i * 5.3));
  // Beside the square: arcade below, windows above behind a terrace.
  if (detail < 2) {
    abox(out, 'render', [-42, -3, 42.9], [-21, G, 114.6], RENDER, { bottom: false });
    arcade(out, detail, F, 0, 0, G, bays, { hw: 1.6, spring: 2.6, rise: 1.8, slot: 'render', color: RENDER });
  } else {
    arcade(out, detail, F, -114.6, -66, G, bays, { hw: 1.6, spring: 2.6, rise: 1.8, slot: 'render', color: RENDER, depth: 3 });
    abox(out, 'render', [-42, -3, 42.9], [-24.3, G, 114.6], RENDER, { bottom: false });
    flat(out, 'render', { P: (u, y) => [u, G, y] }, -24.3, -21, 114.6, 66, 0, ROOF);
    flat(out, 'render', faceZ(66, -1), 21, 24.3, 5.2, G, 0, RENDER);
    flat(out, 'render', faceZ(114.6, 1), -24.3, -21, -3, G, 0, RENDER);
    // Glass rail of the terrace.
    fbox(out, 'dark', F, -114.4, -66, G, G + 0.9, -0.12, -0.08, rgb('c6d0c8'));
  }
  mass(out, detail, [-41.5, -26, 66.4, 113.4], G, 12, { p: 1.2, slits: 4 });
  if (detail > 0)
    for (const u of bays) {
      if (detail > 1) flat(out, 'render', side(-26, 1), u - 1.35, u + 1.35, 6.5, 9.5, 0.03, SHADE);
      flat(out, 'dark', side(-26, 1), u - 0.95, u + 0.95, 6.8, 9, 0.06, GLASS);
    }

  // The Galleria: one long body after the mapped outline.
  const ring = [
    [-41.8, 114.6], [-54.1, 114.6], [-54.1, 235.2], [-60.4, 235.2], [-60.4, 240.3], [-72.4, 240.4], [-73.4, 235.2], [-83.5, 235], [-83.5, 194.4], [-88.7, 194.4], [-88.8, 174.2], [-91.4, 174.2], [-91.4, 164.1],
    [-93.4, 164], [-93.4, 149], [-92.6, 149], [-93.6, 114], [-101, 114], [-101, 72.4], [-96.4, 72.2], [-96.4, 69.4], [-61, 69.4], [-61, 80], [-41.8, 80],
  ];
  extrude(out, 'render', ring, LOW, 10.4, RENDER, { bottom: false, topSlot: 'roof', topColor: ROOF });
  mass(out, detail, [-93.6, -84, 148.8, 164.2], LOW, 13.4, { p: 1.4 });
  mass(out, detail, [-101.2, -92, 72.3, 94], LOW, 11.3, { p: 1.6 });
  mass(out, detail, [-61, -53.8, 150, 160], -3, 13.4, { p: 1.4 });
  mass(out, detail, [-73.2, -60.2, 230, 240.6], LOW, 12.2, { p: 1.4 });
  if (detail === 0) return;
  const E = side(-53.8, 1);
  const long = [...Array.from({ length: 6 }, (_, i) => -(119 + i * 5.3)), ...Array.from({ length: 13 }, (_, i) => -(165 + i * 5.3))];
  const wing = { hw: 1.5, spring: 2.6, rise: 1.7 };
  arches(out, detail, E, long, wing);
  arches(out, detail, side(-53.8, 1), [-155], { ...wing, hw: 2, spring: 3.6, rise: 2.4 });
  arches(out, detail, faceZ(114.62, 1), row(6, -38.5, 5.1).filter((u) => u < -24), wing);
  const north = { hw: 1.3, y0: -1.5, spring: 1.6, rise: 1.6 };
  arches(out, detail, side(-93.2, -1), row(6, 131.5, 5.3), north);
  arches(out, detail, side(-83.5, -1), row(7, 214.5, 5.3), north);
  arches(out, detail, side(-93.6, -1), [156.5], { ...north, hw: 2, spring: 3, rise: 2.4 });
  if (detail > 1) {
    for (const [f, us] of [[E, long], [side(-93.2, -1), row(6, 131.5, 5.3)], [side(-83.5, -1), row(7, 214.5, 5.3)], [side(-101, -1), [99, 104, 109]]]) for (const u of us) flat(out, 'dark', f, u - 0.7, u + 0.7, 6.6, 8.2, 0.04, GLASS);
    for (const u of row(4, 77, 5.6)) flat(out, 'dark', faceZ(69.4, -1), u - 0.5, u + 0.5, 4.6, 6, 0.04, GLASS);
  }
}

/** The square and its flower beds. */
function square(out, detail) {
  abox(out, 'marble', [-21, -1.2, 42.9], [34, 0, 118], PAVE, { bottom: false });
  if (detail < 2) return;
  for (const [x, z, a, b, c] of [[16, 109, 2.1, 1.6, RED], [19.6, 97.5, 2.2, 1.3, WHITE], [11.7, 110, 2.2, 1.3, WHITE], [2.4, 100.4, 2.3, 1.2, RED], [9.3, 97, 2, 1.2, RED], [18.8, 76, 3, 1.6, LEAF], [19.4, 80.5, 2.6, 1.4, RED], [-6, 97, 2.4, 1.3, RED]])
    lathe(out, 'roof', [x, z], [[0, a, b], [0.28, a * 0.9, b * 0.9], [0.42, a * 0.5, b * 0.5]], pick(detail, 6, 6, 8, 14), c, { capTop: true });
}

function build(out, detail) {
  hall(out, detail);
  body(out, detail);
  south(out, detail);
  front(out, detail);
  shops(out, detail);
  square(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['roof', 'marble', 'render', 'stone', 'wood', 'dark'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
