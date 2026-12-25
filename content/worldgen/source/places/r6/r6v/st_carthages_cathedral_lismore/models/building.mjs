/**
 * St Carthage's Cathedral, Lismore: the brown and red brick Gothic cathedral of 1892-1907 by Herbert Wardell with the
 * square bell tower finished in 1911 beside its front, a nave with clerestory and aisles, two gabled transepts, a
 * polygonal apse, a chapel with a rounded end on the west side and a gabled west porch.
 *
 * Frame (footprint.json): origin inside the nave, +Z towards Leycester Street (south); Y = 0 is the ground tile's height
 * there, the ground at the front stands at about -1. The church's axis runs at x = -1.3. Five photographs from the south,
 * south-east and west were fitted together (residuals of a few pixels) for the plan, the tower and every height; the
 * mapped outline gives the parts at the back. Side s = -1 is west, s = 1 is east.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, alongOf, arch, bars, block, face, flat, grown, mix, mould, outOf, pane, pick, range, rect, rod, shift, stairs, strip, stud, stud2, surround, turn, wallTo } from './parts.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.9 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.8 },
  dress: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  stone: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.9 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const BRICK = rgb('9d735c'),
  TOWER = rgb('a67e6b'),
  FOOTING = rgb('8a5744'),
  RED = rgb('a5654c'),
  COPING = rgb('b17158'),
  SOOT = rgb('5d4a42'),
  SLATE = rgb('857d82'),
  TILE = rgb('95523f'),
  LEAD = rgb('8f9499'),
  GLASS = rgb('565c5f'),
  LINES = rgb('7f8587'),
  LOUVRE = rgb('5a464a'),
  SLAT = rgb('7a6466'),
  CREAM = rgb('d8ccb4'),
  WOOD = rgb('8a5e44'),
  WOOD2 = rgb('734b36'),
  IRON = rgb('4a4246'),
  GREEN = rgb('5d665f'),
  SOFFIT = rgb('6b5a50'),
  STEP = rgb('b3aca1'),
  CROSS = rgb('a39c90'),
  DARK = rgb('26211f'),
  RAIL = rgb('7c3d36');

const FOOT = -3.4,
  CX = -1.3,
  FZ = 19.14;
/** Facades whose u starts at the middle of the thing they belong to. */
const south = (x, z) => facade([x, z], [1, 0]),
  north = (x, z) => facade([x, z], [-1, 0]),
  west = (x, z) => facade([x, z], [0, 1]),
  east = (x, z) => facade([x, z], [0, -1]),
  sideOf = (s, x, z) => (s < 0 ? west(x, z) : east(x, z));
const steps = (d) => pick(d, 1, 2, 3, 5);
const lancet = (u, half, low, top, k = 1.35) => ({ u, half, low, spring: top - half * k, rise: half * k, kind: 'pointed' });

/** Leaded glass or louvres in a pointed or square opening with its moulded brick surround. The wall has the hole at levels 2 and 3. */
function light(out, d, F, hole, { ring = 0.13, deep = 0.22, fill = 'glass', sill = true, tint = GLASS, proud = 0.03, small = false } = {}) {
  const n = small && d === 2 ? 1 : steps(d),
    line = arch(hole, n);
  if (d < 2) {
    if (d) pane(out, 'dress', F, arch(grown(hole, ring), steps(d)), 0.02, RED);
    pane(out, fill === 'glass' ? 'glass' : 'dark', F, line, 0.045, tint);
    return;
  }
  strip(out, 'dress', F, line, line, proud, -deep, RED);
  if (ring) surround(out, 'dress', F, hole, ring, proud, RED, n);
  pane(out, fill === 'glass' ? 'glass' : 'dark', F, line, -deep, tint);
  const [a, b] = [hole.u - hole.half, hole.u + hole.half];
  face(out, 'dress', [F.P(a, hole.low, proud), F.P(b, hole.low, proud), F.P(b, hole.low + 0.06, -deep), F.P(a, hole.low + 0.06, -deep)], UP, RED);
  if (sill) stud(out, 'dress', F, a - ring, b + ring, hole.low - 0.14, hole.low, 0, proud + 0.05, RED, { bottom: true });
  if (d < 3) return;
  const high = hole.spring + hole.rise * 0.75;
  if (fill === 'glass') bars(out, 'glass', F, line, hole.half > 0.24 ? [hole.u - hole.half * 0.33, hole.u + hole.half * 0.33] : [hole.u], range(Math.floor((high - hole.low) / 0.45)).map((i) => hole.low + (i + 0.7) * 0.45), 0.022, -deep, -deep + 0.02, LINES);
  else {
    const n = Math.round((high - hole.low) / 0.3);
    for (const i of range(n)) {
      const y = mix(hole.low, high, (i + 0.35) / n),
        w = y > hole.spring ? hole.half * Math.max(0.15, 1 - Math.pow((y - hole.spring) / hole.rise, 1.4)) : hole.half;
      face(out, 'dark', [F.P(hole.u - w, y, -deep + 0.12), F.P(hole.u + w, y, -deep + 0.12), F.P(hole.u + w, y + 0.15, -deep + 0.01), F.P(hole.u - w, y + 0.15, -deep + 0.01)], outOf(F), SLAT);
    }
  }
}
const disc = (u, y, r, n, t = 0) => range(n).map((i) => [u + r * Math.cos(t - (i / n) * TAU), y + r * Math.sin(t - (i / n) * TAU)]);
const closed = (line) => [...line, line[0]];
/** A round light: a proud ring of moulded brick with the glass in its hollow. */
function oculus(out, d, F, u, y, r, { ring = 0.16, proud = 0.05, n = pick(d, 4, 6, 10, 20), tint = GLASS, at = 0 } = {}) {
  const inner = disc(u, y, r, n),
    outer = disc(u, y, r + ring, n);
  if (d < 2) {
    if (d) pane(out, 'dress', F, outer, at + 0.02, RED);
    return pane(out, 'glass', F, inner, at + 0.04, tint);
  }
  const [i, o] = [closed(inner), closed(outer)];
  strip(out, 'dress', F, o, i, at + proud, at + proud, RED);
  strip(out, 'dress', F, o, o, at, at + proud, RED);
  strip(out, 'dress', F, i, i, at + proud, at + 0.008, RED);
  pane(out, 'glass', F, inner, at + 0.008, tint);
  if (d === 3 && r > 0.3) for (const k of [-0.4, 0.4]) {
    const w = r * Math.sqrt(1 - k * k);
    flat(out, 'glass', F, u + k * r - 0.012, u + k * r + 0.012, y - w, y + w, at + 0.016, LINES);
    flat(out, 'glass', F, u - w, u + w, y + k * r - 0.012, y + k * r + 0.012, at + 0.017, LINES);
  }
}

/** A coping lying on a line of [u, y] from left to right, from depth d0 (back) to d1 (front). */
function coping(out, d, slot, F, line, d0, d1, thick, color) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, y], [b, Y]] = [line[i], line[i + 1]],
      up = [-(Y - y) * F.along[0], b - a, -(Y - y) * F.along[1]];
    face(out, slot, [F.P(a, y + thick, d1), F.P(b, Y + thick, d1), F.P(b, Y + thick, d0), F.P(a, y + thick, d0)], up, color);
    if (d > 0) face(out, slot, [F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0)], up.map((v) => -v), color);
    face(out, slot, [F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y + thick, d1), F.P(a, y + thick, d1)], outOf(F), color);
    face(out, slot, [F.P(a, y, d0), F.P(b, Y, d0), F.P(b, Y + thick, d0), F.P(a, y + thick, d0)], outOf(F, -1), color);
  }
  if (d > 0) for (const [[u, y], k] of [[line[0], -1], [line.at(-1), 1]]) face(out, slot, [F.P(u, y, d0), F.P(u, y, d1), F.P(u, y + thick, d1), F.P(u, y + thick, d0)], alongOf(F, k), color);
}
/** The back and ends of a gable wall that stands up over a roof. */
function gableBack(out, F, line, low, thick) {
  face(out, 'brick', [F.P(line[0][0], low, -thick), ...line.map(([u, y]) => F.P(u, y, -thick)), F.P(line.at(-1)[0], low, -thick)], outOf(F, -1), BRICK);
  for (const [[u, y], k] of [[line[0], -1], [line.at(-1), 1]]) face(out, 'brick', [F.P(u, low, -thick), F.P(u, low, 0), F.P(u, y, 0), F.P(u, y, -thick)], alongOf(F, k), BRICK);
}

/**
 * A stepped buttress on a wall from u = a to b: stages [top of the upright part, depth] from the ground; each sloping
 * offset is as steep as `pitch`. A gablet closes the top when asked.
 */
