/**
 * Ponte Sant'Angelo, Rome: Hadrian's bridge to his tomb (134 AD), five round arches of pale travertine between the
 * Lungotevere and Castel Sant'Angelo. The three middle arches are Roman, the two at the ends date from the embankment
 * works of 1892-94. Every pier stands on a stone platform, with a half-round turret and a pilaster over it that carries one
 * of Bernini's ten marble angels; Saints Peter and Paul guard the south entrance. Between them runs a parapet of stone
 * posts and iron lattice, and flights of steps go down the quay walls at all four corners.
 *
 * Frame (footprint.json): the bridge's middle at the origin, +X along it to the castle (north), +Z upstream (east),
 * -Z downstream. Y = 0 is the river's summer level on the real site; the engine draws its water 2.8 m higher, so the
 * platforms are drawn up to that level. Plan from the map, heights scaled from photographs on the 18.4 m arches.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_travertine', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.72 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  iron: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.3 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('dfd4be'),
  LIGHT = rgb('e7decc'),
  STAIN = rgb('a89e8c'),
  SOFFIT = rgb('b0a591'),
  TURRET = rgb('d3c8b2'),
  SLAB = rgb('a59b88'),
  QUAY = rgb('c8bba2'),
  MARBLE = rgb('e6e2d8'),
  FOLD = rgb('cfcabf'),
  SETTS = rgb('75726e'),
  WALK = rgb('aea89d'),
  GRILLE = rgb('8c877d'),
  IRON = rgb('2d3032'),
  LANTERN = rgb('e9e4d2');

const PITCH = 25.4,
  ARCHES = [-2, -1, 0, 1, 2].map((i) => i * PITCH),
  PIERS = [-1.5, -0.5, 0.5, 1.5].map((i) => i * PITCH),
  HEADS = [-61.9, 61.9],
  R = 9.2, // half the span
  SPRING = 1.1,
  LOW = -1.5,
  FACE = 4.55, // half the width of the walls
  BAND = [11.65, 12.5], // the ledge under the parapet
  DECK = 12.4,
  RAIL = 13.95,
  PLINTH = 15.95, // top of the pedestals
  END = 63,
  BACK = 68.4, // the paving behind the quay walls
  QX = 62.4, // the front of the steps
  QB = 64.6, // the quay wall behind them
  QZ = 31, // how far the quay walls run each way
  BANK = 5; // the lower quay, which passes under the end arches
/** Downstream (faces -Z, u = -x) and upstream (faces +Z, u = x). */
const SIDES = [
  { s: -1, F: facade([0, -FACE], [-1, 0]), tips: [14.6, 12.3, 12.3, 15.2] },
  { s: 1, F: facade([0, FACE], [1, 0]), tips: [10.8, 11.2, 12, 11.5] },
];

let fine = false;
const pick = (detail, ...values) => values[detail];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
const dice = (i) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
/** A flat polygon that looks towards dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** A box given by any two corners. */
function box(out, slot, a, b, color, bottom = false) {
  abox(out, slot, a.map((v, i) => Math.min(v, b[i])), a.map((v, i) => Math.max(v, b[i])), color, { bottom });
}
const flat = (out, slot, F, u0, u1, y0, y1, d, color) => quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** The front of one bay of the bridge round its arch. */
function bay(out, F, c, u0, u1, steps, color) {
  const head = roundArch(R, steps).map(([x, y]) => [c + x, SPRING + y]);
  flat(out, 'stone', F, u0, c - R, LOW, BAND[0], 0, color);
  flat(out, 'stone', F, c + R, u1, LOW, BAND[0], 0, color);
  for (let i = 0; i < steps; i++) {
    const [a, b] = [head[i], head[i + 1]];
    quad4(out, 'stone', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], BAND[0], 0), F.P(a[0], BAND[0], 0), color);
  }
}
/** An arched ring on the front, w thick, standing d proud. */
function ring(out, F, c, half, w, steps, d, color) {
  const a = roundArch(half, steps),
    b = roundArch(half + w, steps);
  for (let i = 0; i < steps; i++) {
    const tone = fine ? shade(color, 0.94 + dice(i + c + half) * 0.1) : color;
    const p = [a[i], a[i + 1], b[i + 1], b[i]].map(([x, y]) => F.P(c + x, SPRING + y, d));
    facing(out, 'trim', p, [F.normal[0], 0, F.normal[1]], tone);
    if (w > 1) continue; // one flat ring from afar
    const e = [F.P(c + b[i][0], SPRING + b[i][1], -0.05), F.P(c + b[i + 1][0], SPRING + b[i + 1][1], -0.05)];
    facing(out, 'trim', [e[0], e[1], p[2], p[3]], [0, 1, 0], tone);
  }
}

