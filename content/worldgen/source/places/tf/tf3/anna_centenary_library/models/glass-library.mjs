import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  frame: { slot: 'wall', graph: 'concrete_plain', roughness: 0.87, metallic: 0 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.93, metallic: 0 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.14 },
};

const color = {
  frame: rgb('dcdedd'),
  column: rgb('8e8f8e'),
  spandrel: rgb('e2e3e2'),
  wall: rgb('d3d6d5'),
  roof: rgb('c3c4c0'),
  floor: rgb('a59f93'),
  tread: rgb('b7b1a6'),
  granite: rgb('7c7a74'),
  shadow: rgb('7b776e'),
  soffit: rgb('9b9c9a'),
  glass: rgb('3f7694'),
  glassDeep: rgb('1d3149'),
  glassSoft: rgb('2b4c69'),
  glassLight: rgb('5a93ad'),
  glassGreen: rgb('5d7f78'),
  metal: rgb('71848b'),
  mullion: rgb('172531'),
  louver: rgb('9da2a5'),
  slat: rgb('ded8c4'),
  letter: rgb('3a3d49'),
  emblem: rgb('9a7440'),
  greenRoof: rgb('7e8b59'),
};

// Heights and positions of the upper block were measured in two open photographs, whose cameras were
// solved from the mapped 69 m sides. Meters, in the model frame.
const plan = { left: -34.8, right: 34.3, rear: -39.4, front: 29.8 };
const deck = { low: 11.7, top: 13.8 };
const frame = { low: 34.6, top: 37.6, roof: 37 };
const windowTop = 34;
const pierTop = 38.5;
// Both street fronts have the same parts; `at` runs from the shared corner to the far end.
const recess = { x: -1.2, z: -4.9 };
/** Glass of the recessed corner. It steps outward every two floors, seen from below. */
const layers = [
  { low: deck.top, high: 19.7, inset: 11, chamfer: 25.2 },
  { low: 21.1, high: 27, inset: 9, chamfer: 27.9 },
  { low: 28.4, high: 34.05, inset: 6.9, chamfer: 31.2 },
];

function cornerPath({ inset, chamfer }) {
  const [x, z] = [plan.right - inset, plan.front - inset];
  return [
    [recess.x, z],
    [chamfer - z, z],
    [x, chamfer - x],
    [x, recess.z],
  ];
}

function face(out, surface, points, tint) {
  out.addQuad(
    surface,
    'palette:#ffffff',
    points,
    normalFor(...points),
    points.map(([x, y, z]) => [x + z, y]),
    tint,
  );
}
function along(a, b, t) {
  return a + (b - a) * t;
}
function alongPlan(a, b, t) {
  return [along(a[0], b[0], t), along(a[1], b[1], t)];
}
function at([x, z], height) {
  return [x, height, z];
}
function strip(out, surface, a, b, bottom, top, tint) {
  face(out, surface, [at(a, bottom), at(b, bottom), at(b, top), at(a, top)], tint);
}
function bar(out, surface, a, b, base, height, depth, tint) {
  beam(out, surface, at(a, base + height / 2), at(b, base + height / 2), depth, height, tint);
}
/** Glass with fine dark joints; `rows` counts the horizontal ones. */
function screens(out, a, b, base, top, bays, rows, detail, tint = color.glassDeep) {
  strip(out, 'glass', a, b, base, top, tint);
  if (detail < 2) return;
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const span = Math.hypot(dx, dz);
  const lift = (t, d) => [a[0] + dx * t - (d * dz) / span, a[1] + dz * t + (d * dx) / span];
  const half = 0.045 / span;
  for (let i = 1; i < bays; i++)
    strip(out, 'glass', lift(i / bays - half, 0.05), lift(i / bays + half, 0.05), base, top, color.mullion);
  for (let j = 1; j < rows; j++) {
    const h = along(base, top, j / rows);
    strip(out, 'glass', lift(0, 0.05), lift(1, 0.05), h - 0.045, h + 0.045, color.mullion);
  }
}

/** Vertical box wall between two plan points, `depth` thick toward the building. */
function slab(out, surface, a, b, base, top, depth, tint) {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const span = Math.hypot(dx, dz);
  const back = (q) => [q[0] + (depth * dz) / span, q[1] - (depth * dx) / span];
  const [c, d] = [back(b), back(a)];
  for (const [p, q] of [
    [a, b],
    [b, c],
    [c, d],
    [d, a],
  ])
    strip(out, surface, p, q, base, top, tint);
  for (const [y, ring] of [
    [top, [a, b, c, d]],
    [base, [d, c, b, a]],
  ])
    face(
      out,
      surface,
      ring.map((q) => at(q, y)),
      tint,
    );
}