function buttress(out, d, F, a, b, stages, { pitch = 1.7, color = BRICK, cap = COPING, gablet = 0, foot = FOOT, plinth = null } = {}) {
  const list = d === 0 ? [stages[Math.floor((stages.length - 1) / 2)]].map(([, q]) => [stages.at(-1)[0], q]) : stages;
  let y = foot;
  list.forEach(([Y, q], i) => {
    const r = i + 1 < list.length ? list[i + 1][1] : 0,
      last = i + 1 === list.length,
      Z = last && gablet && d ? Y : Y + (q - r) * pitch;
    stud(out, 'brick', F, a, b, y, Y, 0, q, color, { top: false });
    if (last && gablet && d) {
      const m = (a + b) / 2,
        T = Y + gablet;
      face(out, 'dress', [F.P(a - 0.05, Y, q + 0.03), F.P(b + 0.05, Y, q + 0.03), F.P(m, T, q + 0.03)], outOf(F), cap);
      for (const [u, k] of [[a - 0.05, -1], [b + 0.05, 1]]) {
        face(out, 'dress', [F.P(u, Y, q + 0.03), F.P(u, Y, 0), F.P(m, T, 0), F.P(m, T, q + 0.03)], [k * F.along[0], 0.6, k * F.along[1]], cap);
        face(out, 'dress', [F.P(u, Y, 0), F.P(u, Y, q + 0.03), F.P(m, Y, q + 0.03), F.P(m, Y, 0)], DOWN, cap);
      }
      return;
    }
    const e = d > 1 ? 0.04 : 0;
    face(out, 'dress', [F.P(a - e, Y, q + e), F.P(b + e, Y, q + e), F.P(b + e, Z, r), F.P(a - e, Z, r)], [F.normal[0], 0.6, F.normal[1]], cap);
    for (const [u, k] of [[a - e, -1], [b + e, 1]]) face(out, 'dress', r > 0 ? [F.P(u, Y, r - 0.02), F.P(u, Y, q + e), F.P(u, Z, r)] : [F.P(u, Y, 0), F.P(u, Y, q + e), F.P(u, Z, 0)], alongOf(F, k), cap);
    if (e) face(out, 'dress', [F.P(a - e, Y, 0), F.P(b + e, Y, 0), F.P(b + e, Y, q + e), F.P(a - e, Y, q + e)], DOWN, cap);
    y = Y;
  });
  if (plinth !== null && d > 2) base(out, d, shift(F, list[0][1]), a - 0.1, b + 0.1, plinth, list[0][1]);
}
/** The projecting foot of a wall with its sloping dressed course; `back` closes the ends towards the wall. */
function base(out, d, F, a, b, y, back = 0) {
  if (d === 0) return;
  if (d === 1) return flat(out, 'brick', F, a, b, FOOT, y + 0.1, 0.05, FOOTING);
  stud(out, 'brick', F, a, b, FOOT, y, -back, 0.1, FOOTING, { top: false });
  face(out, 'dress', [F.P(a, y, 0.1), F.P(b, y, 0.1), F.P(b, y + 0.14, 0), F.P(a, y + 0.14, 0)], [F.normal[0], 0.6, F.normal[1]], RED);
  for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'dress', back ? [F.P(u, y, -back), F.P(u, y, 0.1), F.P(u, y + 0.14, 0), F.P(u, y + 0.14, -back)] : [F.P(u, y, 0), F.P(u, y, 0.1), F.P(u, y + 0.14, 0)], alongOf(F, k), RED);
}
const band = (out, d, F, a, b, y, high = 0.12, proud = 0.05, color = RED) => d > 0 && (d > 1 ? stud(out, 'dress', F, a, b, y, y + high, 0, proud, color, { bottom: true }) : flat(out, 'dress', F, a, b, y, y + high, 0.02, color));

