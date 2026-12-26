/**
 * Tomb of the emperor Jahangir at Shahdara Bagh, Lahore, 1637: a broad, low, square building of red sandstone inlaid with
 * white marble, flat-roofed and without a dome, open on every side in five pointed arches to the left and right of a
 * projecting porch, with a slender eight-sided minaret of three zigzag-banded storeys at each corner.
 *
 * Frame (footprint.json): origin in the middle of the mapped platform, +X along its west side, the front looking west
 * towards the Akbari Sarai. Y = 0 is the garden walk round the platform; the four sides are alike. The plan is a camera fitted to
 * an aerial photograph and scaled by the mapped platform; it gives the published 6.7 m of the storey and 30 m of the minarets.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { arch, archBand, archWall, diamond, faces, fbox, flat, lathe, mix, panel, pick, prism, quad4, railing, rgb, shape } from './arcade.mjs';

export const surfaces = {
  red: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.9 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  terrace: { slot: 'roof', graph: 'stucco', roughness: 0.95 },
  inlay: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};

// The sandstone's own texture darkens these reds toward the photographs.
const RED = rgb('b4705c'),
  DEEP = rgb('935341'),
  WHITE = rgb('ddd1bc'),
  DOTS = rgb('c59c86'), // the borders of small white squares on red
  FIELD = rgb('b88d77'), // a panel of fine inlay from afar
  PIER = rgb('b58570'),
  MARBLE = rgb('d8ceba'),
  RAIL = rgb('d2c9b5'),
  STAIN = rgb('a59a85'),
  OCHRE = rgb('a97b45'),
  BAND = rgb('bfa27a'), // a zigzag wall from afar
  PLASTER = rgb('c2b7a5'),
  DADO = rgb('a08550'),
  SHADOW = rgb('6b4a3b'),
  GLOOM = rgb('3b2a22'),
  STONE = rgb('a69b90'),
  STONE2 = rgb('8d8179'),
  ROOF = rgb('b9ab95'),
  LINE = rgb('d3cab8'),
  ROSE = rgb('b57f69'),
  METAL = rgb('34302b');

const DECK = 1.3, // the platform over the garden walk
  P = 40, // half its width
  W = 31.8, // half the width between opposite walls
  T = 32.8, // middle of a minaret
  A = 2.13, // from the middle of a minaret's foot to its sides
  SOCLE = DECK + 0.42,
  SPRING = DECK + 2.95,
  APEX = 2.1,
  TOP = DECK + 6.9,
  BAYS = [8.2, 13.1, 18, 22.9, 27.8],
  HALF = 1.7,
  PORCH = 5.86,
  OUT = 1.5;
/** The four sides of a square of half width h, u from the middle. */
const sides = (h) => [facade([0, h], [1, 0]), facade([h, 0], [0, -1]), facade([0, -h], [-1, 0]), facade([-h, 0], [0, 1])];
const ring = (out, slot, r0, r1, y, color, up = true) => {
  for (const F of sides(0)) {
    const q = [F.P(-r1, y, r1), F.P(r1, y, r1), F.P(r0, y, r0), F.P(-r0, y, r0)];
    quad4(out, slot, ...(up ? q : q.reverse()), color);
  }
};

