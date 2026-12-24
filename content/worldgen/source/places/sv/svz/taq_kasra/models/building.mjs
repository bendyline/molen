/**
 * Taq Kasra (the Arch of Ctesiphon), Salman Pak, Iraq: the brick ruin of the Sasanian palace's throne hall as it
 * stands today. The great vault over the open hall, broken off in steps toward the rear; the back wall with its
 * door and two small windows; the tall southern wing with four storeys of blind arcades and a ragged edge; the
 * northern wing, rebuilt to its lowest storey in the 1980s; and the buttress wall at the south end.
 *
 * Frame (footprint.json): +Z runs east out of the hall's open front, +X north; the hall's axis is x = 0.7. Y = 0 is
 * the ground at the front. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  facade,
  fan,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const range = (n) => Array.from({ length: n }, (_, i) => i);
const out3 = (F, k = 1) => [F.normal[0] * k, 0, F.normal[1] * k];
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** A box growing out of a wall: front, ends and top, an underside when asked, no back. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = false, top = true, ends = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  if (ends) {
    quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
    quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  }
  if (top) quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
/** A free-standing box; its underside only when it hangs over something. */
function block(out, slot, x0, z0, x1, z1, y, Y, color, { bottom = false, top = true, topSlot = slot, topColor = color } = {}) {
  const F = facade([x0, z1], [1, 0]);
  stud(out, slot, F, 0, x1 - x0, y, Y, z0 - z1, 0, color, { bottom, top: false });
  quad4(out, slot, [x1, y, z0], [x0, y, z0], [x0, Y, z0], [x1, Y, z0], color);
  if (top) quad4(out, topSlot, [x0, Y, z1], [x1, Y, z1], [x1, Y, z0], [x0, Y, z0], topColor);
}
/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch(u, half, low, spring, rise, steps) {
  const head = Math.abs(rise - half) < 0.01 ? roundArch(half, steps * 2) : rise < half ? bowed(half, rise, steps * 2) : pointedArch(half, rise, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
/** A shallow (segmental) arch head. */
function bowed(half, rise, steps) {
  const r = (half * half + rise * rise) / (2 * rise);
  return range(steps + 1).map((i) => {
    const u = -half + (2 * half * i) / steps;
    return [u, Math.sqrt(Math.max(0, r * r - u * u)) - (r - rise)];
  });
}
/** A wall panel u0..u1, y0..y1 with one arched hole in it, seen from the front or from behind. */
function pierced(out, slot, F, u0, u1, y0, y1, hole, d, color, back = false) {
  const dir = out3(F, back ? -1 : 1);
  const put = (...q) => face(out, slot, q.map(([u, y]) => F.P(u, y, d)), dir, color);
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) put([u0, y0], [left, y0], [left, y1], [u0, y1]);
  if (right < u1 - 0.01) put([right, y0], [u1, y0], [u1, y1], [right, y1]);
  if (low > y0 + 0.01) put([left, y0], [right, y0], [right, low], [left, low]);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    if (b - a > 1e-4) put([a, y], [b, Y], [b, y1], [a, y1]);
  }
}
/** The strip between two outlines of one arch: front at dA, back at dB (a reveal, or an archivolt). */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
/** An outline filled in: glass, a door's darkness, a niche. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);
/** Points of an ellipse on a wall, turned so `pane` and `reveal` take it. */
const ring = (u, y, r, h, n) =>
  range(n).map((i) => [u - r * Math.cos((i / n) * 2 * Math.PI), y + h * Math.sin((i / n) * 2 * Math.PI)]);
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  core: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};
const BRICK = rgb('d3b28a'),
  LIGHT = rgb('dec19a'),
  SHADE = rgb('b4936b'),
  CORE = rgb('bf9e75'),
  PLINTH = rgb('d3c09d'),
  FLOOR = rgb('a79e8e'),
  DARK = rgb('3b3027');
const FOOT = -1.6,
  AX = 0.7,
  IN = 12.75,
  HALL = 32.2,
  FRONT = 34.1,
  SKIN = 0.6;
/** Heights of the wings' cornices. */
const C1 = 13.2,
  C2 = 20.4,
  C3 = 28.2;
