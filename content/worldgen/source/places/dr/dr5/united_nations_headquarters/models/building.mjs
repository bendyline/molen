/**
 * Headquarters of the United Nations, New York (Wallace K. Harrison with Le Corbusier, Oscar Niemeyer
 * and others, 1948-1952; library 1961): the thin Secretariat slab with its green glass faces, blank
 * marble ends and louvered bands; the General Assembly Building with its two concave stone walls, roof
 * dipping between a tall north front of marble piers and the glazed south one, and the ribbed dome; the
 * Conference Building on the platform over the FDR Drive; the Dag Hammarskjold Library with its curved
 * penthouse roof; the south annex, the round pool, the striped north plaza and the row of flags.
 *
 * Frame (footprint.json): origin in the middle of the Secretariat, +X uptown along First Avenue, +Z to
 * the East River. Y = 0 is the leveled ground of the site, 12 m above the river. Plans are the mapped
 * ones checked against the state orthophotograph. The platform's river edge stands on columns over the
 * drive, whose roadway the model draws because the map keeps it in a tunnel here.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.85 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.9 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  flat: { slot: 'roof', graph: 'membrane', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};

const MARBLE = rgb('d6d2c6'),
  MARBLE_EDGE = rgb('e3dfd4'),
  MARBLE_GREY = rgb('b9b7b0');
const STONE = rgb('d3cab6'),
  STONE_TOP = rgb('dcd5c5');
const GREEN = rgb('43757a'),
  GREEN_LIT = rgb('7aa9aa'),
  GREEN_DARK = rgb('2d5256'),
  SPANDREL = rgb('223a3e'),
  LINE = rgb('c3c8c2'),
  GRID = rgb('b3b1a7'),
  GRID_DARK = rgb('5c605c');
const PANE = rgb('4b8186'),
  PANE_DARK = rgb('27393a'),
  FRAME = rgb('4a4f4e');
const ROOF = rgb('8c8c88'),
  ROOF_PALE = rgb('b4b3ad'),
  ROOF_RED = rgb('5b3a35'),
  TERRACE = rgb('b58f84'),
  UNIT = rgb('9b9a94'),
  LEAD = rgb('8a877e'),
  LEAD_DARK = rgb('6f6c64'),
  DOME_CAP = rgb('ccc8b8'),
  DOME_SIDE = rgb('b3b0a1');
const WHITE = rgb('e6e5df'),
  STEEL = rgb('3a4240'),
  DARK = rgb('191d1d'),
  ASPHALT = rgb('4b4c4d'),
  PAVE = rgb('b3ada2'),
  PAVE_DARK = rgb('6d6a66'),
  LAWN = rgb('66773f'),
  HEDGE = rgb('4a5a31'),
  POOL = rgb('9c9a8c'),
  POOL_DARK = rgb('5e5f57'),
  POLE = rgb('d9d9d6');

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const lerp = (table, x) => {
  let i = 0;
  while (i + 2 < table.length && x > table[i + 1][0]) i++;
  const [a, p] = table[i],
    [b, q] = table[i + 1];
  return p + ((q - p) * (x - a)) / (b - a);
};
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A level rectangle seen from above. */
const floor = (out, slot, x0, z0, x1, z1, y, color) =>
  quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
/** The wall planes of a rectangle: river, uptown, avenue and downtown sides. */
const river = (x0, x1, z) => ({ ...facade([x0, z], [1, 0]), length: x1 - x0 });
const avenue = (x0, x1, z) => ({ ...facade([x1, z], [-1, 0]), length: x1 - x0 });
const uptown = (z0, z1, x) => ({ ...facade([x, z1], [0, -1]), length: z1 - z0 });
const downtown = (z0, z1, x) => ({ ...facade([x, z0], [0, 1]), length: z1 - z0 });

/** Glass with mullions and floor lines on one stretch of wall. */
function glazing(out, F, a, b, y, Y, detail, { step = 1.5, rows = 1, color = PANE, frame = FRAME, d = 0.08, bar = 0.11 } = {}) {
  flat(out, 'glass', F, a, b, y, Y, d, color);
  if (detail < 2) return;
  const n = Math.max(1, Math.round((b - a) / (detail === 3 ? step : step * 2.5)));
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    if (detail === 3) fbox(out, 'metal', F, u - bar / 2, u + bar / 2, y, Y, d, d + 0.16, frame);
    else flat(out, 'metal', F, u - bar, u + bar, y, Y, d + 0.12, frame);
  }
  for (let r = 1; r < rows; r++) {
    const v = y + ((Y - y) * r) / rows;
    flat(out, 'glass', F, a, b, v - 0.55, v + 0.05, d + 0.05, SPANDREL);
    flat(out, 'metal', F, a, b, v + 0.05, v + 0.24, d + 0.1, LINE);
  }
}

// Secretariat ------------------------------------------------------------------------------------

const SX0 = -36.3,
  SX1 = 54.2,
  SZ0 = -12.9,
  SZ1 = 8.6;
const TOP = 154;
const FLOOR = 3.66;
const LOUVERS = [
  [17.6, 22.6],
  [54.2, 59.2],
  [98.1, 103.1],
];
const CROWN = 141;