/** Ground floors, set back below the deck. */
function base(out, detail) {
  B(out, 'floor', -0.3, -0.9, -4.8, 69.2, 0.9, 69.7, color.floor);
  // Solid lower floors; the southeast corner stays open below the deck.
  B(out, 'wall', -10.2, -0.05, -12.15, 47.8, 11.75, 53.5, color.wall);
  B(out, 'wall', 22.6, -0.05, -14.9, 18, 11.75, 47.8, color.wall);
  // East-southeast front: one long window over a pale band, then a facet toward the entrance.
  const pane = (a, b, bays) => screens(out, a, b, 6.9, 11.65, bays, 2, detail, color.glassSoft);
  pane([-30.7, 27.6], [-8.3, 27.6], 14);
  pane([-6.3, 27.6], [1, 27.6], 5);
  pane([1, 27.6], [6.2, 22.4], 5);
  strip(out, 'wall', [6.2, 22.4], [13.7, 14.6], 6.2, 11.7, color.wall);
  B(out, 'frame', -32.4, 5.4, 26.7, 3.8, 6.35, 4.2, color.wall);
  B(out, 'frame', -7.3, 5.4, 27.6, 2.2, 6.35, 2.4, color.spandrel);
  B(out, 'frame', -19.45, 5.4, 27.9, 22.3, 1.5, 1.7, color.spandrel);
  screens(out, [-34, 27.2], [-7.7, 27.2], 0, 5.4, 16, 1, detail, color.glassDeep);
  strip(out, 'wall', [-34, 14], [-34, 28.7], 0, 5.4, color.wall);
  B(out, 'wall', -28.1, -0.05, 28.35, 12.9, 6.75, 2.8, color.wall);
  B(out, 'frame', 6, 6.2, 27.7, 2, 5.55, 1.9, color.spandrel);
  // Granite retaining wall, with a walk behind its rail and a dark opening below.
  const walk = [
    [-7.8, 9],
    [-7.8, 29.3],
    [5, 29.3],
    [9.5, 23],
    [13.8, 16.4],
    [13.8, 9],
  ];
  for (let i = 0; i < walk.length - 1; i++)
    strip(out, 'floor', walk[i], walk[i + 1], -0.1, 6.45, color.granite);
  out.addConvexPolygon(
    'floor',
    'palette:#ffffff',
    walk.map((q) => at(q, 6.45)),
    [0, 1, 0],
    (q) => [q[0], q[2]],
    color.granite,
  );
  if (detail) {
    strip(out, 'glass', [-7.5, 29.36], [2.2, 29.36], 0.05, 4.9, color.glassDeep);
    for (const y of [0.45, 1])
      for (const [a, b, h] of [
        [[-7.7, 29.15], [4.9, 29.15], 6.45],
        [[4.9, 29.15], [9.35, 22.9], 6.45],
        [[9.35, 22.9], [13.7, 16.3], 6.45],
        [[-34.4, 29.6], [-21.8, 29.6], 6.7],
      ])
        beam(out, 'trim', at(a, h + y), at(b, h + y), 0.07, 0.07, color.metal);
  }
  // Entrance side: a dark band over a pale ledge and clear glass.
  const [x, z] = [31.72, 9.12];
  for (const [a, b, bays] of [
    [[14, z], [x, z], 12],
    [[x, z], [x, -38.4], 24],
  ]) {
    screens(out, a, b, 8.2, 11.62, bays, 1, detail, color.glassDeep);
    screens(out, a, b, 0.7, 7.8, bays / 2, 2, detail, color.glassSoft);
  }
  slab(out, 'frame', [13.9, z + 0.35], [x + 0.35, z + 0.35], 7.8, 8.2, 0.5, color.spandrel);
  slab(out, 'frame', [x + 0.35, z + 0.35], [x + 0.35, -38.6], 7.8, 8.2, 0.5, color.spandrel);
  // Steps up to the entrance.
  const tiers = detail ? 4 : 1;
  for (let i = 0; i < tiers; i++)
    B(out, 'floor', 22.8, -0.02, 9.6 + (tiers - i) * 0.55, 15, (0.68 * (i + 1)) / tiers, 1.12, color.tread);
  B(out, 'frame', 30.7, -0.05, 26.4, 3.8, 11.8, 3.8, color.column);
  // Low rear and west floors.
  screens(out, [31, -39.02], [-20, -39.02], 8, 11.2, 20, 1, detail);
  screens(out, [-34.2, -34.75], [-34.2, 20.5], 8, 11.2, 20, 1, detail);
}

