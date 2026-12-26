/**
 * NTT Docomo Yoyogi Building, Shibuya, Tokyo (Kajima Design, 2000): a brown shaft with a ribbed core on its north and
 * south sides, grey corners and window walls to the west and east, five open steel frames over each window wall, and
 * a stepped top of grey panels with pale ribs for the antennas. A clock with a dial of about 15 m was set on the
 * north side in 2002; a red and white derrick stands on the summit.
 *
 * Frame (footprint.json): origin in the middle of the mapped top step, +Z to the north (the clock), +X west, Y = 0 the
 * street. Plan from the mapped building and its mapped steps. The published 240 m (roof) and 272 m (with the
 * derrick) fix the scale; the other heights come from cameras fitted to four photographs, two of them from the same
 * side. Rows and pairs of windows are counted in photographs. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, extrude, fan, fbox, lathe, quad4, rgb, tower, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  tile: { slot: 'wall', graph: 'stone_granite', roughness: 0.72 },
  panel: { slot: 'foundation', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.16, metallic: 0.1 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const BROWN = rgb('877c79'),
  BROWN2 = rgb('807572'),
  SEAM = rgb('605856'),
  PINK = rgb('a0938f'),
  GREY = rgb('62636a'),
  GRANITE = rgb('b0a29b'),
  EDGE = rgb('a29f9f'),
  PANEL = rgb('a39ea0'),
  PANEL2 = rgb('9a9598'),
  LINE = rgb('77737a'),
  RIB = rgb('dcd9d7'),
  FRAME = rgb('9da1a6'),
  GLASS = rgb('3b444e'),
  GLASS2 = rgb('7f939b'),
  BLUE = rgb('7794a6'),
  SKY = rgb('b4c6cc'),
  DARK = rgb('25272b'),
  ROOF = rgb('7f7d7c'),
  RED = rgb('c0402f'),
  WHITE = rgb('e4e4e2'),
  CAGE = rgb('6f6c68'),
  DISH = rgb('c9c7c4');

const range = (n) => Array.from({ length: n }, (_, i) => i);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const scatter = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233 + 1.9) * 43758.5453;
  return v - Math.floor(v);
};
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const LIFT = [0.16, 0.1, 0.05, 0.025];

// ---------------------------------------------------------------- plan and heights
const FOOT = -1.5,
  SHAFT = 149.3,
  BAY = 151,
  BLOCK = 173.8,
  TOP = 240,
  TIP = 272;
/** The steps, from below: x0, x1, z0, z1, foot, top. */
const STEPS = [
  [-14.1, 11.9, -12.3, 13.9, SHAFT - 1, 187.7],
  [-11, 8.55, -9.2, 10.9, 187.6, 203.2],
  [-7.95, 5.35, -5.8, 7.5, 203.1, 218],
  [-5.1, 2.45, -3.2, 4.2, 217.9, TOP],
];
const core = { x0: -14.1, x1: 11.9, z0: -18.3, z1: 20.7 },
  wing = { x0: -19, x1: 16.7, z0: -13.3, z1: 16 };
/** Middles of the rows of windows; the storeys of the plant floors above 125 m are higher. */
const ROWS = [...range(27).map((k) => 21.4 + 3.99 * k), 130.4, 135.5, 140.6, 145.6];
const NOTCHES = [[88.5, 94], [135, 142.5]];