/** One field of inlay: a white frame round a vase between small panels. */
function field(out, F, u0, u1, y0, y1, d, kind) {
  const w = u1 - u0,
    h = y1 - y0,
    m = (u0 + u1) / 2;
  if (kind === 'lattice') {
    const n = Math.max(3, Math.round(w / 0.24)),
      k = Math.max(3, Math.round(h / 0.24));
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) if ((i + j) % 2 === 0) diamond(out, 'inlay', F, u0 + ((i + 0.5) * w) / n, y0 + ((j + 0.5) * h) / k, w / n / 1.25, h / k / 1.25, d, WHITE);
    return;
  }
  const t = 0.035;
  for (const [a, b, c, e] of [[u0, u1, y0, y0 + t], [u0, u1, y1 - t, y1], [u0, u0 + t, y0 + t, y1 - t], [u1 - t, u1, y0 + t, y1 - t]]) flat(out, 'inlay', F, a, b, c, e, d, WHITE);
  if (kind === 'cartouche') {
    diamond(out, 'inlay', F, m, (y0 + y1) / 2, w * 0.36, h * 0.3, d, WHITE);
    diamond(out, 'inlay', F, m, (y0 + y1) / 2, w * 0.15, h * 0.15, d + 0.02, RED);
    return;
  }
  // The vase in the middle, small panels at its sides, a pointed line over the upper fields.
  shape(out, 'inlay', F, [[m - w * 0.13, y0 + h * 0.2], [m + w * 0.13, y0 + h * 0.2], [m + w * 0.13, y0 + h * 0.62], [m, y0 + h * 0.72], [m - w * 0.13, y0 + h * 0.62]], d, WHITE);
  diamond(out, 'inlay', F, m, y0 + h * 0.42, w * 0.07, h * 0.13, d + 0.02, RED);
  for (const s of [-1, 1]) for (const f of [0.2, 0.52]) {
    const u = m + s * w * 0.31;
    flat(out, 'inlay', F, u - w * 0.09, u + w * 0.09, y0 + h * f, y0 + h * (f + 0.22), d, WHITE);
    diamond(out, 'inlay', F, u, y0 + h * (f + 0.11), w * 0.045, h * 0.07, d + 0.02, RED);
  }
  if (kind === 'arched') for (const s of [-1, 1]) shape(out, 'inlay', F, s < 0 ? [[u0 + t, y1 - h * 0.18], [m, y1 - h * 0.08], [m, y1 - h * 0.05], [u0 + t, y1 - h * 0.14]] : [[m, y1 - h * 0.08], [u1 - t, y1 - h * 0.18], [u1 - t, y1 - h * 0.14], [m, y1 - h * 0.05]], d, WHITE);
}
/** A strip of wall between openings: four fields one over the other in borders of small squares. */
function inlay(out, F, u0, u1, detail, d = 0) {
  const w = u1 - u0,
    e = Math.min(0.13, w * 0.12),
    y = (v) => DECK + v;
  const rows = [['lattice', 0.58, 1.6], ['vase', 1.82, 2.92], ['cartouche', 3.08, 3.52], ['arched', 3.68, 5.08]];
  if (detail < 2 || w < 0.5) return;
  if (detail === 2) {
    for (const [, a, b] of rows) flat(out, 'inlay', F, u0 + e * 1.4, u1 - e * 1.4, y(a), y(b), d + 0.03, FIELD);
    return;
  }
  for (const [kind, a, b] of rows) field(out, F, u0 + e * 1.7, u1 - e * 1.7, y(a), y(b), d + 0.03, kind);
  for (const [a, b] of [[u0 + e * 0.35, u0 + e * 1.2], [u1 - e * 1.2, u1 - e * 0.35]]) flat(out, 'inlay', F, a, b, y(0.5), y(5.32), d + 0.03, DOTS);
  for (const v of [1.71, 3, 3.6, 5.2]) flat(out, 'inlay', F, u0 + e * 1.2, u1 - e * 1.2, y(v - 0.05), y(v + 0.05), d + 0.03, DOTS);
}
/** The bands over the arches along a wall: moulding, frieze of white lattice on red, cornice and marble railing. */
function crown(out, F, u0, u1, detail, d = 0) {
  if (detail < 2) return flat(out, 'inlay', F, u0, u1, DECK + 5.95, TOP - 0.1, d + 0.05, FIELD);
  fbox(out, 'red', F, u0, u1, DECK + 5.72, DECK + 5.94, d, d + 0.2, DEEP, { bottom: true });
  flat(out, 'inlay', F, u0, u1, DECK + 5.46, DECK + 5.6, d + 0.03, DOTS);
  if (detail === 2) flat(out, 'inlay', F, u0, u1, DECK + 6.05, DECK + 6.68, d + 0.04, FIELD);
  else {
    const n = Math.round((u1 - u0) / 0.5),
      s = (u1 - u0) / n;
    for (let i = 0; i < n; i++) diamond(out, 'inlay', F, u0 + (i + 0.5) * s, DECK + 6.36, s * 0.4, 0.28, d + 0.03, i % 2 ? DOTS : WHITE);
  }
  fbox(out, 'marble', F, u0, u1, TOP - 0.15, TOP, d, d + 0.14, STAIN, { bottom: true });
}
/** The strip of white arrowheads along the foot. */
function foot(out, F, u0, u1, detail, d = 0) {
  if (detail < 2) return;
  fbox(out, 'red', F, u0, u1, DECK, SOCLE - 0.14, d, d + 0.16, RED);
  fbox(out, 'red', F, u0, u1, SOCLE - 0.14, SOCLE, d, d + 0.24, DEEP, { bottom: true });
  if (detail === 2) return flat(out, 'inlay', F, u0, u1, DECK + 0.06, DECK + 0.22, d + 0.19, FIELD);
  const n = Math.round((u1 - u0) / 0.5),
    s = (u1 - u0) / n;
  for (let i = 0; i < n; i++) diamond(out, 'inlay', F, u0 + (i + 0.5) * s, DECK + 0.14, s * 0.46, 0.11, d + 0.19, WHITE);
}