/** Deck, corner column and the stepped glass behind them. */
function corner(out, detail) {
  B(out, 'frame', -0.25, deck.low, -4.8, 69.1, deck.top - deck.low, 69.2, color.frame);
  B(out, 'frame', 30.7, deck.top - 0.02, 26.4, 3.4, frame.low - deck.top + 0.6, 3.4, color.column);
  for (const [k, layer] of layers.entries()) {
    const path = cornerPath(layer);
    const lower = k > 0 ? cornerPath(layers[k - 1]) : undefined;
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      const wide = i === 2;
      screens(
        out,
        a,
        b,
        layer.low,
        layer.high,
        wide ? 18 : 6,
        1,
        detail,
        wide && k < 2 ? color.glass : wide ? color.glassSoft : color.glassDeep,
      );
      if (lower) {
        // Pale spandrel, flush with the glass above; its soffit runs back to the glass below.
        const y = layers[k - 1].high;
        strip(out, 'frame', a, b, y, layer.low, color.spandrel);
        face(out, 'frame', [at(a, y), at(lower[i - 1], y), at(lower[i], y), at(b, y)], color.soffit);
        const middle = k === 1 ? 23.9 : 31.2;
        if (detail) {
          const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
          const size = Math.hypot(dx, dz);
          const off = (q) => [q[0] - (0.12 * dz) / size, q[1] + (0.12 * dx) / size];
          bar(out, 'trim', off(a), off(b), middle, 0.3, 0.24, color.spandrel);
        }
      }
      if (k === layers.length - 1)
        strip(out, 'frame', a, b, layer.high, frame.roof, color.frame);
    }
  }
  if (!detail) return;
  // Rails on the deck edge.
  for (const h of [0.5, 1]) {
    beam(out, 'trim', [recess.x, deck.top + h, 29.4], [33.9, deck.top + h, 29.4], 0.07, 0.07, color.metal);
    beam(out, 'trim', [33.9, deck.top + h, 29.4], [33.9, deck.top + h, recess.z], 0.07, 0.07, color.metal);
  }
}