/** Wall [0, L] x [y0, y1] cut into pieces round rectangular holes [u0, u1, y0, y1]. */
function pierced(out, slot, F, u0, u1, y0, y1, holes, color, d = 0) {
  const cuts = [...new Set([y0, y1, ...holes.flatMap(([, , c, e]) => [c, e])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (const k of range(cuts.length - 1)) {
    const [c, e] = [cuts[k], cuts[k + 1]];
    let u = u0;
    for (const [a, b] of holes.filter((h) => h[2] < e - 0.001 && h[3] > c + 0.001).sort((p, q) => p[0] - q[0])) {
      if (a - u > 0.001) flat(out, slot, F, u, a, c, e, d, color);
      u = b;
    }
    if (u1 - u > 0.001) flat(out, slot, F, u, u1, c, e, d, color);
  }
}
/** The four sides of a recess from depth d0 (outside) to d1. */
function reveals(out, slot, F, [a, b, c, e], d0, d1, color) {
  quad4(out, slot, F.P(a, c, d0), F.P(b, c, d0), F.P(b, c, d1), F.P(a, c, d1), color);
  quad4(out, slot, F.P(a, e, d1), F.P(b, e, d1), F.P(b, e, d0), F.P(a, e, d0), mix(color, DARK, 0.3));
  quad4(out, slot, F.P(a, c, d0), F.P(a, c, d1), F.P(a, e, d1), F.P(a, e, d0), color);
  quad4(out, slot, F.P(b, c, d1), F.P(b, c, d0), F.P(b, e, d0), F.P(b, e, d1), color);
}
/** Joints of the brown panels: one a storey, and uprights at the given places. */
function seams(out, detail, F, u0, u1, y0, y1, uprights, d = 0) {
  if (detail < 2) return;
  const e = d + LIFT[detail],
    t = 0.035,
    step = detail === 3 ? 3.99 : 7.98;
  for (let y = 19.4; y < y1 - 0.5; y += step) if (y > y0 + 0.3) flat(out, 'tile', F, u0, u1, y - t, y + t, e, SEAM);
  if (detail === 3) for (const u of uprights) flat(out, 'tile', F, u - t, u + t, Math.max(0, y0), y1, e, SEAM);
}

// ---------------------------------------------------------------- north and south: the brown core
/** One side of the core; u runs over its 26 m from left to right seen from outside. */
function coreSide(out, detail, F, clock) {
  const L = 26,
    slot = [[6.8, 8.2], [17.8, 19.2]],
    P = 2.75; // how far the middle bay stands out
  flat(out, 'tile', F, 0, slot[0][0], FOOT, SHAFT, 0, BROWN);
  flat(out, 'tile', F, slot[1][1], L, FOOT, SHAFT, 0, BROWN);
  seams(out, detail, F, 0, slot[0][0], FOOT, SHAFT, [2.3, 4.6]);
  seams(out, detail, F, slot[1][1], L, FOOT, SHAFT, [21.4, 23.7]);
  // Glazed slots beside the bay, a pale metal upright in each.
  const back = detail ? -1.2 : 0;
  slot.forEach(([a, b], k) => {
    flat(out, 'glass', F, a, b, FOOT, SHAFT, back, detail < 2 ? mix(GLASS, SKY, 0.25) : GLASS);
    if (!detail) return;
    if (k === 0) quad4(out, 'tile', F.P(a, FOOT, 0), F.P(a, FOOT, back), F.P(a, SHAFT, back), F.P(a, SHAFT, 0), BROWN2);
    else quad4(out, 'tile', F.P(b, FOOT, back), F.P(b, FOOT, 0), F.P(b, SHAFT, 0), F.P(b, SHAFT, back), BROWN2);
    const [m0, m1] = k === 0 ? [a + 0.12, a + 0.5] : [b - 0.5, b - 0.12];
    if (detail === 1) flat(out, 'steel', F, m0, m1, FOOT, SHAFT, -0.3, EDGE);
    else {
      fbox(out, 'steel', F, m0, m1, FOOT, SHAFT, -0.7, -0.15, EDGE);
      for (const y of ROWS) {
        if (y > 104) continue;
        flat(out, 'glass', F, a, b, y - 0.9, y + 0.7, back + LIFT[detail], scatter(y, k) > 0.4 ? SKY : GLASS2);
        if (detail === 3) fbox(out, 'steel', F, a, b, y - 1.25, y - 0.95, back, back + 0.3, EDGE);
      }
    }
  });
  // The bay: two piers and a strip of glass.
  const [p0, p1] = [slot[0][1], slot[1][0]],
    g0 = 12.02,
    g1 = 13.98,
    cut = detail > 1 ? 0.55 : 0;
  quad4(out, 'tile', F.P(p0, FOOT, -1.2), F.P(p0, FOOT, P), F.P(p0, SHAFT - 1, P), F.P(p0, SHAFT - 1, -1.2), BROWN);
  quad4(out, 'tile', F.P(p1, FOOT, P), F.P(p1, FOOT, -1.2), F.P(p1, SHAFT - 1, -1.2), F.P(p1, SHAFT - 1, P), BROWN);
  for (const [a, b, s] of [[p0, g0, 10.05], [g1, p1, 15.95]]) {
    const hole = [s - 0.42, s + 0.42, 135.2, 142.6];
    pierced(out, 'tile', F, a, b, FOOT, BAY, detail > 1 ? [hole] : [], BROWN2, P);
    if (detail > 1) {
      reveals(out, 'tile', F, hole, P, P - 0.9, BROWN);
      flat(out, 'paint', F, ...hole, P - 0.9, DARK);
      if (detail === 3) fbox(out, 'steel', F, s - 0.1, s + 0.1, hole[2], hole[3], P - 0.85, P - 0.5, EDGE);
    } else if (detail) flat(out, 'paint', F, ...hole, P + LIFT[detail], DARK);
    seams(out, detail, F, a, b, FOOT, 134.9, [], P);
    seams(out, detail, F, a, b, 142.8, BAY, [], P);
  }
  // Two heads with a notch between them, where the strip of glass ends.
  const low = BAY - 2;
  if (detail < 2) head(out, F, p0, p1, P);
  else {
    head(out, F, p0, g0, P);
    head(out, F, g1, p1, P);
    quad4(out, 'deck', F.P(g0, low, P - cut), F.P(g1, low, P - cut), F.P(g1, low, -3), F.P(g0, low, -3), ROOF);
  }
  flat(out, 'glass', F, g0, g1, FOOT, low, P - cut, detail ? BLUE : mix(BLUE, SKY, 0.3));
  if (cut) {
    quad4(out, 'tile', F.P(g0, FOOT, P), F.P(g0, FOOT, P - cut), F.P(g0, low, P - cut), F.P(g0, low, P), BROWN2);
    quad4(out, 'tile', F.P(g1, FOOT, P - cut), F.P(g1, FOOT, P), F.P(g1, low, P), F.P(g1, low, P - cut), BROWN2);
  } else flat(out, 'tile', F, g0, g1, low, BAY, P, BROWN2);
  if (detail) for (const [k, y] of ROWS.entries()) {
    // Up to the plant floors a light pane and a dark band alternate, above them the glass is plain.
    if (y < 108) flat(out, 'glass', F, g0, g1, y - 1, y + 0.9, P - cut + LIFT[detail], mix(SKY, GLASS2, scatter(k, clock ? 3 : 8) * 0.6));
    if (detail === 3) fbox(out, 'steel', F, g0, g1, y - 1.2, y - 1.06, P - cut, P - cut + 0.12, LINE);
  }
  if (clock && detail > 1) lettering(out, detail, F, 20.2, 144.6);
}
/** One raised head of the bay: top, rear and flanks. */
function head(out, F, u0, u1, d1) {
  const [y0, y1, d0] = [SHAFT - 1, BAY, -3];
  quad4(out, 'deck', F.P(u0, y1, d1), F.P(u1, y1, d1), F.P(u1, y1, d0), F.P(u0, y1, d0), ROOF);
  quad4(out, 'tile', F.P(u1, y0, d0), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u1, y1, d0), BROWN2);
  quad4(out, 'tile', F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), BROWN);
  quad4(out, 'tile', F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), BROWN);
}

