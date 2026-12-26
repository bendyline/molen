/**
 * Tehran Book Garden: two long halls dug into the hillside under one sloping roof garden, with the
 * Culture Path climbing between them. On the road side pale stepped ramps rise to the roof and
 * alternate with folded green hollows, at whose upper ends leaning glass fronts look out. The lake
 * side is a glass gallery. Plans in mapped-outlines.mjs, ground heights in footprint-controls.mjs.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { abox, quad4, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { footing } from './footprint-controls.mjs';
import * as plan from './mapped-outlines.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.85, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  edge: { slot: 'roof', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.33, metallic: 0.14 },
  grass: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.97, metallic: 0 },
  skyline: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.92, metallic: 0 },
};

const terrace = rgb('c6b3a0');
const pale = rgb('cbc4b5');
const riser = rgb('a8a091');
const kerb = rgb('d8d4c9');
const concrete = rgb('b9b3a5');
const cladding = rgb('bfa888');
const panel = rgb('b39c7c');
const white = rgb('dfddd6');
const steel = rgb('b9bdbb');
const dark = rgb('3b3e3c');
const lawn = ['63803a', '587334', '6b8740', '5d7936'].map(rgb);
const slope = ['55702f', '4c662b'].map(rgb);
const glass = ['3a4a49', '42524f', '374644', '465753'].map(rgb);
const pick = (list, i) => list[((i % list.length) + list.length) % list.length];

const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const lift = ([x, y, z], d) => [x, y + d, z];

/** Foot of a wall: below the open ground around that point. */
function base(x, z) {
  let low = Infinity;
  for (const dx of [-4, 0, 4]) for (const dz of [-4, 0, 4]) low = Math.min(low, footing(x + dx, z + dz));
  return low - 1.3;
}
const ground = (x, z) => footing(x, z) + 0.1;

/** Triangle or quad that looks up. */
function up(out, slot, points, color) {
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[0], points[i], points[i + 1]];
    const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (Math.abs(y) < 1e-6) continue;
    if (y > 0) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}

/** Flat polygon at the heights of `height(x, z)`. */
function sheet(out, slot, ring, height, color) {
  const cut = earcut(ring.flat());
  for (let i = 0; i < cut.length; i += 3)
    up(out, slot, [0, 1, 2].map((j) => ring[cut[i + j]]).map(([x, z]) => [x, height(x, z), z]), color);
}

/** Roof height of a half: a plane, and the strip that falls towards the road. */
const heightOf = (half) => (x, z) => half.roof(x) - plan.STRIP_FALL * Math.max(0, half.crease(x) - z);
const north = heightOf(plan.NORTH);
const south = heightOf(plan.SOUTH);

/**
 * Wall under a roof edge from a to b; seen from above the outside lies to the left of a→b with +Z
 * down. `foot` moves the lower edge in, `low` gives its height.
 */
function wall(out, slot, a, b, topA, topB, lowA, lowB, color) {
  quad4(out, slot, [b[0], lowB, b[1]], [a[0], lowA, a[1]], [a[0], topA, a[1]], [b[0], topB, b[1]], color);
}

/** Points of a chain moved inwards by d, mitred. */
function inset(points, d) {
  const normal = (a, b) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.sqrt(dx * dx + dz * dz);
    return [-dz / l, dx / l];
  };
  return points.map((p, i) => {
    const m = i > 0 ? normal(points[i - 1], p) : normal(p, points[i + 1]);
    const n = i < points.length - 1 ? normal(p, points[i + 1]) : m;
    const k = d / Math.max(0.35, 1 + m[0] * n[0] + m[1] * n[1]);
    return [p[0] + (m[0] + n[0]) * k, p[1] + (m[1] + n[1]) * k];
  });
}

/** Leaning glass front: pale rim, panes with posts and two floor bands, stone foot in the ground. */
function front(out, a, b, footA, footB, height, detail, index = 0, sill = 0.35) {
  const [ta, tb] = [[a[0], height(...a) - 0.6, a[1]], [b[0], height(...b) - 0.6, b[1]]];
  const low = (p, q) => [p[0], Math.min(ground(...p) + sill, q[1] - 1.2), p[1]];
  const [fa, fb] = [low(footA, ta), low(footB, tb)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const bays = detail < 2 ? 1 : Math.max(1, Math.round(length / 3.1));
  const at = (u, v, d = 0) => {
    const p = between(between(fa, fb, u), between(ta, tb, u), v);
    return [p[0] + ((b[1] - a[1]) / length) * d, p[1], p[2] - ((b[0] - a[0]) / length) * d];
  };
  for (let i = 0; i < bays; i++) {
    const [u, w] = [i / bays, (i + 1) / bays];
    quad4(out, 'glass', at(w, 0), at(u, 0), at(u, 1), at(w, 1), pick(glass, detail < 2 ? index : i * 3 + index));
    if (detail > 1 && i > 0) beam(out, 'metal', at(u, 0, 0.07), at(u, 1, 0.07), 0.11, 0.13, steel);
  }
  if (detail > 0)
    for (const v of [0.33, 0.67])
      quad4(out, 'metal', at(1, v, 0.12), at(0, v, 0.12), at(0, v + 0.055, 0.12), at(1, v + 0.055, 0.12), steel);
  wall(out, 'stone', footA, footB, fa[1], fb[1], base(...footA), base(...footB), concrete);
}

/** Pale rim along a roof edge: a fascia, a flat top and its inner side. */
function rim(out, points, height, detail, depth = 0.62) {
  const [outer, inner] = [inset(points, -0.07), inset(points, 0.75)];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
    const [ya, yb] = [height(...points[i]), height(...points[i + 1])];
    wall(out, 'edge', a, b, ya + 0.3, yb + 0.3, ya - depth, yb - depth, kerb);
    if (detail === 0) continue;
    up(out, 'edge', [[a[0], ya + 0.3, a[1]], [b[0], yb + 0.3, b[1]], [c[0], yb + 0.3, c[1]], [d[0], ya + 0.3, d[1]]], kerb);
    wall(out, 'edge', c, d, yb + 0.3, ya + 0.3, yb - 0.1, ya - 0.1, kerb);
  }
}