/** A roof plane with its thickness at the eave: corners eave a, eave b, upper b, upper a. */
function plane(out, d, a, b, B, A, { tint = SLATE, thick = 0.16, under = true } = {}) {
  const u = b.map((v, i) => v - a[i]),
    v = A.map((q, i) => q - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    k = n[1] < 0 ? -1 : 1,
    up = n.map((q) => q * k),
    side = [up[0], 0, up[2]];
  face(out, 'slate', [a, b, B, A], up, tint);
  const low = (p) => [p[0], p[1] - thick, p[2]];
  face(out, 'dark', [a, b, low(b), low(a)], side, IRON);
  if (under) face(out, 'dark', [low(a), low(b), low(B), low(A)], up.map((q) => -q), SOFFIT);
  for (const [p, q, e] of [[a, A, -1], [b, B, 1]]) if (d > 0) face(out, 'dark', [p, q, low(q), low(p)], u.map((c) => c * e), IRON);
}
/** The pale ends of the rafters under an eave. */
function rafters(out, d, F, a, b, y, reach, step = 0.75) {
  if (d < 2) return;
  const n = Math.max(1, Math.round((b - a) / (d === 3 ? step : step * 4)));
  for (const i of range(n)) {
    const u = mix(a, b, (i + 0.5) / n);
    stud(out, 'stone', F, u - 0.06, u + 0.06, y - 0.16, y, 0, reach, CREAM, { bottom: true, top: false });
  }
}
/** A rainwater pipe with its swan neck left out. */
const pipe = (out, d, F, u, y, Y, w = 0.055) => d > 1 && stud(out, 'dark', F, u - w, u + w, y, Y, 0.04, 0.04 + w * 2, IRON, { bottom: true });

/** A small gabled ventilator standing on a roof slope; F looks out of the slope, `q` is the depth where its face stands. */
function ventilator(out, d, F, u, y, pitch, { half = 0.42, high = 0.62, peak = 0.72 } = {}) {
  if (d === 0) return;
  const P = F.P,
    run = (h) => h / pitch,
    f = 0.32, // the hood stands out in front of the louvres
    e = half + 0.16,
    top = y + high + peak,
    eave = y + high - 0.18;
  if (d === 1) {
    face(out, 'dark', [P(u - half, y, 0.1), P(u + half, y, 0.1), P(u + half, y + high, 0.1), P(u, top - 0.3, 0.1), P(u - half, y + high, 0.1)], outOf(F), LOUVRE);
    for (const k of SIDES) {
      face(out, 'dark', [P(u + k * e, eave, f), P(u, top, f), P(u, top, -run(top - y)), P(u + k * e, eave, -run(eave - y))], [k * F.along[0], 0.7, k * F.along[1]], GREEN);
      face(out, 'stone', [P(u + k * e, eave - 0.1, f), P(u + k * e, eave + 0.02, f), P(u, top, f), P(u, top - 0.42, f)], outOf(F), CREAM);
    }
    return;
  }
  flat(out, 'dark', F, u - half, u + half, y, y + high, 0.02, LOUVRE);
  face(out, 'dark', [P(u - half, y + high, 0.02), P(u + half, y + high, 0.02), P(u, top - 0.15, 0.02)], outOf(F), DARK);
  for (const k of SIDES) {
    face(out, 'dark', [P(u + k * half, y, 0.02), P(u + k * half, y + high, 0.02), P(u + k * half, y + high, -run(high))], alongOf(F, k), IRON);
    face(out, 'dark', [P(u + k * e, eave, f), P(u, top, f), P(u, top, -run(top - y)), P(u + k * e, eave, -run(eave - y))], [k * F.along[0], 0.7, k * F.along[1]], GREEN);
    face(out, 'dark', [P(u + k * e, eave - 0.06, f), P(u, top - 0.09, f), P(u, top - 0.09, -run(top - y)), P(u + k * e, eave - 0.06, -run(eave - y))], [-k * F.along[0], -0.7, -k * F.along[1]], SOFFIT);
    // Cut boards of the hood.
    face(out, 'stone', [P(u + k * e, eave - 0.1, f), P(u + k * e, eave + 0.02, f), P(u, top + 0.02, f), P(u, top - 0.42, f), P(u + k * e * 0.45, eave + 0.08, f)], outOf(F), CREAM);
    if (d > 2) face(out, 'stone', [P(u + k * e, eave - 0.1, f - 0.04), P(u + k * e, eave + 0.02, f - 0.04), P(u, top + 0.02, f - 0.04), P(u, top - 0.42, f - 0.04), P(u + k * e * 0.45, eave + 0.08, f - 0.04)], outOf(F, -1), CREAM);
  }
  if (d === 3) for (const i of range(4)) stud(out, 'dark', F, u - half, u + half, y + 0.06 + i * 0.15, y + 0.12 + i * 0.15, 0.02, 0.07, SLAT, { bottom: true });
}
/** Iron cresting along a ridge with a finial at one end. */
function cresting(out, d, F, a, b, y, high = 0.75) {
  if (d < 2) return;
  for (const h of [0.12, high * 0.72]) stud2(out, 'dark', F, a, b, y + h, y + h + 0.04, 0.03, LEAD, true);
  const n = Math.round((b - a) / (d === 3 ? 0.55 : 1.1));
  for (const i of range(n + 1)) stud2(out, 'dark', F, mix(a, b, i / n) - 0.015, mix(a, b, i / n) + 0.015, y - 0.1, y + high * (i % 2 ? 0.86 : 1), 0.03, LEAD);
}
function finial(out, d, [x, y, z], high) {
  if (d === 0) return turn(out, 'dark', [x, z], [[y - 0.5, 0.34], [y + high * 0.8, 0.05]], 3, LEAD);
  turn(out, 'dark', [x, z], [[y - 0.5, 0.34], [y + high * 0.12, 0.2], [y + high * 0.42, 0.1], [y + high * 0.46, 0.16], [y + high * 0.5, 0.06]], pick(d, 3, 4, 6, 8), LEAD);
  if (d < 1) return;
  rod(out, 'dark', [x, y + high * 0.45, z], [x, y + high, z], 0.045, 0.02, IRON);
  if (d > 1) for (const [p, q] of [[1, 0], [0, 1]]) rod(out, 'dark', [x - 0.24 * p, y + high * 0.8, z - 0.24 * q], [x + 0.24 * p, y + high * 0.8, z + 0.24 * q], 0.035, 0.035, IRON);
}
/** A stone cross with splayed arms standing on a gable. */
function cross(out, d, F, u, y, high) {
  const w = high * 0.09,
    m = y + high * 0.66,
    r = high * 0.33;
  if (d === 0) return;
  stud2(out, 'stone', F, u - w * 1.6, u + w * 1.6, y - 0.1, y + high * 0.12, w * 3.2, CROSS);
  stud2(out, 'stone', F, u - w * 0.8, u + w * 0.8, y + high * 0.1, y + high * 0.42, w * 1.6, CROSS);
  for (const i of range(4)) {
    const a = (i * TAU) / 4,
      [c, s] = [Math.cos(a), Math.sin(a)],
      P = (p, q, t) => F.P(u + p * c - q * s, m + p * s + q * c, t),
      t = w * 0.8;
    for (const k of SIDES) face(out, 'stone', [P(0, -w * 0.6, k * t), P(r, -r * 0.42, k * t), P(r, r * 0.42, k * t), P(0, w * 0.6, k * t)], outOf(F, k), CROSS);
    face(out, 'stone', [P(r, -r * 0.42, -t), P(r, r * 0.42, -t), P(r, r * 0.42, t), P(r, -r * 0.42, t)], [c * F.along[0], s, c * F.along[1]], CROSS);
    for (const k of SIDES) face(out, 'stone', [P(0, k * w * 0.6, -t), P(r, k * r * 0.42, -t), P(r, k * r * 0.42, t), P(0, k * w * 0.6, t)], [-s * k * F.along[0], c * k, -s * k * F.along[1]], CROSS);
  }
}

// ---- nave, front and aisles
const NAVE = { wall: 5.04, over: 5.42, eave: 13.05, ridge: 21.9, back: -24.7 },
  PITCH = (NAVE.ridge - NAVE.eave) / NAVE.over;
const naveAt = (w) => NAVE.ridge - PITCH * Math.abs(w);
const AISLE = { wall: 11.15, over: 11.55, eave: 5.9, top: 10.25 };
const TR = { z: -10.12, half: 4.7, over: 5.15, eave: 10.85, ridge: 18.8 },
  TRP = (TR.ridge - TR.eave) / TR.over;
const BAYS = [16, 11.45, 6.95, 2.45, -2.05];

function nave(out, d) {
  const N = NAVE,
    z1 = FZ - 0.55;
  for (const s of SIDES) {
    const e = [CX + s * N.over, N.eave];
    plane(out, d, [...e, N.back], [...e, z1], [CX, N.ridge, z1], [CX, N.ridge, N.back]);
    // Clerestory over the aisle, full height beside the chancel.
    const F = sideOf(s, CX + s * N.wall, 0),
      u = (z) => -s * z,
      run = (z0, z1) => [Math.min(u(z0), u(z1)), Math.max(u(z0), u(z1))];
    const holes = d > 1 ? BAYS.flatMap((z) => [lancet(u(z) - 0.82, 0.17, 10.42, 11.36), lancet(u(z), 0.17, 10.42, 11.04), lancet(u(z) + 0.82, 0.17, 10.42, 11.36)]) : [];
    const [a, b] = run(TR.z + TR.half - 0.2, FZ - 0.3);
    // Both walls run on under the transept roof, which reaches the eaves only a metre in.
    const [a2, b2] = run(TR.z + TR.half - 1.2, FZ - 0.3);
    wallTo(out, 'brick', F, 9.7, [[a2, N.eave + 0.55], [b2, N.eave + 0.55]], holes, BRICK, { steps: d === 2 ? 1 : steps(d) });
    const [p, q] = run(N.back, TR.z - TR.half + 0.2);
    const [p2, q2] = run(N.back, TR.z - TR.half + 1.2);
    flat(out, 'brick', F, p2, q2, FOOT, N.eave + 0.55, 0, BRICK);
    rafters(out, d, F, a, b, N.eave - 0.02, N.over - N.wall - 0.02);
    rafters(out, d, F, p, q, N.eave - 0.02, N.over - N.wall - 0.02);
    if (d > 0) {
      for (const z of BAYS) {
        oculus(out, d, F, u(z), 11.97, 0.38, { ring: 0.17 });
        if (d > 1) for (const h of [lancet(u(z) - 0.82, 0.17, 10.42, 11.36), lancet(u(z), 0.17, 10.42, 11.04), lancet(u(z) + 0.82, 0.17, 10.42, 11.36)]) light(out, d, F, h, { ring: 0.1, sill: false, deep: 0.16, small: true });
        else flat(out, 'glass', F, u(z) - 0.95, u(z) + 0.95, 10.45, 11.1, 0.04, GLASS);
        band(out, d, F, u(z) - 1.12, u(z) + 1.12, 10.26, 0.14);
      }
      oculus(out, d, F, u(-19.6), 11.97, 0.38, { ring: 0.17 });
      band(out, d, F, a, b, AISLE.top - 0.08, 0.13, 0.1, LEAD);
    }
    for (const z of [13.7, 0.2]) pipe(out, d, F, u(z), AISLE.top, N.eave - 0.1);
    // Ventilators in two heights.
    for (const [z, y] of [[16, 16.8], [11.5, 18.35], [7, 16.8], [2.45, 18.35], [-1.9, 16.8], [-6.7, 18.35], [-22.6, 18.5]]) ventilator(out, d, sideOf(s, CX + s * ((N.ridge - y) / PITCH), 0), u(z), y, PITCH);
  }
  // Polygonal apse.
  const ring = (r) => range(6).map((i) => [CX + r * Math.cos((i * Math.PI) / 5), N.back - r * Math.sin((i * Math.PI) / 5)]);
  const [w, e] = [ring(N.wall), ring(N.over + 0.15)];
  for (const i of range(5)) {
    const F = facade(w[i + 1], [w[i][0] - w[i + 1][0], w[i][1] - w[i + 1][1]].map((v, _, all) => v / Math.hypot(...all)).map((v) => -v)),
      G = facade(w[i], [w[i + 1][0] - w[i][0], w[i + 1][1] - w[i][1]].map((v, _, all) => v / Math.hypot(...all))),
      l = Math.hypot(w[i + 1][0] - w[i][0], w[i + 1][1] - w[i][1]),
      m = [(w[i][0] + w[i + 1][0]) / 2 - CX, (w[i][1] + w[i + 1][1]) / 2 - N.back],
      out2 = G.normal[0] * m[0] + G.normal[1] * m[1] > 0;
    const H = out2 ? G : F,
      t = out2 ? 1 : -1;
    flat(out, 'brick', H, t > 0 ? 0 : 0, l, FOOT, N.eave + 0.1, 0, BRICK);
    if (i !== 2) oculus(out, d, H, l / 2, 11.97, 0.38, { ring: 0.17 });
    rafters(out, d, H, 0.1, l - 0.1, N.eave - 0.02, 0.42);
    const [a, b] = [[e[i][0], N.eave - 0.02, e[i][1]], [e[i + 1][0], N.eave - 0.02, e[i + 1][1]]],
      dir = [m[0], 3, m[1]],
      top = [CX, N.ridge, N.back];
    face(out, 'slate', [a, b, top], dir, SLATE);
    face(out, 'dark', [a, b, [b[0], b[1] - 0.16, b[2]], [a[0], a[1] - 0.16, a[2]]], [m[0], 0, m[1]], IRON);
    face(out, 'dark', [[a[0], a[1] - 0.16, a[2]], [b[0], b[1] - 0.16, b[2]], [w[i + 1][0], a[1] - 0.16, w[i + 1][1]], [w[i][0], a[1] - 0.16, w[i][1]]], DOWN, SOFFIT);
  }
  cresting(out, d, west(CX, 0), N.back + 0.3, TR.z, N.ridge);
  if (d > 1) for (const s of SIDES) face(out, 'dark', [[CX, N.ridge + 0.05, N.back], [CX, N.ridge + 0.05, z1], [CX + s * 0.16, naveAt(0.16) + 0.02, z1], [CX + s * 0.16, naveAt(0.16) + 0.02, N.back]], UP, LEAD);
  finial(out, d, [CX, N.ridge, N.back], 2.9);
}

/** Rose window: twelve round lights about a large one in a moulded ring. */
function rose(out, d, F) {
  const y = 13.8,
    n = pick(d, 8, 12, 24, 48);
  const [a, b, c] = [2.7, 2.42, 2.18].map((r) => closed(disc(0, y, r, n)));
  if (d < 2) {
    pane(out, 'dress', F, disc(0, y, 2.7, n), 0.05, RED);
    pane(out, 'glass', F, disc(0, y, 0.78, pick(d, 6, 8)), 0.08, GLASS);
    if (d) for (const i of range(12)) pane(out, 'glass', F, disc(1.64 * Math.cos((i / 12) * TAU + TAU / 24), y + 1.64 * Math.sin((i / 12) * TAU + TAU / 24), 0.31, 5), 0.08, GLASS);
    return;
  }
  strip(out, 'dress', F, a, a, 0, 0.16, RED);
  strip(out, 'dress', F, a, b, 0.16, 0.16, RED);
  strip(out, 'dress', F, b, c, 0.16, 0.03, COPING);
  pane(out, 'dress', F, disc(0, y, 2.2, n), 0.03, RED);
  oculus(out, d, F, 0, y, 0.78, { ring: 0.3, at: 0.03, n: pick(d, 6, 8, 16, 32) });
  for (const i of range(12)) oculus(out, d, F, 1.64 * Math.cos((i / 12) * TAU + TAU / 24), y + 1.64 * Math.sin((i / 12) * TAU + TAU / 24), 0.3, { ring: 0.09, at: 0.03, proud: 0.035, n: pick(d, 5, 5, 8, 14) });
}

function front(out, d) {
  const F = south(CX, FZ),
    line = [[-5.85, 14.45], [0, 22.42], [5.85, 14.45]];
  const lights = range(11).map((i) => ({ u: (i - 5) * 0.806, half: 0.175, low: Math.abs(i - 5) < 2 ? 7.65 : 6.86, spring: 8.52, rise: 0.3, kind: 'pointed' })),
    slit = { u: 0, half: 0.19, low: 19, spring: 20.1, rise: 0, kind: 'flat' };
  wallTo(out, 'brick', F, FOOT, line, d > 1 ? [...lights, slit] : [], BRICK, { steps: d === 2 ? 1 : steps(d) });
  gableBack(out, F, line, 9.9, 0.6);
  coping(out, d, 'dress', F, line, -0.72, 0.14, 0.24, COPING);
  for (const s of SIDES) {
    // Kneelers and the wall's own return above the aisle roofs.
    if (d > 0) stud(out, 'dress', F, Math.min(s * 5.45, s * 6.02), Math.max(s * 5.45, s * 6.02), 14.0, 14.5, -0.72, 0.16, COPING, { bottom: true });
    if (d > 0) face(out, 'dress', [F.P(Math.min(s * 5.45, s * 6.02), 14, -0.72), F.P(Math.max(s * 5.45, s * 6.02), 14, -0.72), F.P(Math.max(s * 5.45, s * 6.02), 14.5, -0.72), F.P(Math.min(s * 5.45, s * 6.02), 14.5, -0.72)], outOf(F, -1), COPING);
    const [a, b] = s < 0 ? [-5.62, -4.6] : [4.7, 5.88];
    buttress(out, d, F, a, b, [[8.0, 1.06], [10.6, 0.72], [12.8, 0.42]], { gablet: 0.95, plinth: -0.3, cap: COPING });
    // Soot under the offsets and on the shoulders.
    band(out, d, F, Math.min(s * 4.65, s * 4.6), Math.max(s * 4.65, s * 4.6), 9.5, 0.1);
  }
  stud2(out, 'dress', shift(F, -0.29), -0.42, 0.42, 22.3, 22.86, 0.86, COPING);
  cross(out, d, shift(F, -0.29), 0, 22.8, 1.0);
  rose(out, d, F);
  if (d > 0) light(out, d, F, slit, { ring: 0.1, fill: 'louvre', tint: LOUVRE, sill: false });
  // Arcade of eleven lancets between two strings.
  band(out, d, F, -4.6, 4.7, 9.52, 0.12, 0.08);
  band(out, d, F, -4.6, 4.7, 6.28, 0.36, 0.1);
  if (d < 2) {
    if (d) flat(out, 'dress', F, -4.5, 4.55, 6.64, 9.0, 0.03, RED);
    for (const l of lights) if (d || Math.abs(l.u) > 1.2) flat(out, 'glass', F, l.u - l.half, l.u + l.half, l.low, l.spring + 0.2, 0.06, GLASS);
  } else
    for (const l of lights) {
      light(out, d, F, l, { ring: 0.12, deep: 0.3, sill: false, proud: 0.04, small: true });
      const hood = { ...l, half: 0.395, low: l.spring - 0.05, spring: l.spring - 0.04, rise: 0.62 };
      if (d === 3) surround(out, 'dress', F, { ...hood, low: hood.spring }, 0.004, 0.09, RED, steps(d));
      strip(out, 'dress', F, arch({ ...hood, low: hood.spring }, steps(d)), arch({ ...hood, half: 0.3, rise: 0.46, low: hood.spring }, steps(d)), 0.09, 0.04, RED);
      if (d === 3) for (const k of SIDES) stud(out, 'dress', F, l.u + k * 0.35 - 0.05, l.u + k * 0.35 + 0.05, 6.64, l.spring - 0.04, 0, 0.09, RED);
    }
  base(out, d, F, -5.9, 5.95, -0.3);
  portal(out, d);
}

/** The gabled portal between two thick lower walls with tiled weatherings, and its steps. */
function portal(out, d) {
  const wall = south(CX, 20.12),
    G = south(CX, 20.45),
    deep = FZ - 20.12;
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [-4.6, -2.95] : [2.95, 4.7];
    flat(out, 'brick', wall, a, b, FOOT, 3.45, 0, BRICK);
    face(out, 'dress', [wall.P(a, 3.45, 0.06), wall.P(b, 3.45, 0.06), wall.P(b, 5.2, deep), wall.P(a, 5.2, deep)], [0, 0.6, 1], TILE);
    if (d > 0) {
      band(out, d, wall, a, b, 3.33, 0.13, 0.07);
      base(out, d, wall, a, b, -0.3);
    }
    if (d > 1) for (const i of range(pick(d, 0, 0, 3, 7))) {
      const t = (i + 1) / pick(d, 1, 1, 4, 8),
        p = (y, q) => (u) => wall.P(u, y, q);
      const [y, q] = [mix(3.45, 5.2, t), mix(0.06, deep, t)];
      const [lo, hi] = [p(y - 0.02, q + 0.05), p(y + 0.05, q - 0.03)];
      face(out, 'dress', [lo(a), lo(b), hi(b), hi(a)], [0, 0.6, 1], COPING);
    }
    if (d > 1) {
      // Foundation tablet.
      const m = s < 0 ? -3.72 : 3.75;
      stud(out, s < 0 ? 'dark' : 'stone', wall, m - 0.55, m + 0.55, 0.95, 1.95, 0, 0.05, s < 0 ? RAIL : STEP, { bottom: true });
    }
  }
  // Gable wall with the moulded arch.
  const line = [[-2.95, 3.72], [0, 7.32], [2.95, 3.72]],
    arc = (half) => ({ u: 0, half, low: -0.28, spring: 2.6, rise: half * 1.34, kind: 'pointed' }),
    n = pick(d, 2, 3, 4, 8),
    orders = d < 2 ? [2.35, 1.62] : d === 2 ? [2.35, 2.0, 1.62] : [2.35, 2.12, 1.9, 1.76, 1.62],
    back = -0.85;
  wallTo(out, 'brick', G, FOOT, line, [arc(orders[0])], BRICK, { steps: n });
  for (const s of SIDES) {
    face(out, 'brick', [G.P(s * 2.95, FOOT, 0), G.P(s * 2.95, 3.72, 0), G.P(s * 2.95, 3.72, FZ - 20.45), G.P(s * 2.95, FOOT, FZ - 20.45)], [s, 0, 0], BRICK);
    // Little roof behind the gable.
    face(out, 'slate', [G.P(s * 3.3, 3.05, -0.3), G.P(s * 3.3, 3.05, FZ - 20.45), G.P(0, 7.1, FZ - 20.45), G.P(0, 7.1, -0.3)], [s, 0.8, 0], SLATE);
    if (d > 0) stud(out, 'dress', G, Math.min(s * 2.85, s * 3.5), Math.max(s * 2.85, s * 3.5), 3.15, 3.55, -0.36, 0.14, COPING, { bottom: true });
  }
  coping(out, d, 'dress', G, [[-3.42, 3.18], [0, 7.36], [3.42, 3.18]], -0.36, 0.12, 0.22, COPING);
  cross(out, d, shift(G, -0.12), 0, 7.6, 1.25);
  if (d > 0) {
    surround(out, 'dress', G, arc(orders[0]), 0.17, 0.05, RED, n);
    orders.forEach((h, i) => {
      const q = (back * i) / (orders.length - 1),
        l = arch(arc(h), n);
      if (i === 0) return strip(out, 'dress', G, l, l, 0.05, (back * 0.8) / (orders.length - 1), RED);
      const p = arch(arc(orders[i - 1]), n),
        at = q - (back * 0.2) / (orders.length - 1);
      strip(out, 'dress', G, p, l, at, at, i % 2 ? COPING : RED);
      strip(out, 'dress', G, l, l, at, i + 1 < orders.length ? q + (back * 0.8) / (orders.length - 1) : back, RED);
    });
  }
  // Tympanum with three round lights over a low-arched door.
  const T = shift(G, back),
    door = { u: 0, half: 1.25, low: -0.28, spring: 1.78, rise: 0.34, kind: 'segment' },
    inner = arc(1.62);
  if (d === 0) {
    pane(out, 'dress', G, arch(inner, 2), -0.3, RED);
    pane(out, 'dark', G, arch(door, 1), -0.28, WOOD2);
    strip(out, 'dress', G, arch(arc(2.35), n), arch(arc(1.62), 2).length === arch(arc(2.35), n).length ? arch(arc(1.62), n) : arch(arc(2.35), n), 0, -0.31, RED);
  } else {
    const l = arch(inner, n).slice(1, -1);
    wallTo(out, 'dress', T, -0.28, l, [door], RED, { steps: n });
    band(out, d, T, -1.6, 1.6, 2.42, 0.12, 0.06, COPING);
    oculus(out, d, T, 0, 3.72, 0.5, { ring: 0.16 });
    for (const s of SIDES) oculus(out, d, T, s * 0.98, 3.05, 0.19, { ring: 0.09 });
    const D = arch(door, n);
    strip(out, 'dress', T, D, D, 0.01, -0.32, COPING);
    pane(out, 'dark', T, D, -0.3, WOOD);
    if (d > 1) {
      stud(out, 'dark', T, -0.03, 0.03, -0.28, 2.1, -0.3, -0.25, WOOD2);
      for (const s of SIDES) for (const [y, Y] of [[-0.05, 0.75], [0.95, 1.6]]) {
        const [a, b] = [Math.min(s * 0.2, s * 1.08), Math.max(s * 0.2, s * 1.08)];
        flat(out, 'dark', T, a, b, y, Y, -0.285, y > 0.5 ? GLASS : WOOD2);
      }
    }
    face(out, 'stone', [G.P(-1.7, -0.28, 0), G.P(1.7, -0.28, 0), G.P(1.7, -0.28, back - 0.34), G.P(-1.7, -0.28, back - 0.34)], UP, STEP);
    face(out, 'stone', [G.P(-2.4, -0.281, 0), G.P(2.4, -0.281, 0), G.P(2.4, -0.281, back), G.P(-2.4, -0.281, back)], UP, STEP);
  }
  stairs(out, 'stone', G, -3.2, 3.0, -1.05, -0.28, -0.02, d ? 1.75 : 1.2, pick(d, 1, 2, 5, 5), STEP, FOOT);
  if (d > 1) for (const u of [-3.05, 2.85]) {
    rod(out, 'dark', G.P(u, 0.62, 0.25), G.P(u, -0.1, 1.95), 0.03, 0.03, RAIL);
    for (const [q, y] of [[0.25, 0.62], [1.1, 0.26], [1.95, -0.1]]) rod(out, 'dark', G.P(u, y, q), G.P(u, y - 1.05, q), 0.025, 0.025, RAIL);
  }
}