/** The company's name in round letters. */
function lettering(out, detail, F, u, y) {
  const d = 0.12,
    n = detail === 3 ? 14 : 8,
    R = 0.52,
    r = 0.32;
  const arc = (cx, cy, a0, a1) => {
    const m = Math.max(3, Math.round((n * Math.abs(a1 - a0)) / (2 * Math.PI)));
    for (const k of range(m)) {
      const [a, b] = [k, k + 1].map((q) => a0 + ((a1 - a0) * q) / m),
        p = (g, s) => F.P(cx + s * Math.cos(g), cy + s * Math.sin(g), d);
      quad4(out, 'paint', p(a, r), p(a, R), p(b, R), p(b, r), WHITE);
    }
  };
  const stem = (x, y0, y1) => flat(out, 'paint', F, x - 0.1, x + 0.1, y0, y1, d, WHITE);
  const full = 2 * Math.PI;
  arc(u + 0.5, y, 0, full);
  stem(u + 0.92, y - R, y + 1.05);
  arc(u + 1.62, y, 0, full);
  flat(out, 'paint', F, u + 1.2, u + 2.04, y + 0.68, y + 0.82, d, WHITE);
  arc(u + 2.76, y, 0.8, full - 0.8);
  arc(u + 3.72, y, 0, full);
  for (const k of [0, 1, 2]) stem(u + 4.5 + k * 0.42, y - R, y + 0.3);
  for (const k of [0, 1]) flat(out, 'paint', F, u + 4.4 + k * 0.42, u + 4.92 + k * 0.42, y + 0.28, y + 0.5, d, WHITE);
  arc(u + 6.02, y, 0, full);
}

// ---------------------------------------------------------------- west and east: the window walls
const PAIR = 3.2,
  MARGIN = 1.85;
const pairAt = (k) => MARGIN + PAIR * (k + 0.5);

