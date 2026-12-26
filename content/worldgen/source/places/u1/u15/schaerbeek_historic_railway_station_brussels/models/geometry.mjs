/**
 * Schaerbeek station: the clock-tower station (west) and the concourse (east). Levels were read
 * from open photographs whose cameras were solved on the mapped corners (OSM way 228752744); see
 * reference-rights/open-review.md. +X runs along the front, +Z points to the square.
 */
import plan from './exterior-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'brick', slot: 'wall', roughness: 0.93 },
  stone: { graph: 'stone_limestone', slot: 'trim', roughness: 0.88 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.95 },
  roof: { graph: 'slate', slot: 'roof', roughness: 0.82 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.71, metallic: 0 },
  glass: { localRef: 'palette:#414951', name: 'recessed historic glazing', slot: 'window', roughness: 0.4, baseColorFactor: [0.28, 0.34, 0.37, 1] },
  door: { localRef: 'palette:#7f8a76', name: 'sage green station joinery', slot: 'door', roughness: 0.77, baseColorFactor: [0.8, 0.8, 0.8, 1] },
};
// Linear light, set beside the open photographs: multiplied with the mean of the shared texture.
const c = {
  brick: [0.52, 0.19, 0.1], white: [0.8, 0.77, 0.69], blue: [0.27, 0.28, 0.3], blueDark: [0.2, 0.21, 0.225],
  plinth: [0.36, 0.37, 0.38], slate: [0.15, 0.147, 0.145], slateSide: [0.13, 0.127, 0.125], lead: [0.22, 0.23, 0.235],
  sage: [0.34, 0.36, 0.31], sageDark: [0.24, 0.26, 0.22], cream: [0.75, 0.74, 0.69], glass: [0.25, 0.29, 0.31],
  iron: [0.09, 0.1, 0.1], dial: [0.82, 0.82, 0.78],
};
/** Brick up close; the skyline level leaves out bands and windows and takes the mean color of the wall seen from afar. */
const BRICK = c.brick, BRICK_FAR = [0.47, 0.24, 0.18];
const R = plan.whole.ring;
const GROUND = -0.3, PLINTH = 1.05, SILL = 1.78, EAVE_LOW = 6.72;
/** Undersides of the white stone bands; each is 0.26 m high. */
const BANDS = [2.72, 3.66, 4.67, 6.72, 7.72, 8.69, 9.65, 10.68, 11.61, 12.55, 13.5, 14.45, 15.4, 16.35, 17.3, 18.25];
const BAND = 0.26;

/** Level that is being built (0 skyline .. 3 closeup): far levels leave out faces nobody can see there. */
let lod = 3;

// ---- small geometry helpers -------------------------------------------------------------------
const sub = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
/** One flat face, wound so that it looks along `dir`; three or four corners. */
function face(out, role, points, dir, color) {
  let n = normalFor(points[0], points[1], points[2]);
  if (dot(n, dir) < 0) { points = points.toReversed(); n = normalFor(points[0], points[1], points[2]); }
  if (points.length === 4) quad(out, role, points, n, color);
  else out.addTriangle(role, 'palette:#ffffff', points, n, [[0, 0], [1, 0], [0.5, 1]], color);
}
const fan = (out, role, points, dir, color) => { for (let i = 2; i < points.length; i++) face(out, role, [points[0], points[i - 1], points[i]], dir, color); };
/** Wall frame from A to B as seen from outside, left to right: p(u, y, d) with d outward. */
function frame(A, B) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-t[1], t[0]];
  const p = (u, y, d = 0) => [A[0] + t[0] * u + n[0] * d, y, A[1] + t[1] * u + n[1] * d];
  return Object.assign(p, { L, t: [t[0], 0, t[1]], n: [n[0], 0, n[1]], back: [-n[0], 0, -n[1]], left: [-t[0], 0, -t[1]], up: [0, 1, 0], down: [0, -1, 0] });
}
/** Frame of a front wall addressed by the model's own x. */
const byX = (A, B) => { const f = frame(A, B), q = (x, y, d) => f((x - A[0]) / f.t[0], y, d); return Object.assign(q, f, { L: undefined, x0: A[0], x1: B[0] }); };
const edge = (i) => frame(R[(i + 1) % R.length], R[i]);
const edgeX = (i) => byX(R[(i + 1) % R.length], R[i]);
const panel = (out, role, p, u0, u1, y0, y1, d, color) => face(out, role, [p(u0, y0, d), p(u1, y0, d), p(u1, y1, d), p(u0, y1, d)], p.n, color);
/** Box standing on a wall between the depths d0 (inner) and d1 (outer). */
function bar(out, role, p, u0, u1, y0, y1, d0, d1, color, back = false) {
  if (lod === 0 && !back) return;
  panel(out, role, p, u0, u1, y0, y1, d1, color);
  if (back) face(out, role, [p(u0, y0, d0), p(u1, y0, d0), p(u1, y1, d0), p(u0, y1, d0)], p.back, color);
  if (lod < 2 && !back) { if (d1 > 0.2) face(out, role, [p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1)], p.up, color); return; }
  face(out, role, [p(u0, y0, d0), p(u0, y0, d1), p(u0, y1, d1), p(u0, y1, d0)], p.left, color);
  face(out, role, [p(u1, y0, d0), p(u1, y0, d1), p(u1, y1, d1), p(u1, y1, d0)], p.t, color);
  face(out, role, [p(u0, y1, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y1, d1)], p.up, color);
  if (lod > 1) face(out, role, [p(u0, y0, d0), p(u1, y0, d0), p(u1, y0, d1), p(u0, y0, d1)], p.down, color);
}
/** Window bar: a flat strip at the street level, a solid one close up. */
const mullion = (out, role, p, u0, u1, y0, y1, d0, d1, color) => (lod > 2 ? bar(out, role, p, u0, u1, y0, y1, d0, d1, color) : panel(out, role, p, u0, u1, y0, y1, d1, color));
/** Coping stone along a sloping edge of a gable. */
function rake(out, p, [u0, y0], [u1, y1], th, d0, d1, color) {
  const l = Math.hypot(u1 - u0, y1 - y0), k = (th * l) / Math.max(0.2, Math.abs(u1 - u0));
  const s = (a, b) => { const v = sub(p(u1, y1), p(u0, y0)); return a < 0 ? v.map((n) => -n) : v; };
  face(out, 'stone', [p(u0, y0 + k, d0), p(u1, y1 + k, d0), p(u1, y1 + k, d1), p(u0, y0 + k, d1)], p.up, color);
  if (lod > 1) face(out, 'stone', [p(u0, y0, d0), p(u1, y1, d0), p(u1, y1, d1), p(u0, y0, d1)], p.down, color);
  face(out, 'stone', [p(u0, y0, d1), p(u1, y1, d1), p(u1, y1 + k, d1), p(u0, y0 + k, d1)], p.n, color);
  if (lod === 0) return;
  face(out, 'stone', [p(u0, y0, d0), p(u1, y1, d0), p(u1, y1 + k, d0), p(u0, y0 + k, d0)], p.back, color);
  if (lod === 1) return;
  face(out, 'stone', [p(u0, y0, d0), p(u0, y0, d1), p(u0, y0 + k, d1), p(u0, y0 + k, d0)], s(-1), color);
  face(out, 'stone', [p(u1, y1, d0), p(u1, y1, d1), p(u1, y1 + k, d1), p(u1, y1 + k, d0)], s(1), color);
}
/**
 * Brick wall with flush white bands and real openings. left/right may be functions of the height
 * (gables); holes are {u0,u1,y0,y1}.
 */