/**
 * Heights along a ramp: straight up from the road (`foot`, or the ground there) to the point where it
 * meets the roof.
 */
function profile({ left, right, apex }, height, foot) {
  const mid = left.map((p, i) => between(p, right[i], 0.5)).concat([apex]);
  const run = [0];
  for (let i = 1; i < mid.length; i++) run.push(run[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
  const y0 = foot ?? (ground(...left[0]) + ground(...right[0])) / 2;
  const y1 = height(...apex);
  const y = run.map((r) => mix(y0, y1, r / run.at(-1)));
  const edge = (side) => side.concat([apex]).map(([x, z], i) => [x, y[i], z]);
  return { left: edge(left), right: edge(right), run };
}

/** Stepped ramp between its two edges, with low kerbs; plain planes from afar. */
function ramp(out, { left, right, run }, detail) {
  const kerbs = [left, right];
  skirt(out, left[0], right[0]);
  if (detail < 2) {
    for (let i = 0; i < 3; i++) up(out, 'paving', [left[i], right[i], right[i + 1], left[i + 1]], pale);
  } else {
    const total = run.at(-1);
    const at = (edge, r) => {
      const i = Math.min(2, run.findIndex((v, j) => r <= run[j + 1] + 1e-9));
      return between(edge[i], edge[i + 1], (r - run[i]) / (run[i + 1] - run[i]));
    };
    const count = detail > 2 ? 60 : 30;
    // Steps end short of the point where the ramp runs out against the roof.
    const end = total * 0.97;
    let last;
    for (let i = 0; i < count; i++) {
      const [a, b] = [(end * i) / count, (end * (i + 1)) / count];
      const [p, q, r, s] = [at(left, a), at(right, a), at(right, b), at(left, b)];
      const y = r[1];
      const flat = ([x, , z]) => [x, y, z];
      up(out, 'paving', [flat(p), flat(q), flat(r), flat(s)], pale);
      quad4(out, 'paving', q, p, flat(p), flat(q), riser);
      last = [s, r];
    }
    tri(out, 'paving', ...last.reverse(), left[3], pale);
  }
  if (detail === 0) return;
  for (const [edge, side] of [[kerbs[0], -1], [kerbs[1], 1]])
    for (let i = 0; i < 3; i++) {
      const [a, b] = [edge[i], edge[i + 1]];
      const [o, n] = [0.34, 0.16];
      const move = (p, dx, dy) => [p[0] + dx * side, p[1] + dy, p[2]];
      up(out, 'edge', [move(a, n, o), move(b, n, o), move(b, -n, o), move(a, -n, o)], kerb);
      if (detail < 2) continue;
      const faces = [
        [move(a, -n, -0.3), move(b, -n, -0.3), move(b, -n, o), move(a, -n, o)],
        [move(b, n, -0.3), move(a, n, -0.3), move(a, n, o), move(b, n, o)],
      ];
      for (const f of faces) quad4(out, 'edge', ...(side > 0 ? f : [f[1], f[0], f[3], f[2]]), kerb);
    }
}

/** Foot of a ramp or slope: a wall that goes on into the ground below its edge; see `wall`. */
function skirt(out, ...points) {
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    const low = ([x, y, z]) => Math.min(base(x, z), y - 1.6);
    wall(out, 'stone', [a[0], a[2]], [b[0], b[2]], a[1], b[1], low(a), low(b), concrete);
  }
}

/**
 * Folded green hollow between the ramps `near` and `far` (either may be a plain line on the ground),
 * from a point on the road to the foot of the glass front.
 */
function hollow(out, near, far, footNear, footFar, detail, index) {
  const at = ([x, z], d = 0.35) => [x, ground(x, z) + d, z];
  const [b1, b2] = [at(footNear), at(footFar)];
  const [road1, road2] = [near ? near[0] : null, far ? far[0] : null];
  const m = near && far ? between(near[0], far[0], 0.42) : near ? at([mix(near[0][0], footNear[0], 0.8), near[0][2]], 0) : at([mix(far[0][0], footFar[0], 0.8), far[0][2]], 0);
  m[1] = ground(m[0], m[2]) + 0.05;
  const [c1, c2] = [pick(slope, index), pick(slope, index + 1)];
  if (near) {
    up(out, 'grass', [road1, m, near[1]], c1);
    up(out, 'grass', [near[1], m, b1], c2);
    up(out, 'grass', [near[1], b1, near[2]], c1);
  }
  if (far) {
    up(out, 'grass', [road2, far[1], m], c2);
    up(out, 'grass', [m, far[1], b2], c1);
    up(out, 'grass', [far[1], far[2], b2], c2);
  }
  up(out, 'grass', [m, b2, b1], c1);
  skirt(out, near ? road1 : b1, m, far ? road2 : b2);
  if (detail > 0 && near && far) {
    // The pale paths along the folds.
    const strip = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const [nx, nz] = [((b[2] - a[2]) / l) * 0.45, (-(b[0] - a[0]) / l) * 0.45];
      const p = (q, s) => [q[0] + nx * s, q[1] + 0.12, q[2] + nz * s];
      up(out, 'edge', [p(a, -1), p(a, 1), p(b, 1), p(b, -1)], kerb);
    };
    strip(between(m, far[1], 0.02), between(m, far[1], 0.97));
    strip(between(m, b1, 0.02), between(m, b1, 0.97));
  }
}