/** The middles of the paired half-columns and of the arches between them, from the hall's corner outward. */
const PAIRS = [5.85, 12.65, 19.45, 26.05],
  BAYS = [9.25, 16.05, 22.75];

/** A wall cut out of an upright plate: `ring` is its outline on F in [u, y], from depth d0 forward to d1. */
function plate(out, slot, F, ring, d0, d1, color, { holes = [], side = color, back = true, sideSlot = slot } = {}) {
  const all = [ring, ...holes],
    pts = all.flat(),
    starts = [];
  let k = 0;
  for (const h of all) {
    if (k) starts.push(k);
    k += h.length;
  }
  const idx = earcut(pts.flat(), starts, 2);
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [pts[idx[i]], pts[idx[i + 1]], pts[idx[i + 2]]];
    if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) < 0.02) continue;
    face(out, slot, [a, b, c].map(([u, y]) => F.P(u, y, d1)), out3(F), color);
    if (back) face(out, slot, [a, b, c].map(([u, y]) => F.P(u, y, d0)), out3(F, -1), color);
  }
  const turn = (r) => r.reduce((s, [u, y], i) => s + u * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * y, 0);
  all.forEach((r, n) => {
    const path = turn(r) > 0 === (n === 0) ? r : r.slice().reverse();
    path.forEach(([u, y], i) => {
      const [U, Y] = path[(i + 1) % path.length];
      quad4(out, sideSlot, F.P(u, y, d1), F.P(u, y, d0), F.P(U, Y, d0), F.P(U, Y, d1), side);
    });
  });
}

/** The hall's section: half-width at height y, and the vault's thickness there. */
const inner = (y) => IN * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, y) / HALL, 2.15)), 0.52);
const RISE = [5, 7, 10, 14].map((n) => {
  const from = Math.asin(14 / HALL);
  return [FOOT, 14, ...range(n).map((i) => HALL * Math.sin(from + ((Math.PI / 2 - from) * (i + 1)) / n))];
});

/** The side walls and what stands of the vault, strip by strip from the south foot over the crown to the north. */
function vault(out, detail) {
  const half = RISE[detail].map((y) => {
    const x = inner(y);
    if (y < 14.1) return { a: [x, y], b: [17, y] };
    const e = 0.05,
      slope = (inner(y - e) - inner(Math.min(HALL, y + e))) / (Math.min(HALL, y + e) - y + e),
      n = Math.sqrt(1 + slope * slope),
      t = 1.2 + (2.7 * (HALL - y)) / 18;
    return { a: [x, y], b: y > HALL - 0.01 ? [0, HALL + 1.2] : [x + t / n, y + (t * slope) / n] };
  });
  const line = [...half.map(({ a, b }) => ({ a: [-a[0], a[1]], b: [-b[0], b[1]] })), ...half.slice(0, -1).reverse()];
  const strips = range(line.length - 1).map((i) => {
    const y = (line[i].a[1] + line[i + 1].a[1]) / 2,
      n = i % 2 ? 0.5 : -0.5,
      north = i >= half.length - 1;
    if (y < 14) return [-22, 24.3];
    const rear = -17.5 + 21 * Math.pow((y - 14) / 18.2, 0.8) + (detail > 1 ? n + (north ? -1.2 : 0.8) : 0);
    return [Math.max(-17.7, rear), 21.6 - (detail > 1 ? ((i * 5) % 7 === 3 ? 0.4 : 0) : 0)];
  });
  const at = ([x, y], z) => [AX + x, y, z];
  strips.forEach(([z0, z1], i) => {
    const [p, q] = [line[i], line[i + 1]];
    const mid = [(p.a[0] + q.a[0]) / 2, (p.a[1] + q.a[1]) / 2],
      side = Math.sign(mid[0]);
    const low = mid[1] < 14;
    face(out, 'brick', [at(p.a, z0), at(p.a, z1), at(q.a, z1), at(q.a, z0)], [-side * 0.8, low ? 0 : -1, 0], low ? BRICK : SHADE);
    face(out, 'brick', [at(p.b, z0), at(p.b, z1), at(q.b, z1), at(q.b, z0)], [side * 0.8, low ? 0 : 1, 0], low ? BRICK : CORE);
    face(out, 'brick', [at(p.a, z1), at(p.b, z1), at(q.b, z1), at(q.a, z1)], [0, 0, 1], LIGHT);
    face(out, 'brick', [at(p.a, z0), at(p.b, z0), at(q.b, z0), at(q.a, z0)], [0, 0, -1], low ? BRICK : CORE);
    if (!i) return;
    const [w0, w1] = strips[i - 1];
    for (const [a, b, dir] of [[w0, z0, 1], [w1, z1, -1]]) {
      if (Math.abs(a - b) < 0.01) continue;
      // the step between two strips: seen from the side of the shorter one
      const up = (b - a) * dir > 0 ? 1 : -1,
        toward = [(q.a[0] - p.a[0]) * up, (q.a[1] - p.a[1]) * up, 0];
      face(out, 'brick', [at(p.a, a), at(p.b, a), at(p.b, b), at(p.a, b)], toward, CORE);
    }
  });
  if (detail > 1)
    for (const s of [-1, 1]) {
      // the ledge along the springing, inside
      const F = facade([AX + s * (inner(13) + 0.12), 0], [0, s]);
      const [a, b] = s > 0 ? [-17.6, 21] : [-21, 17.6];
      stud(out, 'brick', F, a, b, 12.7, 13.05, -0.4, 0.14, LIGHT, { bottom: true });
    }
}