function aisles(out, d) {
  const A = AISLE,
    z0 = TR.z + TR.half - 0.2,
    pitch = (A.top - A.eave) / (A.over - NAVE.wall),
    at = (w) => A.top - pitch * (w - NAVE.wall);
  for (const s of SIDES) {
    const x = (w) => CX + s * w,
      F = sideOf(s, x(A.wall), 0),
      u = (z) => -s * z;
    plane(out, d, [x(A.over), A.eave, z0], [x(A.over), A.eave, FZ - 0.4], [x(NAVE.wall), A.top, FZ - 0.4], [x(NAVE.wall), A.top, z0]);
    // Long wall: pairs of lancets, one pair in each bay not taken by a lean-to.
    const pair = (z) => [lancet(u(z) - 0.6, 0.3, 2.38, 4.88), lancet(u(z) + 0.6, 0.3, 2.38, 4.88)],
      slits = (z) => [-0.72, 0, 0.72].map((k) => ({ u: u(z) + k, half: 0.17, low: 4.92, spring: 5.45, rise: 0, kind: 'flat' }));
    const pairs = (s < 0 ? [16.35, 2.6] : BAYS).flatMap(pair),
      small = s < 0 ? [...slits(7.1), ...slits(-2.5)] : [],
      [a, b] = [Math.min(u(z0), u(FZ)), Math.max(u(z0), u(FZ))];
    wallTo(out, 'brick', F, FOOT, [[a, A.eave + 0.2], [b, A.eave + 0.2]], d > 1 ? [...pairs, ...small] : [], BRICK, { steps: steps(d) });
    for (const h of pairs) light(out, d, F, h, { ring: 0.16 });
    if (d > 0) for (const h of small) light(out, d, F, h, { ring: 0.08, sill: false });
    rafters(out, d, F, a, b, A.eave - 0.02, A.over - A.wall - 0.02);
    band(out, d, F, a, b, 1.94, 0.12);
    base(out, d, F, a, b, -0.05);
    for (const z of s < 0 ? [14.15, 0.65] : [13.7, 0.2]) pipe(out, d, F, u(z), FOOT, A.eave - 0.1, 0.07);
    if (d > 0) for (const z of s < 0 ? [13.55, 0.2] : [13.7, 9.2, 4.7, 0.2]) buttress(out, d, F, u(z) - 0.38, u(z) + 0.38, [[1.55, 0.85], [3.0, 0.55]], { plinth: -0.05 });
    buttress(out, d, F, u(18.62) - 0.45, u(18.62) + 0.45, [[1.6, 1.1], [3.7, 0.7]], { plinth: -0.05, pitch: 2 });
    // Front of the aisle under its raking coping.
    const G = south(CX, FZ),
      top = s < 0 ? [[-A.wall - 0.05, 6.4], [-5.7, 10.2]] : [[5.7, 10.2], [A.wall + 0.05, 6.4]],
      lights = [-1, 1].map((k) => lancet(s * 8.03 + k * 0.51, 0.21, 2.2, 4.58)),
      [p, q] = [top[0][0], top[1][0]];
    wallTo(out, 'brick', G, FOOT, top, d > 1 ? lights : [], BRICK, { steps: steps(d) });
    gableBack(out, G, top, 5, 0.45);
    coping(out, d, 'dress', G, s < 0 ? [[-A.over - 0.05, 6.15], [-5.7, 10.2]] : [[5.7, 10.2], [A.over + 0.05, 6.15]], -0.55, 0.12, 0.22, COPING);
    if (d > 0) stud(out, 'dress', G, Math.min(s * 11, s * (A.over + 0.12)), Math.max(s * 11, s * (A.over + 0.12)), 5.85, 6.25, -0.55, 0.14, COPING, { bottom: true });
    for (const h of lights) light(out, d, G, h, { ring: 0.13 });
    if (d > 0) oculus(out, d, G, s * 8.03, 5.25, 0.25, { ring: 0.13 });
    band(out, d, G, Math.max(p, s < 0 ? p : 5.9), Math.min(q, s < 0 ? -5.62 : q), 1.76, 0.12);
    base(out, d, G, p, q, -0.3);
    buttress(out, d, G, s * 10.75 - 0.45, s * 10.75 + 0.45, [[1.8, 1.1], [3.8, 0.7]], { plinth: -0.3, pitch: 2, cap: d ? SOOT.map((c, i) => (c + COPING[i]) / 2) : COPING });
  }
}