/** Wide flight between two edges, with sloping green margins. */
function flight(out, { foot, head, z0, z1, y0, y1, margin }, detail) {
  const count = detail > 2 ? 92 : detail > 1 ? 46 : 1;
  const x = (side, t) => mix(foot[side], head[side], t);
  for (let i = 0; i < count; i++) {
    const [a, b] = [i / count, (i + 1) / count];
    const [za, zb] = [mix(z0, z1, a), mix(z0, z1, b)];
    const y = mix(y0, y1, b);
    const ya = detail > 1 ? y : mix(y0, y1, a);
    up(out, 'paving', [[x(0, a), ya, za], [x(1, a), ya, za], [x(1, b), y, zb], [x(0, b), y, zb]], pale);
    if (detail < 2) continue;
    const low = mix(y0, y1, a);
    const face = [[x(0, a), low, za], [x(1, a), low, za], [x(1, a), y, za], [x(0, a), y, za]];
    quad4(out, 'paving', ...(z1 < z0 ? face : [face[1], face[0], face[3], face[2]]), riser);
  }
  const step = [[x(0, 0) - 0.25, y0, z0], [x(1, 0) + 0.25, y0, z0]];
  skirt(out, ...(z1 > z0 ? step : step.reverse()));
  for (const side of [0, 1]) {
    const s = side ? 1 : -1;
    const edge = (t, d, dy) => [x(side, t) + s * d, mix(y0, y1, t) + dy, mix(z0, z1, t)];
    const soil = (t) => {
      const p = edge(t, margin, 0);
      return [p[0], Math.min(p[1], ground(p[0], p[2])), p[2]];
    };
    up(out, 'edge', [edge(0, -0.2, 0.3), edge(1, -0.2, 0.3), edge(1, 0.3, 0.3), edge(0, 0.3, 0.3)], kerb);
    if (detail > 0) {
      const [p, q] = [side ? 1 : 0, side ? 0 : 1];
      const flip = z1 > z0;
      const [u, v] = flip ? [q, p] : [p, q];
      quad4(out, 'edge', edge(u, -0.2, -0.1), edge(v, -0.2, -0.1), edge(v, -0.2, 0.3), edge(u, -0.2, 0.3), kerb);
      quad4(out, 'edge', edge(v, 0.3, -0.6), edge(u, 0.3, -0.6), edge(u, 0.3, 0.3), edge(v, 0.3, 0.3), kerb);
    }
    up(out, 'grass', [edge(0, 0.25, -0.1), edge(0.5, 0.25, -0.1), soil(0.5), soil(0)], slope[0]);
    up(out, 'grass', [edge(0.5, 0.25, -0.1), edge(1, 0.25, -0.1), soil(1), soil(0.5)], slope[1]);
    const outer = [edge(0, 0.25, -0.1), soil(0), soil(0.5), soil(1)];
    skirt(out, ...((side === 1) === z1 > z0 ? outer : outer.reverse()));
  }
}

/** Upright prism on a clockwise plan (as the walls run), with a flat top. */
function prism(out, slot, ring, low, top, color, cap = color) {
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    wall(out, slot, a, b, top, top, low ?? base(...a), low ?? base(...b), color);
  }
  sheet(out, 'edge', ring, () => top, cap);
}

/** Raised letters, drawn as a row of small dark plates. */
function lettering(out, a, b, u0, u1, y, size, count) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const at = (u, h) => [a[0] + ux * u + uz * 0.12, h, a[1] + uz * u - ux * 0.12];
  const step = (u1 - u0) / count;
  for (let i = 0; i < count; i++) {
    const [p, q] = [u0 + step * (i + 0.12), u0 + step * (i + 0.84)];
    const h = size * (i % 3 === 1 ? 0.82 : 1);
    quad4(out, 'metal', at(q, y), at(p, y), at(p, y + h), at(q, y + h), dark);
  }
}