function wall(out, p, y0, y1, { left = 0, right = p.L ?? p.x1, holes = [], knots = [], bands = true, color = c.brick, role = 'wall', d = 0 } = {}) {
  const at = (f, y) => (typeof f === 'function' ? f(y) : f);
  const ys = [y0, y1, ...knots, ...holes.flatMap((h) => [h.y0, h.y1]), ...(bands ? BANDS.flatMap((b) => [b, b + BAND]) : [])]
    .filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b).filter((y, i, a) => i === 0 || y - a[i - 1] > 1e-3);
  for (let i = 1; i < ys.length; i++) {
    const a = ys[i - 1], b = ys[i], m = (a + b) / 2, white = bands && BANDS.some((s) => m > s && m < s + BAND);
    const run = (l0, l1, r0, r1) => {
      const w0 = r0 - l0, w1 = r1 - l1;
      if (w0 < 0.01 && w1 < 0.01) return;
      const pts = [p(l0, a, d), p(r0, a, d), p(r1, b, d), p(l1, b, d)];
      if (w1 < 0.01) pts.splice(2, 2, p(l1, b, d)); else if (w0 < 0.01) pts.splice(0, 2, p(l0, a, d));
      face(out, white ? 'stone' : role, pts, p.n, white ? c.white : color);
    };
    let l = [at(left, a), at(left, b)];
    for (const h of holes.filter((o) => o.y0 <= a + 1e-3 && o.y1 >= b - 1e-3).sort((q, r) => q.u0 - r.u0)) { run(l[0], l[1], h.u0, h.u0); l = [h.u1, h.u1]; }
    run(l[0], l[1], at(right, a), at(right, b));
  }
}
/** Reveals, glass, frame and arch of one opening whose hole was left free by wall(). */
function opening(out, p, h, detail) {
  const { u0, u1, y0, y1, rise = 0, kind = 'window', lights = 2, transom = 0.62, hood = true, D = 0.24, frameColor = c.cream } = h;
  const w = (u1 - u0) / 2, m = (u0 + u1) / 2, spring = y1 - rise, role = kind === 'door' ? 'door' : kind === 'blind' ? 'wall' : 'glass';
  const fill = kind === 'door' ? c.sage : kind === 'blind' ? c.brick : c.glass;
  const n = rise ? (rise > w * 0.8 ? [4, 6, 10, 20][detail] : [2, 2, 4, 8][detail]) : 0;
  const arc = (r = 0, o = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (Math.PI * i) / n; return [m - (w + o) * Math.cos(a), spring + (rise + r) * Math.sin(a)]; });
  if (detail < 2) {
    if (kind === 'blind') return;
    if (!rise || w < 1) { panel(out, role, p, u0, u1, y0, y1 - rise * 0.3, 0.04, fill); return; }
    const pts = [[u0, y0], [u1, y0], ...arc().toReversed()].map(([u, y]) => p(u, y, 0.04));
    fan(out, role, pts, p.n, fill); return;
  }
  const jamb = kind === 'blind' ? c.brick : c.blue, jr = kind === 'blind' ? 'wall' : 'stone';
  face(out, jr, [p(u0, y0, -D), p(u0, y0, 0), p(u0, spring, 0), p(u0, spring, -D)], p.t, jamb);
  face(out, jr, [p(u1, y0, -D), p(u1, y0, 0), p(u1, spring, 0), p(u1, spring, -D)], p.left, jamb);
  const lip = y0 < PLINTH ? 0.1 : 0; // a threshold runs on to the face of the plinth
  face(out, 'stone', [p(u0, y0, -D), p(u1, y0, -D), p(u1, y0, lip), p(u0, y0, lip)], p.up, c.blue);
  panel(out, role, p, u0, u1, y0, spring, -D, fill);
  if (!rise) face(out, jr, [p(u0, y1, -D), p(u1, y1, -D), p(u1, y1, 0), p(u0, y1, 0)], p.down, jamb);
  else {
    const a = arc();
    for (let i = 1; i <= n; i++) {
      const [q, r] = [a[i - 1], a[i]], mid = [m - (q[0] + r[0]) / 2, 0, spring - (q[1] + r[1]) / 2];
      face(out, jr, [p(q[0], q[1], -D), p(r[0], r[1], -D), p(r[0], r[1], 0), p(q[0], q[1], 0)], [p.t[0] * mid[0], mid[2] - 0.001, p.t[2] * mid[0]], jamb);
      face(out, role, [p(m, spring, -D), p(q[0], q[1], -D), p(r[0], r[1], -D)], p.n, fill);
      const left = i <= n / 2, corner = left ? u0 : u1;
      const s = [p(corner, y1, 0), p(q[0], q[1], 0), p(r[0], r[1], 0)];
      face(out, 'wall', s, p.n, c.brick);
    }
  }
  if (hood && rise) {
    const th = kind === 'blind' ? 0.2 : 0.3, a = arc(0.02, 0.02), b = arc(th, th), e = arc(th + 0.1, th + 0.1);
    for (let i = 1; i <= n; i++) {
      const k = i % 2 ? c.white : c.brick;
      face(out, i % 2 ? 'stone' : 'wall', [p(...a[i - 1], 0.03), p(...a[i], 0.03), p(...b[i], 0.03), p(...b[i - 1], 0.03)], p.n, k);
      if (detail > 2) {
        face(out, 'stone', [p(...b[i - 1], 0.12), p(...b[i], 0.12), p(...e[i], 0.12), p(...e[i - 1], 0.12)], p.n, c.blueDark);
        face(out, 'stone', [p(...e[i - 1], 0), p(...e[i], 0), p(...e[i], 0.12), p(...e[i - 1], 0.12)], [0, 1, 0], c.blueDark);
        face(out, 'stone', [p(...b[i - 1], 0), p(...b[i], 0), p(...b[i], 0.12), p(...b[i - 1], 0.12)], [0, -1, 0], c.blueDark);
      }
    }
  }
  if (kind === 'blind') return;
  const top = rise ? spring + rise * 0.82 : y1, d0 = -D + 0.01, d1 = -D + 0.1;
  if (kind === 'door') {
    mullion(out, 'door', p, u0, u1, spring - 0.42, spring - 0.32, d0, d1, c.sageDark);
    for (let i = 0; i < 2; i++) for (const s of [0.2, 0.58]) {
      const a = u0 + (i + s) * w - 0.02;
      if (detail > 2) panel(out, 'glass', p, a, a + w * 0.27, y0 + (spring - y0) * 0.44, spring - 0.62, -D + 0.02, c.glass);
    }
    mullion(out, 'door', p, m - 0.05, m + 0.05, y0, spring - 0.42, d0, d1, c.sageDark);
    return;
  }
  for (let i = 1; i < lights; i++) { const u = u0 + ((u1 - u0) * i) / lights; mullion(out, 'metal', p, u - 0.07, u + 0.07, y0, rise && lights > 2 ? spring + rise * Math.sqrt(Math.max(0, 1 - ((u - m) / w) ** 2)) - 0.03 : top, d0, d1, frameColor); }
  if (transom) { const y = y0 + (spring - y0) * transom; mullion(out, 'metal', p, u0, u1, y - 0.06, y + 0.06, d0, d1 - 0.02, frameColor); }
  if (detail > 2) { mullion(out, 'metal', p, u0, u0 + 0.09, y0, spring, d0, d1 - 0.03, frameColor); mullion(out, 'metal', p, u1 - 0.09, u1, y0, spring, d0, d1 - 0.03, frameColor); mullion(out, 'metal', p, u0, u1, y0, y0 + 0.09, d0, d1 - 0.03, frameColor); }
}
const win = (m, w, y0, y1, rise = 0, more = {}) => ({ u0: m - w / 2, u1: m + w / 2, y0, y1, rise, ...more });
/** Wall, plinth, sill course and openings of one façade in one call. */
function facade(out, p, top, holes, detail, { left, right, knots, y0 = PLINTH, sills = [], plinth = true, ends = [0, 0] } = {}) {
  const l = left ?? (p.x0 ?? 0), r = right ?? (p.x1 ?? p.L), at = (f) => (typeof f === 'function' ? f(y0) : f);
  const cut = detail > 1 ? holes : [];
  wall(out, p, y0, top, { left: l, right: r, knots, holes: cut, bands: detail > 0 });
  if (plinth) {
    const doors = cut.filter((h) => h.y0 < PLINTH), a = at(l) - 0.1 * ends[0], b = at(r) + 0.1 * ends[1];
    wall(out, p, GROUND, PLINTH, { left: a, right: b, holes: doors.map((h) => ({ ...h, y1: PLINTH })), bands: false, role: 'base', color: c.plinth, d: 0.1 });
    let u = a; const cuts = [...doors.sort((q, s) => q.u0 - s.u0), { u0: b }];
    for (const h of cuts) { if (h.u0 - u > 0.02) { face(out, 'base', [p(u, PLINTH, 0), p(h.u0, PLINTH, 0), p(h.u0, PLINTH, 0.1), p(u, PLINTH, 0.1)], p.up, c.plinth); if (detail > 0) bar(out, 'stone', p, u, h.u0, SILL - 0.1, SILL + 0.02, 0, 0.09, c.blue); } u = h.u1; }
    if (detail > 1) for (const h of doors) {
      face(out, 'base', [p(h.u0, h.y0, 0), p(h.u0, h.y0, 0.1), p(h.u0, PLINTH, 0.1), p(h.u0, PLINTH, 0)], p.t, c.plinth);
      face(out, 'base', [p(h.u1, h.y0, 0), p(h.u1, h.y0, 0.1), p(h.u1, PLINTH, 0.1), p(h.u1, PLINTH, 0)], p.left, c.plinth);
    }
  }
  for (const [y, h, d] of sills) if (detail > 0) bar(out, 'stone', p, at(l) - d * ends[0], at(r) + d * ends[1], y, y + h, 0, d, c.blue);
  for (const h of holes) if (detail > 0 || h.big) opening(out, p, h, detail);
}
/** Checker frieze of small white and grey stones under the eaves. */
function checker(out, p, u0, u1, y0, y1, detail) {
  if (detail < 2) return;
  const n = Math.max(2, Math.round((u1 - u0) / (detail > 2 ? 0.4 : 0.8))), s = (u1 - u0) / n, h = (y1 - y0) / 3;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) panel(out, 'stone', p, u0 + i * s, u0 + (i + 0.92) * s, y0 + j * h, y0 + (j + 0.9) * h, 0.025, j === 1 ? c.blue : c.white);
}
/** White gutter that carries the roof edge. */
const gutter = (out, p, u0, u1, y, detail) => bar(out, 'metal', p, u0, u1, y - (detail ? 0.24 : 0.3), y, 0, 0.36, c.cream);
const quoins = (out, p, u, y0, y1, detail, side = 1) => { if (detail > 1) for (let y = y0; y < y1; y += 0.955) bar(out, 'stone', p, side > 0 ? u : u - 0.62, side > 0 ? u + 0.62 : u, y, y + 0.36, 0, 0.09, c.blue); };
const roof = (out, points, color = c.slate) => face(out, 'roof', points, [0, 1, 0], color);