function secretariat(out, detail) {
  // Marble end walls the full height, and a core behind the glass.
  abox(out, 'marble', [SX0, -1.4, SZ0], [SX0 + 1.3, TOP, SZ1], MARBLE);
  abox(out, 'marble', [SX1 - 1.3, -1.4, SZ0], [SX1, TOP, SZ1], MARBLE);
  const glassY = detail === 0 ? 0 : 0.6;
  for (const [F, side] of [
    [river(SX0 + 1, SX1 - 1, SZ1 - 0.5), 0],
    [avenue(SX0 + 1, SX1 - 1, SZ0 + 0.5), 1],
  ]) {
    const L = F.length;
    flat(out, 'glass', F, 0, L, -1.4, CROWN, 0, GREEN);
    flat(out, 'metal', F, 0, L, CROWN, TOP - 0.7, 0, GRID_DARK);
    fbox(out, 'marble', F, -0.6, L + 0.6, TOP - 0.7, TOP - 0.06, -0.95, 0.4, MARBLE_EDGE, { bottom: true });
    // Louvered bands: two rows of light grating with a dark gap.
    for (const [y, Y] of LOUVERS) {
      if (detail < 2) flat(out, 'metal', F, 0, L, y, Y, 0.16, detail ? GRID : GRID);
      else {
        flat(out, 'metal', F, 0, L, y, Y, 0.06, GRID_DARK);
        for (const [a, b] of [
          [y, y + 2],
          [Y - 2, Y],
        ])
          grate(out, F, L, a, b, detail);
      }
    }
    if (detail < 2) {
      for (let k = 0; k < 3; k++) flat(out, 'metal', F, 0, L, CROWN + 0.4 + k * 4.2, CROWN + 3.8 + k * 4.2, 0.16, GRID);
      // Broad floor lines so the slab reads as layered from far off.
      const step = detail === 0 ? 12.81 : FLOOR;
      for (let y = 4.8; y < CROWN - 1; y += step) {
        if (LOUVERS.some(([a, b]) => y > a - 1.4 && y < b + 0.6)) continue;
        flat(out, 'glass', F, 0, L, y, y + (detail === 0 ? 3 : 1.3), 0.12, SPANDREL);
      }
      continue;
    }
    for (let k = 0; k < 5; k++) grate(out, F, L, CROWN + 0.2 + k * 2.45, CROWN + 2.25 + k * 2.45, detail);
    // Every floor: a dark spandrel under a pale line, then blinds here and there.
    let floorNo = 0;
    for (let y = 4.8; y < CROWN - 1; y += FLOOR, floorNo++) {
      if (LOUVERS.some(([a, b]) => y > a - 1.4 && y < b - 0.4)) continue;
      flat(out, 'glass', F, 0, L, y - 1.05, y, 0.05, SPANDREL);
      flat(out, 'metal', F, 0, L, y - 0.02, y + 0.2, 0.1, LINE);
      let u = ((floorNo * 37 + side * 19) % 23) / 2;
      for (let j = 0; u < L - 6; j++) {
        const w = 1.27 * (3 + ((floorNo * 5 + j * 7 + side) % 7));
        const tone = (floorNo * 3 + j * 5 + side * 2) % 3;
        if (tone !== 1) flat(out, 'glass', F, u, Math.min(L, u + w), y + 0.2, y + FLOOR - 1.05, 0.06, tone ? GREEN_DARK : GREEN_LIT);
        u += w + 1.27 * (2 + ((floorNo * 11 + j * 3) % 5));
      }
    }
    // Aluminum mullions the full height of the glass, a heavier one at each column bay.
    const n = 70;
    for (let i = 1; i < n; i++) {
      const u = (L * i) / n,
        main = i % 7 === 0;
      const h = main ? 0.13 : 0.075;
      const o = main ? 0.3 : 0.24;
      flat(out, 'metal', F, u - h, u + h, 3.6, TOP - 0.7, o, LINE);
      quad4(out, 'metal', F.P(u - h, 3.6, 0), F.P(u - h, 3.6, o), F.P(u - h, TOP - 0.7, o), F.P(u - h, TOP - 0.7, 0), GRID);
      quad4(out, 'metal', F.P(u + h, 3.6, o), F.P(u + h, 3.6, 0), F.P(u + h, TOP - 0.7, 0), F.P(u + h, TOP - 0.7, o), GRID);
    }
    // Ground floor lobby.
    glazing(out, F, 0.4, L - 0.4, glassY, 3.6, detail, { step: 4.2, color: PANE_DARK, frame: LINE, d: 0.09 });
  }
  // The roof, sunk behind the crown, with the penthouse.
  floor(out, 'flat', SX0 + 0.6, SZ0 + 0.9, SX1 - 0.6, SZ1 - 0.9, 149.5, ROOF);
  if (detail > 0) {
    for (const F of [
      { ...facade([SX1 - 1.3, SZ1 - 1.4], [-1, 0]) },
      { ...facade([SX0 + 1.3, SZ0 + 1.4], [1, 0]) },
    ])
      flat(out, 'flat', F, 0, SX1 - SX0 - 2.6, 149.4, TOP - 0.1, 0, UNIT);
    const ends = detail === 3 ? 5 : 2;
    // Rounded penthouse at the downtown end, plant uptown.
    const ring = [];
    for (let i = 0; i <= ends; i++) {
      const a = Math.PI / 2 + (Math.PI * i) / ends;
      ring.push([-21.5 + 5.4 * Math.cos(a), -3.9 + 5.4 * Math.sin(a)]);
    }
    ring.push([31, -9.3], [31, 1.5]);
    extrude(out, 'flat', ring, 149.2, 152.4, ROOF_PALE);
    if (detail > 1) {
      abox(out, 'flat', [-1, 152.2, -8], [30, 153.2, 0.4], ROOF);
      abox(out, 'flat', [36, 149.2, -8], [47, 152, 0.5], ROOF_PALE);
    }
  }
  // Entrance canopy on the avenue side.
  if (detail > 0) {
    abox(out, 'metal', [11.5, 3.5, -22.8], [32, 4.2, SZ0 + 2], WHITE, { bottom: true });
    if (detail > 1)
      for (const x of [13, 21.7, 30.4]) abox(out, 'metal', [x - 0.16, -1.2, -22.2], [x + 0.16, 3.7, -21.9], LINE);
  }
}

/** One row of light metal grating. */
function grate(out, F, L, y, Y, detail) {
  if (detail === 2) return flat(out, 'metal', F, 0, L, y, Y, 0.18, GRID);
  flat(out, 'metal', F, 0, L, y, Y, 0.12, GRID_DARK);
  const m = 3,
    w = (Y - y) / m;
  for (let i = 0; i < m; i++) flat(out, 'metal', F, 0, L, y + i * w + 0.06, y + (i + 1) * w - 0.12, 0.18, GRID);
}

// General Assembly -------------------------------------------------------------------------------

/** Height of the two side walls along +X: the south end, the dip, the tall north front. */
const SWEEP = [
  [77.1, 20.4],
  [84, 18.9],
  [92, 18],
  [102, 17.6],
  [112, 17.7],
  [122, 18.2],
  [132, 19],
  [143, 20.2],
  [155, 21.7],
  [168, 23.5],
  [181, 25.3],
  [193.5, 27.2],
];
const WEST = [
  [77.1, -61.3],
  [92, -61.1],
  [107, -61.0],
  [122, -61.4],
  [136, -62.2],
  [155, -64.0],
  [171.5, -66.4],
  [193.5, -70.2],
];
const EAST = [
  [77.1, -11.6],
  [92, -11.8],
  [107, -11.8],
  [122, -11.8],
  [136, -11.0],
  [155, -8.8],
  [171.5, -6.2],
  [193.5, -1.3],
];
const DOME = [136.5, -35.1];