/** Clips the segment a-b to a convex plan polygon. */
function clip(a, b, ring) {
  let [from, to] = [0, 1];
  const inside = ring.reduce((q, p) => [q[0] + p[0] / ring.length, q[1] + p[1] / ring.length], [0, 0]);
  for (const [i, p] of ring.entries()) {
    const q = ring[(i + 1) % ring.length];
    const side = (r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const sign = Math.sign(side(inside));
    const [u, v] = [side(a) * sign, side(b) * sign];
    if (u < 0 && v < 0) return undefined;
    const t = u / (u - v);
    if (u < 0) from = Math.max(from, t);
    else if (v < 0) to = Math.min(to, t);
  }
  return to - from > 0.02 ? [alongPlan(a, b, from), alongPlan(a, b, to)] : undefined;
}

/** Open roof lattice over the corner, inside its deep frame. */
function lattice(out, detail) {
  const { right, front } = plan;
  const height = frame.top - frame.low;
  B(out, 'frame', (recess.x + right) / 2, frame.low, front - 0.6, right - recess.x, height, 1.2, color.frame);
  B(out, 'frame', right - 0.6, frame.low, (recess.z + front - 1.2) / 2, 1.2, height, front - 1.2 - recess.z, color.frame);
  const [x1, z1] = [right - 1.1, front - 1.1];
  const [, a, b] = cornerPath(layers[2]);
  const parts = [
    [[recess.x, a[1]], a, [a[0], z1], [recess.x, z1]],
    [a, b, [x1, b[1]], [x1, z1], [a[0], z1]],
    [[b[0], recess.z], [x1, recess.z], [x1, b[1]], b],
  ];
  const run = (p, q, y, h, w, tint) => {
    for (const ring of parts) {
      const part = clip(p, q, ring);
      if (part) beam(out, 'frame', at(part[0], y), at(part[1], y), w, h, tint);
    }
  };
  const mains = detail ? [3.6, 11.8, 20] : [3.6, 16];
  for (const m of mains) {
    run([-10, front - m], [40, front - m], 35.7, 1.6, detail ? 1 : 2, color.frame);
    run([right - m, -10], [right - m, 40], 35.7, 1.56, detail ? 0.96 : 1.96, color.frame);
  }
  if (!detail) {
    for (let c = 34; c < 62; c += 5) run([c - 40, 40], [c + 10, -10], 35.7, 0.8, 1.2, color.frame);
    return;
  }
  const pitch = detail === 2 ? 2.9 : 5.8;
  for (let c = 20; c < 63; c += pitch) run([c - 40, 40], [c + 10, -10], 35.95, 0.8, 0.26, color.soffit);
  for (let c = -32; c < 40; c += pitch) run([c - 10, -10], [c + 40, 40], 35.95, 0.76, 0.24, color.soffit);
  if (detail < 2) return;
  for (let m = 6.3; m < 35; m += 2.75) {
    if (mains.some((v) => Math.abs(v - m) < 1)) continue;
    run([-10, front - m], [40, front - m], 35.98, 0.7, 0.18, color.soffit);
    run([right - m, -10], [right - m, 40], 35.98, 0.66, 0.16, color.soffit);
  }
}

/**
 * One street front beside the open corner. `map` turns (distance from the shared corner line, depth
 * behind the front) into plan coordinates.
 */
function streetWing(out, detail, map, hand, parts) {
  const { pier, window, end } = parts;
  // Points run so that the outside lies to the left of a -> b in the helpers' sense.
  const wall = (surface, u0, u1, d, low, high, tint) => {
    const [a, b] = hand > 0 ? [map(u1, d), map(u0, d)] : [map(u0, d), map(u1, d)];
    strip(out, surface, a, b, low, high, tint);
  };
  const across = (surface, u, d0, d1, low, high, tint, towardEnd) => {
    const [a, b] = towardEnd === hand > 0 ? [map(u, d1), map(u, d0)] : [map(u, d0), map(u, d1)];
    strip(out, surface, a, b, low, high, tint);
  };
  const flat = (surface, u0, u1, d0, d1, y, tint, up) => {
    const ring = [map(u0, d0), map(u1, d0), map(u1, d1), map(u0, d1)].map((q) => at(q, y));
    const n = normalFor(...ring)[1];
    face(out, surface, n > 0 === up ? ring : ring.reverse(), tint);
  };
  const block = (surface, u0, u1, d0, d1, low, high, tint) => {
    wall(surface, u0, u1, d0, low, high, tint);
    across(surface, u0, d0, d1, low, high, tint, false);
    across(surface, u1, d0, d1, low, high, tint, true);
    flat(surface, u0, u1, d0, d1, high, tint, true);
    flat(surface, u0, u1, d0, d1, low, tint, false);
  };
  const reveal = 0.9;
  wall('wall', pier, window, 0, deck.top, frame.top, color.wall);
  wall('frame', window, end, 0, windowTop, frame.top, color.frame);
  flat('frame', window, end, 0, reveal, windowTop, color.soffit, false);
  across('frame', window, 0, reveal, deck.top, windowTop, color.frame, true);
  across('frame', end, 0, reveal, deck.top, windowTop, color.frame, false);
  // The return beside the open corner, with its row of small vents.
  across('wall', pier, 0, 6.9 + 4.1, deck.top, frame.top, color.wall, false);
  if (detail === 2 && hand < 0)
    for (const y of [18, 21.7, 25.4, 29.1, 32.9]) {
      const u = pier - 0.06;
      across('trim', u, 1.4, 2.2, y - 0.4, y + 0.4, color.mullion, false);
    }
  // The pier rises above the frame.
  block('wall', pier, window, 0, 1.4, frame.top, pierTop, color.wall);
  const glass = (u0, u1, d, low, high, bays, rows, tint) => {
    const [a, b] = hand > 0 ? [map(u1, d), map(u0, d)] : [map(u0, d), map(u1, d)];
    screens(out, a, b, low, high, bays, rows, detail, tint);
  };
  // Window, with a greener bay set back behind a sill.
  const [near, far, sill, head] = [window + 4.2, window + 12, 21, 30.4];
  if (!detail) {
    glass(window, end, reveal, deck.top, windowTop, 1, 1, color.glassDeep);
    glass(near, far, reveal - 0.06, sill, head, 1, 1, color.glassGreen);
    return;
  }
  glass(window, near, reveal, deck.top, windowTop, 4, 11, color.glassDeep);
  glass(far, end, reveal, deck.top, windowTop, 11, 11, color.glassDeep);
  glass(near, far, reveal, deck.top, sill, 7, 4, color.glassDeep);
  glass(near, far, reveal, head, windowTop, 7, 2, color.glassDeep);
  const back = reveal + 1.5;
  glass(near, far, back, sill, head, 7, 5, color.glassGreen);
  across('frame', near, reveal, back, sill, head, color.spandrel, true);
  across('frame', far, reveal, back, sill, head, color.spandrel, false);
  flat('frame', near, far, reveal, back, head, color.soffit, false);
  block('frame', near - 0.25, far + 0.25, 0.3, back, sill - 1.35, sill + 0.05, color.spandrel);
  if (detail === 2)
    for (const h of [0.55, 1.05])
      wall('trim', near, far, 0.42, sill + h - 0.04, sill + h + 0.04, color.metal);
  // Sun louvers get shorter from the top down.
  for (const [y, from] of [
    [29.9, window + 0.2],
    [26.2, far + 0.1],
    [22.5, window + 14],
    [18.9, window + 16.2],
    [15.4, window + 18.4],
  ]) {
    block('trim', from, end - 0.1, -0.9, reveal - 0.06, y, y + 0.14, color.louver);
    if (detail === 2)
      for (const d of [-0.9, -0.3, 0.3])
        block('trim', from, end - 0.1, d, d + 0.16, y - 0.16, y + 0.24, color.louver);
  }
  // Slats of the roof terrace.
  const slats = detail === 2 ? 18 : 9;
  for (let k = 0; k < slats; k++) {
    const u = along(window + 0.5, end + 2, k / (slats - 1));
    block('frame', u - 0.11, u + 0.11, -1.1, 3.4, 38.35, 38.75, color.slat);
  }
  block('frame', window + 0.1, end + 2.4, 0.5, 0.75, frame.top, 38.35, color.slat);
  block('frame', window + 0.1, end + 2.4, 2.9, 3.15, frame.roof, 38.35, color.slat);
}

const glyphs = {
  A: [[[0, 0], [0.5, 1], [1, 0]], [[0.2, 0.36], [0.8, 0.36]]],
  N: [[[0, 0], [0, 1], [1, 0], [1, 1]]],
  C: [[[1, 0.82], [0.7, 1], [0.25, 1], [0, 0.75], [0, 0.25], [0.25, 0], [0.7, 0], [1, 0.18]]],
  E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.52], [0.8, 0.52]]],
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  R: [[[0, 0], [0, 1], [0.75, 1], [1, 0.8], [0.75, 0.52], [0, 0.52]], [[0.5, 0.52], [1, 0]]],
  Y: [[[0, 1], [0.5, 0.5], [1, 1]], [[0.5, 0.5], [0.5, 0]]],
  L: [[[0, 1], [0, 0], [0.9, 0]]],
  I: [[[0.5, 0], [0.5, 1]]],
  B: [[[0, 0], [0, 1], [0.75, 1], [0.95, 0.78], [0.72, 0.52], [1, 0.25], [0.75, 0], [0, 0]], [[0, 0.52], [0.72, 0.52]]],
};