/** Solid of revolution or square section: profile of [half width, y]. */
function turned(out, role, x, z, profile, sides, color, turn = 0.5) {
  const ring = ([r, y]) => Array.from({ length: sides }, (_, i) => { const a = (Math.PI * 2 * (i + turn)) / sides, k = sides === 4 ? r * Math.SQRT2 : r; return [x + Math.sin(a) * k, y, z + Math.cos(a) * k]; });
  const rings = profile.map(ring);
  for (let j = 1; j < rings.length; j++) for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides, a = rings[j - 1][i], b = rings[j - 1][k], d = rings[j][k], e = rings[j][i], mid = [(a[0] + b[0]) / 2 - x, 0, (a[2] + b[2]) / 2 - z];
    const flat = profile[j][1] - profile[j - 1][1], wide = profile[j - 1][0] - profile[j][0], l = Math.hypot(mid[0], mid[2]) || 1;
    face(out, role, [a, b, d, e], [(mid[0] / l) * flat, wide, (mid[2] / l) * flat], color);
  }
  const end = rings.at(-1);
  for (let i = 1; i < sides - 1; i++) face(out, role, [end[0], end[i], end[i + 1]], [0, 1, 0], color);
}
const rod = (out, x, z, y0, y1, r, detail) => turned(out, 'metal', x, z, [[r, y0], [r * 0.6, y1]], detail > 1 ? 6 : 3, c.iron);
/** Small roof window with a pyramid cap; dir is the way it looks. Its front stands where the sill leaves the slope. */
function lucarne(out, x, z, y, dir, detail, w = 0.9, h = 0.75, deep = 1.8) {
  if (detail < 2) return;
  const t = [dir[1], -dir[0]], A = [x - (t[0] * w) / 2, z - (t[1] * w) / 2], B = [x + (t[0] * w) / 2, z + (t[1] * w) / 2], p = frame(A, B);
  const q = dot(p.n, [dir[0], 0, dir[1]]) > 0 ? p : frame(B, A);
  bar(out, 'stone', q, 0, w, y, y + h, -deep, 0, c.cream); panel(out, 'glass', q, 0.16, w - 0.16, y + 0.14, y + h - 0.1, 0.02, c.glass);
  const e = 0.16, top = q(w / 2, y + h + 0.75, -0.35), a = [q(-e, y + h, e), q(w + e, y + h, e), q(w + e, y + h, -deep), q(-e, y + h, -deep)];
  face(out, 'roof', [a[0], a[1], top], q.n, c.slate); const back = q(w / 2, y + h + 0.75, -deep);
  face(out, 'roof', [a[1], a[2], back, top], q.t, c.slateSide); face(out, 'roof', [a[0], a[3], back, top], q.left, c.slateSide);
  face(out, 'roof', [a[0], a[1], a[2], a[3]], q.down, c.slateSide); face(out, 'roof', [a[2], a[3], back], q.back, c.slateSide);
}
function chimney(out, x0, x1, z0, z1, y0, y1, detail) {
  const p = frame([x0, z1], [x1, z1]);
  bar(out, 'wall', p, 0, x1 - x0, y0, y1, z0 - z1, 0, c.brick, true);
  if (detail > 0) bar(out, 'stone', p, -0.1, x1 - x0 + 0.1, y1, y1 + 0.18, z0 - z1 - 0.1, 0.1, c.blueDark, true);
}
/** Scrolled stone head with a round cap and a ball on a truncated gable. */
function aedicule(out, p, m, y, detail, s = 1) {
  if (detail === 0) { bar(out, 'stone', p, m - 0.6 * s, m + 0.6 * s, y, y + 1.6 * s, -0.5, 0.04, c.blue, true); return; }
  bar(out, 'stone', p, m - 0.85 * s, m + 0.85 * s, y, y + 0.22 * s, -0.5, 0.06, c.blue, true);
  bar(out, 'stone', p, m - 0.55 * s, m + 0.55 * s, y + 0.22 * s, y + 1.05 * s, -0.45, 0.02, c.blue, true);
  const n = [2, 4, 6, 10][detail], a = Array.from({ length: n + 1 }, (_, i) => { const g = (Math.PI * i) / n; return [m - 0.72 * s * Math.cos(g), y + 1.05 * s + 0.62 * s * Math.sin(g)]; });
  for (let i = 1; i <= n; i++) {
    face(out, 'stone', [p(...a[i - 1], 0.1), p(...a[i], 0.1), p(...a[i], -0.52), p(...a[i - 1], -0.52)], [p.t[0] * ((a[i - 1][0] + a[i][0]) / 2 - m), 0.4, p.t[2] * ((a[i - 1][0] + a[i][0]) / 2 - m)], c.blue);
    face(out, 'stone', [p(m, y + 1.05 * s, 0.1), p(...a[i - 1], 0.1), p(...a[i], 0.1)], p.n, c.blue); face(out, 'stone', [p(m, y + 1.05 * s, -0.52), p(...a[i - 1], -0.52), p(...a[i], -0.52)], p.back, c.blue);
  }
  face(out, 'stone', [p(m - 0.72 * s, y + 1.05 * s, -0.52), p(m + 0.72 * s, y + 1.05 * s, -0.52), p(m + 0.72 * s, y + 1.05 * s, 0.1), p(m - 0.72 * s, y + 1.05 * s, 0.1)], p.down, c.blue);
  if (detail > 1) { const [bx, , bz] = p(m, 0, -0.2); turned(out, 'stone', bx, bz, [[0.08, y + 1.64 * s], [0.17, y + 1.78 * s], [0.17, y + 1.9 * s], [0.06, y + 2.02 * s]], 8, c.blue); }
}
const lerp = (y, y0, a, y1, b) => a + ((b - a) * Math.min(1, Math.max(0, (y - y0) / (y1 - y0))));
/** Upper part of a gable: brick between two sloping edges, copings, back face. path = [[half width, y], ...]. */
function gableTop(out, p, m, path, holes, detail, { coping = c.blue, back = 0.45 } = {}) {
  const half = (y) => { for (let i = 1; i < path.length; i++) if (y <= path[i][1]) return lerp(y, path[i - 1][1], path[i - 1][0], path[i][1], path[i][0]); return path.at(-1)[0]; };
  const y0 = path[0][1], y1 = path.at(-1)[1], knots = path.map((q) => q[1]);
  wall(out, p, y0, y1, { left: (y) => m - half(y), right: (y) => m + half(y), knots, holes: detail > 1 ? holes : [], bands: detail > 0 });
  for (let i = 1; i < path.length; i++) {
    const [a, ya] = path[i - 1], [b, yb] = path[i];
    face(out, 'wall', [p(m - a, ya, -back), p(m + a, ya, -back), p(m + b, yb, -back), p(m - b, yb, -back)], p.back, c.brick);
    if (Math.abs(a - b) > 0.05) { rake(out, p, [m - a, ya], [m - b, yb], 0.14, -back - 0.05, 0.1, coping); rake(out, p, [m + a, ya], [m + b, yb], 0.14, -back - 0.05, 0.1, coping); }
  }
  for (const h of holes) if (detail > 0) opening(out, p, h, detail);
}