function assembly(out, detail) {
  const stations = detail === 0 ? [77.1, 102, 143, 193.5] : detail === 1 ? [77.1, 92, 112, 132, 155, 193.5] : SWEEP.map((s) => s[0]);
  const T = 3.4; // thickness of the walls' sloping tops
  const h = (x) => lerp(SWEEP, x),
    w = (x) => lerp(WEST, x),
    e = (x) => lerp(EAST, x);
  for (let i = 0; i + 1 < stations.length; i++) {
    const a = stations[i],
      b = stations[i + 1];
    for (const [edge, s] of [
      [w, 1],
      [e, -1],
    ]) {
      const p = (x, y, d) => [x, y, edge(x) + s * d];
      const q = (slot, A, B, C, D, color) =>
        s > 0 ? quad4(out, slot, B, A, D, C, color) : quad4(out, slot, A, B, C, D, color);
      q('stone', p(a, -1.4, 0), p(b, -1.4, 0), p(b, h(b), 0), p(a, h(a), 0), STONE);
      // The coping, then the inner face down to the roof.
      q('stone', p(a, h(a), 0), p(b, h(b), 0), p(b, h(b) - 0.35, T), p(a, h(a) - 0.35, T), STONE_TOP);
      if (detail > 0) q('stone', p(b, h(b) - 1.9, T), p(a, h(a) - 1.9, T), p(a, h(a) - 0.35, T), p(b, h(b) - 0.35, T), STONE_TOP);
    }
    // The roof sags a little between the walls.
    const drop = detail > 0 ? 1.5 : 0.35;
    const mid = (x) => [x, h(x) - drop - (detail > 0 ? 0.5 : 0), (w(x) + e(x)) / 2];
    const l = (x) => [x, h(x) - drop, w(x) + T - (detail > 0 ? 0.6 : 0)],
      r = (x) => [x, h(x) - drop, e(x) - T + (detail > 0 ? 0.6 : 0)];
    quad4(out, 'lead', mid(a), mid(b), l(b), l(a), LEAD);
    quad4(out, 'lead', r(a), r(b), mid(b), mid(a), LEAD);
    if (detail > 1) {
      // Seams fanning from the middle line.
      const m = Math.round((b - a) / (detail === 3 ? 2.2 : 5));
      for (let k = 0; k < m; k++) {
        const x = a + ((b - a) * (k + 0.5)) / m,
          X = Math.min(stations.at(-1) - 1, x + 7);
        for (const end of [l, r]) {
          const A = mid(x),
            B = end(X);
          const lift = 0.1,
            t = 0.12;
          if (Math.abs(X - x) < 1) continue;
          const y1 = B[1] + lift;
          if (end === l) quad4(out, 'lead', [A[0] - t, A[1] + lift, A[2]], [A[0] + t, A[1] + lift, A[2]], [B[0] + t, y1, B[2]], [B[0] - t, y1, B[2]], LEAD_DARK);
          else quad4(out, 'lead', [A[0] + t, A[1] + lift, A[2]], [A[0] - t, A[1] + lift, A[2]], [B[0] - t, y1, B[2]], [B[0] + t, y1, B[2]], LEAD_DARK);
        }
      }
    }
  }
  // North front: 25 strips of translucent glass between marble piers under a plain frame.
  const nx = 193.5,
    z0 = w(nx),
    z1 = e(nx),
    H = h(nx);
  const N = uptown(z0, z1, nx - 0.9),
    L = N.length;
  flat(out, 'marble', N, 0, L, -1.4, H - 0.1, 0, MARBLE_GREY);
  fbox(out, 'stone', N, 0, L, H - 1.1, H, -T + 0.9, 0.9, STONE_TOP, { bottom: true });
  for (const [a, b] of [
    [0, 1.1],
    [L - 1.1, L],
  ])
    fbox(out, 'stone', N, a, b, -1.4, H - 0.9, -T + 0.9, 0.9, STONE_TOP);
  const strips = detail === 0 ? 0 : 25;
  for (let i = 0; i < strips; i++) {
    const u = 1.9 + ((L - 3.8) * (i + 0.5)) / strips;
    flat(out, 'glass', N, u - 0.62, u + 0.62, 5.2, H - 1.2, 0.12, rgb('5d6a6e'));
    if (detail < 2) continue;
    // The pier beside it stands proud.
    if (i + 1 < strips) {
      const v = u + (L - 3.8) / strips / 2;
      fbox(out, 'marble', N, v - 0.72, v + 0.72, -1.4, H - 0.9, -0.2, 0.42, MARBLE);
    }
    if (detail === 3) for (let y = 6.3; y < H - 1.5; y += 1.45) flat(out, 'metal', N, u - 0.62, u + 0.62, y - 0.07, y + 0.07, 0.2, FRAME);
  }
  if (detail > 0) {
    // Doors behind the curved canopy.
    flat(out, 'glass', N, L / 2 - 14, L / 2 + 14, 0.2, 3.7, 0.55, PANE_DARK);
    const ring = [
      [192.4, -49.4],
      [197.2, -49.4],
      [196.3, -41.8],
      [196.2, -34.2],
      [197.1, -22.5],
      [192.4, -22.5],
    ];
    extrude(out, 'stone', ring, 4, 4.9, STONE_TOP, { bottom: true });
    if (detail === 3)
      for (let i = 0; i < 8; i++) fbox(out, 'metal', N, L / 2 - 12 + i * 3.4, L / 2 - 11.2 + i * 3.4, 0.1, 3.8, 0.5, 0.75, rgb('8d7a55'));
  }
  // South front: glass set back in a stone frame.
  const sx = 77.1,
    s0 = w(sx),
    s1 = e(sx),
    sH = h(sx);
  const G = downtown(s0, s1, sx + 2.4);
  flat(out, 'glass', G, 0.5, G.length - 0.5, -1.4, sH - 0.4, 0, PANE_DARK);
  fbox(out, 'stone', G, 0, G.length, sH - 1.6, sH - 0.02, -0.6, 2.38, STONE_TOP, { bottom: true });
  for (const [a, b] of [
    [0, T],
    [G.length - T, G.length],
  ])
    fbox(out, 'stone', G, a, b, -1.4, sH - 1.3, -0.6, 2.38, STONE_TOP);
  if (detail > 1) {
    const n = detail === 3 ? 28 : 10;
    for (let i = 1; i < n; i++) {
      const u = T + ((G.length - 2 * T) * i) / n;
      if (detail === 3) fbox(out, 'metal', G, u - 0.12, u + 0.12, 0, sH - 1.4, 0, 0.5, LINE);
      else flat(out, 'metal', G, u - 0.18, u + 0.18, 0, sH - 1.4, 0.15, LINE);
    }
    for (const y of [4.4, 9.2, 14]) flat(out, 'metal', G, T, G.length - T, y - 0.18, y + 0.18, 0.2, LINE);
  }
  dome(out, detail);
  if (detail === 0) return;
  // Two round housings at the north end, the box against the dome and its hatches.
  for (const z of [-53, -18.6]) {
    const n = detail === 3 ? 20 : detail === 2 ? 12 : 8;
    lathe(out, 'lead', [174.6, z], [[21.5, 4.5, 4.5], [27.4, 4.5, 4.5]], n, DOME_SIDE, { capTop: detail < 2 });
    if (detail > 1) lathe(out, 'lead', [174.6, z], [[27.4, 4.5, 4.5], [27.4, 3.9, 3.9], [26.8, 3.9, 3.9]], n, DOME_SIDE);
  }
  // Vent housing leaning against the dome's downtown side.
  prism(out, 'lead', [[113.4, 16.2], [124, 16.2], [124, 27.6], [118.6, 28.6], [116.6, 27.4]], -38.9, -32.6, LEAD_DARK);
  if (detail > 1) {
    abox(out, 'lead', [102.2, 15.6, -38.6], [106.6, 18.1, -33.4], LEAD_DARK);
    abox(out, 'lead', [178.6, 20, -39.4], [180.6, 25.6, -32], LEAD_DARK);
    for (const z of [-60.2, -12]) abox(out, 'lead', [171.4, 20, z - 2.6], [174, 25.3, z + 2.6], LEAD_DARK);
  }
  // Side walls: door slots at the foot, a few square windows toward the river.
  const doors = (edge, s, x, W, y, Y, color) => {
    const slope = (edge(x + 1) - edge(x - 1)) / 2;
    const F = s > 0 ? facade([x, edge(x)], [1, slope]) : facade([x, edge(x)], [-1, -slope]);
    flat(out, 'glass', F, -W / 2, W / 2, y, Y, 0.12, color);
  };
  if (detail > 1) {
    for (let i = 0; i < 10; i++) {
      doors(e, 1, 118 + i * 3.6, 1.3, 4.4, 7.3, PANE_DARK);
      doors(w, -1, 122 + i * 3.6, 1.3, 4.4, 7.3, PANE_DARK);
    }
    for (let i = 0; i < 6; i++) doors(e, 1, 121 + i * 3.6, 1.2, 11.2, 12.5, DARK);
  }
  terraces(out, detail);
}