function arches(out, detail) {
  const steps = pick(detail, 6, 10, 16, 24),
    rows = pick(detail, 1, 1, 1, 6);
  for (const { F } of SIDES)
    for (const c of ARCHES) {
      const u0 = c === ARCHES[0] ? -END : c - PITCH / 2,
        u1 = c === ARCHES[4] ? END : c + PITCH / 2;
      bay(out, F, c, u0, u1, steps, STONE);
      if (detail === 0) continue;
      ring(out, F, c, R, detail > 1 ? 0.95 : 1.4, steps, 0.14, LIGHT);
      if (detail > 1) ring(out, F, c, R + 0.95, 0.42, steps, 0.28, LIGHT);
    }
  for (const c of ARCHES) {
    const line = [[-R, LOW], ...roundArch(R, steps).map(([x, y]) => [x, SPRING + y]), [R, LOW]];
    for (let i = 0; i + 1 < line.length; i++)
      for (let j = 0; j < rows; j++) {
        const [a, b] = [line[i], line[i + 1]],
          w = FACE + (detail > 1 ? 0.14 : 0),
          z0 = -w + (2 * w * j) / rows,
          z1 = -w + (2 * w * (j + 1)) / rows;
        const tone = fine ? shade(SOFFIT, 0.88 + dice(i * 7 + j * 3 + c) * 0.22) : SOFFIT;
        facing(out, 'stone', [[c + a[0], a[1], z0], [c + b[0], b[1], z0], [c + b[0], b[1], z1], [c + a[0], a[1], z1]], [-(a[0] + b[0]), 2 * SPRING - a[1] - b[1] - 0.01, 0], tone);
      }
  }
  if (detail < 3) return;
  // rain has drawn dark streaks down from the ledge
  let k = 0;
  for (const { F } of SIDES)
    for (const p of [...PIERS, ...HEADS])
      for (const e of [-1, 1])
        for (let i = 0; i < 4; i++) {
          k++;
          const u = p + e * (2.25 + i * 0.75 + dice(k) * 0.2),
            w = 0.15 + dice(k + 50) * 0.3,
            foot = 6.2 + i * 1.1 + dice(k + 90) * 2.6;
          if (Math.abs(u) + w > END) continue;
          tri(out, 'stone', F.P(u + w * dice(k + 31), foot, 0.06), F.P(u + w * 1.4, BAND[0] - 0.05, 0.06), F.P(u, BAND[0] - 0.05, 0.06), shade(STAIN, 1.06 + dice(k + 7) * 0.17));
        }
}

/** The stone platform of a pier, cut square downstream and pointed upstream. */
function platforms(out, detail) {
  const top = 3.4;
  if (detail === 0) {
    PIERS.forEach((x, i) => box(out, 'base', [x - 4.1, LOW, -SIDES[0].tips[i]], [x + 4.1, top, SIDES[1].tips[i] - 2.5], SLAB));
    return;
  }
  PIERS.forEach((x, i) => {
    const [d, u] = [SIDES[0].tips[i], SIDES[1].tips[i]],
      w = 4.15;
    const plan = [[x - w, -d], [x + w * 0.92, -d + 0.4], [x + w, u - 5], [x, u], [x - w, u - 5]];
    const y = fine ? top - 0.22 : top;
    for (let k = 0; k < plan.length; k++) {
      const a = plan[k],
        b = plan[(k + 1) % plan.length];
      facing(out, 'base', [[a[0], LOW, a[1]], [b[0], LOW, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], [b[1] - a[1], 0, a[0] - b[0]], SLAB);
    }
    facing(out, 'base', plan.map(([a, b]) => [a, y, b]), [0, 1, 0], SLAB);
    if (!fine) return;
    // worn slabs on top
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 3; c++) {
        const k = i * 40 + r * 5 + c;
        if (dice(k) < 0.12) continue;
        const z0 = -d + 0.5 + (r * (d - 7.6)) / 4,
          z1 = z0 + (d - 7.6) / 4 - 0.12,
          x0 = x - w + 0.15 + c * 2.6;
        box(out, 'base', [x0, y - 0.05, z0], [x0 + 2.45, top - dice(k + 3) * 0.14, z1], shade(SLAB, 0.92 + dice(k + 9) * 0.25));
      }
    for (const e of [-1, 1]) box(out, 'base', [x + e * 3.45, y - 0.05, -FACE - 1.4], [x + e * (w - 0.12), top - 0.05, FACE + 1.4], shade(SLAB, 1.06));
  });
}