/** Pale skylight housing: a long hipped box with a dark end pane. */
function skylight(out, ring, height, detail) {
  const middle = ring.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0]);
  const top = ring.map((p) => {
    const d = [middle[0] - p[0], middle[1] - p[1]];
    const l = Math.hypot(...d);
    return [p[0] + (d[0] / l) * 3.1, p[1] + (d[1] / l) * 3.1];
  });
  const low = ring.map(([x, z]) => [x, height(x, z) - 0.05, z]);
  const high = top.map(([x, z]) => [x, height(x, z) + 3.1, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'edge', low[j], low[i], high[i], high[j], white);
    if (detail > 1 && i === 2) {
      const p = (u, v) => lift(between(between(low[j], low[i], u), between(high[j], high[i], u), v), 0.05);
      const out1 = (q) => [q[0], q[1], q[2] + 0.06];
      quad4(out, 'glass', ...[p(0.3, 0.25), p(0.7, 0.25), p(0.7, 0.8), p(0.3, 0.8)].map(out1), glass[2]);
    }
  }
  up(out, 'edge', high, white);
}

/** The garden on the sloping roof strip of one head: lawn, a pale gutter and dark-lidded skylights. */
function headGarden(out, a, b, height, back, detail, index) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const at = (u, d, h = 0.05) => {
    const [x, z] = [a[0] + ux * u - uz * d, a[1] + uz * u + ux * d];
    return [x, height(x, z) + h, z];
  };
  const sides = (d) => [1.4 + d * back, l - 1.4 - d * back];
  const [near, far] = [1.3, 9.3];
  const [n0, n1] = sides(near);
  const [f0, f1] = sides(far);
  up(out, 'grass', [at(n0, near), at(n1, near), at(f1, far), at(f0, far)], pick(lawn, index));
  if (detail < 1) return;
  up(out, 'edge', [at(l / 2 - 0.5, near, 0.1), at(l / 2 + 0.5, near, 0.1), at(l / 2 + 0.5, far + 2, 0.1), at(l / 2 - 0.5, far + 2, 0.1)], kerb);
  if (detail < 2) return;
  for (const [u, d] of [[l * 0.31, 2.6], [l * 0.69, 2.6], [l * 0.36, 6], [l * 0.64, 6]]) {
    const ring = [[-1.5, 0], [1.5, 0], [1.5, 1.7], [-1.5, 1.7]];
    const [low, high] = [0, 0.75].map((h) => ring.map(([p, q]) => at(u + p, d + q, h)));
    up(out, 'glass', high, dark);
    for (let i = 0; i < 4; i++) quad4(out, 'metal', low[(i + 1) % 4], low[i], high[i], high[(i + 1) % 4], white);
  }
}

/** Sloping glass prow over one end of the roof; `foot` runs from the bank to the tip. */
function prow(out, a, tip, foot, height, detail) {
  const [ta, tt] = [[a[0], height(...a) - 0.35, a[1]], [tip[0], height(...tip) - 0.35, tip[1]]];
  const [l, m, f] = foot;
  const reverse = a[0] > tip[0];
  const face = (p, q, r, c) => (reverse ? tri(out, 'glass', p, q, r, c) : tri(out, 'glass', p, r, q, c));
  face(ta, tt, m, glass[1]);
  face(ta, m, l, glass[0]);
  face(tt, f, m, glass[2]);
  for (const [p, q] of [[l, m], [m, f]]) {
    const [s, t] = reverse ? [q, p] : [p, q];
    wall(out, 'stone', [s[0], s[2]], [t[0], t[2]], s[1], t[1], base(s[0], s[2]), base(t[0], t[2]), concrete);
  }
  if (detail < 2) return;
  // Glazing bars, upright as seen from the front, bent where the glass folds.
  const [dx, dz] = [tt[0] - ta[0], tt[2] - ta[2]];
  const along = (p) => ((p[0] - ta[0]) * dx + (p[2] - ta[2]) * dz) / (dx * dx + dz * dz);
  const [sl, sm, sf] = [l, m, f].map(along);
  const side = reverse ? 1 : -1;
  const size = Math.hypot(dx, dz);
  const proud = ([x, y, z]) => [x - (side * dz * 0.06) / size, y + 0.05, z + (side * dx * 0.06) / size];
  const bar = (p, q) => beam(out, 'metal', proud(p), proud(q), 0.1, 0.1, steel);
  for (let i = 1; i < 18; i++) {
    const t = i / 18;
    const first = t < sm;
    const low = first ? between(l, m, Math.max(0, (t - sl) / (sm - sl))) : between(m, f, Math.min(1, (t - sm) / (sf - sm)));
    const fold = first ? between(ta, m, t / sm) : between(m, tt, (t - sm) / (1 - sm));
    if (t > sl && Math.abs(low[1] - fold[1]) > 0.3) bar(low, fold);
    bar(fold, between(ta, tt, t));
  }
}