/** A prism with an outline in x and y between two z planes. */
function prism(out, slot, ring, z0, z1, color) {
  const n = ring.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += ring[i][0] * ring[(i + 1) % n][1] - ring[(i + 1) % n][0] * ring[i][1];
  const r = area > 0 ? ring : ring.slice().reverse();
  for (let i = 0; i < n; i++) {
    const a = r[i],
      b = r[(i + 1) % n];
    quad4(out, slot, [a[0], a[1], z1], [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], color);
  }
  for (let i = 1; i + 1 < n; i++) {
    tri(out, slot, [...r[0], z1], [...r[i], z1], [...r[i + 1], z1], color);
    tri(out, slot, [...r[0], z0], [...r[i + 1], z0], [...r[i], z0], color);
  }
}

function dome(out, detail) {
  const n = [12, 20, 32, 48][detail];
  lathe(out, 'lead', DOME, [[14.5, 17.6, 17.6], [24, 14.9, 14.9]], n, DOME_SIDE, { capTop: false });
  const R = [];
  const m = [1, 2, 4, 6][detail];
  for (let i = 0; i <= m; i++) {
    const t = i / m;
    const r = 14.9 * Math.cos((t * Math.PI) / 2);
    R.push([24 + 6.2 * Math.sin((t * Math.PI) / 2), i === m ? 0 : r, i === m ? 0 : r]);
  }
  lathe(out, 'lead', DOME, R, n, DOME_CAP, { capTop: false });
  if (detail < 2) return;
  // Gutter, standing seams on the lower cone and rings on the cap.
  lathe(out, 'lead', DOME, [[23.7, 15.05, 15.05], [23.7, 15.35, 15.35], [24.25, 15.2, 15.2], [24.25, 14.6, 14.6]], n, DOME_SIDE, { capTop: false });
  if (detail === 3)
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 2 * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      const F = facade([DOME[0] + 17.6 * c, DOME[1] + 17.6 * s], [-s, c]);
      const p = (u, y, k) => F.P(u, y, k);
      const y0 = 16,
        d0 = -(((y0 - 14.5) / 9.5) * 2.7) + 0.02,
        d1 = -(((23.7 - 14.5) / 9.5) * 2.7) + 0.02;
      const f = facade([DOME[0] + 17.6 * c, DOME[1] + 17.6 * s], [s, -c]);
      const G = f.P(0, 0, 1),
        O = f.P(0, 0, 0);
      const out1 = (G[0] - O[0]) * c + (G[2] - O[2]) * s > 0 ? f : F;
      void p;
      quad4(out, 'lead', out1.P(-0.09, y0, d0 + 0.14), out1.P(0.09, y0, d0 + 0.14), out1.P(0.09, 23.7, d1 + 0.14), out1.P(-0.09, 23.7, d1 + 0.14), DOME_CAP);
    }
  lathe(out, 'metal', DOME, [[29.9, 0.7, 0.7], [30.9, 0.7, 0.7]], 8, DOME_SIDE);
}

/** Second-floor terraces beside the assembly's doors, and the tent over the delegates' entrance. */
function terraces(out, detail) {
  const east = [
    [113, -13.4],
    [136, -12.6],
    [155, -10.4],
    [182, -5.4],
    [182.2, 2.6],
    [160, 0.6],
    [138, -2.6],
    [113, -4.2],
  ];
  const west = [
    [122, -59.9],
    [138, -60.8],
    [155, -62.4],
    [183, -66.8],
    [183, -75.6],
    [160, -72.6],
    [138, -70.2],
    [122, -69.6],
  ];
  for (const ring of [east, west]) {
    extrude(out, 'stone', ring, 3.1, 4.1, STONE_TOP, { bottom: true });
    if (detail < 2) continue;
    // Parapet along the open side and piers under it.
    for (let i = 4; i < 7; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      const F = wallFace(a, b);
      const G = Math.abs(F.P(0, 0, 1)[2] - a[1]) > 0 && (F.P(0, 0, 1)[2] - a[1]) * (ring === east ? 1 : -1) > 0 ? F : wallFace(b, a);
      fbox(out, 'stone', G, 0, G.length, 3.9, 5, -0.45, -0.12, STONE_TOP);
      if (detail === 3)
        for (const u of [G.length * 0.25, G.length * 0.75]) fbox(out, 'stone', G, u - 0.5, u + 0.5, -1.2, 3.3, -2.6, -1.2, STONE);
    }
  }
  // White tent: a ridge along the avenue side with open ends.
  const y = 3.4,
    Y = 6.6;
  const [x0, x1, z0, z1] = [91.5, 107, -86.4, -60];
  const xm = (x0 + x1) / 2;
  quad4(out, 'metal', [x0, y, z1], [xm, Y, z1], [xm, Y, z0], [x0, y, z0], WHITE);
  quad4(out, 'metal', [xm, Y, z1], [x1, y, z1], [x1, y, z0], [xm, Y, z0], WHITE);
  quad4(out, 'metal', [xm, Y - 0.12, z1], [x0, y - 0.12, z1], [x0, y - 0.12, z0], [xm, Y - 0.12, z0], WHITE);
  quad4(out, 'metal', [x1, y - 0.12, z1], [xm, Y - 0.12, z1], [xm, Y - 0.12, z0], [x1, y - 0.12, z0], WHITE);
  tri(out, 'metal', [x1, y, z0], [x0, y, z0], [xm, Y, z0], WHITE);
  if (detail > 1)
    for (const x of [x0 + 0.2, x1 - 0.2]) for (const z of [z0 + 0.3, -77.6, -69]) abox(out, 'metal', [x - 0.14, -1.2, z - 0.14], [x + 0.14, y + 0.1, z + 0.14], POLE);
}