// ---- concourse --------------------------------------------------------------------------------
/** One of the two gabled bays that flank the great arch; m is its center line. */
function sideBay(out, p, x0, x1, m, detail) {
  const s = m < 18 ? 1 : -1;
  bar(out, 'stone', p, x0 - 0.06, x1 + 0.06, 5.56, 5.86, 0, 0.16, c.blue);
  if (detail > 0) {
    bar(out, 'stone', p, x0 - 0.04, x1 + 0.04, 6.62, 6.73, 0, 0.1, c.blue);
    if (detail > 1) {
      for (const u of [x0 + 0.2, x1 - 0.9]) bar(out, 'stone', p, u, u + 0.7, 4.95, 5.56, 0, 0.3, c.blue);
      for (const u of [x0 + 0.25, x1 - 0.85]) for (const y of [1.98, 3.02, 4.02]) bar(out, 'stone', p, u, u + 0.6, y, y + 0.34, 0, 0.09, c.blue);
      bar(out, 'stone', p, m - 1.1, m + 1.1, 9.54, 9.78, 0, 0.16, c.blueDark); bar(out, 'stone', p, m - 1.2, m + 1.2, 10.5, 10.66, 0, 0.08, c.blue);
      for (const u of [m - 1.32, m + 1.02]) bar(out, 'stone', p, u, u + 0.3, 9.1, 10.2, 0, 0.18, c.blue);
      bar(out, 'stone', p, m - 0.5, m + 0.5, 10.98, 11.34, 0, 0.1, c.blue);
    }
    checker(out, p, m - 1.05, m + 1.05, 9.86, 10.46, detail);
  }
  gableTop(out, p, m, [[2.99, 12.82], [0.8, 16.6]], [win(m + 0.05 * s, 0.36, 14.28, 15.05, 0, { lights: 1, transom: 0, hood: false })], detail);
  aedicule(out, p, m, 16.6, detail);
}
const bayHoles = (m) => [
  win(m, 1.54, SILL + 0.06, 4.0, 0.36), win(m, 2.04, 5.92, 9.5, 0, { lights: 3, transom: 0.7 }),
  win(m - 1.95, 0.72, 6.74, 10.35, 0.36, { kind: 'blind' }), win(m + 1.95, 0.72, 6.74, 10.35, 0.36, { kind: 'blind' }), win(m, 0.86, 11.36, 12.95, 0.43, { kind: 'blind' }),
];
/** Bay with the double door between a side gable and the center. */
function doorBay(out, p, x0, x1, m, detail) {
  bar(out, 'stone', p, x0, x1, 10.92, 11.47, 0, 0.32, c.blue);
  checker(out, p, x0 + 0.1, x1 - 0.1, 11.68, 12.24, detail);
  gutter(out, p, x0, x1, 12.55, detail);
  if (detail === 0) return;
  bar(out, 'metal', p, m - 1.43, m + 1.43, 9.76, 10.44, 0, 0.1, c.sage);
  if (detail > 1) {
    for (let i = 0; i < 6; i++) disc(out, 'glass', p, m - 1.18 + i * 0.472, 10.1, 0.16, 0.12, detail > 2 ? 12 : 6, c.iron);
    bar(out, 'stone', p, m - 1.6, m + 1.6, 4.3, 4.46, 0, 0.16, c.blue);
    for (const [a, b] of [[m - 1.56, m - 1.26], [m + 1.26, m + 1.56]]) bar(out, 'stone', p, a, b, GROUND, 3.36, 0, 0.14, c.plinth);
    bar(out, 'stone', p, m - 1.56, m + 1.56, 3.36, 3.62, 0, 0.14, c.plinth);
  }
}
const doorHoles = (m) => [win(m, 2.5, 0, 3.36, 0, { kind: 'door', hood: false, D: 0.35 }), win(m, 2.86, 4.46, 9.76, 0, { lights: 3, transom: 0.72, frameColor: c.sage, D: 0.35 })];
function disc(out, role, p, u, y, r, d, n, color) {
  for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n, b = (Math.PI * 2 * (i + 1)) / n; face(out, role, [p(u, y, d), p(u + r * Math.cos(a), y + r * Math.sin(a), d), p(u + r * Math.cos(b), y + r * Math.sin(b), d)], p.n, color); }
}
/** Flat ring on a wall with its outer and inner edges closed. */
function ringBand(out, role, p, u, y, r0, r1, d0, d1, n, a0, a1, color) {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n, at = (r, g, d) => p(u + r * Math.cos(g), y + r * Math.sin(g), d), g = (a + b) / 2, dir = [p.t[0] * Math.cos(g), Math.sin(g), p.t[2] * Math.cos(g)];
    face(out, role, [at(r0, a, d1), at(r1, a, d1), at(r1, b, d1), at(r0, b, d1)], p.n, color);
    if (lod === 0) continue;
    face(out, role, [at(r1, a, d0), at(r1, b, d0), at(r1, b, d1), at(r1, a, d1)], dir, color);
    if (lod === 1) continue;
    face(out, role, [at(r0, a, d0), at(r0, b, d0), at(r0, b, d1), at(r0, a, d1)], dir.map((q) => -q), color);
  }
}
function centerBay(out, detail) {
  const p = edgeX(9), m = 17.96, x0 = 12.08, x1 = 23.83, r = 3.37, spring = 6.8;
  const arch = { u0: m - r, u1: m + r, y0: 4.2, y1: spring + r, rise: r, D: 0.55, lights: 3, transom: 0, hood: false, frameColor: c.sage, big: true };
  const doors = [15.62, 17.95, 20.29].map((u) => win(u, 1.88, 0, 3.13, 0, { kind: 'door', hood: false, D: 0.35 }));
  facade(out, p, 12.65, [arch, ...doors], detail, { ends: [1, 1], sills: [[5.56, 0.28, 0.12]].filter(() => false) });
  // great iron arch with its round holes
  const n = [6, 10, 20, 40][detail];
  ringBand(out, 'metal', p, m, spring, r, 4.3, 0, 0.14, n, 0, Math.PI, c.sage);
  if (detail > 0) {
    for (const [a, b] of [[m - 4.3, m - r], [m + r, m + 4.3]]) bar(out, 'metal', p, a, b, 5.82, spring, 0, 0.14, c.sage);
    ringBand(out, 'stone', p, m, spring, 4.3, 4.56, 0, 0.3, n, 0, Math.PI, c.blue);
    bar(out, 'metal', p, m - 1.27, m + 1.27, spring + 4.05, 11.75, 0.02, 0.16, c.sage); bar(out, 'stone', p, m - 1.9, m + 1.9, 11.75, 12.2, 0, 0.34, c.blue);
    for (const [a, b] of [[x0 - 0.2, m - 2.05], [m + 2.05, x1 + 0.2]]) bar(out, 'stone', p, a, b, 10.92, 11.38, 0, 0.32, c.blue);
    for (const [a, b] of [[m - 1.95, m - 1.45], [m + 1.45, m + 1.95]]) bar(out, 'stone', p, a, b, 11.38, 11.75, 0, 0.3, c.blue);
    for (const [a, b] of [[x0 - 0.05, m - 4.3], [m + 4.3, x1 + 0.05]]) { bar(out, 'stone', p, a, b, 5.56, 5.84, 0, 0.14, c.blue); bar(out, 'stone', p, a, b, 6.62, 6.73, 0, 0.09, c.blue); }
    bar(out, 'stone', p, m - 3.6, m + 3.6, 4.0, 4.2, 0, 0.18, c.blue);
  }
  if (detail > 1) {
    for (let i = 0; i < 21; i++) { const a = Math.PI * (0.02 + (0.96 * i) / 20); disc(out, 'glass', p, m + 3.83 * Math.cos(a), spring + 3.83 * Math.sin(a), 0.23, 0.155, detail > 2 ? 14 : 8, c.iron); }
    for (const u of [m - 1.13, m + 1.14]) { const [x, , z] = p(u, 0, -0.12); turned(out, 'metal', x, z, [[0.26, 4.2], [0.26, 4.6], [0.15, 4.7], [0.14, 9.6], [0.24, 9.75], [0.24, 9.98]], detail > 2 ? 12 : 8, c.sage); }
    for (const y of [5.8, 6.42]) bar(out, 'metal', p, m - r, m + r, y, y + 0.08, -0.4, -0.3, c.sage);
    const k = detail > 2 ? 18 : 9; for (let i = 0; i < k; i++) { const a = m - r + (2 * r * i) / k, b = a + (2 * r) / k; for (const [q, s] of [[a, b], [b, a]]) face(out, 'metal', [p(q, 5.88, -0.34), p(q + 0.07, 5.88, -0.34), p(s + 0.07, 6.42, -0.34), p(s, 6.42, -0.34)], p.n, c.sage); }
    for (const y of [8.1, 9.2]) { const h = Math.sqrt(r * r - (y - spring) ** 2); bar(out, 'metal', p, m - h, m + h, y, y + 0.07, -0.54, -0.46, c.sage); }
    // stone posts and lintel of the three doors
    for (const [a, b] of [[14.38, 14.68], [16.56, 17.01], [18.89, 19.35], [21.23, 21.53]]) bar(out, 'stone', p, a, b, GROUND, 3.13, 0, 0.16, c.plinth);
    bar(out, 'stone', p, 14.38, 21.53, 3.13, 3.4, 0, 0.16, c.plinth);
    for (const u of [12.35, 13.45, 22.0, 23.0]) for (const y of [1.98, 3.02]) bar(out, 'stone', p, u, u + 0.55, y, y + 0.34, 0, 0.09, c.blue);
    for (const u of [13.55, 21.86]) { bar(out, 'wall', p, u, u + 0.56, 11.38, 15.2, 0, 0.16, c.brick); bar(out, 'stone', p, u + 0.08, u + 0.48, 9.95, 10.92, 0, 0.3, c.blue); }
  }
  // the tall gable: low shoulders, two obelisks, a hollow curve, the scrolled head
  const q = detail > 1 ? [win(m, 1.3, 14.15, 16.2, 0, { transom: 0.5 }), win(m - 1.56, 0.5, 14.15, 15.45, 0, { lights: 1, transom: 0 }), win(m + 1.56, 0.5, 14.15, 15.45, 0, { lights: 1, transom: 0 })] : [win(m, 3.4, 14.15, 15.8)];
  gableTop(out, p, m, detail > 0 ? [[5.68, 12.65], [4.3, 14.4], [3.85, 15.2], [2.62, 16.76], [1.95, 17.9], [1.56, 19.05]] : [[5.68, 12.65], [3.85, 15.2], [1.56, 19.05]], q, detail);
  if (detail > 1) {
    bar(out, 'stone', p, m - 2.0, m + 2.0, 13.98, 14.12, 0, 0.14, c.blue); bar(out, 'stone', p, m - 0.95, m + 0.95, 16.24, 16.62, 0, 0.12, c.blue);
    for (const s of [-1, 1]) bar(out, 'stone', p, m + s * 1.65 - 0.55, m + s * 1.65 + 0.55, 15.5, 15.76, 0, 0.12, c.blue);
    bar(out, 'stone', p, m - 2.5, m + 2.5, 12.6, 13.5, 0, 0.16, c.blue);
  }
  for (const u of [13.83, 22.09]) { const [x, , z] = p(u, 0, -0.1); if (detail > 0) bar(out, 'stone', p, u - 0.36, u + 0.36, 15.2, 15.4, -0.5, 0.2, c.blue, true); turned(out, 'stone', x, z, detail > 0 ? [[0.3, 15.4], [0.44, 15.75], [0.44, 15.95], [0.22, 16.1], [0.04, 17.36]] : [[0.4, 15.2], [0.04, 17.36]], detail > 2 ? 10 : detail > 1 ? 6 : 4, c.blue); }
  if (detail === 0) { bar(out, 'stone', p, m - 1.0, m + 1.0, 19.05, 22.0, -0.5, 0.04, c.blue, true); const [hx, , hz] = p(m, 0, -0.2); turned(out, 'stone', hx, hz, [[0.36, 22.0], [0.03, 24.1]], 4, c.blue); }
  else {
  bar(out, 'stone', p, m - 1.75, m + 1.75, 19.05, 19.5, -0.5, 0.08, c.blue, true);
  bar(out, 'wall', p, m - 0.96, m + 0.96, 19.5, 20.75, -0.45, 0.02, c.brick, true);
  if (detail > 1) for (const u of [m - 0.96, m - 0.18, m + 0.6]) bar(out, 'stone', p, u, u + 0.36, 19.5, 20.75, -0.47, 0.1, c.blue, true);
  bar(out, 'stone', p, m - 1.12, m + 1.12, 20.75, 20.97, -0.55, 0.14, c.blue, true);
  const g = [3, 5, 8, 12][detail]; for (let i = 0; i < g; i++) {
    const a = (Math.PI * i) / g, b = (Math.PI * (i + 1)) / g, e = (t, d) => p(m + 1.02 * Math.cos(t), 20.97 + 1.08 * Math.sin(t), d), s = (a + b) / 2;
    face(out, 'stone', [e(a, 0.12), e(b, 0.12), e(b, -0.52), e(a, -0.52)], [p.t[0] * Math.cos(s), Math.sin(s), p.t[2] * Math.cos(s)], c.blue);
    face(out, 'stone', [p(m, 20.97, 0.12), e(a, 0.12), e(b, 0.12)], p.n, c.blue); face(out, 'stone', [p(m, 20.97, -0.52), e(a, -0.52), e(b, -0.52)], p.back, c.blue);
  }
  const [fx, , fz] = p(m, 0, -0.2); turned(out, 'stone', fx, fz, [[0.26, 21.95], [0.34, 22.4], [0.36, 22.65], [0.17, 22.85], [0.03, 24.1]], detail > 2 ? 10 : 6, c.blue);
  }
  for (const [i, l] of [[8, 1.2], [10, 1.07]]) { const s = edge(i); wall(out, s, PLINTH, 12.65, { bands: detail > 0 }); wall(out, s, GROUND, PLINTH, { left: i === 8 ? -0.1 : 0, right: s.L + (i === 10 ? 0.1 : 0), bands: false, role: 'base', color: c.plinth, d: 0.1 }); face(out, 'base', [s(0, PLINTH, 0), s(l, PLINTH, 0), s(l, PLINTH, 0.1), s(0, PLINTH, 0.1)], s.up, c.plinth); }
}
/** Low wing beside the concourse with a gable to the west (side -1) or east (side 1). */
function lowWing(out, side, detail) {
  const west = side < 0, i = west ? 13 : 5, p = edgeX(i), s = edge(west ? 14 : 4), [x0, x1] = [p.x0, p.x1], m = west ? 0.05 : 35.85;
  facade(out, p, EAVE_LOW, [win(m, 1.62, SILL + 0.06, 4.72, 0.34)], detail, { sills: [[5.58, 0.2, 0.1]], ends: west ? [1, 0] : [0, 1] });
  checker(out, p, x0 + 0.1, x1 - 0.1, 5.86, 6.32, detail); gutter(out, p, x0 - (west ? 0 : 0.3), x1 + (west ? 0.3 : 0), 6.95, detail);
  // gable wall: v runs along z, counted from the corner at the square
  const L = s.L, v = (z) => (west ? z - R[15][1] : R[5][1] - z), mid = v(12.15), a = v(west ? 7.95 : 16.6), b = v(west ? 16.6 : 7.95);
  const low = [win(v(west ? 10.16 : 14.39), 1.52, SILL + 0.06, 4.7, 0.34), win(v(west ? 14.39 : 10.16), 1.6, SILL + 0.06, 4.7, 0.34), win(v(6.32), 1.37, SILL + 0.06, 4.7, 0.34)];
  const up = [10.45, 12.2, 13.95].map((z) => win(v(z), 0.8, 6.95, 8.45, 0, { lights: 1, transom: 0 }));
  facade(out, s, EAVE_LOW, low, detail, { sills: [], ends: west ? [0, 1] : [1, 0] });
  quoins(out, s, west ? L : 0, 1.95, 6.3, detail, west ? -1 : 1);
  const l = Math.min(a, b), h = Math.max(a, b), left = (y) => lerp(y, 7.2, l, 11.4, mid - 0.85), right = (y) => lerp(y, 7.2, Math.min(h, L), 11.4, mid + 0.85);
  wall(out, s, EAVE_LOW, 11.4, { left, right, knots: [7.2], holes: detail > 1 ? up : [], bands: detail > 0 }); for (const w of up) if (detail > 0) opening(out, s, w, detail);
  face(out, 'wall', [s(l, EAVE_LOW, -0.45), s(Math.min(h, L), EAVE_LOW, -0.45), s(mid + 0.85, 11.4, -0.45), s(mid - 0.85, 11.4, -0.45)], s.back, c.brick);
  rake(out, s, [l - 0.1, 7.1], [mid - 0.85, 11.4], 0.14, -0.5, 0.1, c.blue); rake(out, s, [h + 0.1, 7.1], [mid + 0.85, 11.4], 0.14, -0.5, 0.1, c.blue);
  if (detail > 0) bar(out, 'stone', s, mid - 0.95, mid + 0.95, 11.4, 11.62, -0.5, 0.08, c.blue, true); bar(out, 'stone', s, mid - 0.45, mid + 0.45, 11.62, 12.5, -0.6, 0.02, c.blue, true);
  const [cx, , cz] = s(mid, 0, -0.28); turned(out, 'wall', cx, cz, [[0.33, 12.5], [0.33, 13.5]], [3, 4, 6, 10][detail], c.brick); if (detail > 0) turned(out, 'stone', cx, cz, [[0.42, 13.5], [0.42, 13.65], [0.22, 13.85]], [3, 4, 6, 10][detail], c.blueDark);
  // roofs: ridge along x, and the slope over the recessed part of the side wall
  const xo = west ? R[14][0] + 0.45 : R[5][0] - 0.45, xi = west ? 2.28 : 33.64, xe = west ? R[15][0] - 0.33 : R[4][0] + 0.33, zf = 16.86;
  roof(out, [[xo, 6.95, zf], [xi, 6.95, zf], [xi, 11.95, 12.15], [xo, 11.95, 12.15]]); roof(out, [[xo, 6.95, 7.6], [xi, 6.95, 7.6], [xi, 11.95, 12.15], [xo, 11.95, 12.15]], c.slateSide);
  roof(out, [[xe, 6.95, 3.6], [xe, 6.95, 8.4], [xi, 12.1, 8.4], [xi, 12.1, 3.6]], c.slateSide);
  const e0 = v(west ? 3.96 : 8.0), e1 = v(west ? 8.0 : 6.8); gutter(out, s, Math.min(e0, e1), Math.max(e0, e1), 6.95, detail);
  lucarne(out, west ? 0.4 : 35.7, 16.17, 7.7, [0, 1], detail); lucarne(out, west ? -2.18 : 38.4, 6.4, 7.9, [side, 0], detail, 1.9, 0.75, 2);
}
function lantern(out, detail) {
  const x = 17.95, z = 6.45, n = [6, 8, 8, 16][detail];
  if (detail === 0) { turned(out, 'roof', x, z, [[3.0, 23.4], [1.4, 25.2], [1.15, 26.6], [1.75, 28.1], [1.25, 29.5], [0.23, 33.3], [0.08, 34.1]], 5, c.slate); rod(out, x, z, 34.1, 37.7, 0.07, 0); return; }
  turned(out, 'roof', x, z, [[3.0, 23.4], [2.25, 24.0], [1.75, 24.6], [1.55, 25.16]], 8, c.slate);
  turned(out, 'metal', x, z, [[1.55, 25.16], [1.68, 25.3], [1.5, 25.6], [1.23, 25.7], [1.23, 26.55], [1.34, 26.62]], 8, c.lead);
  turned(out, 'roof', x, z, (detail > 1 ? [[1.15, 26.6], [1.55, 27.17], [1.71, 27.74], [1.71, 28.3], [1.56, 28.87], [1.28, 29.45], [0.99, 30.02], [0.73, 30.72], [0.43, 31.89], [0.23, 33.3]]   : [[1.15, 26.6], [1.71, 28], [1.28, 29.45], [0.23, 33.3]]), n, c.slate);
  turned(out, 'metal', x, z, [[0.2, 33.3], [0.31, 33.62], [0.29, 33.85], [0.08, 34.1]], detail > 1 ? 10 : 4, c.lead); rod(out, x, z, 34.1, 37.7, 0.07, detail);
  for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    const o = [x + dx * 2.02, z + dz * 2.02], t = [dz, -dx], p = frame([o[0] - t[0], o[1] - t[1]], [o[0] + t[0], o[1] + t[1]]), k = [0, 6, 12, 24][detail];
    if (!k) continue;
    disc(out, 'glass', p, 1, 28.42, 0.64, -0.06, k, [0.4, 0.45, 0.47]); ringBand(out, 'metal', p, 1, 28.42, 0.62, 0.95, -0.75, 0.04, k, 0, Math.PI * 2, c.lead);
    if (detail > 1) turned(out, 'metal', o[0] - dx * 0.1, o[1] - dz * 0.1, [[0.1, 29.33], [0.14, 29.5], [0.05, 29.72]], 6, c.lead);
  }
}
function concourse(out, detail) {
  const f = edgeX(11), g = edgeX(7), wx = [2.283, 8.3], ex = [27.62, 33.636], wm = 5.3, em = 30.62;
  facade(out, f, 12.55, [...bayHoles(wm), ...doorHoles(10.4)], detail, { ends: [1, 0] }); facade(out, g, 12.55, [...bayHoles(em), ...doorHoles(25.52)], detail, { ends: [0, 1] });
  for (const [p, [a, b]] of [[f, wx], [g, ex]]) { wall(out, p, 12.55, 12.82, { left: a, right: b, bands: detail > 0 }); face(out, 'wall', [p(a, 12.4, -0.45), p(b, 12.4, -0.45), p(b, 12.82, -0.45), p(a, 12.82, -0.45)], p.back, c.brick); }
  sideBay(out, f, ...wx, wm, detail); sideBay(out, g, ...ex, em, detail); doorBay(out, f, 8.3, 12.014, 10.4, detail); doorBay(out, g, 23.888, 27.62, 25.52, detail);
  centerBay(out, detail);
  // side and platform walls of the tall part
  const W = frame([2.283, -6.185], [2.283, 17.522]), E = frame([33.636, 17.293], [33.636, -6.185]), N = frame([33.636, -6.185], [2.283, -6.185]);
  for (const [p, sq] of [[W, W.L], [E, 0]]) {
    wall(out, p, PLINTH, 12.82, { bands: detail > 0 });
    const [a, b] = sq ? [sq - 1.07, sq + 0.1] : [-0.1, 0.8]; wall(out, p, GROUND, PLINTH, { left: a, right: b, bands: false, role: 'base', color: c.plinth, d: 0.1 }); face(out, 'base', [p(a, PLINTH, 0), p(b, PLINTH, 0), p(b, PLINTH, 0.1), p(a, PLINTH, 0.1)], p.up, c.plinth);
    const [u0, u1] = sq ? [13.0, sq - 0.6] : [0.6, sq + 10.6]; bar(out, 'stone', p, u0, u1, 10.92, 11.47, 0, 0.3, c.blue); checker(out, p, u0, u1, 11.68, 12.24, detail); gutter(out, p, u0, u1, 12.82, detail);
  }
  // platform side: two gabled bays whose heads show above the roofs in the photographs
  const rear = [8.0, 27.9].map((x) => 33.636 - x), upper = [];
  for (const m of rear) for (const u of [-1.9, 0, 1.9]) upper.push(win(m + u, 1.05, 7.75, 10.55, 0.5, { transom: 0.6 }));
  for (const u of [13.4, 15.65, 17.9]) upper.push(win(u, 1.2, 7.75, 10.55, 0.6, { transom: 0.6 }));
  wall(out, N, 6.7, 12.82, { bands: detail > 0, holes: detail > 1 ? upper : [] }); for (const h of upper) if (detail > 0) opening(out, N, h, detail);
  for (const m of rear) { gableTop(out, N, m, [[3.6, 12.82], [0.8, 16.8]], [win(m, 0.9, 13.6, 14.9, 0.45, { transom: 0 })], detail); aedicule(out, N, m, 16.8, detail); }
  bar(out, 'stone', N, 0, N.L, 12.55, 12.82, 0, 0.2, c.blue); roof(out, [[2.283, 12.82, -6.185], [33.636, 12.82, -6.185], [33.636, 12.82, -5.5], [2.283, 12.82, -5.5]], c.slateSide);
  // stepped gable with the big chimney above the west wall
  const S = (z) => z + 6.185, steps = detail === 0 ? [[-6.0, -1.28, 13.62], [-1.28, 2.23, 14.9], [2.23, 4.99, 17.4]] : [[-6.0, -4.72, 13.6], [-4.72, -1.28, 13.62], [-1.28, 0.26, 14.12], [0.26, 1.62, 14.84], [1.62, 2.23, 15.57], [2.23, 4.99, 17.4], [4.99, 5.7, 13.56], [5.7, 6.66, 12.95]];
  for (const [a, b, y] of steps) { bar(out, 'wall', W, S(a), S(b), 12.82, y, -0.6, 0, c.brick, true); if (detail > 0) { for (const s of BANDS) if (s > 12.9 && s + BAND < y) panel(out, 'stone', W, S(a), S(b), s, s + BAND, 0.02, c.white); bar(out, 'stone', W, S(a) - 0.06, S(b) + 0.06, y, y + 0.14, -0.66, 0.08, c.blueDark, true); } }
  chimney(out, 1.7, 2.6, 2.75, 4.5, 17.3, 18.4, detail);
  // roofs over the side bays, lower slopes beside the ribbon windows, cross block, pyramid
  for (const s of [-1, 1]) {
    const X = (d) => 17.96 + s * d, o = 15.72, r = 12.66, i = 9.64, eave = 12.82;
    roof(out, [[X(o), eave, 17.0], [X(o), eave, 9.0], [X(r), 16.72, 9.0], [X(r), 16.72, 17.0]], c.slateSide); roof(out, [[X(i), eave, 17.0], [X(i), eave, 5], [X(r), 16.72, 5], [X(r), 16.72, 17.0]]);
    roof(out, [[X(o), eave, 9.0], [X(o), eave, -6.0], [X(r), 14.92, -6.0], [X(r), 14.92, 9.0]], c.slateSide); roof(out, [[X(r - 2.7), eave, 2.9], [X(r - 2.7), eave, -6.0], [X(r), 14.92, -6.0], [X(r), 14.92, 2.9]]); face(out, 'roof', [[X(o), eave, -6.0], [X(r), 14.92, -6.0], [X(r - 2.7), eave, -6.0]], [0, 0, -1], c.slateSide); face(out, 'roof', [[X(o), eave, 9.0], [X(r), 14.92, 9.0], [X(r), 16.72, 9.0]], [0, 0, -1], c.slateSide);
    const p = s < 0 ? frame([X(r), 2.9], [X(r), 9.0]) : frame([X(r), 9.0], [X(r), 2.9]);
    panel(out, 'metal', p, 0, p.L, 14.9, 16.34, 0, c.cream); const k = detail > 1 ? 9 : 1; if (detail > 0) for (let j = 0; j < k; j++) panel(out, 'glass', p, 0.12 + (j * (p.L - 0.12)) / k, ((j + 1) * (p.L - 0.12)) / k, 15.05, 16.1, 0.03, c.glass);
    for (const [z, d] of [[2.9, -1], [9.0, 1]]) face(out, 'roof', [[X(r), 12.5, z], [X(4), 12.5, z], [X(4), 16.34, z], [X(r), 16.34, z]], [0, 0, d], c.slateSide);
    const e = r + 0.35, h = 9.55; roof(out, [[X(e), 16.3, 2.55], [X(e), 16.3, 9.35], [X(h), 20.1, 5.95]], c.slateSide);
    for (const z of [2.55, 9.35]) roof(out, [[X(e), 16.3, z], [X(0), 16.3, z], [X(0), 20.1, 5.95], [X(h), 20.1, 5.95]]);
    face(out, 'roof', [[X(e), 16.3, 2.55], [X(e), 16.3, 9.35], [X(0), 16.3, 9.35], [X(0), 16.3, 2.55]], [0, -1, 0], c.slateSide);
    rod(out, X(h), 5.95, 20.0, 22.1, 0.06, detail); if (detail > 1) turned(out, 'metal', X(h), 5.95, [[0.08, 20.3], [0.19, 20.5], [0.06, 20.7]], 6, c.iron);
    const b = s < 0 ? 8.0 : 27.9; roof(out, [[b - 3.75, eave, -5.8], [b - 3.75, eave, 6], [b, 16.9, 6], [b, 16.9, -5.8]], c.slateSide); roof(out, [[b + 3.75, eave, -5.8], [b + 3.75, eave, 6], [b, 16.9, 6], [b, 16.9, -5.8]], c.slateSide);
    lucarne(out, X(5.8), 16.95, 13.3, [0, 1], detail, 0.94, 0.8, 1.6);
  }
  // flat valleys behind the door bays, between the great roof and the side roofs
  for (const [xa, za, xb, zb] of [[8.0, 17.399, 12.014, 17.313], [23.888, 17.236, 27.9, 17.259]]) roof(out, [[xa, 12.5, za], [xb, 12.5, zb], [xb, 12.5, 5], [xa, 12.5, 5]], c.slateSide);
  const ringAt = (a, za, b, zb, zc, zd, y) => [[-b, zc], [-b, zb], [-a, za], [a, za], [b, zb], [b, zc], [a, zd], [-a, zd]].map(([x, z]) => [17.96 + x, y, z]);
  const lo = ringAt(8.6, 17.5, 9.4, 15.0, -2.6, -5.9, 12.6), hi = ringAt(2.45, 9.2, 3.05, 8.6, 4.1, 3.5, 23.1), out8 = (a, b) => [(a[0] + b[0]) / 2 - 17.96, 0, (a[2] + b[2]) / 2 - 6.35];
  lo.forEach((a, i) => { const k = (i + 1) % 8, m = out8(a, lo[k]); m[1] = 6; fan(out, 'roof', [a, lo[k], hi[k], hi[i]], m, i % 4 === 0 ? c.slateSide : c.slate); });
  const cap0 = ringAt(2.75, 9.6, 3.4, 8.95, 3.75, 3.1, 23.1), cap1 = cap0.map(([x, , z]) => [x, 23.42, z]);
  cap0.forEach((a, i) => { const k = (i + 1) % 8; face(out, 'metal', [a, cap0[k], cap1[k], cap1[i]], out8(a, cap0[k]), c.lead); }); fan(out, 'metal', cap1, [0, 1, 0], c.lead); fan(out, 'metal', cap0, [0, -1, 0], c.lead);
  const cz = 17.98; for (const s of [-1, 1]) roof(out, [[17.96 + s * 5.9, 12.6, cz], [17.96 + s * 5.9, 12.6, 9], [17.96, 19.0, 9], [17.96, 19.0, cz]], c.slateSide);
  lantern(out, detail);
}