/** Half-round turret, pilaster and parapet block of one pier; the ends have no turret. */
function buttress(out, detail, F, u, turret) {
  if (detail === 0) {
    const w = 2;
    flat(out, 'stone', F, u - w, u + w, LOW, RAIL, 1.6, STONE);
    for (const e of [-1, 1]) facing(out, 'stone', [F.P(u + e * w, LOW, 0), F.P(u + e * w, LOW, 1.6), F.P(u + e * w, RAIL, 1.6), F.P(u + e * w, RAIL, 0)], less(F.P(u + e, 0, 0), F.P(u, 0, 0)), STONE);
    facing(out, 'stone', [F.P(u - w, RAIL, 0), F.P(u + w, RAIL, 0), F.P(u + w, RAIL, 1.6), F.P(u - w, RAIL, 1.6)], [0, 1, 0], STONE);
    return;
  }
  if (turret) {
    const n = pick(detail, 4, 5, 8, 14),
      r = 3.3;
    const curve = (k) => Array.from({ length: n + 1 }, (_, i) => [u + Math.cos(Math.PI - (Math.PI * i) / n) * k, Math.sin((Math.PI * i) / n) * k * 0.95]);
    const skin = (k0, k1, y0, y1, slot, color) => {
      const [a, b] = [curve(k0), curve(k1)];
      for (let i = 0; i < n; i++) {
        const tone = fine ? shade(color, 0.92 + dice(i + u + y0) * 0.14) : color;
        quad4(out, slot, F.P(a[i][0], y0, a[i][1]), F.P(a[i + 1][0], y0, a[i + 1][1]), F.P(b[i + 1][0], y1, b[i + 1][1]), F.P(b[i][0], y1, b[i][1]), tone);
      }
    };
    skin(r, r, LOW, detail > 1 ? 4.95 : 5.4, 'stone', TURRET);
    if (detail > 1) {
      skin(r + 0.22, r + 0.22, 4.95, 5.4, 'trim', STONE);
      if (fine) skin(r, r + 0.22, 4.94, 4.95, 'trim', STAIN);
    }
    const cap = curve(detail > 1 ? r + 0.22 : r),
      y = 5.4;
    for (let i = 0; i < n; i++) tri(out, 'trim', F.P(cap[i][0], y, cap[i][1]), F.P(cap[i + 1][0], y, cap[i + 1][1]), F.P(u, y + 0.35, 0), STAIN);
  }
  const foot = turret ? 5.4 : LOW,
    w = turret ? 2.05 : 1.75;
  fbox(out, 'stone', F, u - w, u + w, foot, BAND[0], 0, 1.5, STONE);
  // the foot of the pilaster leans out
  if (detail > 1) {
    const o = [w + 0.3, 1.85];
    const y0 = turret ? 5.45 : 4.9,
      y1 = y0 + 1.7;
    const A = [F.P(u - o[0], y0, 0), F.P(u - o[0], y0, o[1]), F.P(u + o[0], y0, o[1]), F.P(u + o[0], y0, 0)],
      B = [F.P(u - w, y1, 0), F.P(u - w, y1, 1.52), F.P(u + w, y1, 1.52), F.P(u + w, y1, 0)];
    for (let i = 0; i < 3; i++) quad4(out, 'stone', A[i], A[i + 1], B[i + 1], B[i], shade(TURRET, 0.92));
    if (!turret) fbox(out, 'stone', F, u - o[0], u + o[0], LOW, y0, 0, o[1], TURRET);
  }
  fbox(out, 'trim', F, u - w - 0.22, u + w + 0.22, BAND[0] + (detail > 1 ? 0.35 : 0), BAND[1], 0, 1.85, LIGHT, { bottom: true });
  if (detail > 1) fbox(out, 'trim', F, u - w - 0.1, u + w + 0.1, BAND[0], BAND[0] + 0.35, 0, 1.66, STONE, { bottom: true });
  fbox(out, 'trim', F, u - 1.45, u + 1.45, BAND[1], RAIL - (detail > 1 ? 0.24 : 0), -0.4, 1.4, STONE);
  if (detail > 1) fbox(out, 'trim', F, u - 1.55, u + 1.55, RAIL - 0.24, RAIL, -0.5, 1.5, LIGHT, { bottom: true });
}