// Conference Building ------------------------------------------------------------------------------

function conference(out, detail) {
  if (detail === 0) {
    abox(out, 'stone', [-1.8, -1.4, 6], [138, 7.1, 60], STONE);
    abox(out, 'marble', [3.6, 6, 7], [123.8, 15.4, 57], MARBLE);
    flat(out, 'glass', river(9, 121, 57), 0, 112, 8.6, 13.6, 0.2, PANE);
    abox(out, 'flat', [10.4, 14, 9], [116.8, 18.5, 46.4], ROOF);
    abox(out, 'glass', [86.6, -1.4, -14], [113.4, 13, 8], PANE_DARK);
    return;
  }
  // Lower story in stone, under a terrace slab that runs out all round.
  const low = [
    [4.2, 8.4],
    [122.6, 5.9],
    [122.6, 57.6],
    [4.2, 51.6],
  ];
  extrude(out, 'stone', low, -1.4, 6.6, STONE);
  const slab = [
    [-2, 58.9],
    [-1.6, 9.6],
    [40, 9.4],
    [40, 6.9],
    [137.4, 6.6],
    [137.3, 53],
    [140.7, 53],
    [140.9, 66],
  ];
  extrude(out, 'stone', slab, 6.3, 7.3, WHITE, { bottom: true });
  // North passage terrace stands on its own wall.
  abox(out, 'stone', [120, -1.4, 7.6], [135.6, 6.5, 50.6], STONE);
  const upper = [
    [3.6, 9.1],
    [123.8, 6.3],
    [123.8, 61.0],
    [4.5, 54.9],
  ];
  extrude(out, 'marble', upper, 7.1, 15.6, MARBLE, { topSlot: 'flat', topColor: ROOF_PALE });
  // River side: a long band of glass above, four bays below.
  const R = wallFace([4.5, 54.9], [123.8, 61.0]);
  glazing(out, R, 3.4, R.length - 1.2, 8.7, 13.9, detail, { step: 1.55, rows: 2, bar: 0.12 });
  if (detail > 1) fbox(out, 'marble', R, 0, R.length, 15.2, 16, -0.35, 0.3, MARBLE_EDGE, { bottom: true });
  const lowR = wallFace([4.2, 51.6], [122.6, 57.6]);
  for (let i = 0; i < 4; i++) {
    const a = 3 + i * 29.6;
    glazing(out, lowR, a, a + 19, 0.9, 5.6, detail, { step: 1.6, rows: 1, bar: 0.14 });
  }
  // Downtown end: glass above, small windows below.
  const D = downtown(9.1, 54.9, 3.6);
  glazing(out, D, 14, 36, 8.7, 13.9, detail, { step: 1.55, rows: 2 });
  if (detail > 1) {
    fbox(out, 'marble', D, 0, D.length, 15.2, 16, -0.35, 0.3, MARBLE_EDGE, { bottom: true });
    const lowD = downtown(8.4, 51.6, 4.2);
    for (let i = 0; i < 4; i++) flat(out, 'glass', lowD, 14 + i * 6, 16 + i * 6, 2.6, 4.2, 0.12, PANE_DARK);
  }
  const U = uptown(6.3, 61, 123.8);
  glazing(out, U, 4, 20, 8.7, 13.9, detail, { step: 1.55, rows: 2 });
  if (detail > 1) fbox(out, 'marble', U, 0, U.length, 15.2, 16, -0.35, 0.3, MARBLE_EDGE, { bottom: true });
  // The set-back third floor and its plant.
  const ring = [
    [10.3, 10.4],
    [54.2, 10.2],
    [54.2, 9.3],
    [108.8, 8.3],
    [108.8, 12.2],
    [116.7, 12.4],
    [117.3, 47],
    [10.3, 46.2],
  ];
  extrude(out, 'marble', ring, 15.1, 18, MARBLE_GREY, { topSlot: 'flat', topColor: ROOF });
  extrude(
    out,
    'metal',
    [
      [9.4, 40.6],
      [118.2, 41.4],
      [118.2, 48.6],
      [9.4, 47.8],
    ],
    17.7,
    18.4,
    LINE,
    { bottom: true },
  );
  const P = wallFace([10.3, 46.2], [117.3, 47]);
  glazing(out, P, 1, P.length - 1, 15.9, 17.6, detail, { step: 3.2, color: PANE_DARK });
  // Terraces: red brick deck on the roof, dark red planting roofs, panels.
  if (detail > 0) {
    quad4(out, 'ground', [5.6, 15.75, 53.6], [122.6, 15.75, 59.8], [122.6, 15.75, 49.2], [5.6, 15.75, 48.6], TERRACE);
    const plant = [
      [14.6, 40.2],
      [59.6, 40.2],
      [59.6, 25],
      [40.4, 25],
      [40.4, 20.8],
      [14.6, 20.8],
    ];
    extrude(out, 'marble', plant, 17.6, 19.2, MARBLE_EDGE, { topSlot: 'ground', topColor: ROOF_RED });
  }
  if (detail > 1) {
    abox(out, 'flat', [42, 17.7, 10.6], [48.6, 21, 20], UNIT);
    abox(out, 'flat', [92.4, 17.7, 14.6], [103.4, 21.6, 20.6], UNIT);
    abox(out, 'flat', [12.2, 17.7, 13.6], [16.6, 20.4, 25], UNIT);
    abox(out, 'flat', [78.6, 17.7, 25], [84.4, 20, 29.4], ROOF_PALE);
    const rows = detail === 3 ? 10 : 5;
    for (let i = 0; i < rows; i++) {
      const z = 26.4 + (14.4 * i) / rows,
        dz = (14.4 / rows) * 0.62;
      for (const [a, b] of [
        [61.4, 77.6],
        [85, 111],
      ]) {
        quad4(out, 'glass', [a, 18.5, z + dz], [b, 18.5, z + dz], [b, 18.95, z], [a, 18.95, z], rgb('26323f'));
        quad4(out, 'metal', [b, 18.3, z], [a, 18.3, z], [a, 18.95, z], [b, 18.95, z], UNIT);
      }
    }
  }
  // Glass link to the General Assembly, under a planted roof.
  extrude(
    out,
    'marble',
    [
      [87, -15],
      [113, -15],
      [113, 9.4],
      [87, 9.4],
    ],
    -1.4,
    12.8,
    MARBLE,
    { topSlot: 'ground', topColor: ROOF_RED },
  );
  for (const F of [downtown(-11.4, 5.4, 87), uptown(-11.4, 5.4, 113)]) glazing(out, F, 0.8, F.length - 0.8, 0.4, 11.6, detail, { step: 1.7, rows: 3, color: PANE_DARK });
}