function windowWall(out, detail, F, id) {
  const L = F.length;
  const e = LIFT[detail],
    a0 = MARGIN,
    a1 = L - MARGIN;
  const holes = detail === 3 ? ROWS.flatMap((y) => range(8).map((k) => [pairAt(k) - 1.02, pairAt(k) + 1.02, y - 0.9, y + 0.9])) : [];
  if (detail === 3) {
    // Row by row, so that every window is an opening in the wall.
    let y0 = FOOT;
    for (const y of ROWS) {
      flat(out, 'tile', F, a0, a1, y0, y - 0.9, 0, PINK);
      pierced(out, 'tile', F, a0, a1, y - 0.9, y + 0.9, range(8).map((k) => [pairAt(k) - 1.02, pairAt(k) + 1.02, y - 0.9, y + 0.9]), PINK);
      y0 = y + 0.9;
    }
    flat(out, 'tile', F, a0, a1, y0, SHAFT, 0, PINK);
    for (const [k, h] of holes.entries()) {
      // Plant floors have pale panes for the most part, the offices dark ones.
      const pale = h[2] > 75 ? scatter(k * 0.37, id) > 0.45 : scatter(k * 0.37, id) > 0.9;
      reveals(out, 'tile', F, h, 0, -0.18, mix(PINK, DARK, 0.25));
      flat(out, 'glass', F, h[0], h[1], h[2], h[3], -0.18, pale ? GLASS2 : mix(GLASS, GLASS2, scatter(k, id) * 0.25));
    }
  } else flat(out, 'tile', F, a0, a1, FOOT, SHAFT, 0, detail ? PINK : mix(PINK, GLASS, 0.1));
  // Grey ends.
  flat(out, 'panel', F, 0, a0, FOOT, SHAFT, 0, EDGE);
  flat(out, 'panel', F, a1, L, FOOT, SHAFT, 0, EDGE);
  if (detail === 0) for (const k of range(8)) {
    const [p, q] = [ROWS[4 * k] - 0.9, ROWS[Math.min(30, 4 * k + 2)] + 0.9];
    if (k < 8) flat(out, 'glass', F, a0 + 0.6, a1 - 0.6, p, q, e, mix(PINK, GLASS, 0.42));
  }
  if (detail === 1) for (const y of ROWS) flat(out, 'glass', F, a0 + 0.55, a1 - 0.55, y - 0.85, y + 0.85, e, mix(PINK, GLASS, 0.62));
  if (detail === 2) for (const [r, y] of ROWS.entries()) for (const k of range(8)) flat(out, 'glass', F, pairAt(k) - 1.02, pairAt(k) + 1.02, y - 0.9, y + 0.9, e, scatter(r * 1.7 + k, id) > (r > 14 ? 0.45 : 0.9) ? GLASS2 : GLASS);
  // Slim uprights between the panes.
  if (detail === 1) for (const k of range(9)) flat(out, 'steel', F, a0 + PAIR * k - 0.2, a0 + PAIR * k + 0.2, 19, SHAFT, 2 * e, mix(PINK, RIB, 0.6));
  if (detail > 1) for (const k of range(8)) for (const s of [-1.1, 0, 1.1]) {
    const u = pairAt(k) + s;
    if (detail === 3) fbox(out, 'steel', F, u - 0.055, u + 0.055, 19, SHAFT + 0.9, -0.02, 0.2, RIB);
    else flat(out, 'steel', F, u - 0.07, u + 0.07, 19, SHAFT, 2 * e, RIB);
  }
}

/** The five open frames over a window wall, each a post with two beams back to the first step. */
function frames(out, detail, F, reach) {
  for (const k of range(5)) {
    const u = MARGIN + 2 * PAIR * k,
      w = 0.36;
    if (detail === 0) {
      fbox(out, 'steel', F, u - w, u + w, SHAFT, 164.9, -2, 0.35, FRAME);
      continue;
    }
    fbox(out, 'steel', F, u - w, u + w, SHAFT - 0.2, 164.9, -2, 0.35, FRAME);
    fbox(out, 'steel', F, u - w, u + w, 162.8, 164.9, -reach - 0.05, -1.95, FRAME, { bottom: true });
    fbox(out, 'steel', F, u - w, u + w, 158.9, 160.3, -reach - 0.05, -1.95, FRAME, { bottom: true });
    // The post runs on down the wall as a pale fin.
    fbox(out, 'steel', F, u - 0.3, u + 0.3, 142, SHAFT, -0.05, 0.35, mix(FRAME, RIB, 0.5), { bottom: true });
    if (detail === 3) {
      fbox(out, 'steel', F, u - 0.14, u + 0.14, 141.5, 142, 0, 0.3, DARK, { bottom: true });
      fbox(out, 'steel', F, u - w + 0.08, u + w - 0.08, SHAFT, 158.9, -reach, -reach + 0.5, FRAME);
      if (k < 4) for (const y of [159.6, 163.8]) fbox(out, 'steel', F, u + w, u + 2 * PAIR - w, y - 0.05, y + 0.05, -2.6, -2.5, LINE, { bottom: true });
    }
  }
}

