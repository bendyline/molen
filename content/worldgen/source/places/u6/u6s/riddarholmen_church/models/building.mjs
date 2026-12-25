/**
 * Riddarholmen Church, Stockholm: the burial church of Sweden's kings, a Franciscan brick church of
 * about 1300 with a tall west tower under a cast-iron openwork spire (1838-41, rebuilt 1970).
 *
 * Frame (footprint.json): +X runs east to the choir, +Z south; the tower stands at x = -35.5, z = 4.1. The
 * plan follows the mapped outline. Royal and noble families built their own burial chapels against the
 * nave: on the north the grey stone Caroline mausoleum with its dark dome and gold crown, two brick
 * chapels with a stepped-gable portal between them and a small one beside the tower; on the south four
 * more. Each has a bell-shaped copper roof and its own lantern, so the outline is a crowd of small spires.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.4, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const BRICK = rgb('a5695a'),
  BRICK_DARK = rgb('8a5649'),
  BRICK_PALE = rgb('b27966'),
  BRICK_PORTAL = rgb('bd8064'),
  ORANGE = rgb('b47556'),
  STONE = rgb('b9ac95'),
  STONE_DARK = rgb('978c78'),
  GREY = rgb('b8ac91'),
  GREY_DARK = rgb('9b907a'),
  GREY_PALE = rgb('c5b99e'),
  MARBLE = rgb('c6c5c1'),
  OCHRE = rgb('b9a467');
const COPPER = rgb('50635a'),
  COPPER_DARK = rgb('4e5148'),
  COPPER_GREEN = rgb('67958a'),
  DOME = rgb('39464a'),
  IRON = rgb('30363c'),
  IRON_PALE = rgb('3f464d'),
  GOLD = rgb('c29d44');
const GLASS = rgb('3a454d'),
  DARK = rgb('2a2726'),
  DOOR = rgb('473931');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched outline from its left foot over the head to its right foot, as [u, y]; rise 0 is a flat head. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  if (rise === 0)
    return [
      [u - half, low],
      [u - half, spring],
      [u + half, spring],
      [u + half, low],
    ];
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A flat mullion or moulding between two points of a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** The kit's ring order, closed walls between two heights, without caps. */
function walls(out, slot, ring, y0, y1, color) {
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  });
}

/** A convex ring moved out (or in) by d on every side. */
function grow(ring, d) {
  const r = outwardRing(ring);
  return r.map((p, i) => {
    const a = r[(i + r.length - 1) % r.length],
      b = r[(i + 1) % r.length];
    const n = (q, s) => {
      const l = Math.hypot(s[0] - q[0], s[1] - q[1]);
      return [-(s[1] - q[1]) / l, (s[0] - q[0]) / l];
    };
    const m = n(a, p),
      k = n(p, b),
      t = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / t, p[1] + ((m[1] + k[1]) * d) / t];
  });
}