/** A blind arch let into the wall's skin; `cell` is the piece of skin round it. */
function niche(out, F, [u0, u1, y0, y1], [u, half, low, spring], detail, { open = false, frame = 0.28 } = {}) {
  const steps = half > 1.5 ? 5 : half > 0.9 ? 3 : 2,
    o = arch(u, half, low, spring, half, steps);
  pierced(out, 'brick', F, u0, u1, y0, y1, o, 0, BRICK);
  reveal(out, 'brick', F, o, o, 0, -SKIN, CORE);
  if (low > y0 + 0.01) quad4(out, 'brick', F.P(u - half, low, 0), F.P(u + half, low, 0), F.P(u + half, low, -SKIN), F.P(u - half, low, -SKIN), LIGHT);
  if (!open) pane(out, 'brick', F, o, -SKIN + 0.03, half > 1.5 ? CORE : SHADE);
  const w = arch(u, half + frame, spring, spring, half + frame, steps),
    v = arch(u, half, spring, spring, half, steps);
  reveal(out, 'brick', F, w, v, 0.14, 0.14, LIGHT);
  reveal(out, 'brick', F, w, w, 0, 0.14, LIGHT);
  reveal(out, 'brick', F, v, v, 0.14, 0, LIGHT);
}

/** One storey of arches between u0 and u1: niches up close, darker panels farther off. */
function row(out, F, u0, u1, y0, y1, list, detail) {
  if (detail < 3) {
    for (const [u, half, low, spring] of list)
      if (detail === 2) pane(out, 'brick', F, arch(u, half, low, spring, half, 2), 0.1, SHADE);
      else flat(out, 'brick', F, u - half, u + half, low, spring + half * 0.6, 0.14, SHADE);
    return;
  }
  const edge = list.map(([u], i) => (i ? (u + list[i - 1][0]) / 2 : u0));
  list.forEach((n, i) => niche(out, F, [edge[i], edge[i + 1] ?? u1, y0, y1], n, detail));
}

/** A half-column on a wall. */
function shaft(out, F, u, r, y, Y, detail, color = LIGHT) {
  if (detail < 2) return flat(out, 'brick', F, u - r, u + r, y, Y, 0.18, color);
  const n = detail === 3 ? 5 : 3,
    at = range(n + 1).map((i) => [u - r * Math.cos((Math.PI * i) / n), r * 1.1 * Math.sin((Math.PI * i) / n)]);
  for (const i of range(n)) quad4(out, 'brick', F.P(at[i][0], y, at[i][1]), F.P(at[i + 1][0], y, at[i + 1][1]), F.P(at[i + 1][0], Y, at[i + 1][1]), F.P(at[i][0], Y, at[i][1]), color);
  if (detail === 3) pane(out, 'brick', { P: (a, b) => F.P(a, Y, b), normal: F.normal }, at.slice().reverse(), 0, color);
}