// ---- west side
/** The gabled porch in the west aisle's second bay. */
function porch(out, d) {
  const X = -15.8,
    Z = 11.35,
    F = west(X, Z),
    wall = CX - AISLE.wall,
    roofAt = (w) => 5.25 - 1.62 * Math.abs(w),
    outer = { u: 0.08, half: 1.28, low: -0.14, spring: 1.75, rise: 1.6, kind: 'pointed' },
    inner = { ...outer, half: 0.74, rise: 1.1 },
    n = pick(d, 2, 3, 4, 7);
  const line = [[-2.95, 0.35], [-2.1, 2.45], [-2.09, 2.95], [0, 5.88], [2.09, 2.95], [2.1, 2.45], [2.95, 0.35]];
  wallTo(out, 'brick', F, FOOT, line, [outer], BRICK, { steps: n });
  for (const s of SIDES) {
    const k = [s * F.along[0], 0, s * F.along[1]],
      P = (u, y, q) => F.P(s * u, y, q);
    face(out, 'dress', [P(2.95, 0.35, 0.04), P(2.1, 2.45, 0.04), P(2.1, 2.45, -0.5), P(2.95, 0.35, -0.5)], [k[0], 0.4, k[2]], COPING);
    face(out, 'brick', [P(2.95, FOOT, 0), P(2.95, 0.35, 0), P(2.95, 0.35, -0.5), P(2.95, FOOT, -0.5)], k, BRICK);
    face(out, 'brick', [P(2.95, FOOT, -0.5), P(2.95, 0.35, -0.5), P(2.1, 2.45, -0.5), P(1.9, 2.45, -0.5), P(1.9, FOOT, -0.5)], outOf(F, -1), BRICK);
    // Side walls and the steep roof.
    const G = s < 0 ? north((X + wall) / 2, Z - 2.0) : south((X + wall) / 2, Z + 2.0),
      l = (wall - X) / 2;
    flat(out, 'brick', G, -l, l, FOOT, roofAt(2.0), 0, BRICK);
    base(out, d, G, -l + 0.4, l, -0.3);
    plane(out, d, [X + 0.4, roofAt(2.3), Z + s * 2.3], [wall + 0.1, roofAt(2.3), Z + s * 2.3], [wall + 0.1, 5.25, Z], [X + 0.4, 5.25, Z], { tint: SLATE });
    rafters(out, d, G, -l + 0.5, l, roofAt(2.3), 0.28);
    if (d > 0) stud(out, 'dress', F, Math.min(s * 1.75, s * 2.32), Math.max(s * 1.75, s * 2.32), 2.72, 3.06, -0.52, 0.14, COPING, { bottom: true });
    if (d > 0) {
      stud(out, 'dress', F, Math.min(s * 2.05, s * 3.02), Math.max(s * 2.05, s * 3.02), 0.22, 0.36, -0.5, 0.06, COPING, { bottom: true });
      stud(out, 'brick', F, Math.min(s * 1.45, s * 3.02), Math.max(s * 1.45, s * 3.02), FOOT, -0.3, -0.5, 0.08, FOOTING);
    }
  }
  gableBack(out, F, line.slice(2, 5), 2.88, 0.45);
  coping(out, d, 'dress', F, [[-2.24, 2.78], [0, 5.92], [2.24, 2.78]], -0.52, 0.12, 0.2, COPING);
  cross(out, d, shift(F, -0.2), 0, 6.12, 1.0);
  // Moulded arch over the dark passage.
  const o = arch(outer, n),
    i = arch(inner, n);
  if (d > 0) surround(out, 'dress', F, outer, 0.16, 0.05, RED, n);
  strip(out, 'dress', F, o, o, 0.05, -0.3, RED);
  strip(out, 'dress', F, o, i, -0.3, -0.3, COPING);
  strip(out, 'dark', F, i, i, -0.3, -2.2, DARK);
  pane(out, 'dark', F, i, -2.2, DARK);
  face(out, 'stone', [F.P(-1.4, -0.14, 0.06), F.P(1.5, -0.14, 0.06), F.P(1.5, -0.14, -2.3), F.P(-1.4, -0.14, -2.3)], UP, STEP);
  stairs(out, 'stone', F, -1.75, 1.75, -0.95, -0.14, -0.02, d ? 1.5 : 1, pick(d, 1, 2, 5, 5), STEP, FOOT);
  if (d > 1) {
    for (const u of [-1.6, 1.6]) {
      rod(out, 'dark', F.P(u, 0.85, 0.15), F.P(u, 0.02, 1.7), 0.03, 0.03, RAIL);
      for (const [q, y] of [[0.15, 0.85], [1.7, 0.02]]) rod(out, 'dark', F.P(u, y, q), F.P(u, y - 1.05, q), 0.025, 0.025, RAIL);
    }
    stud(out, 'dark', F, -0.12, 0.12, 3.62, 4.0, 0.1, 0.34, IRON, { bottom: true });
  }
}
/** A slated lean-to against a west-facing wall at x = X, from z0 to z1, with a raking coping at the ends asked for. */
function leanTo(out, d, X, z0, z1, reach, { top, eave, ends = [1], windows = [], door = null, low = 1.2 }) {
  const x = X - reach,
    F = west(x, 0),
    y = (q) => mix(eave, top, (q + 0.3) / (reach + 0.3)),
    holes = windows.map((z) => ({ u: z, half: 0.19, low, spring: low + 0.82, rise: 0, kind: 'flat' }));
  plane(out, d, [x - 0.3, eave, z0], [x - 0.3, eave, z1], [X + 0.05, top, z1], [X + 0.05, top, z0]);
  wallTo(out, 'brick', F, FOOT, [[z0, eave + 0.2], [z1, eave + 0.2]], d > 1 ? holes : [], BRICK);
  for (const h of holes) if (d > 0) light(out, d, F, h, { ring: 0.09, sill: false });
  band(out, d, F, z0, z1, low - 0.32, 0.1);
  base(out, d, F, z0, z1, -0.3);
  rafters(out, d, F, z0, z1, eave - 0.02, 0.28);
  for (const s of SIDES) {
    const has = ends.includes(s),
      G = s < 0 ? north(X, z0) : south(X, z1),
      u = (q) => (s < 0 ? reach - q : q - reach),
      line = [[u(0), y(0) + (has ? 0.28 : -0.08)], [u(reach), y(reach) + (has ? 0.28 : -0.08)]].sort((a, b) => a[0] - b[0]);
    wallTo(out, 'brick', G, FOOT, line, door && s > 0 && d > 1 ? [door] : [], BRICK);
    if (!has) continue;
    gableBack(out, G, line, eave - 0.5, 0.34);
    coping(out, d, 'dress', G, [[u(-0.3), y(-0.3) + 0.24], [u(reach), y(reach) + 0.28]].sort((a, b) => a[0] - b[0]), -0.42, 0.1, 0.18, COPING);
    base(out, d, G, line[0][0], line[1][0], -0.3);
    if (door && s > 0) {
      if (d > 1) {
        const l = arch(door);
        strip(out, 'dress', G, l, l, 0, -0.2, RED);
        pane(out, 'dark', G, l, -0.2, WOOD);
        surround(out, 'dress', G, door, 0.12, 0.03, RED);
      } else if (d) pane(out, 'dark', G, arch(door, 1), 0.03, WOOD);
      stairs(out, 'stone', G, door.u - 0.7, door.u + 0.7, -0.9, door.low, 0, 1.1, pick(d, 1, 2, 5, 5), STEP, FOOT);
    }
  }
}