/** English name on the northeast fascia, in flat strokes just before the panels. */
function sign(out) {
  const text = 'ANNA CENTENARY LIBRARY';
  const [start, end, y, height] = [24.6, 0.2, 35.25, 1.55];
  const step = (start - end) / text.length;
  const x = plan.right + 0.08;
  for (const [i, letter] of [...text].entries()) {
    for (const path of glyphs[letter] ?? []) {
      const points = path.map(([u, v]) => [start - (i + 0.1 + u * 0.72) * step, y + v * height]);
      for (let k = 1; k < points.length; k++) {
        const [[z0, y0], [z1, y1]] = [points[k - 1], points[k]];
        const size = Math.hypot(z1 - z0, y1 - y0);
        const [nz, ny] = [(-0.13 * (y1 - y0)) / size, (0.13 * (z1 - z0)) / size];
        const p = [
          [x, y0 + ny, z0 + nz],
          [x, y1 + ny, z1 + nz],
          [x, y1 - ny, z1 - nz],
          [x, y0 - ny, z0 - nz],
        ];
        face(out, 'trim', normalFor(...p)[0] > 0 ? p : p.reverse(), color.letter);
      }
    }
  }
}

function upperBlock(out, detail) {
  // East-southeast front (+Z) and north-northeast front (+X).
  streetWing(out, detail, (u, d) => [plan.right - u, plan.front - d], 1, {
    pier: plan.right - recess.x,
    window: 41.6,
    end: 65.4,
  });
  streetWing(out, detail, (u, d) => [plan.right - d, plan.front - u], -1, {
    pier: plan.front - recess.z,
    window: 41.4,
    end: 65,
  });
  // Rounded piers at the far ends.
  const { left, right, rear, front } = plan;
  const curve = (cx, cz, r, from) =>
    Array.from({ length: detail ? 5 : 2 }, (_, i) => {
      const a = from + (i * Math.PI) / 2 / (detail ? 4 : 1);
      return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
    });
  const ends = [
    [[right - 65.4, front], ...curve(left + 2.6, front - 2.6, 2.6, Math.PI / 2), [left, 24.5]],
    [[right - 6, rear], ...curve(right - 2.6, rear + 2.6, 2.6, -Math.PI / 2), [right, front - 65]],
  ];
  for (const path of ends)
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i], path[i - 1]];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) continue;
      strip(out, 'wall', a, b, deck.top, frame.top, color.wall);
    }
  // West wall beside the sloping atrium, with its return.
  strip(out, 'wall', [left + 3.6, -8.85], [left, -8.85], deck.top, frame.top, color.wall);
  strip(out, 'wall', [left, -8.85], [left, 24.5], deck.top, frame.top, color.wall);
  // Rear wall: glass between solid ends.
  strip(out, 'wall', [right - 6, rear], [27, rear], deck.top, frame.top, color.wall);
  strip(out, 'frame', [27, rear], [-19.3, rear], windowTop, frame.top, color.frame);
  strip(out, 'wall', [-16.5, rear], [-19.3, rear], deck.top, windowTop, color.wall);
  screens(out, [27, rear + 0.6], [-16.5, rear + 0.6], deck.top, windowTop, 26, 10, detail);
  face(
    out,
    'frame',
    [
      [27, windowTop, rear],
      [-16.5, windowTop, rear],
      [-16.5, windowTop, rear + 0.6],
      [27, windowTop, rear + 0.6],
    ].reverse(),
    color.soffit,
  );
  strip(out, 'frame', [27, rear], [27, rear + 0.6], deck.top, windowTop, color.frame);
  strip(out, 'frame', [-16.5, rear + 0.6], [-16.5, rear], deck.top, windowTop, color.frame);
  if (detail)
    for (const y of [15.1, 18.5, 22, 25.8, 29.3])
      B(out, 'trim', 5.2, y, rear + 0.05, 42.6, 0.16, 1.5, color.louver);
  // Roofs around the open corner.
  const [, a, b] = cornerPath(layers[2]);
  const areas = [
    [[left + 0.5, rear + 0.5], [recess.x, rear + 0.5], [recess.x, front - 0.5], [left + 0.5, front - 2.6]],
    [[recess.x, rear + 0.5], [right - 0.5, rear + 2.6], [right - 0.5, recess.z], [recess.x, recess.z]],
    [[recess.x, recess.z], [b[0], recess.z], b, a, [recess.x, a[1]]],
  ];
  for (const ring of areas)
    out.addConvexPolygon(
      'roof',
      'palette:#ffffff',
      ring.map((q) => at(q, frame.roof)).reverse(),
      [0, 1, 0],
      (q) => [q[0], q[2]],
      color.roof,
    );
  // Inner faces of the parapet.
  const rim = [
    [left + 0.5, front - 2.6],
    [left + 0.5, rear + 0.5],
    [right - 0.5, rear + 2.6],
    [right - 0.5, recess.z],
    [recess.x, recess.z],
    [recess.x, front - 0.5],
  ];
  for (const [i, j] of [
    [0, 1],
    [1, 2],
    [2, 3],
    [5, 0],
  ]) {
    strip(out, 'frame', rim[i], rim[j], frame.roof, frame.top, color.frame);
  }
  if (detail === 2) sign(out);
  if (detail) {
    // Round emblem on the pier over the Tamil name side.
    const ring = Array.from({ length: 12 }, (_, i) => {
      const t = (i * Math.PI) / 6;
      return [-4.6 + 1.6 * Math.cos(t), 25.4 + 1.6 * Math.sin(t), front + 0.12];
    });
    out.addConvexPolygon('trim', 'palette:#ffffff', ring, [0, 0, 1], (q) => [q[0], q[1]], color.emblem);
    B(out, 'trim', -4.6, 23, front + 0.08, 4, 0.55, 0.16, color.emblem);
  }
}