/** Moulding round a ring: outer face, top and underside. */
function band(out, slot, ring, y0, y1, d, color) {
  const inner = outwardRing(ring),
    outer = grow(ring, d);
  inner.forEach((a, i) => {
    const j = (i + 1) % inner.length,
      b = inner[j],
      p = outer[i],
      q = outer[j];
    quad4(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color);
    quad4(out, slot, [p[0], y1, p[1]], [q[0], y1, q[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [q[0], y0, q[1]], [p[0], y0, p[1]], color);
  });
}

/** Rings of one plan shrinking towards a centre: [height, scale]; closed on top. */
function shell(out, slot, ring, [cx, cz], layers, color, { cap = true } = {}) {
  const r = outwardRing(ring);
  const at = ([y, s], i) => [cx + (r[i][0] - cx) * s, y, cz + (r[i][1] - cz) * s];
  for (let k = 0; k + 1 < layers.length; k++)
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length;
      quad4(out, slot, at(layers[k], i), at(layers[k], j), at(layers[k + 1], j), at(layers[k + 1], i), color);
    }
  if (cap) fan(out, slot, r.map((_, i) => at(layers.at(-1), i)), color);
}

/** An arched window: pane, light stone splay, and close by its bars. */
function light(out, F, u, low, half, spring, detail, { round = false, rise = half * 1.3, trim = STONE, lights = 3, slot = 'stone' } = {}) {
  const steps = pick(detail, 1, 1, 3, 5);
  const o = arch({ u, half, low, spring, rise: round ? half : rise, round }, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.13 : 0.05, GLASS);
  if (detail < 2) return;
  const w = 0.32;
  const wide = arch({ u, half: half + w, low: low - 0.1, spring, rise: round ? half + w : rise + w * 1.25, round }, steps);
  reveal(out, slot, F, wide, o, 0.18, 0.18, trim);
  if (detail < 3) return;
  for (let i = 0; i + 1 < wide.length; i++)
    quad4(out, slot, F.P(...wide[i], 0), F.P(...wide[i], 0.18), F.P(...wide[i + 1], 0.18), F.P(...wide[i + 1], 0), trim);
  fbox(out, slot, F, u - half - 0.45, u + half + 0.45, low - 0.35, low - 0.05, 0, 0.34, trim);
  for (let i = 1; i < lights; i++) {
    const x = u - half + (2 * half * i) / lights,
      off = Math.abs(x - u) / half;
    flat(out, 'iron', F, x - 0.05, x + 0.05, low, spring + (round ? half : rise) * (1 - off) * 0.92, 0.11, IRON);
  }
  const bars = Math.floor((spring - low) / 0.95);
  for (let i = 1; i <= bars; i++) flat(out, 'iron', F, u - half, u + half, low + i * 0.95 - 0.05, low + i * 0.95 + 0.05, 0.1, IRON);
}

/** Long-and-short sandstone corner blocks beside a wall's end. */
function quoins(out, F, y0, y1, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? Math.round((y1 - y0) / 0.62) : 0;
  for (const [u, s] of [[0, 1], [F.length, -1]]) {
    if (!n) flat(out, 'stone', F, Math.min(u, u + s * 0.5), Math.max(u, u + s * 0.5), y0, y1, 0.06, STONE);
    for (let i = 0; i < n; i++) {
      const w = i % 2 ? 0.75 : 0.42,
        a = y0 + ((y1 - y0) * i) / n;
      flat(out, 'stone', F, Math.min(u, u + s * w), Math.max(u, u + s * w), a, a + (y1 - y0) / n, 0.06, STONE);
    }
  }
}

/** A chapel's lantern: an eight-sided drum, an open or panelled storey, a cap and a gilded finial. */
function lantern(out, [x, z], y0, y1, r, detail, { open = true, sill = 0.36, tip, onion = false, pinnacles = false, color = COPPER_DARK, cap = color, finial = 2.4 }) {
  const turn = Math.PI / 8;
  const sides = pick(detail, 4, 6, 8, 8);
  const rot = detail === 0 ? Math.PI / 4 : turn;
  const mid = y0 + (y1 - y0) * sill;
  const drum = (a, b, ra, rb, c) => lathe(out, 'iron', [x, z], [[a, ra, ra], [b, rb, rb]], sides, c, { rotation: rot, capTop: true });
  if (detail < 2 || !open) {
    drum(y0, y1, r, r, color);
    if (detail > 1)
      for (let i = 0; i < 8; i++) {
        const p = (k) => [x + r * Math.cos(turn + (k * Math.PI) / 4), z + r * Math.sin(turn + (k * Math.PI) / 4)];
        const F = wallFace(p(i + 1), p(i));
        if (detail === 3) {
          flat(out, 'glass', F, F.length * 0.24, F.length * 0.76, mid, y1 - 0.5, 0.06, DARK);
          fbox(out, 'iron', F, -0.05, 0.13, y0, y1, 0, 0.1, IRON_PALE);
        } else flat(out, 'glass', F, F.length * 0.24, F.length * 0.76, mid, y1 - 0.5, 0.06, DARK);
      }
  } else {
    drum(y0, mid, r, r * 0.92, color);
    // Dark heart and eight posts of the open storey.
    lathe(out, 'iron', [x, z], [[mid, r * 0.34, r * 0.34], [y1, r * 0.34, r * 0.34]], 6, IRON, { capTop: false });
    for (let i = 0; i < 8; i++) {
      const a = turn + (i * Math.PI) / 4,
        q = r * 0.82;
      const [px, pz] = [x + q * Math.cos(a), z + q * Math.sin(a)],
        w = r * 0.13;
      abox(out, 'iron', [px - w, mid - 0.05, pz - w], [px + w, y1 + 0.05, pz + w], color, { bottom: false });
    }
    lathe(out, 'iron', [x, z], [[y1 - 0.45, r * 0.94, r * 0.94], [y1, r * 0.94, r * 0.94]], 8, color, { rotation: turn, capTop: true, capBottom: true });
  }
  const eave = r * 1.16;
  const profile = onion
    ? [[y1, eave], [y1 + r * 0.35, r * 1.2], [y1 + r * 0.9, r * 1.05], [y1 + r * 1.35, r * 0.55], [y1 + r * 1.7, r * 0.22], [tip, 0.06]]
    : [[y1, eave], [y1 + (tip - y1) * 0.16, r * 0.66], [tip, 0.07]];
  const used = detail === 0 ? [profile[0], [tip, 0]] : profile;
  lathe(out, 'roof', [x, z], used.map(([y, q]) => [y, q, q]), sides, cap, { rotation: rot, capBottom: detail > 0 });
  if (detail < 2) return;
  if (pinnacles)
    for (let i = 0; i < 8; i += 2) {
      const a = turn + (i * Math.PI) / 4,
        [px, pz] = [x + r * Math.cos(a), z + r * Math.sin(a)];
      lathe(out, 'iron', [px, pz], [[y1, 0.2, 0.2], [y1 + 0.7, 0.17, 0.17], [y1 + 2.1, 0, 0]], 4, color);
    }
  sphere(out, 'gold', [x, tip + 0.12, z], [0.24, 0.24, 0.24], GOLD, detail === 3 ? 8 : 5, detail === 3 ? 5 : 3);
  abox(out, 'gold', [x - 0.07, tip + 0.2, z - 0.07], [x + 0.07, tip + finial, z + 0.07], GOLD, { bottom: false });
  if (detail === 3) abox(out, 'gold', [x - 0.5, tip + finial * 0.66, z - 0.07], [x + 0.5, tip + finial * 0.66 + 0.14, z + 0.07], GOLD);
}

// ---- Nave and choir ------------------------------------------------------------------------------------
const RIDGE = 21.6,
  EAVE = 12.9,
  RZ = 4.9,
  END = 12.5;
const NAVE = [[-30.4, -0.6], [19.7, -0.6], [22.4, 3], [22.3, 7.2], [19.8, 10.3], [-30.4, 10.3]];
const AISLE = [-40.8, 5.5, 14.4];

function nave(out, detail) {
  walls(out, 'brick', NAVE, -1.2, EAVE + 0.25, BRICK);
  const e = [[-31, -0.95], [19.85, -0.95], [22.8, 2.9], [22.7, 7.35], [19.95, 10.65], [-31, 10.65]];
  const P = ([x, z]) => [x, EAVE, z],
    A = [-31, RIDGE, RZ],
    Z = [END, RIDGE, RZ];
  quad4(out, 'roof', P(e[1]), P(e[0]), A, Z, COPPER);
  quad4(out, 'roof', P(e[5]), P(e[4]), Z, A, COPPER);
  for (let i = 1; i < 4; i++) tri(out, 'roof', P(e[i + 1]), P(e[i]), Z, i === 2 ? COPPER_DARK : COPPER);
  if (detail > 0) {
    fan(out, 'roof', [P(e[0]), P(e[1]), P(e[2]), P(e[3]), P(e[4]), P(e[5])], COPPER_DARK);
    // Standing seams the length of the roof, and the ridge roll.
    beam(out, 'roof', [-30.4, RIDGE + 0.05, RZ], [END, RIDGE + 0.05, RZ], 0.4, 0.3, COPPER_DARK);
  }
  if (detail === 3)
    for (let x = -29.5; x < 19; x += 2.2) {
      const t = x < END ? 1 : (19.9 - x) / (19.9 - END);
      for (const s of [-1, 1]) {
        const lo = [x, EAVE + 0.06, RZ + s * 5.8],
          hi = [x, EAVE + 0.06 + (RIDGE - EAVE) * t, RZ + s * 5.8 * (1 - t)];
        beam(out, 'roof', lo, hi, 0.12, 0.14, COPPER_DARK);
      }
    }
  // South aisle, wrapping the tower's south side.
  const [x0, x1, z1] = AISLE;
  walls(out, 'brick', [[x0, 9], [x1, 9], [x1, z1], [x0, z1]], -1.2, 8, BRICK_DARK);
  quad4(out, 'roof', [x0 - 0.2, 7.9, z1 + 0.35], [x1, 7.9, z1 + 0.35], [x1, 12, 10.2], [x0 - 0.2, 12, 10.2], COPPER);
  for (const x of [x0 - 0.2, x1]) fan(out, 'brick', [[x, 7.6, z1 + 0.35], [x, 7.9, z1 + 0.35], [x, 12, 10.2], [x, 12, 9.2], [x, 7.6, 9.2]], BRICK_DARK);
  // Choir windows: three sides of the apse, and one light north of the mausoleum's shoulder.
  const r = NAVE;
  for (const [a, b] of [[r[1], r[2]], [r[2], r[3]], [r[3], r[4]]]) {
    const F = wallFace(b, a);
    light(out, F, F.length / 2, 3.2, 1.15, 9, detail, { rise: 1.9 });
    if (detail > 1) {
      flat(out, 'stone', F, 0, F.length, 11.9, 12.4, 0.05, STONE);
      fbox(out, 'stone', F, 0, F.length, -1.2, 0.5, 0, 0.16, STONE_DARK);
    }
  }
  const N = facade([0, NAVE[0][1]], [-1, 0]);
  light(out, N, -2.2, 3, 0.95, 8.6, detail, { rise: 1.7 });
  if (detail > 0)
    for (const p of [r[1], r[2], r[3], r[4]]) {
      const l = Math.hypot(p[0] - 15, p[1] - 4.9),
        n = [(p[0] - 15) / l, (p[1] - 4.9) / l];
      const F = facade([p[0] - n[0] * 0.5, p[1] - n[1] * 0.5], [n[1], -n[0]]);
      buttress(out, F, detail);
    }
  if (detail > 1) {
    const S = facade([0, z1], [1, 0]);
    for (const u of [-37, -31, -25]) light(out, S, u, 2.6, 0.7, 5.2, detail, { rise: 1 });
    const W = facade([x0, 0], [0, 1]);
    light(out, W, 11.8, 2.6, 0.7, 5.6, detail, { rise: 1 });
  }
}

function buttress(out, F, detail) {
  const w = 0.55,
    d = 1.35;
  fbox(out, 'brick', F, -w, w, -1.2, 9.4, 0, d, BRICK_DARK);
  quad4(out, 'roof', F.P(-w - 0.1, 9.35, d + 0.12), F.P(w + 0.1, 9.35, d + 0.12), F.P(w + 0.1, 11, 0.35), F.P(-w - 0.1, 11, 0.35), COPPER_DARK);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const p = [F.P(s * w, 9.4, d), F.P(s * w, 10.95, 0.35), F.P(s * w, 9.4, 0.35)];
    tri(out, 'brick', ...(s > 0 ? p : [p[0], p[2], p[1]]), BRICK_DARK);
  }
  fbox(out, 'stone', F, -w - 0.12, w + 0.12, -1.2, 1.1, 0, d + 0.14, STONE_DARK);
}