// ---- clock-tower station ----------------------------------------------------------------------
/** Tower face: pairs of level stone bands alternate with pairs that climb with the staircase. */
function shaft(out, p, y0, y1, level, climb, detail) {
  wall(out, p, y0, y1, { bands: false });
  if (detail < 1) return;
  const L = p.L, d = 0.02, th = 0.25;
  for (const y of level) panel(out, 'stone', p, 0, L, y, y + th, d, c.white);
  for (const [y, u1 = L] of climb) {
    if (detail < 3) { face(out, 'stone', [p(0, y, d), p(u1, y + 0.59 * u1, d), p(u1, y + 0.59 * u1 + th, d), p(0, y + th, d)], p.n, c.white); continue; }
    const n = Math.round(u1 / 0.24), s = u1 / n; for (let i = 0; i < n; i++) panel(out, 'stone', p, i * s, (i + 1) * s, y + 0.59 * s * i, y + 0.59 * s * i + th, d, c.white);
  }
}
function clock(out, p, m, y, detail) {
  const n = [6, 8, 16, 28][detail];
  disc(out, 'stone', p, m, y, 0.78, 0.05, n, c.dial); if (detail === 0) return;
  ringBand(out, 'stone', p, m, y, 0.76, 1.0, 0, 0.16, n, 0, Math.PI * 2, c.blue); if (detail < 2) return;
  for (const [du, dy] of [[-1.12, 0], [1.12, 0], [0, 1.1], [0, -1.1]]) bar(out, 'stone', p, m + du - 0.16, m + du + 0.16, y + dy - 0.16, y + dy + 0.16, 0, 0.14, c.blue);
  for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 6, b = 0.03, at = (r, s) => p(m + r * Math.cos(a) - s * Math.sin(a), y + r * Math.sin(a) + s * Math.cos(a), 0.06); face(out, 'metal', [at(0.6, -b), at(0.72, -b), at(0.72, b), at(0.6, b)], p.n, c.iron); }
  for (const [a, l] of [[1.95, 0.62], [0.35, 0.42]]) { const at = (r, s) => p(m + r * Math.cos(a) - s * Math.sin(a), y + r * Math.sin(a) + s * Math.cos(a), 0.07); face(out, 'metal', [at(-0.1, -0.03), at(l, -0.03), at(l, 0.03), at(-0.1, 0.03)], p.n, c.iron); }
}
function clockTower(out, detail) {
  const q = [[-36.52, 2.93], [-32.65, 2.93], [-32.65, 6.85], [-36.52, 6.85]], sides = [frame(q[3], q[2]), frame(q[2], q[1]), frame(q[1], q[0]), frame(q[0], q[3])], x = -34.585, z = 4.89;
  const front = edgeX(19), door = win(-35.3, 1.05, 0, 2.75, 0.4, { kind: 'door', hood: false, D: 0.3 });
  facade(out, front, EAVE_LOW, [door], detail, { ends: [1, 1], left: -36.559, right: -32.695 }); facade(out, edge(20), EAVE_LOW, [], detail, { ends: [0, 1] });
  if (detail > 1) { bar(out, 'stone', front, -36.0, -34.6, 2.75, 3.4, 0, 0.16, c.blue); for (const u of [-36.0, -34.77]) bar(out, 'stone', front, u, u + 0.17, 0, 2.75, 0, 0.14, c.blue); bar(out, 'stone', front, -35.85, -34.75, 3.4, 3.95, 0, 0.12, c.blue); for (const y of [1.98, 3.02, 4.02]) bar(out, 'stone', front, -33.6, -32.9, y, y + 0.36, 0, 0.09, c.blue); }
  const st = edge(18); wall(out, st, GROUND, EAVE_LOW, { bands: false });
  sides.forEach((p, i) => {
    const L = p.L; bar(out, 'stone', p, -0.12, L + 0.12, 5.56, 5.86, 0, 0.12, c.blue); bar(out, 'stone', p, -0.1, L + 0.1, 6.62, 6.86, 0, 0.1, c.blue);
    if (i === 1 || i === 2) wall(out, p, 5.86, 6.7, { bands: false });
    shaft(out, p, 6.62, 17.3, i % 2 ? [16.2, 14.1, 13.2, 10.2, 9.3] : [16.3, 15.35, 12.4, 11.5, 8.5, 7.6], i % 2 ? [[14.95], [14.25, 3.3], [11.0], [10.3, 3.6], [7.05], [6.9, 0.01]].slice(0, 5) : [[13.4, 3.8], [12.7, 3.8], [9.5, 3.4], [8.85, 3.6]], detail);
    if (i === 0 && detail > 1) for (const y of [15.75, 11.95, 8.05]) { panel(out, 'glass', p, 1.72, 1.94, y, y + 0.95, 0.03, c.glass); bar(out, 'stone', p, 1.62, 2.04, y - 0.14, y, 0, 0.12, c.blue); } bar(out, 'stone', p, -0.14, L + 0.14, 17.3, 17.52, 0, 0.14, c.blueDark);
    wall(out, p, 17.52, 20.46, { bands: false }); if (detail > 0) for (const y of [18.1, 19.08, 19.95]) panel(out, 'stone', p, 0, L, y, y + 0.24, 0.02, c.white);
    clock(out, p, L / 2, 18.95, detail);
    bar(out, 'stone', p, -0.14, L + 0.14, 20.44, 20.86, 0, 0.14, c.blue); if (detail > 1) for (let j = 0; j < 6; j++) bar(out, 'stone', p, 0.2 + (j * (L - 0.62)) / 5, 0.42 + (j * (L - 0.62)) / 5, 20.5, 20.92, 0.14, 0.42, c.blue);
    bar(out, 'metal', p, -0.52, L + 0.52, 20.9, 21.12, 0, 0.52, c.cream);
    if (detail > 1) { const d = p(L / 2, 0, -0.26), n = p.n; lucarne(out, d[0], d[2], 22.35, [n[0], n[2]], detail, 0.62, 0.6, 0.8); }
  });
  turned(out, 'roof', x, z, detail > 0 ? [[2.46, 21.12], [2.0, 21.42], [1.72, 21.9], [1.62, 22.5], [1.52, 23.2], [1.3, 23.9], [0.98, 24.5], [0.6, 25.0]] : [[2.46, 21.12], [1.72, 21.9], [1.45, 23.5], [0.6, 25.0]], 4, c.slate);
  if (detail > 0) turned(out, 'metal', x, z, [[0.5, 24.95], [0.84, 25.1], [0.78, 25.4], [0.64, 25.5]], 8, c.lead);
  turned(out, 'roof', x, z, detail > 1 ? [[0.64, 25.5], [0.64, 26.35], [0.88, 26.78], [1.12, 27.4], [0.98, 27.92], [0.69, 28.4], [0.42, 28.95], [0.26, 29.5], [0.16, 30.4], [0.11, 31.35]] : [[0.5, 24.95], [1.12, 27.4], [0.42, 28.95], [0.11, 31.35]], [5, 8, 8, 8][detail], c.slate);
  if (detail > 0) turned(out, 'metal', x, z, [[0.1, 31.3], [0.24, 31.5], [0.24, 31.7], [0.06, 31.85]], detail > 1 ? 8 : 4, c.lead); rod(out, x, z, 31.8, 34.4, 0.05, detail);
  if (detail > 1) for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) lucarne(out, x + dx * 1.12, z + dz * 1.12, 27.15, [dx, dz], detail, 0.34, 0.42, 0.5);
}
function oldStation(out, detail) {
  const p = edgeX(17), x0 = -32.571, xb = -26.0, x1 = -20.023, m = -22.98, a = -29.1, r = 2.6, spring = 6.95;
  const big = { u0: a - r, u1: a + r, y0: 5.9, y1: spring + r, rise: r, lights: 5, transom: 0, D: 0.45, big: true, frameColor: c.blueDark };
  const holes = [big, win(a, 1.9, 0, 3.95, 0.95, { kind: 'door', D: 0.6, hood: false }), win(m, 1.5, SILL + 0.06, 4.74, 0.3), win(m, 1.7, 6.1, 9.5, 0, { transom: 0.6 }), win(m - 1.95, 0.7, 7.0, 10.3, 0.35, { kind: 'blind' }), win(m + 1.95, 0.7, 7.0, 10.3, 0.35, { kind: 'blind' })];
  facade(out, p, 12.4, holes, detail, { ends: [0, 1] }); wall(out, p, 12.4, 13.3, { left: xb, right: x1, bands: detail > 0, holes: detail > 1 ? [win(m, 1.6, 12.4, 13.3)] : [] });
  // the gable starts at 13.3; its round-headed window reaches down into the wall below
  const top = win(m, 1.6, 11.2, 14.1, 0.8, { transom: 0.7 });
  bar(out, 'stone', p, x0 - 0.02, x1 + 0.14, 5.56, 5.86, 0, 0.16, c.blue); if (detail > 0) bar(out, 'stone', p, x0, x1 + 0.1, 6.74, 6.88, 0, 0.1, c.blue);
  gableTop(out, p, m, [[2.96, 13.3], [0.86, 16.25]], detail > 1 ? [{ ...top, y0: 13.3 }].filter(() => false) : [], detail);
  if (detail > 0) { // window as a stone frame in front of the wall, glass behind it
    const f = { ...top }, n = [4, 6, 12, 18][detail]; panel(out, 'glass', p, f.u0, f.u1, f.y0, 13.3, 0.05, c.glass); for (let i = 0; i < n; i++) { const g = (Math.PI * i) / n, h = (Math.PI * (i + 1)) / n; face(out, 'glass', [p(m, 13.3, 0.05), p(m + 0.8 * Math.cos(g), 13.3 + 0.8 * Math.sin(g), 0.05), p(m + 0.8 * Math.cos(h), 13.3 + 0.8 * Math.sin(h), 0.05)], p.n, c.glass); }
    ringBand(out, 'stone', p, m, 13.3, 0.78, 1.0, 0, 0.16, n, 0, Math.PI, c.blue); for (const [u, w] of [[m - 1.0, 0.22], [m + 0.78, 0.22]]) bar(out, 'stone', p, u, u + w, 11.2, 13.3, 0, 0.16, c.blue);
    bar(out, 'stone', p, m - 1.1, m + 1.1, 11.02, 11.2, 0, 0.2, c.blue); if (detail > 1) { bar(out, 'stone', p, m - 0.09, m + 0.09, 11.2, 13.95, 0, 0.13, c.blue); bar(out, 'stone', p, m - 0.78, m + 0.78, 12.6, 12.74, 0, 0.13, c.blue); bar(out, 'stone', p, m - 0.8, m + 0.8, 10.3, 10.75, 0, 0.1, c.blue); }
  }
  aedicule(out, p, m, 16.25, detail, 0.95);
  if (detail > 1) { const h = Math.sqrt(r * r - 1.05 ** 2); bar(out, 'stone', p, a - h, a + h, 7.9, 8.1, -0.44, -0.28, c.blueDark); for (const s of [-1, 1]) bar(out, 'stone', p, a + s * 1.25 - 0.13, a + s * 1.25 + 0.13, 5.9, 9.2, -0.44, -0.26, c.blueDark); }
  if (detail > 1) { panel(out, 'glass', p, a - 0.7, a + 0.4, 12.5, 13.0, 0.12, c.glass); const q = [[a - 1.1, 13.1], [a + 0.8, 13.1], [a - 0.15, 13.75]]; face(out, 'stone', q.map(([u, y]) => p(u, y, 0.2)), p.n, c.blue); face(out, 'stone', q.map(([u, y]) => p(u, y, -0.6)), p.back, c.blue); face(out, 'roof', [p(...q[0], 0.2), p(...q[2], 0.2), p(...q[2], -0.6), p(...q[0], -0.6)], [0, 1, 0], c.slate); face(out, 'roof', [p(...q[1], 0.2), p(...q[2], 0.2), p(...q[2], -0.6), p(...q[1], -0.6)], [0, 1, 0], c.slate); face(out, 'stone', [p(...q[0], 0.2), p(...q[1], 0.2), p(...q[1], -0.6), p(...q[0], -0.6)], [0, -1, 0], c.blue); }
  face(out, 'wall', [p(xb, 12.3, -0.45), p(x1, 12.3, -0.45), p(x1, 13.3, -0.45), p(xb, 13.3, -0.45)], p.back, c.brick);
  if (detail > 0) bar(out, 'stone', p, x1 - 0.42, x1 + 0.12, 11.95, 13.5, -0.4, 0.1, c.blue, true);
  // entry bay: portal with two columns, balustrade, cornice and parapet window
  if (detail > 0) {
    bar(out, 'stone', p, x0 + 0.05, xb, 10.9, 11.35, 0, 0.3, c.blue); bar(out, 'stone', p, a - 2.55, a + 2.55, 4.85, 5.56, 0, 0.35, c.blue);
    ringBand(out, 'stone', p, a, spring, r, r + 0.36, 0, 0.12, [4, 8, 16, 24][detail], 0, Math.PI, c.white); bar(out, 'stone', p, a - 0.24, a + 0.24, spring + r - 0.1, 10.9, 0, 0.32, c.blue);
  }
  checker(out, p, x0 + 0.1, xb - 0.1, 11.5, 12.05, detail); gutter(out, p, x0, xb, 12.4, detail); if (detail > 0) bar(out, 'stone', p, a - 0.95, a + 0.65, 12.4, 13.1, -0.5, 0.1, c.blue, true);
  if (detail > 1) {
    for (const u of [a - 1.4, a + 1.4]) { const [x, , z] = p(u, 0, 0.12); turned(out, 'stone', x, z, [[0.44, GROUND], [0.44, 1.1], [0.36, 1.25], [0.34, 1.9], [0.4, 2.0], [0.32, 2.1], [0.28, 4.45], [0.4, 4.65], [0.42, 4.85]], detail > 2 ? 14 : 8, c.blue); }
    for (const s of [-1, 1]) bar(out, 'stone', p, a + s * 1.13 - 0.18, a + s * 1.13 + 0.18, 0, 4.85, 0, 0.1, c.blue);
    ringBand(out, 'stone', p, a, 3.0, 0.95, 1.3, 0, 0.12, 12, 0, Math.PI, c.blue);
    const rail = (u0, u1, y) => { bar(out, 'stone', p, u0, u1, y + 0.78, y + 0.92, 0.02, 0.24, c.blue, true); const k = Math.round((u1 - u0) / (detail > 2 ? 0.26 : 0.52)); for (let i = 0; i < k; i++) bar(out, 'stone', p, u0 + 0.06 + (i * (u1 - u0 - 0.12)) / k, u0 + 0.18 + (i * (u1 - u0 - 0.12)) / k, y, y + 0.78, 0.06, 0.2, c.blueDark, true); };
    rail(a - 2.75, a + 2.75, 5.86); rail(m - 0.85, m + 0.85, 5.86); for (const u of [a - 0.95, a + 0.95]) { bar(out, 'stone', p, u - 0.17, u + 0.17, 5.86, 6.95, 0, 0.28, c.blue, true); if (detail > 2) { const [x, , z] = p(u, 0, 0.14); turned(out, 'stone', x, z, [[0.06, 6.95], [0.17, 7.08], [0.17, 7.2], [0.05, 7.32]], 8, c.blue); } }
    for (const u of [xb + 0.1, x1 - 0.8]) { bar(out, 'stone', p, u, u + 0.7, 4.9, 5.56, 0, 0.32, c.blue); for (const y of [1.2, 1.98, 3.02, 4.02]) bar(out, 'stone', p, u + 0.05, u + 0.65, y, y + 0.36, 0, 0.09, c.blue); }
    bar(out, 'stone', p, m - 1.1, m + 1.1, 9.5, 9.75, 0, 0.2, c.blueDark);
  }
  // east wall, platform wall and stepped west gable
  const E = frame([-20.023, 6.64], [-19.97, -6.185]), N = frame([-19.97, -6.185], [-36.5, -6.185]), W = frame([-36.5, -6.185], [-36.5, 2.93]);
  wall(out, E, PLINTH, 13.0, { bands: detail > 0 }); wall(out, E, GROUND, PLINTH, { left: -0.1, right: 2.68, bands: false, role: 'base', color: c.plinth, d: 0.1 }); face(out, 'base', [E(-0.1, PLINTH, 0), E(2.68, PLINTH, 0), E(2.68, PLINTH, 0.1), E(-0.1, PLINTH, 0.1)], E.up, c.plinth);
  if (detail > 0) { bar(out, 'stone', E, -0.12, 2.7, 5.56, 5.86, 0, 0.12, c.blue); bar(out, 'stone', E, -0.1, 2.7, 6.74, 6.88, 0, 0.1, c.blue); bar(out, 'stone', E, 0.3, E.L, 11.1, 11.75, 0, 0.1, c.blue); bar(out, 'metal', E, 0.3, E.L, 11.75, 12.05, 0, 0.4, c.cream); }
  checker(out, E, 0.4, E.L - 0.1, 12.15, 12.75, detail); checker(out, E, 0.3, 2.6, 5.95, 6.5, detail); gutter(out, E, 0, E.L, 13.05, detail);
  const up = [2.2, 4.3, 6.4, 10.1, 12.2, 14.3].map((u) => win(u, 0.9, 8.1, 10.9, 0.45, { transom: 0.6 })); wall(out, N, 6.7, 12.4, { bands: detail > 0, holes: detail > 1 ? up : [] }); for (const h of up) if (detail > 0) opening(out, N, h, detail); gutter(out, N, 0, N.L, 12.45, detail);
  const v = (z) => z + 6.185, eye = win(v(-3.2), 0.95, 11.75, 13.26, 0.47, { transom: 0.5 });
  wall(out, W, 6.7, 12.4, { bands: detail > 0 });
  for (const [z0, z1, y] of detail === 0 ? [[-6.185, -4.45, 14.3], [-4.45, -2.07, 17.45], [-2.07, 0.2, 14.8]] : [[-6.185, -5.8, 13.45], [-5.8, -5.25, 14.15], [-5.25, -4.8, 14.8], [-4.8, -4.45, 15.55], [-4.45, -2.07, 17.45], [-2.07, -1.3, 15.7], [-1.3, -0.6, 14.8], [-0.6, 0.2, 14.0], [0.2, 1.4, 13.2], [1.4, 2.93, 12.6]]) { bar(out, 'wall', W, v(z0), v(z1), 12.4, y, -0.6, 0, c.brick, true); if (detail > 0) { for (const s of BANDS) if (s > 12.4 && s + BAND < y) panel(out, 'stone', W, v(z0), v(z1), s, s + BAND, 0.02, c.white); bar(out, 'stone', W, v(z0) - 0.06, v(z1) + 0.06, y, y + 0.13, -0.66, 0.08, c.blueDark, true); } }
  if (detail > 0) { panel(out, 'glass', W, eye.u0, eye.u1, 11.75, 12.85, 0.04, c.glass); disc(out, 'glass', W, v(-3.2), 12.85, 0.47, 0.04, 12, c.glass); if (detail > 1) { ringBand(out, 'stone', W, v(-3.2), 12.85, 0.47, 0.72, 0, 0.1, 10, 0, Math.PI, c.white); bar(out, 'metal', W, v(-3.2) - 0.04, v(-3.2) + 0.04, 11.75, 13.25, 0.04, 0.09, c.cream); } }
  // hipped roof with a short flat top, and the cross roof of the gabled bay
  const lo = [[-36.0, -6.5], [-19.6, -6.5], [-19.6, 6.9], [-36.0, 6.9]], hi = [[-32.4, -0.5], [-24.0, -0.5], [-24.0, 1.1], [-32.4, 1.1]];
  lo.forEach((q, i) => { const k = (i + 1) % 4; roof(out, [[q[0], 12.42, q[1]], [lo[k][0], 12.42, lo[k][1]], [hi[k][0], 19.6, hi[k][1]], [hi[i][0], 19.6, hi[i][1]]], i % 2 ? c.slateSide : c.slate); }); roof(out, hi.map(([x, z]) => [x, 19.6, z]));
  roof(out, [[-19.65, 13.05, 6.2], [-19.65, 13.05, 0], [m, 16.7, 0], [m, 16.7, 6.2]], c.slateSide); roof(out, [[-26.05, 13.05, 6.2], [-26.05, 13.05, 0], [m, 16.7, 0], [m, 16.7, 6.2]], c.slateSide);
  face(out, 'wall', [[-26.0, 12.3, 6.3], [-26.0, 12.3, 1], [-26.0, 13.05, 1], [-26.0, 13.05, 6.3]], [-1, 0, 0], c.brick);
  chimney(out, -22.4, -21.6, 1.9, 4.3, 14.2, 17.1, detail); lucarne(out, -20.4, 0.9, 13.9, [1, 0], detail); lucarne(out, -27.5, 6.05, 13.5, [0, 1], detail); lucarne(out, -34.75, 0.4, 15.0, [-1, 0], detail);
  clockTower(out, detail);
}