/** White marble filling the corners over an arch, up to a straight head. */
function spandrel(out, F, u, pts, top, d, detail) {
  for (let i = 0; i + 1 < pts.length; i++) quad4(out, 'marble', F.P(u + pts[i][0], SPRING + pts[i][1], d), F.P(u + pts[i + 1][0], SPRING + pts[i + 1][1], d), F.P(u + pts[i + 1][0], top, d), F.P(u + pts[i][0], top, d), MARBLE);
  if (detail === 3) {
    archBand(out, 'inlay', F, u, SOCLE, SPRING, pts.map(([a, h]) => [a, h]), 0.07, d + 0.02, DOTS);
    for (const s of [-1, 1]) lathe3(out, F, u + s * pts.at(-1)[0] * 0.72, top - 0.42, 0.2, d + 0.03);
  }
}
/** A round boss on a wall. */
const lathe3 = (out, F, u, y, r, d) => shape(out, 'inlay', F, Array.from({ length: 10 }, (_, i) => [u + r * Math.cos((i / 10) * 2 * Math.PI), y + r * Math.sin((i / 10) * 2 * Math.PI)]), d, STAIN);

function walls(out, detail) {
  const n = pick(detail, 0, 2, 4, 7),
    pts = arch(HALF, APEX, n),
    big = arch(2, 2.15, n),
    head = DECK + 5.42;
  for (const F of sides(W)) {
    const G = { ...F, P: (u, y, d) => F.P(u, y, d + OUT) };
    if (detail === 1) {
      flat(out, 'red', F, -W, W, DECK - 0.1, TOP, 0, PIER);
      fbox(out, 'red', F, -PORCH, PORCH, DECK - 0.1, TOP, -0.1, OUT, PIER);
      for (const s of [-1, 1]) for (const b of BAYS) {
        flat(out, 'marble', F, s * b - HALF, s * b + HALF, SPRING, head, 0.04, MARBLE);
        panel(out, 'dark', F, s * b, SOCLE, SPRING, pts, 0.09, SHADOW);
      }
      flat(out, 'marble', G, -2, 2, SPRING, head, 0.04, MARBLE);
      panel(out, 'dark', G, 0, SOCLE, SPRING, big, 0.09, SHADOW);
      for (const s of [-1, 1]) flat(out, 'dark', G, s * 3.9 - 0.65, s * 3.9 + 0.65, SOCLE, DECK + 3, 0.05, GLOOM);
      crown(out, F, -W, -PORCH, 1);
      crown(out, F, PORCH, W, 1);
      crown(out, G, -PORCH, PORCH, 1);
      fbox(out, 'marble', F, -W, W, TOP, TOP + 0.6, -0.12, 0, RAIL);
      fbox(out, 'marble', G, -PORCH, PORCH, TOP, TOP + 0.6, -0.12, 0, RAIL);
      continue;
    }
    for (const s of [-1, 1]) {
      const a = s < 0 ? -W + 0.4 : PORCH,
        b = s < 0 ? -PORCH : W - 0.4,
        mid = BAYS.map((x) => s * x);
      archWall(out, 'red', F, a, b, DECK - 0.1, TOP, mid.map((u) => ({ u, hw: HALF, sill: SOCLE, spring: SPRING, pts, depth: 1.35, reveal: RED, jamb: mix(RED, DEEP, 0.35) })), { color: RED, floorSlot: 'paving', floor: STONE });
      for (const u of mid) spandrel(out, F, u, pts, head, 0.03, detail);
      const piers = [[PORCH + 0.04, BAYS[0] - HALF], ...BAYS.slice(0, 4).map((x, i) => [x + HALF, BAYS[i + 1] - HALF]), [BAYS[4] + HALF, BAYS[4] + HALF + 1.15]];
      for (const [p, q] of piers) inlay(out, F, s < 0 ? -q : p, s < 0 ? -p : q, detail);
      crown(out, F, a, b, detail);
      foot(out, F, a, b, detail);
      railing(out, 'marble', F, s < 0 ? -W + 1.2 : PORCH, s < 0 ? -PORCH : W - 1.2, TOP, 0.75, 0, RAIL, { pitch: detail === 3 ? 1.95 : 5, knobs: detail === 3 });
      // Cheek of the porch.
      const C = facade(s < 0 ? [F.P(-PORCH, 0, 0)[0], F.P(-PORCH, 0, 0)[2]] : [F.P(PORCH, 0, OUT)[0], F.P(PORCH, 0, OUT)[2]], s < 0 ? F.normal : F.normal.map((v) => -v));
      flat(out, 'red', C, 0, OUT, DECK - 0.1, TOP, 0, RED);
      inlay(out, C, 0.05, OUT - 0.05, detail);
      crown(out, C, 0, OUT, detail);
      foot(out, C, 0, OUT, detail);
      railing(out, 'marble', C, 0, OUT, TOP, 0.75, 0, RAIL, { pitch: 1.5 });
    }
    // The porch: a wide arch between two doors.
    const door = arch(0.65, 0.42, pick(detail, 0, 1, 2, 4));
    archWall(out, 'red', G, -PORCH, PORCH, DECK - 0.1, TOP, [
      { u: 0, hw: 2, sill: SOCLE, spring: SPRING, pts: big, depth: OUT + 1.35, reveal: RED, jamb: mix(RED, DEEP, 0.35) },
      ...[-3.9, 3.9].map((u) => ({ u, hw: 0.65, sill: SOCLE - 0.1, spring: DECK + 2.55, pts: door, depth: 0.35, reveal: DEEP, back: GLOOM, backSlot: 'dark' })),
    ], { color: RED, floorSlot: 'paving', floor: STONE });
    spandrel(out, G, 0, big, head, 0.03, detail);
    for (const s of [-1, 1]) {
      inlay(out, G, s < 0 ? -PORCH + 0.05 : 4.62, s < 0 ? -4.62 : PORCH - 0.05, detail);
      inlay(out, G, s < 0 ? -3.18 : 2.05, s < 0 ? -2.05 : 3.18, detail);
      const u = s * 3.9;
      if (detail === 3) {
        field(out, G, u - 0.6, u + 0.6, DECK + 3.68, DECK + 5.08, 0.03, 'arched');
        field(out, G, u - 0.6, u + 0.6, DECK + 3.12, DECK + 3.52, 0.03, 'cartouche');
      } else flat(out, 'inlay', G, u - 0.6, u + 0.6, DECK + 3.3, DECK + 5.08, 0.03, FIELD);
    }
    crown(out, G, -PORCH, PORCH, detail);
    foot(out, G, -PORCH, PORCH, detail);
    railing(out, 'marble', G, -PORCH, PORCH, TOP, 0.75, 0, RAIL, { pitch: detail === 3 ? 1.95 : 4, knobs: detail === 3 });
    // The inner side of the arcade, seen through the arches at the corners and from the walk.
    const B = { ...F, P: (u, y, d) => F.P(-u, y, -1.35 - d) };
    archWall(out, 'marble', B, 1.35 - W, W - 1.35, SOCLE, DECK + 5.4, [...BAYS, ...BAYS.map((x) => -x)].map((u) => ({ u, hw: HALF, pts })).concat({ u: 0, hw: 2, pts: big }).map((o) => ({ ...o, sill: SOCLE, spring: SPRING, depth: 0, floor: false })), { color: PLASTER });
    // The vaulted walk behind the arches: its inner wall with a tiled dado and shallow niches.
    const I = { ...F, P: (u, y, d) => F.P(u, y, d - 5.6) },
      half = W - 5.6;
    if (detail === 3) {
      const niche = arch(0.95, 1.2, 4);
      archWall(out, 'marble', I, -half, half, SOCLE, DECK + 5.4, [0, ...BAYS.slice(0, 4), ...BAYS.slice(0, 4).map((x) => -x)].map((u) => ({ u, hw: 0.95, sill: SOCLE + 1.35, spring: SPRING - 0.1, pts: niche, depth: 0.35, back: mix(PLASTER, SHADOW, 0.25), backSlot: 'marble' })), { color: PLASTER });
      flat(out, 'inlay', I, -half, half, SOCLE, SOCLE + 1.25, 0.04, DADO);
    } else {
      flat(out, 'marble', I, -half, half, SOCLE, DECK + 5.4, 0, PLASTER);
      flat(out, 'inlay', I, -half, half, SOCLE, SOCLE + 1.25, 0.04, DADO);
    }
  }
  if (detail > 1) {
    ring(out, 'paving', W - 5.6, W - 1.35, SOCLE, STONE);
    ring(out, 'marble', W - 5.6, W - 1.35, DECK + 5.4, PLASTER, false);
  }
}