// ---- The brick chapels ---------------------------------------------------------------------------------
/** A chapel: walls, stone foot and cornice, bell roof up to its lantern. */
function chapel(out, detail, { ring, centre, wall, foot = 1.9, deck, neck, color = BRICK, roof = COPPER_DARK, windows = [], corners = true }) {
  walls(out, 'brick', ring, -1.2, wall, color);
  const eave = grow(ring, 0.5);
  const h = deck - wall;
  const layers = pick(
    detail,
    [[wall, 1], [wall + h * 0.8, 0.55]],
    [[wall, 1], [wall + h * 0.4, 0.82], [wall + h * 0.85, 0.5], [deck, neck]],
    [[wall, 1], [wall + h * 0.14, 0.93], [wall + h * 0.45, 0.8], [wall + h * 0.75, 0.6], [wall + h * 0.93, 0.4], [deck, neck]],
    [[wall, 1], [wall + h * 0.07, 0.96], [wall + h * 0.17, 0.9], [wall + h * 0.4, 0.82], [wall + h * 0.62, 0.7], [wall + h * 0.8, 0.55], [wall + h * 0.93, 0.38], [deck, neck]],
  );
  shell(out, 'roof', eave, centre, layers, roof);
  if (detail > 0) fan(out, 'roof', [...eave].reverse().map(([x, z]) => [x, wall, z]), STONE_DARK);
  if (detail < 1) return;
  if (detail > 1) {
    band(out, 'stone', ring, wall - 0.55, wall - 0.02, 0.3, STONE);
    band(out, 'stone', ring, -1.2, foot, 0.14, STONE_DARK);
  }
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (F.length < 1.5) continue;
    const list = windows.filter((w) => w.side === i);
    for (const w of list) {
      if (w.blind) {
        if (detail > 1) pane(out, 'stone', F, arch({ u: F.length * w.at, half: w.half, low: w.low, spring: w.spring, rise: w.half, round: true }, 4), 0.06, STONE);
      } else light(out, F, F.length * w.at, w.low, w.half, w.spring, detail, { round: !w.pointed, lights: 3, trim: STONE });
    }
    if (corners) quoins(out, F, foot, wall - 0.55, detail);
  }
}

/** Which side of a ring faces a direction, and windows on it. */
const facing = (ring, nx, nz) => {
  const r = outwardRing(ring);
  let best = -2,
    side = 0;
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const s = (-(b[1] - a[1]) * nx + (b[0] - a[0]) * nz) / l;
    if (s > best) {
      best = s;
      side = i;
    }
  });
  return side;
};