// ---------------------------------------------------------------- the grey corners
/** A grey wall between core and window wall. `outer` is 1 when the outer corner is at u = L, else -1. */
function corner(out, detail, F, outer) {
  const L = F.length,
    at = (v) => (outer > 0 ? L - v : v), // v metres in from the outer corner
    span = (a, b) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))];
  flat(out, 'panel', F, 0, L, FOOT, SHAFT, 0, GREY);
  if (!detail) return;
  // The outer half is a screen of its own, cut out at two heights where pale fins show.
  const [s0, s1] = span(-0.3, 2.2);
  let y = FOOT;
  for (const [a, b] of [...NOTCHES, [SHAFT, SHAFT]]) {
    fbox(out, 'panel', F, s0, s1, y, a, -0.85, 0.35, GREY, { bottom: y > 0 });
    y = b;
    if (b === SHAFT) break;
    if (detail > 1) for (const v of [0.35, 1, 1.65]) fbox(out, 'steel', F, at(v) - 0.12, at(v) + 0.12, a, b, 0, 0.3, RIB);
    else flat(out, 'steel', F, s0, s1, a, b, LIFT[1], EDGE);
  }
  if (detail > 1) fbox(out, 'steel', F, at(2.35) - 0.07, at(2.35) + 0.07, FOOT, SHAFT, 0, 0.42, RIB);
}
/** The triangular bracket under the roof in each inner corner. */
function bracket(out, [ix, iz], dx, dz) {
  const A = [ix + dx * 3.9, SHAFT, iz],
    B = [ix, SHAFT, iz + dz * 4.6],
    C = [ix, 144.6, iz],
    I = [ix, SHAFT, iz],
    flip = dx * dz > 0;
  tri(out, 'panel', ...(flip ? [A, B, C] : [B, A, C]), FRAME);
  tri(out, 'deck', ...(flip ? [I, B, A] : [I, A, B]), ROOF);
}

// ---------------------------------------------------------------- the stepped top
const ring = (x0, x1, z0, z1, c = 0) => (c ? [[x0 + c, z0], [x0, z0 + c], [x0, z1 - c], [x0 + c, z1], [x1 - c, z1], [x1, z1 - c], [x1, z0 + c], [x1 - c, z0]] : [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]);

/** Pale ribs and joints on a wall of grey panels, set out from its middle. */
function ribs(out, detail, F, y0, y1, holes = []) {
  const L = F.length,
    n = Math.floor((L / 2 - 0.7 - 1.625) / 3.25) + 1;
  const e = LIFT[detail];
  for (const s of [-1, 1]) for (const k of range(n)) {
    const u = L / 2 + s * (1.625 + 3.25 * k);
    const spans = holes.some(([a, b]) => u > a - 0.2 && u < b + 0.2) ? [[y0, holes[0][2]], [holes[0][3], y1]] : [[y0, y1]];
    for (const [a, b] of spans) {
      if (b - a < 0.3) continue;
      if (detail === 3) fbox(out, 'steel', F, u - 0.13, u + 0.13, a, b, -0.02, 0.22, RIB);
      else flat(out, 'steel', F, u - (detail === 2 ? 0.16 : 0.22), u + (detail === 2 ? 0.16 : 0.22), a, b, e, RIB);
    }
  }
  if (detail < 3) return;
  for (const s of [-1, 0, 1]) for (const k of range(s ? n : 1)) {
    const u = L / 2 + s * 3.25 * (k + 1);
    if (u < 0.4 || u > L - 0.4 || holes.some(([a, b]) => u > a && u < b)) continue;
    flat(out, 'panel', F, u - 0.04, u + 0.04, y0, y1, e, LINE);
  }
  for (let y = y1 - 4.8; y > y0 + 0.5; y -= 4.8) if (!holes.some(([, , c, d]) => y > c && y < d)) flat(out, 'panel', F, 0.3, L - 0.3, y - 0.03, y + 0.03, e, LINE);
}

function steps(out, detail) {
  const c = detail > 1 ? 0.35 : 0;
  for (const [x0, x1, z0, z1, y0, y1] of STEPS) {
    extrude(out, 'panel', ring(x0, x1, z0, z1, c), y0, y1, detail ? PANEL : mix(PANEL, RIB, 0.1), { topSlot: 'deck', topColor: mix(ROOF, PANEL, 0.5) });
    if (!detail) continue;
    for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) ribs(out, detail, wallFace(a, b), y0 + (y0 < SHAFT ? 1 : 0.1), y1 - 0.05);
  }
  // The blocks that carry the clock (north) and a great opening (south).
  const N = wallFace([-11.1, 17.35], [8.7, 17.35]),
    S = wallFace([8.6, -15.5], [-11.5, -15.5]),
    lo = SHAFT - 1;
  for (const [F, depth] of [[N, 3.45], [S, 3.2]]) {
    const L = F.length,
      hole = [4.6, L - 4.5, 151, 162.6],
      open = F === S && detail > 0;
    pierced(out, 'panel', F, 0, L, lo, BLOCK, open ? [hole] : [], PANEL2);
    quad4(out, 'panel', F.P(0, lo, -depth), F.P(0, lo, 0), F.P(0, BLOCK, 0), F.P(0, BLOCK, -depth), PANEL);
    quad4(out, 'panel', F.P(L, lo, 0), F.P(L, lo, -depth), F.P(L, BLOCK, -depth), F.P(L, BLOCK, 0), PANEL);
    quad4(out, 'deck', F.P(0, BLOCK, 0), F.P(L, BLOCK, 0), F.P(L, BLOCK, -depth), F.P(0, BLOCK, -depth), mix(ROOF, PANEL, 0.5));
    if (open) {
      reveals(out, 'panel', F, hole, 0, -depth + 0.1, mix(PANEL2, DARK, 0.45));
      flat(out, 'paint', F, ...hole, -depth + 0.1, mix(PANEL2, DARK, 0.8));
      if (detail > 1) for (const k of [1, 2, 3]) fbox(out, 'steel', F, hole[0] + (11 * k) / 4 - 0.2, hole[0] + (11 * k) / 4 + 0.2, hole[2], hole[3], -2.6, -2.1, LINE);
    } else if (F === S) flat(out, 'paint', F, ...hole, LIFT[0], mix(PANEL2, DARK, 0.8));
    if (detail) ribs(out, detail, F, lo + 1, BLOCK - 0.05, open ? [hole] : []);
  }
  clock(out, detail, N);
}