function northHalf(out, detail) {
  const [r0, r1, r2, r3] = [plan.endRamp, ...plan.northRamps].map((r) => profile(r, north));
  for (const r of [r1, r2, r3]) ramp(out, r, detail);
  const sides = [[r0.right, r1.left], [r1.right, r2.left], [r2.right, r3.left]];
  sides.forEach(([a, b], i) => {
    const [p, q] = [[a[2][0], a[2][2]], [b[2][0], b[2][2]]];
    const [f, g] = [[p[0], p[1] + 3], [q[0], q[1] + 3]];
    hollow(out, a, b, f, g, detail, i);
    front(out, p, q, f, g, north, detail, i);
    if (detail > 0 || i < 3) headGarden(out, p, q, north, -0.12, detail, i);
  });
  // Past the last ramp a green slope runs down to the yard beside the Culture Path.
  const e = r3.right;
  const yard = [[-113.5, -36], [-111.5, -23], [-112.5, -9.8]].map(([x, z]) => [x, ground(x, z), z]);
  up(out, 'grass', [e[0], yard[0], yard[1], e[1]], slope[0]);
  up(out, 'grass', [e[1], yard[1], yard[2], e[2]], slope[1]);
  skirt(out, e[0], ...yard);
  // Walls between the ramps and the roof, where the strip is cut open.
  for (const r of [r1, r2, r3])
    for (const [a, b] of [[r.left[2], r.left[3]], [r.right[3], r.right[2]]]) {
      const [p, q] = [[a[0], a[2]], [b[0], b[2]]];
      wall(out, 'stone', p, q, north(...p), north(...q), a[1] - 1, b[1] - 1, concrete);
    }
  endBank(out, r0, detail);

  sheet(out, 'paving', plan.roofs.northPlateau, north, terrace);
  sheet(out, 'paving', plan.roofs.northStrip, north, terrace);
  // Glass round the open sides: yard, Culture Path and lake.
  const tip = [-267.1, 45];
  const chain = [[-119.5, -9.8], [-109.3, -9.7], [-106.8, 19.5], [-111.8, 19.5], [-111, 59.3], [-172.1, 61.5], [-172.1, 49.1], tip];
  const feet = inset(chain, 1.5);
  feet[0] = [-119.5, -8.3];
  feet[7] = [-266.6, 43.6];
  for (let i = 0; i < chain.length - 1; i++) front(out, chain[i], chain[i + 1], feet[i], feet[i + 1], north, detail, i);
  const bottom = [-266.6, ground(-266.6, 43.6), 43.6];
  prow(out, [-210.9, 9.9], tip, [[-219, 10.3, 14.5], [-238.5, ground(-238.5, 23.6), 23.6], bottom], north, detail);
  const edge = (points) => rim(out, points, north, detail);
  edge([...chain, [-210.9, 9.9], [-207.2, 5.5], [-210.7, -11.3], [-188.6, -10.5], [-193.8, 1.7]].slice(0));
  edge([[-193.8, 1.7], [-182.1, -10.9], [-158, -9.5], [-162.5, 1.9]]);
  edge([[-162.5, 1.9], [-151.5, -9.8], [-128.7, -9.8], [-124, 1.9]]);
  edge([[-124, 1.9], [-119.5, -9.8]]);
}

/** The bank at the northern end: two big lawns, a path between them and steps down to the west. */
function endBank(out, r0, detail) {
  const at = ([x, z], y) => [x, Math.max(y, ground(x, z)), z];
  const [road, waist, top, roof] = r0.right;
  const b2 = at([-219, -37.4], 5.2);
  const b3 = at([-241.7, -31.7], 6.4);
  const b4 = at([-244.5, -8.1], 10.3);
  const b5 = at([-239.7, -2.4], 9.9);
  const b6 = at([-226.6, 8.4], 10.4);
  const l = [-219, 10.3, 14.5];
  const g = [-210.9, north(-210.9, 9.9), 9.9];
  const b7 = at([-219.4, -13.5], 11.6);
  const b8 = at([-225.7, -25], 8.6);
  const b9 = at([-223.3, -22.6], 9.1);
  up(out, 'paving', [road, b2, b8, waist], pale);
  up(out, 'paving', [waist, b8, b9, b7], pale);
  up(out, 'paving', [waist, b7, top], pale);
  up(out, 'grass', [b2, b3, b4, b8], lawn[0]);
  up(out, 'paving', [b8, b4, b5, b9], pale);
  up(out, 'grass', [b9, b5, b6, b7], lawn[2]);
  up(out, 'paving', [b7, b6, l], pale);
  up(out, 'grass', [b7, l, g], slope[0]);
  up(out, 'paving', [b7, g, roof], pale);
  up(out, 'paving', [b7, roof, top], pale);
  // Outer side: steps from the lower lawn, then a low wall.
  const s1 = at([-252.5, 0.5], 6.6);
  const s2 = at([-256, -11], 6.4);
  const count = detail > 2 ? 16 : detail > 1 ? 8 : 1;
  for (let i = 0; i < count; i++) {
    const [p, q] = [i / count, (i + 1) / count];
    const [a, b, c, d] = [between(b4, s1, p), between(b3, s2, p), between(b3, s2, q), between(b4, s1, q)];
    up(out, 'paving', [a, b, c, d], i % 2 ? riser : pale);
  }
  for (const [p, q] of [[l, b6], [b6, b5], [b5, b4], [b4, s1], [s1, s2], [s2, b3], [b3, b2], [b2, road]]) {
    const [a, b] = [[p[0], p[2]], [q[0], q[2]]];
    wall(out, 'stone', b, a, q[1], p[1], base(...b), base(...a), concrete);
  }
}