/** The ledge and the parapet: stone posts, iron lattice, coping. */
function parapet(out, detail) {
  const blocks = [...HEADS, ...PIERS].sort((a, b) => a - b);
  for (const { F, s } of SIDES) {
    if (detail === 0) {
      fbox(out, 'trim', F, -END, END, BAND[0], RAIL, -0.35, 0.35, LIGHT, { bottom: true });
      continue;
    }
    const us = blocks.map((x) => x * s).sort((a, b) => a - b);
    if (detail > 1) fbox(out, 'trim', F, -END, END, BAND[0], BAND[0] + 0.35, -0.3, 0.2, STONE, { bottom: true });
    fbox(out, 'trim', F, -END, END, BAND[0] + (detail > 1 ? 0.35 : 0), BAND[1], -0.3, 0.42, LIGHT, { bottom: true });
    for (let i = 0; i + 1 < us.length; i++) {
      const a = us[i] + 1.45,
        b = us[i + 1] - 1.45,
        n = 10,
        step = (b - a) / n;
      if (detail > 1) fbox(out, 'trim', F, a, b, BAND[1], BAND[1] + 0.16, -0.25, 0.25, STONE);
      fbox(out, 'trim', F, a, b, RAIL - 0.24, RAIL, -0.3, 0.3, LIGHT, { bottom: true });
      if (detail === 1) {
        fbox(out, 'trim', F, a, b, BAND[1], RAIL - 0.24, -0.12, 0.12, GRILLE);
        for (let j = 1; j < n; j++) {
          const u = a + j * step;
          flat(out, 'trim', F, u - 0.4, u + 0.4, BAND[1], RAIL - 0.24, 0.24, STONE);
          facing(out, 'trim', [F.P(u - 0.4, BAND[1], -0.24), F.P(u + 0.4, BAND[1], -0.24), F.P(u + 0.4, RAIL - 0.24, -0.24), F.P(u - 0.4, RAIL - 0.24, -0.24)], [-F.normal[0], 0, -F.normal[1]], STONE);
        }
        continue;
      }
      const y0 = BAND[1] + 0.16,
        y1 = RAIL - 0.24;
      for (let j = 0; j < n; j++) {
        if (j) fbox(out, 'trim', F, a + j * step - 0.4, a + j * step + 0.4, y0, y1, -0.23, 0.23, shade(STONE, 0.95 + dice(j + i * 11) * 0.1));
        const u0 = a + j * step + (j ? 0.4 : 0),
          u1 = a + (j + 1) * step - (j < n - 1 ? 0.4 : 0),
          h = y1 - y0,
          m = fine ? 3 : 1,
          t = (u1 - u0) / m;
        for (let q = 0; q < m; q++) {
          const g = fine ? 0.055 : 0.1;
          beam(out, 'iron', F.P(u0 + q * t, y0, 0), F.P(u0 + (q + 1) * t, y0 + h, 0), g, g, IRON);
          beam(out, 'iron', F.P(u0 + q * t, y0 + h, 0), F.P(u0 + (q + 1) * t, y0, 0), g, g, IRON);
        }
        if (fine) beam(out, 'iron', F.P(u0, y0 + h / 2, 0), F.P(u1, y0 + h / 2, 0), 0.05, 0.05, IRON);
      }
    }
  }
}

function deck(out, detail) {
  if (detail === 0) {
    quad4(out, 'paving', [-BACK, DECK, FACE], [BACK, DECK, FACE], [BACK, DECK, -FACE], [-BACK, DECK, -FACE], SETTS);
    return;
  }
  const k = 3.05;
  quad4(out, 'paving', [-BACK, DECK, k], [BACK, DECK, k], [BACK, DECK, -k], [-BACK, DECK, -k], SETTS);
  for (const e of [-1, 1]) {
    const parts = fine ? 26 : 1;
    for (let i = 0; i < parts; i++) {
      const x0 = -END + (2 * END * i) / parts,
        x1 = -END + (2 * END * (i + 1)) / parts;
      box(out, 'paving', [x0, DECK - 0.05, e * k], [x1, DECK + 0.13, e * (FACE - 0.2)], fine ? shade(WALK, 0.94 + dice(i + e * 40) * 0.12) : WALK);
    }
  }
  for (const e of [-1, 1]) {
    // the walks run on to the quay's pavement, and the deck ends in a stone edge there
    for (const s of [-1, 1]) box(out, 'paving', [e * END, DECK - 0.05, s * k], [e * BACK, DECK + 0.08, s * (FACE + 0.02)], WALK);
    facing(out, 'trim', [[e * BACK, DECK - 0.6, -FACE], [e * BACK, DECK - 0.6, FACE], [e * BACK, DECK, FACE], [e * BACK, DECK, -FACE]], [e, 0, 0], STONE);
  }
  if (!fine) return;
  // courses of slabs across the setts
  for (let i = 0; i < 25; i++) {
    const x = -60 + i * 5;
    quad4(out, 'paving', [x - 0.18, DECK + 0.06, k - 0.05], [x + 0.18, DECK + 0.06, k - 0.05], [x + 0.18, DECK + 0.06, -k + 0.05], [x - 0.18, DECK + 0.06, -k + 0.05], shade(WALK, 0.86));
  }
}

/** A flat shape of convex pieces with a thickness t along n: wings, books, slopes. */
function plate(out, slot, points, n, t, color) {
  const o = points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
  const a = points.map((p) => p.map((v, i) => v + (n[i] * t) / 2)),
    b = points.map((p) => p.map((v, i) => v - (n[i] * t) / 2));
  facing(out, slot, a, n, color);
  facing(out, slot, b, n.map((v) => -v), color);
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    const mid = points[i].map((v, k) => (v + points[j][k]) / 2 - o[k]);
    facing(out, slot, [a[i], a[j], b[j], b[i]], mid, color);
  }
}

const TOOLS = { '-38.1': ['whips', 'column'], '-12.7': ['thorns', 'veil'], '12.7': ['nails', 'robe'], '38.1': ['title', 'cross'], '61.9': ['lance', 'sponge'] };