// ---------------------------------------------------------------- the clock
function clock(out, detail, F) {
  const cu = 9.9,
    cy = 164,
    face = detail === 3 ? 0.45 : detail === 2 ? 0.35 : 0.3,
    d0 = detail === 3 ? 0.22 : 0;
  /** A bar from p to q in the plane of the dial, `w` wide. */
  const bar = (p, q, w, d1 = face, color = WHITE) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = [(-(q[1] - p[1]) / l) * (w / 2), ((q[0] - p[0]) / l) * (w / 2)];
    const c = [[p[0] - n[0], p[1] - n[1]], [q[0] - n[0], q[1] - n[1]], [q[0] + n[0], q[1] + n[1]], [p[0] + n[0], p[1] + n[1]]];
    const P = ([u, y], d) => F.P(cu + u, cy + y, d);
    quad4(out, 'paint', P(c[0], d1), P(c[1], d1), P(c[2], d1), P(c[3], d1), color);
    if (detail < 3) return;
    for (const k of range(4)) quad4(out, 'paint', P(c[k], d0 - 0.2), P(c[(k + 1) % 4], d0 - 0.2), P(c[(k + 1) % 4], d1), P(c[k], d1), mix(color, DARK, 0.25));
  };
  const dir = (h) => [Math.sin((h * Math.PI) / 6), Math.cos((h * Math.PI) / 6)];
  const ray = (h, r0, r1, w, d, color) => {
    const [x, y] = dir(h);
    bar([x * r0, y * r0], [x * r1, y * r1], w, d, color);
  };
  for (const h of range(12)) {
    if (h % 3 || detail < 2) {
      if (detail === 0 && h % 3) continue;
      ray(h, h % 3 ? 5.6 : 5.2, 7.05, detail < 2 ? 0.75 : 0.5);
      continue;
    }
    // Upright Roman numerals between two serifs.
    const [x, y] = dir(h).map((v) => v * 6.15),
      s = 0.92;
    const I = (dx) => bar([x + dx, y - s], [x + dx, y + s], 0.27);
    const X = (dx) => {
      bar([x + dx - 0.42, y - s], [x + dx + 0.42, y + s], 0.2);
      bar([x + dx - 0.42, y + s], [x + dx + 0.42, y - s], 0.32);
    };
    const serif = (w) => {
      for (const q of [-1, 1]) bar([x - w, y + q * s], [x + w, y + q * s], 0.15);
    };
    if (h === 0) {
      X(-0.5);
      I(0.35);
      I(0.8);
      serif(1);
    } else if (h === 3) {
      for (const dx of [-0.55, 0, 0.55]) I(dx);
      serif(0.8);
    } else if (h === 6) {
      bar([x - 0.85, y + s], [x - 0.35, y - s], 0.32);
      bar([x + 0.15, y + s], [x - 0.35, y - s], 0.2);
      I(0.6);
      serif(0.85);
    } else {
      I(-0.6);
      X(0.25);
      serif(0.85);
    }
  }
  // Ten past ten.
  ray(10.17, -1.5, 4.3, 0.75, face + 0.1);
  ray(2, -2.1, 7, 0.62, face + 0.2);
}