function chapels(out, detail) {
  const w = (ring, nx, nz, at, low, half, spring, extra = {}) => ({ side: facing(ring, nx / Math.hypot(nx, nz), nz / Math.hypot(nx, nz)), at, low, half, spring, ...extra });
  // North: Lewenhaupt, the wide one with a blind middle bay.
  const a = [[-0.8, -0.8], [-0.8, -12.1], [-12.7, -12.1], [-12.7, -0.8]];
  chapel(out, detail, {
    ring: a, centre: [-6.75, -6.4], wall: 10.1, deck: 14.4, neck: 0.24,
    windows: [w(a, 0, -1, 0.22, 2.7, 0.92, 7.7), w(a, 0, -1, 0.78, 2.7, 0.92, 7.7), w(a, 0, -1, 0.5, 2.7, 1.05, 7.6, { blind: true }), w(a, 1, 0, 0.3, 2.7, 0.92, 7.7)],
  });
  lantern(out, [-6.75, -6.4], 14.2, 18.9, 1.45, detail, { tip: 24, pinnacles: true });
  // North: the chapel west of the portal, its corner cut off.
  const b = [[-17.6, -0.8], [-17.6, -12.1], [-21.6, -12.1], [-24.9, -9.9], [-24.9, -0.8]];
  chapel(out, detail, {
    ring: b, centre: [-21.2, -7], wall: 9.3, deck: 12.9, neck: 0.28,
    windows: [w(b, 0, -1, 0.5, 2.6, 0.88, 6.9), w(b, -0.55, -0.83, 0.5, 2.6, 0.75, 6.9), w(b, -1, 0, 0.75, 2.6, 0.75, 6.9)],
  });
  lantern(out, [-21.2, -7], 12.7, 16.9, 1.35, detail, { tip: 23.2 });
  // Portal between them under a stepped gable.
  portal(out, detail);
  // Low link and the small chapel beside the tower.
  walls(out, 'brick', [[-29.4, -0.8], [-24.6, -0.8], [-24.6, -5.2], [-29.4, -5.2]], -1.2, 6.6, BRICK_DARK);
  quad4(out, 'roof', [-24.8, 6.5, -5.5], [-29.4, 6.5, -5.5], [-29.4, 10.4, -0.5], [-24.8, 10.4, -0.5], COPPER_GREEN);
  if (detail > 1) light(out, facade([-27, -5.2], [-1, 0]), -0.6, 2.4, 0.55, 4.4, detail, { rise: 0.8, lights: 2 });
  const c = [[-28.8, -0.4], [-28.8, -4.9], [-30.7, -6.8], [-33.9, -6.8], [-36, -4.7], [-36, -0.4]];
  chapel(out, detail, {
    ring: c, centre: [-32.4, -3.3], wall: 9.1, deck: 12.9, neck: 0.36, roof: COPPER_GREEN,
    windows: [w(c, 0, -1, 0.5, 2.5, 0.72, 7), w(c, -0.7, -0.7, 0.5, 2.5, 0.6, 7), w(c, 0.7, -0.7, 0.5, 2.5, 0.6, 7)],
  });
  lantern(out, [-32.4, -3.3], 12.7, 17, 1.2, detail, { open: false, onion: true, tip: 20.4, color: rgb('43605e'), cap: COPPER_GREEN, finial: 2 });
  // South, from the choir westwards: Gustavian, Bernadotte, Vasaborg and Torstenson.
  const d = [[9.7, 10], [9.7, 19.5], [11.6, 21.7], [15.1, 21.7], [18, 18.8], [18, 10]];
  chapel(out, detail, {
    ring: d, centre: [13.85, 15.8], wall: 12.1, deck: 15.7, neck: 0.32,
    windows: [w(d, 1, 0, 0.35, 3.2, 0.6, 9), w(d, 1, 0, 0.78, 3.2, 0.6, 9), w(d, 0.7, 0.7, 0.5, 3.2, 0.72, 9), w(d, 0, 1, 0.5, 3.2, 0.85, 9.2), w(d, -0.7, 0.7, 0.5, 3.2, 0.6, 9)],
  });
  lantern(out, [13.85, 15.8], 15.5, 20.4, 1.45, detail, { open: false, onion: true, tip: 26, finial: 3 });
  const f = [[-3.7, 10], [-3.7, 18.9], [-1.3, 21.4], [2.9, 21.4], [5.4, 18.9], [5.4, 10]];
  chapel(out, detail, {
    ring: f, centre: [0.85, 15.6], wall: 11, deck: 14.4, neck: 0.3, color: ORANGE,
    windows: [w(f, 0, 1, 0.27, 4, 0.72, 7.4), w(f, 0, 1, 0.73, 4, 0.72, 7.4), w(f, 0.7, 0.7, 0.5, 4, 0.8, 7.4), w(f, -0.7, 0.7, 0.5, 4, 0.8, 7.4)],
    corners: false,
  });
  lantern(out, [0.85, 15.6], 14.2, 18.6, 1.3, detail, { open: false, onion: true, tip: 23.8, finial: 3 });
  const g = [[-13.9, 10], [-13.9, 18.9], [-12.2, 20.8], [-9.4, 21.1], [-7.5, 19.1], [-7.5, 10]];
  chapel(out, detail, {
    ring: g, centre: [-10.7, 16], wall: 8.6, deck: 11.6, neck: 0.3,
    windows: [w(g, 0, 1, 0.5, 2.4, 0.7, 5.8), w(g, 0.7, 0.7, 0.5, 2.4, 0.6, 5.8), w(g, -0.7, 0.7, 0.5, 2.4, 0.6, 5.8)],
  });
  if (detail > 0) lantern(out, [-10.7, 16], 11.4, 14, 0.95, detail, { open: false, tip: 16.4, finial: 1.6 });
  const h = [[-20.4, 10], [-20.4, 18.8], [-19.3, 20.3], [-17, 20.5], [-15.4, 18.8], [-15.4, 10]];
  chapel(out, detail, {
    ring: h, centre: [-17.9, 16], wall: 8, deck: 10.8, neck: 0.3,
    windows: [w(h, 0, 1, 0.5, 2.4, 0.6, 5.4), w(h, 1, 0.5, 0.5, 2.4, 0.5, 5.4), w(h, -1, 0.5, 0.5, 2.4, 0.5, 5.4)],
  });
  if (detail > 0) lantern(out, [-17.9, 16], 10.6, 13, 0.85, detail, { open: false, tip: 15.4, finial: 1.6 });
}

function portal(out, detail) {
  const z = -11.6,
    x0 = -17.6,
    x1 = -12.7,
    m = (x0 + x1) / 2;
  walls(out, 'brick', [[x0 - 0.2, -0.8], [x1 + 0.2, -0.8], [x1 + 0.2, z], [x0 - 0.2, z]], -1.2, 8.4, BRICK_PORTAL);
  const F = facade([m, z], [-1, 0]);
  const steps = [[2.45, 8.4], [2.45, 9.2], [1.75, 9.2], [1.75, 10], [1.1, 10], [1.1, 10.8], [0.5, 10.8], [0.5, 11.5]];
  let low = 8.4;
  for (let i = 1; i < steps.length; i += 2) {
    const [u, y] = steps[i];
    fbox(out, 'brick', F, -u, u, low - 0.02, y, -0.7, 0, BRICK_PORTAL);
    if (detail > 1) fbox(out, 'roof', F, -u - 0.06, u + 0.06, y, y + 0.1, -0.76, 0.06, COPPER_DARK);
    low = y;
  }
  quad4(out, 'roof', [x0, 8.3, z + 0.6], [m, 10.9, z + 0.6], [m, 10.9, -0.5], [x0, 8.3, -0.5], COPPER);
  quad4(out, 'roof', [m, 10.9, z + 0.6], [x1, 8.3, z + 0.6], [x1, 8.3, -0.5], [m, 10.9, -0.5], COPPER);
  const steps2 = pick(detail, 1, 1, 3, 5);
  const leaf = arch({ half: 1.2, low: -0.2, spring: 1.9, rise: 2 }, steps2);
  pane(out, 'door', F, leaf, detail < 2 ? 0.13 : 0.05, DOOR);
  if (detail < 2) return;
  for (let k = 0; k < 2; k++) {
    const p = arch({ half: 1.2 + k * 0.28, low: -0.2, spring: 1.9, rise: 2 + k * 0.33 }, steps2),
      q = arch({ half: 1.48 + k * 0.28, low: -0.2, spring: 1.9, rise: 2.33 + k * 0.33 }, steps2);
    reveal(out, 'brick', F, q, p, 0.16 + k * 0.1, 0.16 + k * 0.1, k ? BRICK_PALE : BRICK_DARK);
    if (detail === 3)
      for (let i = 0; i + 1 < q.length; i++)
        quad4(out, 'brick', F.P(...q[i], 0), F.P(...q[i], 0.16 + k * 0.1), F.P(...q[i + 1], 0.16 + k * 0.1), F.P(...q[i + 1], 0), BRICK_PALE);
  }
  // Cross in the gable, and the gilded one on its top.
  const tip = F.P(0, 0, -0.35);
  abox(out, 'gold', [tip[0] - 0.07, 11.5, tip[2] - 0.07], [tip[0] + 0.07, 13.4, tip[2] + 0.07], GOLD, { bottom: false });
  abox(out, 'gold', [tip[0] - 0.55, 12.5, tip[2] - 0.07], [tip[0] + 0.55, 12.68, tip[2] + 0.07], GOLD);
  flat(out, 'stone', F, -0.12, 0.12, 8.3, 10.6, 0.06, STONE_DARK);
  flat(out, 'stone', F, -0.6, 0.6, 9.5, 9.74, 0.06, STONE_DARK);
}