/** The lowest storey, the same on both wings; `s` is -1 on the south and 1 on the north, `end` its outer limit. */
function ground(out, F, s, end, detail) {
  const X = (d) => AX + s * (IN + d),
    span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))];
  const y0 = s < 0 ? 1.3 : 0;
  if (detail === 3) {
    // plain skin at both ends of the arcade
    flat(out, 'brick', F, ...span(0, PAIRS[0]), s < 0 ? 0 : FOOT, C1, 0, BRICK);
    if (s < 0) flat(out, 'brick', F, ...span(PAIRS[3], end), y0, C1, 0, BRICK);
  }
  BAYS.forEach((b, i) => {
    const [a, c] = span(PAIRS[i], PAIRS[i + 1]),
      u = X(b),
      door = i === 1;
    if (detail === 3) niche(out, F, [a, c, door || s > 0 ? FOOT : y0, 7.9], [u, 1.95, door ? FOOT : s < 0 ? 1.3 : 0.9, 5], detail, { open: door, frame: 0.45 });
    else if (detail === 2) pane(out, door ? 'glass' : 'brick', F, arch(u, 1.95, door ? 0.05 : 1.3, 5, 1.95, 3), 0.1, door ? DARK : SHADE);
    else flat(out, door ? 'glass' : 'brick', F, u - 1.9, u + 1.9, door ? 0 : 1.3, 6.3, 0.14, door ? DARK : SHADE);
    row(out, F, a, c, 7.9, C1, [-1.65, 0, 1.65].map((k) => [u + k, 0.58, 8.9, 11.2]), detail);
    if (detail > 1) stud(out, 'brick', F, a + 1.3, c - 1.3, 8.35, 8.75, 0, 0.22, LIGHT, { bottom: detail === 3 });
  });
  if (s > 0) {
    // the narrow bay at the north end
    const [a, c] = span(PAIRS[3], 31),
      u = X(28.5);
    if (detail === 3) {
      niche(out, F, [a, c, FOOT, 4.9], [u, 0.95, 0.9, 3], detail);
      niche(out, F, [a, c, 4.9, 7.9], [u, 0.95, 5.3, 6.4], detail);
    } else if (detail === 2) for (const [l, t] of [[0.9, 3], [5.3, 6.4]]) pane(out, 'brick', F, arch(u, 0.95, l, t, 0.95, 2), 0.1, SHADE);
    row(out, F, a, c, 7.9, C1, [-0.8, 0.8].map((k) => [u + k, 0.55, 8.9, 11.2]), detail);
  }
  for (const p of PAIRS)
    if (detail < 2) shaft(out, F, X(p), 1.1, y0, C1, detail);
    else for (const k of [-0.75, 0.75]) shaft(out, F, X(p) + k, 0.52, y0, C1 - 0.2, detail);
}