// ---------------------------------------------------------------- the derrick and the antennas
function beam(out, slot, a, b, w, color) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    t = d.map((v) => v / l);
  const up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s0 = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]],
    m = Math.hypot(...s0),
    s = s0.map((v) => (v / m) * (w / 2)),
    n = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => s.map((v, i) => p * v + q * n[i]));
  const at = (p, o) => p.map((v, i) => v + o[i]);
  for (const k of range(4)) quad4(out, slot, at(a, c[k]), at(a, c[(k + 1) % 4]), at(b, c[(k + 1) % 4]), at(b, c[k]), color);
}
function derrick(out, detail) {
  const [cx, cz] = [-1.3, 0.5],
    y0 = 248.4,
    n = 7,
    h = (TIP - 1 - y0) / n;
  tower(out, 'steel', [cx, cz], detail > 1 ? 0.9 : 1.1, detail === 3 ? 10 : 6, TOP - 0.1, y0, CAGE, { top: false });
  if (detail) lathe(out, 'steel', [cx, cz], [[244.6, 1.2, 1.2], [245.2, 2.5, 2.5], [247.4, 2.5, 2.5], [248.4, 1.4, 1.4]], detail === 3 ? 14 : 8, CAGE, { capTop: true, capBottom: true });
  if (detail > 1) for (const k of range(4)) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    beam(out, 'steel', [cx + 1.9 * Math.cos(a), TOP - 0.1, cz + 1.9 * Math.sin(a)], [cx + 1.6 * Math.cos(a), 245, cz + 1.6 * Math.sin(a)], 0.3, CAGE);
  }
  const w = 1.05;
  for (const k of range(n)) {
    const [a, b] = [y0 + h * k, y0 + h * (k + 1)],
      color = k % 2 ? WHITE : RED;
    if (detail < 2) {
      abox(out, 'paint', [cx - w, a, cz - w], [cx + w, b, cz + w], color, { bottom: k === 0 });
      continue;
    }
    const q = [[-w, -w], [-w, w], [w, w], [w, -w]].map(([x, z]) => [cx + x, cz + z]);
    for (const j of range(4)) {
      const p = q[j],
        o = q[(j + 1) % 4];
      beam(out, 'paint', [p[0], a, p[1]], [p[0], b, p[1]], 0.28, color);
      beam(out, 'paint', [p[0], b, p[1]], [o[0], b, o[1]], 0.18, color);
      const m = detail === 3 ? 2 : 1;
      for (const i of range(m)) {
        const [ya, yb] = [a + ((b - a) * i) / m, a + ((b - a) * (i + 1)) / m],
          z = (i + k * m) % 2;
        beam(out, 'paint', [z ? p[0] : o[0], ya, z ? p[1] : o[1]], [z ? o[0] : p[0], yb, z ? o[1] : p[1]], 0.16, color);
      }
    }
  }
  if (detail < 2) return abox(out, 'paint', [cx - 0.5, TIP - 1, cz - 0.5], [cx + 0.5, TIP, cz + 0.5], RED, { bottom: false });
  for (const [x, z] of [[-w, -w], [-w, w], [w, w], [w, -w]]) beam(out, 'paint', [cx + x, TIP - 1, cz + z], [cx, TIP - 0.05, cz], 0.22, RED);
  // Small dishes on the terraces, as in photograph 16.
  const dish = (x, y, z, r, a) => {
    const t = [Math.sin(a), Math.cos(a)],
      F = wallFace([x - t[1] * r, z + t[0] * r], [x + t[1] * r, z - t[0] * r]),
      m = detail === 3 ? 12 : 8,
      p = (g, d) => F.P(r + r * Math.cos(g), y + 0.7 + r + r * Math.sin(g), d);
    const front = range(m).map((k) => p((k / m) * 2 * Math.PI, 0.25)),
      rear = range(m).map((k) => p((k / m) * 2 * Math.PI, -0.15));
    fan(out, 'paint', front, DISH);
    fan(out, 'paint', rear.slice().reverse(), DISH);
    for (const k of range(m)) quad4(out, 'paint', rear[k], rear[(k + 1) % m], front[(k + 1) % m], front[k], DISH);
    fbox(out, 'steel', F, r - 0.08, r + 0.08, y - 0.05, y + 0.8 + r, -0.35, -0.12, CAGE);
  };
  for (const [x, y, z, r, a] of [[7.5, BLOCK, 16.6, 0.7, 0], [5.6, BLOCK, 16.5, 0.5, 0], [0.8, BLOCK, 16.6, 0.5, 0], [-4.6, BLOCK, 16.6, 0.55, 0], [-8.4, BLOCK, 16.5, 0.4, 0], [5, 187.7, 12.6, 0.6, 0], [7.4, 187.7, 12.5, 0.6, 0], [-5.4, 187.7, 12.6, 0.45, 0], [10.6, 187.7, 5, 0.5, Math.PI / 2], [10.6, 187.7, -2, 0.6, Math.PI / 2], [10.6, 187.7, -6, 0.5, Math.PI / 2], [4, 203.2, 9.6, 0.6, 0], [-5, 203.2, 9.6, 0.5, 0], [7.2, 203.2, 1, 0.5, Math.PI / 2]]) dish(x, y, z, r, a);
}