// ---- long low wings ---------------------------------------------------------------------------
/** End wall of a low wing: a gable in two stages with a brick pier on its center. */
function endGable(out, p, mid, half, detail) {
  facade(out, p, EAVE_LOW, [win(mid - 2.4, 1.3, SILL + 0.06, 4.6, 0.34), win(mid + 2.4, 1.3, SILL + 0.06, 4.6, 0.34)], detail, { ends: [1, 1], sills: [[5.6, 0.22, 0.12]] });
  const path = [[half, 7.2], [half - 1.55, 8.9], [half - 1.55, 9.75], [1.6, 12.6], [1.0, 13.1], [1.0, 13.8]], small = [win(mid - 2.0, 0.95, 8.0, 9.3, 0.25), win(mid + 2.0, 0.95, 8.0, 9.3, 0.25)];
  wall(out, p, EAVE_LOW, 7.2, { bands: detail > 0 }); gableTop(out, p, mid, path, small, detail); face(out, 'wall', [p(mid - half, EAVE_LOW, -0.45), p(mid + half, EAVE_LOW, -0.45), p(mid + half, 7.2, -0.45), p(mid - half, 7.2, -0.45)], p.back, c.brick);
  if (detail > 0) bar(out, 'stone', p, mid - 1.1, mid + 1.1, 13.8, 13.95, -0.55, 0.1, c.blueDark, true); bar(out, 'wall', p, mid - 0.45, mid + 0.45, 9.5, 14.5, -0.6, 0.2, c.brick, true); if (detail > 0) bar(out, 'stone', p, mid - 0.55, mid + 0.55, 14.5, 14.65, -0.7, 0.3, c.blueDark, true);
}
function wings(out, detail) {
  const low = (i, bays, ends = [0, 0]) => { const p = edgeX(i); facade(out, p, EAVE_LOW, bays.map((x) => win(x, 1.55, SILL + 0.06, 4.7, 0.34)), detail, { sills: [[5.58, 0.2, 0.1]], ends }); checker(out, p, p.x0 + 0.15, p.x1 - 0.15, 5.86, 6.32, detail); gutter(out, p, p.x0, p.x1, 6.95, detail); return p; };
  low(21, [-47.2, -43.2, -39.2], [1, 0]); low(15, [-17.2, -13.4, -9.6, -5.6]); low(3, [41.2, 43.9, 46.6], [0, 1]);
  const N = edge(1), rear = [];
  // evenly spaced between the cross walls, so that no wall stands in a window
  for (const [a, b, n] of [[48.315, 33.636, 3], [33.636, 2.283, 8], [2.283, -20, 5], [-20, -36.5, 4], [-36.5, -49.658, 3]]) for (let i = 0; i < n; i++) { const u = 48.315 - (a + ((b - a) * (i + 0.5)) / n); rear.push(rear.length % 4 === 2 ? win(u, 1.5, 0, 3.9, 0.36, { kind: 'door' }) : win(u, 1.4, SILL + 0.06, 4.6, 0.34)); }
  facade(out, N, EAVE_LOW, rear, detail, { ends: [1, 1], sills: [[5.58, 0.2, 0.1]] }); gutter(out, N, 0, N.L, 6.95, detail);
  endGable(out, edge(0), 5.08, 5.07, detail); endGable(out, edge(2), 6.54, 6.53, detail);
  const ridge = (x0, x1, z0, z1, y) => { const z = (z0 + z1) / 2; roof(out, [[x0, 6.95, z1], [x1, 6.95, z1], [x1, y, z], [x0, y, z]]); roof(out, [[x0, 6.95, z0], [x1, 6.95, z0], [x1, y, z], [x0, y, z]], c.slateSide); };
  ridge(-49.3, -36.5, -6.54, 4.32, 12.2); ridge(-20.0, 2.28, -6.54, 4.32, 12.2); ridge(33.6, 47.9, -6.54, 7.2, 13.0);
  for (const x of [-45.4, -40.4, -16.4, -9.4, 42.0, 45.4]) lucarne(out, x, x > 0 ? 6.2 : 3.41, 7.85, [0, 1], detail); for (const x of [-44, -13, -6, 41]) lucarne(out, x, x > 0 ? -5.55 : -5.64, 7.85, [0, -1], detail);
  if (detail > 0) chimney(out, -8.3, -7.3, 1.2, 2.2, 8.6, 11.3, detail);
}
function foundation(out) {
  // the buried part follows the plinth 0.1 m outside the mapped wall
  const off = R.map((q, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], n = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[1] - s[1]) / l, -(e[0] - s[0]) / l]; }, s = [n(a, q), n(q, b)], k = 1 + s[0][0] * s[1][0] + s[0][1] * s[1][1]; return [q[0] + (0.1 * (s[0][0] + s[1][0])) / k, q[1] + (0.1 * (s[0][1] + s[1][1])) / k]; });
  off.forEach((q, i) => { const r = off[(i + 1) % off.length]; face(out, 'base', [[q[0], plan.base, q[1]], [r[0], plan.base, r[1]], [r[0], GROUND, r[1]], [q[0], GROUND, q[1]]], [r[1] - q[1], 0, q[0] - r[0]], c.plinth); });
}
function station(out, detail) {
  lod = detail; c.brick = detail === 0 ? BRICK_FAR : BRICK;
  foundation(out); wings(out, detail); oldStation(out, detail); lowWing(out, -1, detail); lowWing(out, 1, detail); concourse(out, detail);
}
export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