/** The flat roof with its marble lines, the low podium in its middle and the wells of the stairs in the porches. */
function roof(out, detail) {
  abox(out, 'terrace', [-W, TOP - 0.3, -W], [W, TOP, W], ROOF, { bottom: false });
  for (const F of sides(0)) if (detail > 0) flat3(out, F, -PORCH, PORCH, W, W + OUT, TOP, ROOF);
  if (detail === 3) for (const r of [2.6, 6.4, 10.5]) ring(out, 'terrace', W - r - 0.3, W - r, TOP + 0.03, LINE);
  const h = 8;
  abox(out, 'marble', [-h, TOP, -h], [h, TOP + 1, h], MARBLE, { bottom: false });
  if (detail > 0) {
    ring(out, 'terrace', h - 0.95, h - 0.25, TOP + 1.03, ROSE);
    if (detail > 1) for (const F of sides(0)) flat3(out, F, -0.45, 0.45, 3.2, h - 0.95, TOP + 1.03, ROSE);
  }
  if (detail < 2) return;
  for (const F of sides(0)) {
    for (const s of [-1, 1]) flat3(out, F, s * 4.2 - 1.2, s * 4.2 + 1.2, W - 1, W + OUT - 0.5, TOP + 0.04, GLOOM, 'dark');
  }
  // Steps up to the podium on its west side.
  const F = sides(h)[0];
  for (let i = 0; i < 3; i++) fbox(out, 'marble', F, -4.6, -2.6, TOP, TOP + 0.75 - i * 0.25, i * 0.35, (i + 1) * 0.35, MARBLE);
}
/** A level patch in a side's frame, u0..u1 along and d0..d1 out from the middle. */
function flat3(out, F, u0, u1, d0, d1, y, color, slot = 'terrace') {
  quad4(out, slot, F.P(u0, y, d1), F.P(u1, y, d1), F.P(u1, y, d0), F.P(u0, y, d0), color);
}