// ---------------------------------------------------------------- the foot
/** A pink granite plinth before the west wall and a glass box in the north-west corner. */
function foot(out, detail) {
  const F = wallFace([17.6, 14.6], [17.6, -13.9]),
    L = F.length,
    top = 19.7;
  if (!detail) {
    abox(out, 'tile', [16.6, FOOT, -13.9], [17.6, top, 14.6], GRANITE, { bottom: false });
    abox(out, 'glass', [10.5, FOOT, 15.9], [17.4, 21.9, 23.5], mix(GLASS2, SKY, 0.3), { bottom: false });
    return;
  }
  const bays = range(4).map((k) => [2 + k * 6.4, 2 + k * 6.4 + 5, 0.6, 17.4]);
  pierced(out, 'tile', F, 0, L, FOOT, top, detail > 1 ? bays : [], GRANITE);
  for (const b of bays) {
    if (detail === 1) {
      flat(out, 'glass', F, ...b, LIFT[1], GLASS);
      continue;
    }
    reveals(out, 'tile', F, b, 0, -0.7, mix(GRANITE, DARK, 0.2));
    flat(out, 'glass', F, ...b, -0.7, GLASS);
    for (const k of [1, 2]) fbox(out, 'tile', F, b[0] + (5 * k) / 3 - 0.25, b[0] + (5 * k) / 3 + 0.25, b[2], b[3], -0.7, -0.05, GRANITE);
    if (detail === 3) for (const y of [4.6, 8.8, 13]) fbox(out, 'steel', F, b[0], b[1], y - 0.3, y + 0.3, -0.7, -0.4, LINE, { bottom: true });
  }
  for (const [a, b] of [[[16.6, 14.6], [17.6, 14.6]], [[17.6, -13.9], [16.6, -13.9]]]) flat(out, 'tile', wallFace(a, b), 0, 1, FOOT, top, 0, GRANITE);
  flat(out, 'tile', wallFace([16.6, -13.9], [16.6, -13.2]), 0, 0.7, FOOT, top, 0, GRANITE);
  quad4(out, 'deck', [16.6, top, 14.6], [17.6, top, 14.6], [17.6, top, -13.9], [16.6, top, -13.9], ROOF);
  // The glass box.
  const h = 21.9,
    box = ring(10.5, 17.4, 15.9, 23.5);
  extrude(out, 'glass', box, FOOT, h, mix(GLASS2, SKY, 0.25), { topSlot: 'deck', topColor: ROOF });
  if (detail > 1) for (const [a, b] of [[box[1], box[2]], [box[2], box[3]], [box[0], box[1]]]) {
    const G = wallFace(a, b),
      n = detail === 3 ? 5 : 3;
    for (const k of range(n + 1)) flat(out, 'steel', G, Math.max(0, (G.length * k) / n - 0.05), Math.min(G.length, (G.length * k) / n + 0.05), 0, h, LIFT[detail], FRAME);
    for (const y of [3.7, 7.3, 10.9, 14.6, 18.2, 21.75]) flat(out, 'steel', G, 0, G.length, y - 0.06, y + 0.06, LIFT[detail], FRAME);
  }
}

function build(out, detail) {
  const { x0, x1, z0, z1 } = core,
    w = wing;
  coreSide(out, detail, wallFace([x0, z1], [x1, z1]), true);
  coreSide(out, detail, wallFace([x1, z0], [x0, z0]), false);
  // The short sides of the core up to the grey walls.
  for (const [a, b] of [[[x1, z1], [x1, w.z1]], [[x1, w.z0], [x1, z0]], [[x0, w.z1], [x0, z1]], [[x0, z0], [x0, w.z0]]]) {
    const F = wallFace(a, b);
    flat(out, 'tile', F, 0, F.length, FOOT, SHAFT, 0, BROWN);
    seams(out, detail, F, 0, F.length, FOOT, SHAFT, []);
  }
  corner(out, detail, wallFace([x1, w.z1], [w.x1, w.z1]), 1);
  corner(out, detail, wallFace([w.x0, w.z1], [x0, w.z1]), -1);
  corner(out, detail, wallFace([w.x1, w.z0], [x1, w.z0]), -1);
  corner(out, detail, wallFace([x0, w.z0], [w.x0, w.z0]), 1);
  if (detail) {
    bracket(out, [x1, w.z1], 1, 1);
    bracket(out, [x0, w.z1], -1, 1);
    bracket(out, [x1, w.z0], 1, -1);
    bracket(out, [x0, w.z0], -1, -1);
  }
  const W = wallFace([w.x1, w.z1], [w.x1, w.z0]),
    E = wallFace([w.x0, w.z0], [w.x0, w.z1]);
  windowWall(out, detail, W, 5);
  windowWall(out, detail, E, 11);
  frames(out, detail, W, w.x1 - STEPS[0][1]);
  frames(out, detail, E, STEPS[0][0] - w.x0);
  // Roof of the shaft round the first step.
  extrude(out, 'deck', [[x0, z0], [x0, w.z0], [w.x0, w.z0], [w.x0, w.z1], [x0, w.z1], [x0, z1], [x1, z1], [x1, w.z1], [w.x1, w.z1], [w.x1, w.z0], [x1, w.z0], [x1, z0]], SHAFT - 0.05, SHAFT, ROOF);
  steps(out, detail);
  derrick(out, detail);
  foot(out, detail);
}
const wrap = (detail, maxTriangles) => layered(outward((out) => build(out, detail), { maxTriangles }), { over: ['deck', 'tile', 'panel', 'glass', 'steel', 'paint'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