// ---- The Caroline mausoleum -----------------------------------------------------------------------------
const CAR = [[5.5, -0.5], [5.5, -9.7], [8.3, -12.3], [15.7, -12.3], [18.3, -9.7], [18.3, -0.5]];
const CC = [11.9, -5.9];

function caroline(out, detail) {
  const plinth = CAR,
    core = grow(CAR, -0.85);
  // The ring stays open towards the choir, so its south side runs into the brick wall.
  walls(out, 'stone', plinth, -1.2, 3.4, GREY);
  extrude(out, 'stone', plinth, 3.2, 3.4, GREY_PALE, { bottom: true });
  if (detail > 0) walls(out, 'stone', core, 3.4, 9.75, GREY);
  const ent = grow(CAR, -0.05);
  walls(out, 'stone', detail > 0 ? ent : core, detail > 0 ? 9.7 : 3.4, 11.45, GREY_PALE);
  extrude(out, 'stone', grow(CAR, 0.55), 11.4, 11.85, GREY_PALE, { bottom: true });
  if (detail > 0) fan(out, 'stone', [...outwardRing(ent)].reverse().map(([x, z]) => [x, 9.7, z]), GREY_DARK);
  const attic = grow(CAR, -0.7);
  walls(out, 'stone', attic, 11.8, 14.5, GREY);
  if (detail > 0) extrude(out, 'stone', grow(CAR, -0.45), 14.3, 14.65, GREY_PALE, { bottom: true });
  // Dome over a full octagon, dark copper with a gilded roll at its foot.
  const oct = [[5.9, -2.7], [5.9, -9.3], [8.6, -11.9], [15.4, -11.9], [17.9, -9.3], [17.9, -2.7], [15.4, 0.1], [8.6, 0.1]];
  const dome = pick(
    detail,
    [[14.6, 0.98], [17.6, 0.8], [20.9, 0.24]],
    [[14.6, 0.98], [16.4, 0.92], [18.6, 0.7], [20.9, 0.24]],
    [[14.6, 0.98], [15.9, 0.95], [17.4, 0.85], [18.9, 0.67], [20.1, 0.45], [20.9, 0.22]],
    [[14.6, 0.98], [15.5, 0.97], [16.5, 0.92], [17.5, 0.84], [18.5, 0.73], [19.4, 0.59], [20.2, 0.42], [20.9, 0.22]],
  );
  shell(out, 'roof', oct, CC, dome, DOME);
  if (detail > 1) {
    band(out, 'gold', grow(oct, -0.05), 14.65, 15, 0.26, GOLD);
    const at = (i, [y, s]) => [CC[0] + (oct[i][0] - CC[0]) * s, y + 0.05, CC[1] + (oct[i][1] - CC[1]) * s];
    if (detail === 3)
      for (let i = 0; i < 8; i++)
        for (let k = 0; k + 1 < dome.length; k++) beam(out, 'roof', at(i, dome[k]), at(i, dome[k + 1]), 0.34, 0.2, COPPER_DARK);
  }
  // Lantern, gilded garlands and the royal crown.
  const L = (layers, slot, color, n = pick(detail, 4, 6, 8, 12)) => lathe(out, slot, CC, layers.map(([y, r]) => [y, r, r]), n, color, { capBottom: true });
  L([[20.7, 1.55], [21.4, 1.25], [21.9, 0.95]], 'gold', GOLD);
  L([[21.9, 0.85], [23, 0.8]], 'iron', IRON);
  L(detail < 2 ? [[23, 1.05], [24.4, 0.3]] : [[23, 1.05], [23.4, 1.05], [23.8, 0.92], [24.2, 0.6], [24.5, 0.2]], 'gold', GOLD);
  if (detail > 1) sphere(out, 'gold', [CC[0], 24.7, CC[1]], [0.2, 0.26, 0.2], GOLD, 6, 4);
  if (detail === 0) return;

  // The two show fronts, north and east: paired columns, an arched window, attic with a round light.
  const fronts = [facade([12, -11.45], [-1, 0]), facade([17.45, -4.7], [0, -1])];
  fronts.forEach((F, k) => {
    light(out, F, 0, 4.4, 1.08, 7.6, detail, { round: true, trim: GREY_PALE, lights: 5 });
    if (detail === 1) return;
    for (const u of [-3.15, -1.95, 1.95, 3.15]) {
      const p = F.P(u, 0, 0.42);
      const n = detail === 3 ? 12 : 8;
      const col = detail === 3 ? [[3.9, 0.46], [6, 0.45], [9.15, 0.38]] : [[3.9, 0.46], [9.15, 0.38]];
      lathe(out, 'stone', [p[0], p[2]], col.map(([y, r]) => [y, r, r]), n, GREY_PALE, { capTop: false });
      fbox(out, 'stone', F, u - 0.58, u + 0.58, 3.38, 3.92, 0, 0.96, GREY);
      fbox(out, 'stone', F, u - 0.55, u + 0.55, 9.15, 9.72, 0, 0.95, GREY_PALE, { bottom: true });
    }
    // Entablature and attic stand forward over the column pairs.
    for (const s of [-1, 1]) {
      fbox(out, 'stone', F, s * 2.55 - 1.3, s * 2.55 + 1.3, 9.7, 11.45, 0.6, 1.08, GREY, { bottom: true });
      fbox(out, 'stone', F, s * 2.6 - 0.8, s * 2.6 + 0.8, 11.85, 14.3, 0, 0.45, GREY_PALE);
      const v = F.P(s * 2.6, 0, 0.1);
      lathe(out, 'stone', [v[0], v[2]], [[14.65, 0.2, 0.2], [14.9, 0.42, 0.42], [15.5, 0.36, 0.36], [15.75, 0.16, 0.16], [16, 0.05, 0.05]], detail === 3 ? 8 : 5, GREY_PALE);
    }
    const n = detail === 3 ? 14 : 8;
    const disc = (r, d) => Array.from({ length: n }, (_, i) => F.P(r * Math.cos((2 * Math.PI * i) / n), 13 + r * Math.sin((2 * Math.PI * i) / n), d));
    fan(out, 'gold', disc(0.86, 0.22), GOLD);
    fan(out, 'glass', disc(0.7, 0.28), GLASS);
    fbox(out, 'stone', F, -0.9, 0.9, 1.5, 2.6, 0.8, 1, GREY_PALE);
    flat(out, 'door', F, -0.6, 0.6, 1.65, 2.45, 1.06, DARK);
    // Gilded star on the dome's face.
    const s0 = k ? [17.9, -6] : [12, -11.9];
    const on = (t, u) => {
      const [y, q] = [16.2 + t * 2.9, 0.935 - t * 0.265];
      const z = [CC[0] + (s0[0] - CC[0]) * q, CC[1] + (s0[1] - CC[1]) * q];
      return k ? [z[0] + 0.22, y + 0.1, z[1] - u] : [z[0] - u, y + 0.1, z[1] - 0.22];
    };
    const spikes = 8;
    for (let i = 0; i < spikes; i++) {
      const a = (2 * Math.PI * i) / spikes,
        r = i % 2 ? 0.75 : 1.3;
      const q = (ang, rad) => on(0.5 + (rad * Math.sin(ang)) / 3.4, rad * Math.cos(ang));
      quad4(out, 'gold', on(0.5, 0), q(a - 0.3, 0.32), q(a, r), q(a + 0.3, 0.32), GOLD);
    }
  });
  if (detail === 1) return;
  // Marble trophy with crown and arms breaking through the attic on the north.
  const F = fronts[0];
  const place = (u, y, a, b, c = 0.45) => sphere(out, 'stone', F.P(u, y, c), [a, b, 0.42], MARBLE, detail === 3 ? 10 : 6, detail === 3 ? 6 : 4);
  place(0, 14.7, 0.85, 1.25);
  // Draped banners either side of the shield, each a broad slab widening outwards.
  for (const s of [-1, 1])
    for (const [deg, reach, half, depth] of [[34, 2.2, 0.5, 0.32], [64, 2.3, 0.55, 0.44], [98, 1.7, 0.45, 0.36]]) {
      const t = (deg * Math.PI) / 180,
        [ux, uy] = [s * Math.sin(t), Math.cos(t)];
      const at = (r, w, d) => F.P(ux * r - uy * w * s, 14.5 + uy * r + Math.abs(ux) * w, d);
      const outline = [[0.3, -0.25], [reach, -half], [reach + 0.2, 0], [reach, half], [0.3, 0.25]],
        rim = s > 0 ? outline : outline.toReversed();
      const front = rim.map(([r, w]) => at(r, w, depth + 0.2)),
        back = rim.map(([r, w]) => at(r, w, depth - 0.25));
      fan(out, 'stone', front, MARBLE);
      for (let i = 0; i < rim.length; i++) {
        const j = (i + 1) % rim.length;
        quad4(out, 'stone', back[i], back[j], front[j], front[i], GREY_PALE);
      }
    }
  const top = F.P(0, 0, 0.5);
  lathe(out, 'stone', [top[0], top[2]], [[15.9, 0.42, 0.34], [16.3, 0.62, 0.45], [16.7, 0.5, 0.36], [16.95, 0.12, 0.12]], detail === 3 ? 8 : 5, MARBLE, { capBottom: true });
  if (detail === 3) for (const s of [-1, 1]) place(s * 1.05, 13.2, 0.42, 0.6);
  // Relief panels on the cut corners and the west side.
  const r = outwardRing(core);
  for (let i = 0; i < r.length; i++) {
    const G = wallFace(r[i], r[(i + 1) % r.length]);
    if (G.length > 4.5) continue;
    fbox(out, 'stone', G, G.length * 0.28, G.length * 0.72, 4.3, 9, 0, 0.18, GREY_PALE);
    for (const u of [0.35, G.length - 0.35]) {
      const p = G.P(u, 0, 0.42);
      lathe(out, 'stone', [p[0], p[2]], [[3.4, 0.46, 0.46], [9.72, 0.38, 0.38]], detail === 3 ? 12 : 8, GREY_PALE, { capTop: false });
    }
  }
}

