/**
 * Sacred Heart Cathedral, Broken Hill: the Gothic cathedral of 1903-1905 by W. T. Knox, of rough brown-grey stone with
 * painted dressings under steep corrugated roofs, with a square battlemented tower beside its front that carries a tall
 * metal cross, a gabled porch, a low row of confessionals on the street side, a chancel and gabled side wings.
 *
 * Frame (footprint.json): origin inside the nave, +Z towards Lane Street (south-east), Y = 0 the ground at the front. The
 * parts are written in the units of the camera solution (front wall at z = 0, axis at x = 0, string course at y = 0) and
 * `placed` turns them into metres: three photographs from the street corners were fitted together for the plan and all
 * heights, and scaled so that length and width agree best with the mapped outline.
 * Side s = -1 is the street side (south-west), s = 1 the other. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, TAU, UP, alongOf, arch, block, face, flat, grown, mix, mould, outOf, pane, pick, range, rect, rod, shift, span, stairs, strip, stud, stud2, surround, turn, wallTo } from './parts.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_basalt', roughness: 0.92 },
  iron: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.7 },
  dress: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  metal: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.6 },
  dark: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const STONE = rgb('a6866f'),
  FOOTING = rgb('a0806a'),
  DRESS = rgb('b98b70'),
  DRESS2 = rgb('a87c63'),
  ROOF = rgb('70706d'),
  GUTTER = rgb('3c3a39'),
  SOFFIT = rgb('5c5049'),
  GLASS = rgb('4c4f55'),
  LINES = rgb('74777a'),
  LOUVRE = rgb('5d463c'),
  SLAT = rgb('a9a298'),
  DOOR = rgb('a5b3a4'),
  DOOR2 = rgb('8d9c8e'),
  GREEN = rgb('3f6b52'),
  CROSS = rgb('b89d8a'),
  PALE = rgb('cfc6bb'),
  POLE = rgb('a3a5a7'),
  RENDER = rgb('93583a'),
  FASCIA = rgb('a7b6a9'),
  STEP = rgb('b19a88');

const SCALE = 0.96,
  AT = [0.6, 2.3, 16.1],
  FOOT = -5.2;
/** Turns the units of the camera solution into model metres. */
function placed(out) {
  const at = (p) => p.map((v, i) => AT[i] + SCALE * v),
    flatAt = ([x, z]) => [AT[0] + SCALE * x, AT[2] + SCALE * z];
  return {
    addQuad: (slot, ref, points, ...rest) => out.addQuad(slot, ref, points.map(at), ...rest),
    addTriangle: (slot, ref, points, ...rest) => out.addTriangle(slot, ref, points.map(at), ...rest),
    addConvexPolygon: (slot, ref, points, ...rest) => out.addConvexPolygon(slot, ref, points.map(at), ...rest),
    addCap: (slot, ref, ring, holes, height, ...rest) => out.addCap(slot, ref, ring.map(flatAt), holes.map((h) => h.map(flatAt)), (...p) => AT[1] + SCALE * height(...p), ...rest),
  };
}

/** Facades whose u starts at the middle of the thing they belong to. */
const front = (x, z) => facade([x, z], [1, 0]),
  back = (x, z) => facade([x, z], [-1, 0]),
  left = (x, z) => facade([x, z], [0, 1]),
  right = (x, z) => facade([x, z], [0, -1]),
  sideOf = (s, x, z) => (s < 0 ? left(x, z) : right(x, z));
const steps = (d) => pick(d, 1, 2, 3, 6);
const lancet = (u, half, low, top, k = 1.5) => ({ u, half, low, spring: top - half * k, rise: half * k, kind: 'pointed' });

/** Slats or lead lines over a pane. */
function filling(out, d, F, hole, deep, fill) {
  if (d < 3) return;
  const line = arch(hole, steps(d)),
    high = hole.spring + hole.rise * 0.72,
    wide = (y) => (y > hole.spring ? hole.half * Math.max(0.15, 1 - Math.pow((y - hole.spring) / (hole.rise || 1), 1.5)) : hole.half);
  if (fill === 'louvre') {
    const n = Math.round((high - hole.low) / 0.22);
    for (const i of range(n)) {
      const y = mix(hole.low, high, (i + 0.3) / n),
        w = wide(y);
      face(out, 'dark', [F.P(hole.u - w, y, 0.12 - deep), F.P(hole.u + w, y, 0.12 - deep), F.P(hole.u + w, y + 0.13, 0.02 - deep), F.P(hole.u - w, y + 0.13, 0.02 - deep)], outOf(F), SLAT);
    }
    return;
  }
  const n = Math.max(1, Math.round((high - hole.low) / 0.75));
  for (const i of range(n)) {
    const y = mix(hole.low, high, (i + 0.8) / n),
      w = wide(y);
    flat(out, 'glass', F, hole.u - w, hole.u + w, y - 0.02, y + 0.02, 0.015 - deep, LINES);
  }
  if (line.length) flat(out, 'glass', F, hole.u - 0.012, hole.u + 0.012, hole.low, high, 0.012 - deep, LINES);
}
/**
 * A pointed or square light: painted splays that narrow to the pane, a flat painted margin on the wall and, when `hood`
 * is set, a projecting hood mould over the head. The wall has the hole at levels 2 and 3.
 */
function light(out, d, F, hole, { ring = 0.16, splay = 0.12, deep = 0.32, fill = 'glass', hood = true, sill = true, tint = fill === 'glass' ? GLASS : LOUVRE } = {}) {
  const n = steps(d),
    slot = fill === 'glass' ? 'glass' : 'dark',
    inner = grown(hole, -splay);
  if (d < 2) {
    if (d) pane(out, 'dress', F, arch(grown(hole, ring), n), 0.03, DRESS);
    return pane(out, slot, F, arch(inner, n), 0.06, tint);
  }
  const line = arch(hole, n),
    glass = arch(inner, n);
  surround(out, 'dress', F, hole, ring, 0.03, DRESS, n);
  strip(out, 'dress', F, line, glass, 0.03, -deep, DRESS2);
  pane(out, slot, F, glass, -deep, tint);
  filling(out, d, F, inner, deep, fill);
  const [a, b] = [hole.u - hole.half, hole.u + hole.half];
  face(out, 'dress', [F.P(a, hole.low, 0.03), F.P(b, hole.low, 0.03), F.P(b - splay, hole.low, -deep), F.P(a + splay, hole.low, -deep)], UP, DRESS);
  if (sill) stud(out, 'dress', F, a - ring - 0.06, b + ring + 0.06, hole.low - 0.2, hole.low, 0, 0.05, DRESS, { bottom: true });
  if (hood && hole.rise) hooded(out, d, F, hole, ring);
}
/** The hood mould over a pointed head, with its two stops. */
function hooded(out, d, F, hole, ring, wide = 0.12, proud = 0.13) {
  const n = steps(d),
    arc = (by) => arch({ ...grown(hole, by), low: hole.spring - 0.3 }, n),
    [o, i] = [arc(ring + wide), arc(ring - 0.02)];
  strip(out, 'dress', F, o, i, proud, proud, DRESS);
  strip(out, 'dress', F, o, o, 0, proud, DRESS);
  strip(out, 'dress', F, i, i, proud, 0, DRESS2);
  for (const k of SIDES) {
    const [a, b] = span(hole.u + k * (hole.half + ring - 0.02), hole.u + k * (hole.half + ring + wide + 0.05));
    stud(out, 'dress', F, a, b, hole.spring - 0.44, hole.spring - 0.28, 0, proud + 0.03, DRESS, { bottom: true });
  }
}