// Library, annex -------------------------------------------------------------------------------------

function library(out, detail) {
  const [x0, x1, z0, z1] = [-56.8, -31, -101.2, -34.6];
  abox(out, 'marble', [x0, -6.5, z0], [x1, 13.4, z1], MARBLE);
  floor(out, 'flat', x0 + 0.7, z0 + 0.7, x1 - 0.7, z1 - 0.7, 13.52, ROOF_PALE);
  for (const F of [downtown(z0, z1, x0), uptown(z0, z1, x1)]) {
    if (detail < 2) {
      flat(out, 'glass', F, 1.1, F.length - 1.1, 1.3, 12.4, 0.12, PANE);
      if (detail) for (const y of [4.7, 8.4]) flat(out, 'glass', F, 1.1, F.length - 1.1, y, y + 0.9, 0.24, SPANDREL);
      continue;
    }
    glazing(out, F, 1.1, F.length - 1.1, 1.3, 12.4, detail, { step: 1.35, rows: 3, bar: 0.12 });
    fbox(out, 'marble', F, 0, F.length, 12.9, 13.75, -0.4, 0.22, MARBLE_EDGE, { bottom: true });
    for (const [a, b] of [
      [0, 1.1],
      [F.length - 1.1, F.length],
    ])
      fbox(out, 'marble', F, a, b, 0.8, 13, -0.3, 0.24, MARBLE_EDGE);
    fbox(out, 'marble', F, 1, F.length - 1, 0.7, 1.3, -0.3, 0.24, MARBLE_EDGE, { bottom: true });
  }
  if (detail > 1)
    for (const F of [river(x0, x1, z1), avenue(x0, x1, z0)]) fbox(out, 'marble', F, 0, F.length, 12.9, 13.75, -0.4, 0.22, MARBLE_EDGE, { bottom: true });
  // Penthouse reading room under a roof that sags along its length.
  abox(out, 'glass', [-52.6, 13.2, -89.5], [-38, 16.75, -45.5], detail < 2 ? PANE_DARK : PANE);
  if (detail > 1) for (const F of [downtown(-89.5, -45.5, -52.6), uptown(-89.5, -45.5, -38)]) glazing(out, F, 0, F.length, 13.4, 16.6, detail, { step: 1.35, color: PANE });
  const n = [2, 4, 6, 12][detail];
  const sag = (t) => 16.6 + 2.3 * (2 * t - 0.95) ** 2;
  const [a0, a1, b0, b1] = [-55.2, -35.6, -92.5, -42.6];
  for (let i = 0; i < n; i++) {
    const [t, T] = [i / n, (i + 1) / n];
    const [za, zb] = [b0 + (b1 - b0) * t, b0 + (b1 - b0) * T];
    const [ya, yb] = [sag(t), sag(T)];
    quad4(out, 'flat', [a0, yb + 0.45, zb], [a1, yb + 0.45, zb], [a1, ya + 0.45, za], [a0, ya + 0.45, za], ROOF_PALE);
    quad4(out, 'metal', [a0, ya, za], [a1, ya, za], [a1, yb, zb], [a0, yb, zb], UNIT);
    quad4(out, 'metal', [a0, ya, za], [a0, yb, zb], [a0, yb + 0.45, zb], [a0, ya + 0.45, za], LINE);
    quad4(out, 'metal', [a1, yb, zb], [a1, ya, za], [a1, ya + 0.45, za], [a1, yb + 0.45, zb], LINE);
  }
  quad4(out, 'metal', [a0, sag(1), b1], [a1, sag(1), b1], [a1, sag(1) + 0.45, b1], [a0, sag(1) + 0.45, b1], LINE);
  quad4(out, 'metal', [a1, sag(0), b0], [a0, sag(0), b0], [a0, sag(0) + 0.45, b0], [a1, sag(0) + 0.45, b0], LINE);
}

function annex(out, detail) {
  // Link beside the library, the long low wing, and its glazed river end.
  const ring = [
    [-57.6, -36],
    [-37.5, -36],
    [-37.5, 6.4],
    [-26.9, 6.4],
    [-27, 54.6],
    [-57.7, 53.2],
  ];
  extrude(out, 'stone', ring, -12, 9, STONE, { topSlot: 'flat', topColor: ROOF });
  const R = wallFace([-57.7, 53.2], [-27, 54.6]);
  glazing(out, R, 0.9, R.length - 0.9, 0.7, 8.1, detail, { step: 1.6, rows: 2, color: rgb('5f7c86') });
  if (detail === 0) return;
  for (const [F, list] of [
    [
      downtown(-18.8, 53.2, -57.65),
      [
        [6, 20],
        [26, 34],
        [44, 52],
        [58, 68],
      ],
    ],
    [
      uptown(6.4, 54.5, -26.95),
      [
        [2, 16],
        [22, 32],
      ],
    ],
  ])
    for (const [a, b] of list) glazing(out, F, a, b, 4.9, 7.7, detail, { step: 1.6, color: PANE_DARK });
  if (detail > 1) for (const F of [R, downtown(-36, 53.2, -57.65)]) fbox(out, 'stone', F, 0, F.length, 8.6, 9.4, -0.4, 0.25, STONE_TOP, { bottom: true });
  abox(out, 'flat', [-52, 8.8, 16.4], [-31, 9.7, 47.4], UNIT);
  abox(out, 'flat', [-48.4, 9.5, 20.6], [-35, 11.4, 43.2], LEAD_DARK);
  extrude(
    out,
    'ground',
    [
      [-56.4, -34],
      [-43.6, -34],
      [-43.6, -19.4],
      [-56.4, -19.4],
    ],
    8.7,
    9.25,
    TERRACE,
  );
}