// ---- West tower -----------------------------------------------------------------------------------------
const TC = [-35.5, 4.1];
const square = (h) => [[TC[0] - h, TC[1] - h], [TC[0] + h, TC[1] - h], [TC[0] + h, TC[1] + h], [TC[0] - h, TC[1] + h]];
const SIDES = [
  { along: [-1, 0], at: (h) => [TC[0], TC[1] - h], name: 'north' },
  { along: [0, -1], at: (h) => [TC[0] + h, TC[1]], name: 'east' },
  { along: [1, 0], at: (h) => [TC[0], TC[1] + h], name: 'south' },
  { along: [0, 1], at: (h) => [TC[0] - h, TC[1]], name: 'west' },
];

function tower(out, detail) {
  const LOW = 28.4,
    CORNICE = 33.6,
    TOP = 47.3;
  walls(out, 'brick', square(4.45), -1.2, CORNICE + 0.1, BRICK);
  walls(out, 'brick', square(4.15), CORNICE, TOP, BRICK_PALE);
  extrude(out, 'stone', square(4.95), CORNICE - 0.1, CORNICE + 0.75, OCHRE, { bottom: true });
  // Corner buttresses with copper set-offs.
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const box = (r, w, y0, y1) => {
      const x = [TC[0] + sx * (r - w), TC[0] + sx * r].sort((p, q) => p - q),
        z = [TC[1] + sz * (r - w), TC[1] + sz * r].sort((p, q) => p - q);
      abox(out, 'brick', [x[0], y0, z[0]], [x[1], y1, z[1]], BRICK_DARK, { bottom: false });
      return [[x[0], z[0]], [x[1], z[0]], [x[1], z[1]], [x[0], z[1]]];
    };
    if (detail > 0) box(5.45, 3.4, -1.2, 14);
    const ring = box(5.12, 3, detail === 0 ? -1.2 : 13.9, LOW);
    if (detail > 0) {
      const c = [TC[0] + sx * 3.6, TC[1] + sz * 3.6];
      shell(out, 'roof', grow(ring, 0.12), c, [[LOW, 1], [LOW + 0.9, 0.5]], COPPER_GREEN);
      const low = grow([[c[0] - 1.7, c[1] - 1.7], [c[0] + 1.7, c[1] - 1.7], [c[0] + 1.7, c[1] + 1.7], [c[0] - 1.7, c[1] + 1.7]], 0.25);
      if (detail > 1) shell(out, 'roof', low, c, [[14, 1], [14.6, 0.84]], COPPER_GREEN, { cap: false });
    }
    // Octagonal corner turrets of the bell storey and their iron needles.
    const p = [TC[0] + sx * 3.75, TC[1] + sz * 3.75];
    const n = pick(detail, 4, 6, 8, 8),
      rot = detail === 0 ? Math.PI / 4 : Math.PI / 8;
    lathe(out, 'brick', p, [[CORNICE + 0.7, 0.98, 0.98], [50, 0.92, 0.92]], n, BRICK, { rotation: rot, capTop: false });
    lathe(out, 'iron', p, [[49.9, 1.12, 1.12], [50.4, 1.12, 1.12], [50.5, 0.72, 0.72], [57.6, 0.08, 0.08]].slice(detail === 0 ? 2 : 0), n, IRON, { rotation: rot, capBottom: detail > 0, capTop: false });
    if (detail > 1) {
      abox(out, 'gold', [p[0] - 0.07, 57.4, p[1] - 0.07], [p[0] + 0.07, 59.1, p[1] + 0.07], GOLD, { bottom: false });
      sphere(out, 'gold', [p[0], 59.2, p[1]], [0.26, 0.26, 0.26], GOLD, 5, 3);
    }
    if (detail === 3)
      for (let k = 0; k < 9; k++)
        for (let i = 0; i < 4; i++) {
          const y = 51 + k * 0.72,
            r = 0.72 - (0.64 * (y - 50.5)) / 7.1 + 0.06,
            a = rot + (i * Math.PI) / 2;
          abox(out, 'iron', [p[0] + r * Math.cos(a) - 0.08, y, p[1] + r * Math.sin(a) - 0.08], [p[0] + r * Math.cos(a) + 0.08, y + 0.2, p[1] + r * Math.sin(a) + 0.08], IRON_PALE);
        }
  }
  for (const { along, at, name } of SIDES) {
    const F = facade(at(4.45), along),
      G = facade(at(4.15), along);
    // Great traceried light of the bell storey.
    light(out, G, 0, CORNICE + 1, 1.4, 40.6, detail, { rise: 3.4, lights: 3, trim: BRICK_DARK, slot: 'brick' });
    if (detail > 0) {
      const n = pick(detail, 0, 8, 12, 16);
      const disc = (r, d) => Array.from({ length: n }, (_, i) => F.P(r * Math.cos((2 * Math.PI * i) / n), 30.6 + r * Math.sin((2 * Math.PI * i) / n), d));
      fan(out, 'iron', disc(1.4, 0.16), IRON);
      if (detail > 1) {
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * i) / 6;
          strip(out, 'gold', F, [0.95 * Math.cos(a), 30.6 + 0.95 * Math.sin(a)], [1.22 * Math.cos(a), 30.6 + 1.22 * Math.sin(a)], 0.23, 0.12, GOLD);
        }
        strip(out, 'gold', F, [0, 30.6], [0.1, 31.7], 0.24, 0.12, GOLD);
        strip(out, 'gold', F, [0, 30.6], [0.55, 31], 0.24, 0.14, GOLD);
      }
    }
    if (detail < 2) continue;
    // Blind crosses beside the clock and up by the parapet.
    for (const s of [-1, 1]) {
      flat(out, 'stone', F, s * 2.9 - 0.14, s * 2.9 + 0.14, 29.4, 32, 0.07, STONE_DARK);
      flat(out, 'stone', F, s * 2.9 - 0.7, s * 2.9 + 0.7, 30.8, 31.08, 0.07, STONE_DARK);
      flat(out, 'stone', G, s * 2.1 - 0.12, s * 2.1 + 0.12, 43.4, 44.8, 0.07, STONE_DARK);
      flat(out, 'stone', G, s * 2.1 - 0.7, s * 2.1 + 0.7, 43.98, 44.22, 0.07, STONE_DARK);
    }
    // Ochre corbels and the lights under them.
    const m = detail === 3 ? 5 : 3;
    for (let i = 0; i < m; i++) {
      const u = -1.75 + (3.5 * i) / (m - 1);
      if (Math.abs(u) < 2) fbox(out, 'stone', F, u - 0.17, u + 0.17, 26.6, 27.7, 0, 0.3, OCHRE, { bottom: true });
    }
    flat(out, 'stone', F, -2.1, 2.1, 27.7, 28, 0.3, OCHRE);
    light(out, F, 0, 22.8, 0.52, 25.2, detail, { rise: 0.75, lights: 2, trim: BRICK_DARK, slot: 'brick' });
    for (const s of [-1, 1]) pane(out, 'stone', F, arch({ u: s * 1.55, half: 0.27, low: 22.8, spring: 25.4, rise: 0.5 }, 2), 0.06, STONE_DARK);
    // Frieze of little arches under the iron parapet.
    fbox(out, 'brick', G, -3, 3, 46.1, TOP - 0.1, 0, 0.22, BRICK_DARK, { bottom: true });
    if (detail === 3)
      for (let i = 0; i < 10; i++) flat(out, 'stone', G, -2.75 + i * 0.6, -2.4 + i * 0.6, 46.2, 46.8, 0.28, STONE_DARK);
    if (name === 'west') {
      const door = arch({ half: 1.3, low: -0.4, spring: 2.6, rise: 2 }, 4);
      pane(out, 'door', F, door, 0.05, DOOR);
      reveal(out, 'brick', F, arch({ half: 1.75, low: -0.4, spring: 2.6, rise: 2.6 }, 4), door, 0.2, 0.2, BRICK_PALE);
      light(out, F, 0, 9, 1, 13.4, detail, { rise: 1.8 });
    }
    // Railing.
    const rail = facade(at(4.05), along);
    fbox(out, 'iron', rail, -2.9, 2.9, TOP + 1.05, TOP + 1.22, -0.07, 0.07, IRON, { bottom: true });
    const posts = detail === 3 ? 20 : 8;
    for (let i = 0; i <= posts; i++) fbox(out, 'iron', rail, -2.9 + (5.8 * i) / posts - 0.07, -2.9 + (5.8 * i) / posts + 0.07, TOP, TOP + 1.05, -0.06, 0.06, IRON);
  }
  extrude(out, 'roof', square(4.2), TOP - 0.1, TOP + 0.05, IRON_PALE, { bottom: false });
  spire(out, TOP, detail);
}