/** The south wing: the ragged plate, its three upper arcades and the stumps of the last one. */
function south(out, detail) {
  const F = facade([0, FRONT], [1, 0]);
  const X = (d) => AX - IN - d,
    end = 32.05,
    left = X(end);
  const edge = detail > 1
    ? [[-12.05, 13.4], [-12.9, 15.2], [-12.4, 17.6], [-13.4, 20], [-13.3, 21.4], [-15.2, 22.6], [-16.4, 23], [-16.9, 25.2], [-16.2, 26.4], [-17.6, 27.2], [-18.4, 28.3], [-19.4, 28.6], [-19.6, 29.6], [-23, 29.4], [-25.4, 30.2], [-28.6, 29.9], [-31, 30.4], [-34.2, 30.2], [-36.6, 30.9], [-37.6, 32.3], [-40.2, 32], [-40.8, 32.7], [left, 32.6]]
    : [[-12.6, 17], [-13.3, 21.4], [-17.4, 25], [-19.6, 29.8], [-36, 30.5], [-37.6, 32.4], [left, 32.6]];
  const u = X(BAYS[1]);
  const gate = arch(u, 1.95, FOOT, 5, 1.95, 5).reverse();
  // the lower wall with the open doorway through it, and the upper wall set in behind
  plate(out, 'brick', F, [[left, FOOT], ...(detail > 1 ? gate.slice().reverse() : []), [-12.05, FOOT], [-12.05, 13.4], [left, 13.4]], -9.8, -SKIN, BRICK, { side: detail > 1 ? CORE : BRICK });
  const up = edge.filter(([, y]) => y > 13.5);
  plate(out, 'brick', F, [[left, 13.4], [-12.05, 13.4], ...up], -6.4, detail > 2 ? -SKIN : 0, BRICK, { side: CORE, sideSlot: detail > 1 ? 'core' : 'brick' });
  if (detail < 3) {
    // the skin in one piece; the doorway is a dark opening at the front and open behind
    flat(out, 'brick', F, left, -12.05, FOOT, 13.4, 0, BRICK);
    quad4(out, 'brick', F.P(-12.05, FOOT, 0), F.P(-12.05, FOOT, -SKIN), F.P(-12.05, 13.4, -SKIN), F.P(-12.05, 13.4, 0), BRICK);
    quad4(out, 'brick', F.P(left, FOOT, -SKIN), F.P(left, FOOT, 0), F.P(left, 13.4, 0), F.P(left, 13.4, -SKIN), BRICK);
  }
  ground(out, F, -1, end, detail);
  // plinth, broken by the door
  const plinth = (a, b) => (detail > 1 ? stud(out, 'brick', F, a, b, FOOT, 1.3, detail > 2 ? -SKIN : 0, 0.5, PLINTH) : flat(out, 'brick', F, a, b, 0, 1.4, 0.14, PLINTH));
  plinth(X(end), u - 2.1);
  plinth(u + 2.1, -14.2);
  const bays = BAYS.map((b, i) => [X(PAIRS[i + 1]), X(PAIRS[i]), X(b)]);
  if (detail === 3) {
    // the skin of the upper storeys, ending at the ragged edge
    for (const [y, Y, d] of [[C1, C2, 2.6], [C2, C3, 4.9]]) {
      flat(out, 'brick', F, X(PAIRS[0]), X(d), y, Y, 0, BRICK);
      quad4(out, 'core', F.P(X(d), y, 0), F.P(X(d), y, -SKIN), F.P(X(d), Y, -SKIN), F.P(X(d), Y, 0), CORE);
      flat(out, 'brick', F, X(end), X(PAIRS[3]), y, Y, 0, BRICK);
    }
    quad4(out, 'core', F.P(X(4.9), C2, 0), F.P(X(2.6), C2, 0), F.P(X(2.6), C2, -SKIN), F.P(X(4.9), C2, -SKIN), CORE);
    quad4(out, 'core', F.P(X(2.6), C1, 0), F.P(-12.05, C1, 0), F.P(-12.05, C1, -SKIN), F.P(X(2.6), C1, -SKIN), CORE);
    quad4(out, 'brick', F.P(X(end), C3, 0), F.P(X(4.9), C3, 0), F.P(X(4.9), C3, -SKIN), F.P(X(end), C3, -SKIN), LIGHT);
    quad4(out, 'brick', F.P(left, FOOT, -SKIN), F.P(left, FOOT, 0), F.P(left, C3, 0), F.P(left, C3, -SKIN), BRICK);
    quad4(out, 'core', F.P(-12.05, FOOT, 0), F.P(-12.05, FOOT, -SKIN), F.P(-12.05, C1, -SKIN), F.P(-12.05, C1, 0), CORE);
  }
  for (const [a, c, m] of bays) {
    row(out, F, a, c, C1, C2, [m - 1.6, m + 1.6].map((k) => [k, 1.1, 14.1, 18.1]), detail);
    row(out, F, a, c, C2, C3, [-1.95, 0, 1.95].map((k) => [m + k, 0.72, 21.7, 24.6]), detail);
    if (detail > 1) shaft(out, F, m, 0.26, 14.1, 18.2, detail);
    if (detail > 1) for (const k of [-0.98, 0.98]) shaft(out, F, m + k, 0.18, 21.7, 24.6, detail);
  }
  for (const p of PAIRS) shaft(out, F, X(p), 0.42, C1 + 0.4, C3 - 1.4, detail);
  for (const [y, h, d, a, b] of [[C1, 0.5, 0.5, X(end), -12.6], [C2, 0.35, 0.34, X(end), X(3)], [C3, 0.5, 0.5, X(end), X(5.2)], [21.15, 0.25, 0.2, X(PAIRS[3]), X(PAIRS[0])]])
    if (detail > 1) stud(out, 'brick', F, a, b, y - h / 2, y + h / 2, 0, d, LIGHT, { bottom: detail === 3 });
    else if (h > 0.4) flat(out, 'brick', F, a, b, y - 0.4, y + 0.4, 0.2, LIGHT);
  // the top row: half-columns broken off at different heights, whole arches only at the south end
  const G = facade([0, FRONT - (detail > 2 ? SKIN : 0)], [1, 0]);
  if (detail > 1)
    for (const i of range(15)) {
      const w = X(6.4) - i * 1.48,
        Y = i > 11 ? 32 : 30.3 + ((i * 7) % 5) * 0.16;
      stud(out, 'brick', G, w - 0.33, w + 0.33, C3 + 0.2, Y, -0.6, 0.42, LIGHT);
    }
  if (detail === 3) stud(out, 'brick', G, X(6.4) - 14 * 1.48 - 0.33, X(6.4) - 12 * 1.48 + 0.33, 31.3, 32, 0, 0.42, LIGHT, { bottom: true });
}