// Platform over the FDR Drive -----------------------------------------------------------------------

const EDGE = [
  [-57, 60],
  [0, 62.3],
  [60, 65.2],
  [100, 67.2],
  [150, 70],
  [216, 74],
];
const LEDGE = [
  [-57, 62.6],
  [0, 66],
  [60, 69.4],
  [100, 72],
  [150, 75.4],
  [216, 79.6],
];

function platform(out, detail) {
  const n = [1, 2, 6, 10][detail];
  const e = (x) => lerp(EDGE, x),
    l = (x) => lerp(LEDGE, x);
  const X0 = -57,
    X1 = 216;
  const TOPY = 0.5,
    ROAD = -8.1;
  const inner = (x) => (x > 141 ? 44 : x > -27 && x < -1.6 ? 46 : 50);
  const xs = [...new Set([X0, -27, -1.6, 141, X1, ...range(n + 1, (i) => X0 + ((X1 - X0) * i) / n)])].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1 || [-27, -1.6, 141, X1].includes(x));
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    if (b - a < 1e-6) continue;
    const m = (a + b) / 2,
      z = inner(m);
    // Deck, its pale edge beam and soffit.
    quad4(out, 'ground', [a, TOPY, e(a)], [b, TOPY, e(b)], [b, TOPY, z], [a, TOPY, z], PAVE);
    quad4(out, 'stone', [a, -2.2, e(a)], [b, -2.2, e(b)], [b, TOPY, e(b)], [a, TOPY, e(a)], MARBLE_GREY);
    quad4(out, 'ground', [a, -2.2, z], [b, -2.2, z], [b, -2.2, e(b)], [a, -2.2, e(a)], DARK);
    quad4(out, 'stone', [b, -4, z], [a, -4, z], [a, TOPY, z], [b, TOPY, z], PAVE);
    // Dark back wall, roadway, sea wall.
    quad4(out, 'ground', [a, -13.4, e(a) - 10.5], [b, -13.4, e(b) - 10.5], [b, -2, e(b) - 10.5], [a, -2, e(a) - 10.5], DARK);
    quad4(out, 'ground', [a, ROAD, l(a)], [b, ROAD, l(b)], [b, ROAD, e(b) - 11], [a, ROAD, e(a) - 11], ASPHALT);
    quad4(out, 'stone', [a, -14.5, l(a)], [b, -14.5, l(b)], [b, ROAD + 1, l(b)], [a, ROAD + 1, l(a)], PAVE);
    if (detail > 0) {
      quad4(out, 'stone', [b, ROAD - 0.3, l(b) - 0.4], [a, ROAD - 0.3, l(a) - 0.4], [a, ROAD + 1, l(a) - 0.4], [b, ROAD + 1, l(b) - 0.4], PAVE);
      quad4(out, 'stone', [a, ROAD + 1, l(a)], [b, ROAD + 1, l(b)], [b, ROAD + 1, l(b) - 0.4], [a, ROAD + 1, l(a) - 0.4], PAVE);
    }
    if (detail > 1) {
      // Rail on the platform's edge.
      quad4(out, 'stone', [a, TOPY - 0.1, e(a) - 0.05], [b, TOPY - 0.1, e(b) - 0.05], [b, TOPY + 0.55, e(b) - 0.05], [a, TOPY + 0.55, e(a) - 0.05], WHITE);
      quad4(out, 'stone', [b, TOPY - 0.1, e(b) - 0.45], [a, TOPY - 0.1, e(a) - 0.45], [a, TOPY + 0.55, e(a) - 0.45], [b, TOPY + 0.55, e(b) - 0.45], WHITE);
      quad4(out, 'stone', [a, TOPY + 0.55, e(a) - 0.05], [b, TOPY + 0.55, e(b) - 0.05], [b, TOPY + 0.55, e(b) - 0.45], [a, TOPY + 0.55, e(a) - 0.45], WHITE);
    }
  }
  // Ends of the platform.
  for (const [x, s] of [
    [X0, -1],
    [X1, 1],
  ]) {
    const z = inner(x + (s < 0 ? 1 : -1));
    const q = (z0, z1, y, Y, slot, color) =>
      s > 0
        ? quad4(out, slot, [x, y, z1], [x, y, z0], [x, Y, z0], [x, Y, z1], color)
        : quad4(out, slot, [x, y, z0], [x, y, z1], [x, Y, z1], [x, Y, z0], color);
    q(z, e(x), -2.2, TOPY, 'stone', MARBLE_GREY);
    q(z, e(x) - 10.5, -13.4, -2.2, 'stone', PAVE);
    q(e(x) - 11, l(x), -14.5, ROAD, 'stone', PAVE);
    if (s > 0) q(e(x) - 10.6, e(x) - 1.2, ROAD - 0.2, -2.1, 'ground', DARK);
  }
  if (detail > 1) {
    // Columns of the open side, with braces.
    const m = detail === 3 ? 30 : 15;
    for (let i = 0; i <= m; i++) {
      const x = X0 + 1.5 + ((X1 - X0 - 3) * i) / m,
        z = e(x) - 1.7;
      abox(out, 'metal', [x - 0.28, ROAD - 0.4, z - 0.28], [x + 0.28, -2, z + 0.28], STEEL);
    }
    for (let i = 0; detail === 3 && i < 36; i++) {
      const x = X0 + 8 + ((X1 - X0 - 16) * i) / 35;
      abox(out, 'metal', [x - 1.2, ROAD - 0.1, e(x) - 5.4], [x + 1.2, ROAD + 0.03 + 0.06, e(x) - 5.2], WHITE);
    }
    // Lawns and roses beside the walk.
    const y = TOPY + 0.12;
    for (let x = 143.5; x < 214; x += 18) floor(out, 'ground', x, 46, x + 15.5, 57.5, y, LAWN);
    floor(out, 'ground', -25.5, 47.2, -4, 56.5, y, LAWN);
  }
  if (detail > 0) dish(out, detail);
}