/** The storeys of a minaret over the platform: foot of the storey, height of the next gallery, apothems at foot and head. */
const STOREYS = [
  [6.95, 11.65, 1.95, 1.83],
  [11.65, 16.1, 1.79, 1.68],
  [16.1, 20.3, 1.64, 1.54],
];
const GALLERY = [2.68, 2.54, 2.42, 2.3];
const KIOSK = 20.3;
/** Zigzag bands of marble and brown stone on a sloping side; s runs from side to side, y up. */
function zigzag(out, F, storey, detail) {
  const [y0, y1, a0, a1] = storey,
    foot = DECK + y0 + 0.1,
    head = DECK + y1 - 1.05,
    k = Math.tan(Math.PI / 8);
  const at = (s, y, d = 0.03) => {
    const t = (y - DECK - y0) / (y1 - y0),
      a = a0 + (a1 - a0) * t;
    return F.P(s * (a * k - 0.14), y, a - a0 + d);
  };
  const rows = pick(detail, 0, 3, 4, 8),
    teeth = pick(detail, 0, 1, 3, 5),
    pitch = (head - foot) / rows,
    amp = detail === 1 ? 0 : pitch * 0.3,
    thick = detail === 1 ? 0.45 : detail === 2 ? 0.42 : 0.4;
  const band = (y, h, color) => {
    for (let i = 0; i < teeth; i++) {
      const s0 = -1 + (2 * i) / teeth,
        s1 = -1 + (2 * (i + 1)) / teeth,
        e0 = i % 2 ? amp : 0,
        e1 = i % 2 ? 0 : amp;
      quad4(out, 'inlay', at(s0, y + e0), at(s1, y + e1), at(s1, y + e1 + h), at(s0, y + e0 + h), color);
    }
  };
  for (let r = 0; r < rows; r++) {
    band(foot + (r + 0.12) * pitch, pitch * thick, WHITE);
  }
}
function minaret(out, sx, sz, detail) {
  const c = [sx * T, sz * T],
    inner = faces(c, 1, 8).findIndex((F) => F.look[0] * sx < -0.5 && F.look[1] * sz < -0.5);
  // The red foot with the same inlay as the walls.
  prism(out, 'red', c, detail > 1 ? [[DECK - 0.1, A], [TOP, A]] : [[DECK - 0.1, A], [TOP - 0.1, A]], 8, detail > 1 ? RED : PIER, { top: false });
  if (detail > 1)
    faces(c, A, 8).forEach((F) => {
      if (F.look[0] * sx < -0.1 && F.look[1] * sz < -0.1) return; // inside the walls
      inlay(out, F, -F.half + 0.02, F.half - 0.02, detail);
      foot(out, F, -F.half - 0.06, F.half + 0.06, detail);
      crownBand(out, F, detail);
    });
  STOREYS.forEach((storey, i) => {
    const [y0, y1, a0, a1] = storey,
      g = DECK + y0,
      G = GALLERY[i];
    gallery(out, c, g, i === 0 ? A : STOREYS[i - 1][3], G, detail);
    prism(out, 'inlay', c, [[g, a0], [DECK + y1, a1]], 8, detail === 1 ? mix(OCHRE, WHITE, 0.25) : OCHRE, { top: false });
    faces(c, a0, 8).forEach((F, f) => {
      zigzag(out, F, storey, detail);
      if (detail > 1) {
        // Marble edges and the plain band under the brackets.
        const k = Math.tan(Math.PI / 8),
          d = a1 - a0,
          e = 0.13;
        for (const s of [-1, 1]) {
          const u0 = s * a0 * k,
            u1 = s * a1 * k,
            q = [F.P(Math.min(u0, u0 - s * e), g, 0.05), F.P(Math.max(u0, u0 - s * e), g, 0.05), F.P(Math.max(u1, u1 - s * e), DECK + y1, d + 0.05), F.P(Math.min(u1, u1 - s * e), DECK + y1, d + 0.05)];
          quad4(out, 'marble', ...q, WHITE);
        }
        const y = DECK + y1 - 1.02;
        flat(out, 'marble', F, -a1 * k, a1 * k, y, DECK + y1, d + 0.06, MARBLE);
      }
      if (f === inner && detail > 0) {
        flat(out, 'marble', F, -0.5, 0.5, g, g + 2.35, 0.09, MARBLE);
        flat(out, 'dark', F, -0.36, 0.36, g, g + 2.15, 0.12, GLOOM);
      }
    });
  });
  gallery(out, c, DECK + KIOSK, STOREYS[2][3], GALLERY[3], detail);
  kiosk(out, c, detail);
}
/** Moulding and frieze on the side of a minaret's foot. */
function crownBand(out, F, detail) {
  const h = F.half;
  fbox(out, 'red', F, -h - 0.08, h + 0.08, DECK + 5.72, DECK + 5.94, 0, 0.18, DEEP, { bottom: true });
  if (detail === 2) return flat(out, 'inlay', F, -h, h, DECK + 5.98, DECK + 6.45, 0.03, FIELD);
  flat(out, 'inlay', F, -h, h, DECK + 5.46, DECK + 5.6, 0.03, DOTS);
  for (let i = 0; i < 5; i++) diamond(out, 'inlay', F, -h + ((i + 0.5) * 2 * h) / 5, DECK + 6.2, h * 0.16, 0.2, 0.03, i % 2 ? DOTS : WHITE);
}
/** A gallery on brackets: y is its floor, a the shaft under it, r its own apothem. */
function gallery(out, c, y, a, r, detail) {
  const slab = 0.14;
  if (detail < 2) {
    prism(out, 'marble', c, [[y - 0.75, a], [y - slab, r], [y + 0.62, r]], 8, mix(RAIL, STAIN, 0.35));
    return;
  }
  prism(out, 'marble', c, [[y - slab, r], [y, r]], 8, STAIN, { bottom: true });
  const F8 = faces(c, r, 8);
  if (detail === 2) {
    prism(out, 'marble', c, [[y - 0.85, a + 0.02], [y - 0.4, a + (r - a) * 0.35], [y - slab, r - 0.12]], 8, STAIN, { top: false });
  } else
    for (const F of F8)
      for (const s of [-1, -0.34, 0.34]) {
        // A curved bracket as a wedge, its foot on the shaft.
        const u = s * F.half * 0.97,
          w = 0.085,
          u2 = s * F.half * (a / r) * 0.97,
          top = y - slab,
          p = (q, h, d) => F.P(q, h, d);
        const L = [p(u - w, top, -0.06), p(u - w, top - 0.2, -0.1), p((u + u2) / 2 - w, top - 0.42, (a - r) * 0.55), p(u2 - w, top - 0.8, a - r), p(u2 - w, top, a - r)],
          R = [p(u + w, top, -0.06), p(u + w, top - 0.2, -0.1), p((u + u2) / 2 + w, top - 0.42, (a - r) * 0.55), p(u2 + w, top - 0.8, a - r), p(u2 + w, top, a - r)];
        for (let i = 0; i < 3; i++) quad4(out, 'marble', L[i], L[i + 1], R[i + 1], R[i], MARBLE);
        quad4(out, 'marble', L[0], L[2], L[3], L[4], STAIN);
        quad4(out, 'marble', R[0], R[4], R[3], R[2], STAIN);
      }
  for (const F of F8) {
    fbox(out, 'marble', F, -F.half, F.half, y, y + 0.58, -0.1, -0.02, detail === 3 ? STAIN : RAIL);
    if (detail === 3) {
      flat(out, 'marble', F, -F.half, F.half, y + 0.46, y + 0.58, 0, RAIL);
      for (const s of [-1, -0.34, 0.34]) fbox(out, 'marble', F, s * F.half - 0.07, s * F.half + 0.07, y, y + 0.68, -0.14, 0.03, RAIL);
    }
  }
}
/** The open kiosk of eight columns, its wide sloping eave and the marble dome. */
function kiosk(out, c, detail) {
  const y = DECK + KIOSK,
    eave = y + 2.45,
    n = pick(detail, 0, 8, 14, 24);
  if (detail < 2) prism(out, 'dark', c, [[y, 1.3], [eave, 1.3]], 8, mix(STAIN, GLOOM, 0.55), { top: false });
  else {
    faces(c, 1.35, 8).forEach((F) => {
      const [x, , z] = F.P(F.half, 0, 0);
      lathe(out, 'marble', [x, z], detail === 3 ? [[y, 0.16, 0.16], [y + 0.5, 0.13, 0.13], [y + 1.75, 0.11, 0.11], [y + 1.95, 0.2, 0.2]] : [[y, 0.13, 0.13], [y + 1.95, 0.13, 0.13]], detail === 3 ? 6 : 4, MARBLE, { capTop: false });
      fbox(out, 'marble', F, -F.half, F.half, y + 1.95, eave - 0.05, -0.12, 0.1, STAIN, { bottom: true });
      if (detail === 3) for (const s of [-1, 1]) {
        const u = s * F.half;
        quad4(out, 'marble', F.P(u - 0.09, y + 1.75, 0.08), F.P(u + 0.09, y + 1.75, 0.08), F.P(u + 0.09, eave - 0.02, 0.75), F.P(u - 0.09, eave - 0.02, 0.75), STAIN);
      }
    });
  }
  prism(out, 'marble', c, [[eave - 0.1, 2.46], [eave, 2.5], [eave + 0.45, 1.56]], 8, STAIN, { bottom: true });
  prism(out, 'marble', c, [[eave + 0.35, 1.56], [eave + 0.75, 1.5]], 8, MARBLE);
  const d = eave + 0.75,
    rows = pick(detail, 0, [[0, 1.46], [0.7, 1.5], [1.45, 1.1], [2, 0.15]], [[0, 1.46], [0.5, 1.51], [1, 1.42], [1.5, 1.08], [1.85, 0.6], [2.05, 0.14]], [[0, 1.44], [0.38, 1.5], [0.4, 1.54], [0.52, 1.54], [0.54, 1.5], [0.85, 1.45], [1.15, 1.32], [1.45, 1.12], [1.7, 0.83], [1.9, 0.47], [2, 0.3], [2.08, 0.12]]);
  lathe(out, 'marble', c, rows.map(([h, r]) => [d + h, r, r]), n, MARBLE);
  const f = d + 2.02;
  lathe(out, 'dark', c, detail === 3 ? [[f, 0.12], [f + 0.2, 0.2], [f + 0.42, 0.08], [f + 0.6, 0.17], [f + 0.8, 0.06], [f + 0.98, 0.12], [f + 1.5, 0]].map(([h, r]) => [h, r, r]) : [[f, 0.16, 0.16], [f + 0.8, 0.12, 0.12], [f + 1.5, 0, 0]], detail === 3 ? 8 : 4, METAL);
}