function southwestAtrium(out, detail) {
  const a = [-31.4, -36.7],
    b = [-31.4, -9],
    atRoofA = [-34.75, -36.7],
    atRoofB = [-34.75, -9];
  const base = deck.top - 0.1,
    top = frame.low;
  face(
    out,
    'glass',
    [at(a, base), at(b, base), at(atRoofB, top), at(atRoofA, top)],
    color.glassDeep,
  );
  face(
    out,
    'glass',
    [at([-19.3, -39.12], base), at(a, base), at(atRoofA, top), at([-19.3, -39.12], top)],
    color.glassSoft,
  );
  face(
    out,
    'wall',
    [at(b, base), at([-20.05, -8.95], base), at([-20.05, -8.95], top), at(atRoofB, top)],
    color.wall,
  );
  // Frame over the slope, closing the roof corner.
  slab(out, 'frame', [plan.left, plan.rear], [plan.left, -8.8], top, frame.top, 1.2, color.frame);
  slab(out, 'frame', [-19.3, plan.rear], [plan.left, plan.rear], top, frame.top, 1.2, color.frame);
  if (!detail) return;
  const bars = detail === 2 ? 13 : 8;
  for (let i = 0; i <= bars; i++) {
    const u = i / bars,
      p = alongPlan(a, b, u),
      q = alongPlan(atRoofA, atRoofB, u);
    p[0] -= 0.042;
    q[0] -= 0.042;
    beam(out, 'trim', at(p, base), at(q, top), 0.14, 0.14, color.metal);
  }
  for (let j = 1; j < 7; j++) {
    const t = j / 7,
      h = along(base, top, t);
    const p = alongPlan(a, atRoofA, t),
      q = alongPlan(b, atRoofB, t);
    p[0] -= 0.055;
    q[0] -= 0.055;
    bar(out, 'trim', p, q, h, 0.16, 0.14, color.metal);
  }
}