function southHalf(out, detail) {
  // The road falls faster here than the ground samples show; the ramps start on its pavement.
  const road = [-3.2, -4.5, -5.3, -6.4];
  const [q1, q2, q3, q4] = plan.southRamps.map((r, i) => profile(r, south, road[i]));
  for (const r of [q1, q2, q3, q4]) ramp(out, r, detail);
  const p2 = (p) => [p[0], p[2]];
  const back = ([x, z], d = 3) => [x + 0.2 * d, z + d];
  // Fronts between the ramps, each at the head of a hollow; the entrance court stays open.
  const heads = [
    [[13.1, -18.5], p2(q1.left[2]), null, q1.left],
    [p2(q1.right[2]), [41.6, -22.7], q1.right, null],
    [[57.6, -25.5], p2(q2.left[2]), null, q2.left],
    [p2(q2.right[2]), p2(q3.left[2]), q2.right, q3.left],
    [p2(q3.right[2]), p2(q4.left[2]), q3.right, q4.left],
    [p2(q4.right[2]), [147.7, -44.4], q4.right, null],
  ];
  heads.forEach(([a, b, near, far], i) => {
    const [f, g] = [back(a), back(b)];
    hollow(out, near, far, f, g, detail, i);
    front(out, a, b, f, g, south, detail, i);
    if (b[0] - a[0] > 12) headGarden(out, a, b, south, -0.12, detail, i);
  });
  for (const r of [q1, q2, q3, q4])
    for (const [a, b] of [[r.left[2], r.left[3]], [r.right[3], r.right[2]]])
      wall(out, 'stone', p2(a), p2(b), south(...p2(a)), south(...p2(b)), a[1] - 1, b[1] - 1, concrete);

  sheet(out, 'paving', plan.roofs.southPlateau, south, terrace);
  for (const ring of plan.roofs.southStrips) sheet(out, 'paving', ring, south, terrace);

  const tip = [217.5, -1.3];
  const chain = [
    tip, [129.1, 21.2], [130.9, 32.2], [120.7, 34.2], [41.4, 46.3], [-43.2, 57.2], [-44.6, 55.1], [-47.5, 14.9],
    [-49.3, -12.8], [-17, -16.2],
  ];
  const feet = inset(chain, 1.5);
  feet[0] = [216.8, -2];
  feet[9] = [-17, -14.7];
  for (let i = 0; i < chain.length - 1; i++) front(out, chain[i], chain[i + 1], feet[i], feet[i + 1], south, detail, i);
  const court = [[41.6, -22.7], [44.6, -6.2], [51.6, -7.7], [59.1, -8.6], [57.6, -25.5]];
  for (let i = 0; i < 4; i++) front(out, court[i], court[i + 1], court[i], court[i + 1], south, detail, i);
  const end = [[147.7, -44.4], [155.7, -46.4], [154.8, -35.8], [151.3, -34.4], [153.5, -30.3], [157.5, -27.3]];
  for (let i = 0; i < 5; i++)
    wall(out, 'stone', end[i], end[i + 1], south(...end[i]), south(...end[i + 1]), base(...end[i]), base(...end[i + 1]), concrete);
  prow(
    out,
    end[5],
    tip,
    [[163, 0.6, -28.2], [188, ground(188, -18.5), -18.5], [216.8, ground(216.8, -2), -2]],
    south,
    detail,
  );
  wall(out, 'stone', end[5], [163, -28.2], south(...end[5]) - 0.3, 0.6, base(...end[5]), base(163, -28.2), concrete);
  tri(out, 'stone', [163, 0.6, -28.2], [157.5, south(...end[5]) - 0.3, -27.3], [158.5, 5, -27], concrete);

  // Green bank at the southern end.
  const at = ([x, z], y) => [x, Math.max(ground(x, z), y ?? -99), z];
  const bank = [at([144.8, -60.7]), at([177.8, -63]), at([215.9, -22.5]), at([165.2, -50.1], -2.6), at([155.7, -46.4], -0.6), at([147.7, -44.4], -0.2)];
  up(out, 'grass', [bank[0], bank[1], bank[3]], slope[0]);
  up(out, 'grass', [bank[0], bank[3], bank[4]], slope[1]);
  up(out, 'grass', [bank[0], bank[4], bank[5]], slope[0]);
  up(out, 'grass', [bank[1], bank[2], bank[3]], slope[1]);
  skirt(out, bank[5], ...bank.slice(0, 5));

  const edge = (points) => rim(out, points, south, detail);
  edge([...chain.slice(0, 9), [-17, -16.2]]);
  edge([[13.8, -2.8], [13.1, -18.5], p2(q1.left[2]), p2(q1.left[3])]);
  edge([p2(q1.right[3]), p2(q1.right[2]), ...court, p2(q2.left[2]), p2(q2.left[3])]);
  edge([p2(q2.right[3]), p2(q2.right[2]), p2(q3.left[2]), p2(q3.left[3])]);
  edge([p2(q3.right[3]), p2(q3.right[2]), p2(q4.left[2]), p2(q4.left[3])]);
  edge([p2(q4.right[3]), p2(q4.right[2]), ...end, tip]);
}