/** The platform, its red sides and the steps in the middle of each. */
function platform(out, detail) {
  abox(out, 'red', [-P, -1.6, -P], [P, DECK - 0.02, P], RED, { bottom: false });
  if (detail < 2) {
    ring(out, 'paving', W - 0.5, P, DECK, STONE);
  } else {
    ring(out, 'paving', W - 0.5, W + 2.1, DECK, STONE);
    ring(out, 'paving', W + 2.1, W + 2.5, DECK, STONE2);
    ring(out, 'paving', W + 2.5, P - 1.9, DECK, STONE);
    ring(out, 'paving', P - 1.9, P - 0.5, DECK, STONE2);
    ring(out, 'red', P - 0.5, P + 0.1, DECK, RED);
  }
  for (const F of sides(P)) {
    if (detail > 1) fbox(out, 'red', F, -P - 0.1, P + 0.1, DECK - 0.22, DECK, 0, 0.1, DEEP, { bottom: true });
    if (detail === 3) for (let i = 0; i < 40; i++) fbox(out, 'red', F, -P + i * 2 + 0.94, -P + i * 2 + 1.06, 0, DECK - 0.22, 0, 0.05, DEEP);
    if (detail === 0) continue;
    const steps = detail === 1 ? 2 : 5,
      h = DECK / (steps + 1);
    for (let i = 0; i < steps; i++) fbox(out, 'red', F, -2.7 + 0.0 * i, 2.7, i ? 0 : -1.6, DECK - (i + 1) * h, i * (2.6 / steps), (i + 1) * (2.6 / steps), i % 2 ? RED : mix(RED, WHITE, 0.12));
  }
}