const hallShell = [
  [-78.4, -72.5],
  [-83.6, -63.3],
  [-86.9, -54.6],
  [-87.3, -44.5],
  [-85.4, -34.3],
  [-81.1, -25.2],
  [-77.7, -20.7],
  [-42.8, -20.7],
  [-42.8, -71.4],
];
const northLink = [
  [-47, -71.1],
  [-11.2, -70.9],
  [-7.4, -66],
  [-3.7, -60],
  [-1, -52.6],
  [0.45, -38.8],
  [-43.4, -36.7],
  [-47, -48.5],
];

function hallPrism(out, polygon, bottom, top, wall, roof) {
  const signedArea = polygon.reduce((total, p, i) => {
    const q = polygon[(i + 1) % polygon.length];
    return total + p[0] * q[1] - q[0] * p[1];
  }, 0);
  const points = signedArea > 0 ? [...polygon].reverse() : polygon;
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length];
    strip(out, 'wall', a, b, bottom, top, wall);
  }
  out.addConvexPolygon(
    'roof',
    'palette:#ffffff',
    points.map((p) => at(p, top)),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    roof,
  );
}

function auditorium(out, detail) {
  hallPrism(out, hallShell, -2.4, 7.07, color.frame, color.roof);
  hallPrism(out, northLink, -2.4, 6.64, color.wall, color.roof);
  B(out, 'wall', -60.7, -1.55, -10.32, 34.3, 7.77, 25.6, color.wall);
  B(out, 'roof', -60.65, 6.22, -9.1, 34.45, 0.19, 25.35, color.greenRoof);
  B(out, 'wall', -39.27, -0.9, -16.15, 8.7, 7.18, 14.2, color.frame);
  B(out, 'wall', -39.99, -0.3, 15.9, 6.1, 7.83, 10.58, color.frame);
  if (detail) B(out, 'roof', -40.25, 7.51, 15.95, 6.6, 0.34, 11.25, color.roof);
  if (detail) {
    B(out, 'wall', -54.85, 6.39, -69.7, 7.2, 2.37, 4.15, color.frame);
    B(out, 'wall', -16.38, 6.65, -65.05, 8.0, 2.41, 5.5, color.wall);
  }
  // Roof amphitheatre: rows concentric with the circle fitted to the mapped curved west wall of
  // OSM way 1128434720 (centre [-43.79, -46.81], radius 43.97 m in this frame). Rows run from 12 m
  // out to 3 m inside that wall, over the mapped arc's 0.644 rad half-span less 0.1 rad. The stage
  // keeps its earlier offsets from the rows' centre.
  const center = [-43.79, -46.81];
  B(out, 'floor', center[0] - 7.75, 7.03, center[1] - 0.69, 9.1, 0.31, 16.23, color.shadow);
  if (detail)
    B(out, 'frame', center[0] - 3.1, 7.05, center[1] - 0.85, 0.34, 0.77, 16.0, color.frame);
  if (detail) {
    screens(out, [-77.56, -19.99], [-44.2, -19.99], 1.15, 5.87, 10, 1, detail, color.glassDeep);
    screens(out, [-71.7, 2.55], [-49.5, 2.55], 0.79, 4.9, 9, 1, detail, color.glassDeep);
  }

  const arc = (r, a) => [center[0] - r * Math.cos(a), center[1] + r * Math.sin(a)];
  const segments = detail === 2 ? 14 : detail === 1 ? 7 : 4,
    rows = detail === 2 ? 13 : detail === 1 ? 8 : 4;
  const inner = 12,
    outer = 41,
    angle = 0.544;
  const radial = (row) => along(inner, outer, row / rows);
  for (let row = 0; row < rows; row++) {
    const r0 = radial(row),
      r1 = radial(row + 1);
    const rise = detail === 2 ? 0.235 : 3.15 / rows;
    const level = 7.08 + row * rise;
    const band = Math.min(0.88, (r1 - r0) * 0.31);
    for (let i = 0; i < segments; i++) {
      const a = along(-angle, angle, i / segments),
        b = along(-angle, angle, (i + 1) / segments);
      const p = arc(r0, a),
        q = arc(r0, b),
        u = arc(r1, b),
        v = arc(r1, a);
      face(out, 'roof', [at(v, level), at(u, level), at(q, level), at(p, level)], color.greenRoof);
      const f = arc(r1 - band, a),
        g = arc(r1 - band, b),
        seat = level + rise;
      face(out, 'frame', [at(v, seat), at(u, seat), at(g, seat), at(f, seat)], color.spandrel);
      face(out, 'wall', [at(g, level), at(f, level), at(f, seat), at(g, seat)], color.shadow);
      if (row === rows - 1) {
        face(out, 'wall', [at(v, 7.07), at(u, 7.07), at(u, seat), at(v, seat)], color.frame);
      }
    }
    for (const sign of [-1, 1]) {
      const p = arc(r0, sign * angle),
        q = arc(r1, sign * angle);
      const from = sign < 0 ? p : q,
        to = sign < 0 ? q : p;
      face(
        out,
        'wall',
        [at(from, 7.07), at(to, 7.07), at(to, level), at(from, level)],
        color.frame,
      );
    }
  }
  if (!detail) return;
  for (let i = 0; i < segments; i++) {
    const a = arc(outer + 0.5, along(-angle, angle, i / segments)),
      b = arc(outer + 0.5, along(-angle, angle, (i + 1) / segments));
    bar(out, 'frame', a, b, 9.9, 0.66, 0.38, color.frame);
  }
  if (detail === 2) {
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const r = inner + 0.3 + (i * (outer - inner - 2.4)) / 12,
          level = 7.08 + (i + 1) * 0.235;
        const a = arc(r, sign * (angle - 0.04)),
          b = arc(r + 2.13, sign * (angle - 0.015));
        bar(out, 'floor', a, b, level, 0.13, 0.7, color.tread);
      }
    }
  }
}

function build(out, detail) {
  base(out, detail);
  corner(out, detail);
  upperBlock(out, detail);
  lattice(out, detail);
  southwestAtrium(out, detail);
  auditorium(out, detail);
  if (!detail) return;
  B(out, 'roof', 2.4, frame.roof - 0.05, -22.3, 15.75, 1.4, 5.1, color.wall);
  B(out, 'roof', -18.95, frame.roof - 0.05, -16.8, 7.2, 1.3, 8.24, color.wall);
  B(out, 'roof', 11.45, frame.roof - 0.05, -31.45, 7.7, 1.6, 6.11, color.wall);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