/** The white satellite dish on the south lawn. */
function dish(out, detail) {
  const n = detail === 3 ? 20 : detail === 2 ? 12 : 8;
  const c = [-15.6, 6, 43.4];
  // Axis tipped up and toward downtown.
  const ax = [-0.62, 0.42, 0.66],
    k = Math.hypot(...ax),
    A = ax.map((v) => v / k);
  const U = [A[2], 0, -A[0]].map((v) => v / Math.hypot(A[2], A[0]));
  const V = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]];
  const p = (r, d, a) => c.map((v, i) => v + A[i] * d + U[i] * r * Math.cos(a) + V[i] * r * Math.sin(a));
  const rings = [
    [0, 0],
    [2.8, 0.45],
    [5, 1.5],
  ];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI,
        b = ((i + 1) / n) * 2 * Math.PI;
      const [r0, d0] = rings[j],
        [r1, d1] = rings[j + 1];
      const P = p(r0, d0, a),
        Q = p(r1, d1, a),
        R = p(r1, d1, b),
        T = p(r0, d0, b);
      const P2 = p(r0, d0 - 0.2, a),
        Q2 = p(r1, d1 - 0.2, a),
        R2 = p(r1, d1 - 0.2, b),
        T2 = p(r0, d0 - 0.2, b);
      if (j === 0) {
        tri(out, 'metal', P, Q, R, WHITE);
        tri(out, 'metal', P2, R2, Q2, WHITE);
      } else {
        quad4(out, 'metal', P, Q, R, T, WHITE);
        quad4(out, 'metal', T2, R2, Q2, P2, WHITE);
      }
    }
  lathe(out, 'metal', [-15.6, 43.4], [[-1.2, 1.6, 1.6], [2.6, 1.3, 1.3], [6.2, 0.5, 0.5]], detail > 1 ? 8 : 5, WHITE);
}

// Forecourt ------------------------------------------------------------------------------------------

const FLAGS = [
  ['000000', 'b3202c', '2f7a3b'],
  ['c8202f', '1d1d1b', 'c8202f'],
  ['2d6a3e', 'f2f2f0', 'c9252c'],
  ['f0c318', '27468f', 'c9252c'],
  ['ce2028', '1d1d1b', 'ce2028'],
  ['7ab2dd', 'f4f4f2', '7ab2dd'],
  ['c9252c', '27468f', 'e79a2c'],
  ['24408e', '24408e', 'c9252c'],
  ['c9252c', 'f4f4f2', 'c9252c'],
  ['2ba3c4', 'c9252c', '3a8f4d'],
  ['27468f', 'f0c318', '27468f'],
  ['1f6b45', 'c9252c', '1f6b45'],
  ['1d1d1b', 'f0c318', 'c9252c'],
  ['f4f4f2', '2f7a3b', 'c9252c'],
  ['2f7a3b', 'f0c318', 'c9252c'],
  ['c9252c', 'f4f4f2', '27468f'],
  ['27468f', 'f4f4f2', 'c9252c'],
  ['e58a2b', 'f4f4f2', '2f8a4c'],
].map((f) => f.map((c) => rgb(c)));

function forecourt(out, detail) {
  // North plaza in black and white bands.
  const bands = detail < 2 ? 0 : 27;
  floor(out, 'ground', 192.6, -71, 216, 8.6, 0.4, PAVE);
  for (const [F, l] of [
    [uptown(-71, 8.6, 216), 79.6],
    [avenue(192.6, 216, -71), 23.4],
    [river(192.6, 216, 8.6), 23.4],
  ])
    flat(out, 'stone', F, 0, l, -1.2, 0.4, 0, PAVE);
  for (let i = 0; i < bands; i++) {
    const z = -70.4 + i * 2.92;
    floor(out, 'ground', 193.4, z, 215.6, z + 1.35, 0.46, PAVE_DARK);
  }
  // The round pool before the Secretariat.
  const n = [12, 16, 28, 40][detail];
  const C = [15, -61.8];
  if (detail > 0) {
    lathe(out, 'stone', C, [[-1.2, 20.6, 20.6], [0.9, 20.6, 20.6], [0.9, 19.7, 19.7], [0.3, 19.7, 19.7]], n, STONE_TOP, { capTop: false });
    lathe(out, 'ground', C, [[0.2, 19.8, 19.8], [0.42, 19.8, 19.8]], n, POOL);
    const rows = detail === 3 ? 15 : detail === 2 ? 11 : 0;
    // Waves of black and white pebbles.
    for (let i = 0; i < rows; i++) {
      const z = -17.4 + (34.8 * (i + 0.5)) / rows,
        half = Math.sqrt(19.2 ** 2 - z * z) - 1.2;
      const m = Math.max(4, Math.round((2 * half) / (detail === 3 ? 1.5 : 3)));
      const wave = (u) => 0.55 * Math.sin(u * 1.05);
      const w = (34.8 / rows) * 0.27;
      for (let k = 0; k < m; k++) {
        const a = -half + (2 * half * k) / m,
          b = -half + (2 * half * (k + 1)) / m;
        quad4(out, 'ground', [C[0] + a, 0.5, C[1] + z + wave(a) + w], [C[0] + b, 0.5, C[1] + z + wave(b) + w], [C[0] + b, 0.5, C[1] + z + wave(b) - w], [C[0] + a, 0.5, C[1] + z + wave(a) - w], POOL_DARK);
      }
    }
  }
  if (detail === 0) return;
  // The member states' flags in their long shallow curve along First Avenue.
  const row = [
    [33, -98.4],
    [48, -93.6],
    [66, -90],
    [88, -88.4],
    [112, -88.6],
    [134, -91],
    [152, -95.6],
    [162, -99.4],
  ];
  const count = [0, 22, 46, 66][detail];
  for (let i = 0; i < count; i++) {
    const x = 33 + (129 * i) / (count - 1),
      z = lerp(row, x);
    const f = FLAGS[(i * 7) % FLAGS.length];
    const r = detail === 3 ? 0.1 : 0.16;
    abox(out, 'metal', [x - r, -1, z - r], [x + r, 12.6, z + r], POLE);
    const W = 2.6,
      dz = 0.5 * Math.sin(i * 1.7);
    const c = detail === 3 ? 3 : 1;
    for (let k = 0; k < c; k++) {
      const a = x + 0.12 + (W * k) / c,
        b = x + 0.12 + (W * (k + 1)) / c;
      const za = z + dz * (k / c),
        zb = z + dz * ((k + 1) / c);
      const y = 10.5 - (0.5 * k) / c,
        y2 = 10.5 - (0.5 * (k + 1)) / c;
      quad4(out, 'metal', [a, y, za + 0.03], [b, y2, zb + 0.03], [b, y2 + 1.75, zb + 0.03], [a, y + 1.75, za + 0.03], f[k]);
      quad4(out, 'metal', [b, y2, zb - 0.03], [a, y, za - 0.03], [a, y + 1.75, za - 0.03], [b, y2 + 1.75, zb - 0.03], f[k]);
    }
  }
}

function build(out, detail) {
  secretariat(out, detail);
  assembly(out, detail);
  conference(out, detail);
  library(out, detail);
  annex(out, detail);
  platform(out, detail);
  forecourt(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const over = ['glass', 'metal', 'ground'];
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), { over });
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), { over });
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), { over });
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), { over });