function roofGarden(out, detail) {
  if (detail > 0)
    for (const [lawns, height] of [[plan.northLawns, north], [plan.southLawns, south]])
      lawns.forEach((ring, i) => sheet(out, 'grass', ring, (x, z) => height(x, z) + 0.06, pick(lawn, i)));
  else
    for (const [lawns, height, list] of [[plan.northLawns, north, [1, 3, 5, 7]], [plan.southLawns, south, [0, 3, 7]]])
      for (const i of list) sheet(out, 'grass', lawns[i], (x, z) => height(x, z) + 0.12, pick(lawn, i));
  for (const [lights, height] of [[plan.northLights, north], [plan.southLights, south]])
    for (const ring of lights) skylight(out, ring, height, detail);
  if (detail === 0) return;
  for (const [vents, height] of [[plan.northVents, north], [plan.southVents, south]])
    for (const [x, z] of vents) {
      const y = height(x, z);
      abox(out, 'edge', [x - 1.1, y - 0.1, z - 1.1], [x + 1.1, y + 4.3, z + 1.1], concrete, { bottom: false });
      if (detail > 1) abox(out, 'metal', [x - 1.16, y + 2.9, z - 1.16], [x + 1.16, y + 3.9, z + 1.16], steel);
    }
  if (detail < 2) return;
  // Railing along the lake edge of the roof.
  for (const [points, height] of [
    [[[-112.5, 58.4], [-171.2, 60.5], [-171.2, 48.2], [-262, 44.2]], north],
    [[[212, -1.1], [128, 20.3], [129.8, 31.4], [120.4, 33.2], [41.2, 45.3], [-42.6, 56.1]], south],
  ])
    for (let i = 0; i < points.length - 1; i++) {
      const [a, b] = [points[i], points[i + 1]];
      const p = (t, h) => {
        const q = between(a, b, t);
        return [q[0], height(...q) + h, q[1]];
      };
      beam(out, 'metal', p(0, 1.15), p(1, 1.15), 0.07, 0.07, steel);
      const count = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
      for (let j = 0; j <= count; j++) beam(out, 'metal', p(j / count, 0.02), p(j / count, 1.15), 0.07, 0.07, steel);
    }
}

function culturePath(out, detail) {
  // Between the halves the path climbs from the road, crosses a level deck beside the twin shafts
  // and goes down to the lake.
  const deck = 6.9;
  const side = 3.6;
  const [z0, z1] = [18, 57.5];
  flight(out, { foot: [-95, -70.5], head: [-92, -63.3], z0: -46.2, z1: z0, y0: ground(-83, -46.2), y1: deck, margin: 4 }, detail);
  flight(out, { foot: [-85, -56], head: [-92, -63.3], z0: 110.6, z1, y0: -0.85, y1: deck, margin: 3 }, detail);
  const top = (ring, y, color) => sheet(out, 'paving', ring, () => y, color);
  // The deck reaches under the leaning glass of both halves; corners as in their `chain`.
  const under = [[-113.2, 57.3], [-113.2, 17.6], [-108.6, 17.6], [-106.8, 19.5]];
  const beside = [[-45.5, 14.6], [-43.6, 46.5], [-42.6, 53.4], [-44.6, 55.1]];
  top([...under, [-92, z0], [-63.3, z0], [-63.3, 46.5], ...beside.slice(1), [-63.3, z1], [-92, z1], [-111, 59.3]], deck, pale);
  top([[-63.3, z0], [-63.3, 17], [-47.6, 14.9], beside[0], beside[1], [-63.3, 46.5]], side, pale);
  const face = (a, b, y, low) => wall(out, 'stone', a, b, y, y, low ?? base(...a), low ?? base(...b), concrete);
  face(under[2], under[3], deck);
  face([-106.8, 19.5], [-92, z0], deck);
  face([-92, z0], [-63.3, z0], deck - 0.02);
  face([-63.3, 17], [-47.6, 14.9], side);
  face([-47.6, 14.9], beside[0], side);
  face([-63.3, z0], [-63.3, 46.5], deck, side - 0.5);
  face([-63.3, 46.5], beside[1], deck, side - 0.5);
  face(beside[2], beside[3], deck);
  face(beside[3], [-63.3, z1], deck);
  face([-63.3, z1], [-92, z1], deck - 0.02);
  face([-92, z1], [-111, 59.3], deck);
  face([-111, 59.3], under[0], deck);
  if (detail > 0) {
    // Shop fronts under the deck's two ends.
    const pane = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [nx, nz] = [((b[1] - a[1]) / l) * 0.06, (-(b[0] - a[0]) / l) * 0.06];
      const at = (t, y) => [mix(a[0], b[0], t) + nx, y, mix(a[1], b[1], t) + nz];
      const low = Math.max(ground(...a), ground(...b)) + 0.3;
      quad4(out, 'glass', at(0.94, low), at(0.06, low), at(0.06, deck - 0.9), at(0.94, deck - 0.9), glass[0]);
    };
    pane([-106.8, 19.5], [-96.5, 18.5]);
    pane([-96, 57.95], [-111, 59.3]);
  }
  for (const ring of [
    [[-81.6, 32.9], [-78.5, 32.6], [-77.8, 41], [-81, 41.2]],
    [[-76.9, 32.3], [-73.8, 32.1], [-73.1, 40.4], [-76.3, 40.7]],
  ]) {
    prism(out, 'stone', ring, deck - 0.1, 21.9, cladding);
    prism(out, 'metal', inset([...ring, ring[0], ring[1]], -0.08).slice(1, 5), 21.4, 22.9, dark);
  }
  if (detail > 0) {
    const cafe = [[-103.4, 21.8], [-94, 21.1], [-93.4, 31], [-102.8, 31.6]];
    prism(out, 'glass', cafe, deck - 0.1, deck + 3.1, glass[1], white);
    prism(out, 'edge', inset([...cafe, cafe[0], cafe[1]], -0.5).slice(1, 5), deck + 3.05, deck + 3.4, white);
  }
}