// ---- transepts
function transepts(out, d) {
  const T = TR,
    n = steps(d);
  for (const s of SIDES) {
    const X = CX + s * 16.45,
      F = sideOf(s, X, T.z),
      line = [[-4.85, 12.55], [0, 19.35], [4.85, 12.55]],
      tall = [[-2.1, 10.98], [-1.05, 13.32], [0, 14.06], [1.05, 13.32], [2.1, 10.98]].map(([u, top]) => lancet(u, 0.25, 5.62, top)),
      slit = { u: 0, half: 0.18, low: 16.3, spring: 17.2, rise: 0, kind: 'flat' };
    wallTo(out, 'brick', F, FOOT, line, d > 1 ? [...tall, slit] : [], BRICK, { steps: n });
    gableBack(out, F, line, 10, 0.6);
    coping(out, d, 'dress', F, line, -0.7, 0.14, 0.24, COPING);
    if (d > 0) for (const k of SIDES) stud(out, 'dress', F, Math.min(k * 4.5, k * 5.02), Math.max(k * 4.5, k * 5.02), 12.1, 12.6, -0.7, 0.16, COPING, { bottom: true });
    stud2(out, 'dress', shift(F, -0.28), -0.38, 0.38, 19.25, 19.78, 0.8, COPING);
    cross(out, d, shift(F, -0.28), 0, 19.72, 0.95);
    for (const h of tall) light(out, d, F, h, { ring: 0.12, fill: 'louvre', tint: LOUVRE, sill: false });
    if (d > 0) light(out, d, F, slit, { ring: 0.1, fill: 'louvre', tint: LOUVRE, sill: false });
    // Relieving arch round the five lights with a round light in each haunch.
    if (d > 0) {
      const big = { u: 0, half: 2.88, low: 10.5, spring: 10.5, rise: 4.2, kind: 'pointed' };
      surround(out, 'dress', F, big, 0.2, 0.05, RED, pick(d, 2, 3, 4, 8), { edge: d > 1 ? 2 : 0 });
      for (const k of SIDES) oculus(out, d, F, k * 1.98, 11.9, 0.21, { ring: 0.12 });
      if (d < 2) flat(out, 'dress', F, -2.4, 2.4, 5.4, 5.6, 0.03, RED);
    }
    band(out, d, F, -3.6, 3.6, 5.3, 0.3, 0.05);
    band(out, d, F, -4.7, 4.7, 4.8, 0.12);
    base(out, d, F, -4.7, 4.7, 0.0);
    for (const k of SIDES) {
      const m = k * 4.3;
      buttress(out, d, F, m - 0.62, m + 0.62, [[6.0, 1.25], [8.6, 0.85], [10.9, 0.5]], { gablet: 0.9, plinth: 0.0 });
    }
    // Side walls and their eaves.
    for (const k of SIDES) {
      const G = k > 0 ? south(CX, T.z + T.half) : north(CX, T.z - T.half),
        u = (w) => s * k * w,
        [a, b] = [Math.min(u(NAVE.wall - 0.1), u(16.45)), Math.max(u(NAVE.wall - 0.1), u(16.45))],
        shown = k > 0,
        pair = shown ? [13.45, 12.4].map((w) => lancet(u(w), 0.23, 5.3, 9.7)) : [];
      wallTo(out, 'brick', G, FOOT, [[a, T.eave + 0.52], [b, T.eave + 0.52]], d > 1 ? pair : [], BRICK, { steps: n });
      for (const h of pair) light(out, d, G, h, { ring: 0.14 });
      if (shown && d > 0) for (const w of [12.92, 7.07]) oculus(out, d, G, u(w), 10.34 - 0.12, 0.27, { ring: 0.13 });
      band(out, d, G, a, b, 4.8, 0.12);
      base(out, d, G, a, b, 0.0);
      rafters(out, d, G, a, b, T.eave - 0.02, T.over - T.half - 0.02);
      pipe(out, d, G, u(shown ? 6.5 : 7), 4, T.eave - 0.1);
      if (d > 0) buttress(out, d, G, u(15.95) - 0.5, u(15.95) + 0.5, [[5.6, 1.15], [8.4, 0.65]], { plinth: 0.0, pitch: 2 });
      // Roof plane, cut along the nave roof's valley.
      const x = (w) => CX + s * w,
        z = (q) => T.z + k * q,
        at = (y) => (T.ridge - y) / TRP,
        inner = (NAVE.ridge - T.ridge) / PITCH - 0.15,
        up = [0, 0.6, k];
      const pts = [[x(16.0), T.eave, z(T.over)], [x(16.0), T.ridge, z(0)], [x(inner), T.ridge, z(0)], [x(NAVE.over - 0.1), NAVE.eave + 0.05, z(at(NAVE.eave + 0.05))], [x(NAVE.wall - 0.05), T.eave, z(T.over)]];
      face(out, 'slate', pts.slice(0, 4), up, SLATE);
      face(out, 'slate', [pts[0], pts[3], pts[4]], up, SLATE);
      const low = (p) => [p[0], p[1] - 0.16, p[2]];
      face(out, 'dark', [pts[0], pts[4], low(pts[4]), low(pts[0])], [0, 0, k], IRON);
      face(out, 'dark', [low(pts[0]), low(pts[4]), [x(NAVE.wall - 0.05), T.eave + 0.5, z(T.half - 0.02)], [x(16.0), T.eave + 0.5, z(T.half - 0.02)]], [0, -1, -k * 0.2], SOFFIT);
      if (k > 0) for (const w of [12.6, 6.6]) ventilator(out, d, south(CX, z(at(16.35))), u(w), 16.35, TRP);
      if (d > 1) face(out, 'dark', [[x(16.0), T.ridge + 0.05, z(0)], [x(inner), T.ridge + 0.05, z(0)], [x(inner), T.ridge - 0.2, z(0.16)], [x(16.0), T.ridge - 0.2, z(0.16)]], up, LEAD);
    }
  }
}