/** The north wing: the rebuilt lowest storey under a plain wall, and the raked mass at its end. */
function north(out, detail) {
  const F = facade([0, FRONT], [1, 0]);
  const X = (d) => AX + IN + d;
  const a = X(0),
    b = 44.6,
    u = X(BAYS[1]),
    top = 16.8;
  const crest = detail > 1 ? [[b, 16.2], [42, 16.4], [41.6, 16.9], [36, 16.6], [30.4, 17], [24, 16.7], [18, 17.1], [a, 16.9]] : [[b, top], [a, top]];
  const gate = arch(u, 1.95, FOOT, 5, 1.95, 5);
  plate(out, 'brick', F, [[a, FOOT], ...(detail > 1 ? gate : []), [b, FOOT], ...crest], -9.8, detail > 2 ? -SKIN : 0, BRICK, { side: detail > 1 ? BRICK : BRICK });
  ground(out, F, 1, 31, detail);
  if (detail === 3) {
    flat(out, 'brick', F, X(31), b, FOOT, C1, 0, BRICK);
    // the plain wall above the arcade, with its square holes
    const holes = [16.4, 24.6, 32.4, 39.4];
    let at = a;
    for (const h of [...holes, null]) {
      const [l, r] = h ? [h - 0.45, h + 0.45] : [b, b];
      flat(out, 'brick', F, at, l, C1, 16.2, 0, BRICK);
      if (h) {
        flat(out, 'brick', F, l, r, C1, 14.4, 0, BRICK);
        flat(out, 'brick', F, l, r, 15.3, 16.2, 0, BRICK);
        flat(out, 'glass', F, l, r, 14.4, 15.3, -SKIN + 0.05, DARK);
        const o = [[l, 14.4], [l, 15.3], [r, 15.3], [r, 14.4], [l, 14.4]];
        reveal(out, 'brick', F, o, o, 0, -SKIN, CORE);
      }
      at = r;
    }
    stud(out, 'brick', F, a, b, 16.1, 16.45, -SKIN - 0.5, 0.1, LIGHT, { bottom: true });
    quad4(out, 'brick', F.P(a, FOOT, -SKIN), F.P(a, FOOT, 0), F.P(a, 16.2, 0), F.P(a, 16.2, -SKIN), BRICK);
  } else if (detail === 2) for (const h of [16.4, 24.6, 32.4, 39.4]) flat(out, 'glass', F, h - 0.45, h + 0.45, 14.4, 15.3, 0.1, DARK);
  if (detail > 1) stud(out, 'brick', F, X(4.4), X(31), C1 - 0.2, C1 + 0.15, 0, 0.35, LIGHT, { bottom: detail === 3 });
  else flat(out, 'brick', F, X(4.4), X(31), C1 - 0.4, C1 + 0.4, 0.2, LIGHT);
  // the end, toothed for a longer wall
  const E = facade([45.9, 0], [0, -1]);
  const rake = detail > 1 ? [[-24.6, FOOT], [-24.6, 11.6], [-27, 11.6], [-27, 12.6], [-32.6, 12.6], [-32.6, 11.4], [-34.2, 11.4], [-34.2, 8.6], [-34.8, 8.6], [-34.8, 5], [-35.4, 5], [-35.4, FOOT]] : [[-24.6, FOOT], [-24.6, 12.4], [-34.4, 12.4], [-35.4, FOOT]];
  plate(out, 'brick', E, rake.reverse(), -2.6, 0, BRICK, { side: CORE });
}