/** A coping lying on a line of [u, y] from left to right, from depth d0 (back) to d1 (front). */
function coping(out, d, F, line, d0, d1, thick, color = DRESS) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, y], [b, Y]] = [line[i], line[i + 1]],
      up = [-(Y - y) * F.along[0], b - a, -(Y - y) * F.along[1]];
    face(out, 'dress', [F.P(a, y + thick, d1), F.P(b, Y + thick, d1), F.P(b, Y + thick, d0), F.P(a, y + thick, d0)], up, color);
    if (d > 0) face(out, 'dress', [F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y, d0), F.P(a, y, d0)], up.map((v) => -v), color);
    face(out, 'dress', [F.P(a, y, d1), F.P(b, Y, d1), F.P(b, Y + thick, d1), F.P(a, y + thick, d1)], outOf(F), color);
    face(out, 'dress', [F.P(a, y, d0), F.P(b, Y, d0), F.P(b, Y + thick, d0), F.P(a, y + thick, d0)], outOf(F, -1), color);
  }
  if (d > 0) for (const [[u, y], k] of [[line[0], -1], [line.at(-1), 1]]) face(out, 'dress', [F.P(u, y, d0), F.P(u, y, d1), F.P(u, y + thick, d1), F.P(u, y + thick, d0)], alongOf(F, k), color);
}
/** The back and ends of a gable wall that stands up over a roof. */
function gableBack(out, F, line, low, thick) {
  face(out, 'stone', [F.P(line[0][0], low, -thick), ...line.map(([u, y]) => F.P(u, y, -thick)), F.P(line.at(-1)[0], low, -thick)], outOf(F, -1), STONE);
  for (const [[u, y], k] of [[line[0], -1], [line.at(-1), 1]]) if (y > low + 0.01) face(out, 'stone', [F.P(u, low, -thick), F.P(u, low, 0), F.P(u, y, 0), F.P(u, y, -thick)], alongOf(F, k), STONE);
}
/** A kneeler at the foot of a gable coping: a corbelled block under a little gablet, from depth d0 to d1. */
function kneeler(out, d, F, a, b, y, k, { d0 = -0.72, d1 = 0.16, high = 0.62 } = {}) {
  if (d === 0) return;
  const m = (a + b) / 2,
    box = (p, q, lo, hi, e) => {
      stud(out, 'dress', F, p, q, lo, hi, d0, e, DRESS, { bottom: true });
      face(out, 'dress', [F.P(p, lo, d0), F.P(q, lo, d0), F.P(q, hi, d0), F.P(p, hi, d0)], outOf(F, -1), DRESS);
    };
  box(a, b, y - 0.02, y + high * 0.75, d1);
  if (d > 1) box(...(k < 0 ? [a + 0.14, b] : [a, b - 0.14]), y - high * 0.7, y - 0.02, d1 - 0.05);
  const Y = y + high * 0.75,
    T = Y + high;
  for (const [q, s] of [[d1 + 0.02, 1], [d0, -1]]) face(out, 'dress', [F.P(a - 0.03, Y, q), F.P(b + 0.03, Y, q), F.P(m, T, q)], outOf(F, s), DRESS);
  for (const [u, s] of [[a - 0.03, -1], [b + 0.03, 1]]) face(out, 'dress', [F.P(u, Y, d0), F.P(u, Y, d1 + 0.02), F.P(m, T, d1 + 0.02), F.P(m, T, d0)], [s * F.along[0], 0.7, s * F.along[1]], DRESS);
  face(out, 'dress', [F.P(a - 0.03, Y, d0), F.P(b + 0.03, Y, d0), F.P(b + 0.03, Y, d1 + 0.02), F.P(a - 0.03, Y, d1 + 0.02)], DOWN, DRESS);
}