/** One marble figure; front is the way it looks (radians, 0 = +Z, a quarter turn = +X). */
function statue(out, detail, x, y, z, front, thing, wings, k) {
  const H = 3.2,
    c = Math.cos(front),
    s = Math.sin(front);
  // local: a to the figure's left, h up, f forward
  const P = (a, h, f) => [x + a * c + f * s, y + h, z - a * s + f * c];
  const D = (a, h, f) => [a * c + f * s, h, -a * s + f * c];
  if (detail === 0) {
    lathe(out, 'marble', [x, z], [[RAIL, 1.15, 1.15], [y, 1.05, 1.05], [y + 2.5, 0.6, 0.55], [y + H, 0.2, 0.2]], 4, MARBLE, { rotation: Math.PI / 4 });
    if (!wings) return;
    const w = [P(-0.6, 1.4, -0.6), P(0.6, 1.4, -0.6), P(1, 3.1, -0.6), P(-1, 3.1, -0.6)];
    facing(out, 'marble', w, D(0, 0, -1), MARBLE);
    facing(out, 'marble', w, D(0, 0, 1), MARBLE);
    return;
  }
  if (detail === 1) {
    lathe(out, 'marble', [x, z], [[y, 0.62, 0.62], [y + 1.6, 0.42, 0.42], [y + 2.45, 0.55, 0.45], [y + H, 0.17, 0.17]], 5, MARBLE, { rotation: front });
    if (wings)
      for (const e of [-1, 1])
        for (const q of [-1, 1]) facing(out, 'marble', [P(e * 0.1, 1.5, -0.35 + q * 0.07), P(e * 1.05, 1.9, -0.6 + q * 0.07), P(e * 0.95, 3.15, -0.6 + q * 0.07), P(e * 0.15, 2.6, -0.35 + q * 0.07)], D(0, 0, q), MARBLE);
    return;
  }
  const n = fine ? 18 : 10,
    sway = wings ? 0.13 : 0.06;
  // rock or cloud under the feet
  lathe(out, 'marble', [x, z], [[y, 0.72, 0.72], [y + 0.2, 0.76, 0.72], [y + 0.4, 0.5, 0.48]], fine ? 9 : 6, FOLD, { rotation: k, capTop: true });
  // the robe in rings that sway, its folds turned a little from ring to ring
  const rings = [[0.3, 0.5, 0.46, 0], [0.75, 0.44, 0.4, 0.5], [1.2, 0.38, 0.34, 1], [1.62, 0.34, 0.28, 0.7], [1.95, 0.36, 0.28, 0.1], [2.28, 0.4, 0.26, -0.3], [2.46, 0.2, 0.18, -0.3], [2.56, 0.1, 0.1, -0.2]].map(([h, rx, rz, w], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + j * 0.16,
        fold = j < 5 ? 1 + (i % 2 ? -0.11 : 0.11) * (1 - j * 0.12) : 1;
      return P(Math.cos(a) * rx * fold + w * sway, h, Math.sin(a) * rz * fold + (j < 2 ? 0.05 : 0));
    }),
  );
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const q = (i + 1) % n,
        ax = P(0, (rings[j][0][1] - y + rings[j + 1][0][1] - y) / 2, 0),
        p = [rings[j][i], rings[j][q], rings[j + 1][q], rings[j + 1][i]];
      const dir = [p[0][0] + p[2][0] - 2 * ax[0], 0, p[0][2] + p[2][2] - 2 * ax[2]];
      const tone = i % 2 && j < 5 ? FOLD : MARBLE;
      facing(out, 'marble', [p[0], p[1], p[2]], dir, tone);
      facing(out, 'marble', [p[0], p[2], p[3]], dir, tone);
    }
  const head = P(-0.04, 2.74, 0.04);
  sphere(out, 'marble', head, [0.17, 0.21, 0.18], MARBLE, fine ? 10 : 6, fine ? 7 : 4);
  if (fine) sphere(out, 'marble', P(-0.04, 2.8, -0.05), [0.2, 0.18, 0.19], FOLD, 9, 5);
  if (!wings && fine) sphere(out, 'marble', P(-0.04, 2.62, 0.14), [0.11, 0.15, 0.09], FOLD, 7, 4); // a beard
  // a swag of cloth across the hips
  if (fine) {
    const swag = [P(0.42, 1.75, 0.05), P(0.22, 1.5, 0.36), P(-0.12, 1.4, 0.4), P(-0.42, 1.55, 0.14)];
    for (let i = 0; i < 3; i++) beam(out, 'marble', swag[i], swag[i + 1], 0.2, 0.13, MARBLE);
    beam(out, 'marble', P(0.42, 1.75, 0.05), P(0.5, 0.75, -0.12), 0.24, 0.1, FOLD);
  }
  const arm = (e, elbow, hand) => {
    beam(out, 'marble', P(e * 0.34, 2.3, 0), P(...elbow), 0.19, 0.19, MARBLE);
    beam(out, 'marble', P(...elbow), P(...hand), 0.15, 0.15, MARBLE);
  };
  const hold = {
    whips: () => { arm(1, [0.55, 1.95, 0.2], [0.15, 1.95, 0.45]); arm(-1, [-0.55, 1.95, 0.15], [-0.2, 1.75, 0.45]); beam(out, 'marble', P(0.2, 2.1, 0.5), P(-0.3, 1.2, 0.45), 0.08, 0.08, FOLD); },
    column: () => { arm(1, [0.6, 2, 0.15], [0.62, 1.75, 0.45]); arm(-1, [-0.5, 1.95, 0.25], [0.3, 1.6, 0.5]); lathe(out, 'marble', P(0.62, 0, 0.5).filter((_, i) => i !== 1), [[y + 0.35, 0.2, 0.2], [y + 0.5, 0.14, 0.14], [y + 2.2, 0.12, 0.12], [y + 2.3, 0.19, 0.19]], 8, FOLD, { capTop: true }); },
    thorns: () => { arm(1, [0.6, 2, 0.1], [0.4, 1.9, 0.5]); arm(-1, [-0.55, 1.95, 0.15], [-0.05, 1.8, 0.5]); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, b = ((i + 1) / 7) * 6.283; beam(out, 'marble', P(0.2 + Math.cos(a) * 0.27, 1.95 + Math.sin(a) * 0.27, 0.55), P(0.2 + Math.cos(b) * 0.27, 1.95 + Math.sin(b) * 0.27, 0.55), 0.09, 0.09, FOLD); } },
    veil: () => { arm(1, [0.6, 2, 0.15], [0.42, 2.05, 0.5]); arm(-1, [-0.6, 2, 0.15], [-0.42, 2.05, 0.5]); plate(out, 'marble', [P(0.45, 2.05, 0.55), P(-0.45, 2.05, 0.55), P(-0.35, 1.3, 0.5), P(0.35, 1.3, 0.5)], D(0, 0, 1), 0.07, MARBLE); },
    nails: () => { arm(1, [0.55, 1.9, 0.2], [0.3, 2.1, 0.5]); arm(-1, [-0.6, 1.85, 0], [-0.75, 1.55, 0.35]); beam(out, 'marble', P(0.3, 2.35, 0.52), P(0.3, 1.9, 0.52), 0.07, 0.07, FOLD); },
    robe: () => { arm(1, [0.6, 2, 0.2], [0.35, 1.75, 0.5]); arm(-1, [-0.6, 2, 0.2], [-0.35, 1.75, 0.5]); plate(out, 'marble', [P(0.4, 1.8, 0.5), P(-0.4, 1.8, 0.5), P(-0.3, 0.9, 0.42), P(0.45, 0.8, 0.42)], D(0, 0, 1), 0.14, FOLD); },
    title: () => { arm(1, [0.62, 2.1, 0.1], [0.7, 2.45, 0.35]); arm(-1, [-0.5, 1.9, 0.25], [0, 1.85, 0.5]); plate(out, 'marble', [P(0.75, 2.6, 0.42), P(0.15, 2.4, 0.52), P(-0.1, 1.8, 0.55), P(0.5, 1.9, 0.48)], D(0.2, 0, 1), 0.06, MARBLE); },
    cross: () => { arm(1, [0.6, 2, 0.2], [0.45, 1.9, 0.5]); arm(-1, [-0.5, 1.9, 0.25], [0.2, 1.5, 0.5]); beam(out, 'marble', P(0.35, 0.4, 0.5), P(0.62, 3.75, 0.35), 0.15, 0.12, MARBLE); beam(out, 'marble', P(0.02, 3.1, 0.39), P(1.12, 3.02, 0.37), 0.15, 0.12, MARBLE); },
    lance: () => { arm(1, [0.65, 2.1, 0.1], [0.75, 2.45, 0.3]); arm(-1, [-0.5, 1.9, 0.25], [-0.1, 1.7, 0.45]); beam(out, 'marble', P(0.75, 0.4, 0.35), P(0.8, 3.7, 0.3), 0.08, 0.08, FOLD); },
    sponge: () => { arm(1, [0.6, 2, 0.15], [0.6, 2.1, 0.5]); arm(-1, [-0.5, 1.9, 0.25], [0.2, 1.7, 0.5]); beam(out, 'marble', P(0.55, 0.6, 0.55), P(0.72, 3.5, 0.4), 0.08, 0.08, FOLD); sphere(out, 'marble', P(0.72, 3.55, 0.4), [0.14, 0.14, 0.14], FOLD, 6, 4); },
    keys: () => { arm(1, [0.6, 2, 0.15], [0.7, 2.35, 0.45]); arm(-1, [-0.55, 1.85, 0.1], [-0.25, 1.6, 0.42]); beam(out, 'marble', P(0.7, 2.2, 0.5), P(0.75, 2.75, 0.5), 0.09, 0.07, FOLD); plate(out, 'marble', [P(-0.05, 1.85, 0.42), P(-0.42, 1.85, 0.38), P(-0.42, 1.35, 0.36), P(-0.05, 1.35, 0.42)], D(0, 0, 1), 0.12, FOLD); },
    sword: () => { arm(1, [0.6, 1.95, 0.1], [0.62, 1.6, 0.45]); arm(-1, [-0.55, 1.85, 0.1], [-0.2, 1.7, 0.42]); beam(out, 'marble', P(0.62, 1.75, 0.5), P(0.6, 0.4, 0.5), 0.12, 0.07, FOLD); beam(out, 'marble', P(0.42, 1.52, 0.5), P(0.82, 1.52, 0.5), 0.08, 0.08, FOLD); plate(out, 'marble', [P(-0.02, 1.95, 0.44), P(-0.38, 1.95, 0.38), P(-0.38, 1.45, 0.38), P(-0.02, 1.45, 0.44)], D(0, 0, 1), 0.12, FOLD); },
  };
  hold[thing]();
  if (!wings) return;
  for (const e of [-1, 1]) {
    // wings: swept back, a body of covert feathers and three rows of quills
    const W = (a, h) => P(e * (0.08 + a * 0.82), h, -0.24 - a * 0.42),
      N = D(e * 0.45, 0, 0.89);
    const lift = e < 0 ? 0.12 : 0;
    plate(out, 'marble', [W(0, 1.75), W(0.05, 2.35), W(0.42, 2.98 + lift), W(0.82, 3.12 + lift), W(0.72, 2.45 + lift), W(0.38, 1.85)], N, 0.17, MARBLE);
    const quills = fine ? 5 : 2;
    for (let i = 0; i < quills; i++) {
      const t0 = i / quills,
        t1 = (i + 1) / quills - 0.02;
      const top = (t) => W(0.12 + t * 0.7, 1.95 + t * 1.1 + lift * t),
        tip = (t) => W(0.2 + t * 0.95, 0.85 + t * 1.05 + lift * t);
      plate(out, 'marble', [top(t0), top(t1), tip(t1), tip(t0 + 0.03)], N, 0.09, i % 2 ? FOLD : MARBLE);
    }
  }
}