/** The cast-iron spire: three open arcades, then an eight-sided lattice of lozenges to the ball and cross. */
function spire(out, y0, detail) {
  const BALL = 85.8;
  const R = (y) => (y < 67 ? 3.35 - ((y - y0) / 19.7) * 1.2 : 0.24 + ((BALL - y) / (BALL - 67)) * 1.91);
  const at = (i, y, r = R(y)) => {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    return [TC[0] + r * Math.cos(a), y, TC[1] + r * Math.sin(a)];
  };
  const finish = () => {
    lathe(out, 'gold', TC, [[BALL - 0.3, 0.2, 0.2], [BALL + 0.2, 0.42, 0.42], [BALL + 0.7, 0.36, 0.36], [BALL + 1, 0.08, 0.08]], detail === 3 ? 8 : 4, GOLD);
    abox(out, 'gold', [TC[0] - 0.08, BALL + 0.9, TC[1] - 0.08], [TC[0] + 0.08, 89.3, TC[1] + 0.08], GOLD, { bottom: false });
    if (detail > 0) abox(out, 'gold', [TC[0] - 0.08, 87.9, TC[1] - 0.75], [TC[0] + 0.08, 88.1, TC[1] + 0.75], GOLD);
  };
  finish();
  if (detail < 2) {
    const ys = detail === 0 ? [y0 - 0.1, 67, BALL] : [y0 - 0.1, 57.8, 67, 76, BALL];
    const n = detail === 0 ? 4 : 8;
    lathe(out, 'iron', TC, ys.map((y) => [y, R(y), R(y)]), n, IRON_PALE, { rotation: n === 4 ? Math.PI / 4 : Math.PI / 8 });
    if (detail === 1)
      // Lozenges as paler sky-coloured patches, so the needle still reads as open from afar.
      for (let k = 0; k < 6; k++) {
        const a = 67.4 + k * 2.7,
          b = a + 2.3;
        for (let i = 0; i < 8; i++) {
          const m = (y) => at(i, y, R(y) * 1.03).map((v, j) => (v + at(i + 1, y, R(y) * 1.03)[j]) / 2);
          const p = at(i, (a + b) / 2, R((a + b) / 2) * 1.03),
            q = at(i + 1, (a + b) / 2, R((a + b) / 2) * 1.03);
          const mix = (t) => p.map((v, j) => v + (q[j] - v) * t);
          quad4(out, 'gold', m(a), mix(0.22), m(b), mix(0.78), rgb('8e9aa6'));
        }
      }
    return;
  }
  // Both sides of a flat iron plate given in face coordinates s (across) and t (up).
  const plate = (i, a, b, points, color = IRON) => {
    const p = points.map(([s, t]) => {
      const y = a + (b - a) * t,
        l = at(i, y),
        r = at(i + 1, y);
      return l.map((v, j) => v + (r[j] - v) * s);
    });
    fan(out, 'iron', p, color);
    fan(out, 'iron', [...p].reverse(), color);
  };
  const tiers = [y0, 58, 62.7, 67];
  const steps = detail === 3 ? 4 : 2;
  for (let k = 0; k < 3; k++) {
    const a = tiers[k],
      b = tiers[k + 1];
    const head = pointedArch(0.36, 0.3, steps).map(([s, t]) => [0.5 + s, 0.62 + t]);
    for (let i = 0; i < 8; i++) {
      plate(i, a, b, [[0, 0], [0.14, 0], [0.14, 1], [0, 1]]);
      plate(i, a, b, [[0.86, 0], [1, 0], [1, 1], [0.86, 1]]);
      for (let j = 0; j + 1 < head.length; j++) plate(i, a, b, [head[j], head[j + 1], [head[j + 1][0], 1], [head[j][0], 1]], IRON_PALE);
      plate(i, a, b, [[0.46, 0], [0.54, 0], [0.54, 0.84], [0.46, 0.84]], IRON_PALE);
      for (const t of [0.02, 0.3, 0.6]) plate(i, a, b, [[0.14, t], [0.86, t], [0.86, t + 0.06], [0.14, t + 0.06]], IRON_PALE);
      if (detail === 3) {
        plate(i, a, b, [[0.14, 0.36], [0.2, 0.36], [0.46, 0.6], [0.4, 0.6]]);
        plate(i, a, b, [[0.8, 0.36], [0.86, 0.36], [0.6, 0.6], [0.54, 0.6]]);
      }
    }
    lathe(out, 'iron', TC, [[b - 0.18, R(b) + 0.16, R(b) + 0.16], [b + 0.14, R(b) + 0.16, R(b) + 0.16]], 8, IRON_PALE, { rotation: Math.PI / 8, capBottom: true });
  }
  // The stair in its middle keeps the arcades dark.
  lathe(out, 'iron', TC, [[y0, 0.9, 0.9], [67, 0.55, 0.55]], 6, IRON, { capTop: false });
  const rows = detail === 3 ? 14 : 8;
  const level = (k) => 67.1 + (BALL - 67.3) * (1 - (1 - k / rows) ** 2 * 0.35 - (1 - k / rows) * 0.65);
  for (let k = 0; k < rows; k++) {
    const a = level(k),
      b = level(k + 1);
    for (let i = 0; i < 8; i++) {
      if (k > rows - 3) {
        plate(i, a, b, [[0, 0], [1, 0], [1, 1], [0, 1]]);
        continue;
      }
      const l = 0.2,
        r = 0.8,
        lo = 0.07,
        hi = 0.93;
      plate(i, a, b, [[0, 0], [0.5, 0], [0.5, lo], [l, 0.5], [0, 0.5]]);
      plate(i, a, b, [[0.5, 0], [1, 0], [1, 0.5], [r, 0.5], [0.5, lo]]);
      plate(i, a, b, [[1, 0.5], [1, 1], [0.5, 1], [0.5, hi], [r, 0.5]]);
      plate(i, a, b, [[0.5, 1], [0, 1], [0, 0.5], [l, 0.5], [0.5, hi]]);
    }
    if (detail === 3)
      for (let i = 0; i < 8; i++) {
        const p = at(i, a + 0.1, R(a) + 0.12);
        abox(out, 'iron', [p[0] - 0.12, p[1], p[2] - 0.12], [p[0] + 0.12, p[1] + 0.3, p[2] + 0.12], IRON_PALE);
      }
  }
  if (detail === 3)
    // Little iron fliers from the corner turrets to the spire's foot.
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = [TC[0] + sx * 3.3, 49.4, TC[1] + sz * 3.3],
        q = [TC[0] + sx * 2.75, 50.6, TC[1] + sz * 2.75],
        r = [TC[0] + sx * 1.9, 53, TC[1] + sz * 1.9];
      beam(out, 'iron', p, q, 0.18, 0.25, IRON);
      beam(out, 'iron', q, r, 0.18, 0.25, IRON);
    }
}

function draw(out, detail) {
  nave(out, detail);
  chapels(out, detail);
  caroline(out, detail);
  tower(out, detail);
  // Fleche where the choir roof meets the ridge.
  lantern(out, [END, RZ], 20.6, 27.8, 1.35, detail, { tip: 36.4, finial: 2.6, sill: 0.56 });
}

export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};

const wrap = (level, maxTriangles) =>
  layered(outward(level, { maxTriangles }), { over: ['stone', 'roof', 'iron', 'gold', 'glass', 'door'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