/** A stepped buttress on a wall from u = a to b: stages [top of the upright, depth, rise of the sloping offset]. */
function buttress(out, d, F, a, b, stages, { foot = FOOT, plinth = 0 } = {}) {
  const list = d === 0 ? [[stages.at(-1)[0], stages.at(-1)[1], stages.at(-1)[2]]] : stages;
  let y = foot;
  list.forEach(([Y, q, rise], i) => {
    const r = i + 1 < list.length ? list[i + 1][1] : 0,
      Z = Y + rise,
      e = d > 1 ? 0.05 : 0;
    stud(out, 'stone', F, a, b, y, Y, 0, q, STONE, { top: false });
    face(out, 'dress', [F.P(a - e, Y, q + e), F.P(b + e, Y, q + e), F.P(b + e, Z, r), F.P(a - e, Z, r)], [F.normal[0], 0.6, F.normal[1]], DRESS);
    for (const [u, k] of [[a - e, -1], [b + e, 1]]) face(out, 'dress', r > 0 ? [F.P(u, Y, r - 0.02), F.P(u, Y, q + e), F.P(u, Z, r)] : [F.P(u, Y, 0), F.P(u, Y, q + e), F.P(u, Z, 0)], alongOf(F, k), DRESS);
    if (e) {
      face(out, 'dress', [F.P(a - e, Y, 0), F.P(b + e, Y, 0), F.P(b + e, Y, q + e), F.P(a - e, Y, q + e)], DOWN, DRESS);
      // The middle offset is of two slabs, one over the other.
      if (d === 3 && r > 0) {
        const m = (Y + Z) / 2,
          p = (q + e + r) / 2;
        stud(out, 'dress', F, a - e, b + e, m - 0.05, m + 0.02, 0, p + 0.05, DRESS2, { bottom: true });
      }
    }
    y = Y;
  });
  if (plinth !== null) base(out, d, shift(F, list[0][1]), a - 0.12, b + 0.12, plinth, list[0][1]);
}
/** The two sloping courses at the foot of every wall; `closed` is how far the ends go back. */
function base(out, d, F, a, b, y = 0, closed = 0) {
  if (d === 0) return;
  if (d === 1) return flat(out, 'dress', F, a, b, y - 0.26, y - 0.02, 0.05, DRESS);
  for (const [Y, q, low] of [[y - 0.14, 0.12, y - 0.95], [y - 0.98, 0.24, FOOT]]) {
    stud(out, 'stone', F, a, b, low, Y, -closed, q, FOOTING, { top: false });
    stud(out, 'dress', F, a, b, Y - 0.14, Y, -closed, q + 0.03, DRESS, { bottom: true, top: false });
    face(out, 'dress', [F.P(a, Y, q + 0.03), F.P(b, Y, q + 0.03), F.P(b, Y + 0.13, q - 0.12), F.P(a, Y + 0.13, q - 0.12)], [F.normal[0], 0.6, F.normal[1]], DRESS);
    for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'dress', closed ? [F.P(u, Y, -closed), F.P(u, Y, q + 0.03), F.P(u, Y + 0.13, q - 0.12), F.P(u, Y + 0.13, -closed)] : [F.P(u, Y, q - 0.12), F.P(u, Y, q + 0.03), F.P(u, Y + 0.13, q - 0.12)], alongOf(F, k), DRESS);
  }
}
/** A roof plane with its thickness at the eave: corners eave a, eave b, upper b, upper a. */
function plane(out, d, a, b, B, A, { thick = 0.14, tint = ROOF } = {}) {
  const u = b.map((v, i) => v - a[i]),
    v = A.map((q, i) => q - a[i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    k = n[1] < 0 ? -1 : 1,
    up = n.map((q) => q * k);
  face(out, 'iron', [a, b, B, A], up, tint);
  const low = (p) => [p[0], p[1] - thick, p[2]];
  face(out, 'metal', [a, b, low(b), low(a)], [up[0], 0, up[2]], GUTTER);
  face(out, 'metal', [low(a), low(b), low(B), low(A)], up.map((q) => -q), SOFFIT);
  if (d > 0) for (const [p, q, e] of [[a, A, -1], [b, B, 1]]) face(out, 'metal', [p, q, low(q), low(p)], u.map((c) => c * e), GUTTER);
}
const gutter = (out, d, F, a, b, y, reach) => d > 1 && stud(out, 'metal', F, a, b, y - 0.16, y + 0.02, reach, reach + 0.13, GUTTER, { bottom: true });
/** A rainwater pipe with its hopper. */
function pipe(out, d, F, u, y, Y) {
  if (d < 2) return;
  stud(out, 'metal', F, u - 0.055, u + 0.055, y, Y, 0.02, 0.15, GUTTER);
  stud(out, 'metal', F, u - 0.13, u + 0.13, Y - 0.45, Y, 0.02, 0.24, GUTTER, { bottom: true });
}
/** A wheel cross on a small gabled base, or a plain one. */
function cross(out, d, F, u, y, high, { wheel = true, color = CROSS } = {}) {
  const w = high * 0.055,
    m = y + high * 0.72,
    r = high * 0.27,
    foot = high * 0.13;
  if (d === 0) return stud2(out, 'dress', F, u - w * 2, u + w * 2, y - 0.1, y + high, w * 3, color);
  // The base, drawn in to the shaft.
  const at = F.P(u, 0, 0);
  turn(out, 'dress', [at[0], at[2]], [[y - 0.25, foot * 1.9], [y + high * 0.14, foot * 1.2], [y + high * 0.2, foot * 0.7]], 4, DRESS, { rotation: TAU / 8 + Math.atan2(F.along[1], F.along[0]) });
  stud2(out, 'dress', F, u - w, u + w, y + high * 0.15, y + high, w * 2, color);
  stud2(out, 'dress', F, u - r, u + r, m - w, m + w, w * 1.9, color, true);
  if (!wheel || d < 2) return;
  const n = pick(d, 4, 6, 8, 16),
    ring = (q) => range(n + 1).map((i) => [u + q * Math.cos((i * TAU) / n), m + q * Math.sin((i * TAU) / n)]),
    [o, i] = [ring(r * 0.86), ring(r * 0.62)];
  for (const [k, q] of [[1, w * 0.8], [-1, -w * 0.8]]) for (let j = 0; j < n; j++) face(out, 'dress', [F.P(...o[j], q), F.P(...o[j + 1], q), F.P(...i[j + 1], q), F.P(...i[j], q)], outOf(F, k), color);
  for (const [line, k] of [[o, 1], [i, -1]]) for (let j = 0; j < n; j++) {
    const c = [(line[j][0] + line[j + 1][0]) / 2 - u, (line[j][1] + line[j + 1][1]) / 2 - m];
    face(out, 'dress', [F.P(...line[j], w * 0.8), F.P(...line[j + 1], w * 0.8), F.P(...line[j + 1], -w * 0.8), F.P(...line[j], -w * 0.8)], [k * c[0] * F.along[0], k * c[1], k * c[0] * F.along[1]], color);
  }
}

// ---- nave
const NAVE = { wall: 7.38, over: 7.62, eave: 6.95, ridge: 15.62, back: -31 },
  PITCH = (NAVE.ridge - NAVE.eave) / NAVE.over;
const roofAt = (w) => NAVE.ridge - PITCH * Math.abs(w);
const gableLine = (half, at, over = 0.3) => [[-half, at(half) + over], [0, at(0) + over], [half, at(half) + over]];
const BAYS = [-2.35, -6.7, -11.15, -15.65, -20.15, -24.4, -28.6];
const PIERS = [-4.45, -8.8, -13.15, -17.5, -21.85, -26.0, -30.3];
const SIDE_STAGES = [[1.85, 0.95, 0.85], [5.25, 0.6, 0.68]];

/** A gable with coping, kneelers and cross in front of a pitched roof. */
function gableEnd(out, d, F, half, at, { y0 = FOOT, holes = [], low, over = 0.3, thick = 0.5, crossHigh = 1.95, wheel = true, color = CROSS, kneel = 0.95, n = steps(d) } = {}) {
  const line = gableLine(half, at, over);
  wallTo(out, 'stone', F, y0, line, d > 1 ? holes : [], STONE, { steps: n });
  gableBack(out, F, line, low ?? at(half) - 0.4, thick);
  const e = half + 0.22;
  coping(out, d, F, gableLine(e, at, over + 0.01), -thick - 0.14, 0.14, 0.32);
  for (const k of SIDES) kneeler(out, d, F, ...span(k * (e - 0.42), k * (e + kneel * 0.42)), at(e) + over - 0.42, k, { d0: -thick - 0.16, d1: 0.17, high: 0.55 * Math.min(1, 0.35 + kneel * 0.65) });
  cross(out, d, shift(F, -thick / 2), 0, at(0) + over + 0.3, crossHigh, { wheel, color });
}

function nave(out, d) {
  const N = NAVE;
  for (const s of SIDES) {
    plane(out, d, [s * N.over, N.eave, N.back + 0.3], [s * N.over, N.eave, -0.3], [0, N.ridge, -0.3], [0, N.ridge, N.back + 0.3]);
    const F = sideOf(s, s * N.wall, 0),
      u = (z) => -s * z,
      top = roofAt(N.wall) - 0.12,
      [a, b] = [Math.min(u(N.back), u(0)), Math.max(u(N.back), u(0))];
    // The street side has short lights over the confessionals, a door in the fourth bay and a tall light in the third.
    const bays = s < 0 ? BAYS.slice(2).filter((_, i) => i !== 1) : BAYS.slice(0, 3).concat(BAYS[5]),
      lights = bays.map((z) => lancet(u(z), 0.44, s < 0 ? (z === BAYS[2] ? 0.72 : 2.62) : 1.0, 5.95)),
      door = s < 0 ? { u: u(-15.65), half: 1.0, low: -0.9, spring: 1.45, rise: 1.85, kind: 'pointed' } : null;
    wallTo(out, 'stone', F, FOOT, [[a, top], [b, top]], d > 1 ? [...lights, ...(door ? [door] : [])] : [], STONE, { steps: steps(d) });
    for (const h of lights) light(out, d, F, h);
    if (d > 0) stud(out, 'dress', F, a, b, N.eave - 0.32, N.eave - 0.12, 0, 0.12, DRESS, { bottom: d > 1 });
    gutter(out, d, F, a + 0.5, b - 0.5, N.eave, N.over - N.wall - 0.02);
    for (const z of PIERS) {
      if (s < 0 && z > -7) continue;
      if (s > 0 && z < -27) continue;
      if (d === 0 && z !== PIERS[1] && z !== PIERS[3] && z !== PIERS[5]) continue;
      buttress(out, d, F, u(z) - 0.34, u(z) + 0.34, SIDE_STAGES);
    }
    if (door) {
      base(out, d, F, u(-31), u(-26.4));
      base(out, d, F, u(-17.2), door.u - 1.3);
      base(out, d, F, door.u + 1.3, u(-5.4));
      sideDoor(out, d, F, door);
    } else {
      base(out, d, F, u(-0.3), u(-14.2));
      base(out, d, F, u(-19.4), u(-28.2));
    }
    for (const z of s < 0 ? [-12.6, -22.75] : [-3.75, -12.4, -21.1]) pipe(out, d, F, u(z), s < 0 && z < -20 ? 2.4 : FOOT, N.eave - 0.1);
  }
  gableEnd(out, d, back(0, N.back), N.wall, roofAt, { low: 6.2, y0: 5, crossHigh: 1.7 });
  // The parts of the rear wall that show beside the chancel, below the gable.
  for (const s of SIDES) flat(out, 'stone', back(0, N.back), ...span(s * CH.half, s * N.wall), FOOT, 5, 0, STONE);
  // Ridge capping and the three ridge ventilators.
  if (d > 0) for (const s of SIDES) {
    if (d > 1) face(out, 'iron', [[0, N.ridge + 0.05, N.back + 0.4], [0, N.ridge + 0.05, -0.4], [s * 0.2, roofAt(0.2) + 0.03, -0.4], [s * 0.2, roofAt(0.2) + 0.03, N.back + 0.4]], [s, 1, 0], ROOF);
    for (const z of [-7, -16.2, -24.5]) {
      const [p, q] = [z - 1.1, z + 1.1];
      face(out, 'iron', [[0, N.ridge + 0.2, p], [0, N.ridge + 0.2, q], [s * 0.42, N.ridge - 0.12, q], [s * 0.42, N.ridge - 0.12, p]], [s, 1, 0], ROOF);
      face(out, 'metal', [[s * 0.42, N.ridge - 0.12, p], [s * 0.42, N.ridge - 0.12, q], [s * 0.42, roofAt(0.42) - 0.02, q], [s * 0.42, roofAt(0.42) - 0.02, p]], [s, 0, 0], ROOF);
      for (const [e, k] of [[p, -1], [q, 1]]) face(out, 'metal', [[0, N.ridge + 0.2, e], [s * 0.42, N.ridge - 0.12, e], [s * 0.42, roofAt(0.42) - 0.02, e], [0, N.ridge - 0.02, e]], [0, 0, k], GUTTER);
    }
  }
}
/** A boarded door under a pointed head, deep in moulded jambs. */
function doorway(out, d, F, hole, { ring = 0.2, splay = 0.2, deep = 0.45, hood = true, bar = 1.45 } = {}) {
  const n = steps(d),
    inner = grown(hole, -splay);
  if (d < 2) {
    if (d) pane(out, 'dress', F, arch(grown(hole, ring), n), 0.03, DRESS);
    return pane(out, 'dark', F, arch(inner, n), 0.06, DOOR);
  }
  const line = arch(hole, n),
    mid = arch(grown(hole, -splay / 2), n),
    leaf = arch(inner, n);
  surround(out, 'dress', F, hole, ring, 0.03, DRESS, n);
  strip(out, 'dress', F, line, mid, 0.03, -deep / 3, DRESS2);
  strip(out, 'dress', F, mid, leaf, -deep / 3, -deep / 3, DRESS);
  strip(out, 'dress', F, leaf, leaf, -deep / 3, -deep, DRESS2);
  pane(out, 'dark', F, leaf, -deep, DOOR);
  if (hood) hooded(out, d, F, hole, ring, 0.16, 0.16);
  const [a, b] = [inner.u - inner.half, inner.u + inner.half];
  stud(out, 'dark', F, a, b, bar - 0.04, bar + 0.04, -deep, 0.05 - deep, DOOR2, { bottom: true });
  if (d < 3) return;
  const boards = 8;
  for (const i of range(boards - 1)) {
    const u = mix(a, b, (i + 1) / boards),
      w = Math.abs(u - inner.u) / inner.half;
    flat(out, 'dark', F, u - 0.012, u + 0.012, hole.low, inner.spring + inner.rise * Math.max(0, 1 - Math.pow(w, 1.6)) * 0.95, 0.012 - deep, DOOR2);
  }
  flat(out, 'metal', F, inner.u - 0.012, inner.u + 0.012, hole.low, bar, 0.016 - deep, GUTTER);
}
function sideDoor(out, d, F, hole) {
  doorway(out, d, F, hole);
  if (d > 1) face(out, 'dress', [F.P(hole.u - 1, -0.9, 0.05), F.P(hole.u + 1, -0.9, 0.05), F.P(hole.u + 1, -0.9, -0.5), F.P(hole.u - 1, -0.9, -0.5)], UP, STEP);
  stairs(out, 'dress', F, hole.u - 1.25, hole.u + 1.25, -1.6, -0.9, 0, 1.9, pick(d, 1, 2, 4, 4), STEP, FOOT);
  if (d > 1) for (const k of SIDES) railing(out, F, hole.u + k * 1.3, [[0.1, 0.05], [1.9, -0.65]], 0.95);
}
/** A green iron handrail over a line of [depth, height]. */
function railing(out, F, u, line, high) {
  for (let i = 0; i + 1 < line.length; i++) rod(out, 'metal', F.P(u, line[i][1], line[i][0]), F.P(u, line[i + 1][1], line[i + 1][0]), 0.035, 0.035, GREEN);
  for (const [q, y] of line) rod(out, 'metal', F.P(u, y, q), F.P(u, y - high, q), 0.03, 0.03, GREEN);
}

function entrance(out, d) {
  const F = front(0, 0),
    big = { u: 0, half: 2.06, low: 6.45, spring: 8.95, rise: 3.62, kind: 'pointed' },
    sides = SIDES.map((s) => lancet(s * 4.17, 0.46, 1.62, 8.42)),
    n = pick(d, 2, 3, 4, 9);
  gableEnd(out, d, F, NAVE.wall, roofAt, { holes: [big, ...sides], low: 6.2, n: d > 1 ? n : 1 });
  for (const h of sides) light(out, d, F, h, { sill: true });
  base(out, d, F, -5.5, 7.4);
  // Three lights cut in a painted slab under one arch.
  const lights = [lancet(0, 0.52, 6.45, 12.05, 1.5), ...SIDES.map((s) => lancet(s * 1.36, 0.42, 6.45, 10.05, 1.5))],
    T = shift(F, -0.16);
  if (d < 2) {
    pane(out, 'dress', F, arch(grown(big, 0.2), n), 0.03, DRESS);
    for (const h of lights) pane(out, 'glass', F, arch(grown(h, -0.12), 1), 0.07, GLASS);
  } else {
    const line = arch(big, n);
    surround(out, 'dress', F, big, 0.2, 0.03, DRESS, n);
    strip(out, 'dress', F, line, line, 0.03, -0.16, DRESS2);
    wallTo(out, 'dress', T, big.low, line.slice(1, -1), lights, DRESS, { steps: steps(d) });
    for (const h of lights) {
      const inner = grown(h, -0.14),
        [o, i] = [arch(h, steps(d)), arch(inner, steps(d))];
      strip(out, 'dress', T, o, i, 0, -0.34, DRESS2);
      pane(out, 'glass', T, i, -0.34, GLASS);
      filling(out, d, T, inner, 0.34, 'glass');
    }
    face(out, 'dress', [F.P(-2.06, big.low, 0.03), F.P(2.06, big.low, 0.03), F.P(2.06, big.low, -0.5), F.P(-2.06, big.low, -0.5)], UP, DRESS);
    stud(out, 'dress', F, -2.32, 2.32, big.low - 0.24, big.low, 0, 0.08, DRESS, { bottom: true });
    hooded(out, d, F, big, 0.18, 0.14, 0.15);
  }
  // The pair of buttresses at the free corner.
  const corner = [[1.95, 0.95, 0.95], [5.35, 0.6, 0.95]];
  buttress(out, d, F, 6.55, 7.3, corner);
  buttress(out, d, right(NAVE.wall, 0), 0.12, 0.92, corner);
}

// ---- porch
const PORCH = { x: 0.27, half: 2.2, z: 3.35, ridge: 6.02, over: 2.42, eave: 3.9 };
function porch(out, d) {
  const P = PORCH,
    F = front(P.x, P.z),
    k0 = (P.ridge - P.eave) / P.over,
    at = (w) => P.ridge - k0 * Math.abs(w),
    pair = SIDES.map((s) => ({ u: s * 0.5, half: 0.4, low: 0.55, spring: 2.86, rise: 0, kind: 'flat' }));
  gableEnd(out, d, F, P.half, at, { holes: pair, low: 3.4, over: 0.26, thick: 0.4, crossHigh: 1.0, wheel: false, color: PALE, kneel: 0.5 });
  if (d < 2) {
    if (d) flat(out, 'dress', F, -1.1, 1.1, 0.35, 3.08, 0.03, DRESS);
    for (const h of pair) if (d) flat(out, 'glass', F, h.u - 0.32, h.u + 0.32, 0.6, 2.8, 0.06, GLASS);
  } else {
    for (const h of pair) light(out, d, F, h, { ring: 0.1, splay: 0.08, deep: 0.28, sill: false });
    for (const [a, b, y, Y] of [[-1.12, -0.9, 0.35, 3.1], [0.9, 1.12, 0.35, 3.1], [-1.12, 1.12, 2.86, 3.1], [-1.12, 1.12, 0.3, 0.55]]) stud(out, 'dress', F, a, b, y, Y, 0, 0.06, DRESS, { bottom: true });
  }
  base(out, d, F, -P.half, P.half);
  for (const s of SIDES) {
    plane(out, d, [P.x + s * P.over, P.eave, 0], [P.x + s * P.over, P.eave, P.z - 0.2], [P.x, P.ridge, P.z - 0.2], [P.x, P.ridge, 0]);
    const G = sideOf(s, P.x + s * P.half, 0),
      u = (z) => -s * z,
      hole = { u: u(1.15), half: 0.83, low: -1.1, spring: 1.75, rise: 1.3, kind: 'pointed' },
      [a, b] = span(u(0), u(P.z)),
      top = at(P.half) - 0.1;
    wallTo(out, 'stone', G, FOOT, [[a, top], [b, top]], d > 1 ? [hole] : [], STONE, { steps: steps(d) });
    doorway(out, d, G, hole, { ring: 0.17, splay: 0.17, deep: 0.35, hood: false, bar: 1.5 });
    base(out, d, G, ...span(u(2.2), u(P.z)));
    gutter(out, d, G, a + (s > 0 ? 0.4 : 0), b - (s < 0 ? 0.4 : 0), P.eave, P.over - P.half - 0.02);
    pipe(out, d, G, u(P.z - 0.28), FOOT, P.eave - 0.1);
    const small = [[1.15, 0.8, 0.6], [2.6, 0.45, 0.72]];
    buttress(out, d, F, ...span(s * 1.25, s * 2.0), small);
    if (d > 0) buttress(out, d, G, ...span(u(P.z - 0.42), u(P.z - 1.05)), small);
    // The landing before the door and the flight along the front wall, between low walls with painted copings.
    const L = P.x + s * P.half,
      far = L + s * 1.75,
      H = front((L + far) / 2, 1.95),
      w = 1.75 / 2;
    block(out, 'dress', ...(s > 0 ? [L, 0.05, far] : [far, 0.05, L]), 1.95, FOOT, -1.12, STEP);
    stairs(out, 'dress', H, -w, w, -3.1, -1.12, 0, 3.4, pick(d, 1, 3, 11, 11), STEP, FOOT);
    if (d > 0) {
      const q = far;
      const W = sideOf(s, q, 0),
        [p, r] = [0.05, 1.95],
        line = [[p, -0.95], [r, -0.95], [5.5, -2.95]].map(([z, y]) => [u(z), y]).sort((m, l) => m[0] - l[0]);
      wallTo(out, 'stone', shift(W, 0.24), FOOT, line, [], STONE);
      wallTo(out, 'stone', facade([q, 0], W.along.map((v) => -v)), FOOT, line.map(([m, y]) => [-m, y]).reverse(), [], STONE);
      coping(out, d, shift(W, 0.12), line, -0.18, 0.18, 0.12);
      for (const z of [p, 5.5]) {
        const y = z > 2 ? -2.95 : -0.95,
          E = z > 2 ? front(0, z) : back(0, z);
        flat(out, 'stone', E, ...span(E.along[0] * q, E.along[0] * (q + s * 0.24)), FOOT, y, 0, STONE);
      }
          }
    if (d > 1) for (const [x, y] of [[far + s * 0.12, 0.1], [L + s * 0.35, 0.12]]) {
      const line = [[1.95, -0.05 + y], [5.4, -2.05 + y]];
      if (x === far + s * 0.12) line.unshift([0.25, -0.05 + y]);
      const W = front(0, 0);
      for (let i = 0; i + 1 < line.length; i++) for (const h of d > 2 ? [0, -0.4] : [0]) rod(out, 'metal', W.P(x, line[i][1] + h, line[i][0]), W.P(x, line[i + 1][1] + h, line[i + 1][0]), 0.035, 0.035, GREEN);
      for (const i of range(d > 2 ? 6 : 3)) {
        const t = i / (d > 2 ? 5 : 2),
          z = mix(1.95, 5.4, t),
          Y = mix(-0.05, -2.05, t) + y;
        rod(out, 'metal', [x, Y, z], [x, Y - 0.95, z], 0.028, 0.028, GREEN);
      }
    }
  }
}

// ---- tower
const TOWER = { x: -9.25, z: -2.2, half: 2.85 };
function towerSide(out, d, F, { open = true } = {}) {
  const h = TOWER.half,
    n = steps(d),
    pair = SIDES.map((s) => lancet(s * 0.6, 0.45, 0.28, 3.28)),
    tall = lancet(0, 0.52, 5.62, 8.95),
    bell = [-1.2, 0, 1.2].map((u) => ({ u, half: 0.5, low: 11.82, spring: 14.8, rise: 0.98, kind: 'pointed' }));
  const holes = d > 1 ? [...(open ? [...pair, tall] : []), ...bell] : [];
  wallTo(out, 'stone', F, FOOT, [[-h, 18.1], [h, 18.1]], holes, STONE, { steps: n });
  if (open) {
    for (const p of pair) light(out, d, F, p, { ring: 0.13, splay: 0.1, hood: false });
    light(out, d, F, tall);
  }
  // The belfry arcade: moulded arches on shafts before deep louvres.
  if (d < 2) {
    if (d) flat(out, 'dress', F, -1.88, 1.88, 11.8, 14.8, 0.02, DRESS);
    for (const b of bell) {
      if (d) pane(out, 'dress', F, arch({ ...grown(b, 0.14), low: 14.7 }, n), 0.025, DRESS);
      pane(out, 'dark', F, arch(grown(b, -0.16), n), 0.06, LOUVRE);
    }
  } else
    for (const b of bell) {
      const inner = grown(b, -0.18),
        [o, i] = [arch(b, n), arch(inner, n)];
      strip(out, 'dress', F, o, i, 0.02, -0.55, DRESS2);
      face(out, 'dress', [F.P(b.u - b.half, b.low, 0.02), F.P(b.u + b.half, b.low, 0.02), F.P(b.u + inner.half, b.low, -0.55), F.P(b.u - inner.half, b.low, -0.55)], UP, DRESS);
      pane(out, 'dark', F, i, -0.55, LOUVRE);
      filling(out, d, F, inner, 0.55, 'louvre');
      const ring = (by) => arch({ ...grown(b, by), low: b.spring }, n);
      strip(out, 'dress', F, ring(0.13), ring(0), 0.09, 0.02, DRESS);
      strip(out, 'dress', F, ring(0.13), ring(0.13), 0, 0.09, DRESS);
    }
  if (d > 1) for (const u of [-1.8, -0.6, 0.6, 1.8]) {
    flat(out, 'dress', F, u - 0.1, u + 0.1, 11.82, 14.9, 0.02, DRESS);
    const at = F.P(u, 0, 0.09);
    turn(out, 'dress', [at[0], at[2]], d > 2 ? [[11.85, 0.15], [12.05, 0.15], [12.12, 0.085], [14.45, 0.085], [14.52, 0.12], [14.8, 0.17], [14.92, 0.17]] : [[11.85, 0.1], [14.9, 0.13]], pick(d, 3, 3, 4, 8), DRESS2);
  }
  if (d > 0) {
    // Sloping sill, string course, cornice and the line under the battlements.
    face(out, 'dress', [F.P(-1.85, 11.5, 0.16), F.P(1.85, 11.5, 0.16), F.P(1.85, 11.84, 0), F.P(-1.85, 11.84, 0)], [F.normal[0], 0.7, F.normal[1]], DRESS);
    face(out, 'dress', [F.P(-1.85, 11.5, 0.16), F.P(1.85, 11.5, 0.16), F.P(1.85, 11.42, 0), F.P(-1.85, 11.42, 0)], [F.normal[0], -0.7, F.normal[1]], DRESS2);
    if (d === 1) flat(out, 'dress', F, -1.9, 1.9, 10.82, 11.0, 0.05, DRESS);
  }
  base(out, d, F, -h, h);
  // Two buttresses that lean back into the wall beside the belfry.
  for (const s of SIDES) {
    const [a, b] = span(s * 1.88, s * 2.63);
    buttress(out, d, F, a, b, [[4.68, 1.12, 0.87], [10.9, 0.74, 0.1], [12.75, 0.64, 3.05]]);
  }
  if (d > 1) {
    // The string runs round the buttresses.
    stud(out, 'dress', F, -1.9, 1.9, 10.76, 10.98, 0, 0.1, DRESS, { bottom: true });
    for (const s of SIDES) {
      const [a, b] = span(s * 1.8, s * 2.71);
      stud(out, 'dress', F, a, b, 10.76, 10.98, 0, 0.84, DRESS, { bottom: true });
      stud(out, 'dress', F, ...span(s * 2.7, s * (h + 0.1)), 10.76, 10.98, 0, 0.1, DRESS, { bottom: true });
    }
  }
}
function tower(out, d) {
  const { x, z, half: h } = TOWER,
    ring = rect(x - h, z - h, x + h, z + h);
  towerSide(out, d, front(x, z + h));
  towerSide(out, d, left(x - h, z));
  // The back and the inner side show only above the nave's eaves and beside the wall.
  towerSide(out, d, back(x, z - h), { open: false });
  const G = right(x + h, z);
  wallTo(out, 'stone', G, FOOT, [[-h, 18.1], [h, 18.1]], [], STONE);
  const bell = [-1.2, 0, 1.2].map((u) => ({ u, half: 0.5, low: 11.82, spring: 14.8, rise: 0.98, kind: 'pointed' }));
  if (d > 0) for (const b of bell) {
    pane(out, 'dress', G, arch(grown(b, 0.13), steps(d)), 0.03, DRESS);
    pane(out, 'dark', G, arch(grown(b, -0.16), steps(d)), 0.06, LOUVRE);
    filling(out, d, shift(G, 0.32), grown(b, -0.16), 0.25, 'louvre');
  }
  for (const s of SIDES) buttress(out, d, G, ...span(s * 1.88, s * 2.63), s < 0 ? [[4.68, 1.0, 0.87], [10.9, 0.7, 0.1], [12.75, 0.64, 3.05]] : [[12.75, 0.64, 3.05]], { foot: s < 0 ? FOOT : 7, plinth: null });
  if (d > 0) {
    const m = (y, Y, a, b) => mould(out, 'dress', ring, d > 1 ? [[0, y - 0.12], [a * 0.6, y - 0.06], [a, y], [b, Y], [0, Y + 0.1]] : [[0, y], [a, y], [0, Y]], DRESS);
    m(16.58, 16.76, 0.24, 0.24);
    m(17.42, 17.52, 0.14, 0.14);
  }
  // Battlements: five merlons to a side with overhanging caps, lower caps between them.
  const wide = 0.72,
    step = (2 * h - wide) / 4;
  const inner = rect(x - h + 0.42, z - h + 0.42, x + h - 0.42, z + h - 0.42);
  if (d < 2) {
    mould(out, 'dress', ring, [[0, 18.0], [0.2, 18.05], [0.2, 18.2]], DRESS, { top: true, topColor: GUTTER });
    if (d) for (const F of [front(x, z + h), back(x, z - h), left(x - h, z), right(x + h, z)]) for (const i of range(5)) {
      const a = -h + i * step;
      stud2(out, 'dress', shift(F, -0.12), a - (i ? 0 : 0.14), a + wide + (i === 4 ? 0.14 : 0), 18.15, 18.66, 0.55, DRESS);
    }
  } else {
    // Inside of the parapet and the roof behind it.
    for (const F of [front(x, z - h + 0.42), back(x, z + h - 0.42), left(x + h - 0.42, z), right(x - h + 0.42, z)]) flat(out, 'stone', F, -h + 0.42, h - 0.42, 17.2, 18.3, 0, STONE);
    face(out, 'metal', inner.map(([p, q]) => [p, 17.25, q]), UP, GUTTER);
    for (const F of [front(x, z + h), back(x, z - h), left(x - h, z), right(x + h, z)]) {
      for (const i of range(4)) {
        const a = -h + i * step + wide,
          b = a + step - wide;
        stud2(out, 'dress', shift(F, -0.21), a, b, 18.08, 18.22, 0.72, DRESS, true);
      }
      for (const i of range(5)) {
        const a = -h + i * step,
          b = a + wide,
          end = i === 0 || i === 4;
        if (i < 4) stud2(out, 'stone', shift(F, -0.21), a, b, 18.0, 18.5, 0.42, STONE);
        const [p, q] = [a - (i === 0 ? 0.24 : 0.08), b + (i === 4 ? 0.24 : 0.08)];
        if (end && F.along[0] === 0) continue;
        stud2(out, 'dress', shift(F, -0.21 + 0.02), p, q, 18.46, 18.6, 0.86, DRESS, true);
        const S = shift(F, -0.19);
        for (const k of SIDES) face(out, 'dress', [S.P(p, 18.6, k * 0.43), S.P(q, 18.6, k * 0.43), S.P(q - (i === 4 ? 0.3 : 0), 18.7, 0), S.P(p + (i === 0 ? 0.3 : 0), 18.7, 0)], [k * F.normal[0], 2, k * F.normal[1]], DRESS);
      }
    }
  }
  // The metal cross on its mast.
  if (d > 1) turn(out, 'metal', [x, z], [[17.2, 0.75], [18.6, 0.62], [19.3, 0.34], [20.35, 0.3]], pick(d, 4, 4, 6, 8), POLE);
  turn(out, 'metal', [x, z], d > 1 ? [[20.3, 0.3], [20.4, 0.42], [20.72, 0.46], [20.8, 0.3], [21.0, 0.24], [22.6, 0.17], [22.7, 0.1], [27.5, 0.07]] : [[18.1, 0.36], [22.6, 0.17], [27.5, 0.07]], pick(d, 3, 4, 6, 8), POLE);
  if (d > 1) for (const i of range(d > 2 ? 8 : 4)) {
    const a = (i * TAU) / (d > 2 ? 8 : 4);
    rod(out, 'metal', [x + 0.42 * Math.cos(a), 20.6, z + 0.42 * Math.sin(a)], [x + 0.46 * Math.cos(a), 20.95, z + 0.46 * Math.sin(a)], 0.06, 0.04, POLE);
  }
  rod(out, 'metal', [x - 0.68, 25.9, z], [x + 0.68, 25.9, z], 0.09, 0.09, POLE);
}

// ---- street side: confessionals and lobby
function streetSide(out, d) {
  const F = left(-8.3, 0),
    [a, b] = [-26.2, -17.35],
    groups = [-24.42, -20.15].map((c) => [-1, 0, 1].map((i) => lancet(c + i * 0.98, 0.32, 0.32, 1.58, 1.3)));
  wallTo(out, 'stone', F, FOOT, [[a, 1.8], [b, 1.8]], d > 1 ? groups.flat() : [], STONE, { steps: pick(d, 1, 1, 2, 5) });
  for (const h of groups.flat()) if (d > 0) light(out, d, F, h, { ring: 0.12, splay: 0.07, deep: 0.18, hood: false, sill: false });
  const n = pick(d, 1, 1, 2, 9);
  for (const i of range(n)) {
    const [p, q] = [mix(a, b, i / n), mix(a, b, (i + 1) / n) - (n > 2 ? 0.03 : 0)];
    face(out, 'dress', [F.P(p, 1.74, 0.1), F.P(q, 1.74, 0.1), F.P(q, 2.5, -0.92), F.P(p, 2.5, -0.92)], [-1, 1, 0], DRESS);
  }
  if (d > 0) stud(out, 'dress', F, a, b, 1.6, 1.75, 0, 0.1, DRESS, { bottom: true, top: false });
  base(out, d, F, a, b);
  for (const [z, G] of [[b, front(0, b)], [a, back(0, a)]]) {
    const k = G.along[0];
    face(out, 'stone', [G.P(k * -8.3, FOOT, 0), G.P(k * -7.38, FOOT, 0), G.P(k * -7.38, 2.44, 0), G.P(k * -8.3, 1.75, 0)], [0, 0, k], STONE);
    if (z === 0) return;
  }
  // The flat-roofed lobby between them and the wing.
  const L = { x: -11.65, z0: -30.3, z1: -25.9, top: 2.45 },
    W = left(L.x, 0),
    S = front(0, L.z1),
    door = { u: -28.0, half: 0.86, low: -0.35, spring: 1.95, rise: 0, kind: 'flat' },
    side = { u: -10.0, half: 0.5, low: 0.65, spring: 1.85, rise: 0, kind: 'flat' };
  wallTo(out, 'stone', W, FOOT, [[L.z0, L.top], [L.z1, L.top]], d > 1 ? [door] : [], STONE);
  wallTo(out, 'stone', S, FOOT, [[L.x, L.top], [-7.38, L.top]], d > 1 ? [side] : [], STONE);
  flat(out, 'stone', back(0, L.z0), 7.38, -L.x, FOOT, L.top, 0, STONE);
  mould(out, 'metal', [[-7.38, L.z0], [L.x, L.z0], [L.x, L.z1], [-7.38, L.z1]], [[0, L.top - 0.02], [0.16, L.top], [0.16, L.top + 0.2]], GUTTER, { closed: false });
  face(out, 'iron', [[-7.38, L.top + 0.2, L.z0 - 0.16], [L.x - 0.16, L.top + 0.2, L.z0 - 0.16], [L.x - 0.16, L.top + 0.2, L.z1 + 0.16], [-7.38, L.top + 0.2, L.z1 + 0.16]], UP, ROOF);
  if (d > 1) {
    const l = arch(door);
    surround(out, 'dress', W, door, 0.2, 0.05, DRESS);
    strip(out, 'dress', W, l, l, 0.05, -0.2, DRESS2);
    pane(out, 'dark', W, l, -0.2, DOOR);
    if (d > 2) for (const i of range(9)) flat(out, 'dark', W, door.u - 0.86 + (i + 0.94) * 0.172, door.u - 0.86 + (i + 1.06) * 0.172, -0.35, 1.95, -0.185, DOOR2);
    light(out, d, S, side, { ring: 0.16, splay: 0.06, deep: 0.2, hood: false });
  } else if (d) {
    flat(out, 'dark', W, door.u - 0.86, door.u + 0.86, -0.35, 1.95, 0.04, DOOR);
    flat(out, 'glass', S, side.u - 0.45, side.u + 0.45, 0.65, 1.85, 0.04, GLASS);
  }
  stairs(out, 'dress', W, door.u - 1.1, door.u + 1.1, -1.15, -0.35, 0, 1.35, pick(d, 1, 2, 5, 5), STEP, FOOT);
}

// ---- chancel and wings
const CH = { half: 5.0, over: 5.24, ridge: 13.25, back: -39.1 };
const chAt = (w) => CH.ridge - PITCH * Math.abs(w);
function chancel(out, d) {
  const z0 = NAVE.back - 0.1;
  for (const s of SIDES) {
    const e = [s * CH.over, chAt(CH.over)];
    plane(out, d, [...e, CH.back + 0.3], [...e, z0], [0, CH.ridge, z0], [0, CH.ridge, CH.back + 0.3]);
    const F = sideOf(s, s * CH.half, 0);
    flat(out, 'stone', F, ...span(-s * z0, -s * CH.back), FOOT, chAt(CH.half) - 0.1, 0, STONE);
    gutter(out, d, F, ...span(-s * (z0 - 0.2), -s * (CH.back + 0.5)), chAt(CH.over), CH.over - CH.half - 0.02);
  }
  const G = back(0, CH.back),
    lights = [lancet(0, 0.5, 3.4, 8.3), ...SIDES.map((s) => lancet(s * 1.5, 0.45, 3.4, 7.0))];
  gableEnd(out, d, G, CH.half, chAt, { holes: lights, crossHigh: 1.75 });
  for (const h of lights) light(out, d, G, h);
  base(out, d, G, -CH.half, CH.half);
  for (const s of SIDES) buttress(out, d, G, ...span(s * 4.0, s * 4.75), SIDE_STAGES);
}

/** A gabled wing running out sideways: s its side, x its gable, z its middle. */
function wing(out, d, s, { x, z, half, over, ridge, eave, inner, crossHigh = 1.5, holes = [], extra = {} }) {
  const p = (ridge - eave) / over,
    at = (w) => ridge - p * Math.abs(w),
    F = sideOf(s, x, z),
    // A ridge above the chancel's eaves runs on until it meets the chancel roof.
    crown = ridge > chAt(Math.abs(inner)) ? s * Math.min(Math.abs(inner), (CH.ridge - ridge) / PITCH - 0.05) : inner;
  gableEnd(out, d, F, half, at, { holes, wheel: false, crossHigh, color: PALE, kneel: 0.7, ...extra });
  for (const k of SIDES) {
    const e = z + k * over,
      X = x - s * 0.3;
    plane(out, d, [inner, eave, e], [X, eave, e], [X, ridge, z], [crown, ridge, z]);
    const G = k > 0 ? front(0, z + half) : back(0, z - half),
      a = span(k * x, k * inner);
    flat(out, 'stone', G, ...a, FOOT, at(half) - 0.1, 0, STONE);
    base(out, d, G, ...a);
    gutter(out, d, G, a[0] + 0.45, a[1] - 0.2, eave, over - half - 0.02);
  }
  base(out, d, F, -half, half);
}
function wings(out, d) {
  // Street side, beside the chancel: two lancets under a louvred slit.
  const W = { x: -10.9, z: -35.2, half: 3.85, over: 4.05, ridge: 10.2, eave: 4.85, inner: -5 },
    F = left(W.x, W.z),
    lights = SIDES.map((k) => lancet(k * 1.93, 0.42, 1.35, 6.25)),
    slit = lancet(-0.05, 0.34, 6.85, 9.4),
    stages = [[1.0, 0.85, 0.6], [3.45, 0.5, 0.7]];
  wing(out, d, -1, { ...W, holes: [...lights, slit], crossHigh: 1.55 });
  for (const h of lights) light(out, d, F, h);
  light(out, d, F, slit, { fill: 'louvre', ring: 0.12, hood: false });
  for (const k of SIDES) {
    buttress(out, d, F, ...span(k * 2.7, k * 3.4), stages);
    if (d > 0) buttress(out, d, k > 0 ? front(0, W.z + W.half) : back(0, W.z - W.half), ...span(k * (W.x + 0.25), k * (W.x + 0.95)), stages);
  }
  pipe(out, d, front(0, W.z + W.half), -7.75, 2.6, W.eave - 0.1);
  // Other side: a small gabled wing in the middle of the nave.
  const V = { x: 10.75, z: -16.8, half: 2.6, over: 2.78, ridge: 6.72, eave: 4.12, inner: NAVE.wall },
    low = [[0.85, 0.8, 0.6], [2.45, 0.45, 0.65]];
  wing(out, d, 1, { ...V, crossHigh: 1.1, extra: { kneel: 0.5, thick: 0.4 } });
  for (const k of SIDES) buttress(out, d, k > 0 ? front(0, V.z + V.half) : back(0, V.z - V.half), ...span(k * (V.x - 0.95), k * (V.x - 0.25)), low);
  // The longer wing beside the chancel on that side, with a rendered end.
  wing(out, d, 1, { x: 17.1, z: -33.2, half: 4.85, over: 5.05, ridge: 9.5, eave: 3.95, inner: 5, crossHigh: 0.7, extra: { kneel: 0.7 } });
}
/** The low modern annexe against the small wing: rendered walls under a flat roof with a pale green fascia. */
function annexe(out, d) {
  const [x0, x1, z0, z1, y] = [10.75, 15.9, -20.6, -15.0, 2.2],
    roof = [x0, z0 - 0.5, 17.2, -13.9];
  for (const [F, a, b] of [[front(0, z1), x0, x1], [back(0, z0), -x1, -x0], [right(x1, 0), -z1, -z0]]) flat(out, 'dress', F, a, b, FOOT, y, 0, RENDER);
  block(out, 'metal', ...roof, y, y + 0.38, FASCIA, { bottom: true, topSlot: 'iron', topColor: ROOF });
  face(out, 'metal', [[x0, y, -20.6], [x0, y, -15], [x0, y + 0.38, -15], [x0, y + 0.38, -20.6]], [-1, 0, 0], FASCIA);
  if (d > 0) flat(out, 'dark', front(0, z1), 11.9, 13.2, -0.9, 1.35, 0.04, DOOR);
  if (d > 1) {
    stud(out, 'metal', front(0, z1), 15.3, 15.42, FOOT, y, 0.02, 0.14, FASCIA);
    rod(out, 'metal', [16.9, y, -20.4], [16.9, FOOT, -20.4], 0.05, 0.05, POLE);
    rod(out, 'metal', [16.9, y, -14.2], [16.9, FOOT, -14.2], 0.05, 0.05, POLE);
  }
}

function draw(sink, d) {
  const out = placed(sink);
  nave(out, d);
  entrance(out, d);
  porch(out, d);
  tower(out, d);
  streetSide(out, d);
  chancel(out, d);
  wings(out, d);
  annexe(out, d);
}
const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['stone', 'dress', 'iron', 'metal', 'dark', 'glass'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