function sculpture(out, detail) {
  const spots = [...PIERS, 61.9].flatMap((x) => SIDES.map(({ s }, i) => [x, s, TOOLS[x.toFixed(1)][i], true]));
  spots.push([-61.9, -1, 'keys', false], [-61.9, 1, 'sword', false]);
  spots.forEach(([x, s, thing, wings], k) => {
    const z = s * (FACE + 0.5);
    if (detail > 0) {
      box(out, 'trim', [x - 0.83, RAIL, z - 0.83], [x + 0.83, PLINTH - 0.2, z + 0.83], LIGHT);
      box(out, 'trim', [x - 1, PLINTH - 0.2, z - 1], [x + 1, PLINTH, z + 1], LIGHT, true);
      if (detail > 1) box(out, 'trim', [x - 1.05, RAIL - 0.02, z - 0.93], [x + 1.05, RAIL + 0.28, z + 0.93], STONE);
      if (fine) for (const e of [-1, 1]) box(out, 'trim', [x - 0.6, RAIL + 0.45, z + e * 0.8], [x + 0.6, PLINTH - 0.4, z + e * 0.89], STONE, true);
    }
    // they look to the roadway and to those who come from the city
    const front = Math.atan2(-0.45 - dice(k) * 0.35, -s);
    statue(out, detail, x, PLINTH, z, front, thing, wings, k);
  });
}