function build(out, detail) {
  platform(out, detail);
  walls(out, detail);
  roof(out, detail);
  for (const x of [-1, 1]) for (const z of [-1, 1]) minaret(out, x, z, detail);
}

function skyline(out) {
  abox(out, 'red', [-P, -1.6, -P], [P, DECK, P], RED, { bottom: false });
  ring(out, 'paving', W, P, DECK + 0.03, STONE);
  abox(out, 'red', [-W, DECK, -W], [W, TOP, W], PIER, { bottom: false });
  abox(out, 'terrace', [-W + 0.1, TOP, -W + 0.1], [W - 0.1, TOP + 0.5, W - 0.1], ROOF, { bottom: false });
  for (const F of sides(W)) {
    fbox(out, 'red', F, -PORCH, PORCH, DECK, TOP + 0.4, 0, OUT, PIER);
    for (const u of [...BAYS, ...BAYS.map((x) => -x)]) panel(out, 'dark', F, u, SOCLE, SPRING, [[-HALF, 0], [0, APEX], [HALF, 0]], 0.06, SHADOW);
    panel(out, 'dark', F, 0, SOCLE, SPRING, [[-2, 0], [0, APEX], [2, 0]], OUT + 0.06, SHADOW);
  }
  abox(out, 'marble', [-8, TOP + 0.4, -8], [8, TOP + 1, 8], MARBLE, { bottom: false });
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = [x * T, z * T];
    prism(out, 'red', c, [[DECK - 0.1, A], [TOP - 0.4, A]], 6, PIER, { top: false });
    prism(out, 'inlay', c, [[TOP - 0.4, 2], [DECK + KIOSK, 1.6]], 6, BAND, { top: false });
    for (const [y, r] of [[TOP, GALLERY[0]], [DECK + STOREYS[1][0], GALLERY[1]], [DECK + STOREYS[2][0], GALLERY[2]], [DECK + KIOSK, GALLERY[3]]]) prism(out, 'marble', c, [[y - 0.6, r], [y + 0.5, r]], 6, mix(RAIL, STAIN, 0.35), { bottom: true });
    prism(out, 'dark', c, [[DECK + KIOSK, 1.3], [DECK + KIOSK + 2.5, 1.3]], 4, mix(STAIN, GLOOM, 0.55), { top: false });
    prism(out, 'marble', c, [[DECK + KIOSK + 2.35, 2.4], [DECK + KIOSK + 2.9, 1.5], [DECK + KIOSK + 4, 1.45], [DECK + KIOSK + 5.2, 0.12], [DECK + KIOSK + 6.6, 0]], 6, MARBLE, { bottom: true });
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'red', 'terrace', 'marble', 'inlay', 'dark'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