/** The buttress wall that runs forward from the south wing's end, with its two arched openings. */
function buttress(out, detail) {
  const F = facade([-40.4, 0], [0, -1]);
  const gate = arch(-36, 1.5, FOOT, 4.2, 1.5, 3);
  const ring = detail > 1 ? [[-49.9, FOOT], ...gate, [-33.4, FOOT], [-33.4, 21.6], [-42, 21.9], [-48.4, 21.5]] : [[-49.9, FOOT], [-33.4, FOOT], [-33.4, 21.6], [-48.4, 21.6]];
  const upper = arch(-35.8, 1.2, 10.4, 13.6, 1.2, 3);
  plate(out, 'brick', F, ring, -4.2, 0, BRICK, { holes: detail > 1 ? [upper] : [], side: detail > 1 ? LIGHT : BRICK });
  if (detail < 2) for (const [y, Y] of [[0.05, 5.4], [10.4, 14.5]]) flat(out, 'glass', F, -37.4, -34.7, y, Y, 0.14, DARK);
  if (detail < 3) return;
  for (const y of [3.4, 8.2, 13, 17.8]) {
    const G = facade([-42.5, 49.9 - (1.5 * (y + 1.6)) / 23.1 + 0.05], [1, 0]);
    stud(out, 'brick', G, -0.75, 0.75, y, y + 1.9, -0.5, 0.12, LIGHT, { bottom: true });
    pane(out, 'glass', G, arch(0, 0.36, y + 0.1, y + 1.1, 0.36, 2), 0.17, SHADE);
  }
}

/** The back wall: whole below, a ragged stump between the broken vault above, with a door and two windows. */
function rear(out, detail) {
  const F = facade([AX, -17.7], [1, 0]);
  const door = arch(0, 0.95, FOOT, 3.6, 0.95, 3);
  const top = detail > 1
    ? [[16.4, FOOT], [16.4, 13.9], [11.6, 13.9], [11.2, 15.6], [10.4, 15.8], [10.3, 19.6], [9.6, 20.1], [9.4, 23.4], [8.2, 24.4], [3, 25.4], [-4, 25.6], [-8.6, 24.9], [-9.6, 23], [-9.9, 17.6], [-11, 17], [-11.4, 13.9], [-16.4, 13.9], [-16.4, FOOT]]
    : [[16.4, FOOT], [16.4, 13.9], [10.6, 13.9], [9, 24.8], [-9.2, 25], [-10.8, 13.9], [-16.4, 13.9], [-16.4, FOOT]];
  const holes = detail > 1 ? [-7.4, 7.2].map((u) => arch(u, 0.55, 17.4, 18.6, 0.55, 1)) : [];
  plate(out, 'brick', F, [...(detail > 1 ? door : []), ...top], -4.25, 0, BRICK, { holes, side: CORE });
  if (detail === 1) for (const G of [F, facade([AX, -21.95], [-1, 0])]) flat(out, 'glass', G, -0.95, 0.95, 0.05, 4.4, 0.14, DARK);
  if (detail > 1) for (const y of [12.4, 16.3]) stud(out, 'brick', F, -10.2, 10.2, y, y + 0.25, 0, 0.16, LIGHT, { bottom: true });
}

function build(out, detail) {
  vault(out, detail);
  south(out, detail);
  north(out, detail);
  buttress(out, detail);
  rear(out, detail);
  if (!detail) return;
  // the paved floor of the hall
  block(out, 'paving', AX - IN + 0.2, -17.8, AX + IN - 0.2, 38, -0.6, 0.35, FLOOR);
  // the doorways in the hall's front corners
  for (const s of detail > 1 ? [-1, 1] : []) {
    const F = facade([AX + s * IN, 0], [0, s]);
    pane(out, 'glass', F, arch(s * 26.4, 1, 0.35, 4.4, 1, 3), 0.08, DARK);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['brick', 'core', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