/** Cast-iron lamps along both walks, over the crowns of the arches. */
function lamps(out, detail) {
  if (detail < 2) return;
  for (const x of ARCHES)
    for (const e of [-1, 1]) {
      const z = e * (FACE - 0.55),
        y = DECK + 0.1,
        n = fine ? 8 : 5;
      lathe(out, 'iron', [x, z], [[y, 0.2, 0.2], [y + 0.7, 0.15, 0.15], [y + 0.8, 0.09, 0.09], [y + 3.1, 0.06, 0.06], [y + 3.2, 0.16, 0.16]], n, IRON);
      lathe(out, 'glass', [x, z], [[y + 3.2, 0.14, 0.14], [y + 3.75, 0.24, 0.24]], 6, LANTERN);
      lathe(out, 'iron', [x, z], [[y + 3.75, 0.3, 0.3], [y + 4.0, 0.12, 0.12], [y + 4.2, 0.03, 0.03]], 6, IRON, { capBottom: true });
      if (fine) beam(out, 'iron', [x - 0.35, y + 2.75, z], [x + 0.35, y + 2.75, z], 0.05, 0.05, IRON);
    }
}

/** The quay walls at the four corners, with the steps down to the bank. */
function quays(out, detail) {
  for (const e of [-1, 1])
    for (const s of [-1, 1]) {
      const X = (v) => e * v,
        Z = (v) => s * v,
        P = (x, y, z) => [X(x), y, Z(z)],
        river = [-e, 0, 0];
      const a = 8.5,
        b = 27.8,
        low = 1;
      if (detail === 0) {
        facing(out, 'stone', [P(QB, low, FACE), P(QB, low, QZ), P(QB, RAIL - 0.5, QZ), P(QB, RAIL - 0.5, FACE)], river, QUAY);
        facing(out, 'stone', [P(QX, low, FACE), P(QX, low, b), P(QX, DECK, a), P(QX, DECK, FACE)], river, QUAY);
        facing(out, 'stone', [P(QX, low, b), P(QB, low, b), P(QB, DECK, a), P(QX, DECK, a)], [0, 1, s], WALK);
        facing(out, 'paving', [P(QX, DECK, FACE), P(QX, DECK, a), P(BACK, DECK, a), P(BACK, DECK, FACE)], [0, 1, 0], WALK);
        continue;
      }
      // the wall behind the steps, its coping and parapet
      facing(out, 'stone', [P(QB, low, a), P(QB, low, QZ), P(QB, DECK - 0.4, QZ), P(QB, DECK - 0.4, a)], river, QUAY);
      box(out, 'trim', P(QB - 0.2, DECK - 0.4, a), P(BACK, DECK, QZ + 0.2), LIGHT, true);
      box(out, 'trim', P(QB - 0.05, DECK, a + 0.3), P(QB + 0.45, DECK + 0.85, QZ + 0.2), STONE);
      box(out, 'trim', P(QB - 0.13, DECK + 0.85, a + 0.25), P(QB + 0.53, DECK + 1.05, QZ + 0.28), LIGHT, true);
      // the head of the steps
      facing(out, 'stone', [P(QX, low, FACE), P(QX, low, a), P(QX, DECK - 0.4, a), P(QX, DECK - 0.4, FACE)], river, STONE);
      box(out, 'trim', P(QX - 0.15, DECK - 0.4, FACE), P(BACK, DECK, a), LIGHT, true);
      box(out, 'trim', P(QX, DECK, FACE + 1.35), P(QX + 0.45, DECK + 0.85, a), STONE);
      box(out, 'trim', P(QX - 0.08, DECK + 0.85, FACE + 1.5), P(QX + 0.53, DECK + 1.05, a + 0.05), LIGHT, true);
      // the steps
      const n = pick(detail, 1, 5, 14, 26),
        rise = (DECK - BANK) / (n + 1);
      for (let i = 0; i < n; i++) {
        const z0 = a + ((b - a) * i) / n,
          z1 = a + ((b - a) * (i + 1)) / n,
          y = DECK - rise * (i + 1),
          tone = fine ? shade(LIGHT, 0.9 + dice(i + e * 3 + s) * 0.12) : LIGHT;
        facing(out, 'stone', [P(QX, low, z0), P(QX, low, z1), P(QX, y, z1), P(QX, y, z0)], river, STONE);
        facing(out, 'trim', [P(QX, y, z0), P(QX, y, z1), P(QB, y, z1), P(QB, y, z0)], [0, 1, 0], tone);
        const under = i === n - 1 ? low : y - rise;
        facing(out, 'trim', [P(QX, under, z1), P(QB, under, z1), P(QB, y, z1), P(QX, y, z1)], [0, 0, s], shade(tone, 0.85));
      }
      facing(out, 'trim', [P(QX, DECK - rise, a), P(QB, DECK - rise, a), P(QB, DECK - 0.4, a), P(QX, DECK - 0.4, a)], [0, 0, s], STONE);
      // the wall that closes the bank at the end
      plate(out, 'stone', [P(BACK, low, QZ + 0.5), P(BACK, DECK, QZ + 0.5), P(QB - 0.7, DECK, QZ + 0.5), P(57.5, low, QZ + 0.5)], [0, 0, 1], 0.8, QUAY);
      if (detail < 3) continue;
      // courses and stains
      for (let i = 0; i < 9; i++) {
        const z0 = 9.5 + i * 2.3 + dice(i + e + s * 5),
          w = 0.4 + dice(i + 20 + e) * 0.7,
          stair = DECK - ((DECK - BANK) * (z0 - a)) / (b - a),
          foot = Math.max(stair + 0.4, DECK - 1.5 - dice(i + 60 + s) * 5);
        if (foot < DECK - 0.9) facing(out, 'stone', [P(QB - 0.06, foot, z0 + w * 0.6), P(QB - 0.06, DECK - 0.45, z0 + w), P(QB - 0.06, DECK - 0.45, z0)], river, shade(STAIN, 0.95 + dice(i + 3) * 0.2));
      }
    }
  // the lower quay with its path, through the end arches from one flight of steps to the other
  for (const e of [-1, 1]) {
    box(out, 'base', [e * 54.6, LOW, -QZ], [e * (QX + 0.2), BANK, QZ], SLAB);
    if (detail > 1) box(out, 'paving', [e * 55.4, BANK - 0.05, -QZ + 0.1], [e * 58.4, BANK + 0.07, QZ - 0.1], WALK);
  }
}

function build(out, detail) {
  fine = detail > 2;
  arches(out, detail);
  platforms(out, detail);
  for (const { F, s } of SIDES) {
    for (const x of PIERS) buttress(out, detail, F, x * s, true);
    for (const x of HEADS) buttress(out, detail, F, x * s, false);
  }
  parapet(out, detail);
  deck(out, detail);
  sculpture(out, detail);
  lamps(out, detail);
  quays(out, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['trim', 'marble', 'stone', 'base', 'paving', 'iron', 'glass'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