// ---- low buildings at the back
function chapel(out, d) {
  const zc = -18.5,
    half = 4,
    over = 4.42,
    eave = 4.35,
    ridge = 10.1,
    pitch = (ridge - eave) / over,
    xw = -23.4,
    inside = CX - NAVE.wall,
    tr = CX - 16.45,
    trz = TR.z - TR.half;
  const wall = [[-24.6, zc + half], [-27.0, zc + 1.7], [-27.0, zc - 1.7], [-24.6, zc - half]],
    edge = [[-24.75, zc + over], [-27.45, zc + 1.9], [-27.45, zc - 1.9], [-24.75, zc - over]];
  // South and north walls.
  const S = south(0, zc + half),
    lights = [-25.75 + 1.6, -22.85].map((x) => lancet(x, 0.27, 2.05, 3.85));
  wallTo(out, 'brick', S, FOOT, [[-24.6, eave + 0.45], [tr + 0.2, eave + 0.45]], d > 1 ? lights : [], BRICK, { steps: steps(d) });
  for (const h of lights) light(out, d, S, h, { ring: 0.12 });
  band(out, d, S, -24.6, tr, 1.4, 0.12);
  base(out, d, S, -24.6, tr, -0.6);
  rafters(out, d, S, -24.6, tr, eave - 0.02, 0.36);
  for (const i of range(3)) {
    const [p, q] = [wall[i], wall[i + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      F = facade(q, [(p[0] - q[0]) / l, (p[1] - q[1]) / l]),
      h = lancet(l / 2, 0.27, 2.05, 3.85);
    wallTo(out, 'brick', F, FOOT, [[0, eave + 0.1], [l, eave + 0.1]], d > 1 ? [h] : [], BRICK, { steps: steps(d) });
    light(out, d, F, h, { ring: 0.12 });
    band(out, d, F, 0, l, 1.4, 0.12);
    base(out, d, F, 0, l, -0.6);
    rafters(out, d, F, 0, l, eave - 0.02, 0.36);
    const m = [F.normal[0], 0.7, F.normal[1]],
      [a, b] = [edge[i], edge[i + 1]].map(([x, z]) => [x, eave, z]);
    face(out, 'slate', [a, b, [xw, ridge, zc]], m, SLATE);
    face(out, 'dark', [a, b, [b[0], eave - 0.15, b[2]], [a[0], eave - 0.15, a[2]]], [m[0], 0, m[2]], IRON);
    face(out, 'dark', [[a[0], eave - 0.15, a[2]], [b[0], eave - 0.15, b[2]], [q[0], eave - 0.15, q[1]], [p[0], eave - 0.15, p[1]]], DOWN, SOFFIT);
  }
  const N = north(0, zc - half);
  flat(out, 'brick', N, 19.4, 24.6, FOOT, eave + 0.45, 0, BRICK);
  // Roof: the south slope runs against the transept's north wall.
  const r = (z) => ridge - pitch * Math.abs(z - zc);
  plane(out, d, [-24.75, eave, zc + over], [tr + 0.05, eave, zc + over], [tr + 0.05, ridge, zc], [xw, ridge, zc], { tint: SLATE });
  face(out, 'slate', [[tr, r(trz), trz + 0.02], [inside, r(trz), trz + 0.02], [inside, ridge, zc], [tr, ridge, zc]], [0, 1, 1], SLATE);
  plane(out, d, [-24.75, eave, zc - over], [inside, eave, zc - over], [inside, ridge, zc], [xw, ridge, zc], { tint: SLATE });
  // The passage along its north side.
  const nz = -24.1;
  plane(out, d, [-19.5, 3.3, nz - 0.3], [inside + 0.1, 3.3, nz - 0.3], [inside + 0.1, eave + 0.05, zc - over + 0.1], [-19.5, eave + 0.05, zc - over + 0.1], { tint: SLATE });
  flat(out, 'brick', north(0, nz), -inside - 0.1, 19.4, FOOT, 3.4, 0, BRICK);
  face(out, 'brick', [[-19.4, FOOT, nz], [-19.4, 3.35, nz], [-19.4, eave, zc - half], [-19.4, FOOT, zc - half]], [-1, 0, 0], BRICK);
  ventilator(out, d, south(0, zc + (ridge - 6.75) / pitch), -20.6, 6.75, pitch);
  cresting(out, d, south(0, zc), xw + 0.3, inside - 0.2, ridge, 0.7);
  finial(out, d, [xw, ridge, zc], 2.3);
  // Sacristy on the east side, only its plan is known.
  const [x0, x1, za, zb] = [CX + NAVE.wall, 12.2, -23.9, trz + 0.1];
  plane(out, d, [x1 + 0.35, 4.35, za - 0.2], [x1 + 0.35, 4.35, zb], [x0 - 0.05, 8.6, zb], [x0 - 0.05, 8.6, za - 0.2], { tint: SLATE });
  flat(out, 'brick', east(x1, 0), -zb, -za, FOOT, 4.55, 0, BRICK);
  face(out, 'brick', [[x1, FOOT, za], [x1, 4.42, za], [x0, 8.45, za], [x0, FOOT, za]], [0, 0, -1], BRICK);
}

// ---- tower
const TW = { x: 16.72, z: 15.55, hx: 3.98, hz: 3.85, top: 27.35 };
/** A corner buttress that clasps two sides of the tower, stepping in at three offsets. */
function clasp(out, d, sx, sz) {
  const [cx, cz] = [TW.x + sx * TW.hx, TW.z + sz * TW.hz],
    w = 1.0, // reach along the walls from the corner
    P = (i, j, y) => [cx + sx * i, y, cz + sz * j];
  const list = d === 0 ? [[17, 0.75, 19.3, 0]] : [[-0.3, 1.5, 0, 1.36], [9.0, 1.36, 10.6, 0.78], [16.4, 0.78, 17.7, 0.36], [21.9, 0.36, 23.2, 0]];
  let y = FOOT;
  list.forEach(([Y, o, Z, i], n) => {
    const c = d && n === 0 ? FOOTING : TOWER,
      cap = d && n === 0 ? RED : d > 1 ? SOOT.map((v, k) => v * 0.6 + TOWER[k] * 0.4) : TOWER.map((v) => v * 0.8);
    face(out, 'brick', [P(o, -w, y), P(o, o, y), P(o, o, Y), P(o, -w, Y)], [sx, 0, 0], c);
    face(out, 'brick', [P(-w, o, y), P(o, o, y), P(o, o, Y), P(-w, o, Y)], [0, 0, sz], c);
    face(out, 'brick', [P(o, -w, y), P(0, -w, y), P(0, -w, Y), P(o, -w, Y)], [0, 0, -sz], c);
    face(out, 'brick', [P(-w, o, y), P(-w, 0, y), P(-w, 0, Y), P(-w, o, Y)], [-sx, 0, 0], c);
    face(out, 'dress', [P(o, -w, Y), P(o, o, Y), P(i, i, Z), P(i, -w, Z)], [sx, 0.5, 0], cap);
    face(out, 'dress', [P(-w, o, Y), P(o, o, Y), P(i, i, Z), P(-w, i, Z)], [0, 0.5, sz], cap);
    face(out, 'brick', [P(0, -w, Y), P(o, -w, Y), P(i, -w, Z), ...(i ? [P(0, -w, Z)] : [])], [0, 0, -sz], c);
    face(out, 'brick', [P(-w, 0, Y), P(-w, o, Y), P(-w, i, Z), ...(i ? [P(-w, 0, Z)] : [])], [-sx, 0, 0], c);
    y = Z;
  });
}
/** One side of the tower: recessed belfry panel with two deep louvred openings. */
function side(out, d, F, half, shiftBy, extra = []) {
  const T = TW,
    c = shiftBy,
    pw = 2.82,
    [lo, hi] = [18.9, 26.1],
    rec = 0.2,
    n = pick(d, 1, 2, 3, 7);
  const holes = [-1, 1].map((k) => ({ u: c + k * 1.12, half: 1.02, low: 19.75, spring: 23.35, rise: 1.72, kind: 'pointed' }));
  if (d < 2) {
    wallTo(out, 'brick', F, FOOT, [[-half, T.top], [half, T.top]], [], TOWER);
    for (const h of holes) {
      pane(out, 'dress', F, arch(h, n), 0.02, RED);
      pane(out, 'dark', F, arch({ ...h, half: 0.52, low: 20.4, rise: 1 }, n), 0.05, DARK);
      if (d) for (const y of [21.4, 22.95]) flat(out, 'stone', F, h.u - 0.5, h.u + 0.5, y, y + 0.8, 0.08, CREAM);
    }
    if (d) for (const h of extra) light(out, d, F, h, { ring: 0.12 });
  } else {
    // Wall below, beside and over the panel.
    wallTo(out, 'brick', F, FOOT, [[-half, lo - 0.7], [half, lo - 0.7]], extra, TOWER, { steps: steps(d) });
    for (const [a, b] of [[-half, c - pw], [c + pw, half]]) flat(out, 'brick', F, a, b, lo - 0.7, T.top, 0, TOWER);
    flat(out, 'brick', F, c - pw, c + pw, hi, T.top, 0, TOWER);
    face(out, 'brick', [F.P(c - pw, lo - 0.7, 0), F.P(c + pw, lo - 0.7, 0), F.P(c + pw, lo, -rec), F.P(c - pw, lo, -rec)], [F.normal[0], 0.5, F.normal[1]], SOOT.map((v, i) => (v + TOWER[i]) / 2));
    for (const k of SIDES) face(out, 'brick', [F.P(c + k * pw, lo - 0.7, 0), F.P(c + k * pw, lo, -rec), F.P(c + k * pw, hi, -rec), F.P(c + k * pw, hi, 0)], alongOf(F, -k), TOWER);
    const R = shift(F, -rec);
    wallTo(out, 'brick', R, lo, [[c - pw, hi], [c + pw, hi]], holes, TOWER, { steps: n });
    // Row of small corbels closing the panel.
    stud(out, 'dress', F, c - pw, c + pw, hi - 0.12, hi + 0.12, -rec, 0.05, RED, { bottom: true });
    if (d === 3) for (const i of range(26)) stud(out, 'dress', R, mix(c - pw, c + pw, (i + 0.25) / 26), mix(c - pw, c + pw, (i + 0.75) / 26), hi - 0.34, hi - 0.12, 0, 0.14, RED, { bottom: true });
    for (const h of extra) light(out, d, F, h, { ring: 0.13 });
    for (const h of holes) {
      const widths = d === 3 ? [1.02, 0.9, 0.78, 0.66, 0.52] : [1.02, 0.52],
        at = (w) => ({ ...h, half: w, low: mix(20.4, 19.75, (w - 0.52) / 0.5), rise: w * 1.69 }),
        deep = -0.72;
      surround(out, 'dress', R, h, 0.14, 0.07, RED, n);
      widths.forEach((w, i) => {
        if (i === 0) return;
        const [p, q] = [arch(at(widths[i - 1]), n), arch(at(w), n)],
          a = (deep * (i - 1)) / (widths.length - 1) + (i === 1 ? 0.07 : 0),
          b = (deep * i) / (widths.length - 1);
        strip(out, 'dress', R, p, p, a, b, RED);
        strip(out, 'dress', R, p, q, b, b, i % 2 ? COPING : RED);
        const [f, g] = [at(widths[i - 1]).low, at(w).low];
        face(out, 'dress', [R.P(h.u - widths[i - 1], f, a), R.P(h.u + widths[i - 1], f, a), R.P(h.u + w, g, b), R.P(h.u - w, g, b)], [F.normal[0], 0.7, F.normal[1]], COPING);
      });
      const l = arch(at(0.52), n);
      strip(out, 'dress', R, l, l, deep, deep - 0.5, RED);
      pane(out, 'dark', R, l, deep - 0.5, DARK);
      face(out, 'dress', [R.P(h.u - 0.52, 20.4, deep), R.P(h.u + 0.52, 20.4, deep), R.P(h.u + 0.52, 20.4, deep - 0.5), R.P(h.u - 0.52, 20.4, deep - 0.5)], UP, COPING);
      // Two broad sloping boards.
      for (const y of [21.4, 22.95]) {
        const q = [[y, deep + 0.12], [y + 0.85, deep - 0.4]];
        for (const [t, dir] of [[0, 1], [0.05, -1]]) face(out, 'stone', [R.P(h.u - 0.51, q[0][0] - t, q[0][1]), R.P(h.u + 0.51, q[0][0] - t, q[0][1]), R.P(h.u + 0.51, q[1][0] - t, q[1][1]), R.P(h.u - 0.51, q[1][0] - t, q[1][1])], [F.normal[0] * dir, 0.6 * dir, F.normal[1] * dir], CREAM);
        flat(out, 'stone', R, h.u - 0.51, h.u + 0.51, y - 0.05, y, deep + 0.12, CREAM);
      }
    }
  }
  if (d > 0) {
    band(out, d, F, -half, half, 14.4, 0.14, 0.05, SOOT.map((v, i) => (v + TOWER[i]) / 2));
    band(out, d, F, -half, half, 9.0, 0.16, 0.05, SOOT.map((v, i) => (v + TOWER[i]) / 2));
    base(out, d, F, -half, half, -0.3);
  }
}
function tower(out, d) {
  const T = TW,
    slit = (x, low, high) => ({ u: x - T.x, half: 0.2, low, spring: high, rise: 0, kind: 'flat' });
  const long = { ...lancet(15.5 - T.x, 0.33, 2.08, 6.05) };
  side(out, d, south(T.x, T.z + T.hz), T.hx, -0.3, d ? [slit(15.15, 16.25, 17.25), slit(17.1, 16.25, 17.25), slit(15.8, 11.3, 13.2), long] : [long]);
  side(out, d, west(T.x - T.hx, T.z), T.hz, 0, [{ u: 14.9 - T.z, half: 0.2, low: 11.2, spring: 13.4, rise: 0, kind: 'flat' }]);
  side(out, d, north(T.x, T.z - T.hz), T.hx, 0);
  side(out, d, east(T.x + T.hx, T.z), T.hz, 0.3);
  if (d === 0) light(out, 0, south(T.x, T.z + T.hz), long);
  for (const [sx, sz] of [[-1, 1], [-1, -1], [1, -1]]) clasp(out, d, sx, sz);
  // Cornice, parapet and battlements.
  const ring = rect(T.x - T.hx, T.z - T.hz, T.x + T.hx, T.z + T.hz);
  if (d === 0) mould(out, 'dress', ring, [[0, 27.2], [0.32, 27.5], [0.32, 27.75], [0.02, 27.85]], RED);
  else mould(out, 'dress', ring, [[0, 27.05], [0.12, 27.05], [0.12, 27.3], [0.24, 27.36], [0.24, 27.5], [0.36, 27.56], [0.36, 27.72], [0.02, 27.86]], RED);
  const n = 12;
  for (const [F, h] of [[south(T.x, T.z + T.hz), T.hx], [north(T.x, T.z - T.hz), T.hx], [west(T.x - T.hx, T.z), T.hz], [east(T.x + T.hx, T.z), T.hz]]) {
    const top = d < 2 ? 29.2 : 29.04,
      w = (2 * h) / (n * 2 - 1);
    flat(out, 'brick', F, -h, h, 27.6, top, 0.02, TOWER.map((v, i) => v * 0.8 + SOOT[i] * 0.2));
    face(out, 'brick', [F.P(-h, 26.5, -0.36), F.P(h, 26.5, -0.36), F.P(h, top, -0.36), F.P(-h, top, -0.36)], outOf(F, -1), TOWER);
    face(out, 'dress', [F.P(-h - 0.02, top, 0.02), F.P(h + 0.02, top, 0.02), F.P(h + 0.02, top, -0.36), F.P(-h - 0.02, top, -0.36)], UP, COPING);
    if (d > 1) for (const i of range(n)) {
      const a = -h + i * 2 * w;
      stud2(out, 'brick', shift(F, -0.17), a, a + w, 29.0, 29.36, 0.38, TOWER.map((v, k) => v * 0.8 + SOOT[k] * 0.2));
    }
    if (d === 3) for (const i of range(30)) stud(out, 'dress', F, mix(-h, h, (i + 0.25) / 30), mix(-h, h, (i + 0.75) / 30), 27.1, 27.32, 0.1, 0.23, COPING, { bottom: true, top: false });
  }
  face(out, 'dark', rect(T.x - T.hx + 0.3, T.z - T.hz + 0.3, T.x + T.hx - 0.3, T.z + T.hz - 0.3).map(([x, z]) => [x, 27.9, z]), UP, LEAD);
  // Two rainwater pipes with hopper heads on the west side.
  if (d > 0) {
    const F = west(T.x - T.hx, T.z);
    for (const u of [-2.75, 2.95]) {
      const o = u < 0 ? 0 : 0;
      stud(out, 'dark', F, u - 0.07, u + 0.07, 0, 26.2, 0.05 + o, 0.2 + o, IRON);
      stud(out, 'dark', F, u - 0.3, u + 0.3, 25.9, 26.5, 0, 0.42, IRON, { bottom: true });
    }
  }
  // Round stair turret at the south-east corner, stepping in under sloping rings and ending in a leaning spirelet.
  const c = [20.12, 18.75],
    sides = pick(d, 6, 8, 12, 24);
  const rows = d === 0 ? [[FOOT, 1.65], [9.2, 1.6], [13.9, 1.48], [20, 1.25]] : [[FOOT, 1.82], [-0.3, 1.82], [-0.15, 1.66], [9.0, 1.62], [9.05, 1.72], [9.25, 1.72], [10.1, 1.5], [13.7, 1.5], [13.75, 1.6], [13.92, 1.6], [14.7, 1.38], [17.0, 1.38], [17.05, 1.48], [17.22, 1.48], [17.95, 1.25], [19.85, 1.25], [19.9, 1.4], [20.05, 1.4]];
  turn(out, 'brick', c, rows, sides, TOWER, { capTop: false });
  if (d > 1) for (const [y, Y, r, q] of [[9.27, 10.12, 1.73, 1.51], [13.94, 14.72, 1.61, 1.39], [17.24, 17.97, 1.49, 1.26]]) turn(out, 'dress', c, [[y, r], [Y, q]], sides, SOOT, { capTop: false, capBottom: false });
  const tip = [20.62, 25.9, 19.3],
    m = pick(d, 6, 8, 8, 8);
  for (const i of range(m)) {
    const p = (k) => [c[0] + 1.42 * Math.cos((k / m) * TAU + TAU / 16), 20.02, c[1] + 1.42 * Math.sin((k / m) * TAU + TAU / 16)],
      a = ((i + 0.5) / m) * TAU + TAU / 16;
    face(out, 'brick', [p(i), p(i + 1), tip], [Math.cos(a), 0.3, Math.sin(a)], SOOT.map((v, k) => v * 0.55 + TOWER[k] * 0.45));
  }
  face(out, 'brick', range(m).map((k) => [c[0] + 1.42 * Math.cos((k / m) * TAU + TAU / 16), 20.02, c[1] + 1.42 * Math.sin((k / m) * TAU + TAU / 16)]), DOWN, SOOT);
  if (d > 0) turn(out, 'dress', [tip[0], tip[2]], [[25.6, 0.12], [25.95, 0.26], [26.15, 0.26], [26.3, 0.08]], pick(d, 4, 4, 6, 10), RED);
  // Slits in the turret.
  if (d > 1) for (const [y, Y, r, a] of [[5.55, 6.95, 1.64, 1.2], [12.0, 13.1, 1.5, 1.75], [15.6, 16.6, 1.38, 0.8]]) {
    const F = facade([c[0] + r * 0.985 * Math.cos(a), c[1] + r * 0.985 * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    stud(out, 'dress', F, -0.27, 0.27, y - 0.1, Y + 0.1, -0.1, 0.05, RED, { bottom: true });
    flat(out, 'glass', F, -0.16, 0.16, y, Y, 0.06, GLASS);
  }
}

function draw(out, d) {
  nave(out, d);
  front(out, d);
  aisles(out, d);
  transepts(out, d);
  porch(out, d);
  const aisle = CX - AISLE.wall,
    tr = CX - 16.45;
  leanTo(out, d, aisle, TR.z + TR.half - 0.1, -0.85, 1.85, { top: 4.75, eave: 2.35, windows: [-3.45, -2.5] });
  leanTo(out, d, aisle, 4.6, 9.4, 1.85, { top: 4.85, eave: 2.35, ends: [-1], windows: [6.2, 7.2] });
  leanTo(out, d, tr, -14.55, -10.3, 3.2, { top: 4.95, eave: 2.42, windows: [-12.55, -11.7], low: 1.4, door: { u: 0.45 - 0.95, half: 0.42, low: 0.45, spring: 2.3, rise: 0.22, kind: 'segment' } });
  chapel(out, d);
  tower(out, d);
}

const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['brick', 'dress', 'slate', 'stone', 'dark', 'glass'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