function cinema(out, detail) {
  // Two clad blocks: a wide one that overhangs its ground floor towards the road, a tall one on it.
  const lower = [[-18.5, -35], [7.5, -38.9], [11.6, -2.2], [-14.8, 0]];
  const upper = [[-16.9, -24], [1.7, -26.8], [4.2, -9.4], [-14.7, -6.7]];
  const [floor, top, high] = [ground(-5, -37) + 3.9, 12.2, 25.2];
  if (detail === 0) prism(out, 'stone', lower, null, top, cladding, terrace);
  else {
    prism(out, 'stone', lower, floor, top, cladding, terrace);
    const foot = [[-18.3, -33.3], [7.5, -37.2], [11.4, -2.3], [-14.7, -0.1]];
    prism(out, 'stone', foot, null, floor + 0.05, panel);
    quad4(out, 'stone', [-18.5, floor, -35], [7.5, floor, -38.9], [7.5, floor, -37.1], [-18.4, floor, -33.2], concrete);
  }
  prism(out, 'stone', upper, top - 0.05, high, cladding, terrace);
  if (detail === 0) return;
  // Dark copings.
  for (const [ring, y] of [[lower, top], [upper, high]]) {
    const loop = [...ring, ring[0], ring[1]];
    const [o, i] = [inset(loop, -0.08).slice(1, 6), inset(loop, 0.5).slice(1, 6)];
    for (let k = 0; k < 4; k++) {
      const [a, b, c, d] = [o[k], o[k + 1], i[k + 1], i[k]];
      wall(out, 'metal', a, b, y + 0.35, y + 0.35, y - 0.15, y - 0.15, dark);
      up(out, 'metal', [a, b, c, d].map(([x, z]) => [x, y + 0.35, z]), dark);
      if (detail > 1) wall(out, 'metal', c, d, y + 0.35, y + 0.35, y - 0.05, y - 0.05, dark);
    }
  }
  if (detail < 2) return;
  const [a, b, , d] = lower;
  // Joints of the cladding on the two sides seen from the road and the path.
  const joints = (p, q, y0, y1, rows, columns) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const [nx, nz] = [((q[1] - p[1]) / l) * 0.04, (-(q[0] - p[0]) / l) * 0.04];
    const at = (u, y) => [mix(p[0], q[0], u) + nx, y, mix(p[1], q[1], u) + nz];
    for (let i = 1; i < rows; i++) {
      const y = mix(y0, y1, i / rows);
      quad4(out, 'stone', at(1, y - 0.04), at(0, y - 0.04), at(0, y + 0.04), at(1, y + 0.04), panel);
    }
    for (let i = 1; i < columns; i++) {
      const [u, w] = [i / columns - 0.04 / l, i / columns + 0.04 / l];
      quad4(out, 'stone', at(w, y0), at(u, y0), at(u, y1), at(w, y1), panel);
    }
  };
  joints(a, b, floor, top, 6, 14);
  joints(d, a, floor, top, 6, 18);
  joints(upper[0], upper[1], top, high, 8, 11);
  joints(upper[3], upper[0], top, high, 8, 10);
  lettering(out, a, b, 5, 18.5, top - 2.6, 1.25, 10);
  lettering(out, a, b, 4.2, 20, top - 4.5, 1.25, 19);
  lettering(out, upper[3], upper[0], 4.6, 14.4, high - 5.2, 1, 9);
  lettering(out, upper[3], upper[0], 4.6, 14.4, high - 6.6, 0.7, 16);
  // Doors under the overhang.
  const at = (u, y) => [mix(-18.3, 7.5, u) - 0.02, y, mix(-33.3, -37.2, u) - 0.09];
  const y = ground(-5, -37);
  for (const [u, w, h, c] of [[0.09, 0.15, 2.6, white], [0.44, 0.54, 3.4, white], [0.78, 0.82, 2.3, steel]])
    quad4(out, 'metal', at(w, y), at(u, y), at(u, y + h), at(w, y + h), c);
}

function build(out, detail) {
  northHalf(out, detail);
  southHalf(out, detail);
  roofGarden(out, detail);
  culturePath(out, detail);
  cinema(out, detail);
}

const far = (out) => ({
  addTriangle: (_slot, ...args) => out.addTriangle('skyline', ...args),
  addQuad: (_slot, ...args) => out.addQuad('skyline', ...args),
  addConvexPolygon: (_slot, ...args) => out.addConvexPolygon('skyline', ...args),
});
const open = { ground: ['grass'], grade: -14 };
export const buildSkyline = outward((out) => build(far(out), 0), { ...open, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ...open, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), open);
export const buildCloseup = outward((out) => build(out, 3), open);
export const buildMaster = buildCloseup;
