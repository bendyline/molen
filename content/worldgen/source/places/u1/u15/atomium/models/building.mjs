/**
 * The Atomium in Brussels: nine steel spheres of 18 m, one at each corner and one at the centre of a
 * cube standing on its corner, joined by twenty tubes, with three splayed supports carrying the
 * emergency stairs under the lower spheres and the round entrance pavilion round the lowest one.
 *
 * Frame (footprint.json): the vertical diagonal stands on the origin, +X is east and +Z south. The
 * supported spheres stand to the west, north-east and south-east. The cube's edge is 47.3 m between
 * sphere centres: 29 m of tube between spheres of 18 m, which puts the top at the published 102 m.
 * The steel shell follows the real one: 48 curved triangles a sphere, turned to the cube's own axes, so
 * every tube leaves from a corner where its seams meet. Four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_stainless_polished', roughness: 0.2, metallic: 0.85 },
  tube: { slot: 'trim', graph: 'metal_painted', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  flag: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const STEEL = rgb('e3e6e8'),
  STEEL_B = rgb('d3d8dc'),
  SEAM = rgb('8a9196'),
  TUBE = rgb('c5cac3'),
  COLLAR = rgb('a3a9a5'),
  LEG = rgb('b3b9b7'),
  STAIR = rgb('858c8d'),
  GLASS = rgb('33454f'),
  ROOF = rgb('c3c1b6'),
  WALL = rgb('a9a79c');

const R = 9;
const EDGE = 47.3;
const LOW = 11;
const RISE = EDGE / Math.sqrt(3);
const SUPPORTS = [180, -60, 60].map((d) => (d * Math.PI) / 180);

const add = (a, b, s = 1) => a.map((v, i) => v + b[i] * s);
const unit = (v) => {
  const d = Math.hypot(...v);
  return v.map((n) => n / d);
};
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** The three cube edges that rise from the lowest sphere, as unit vectors. */
const AXES = SUPPORTS.map((t) => [
  Math.sqrt(2 / 3) * Math.cos(t),
  1 / Math.sqrt(3),
  Math.sqrt(2 / 3) * Math.sin(t),
]);
const BASE = [0, LOW, 0];
const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((bits) =>
  AXES.reduce((p, axis, k) => (bits & (1 << k) ? add(p, axis, EDGE) : p), BASE),
);
const CENTER = [0, LOW + 1.5 * RISE, 0];
const TOP = CORNERS[7];

const pick = (detail, ...values) => values[detail];

/** One curved triangle on a sphere, split `depth` times. */
function patch(out, slot, center, radius, a, b, c, depth, color) {
  if (depth === 0) {
    const at = (v) => add(center, v, radius);
    tri(out, slot, at(a), at(b), at(c), color);
    return;
  }
  const ab = unit(add(a, b)),
    bc = unit(add(b, c)),
    ca = unit(add(c, a));
  for (const three of [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]])
    patch(out, slot, center, radius, ...three, depth - 1, color);
}

/** The 48 triangles of a cube's full symmetry: [vertex on a face axis, on an edge, on a corner]. */
const SHELL = [];
for (const [i, j, k] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]])
  for (const si of [-1, 1])
    for (const sj of [-1, 1])
      for (const sk of [-1, 1])
        for (const swap of [false, true]) {
          const face = AXES[i].map((v) => v * si);
          const other = swap ? AXES[k].map((v) => v * sk) : AXES[j].map((v) => v * sj);
          const edge = unit(add(face, other));
          const corner = unit(
            add(add(face, AXES[j].map((v) => v * sj)), AXES[k].map((v) => v * sk)),
          );
          const out = cross(add(edge, face, -1), add(corner, face, -1));
          const mid = add(add(face, edge), corner);
          const facing = out[0] * mid[0] + out[1] * mid[1] + out[2] * mid[2] > 0;
          SHELL.push(facing ? [face, edge, corner] : [face, corner, edge]);
        }

function ball(out, center, detail) {
  // Few facets cut inside the sphere: the coarse levels are a little larger to keep its outline.
  const radius = R * pick(detail, 1.04, 1.012, 1, 1);
  SHELL.forEach(([a, b, c], i) => {
    patch(out, 'steel', center, radius, a, b, c, detail, i % 3 === 1 ? STEEL_B : STEEL);
    if (detail < 3) return;
    // The seams between the 48 triangles, each drawn once by the triangle that starts with it.
    for (const [p, q] of [[a, b], [b, c], [c, a]]) {
      if (twin(i, p, q)) continue;
      seam(out, center, p, q, 8);
    }
  });
}

const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-6;
/** Whether an earlier triangle of the shell already has the edge p-q. */
function twin(index, p, q) {
  for (let i = 0; i < index; i++)
    if (SHELL[i].some((v) => same(v, p)) && SHELL[i].some((v) => same(v, q))) return true;
  return false;
}

function seam(out, center, p, q, steps) {
  const side = unit(cross(p, q)).map((v) => v * 0.065);
  let last;
  for (let i = 0; i <= steps; i++) {
    const v = unit(add(p.map((n) => n * (1 - i / steps)), q, i / steps));
    const at = add(center, v, R + 0.05);
    const pair = [add(at, side), add(at, side, -1)];
    if (last) quad4(out, 'tube', last[0], last[1], pair[1], pair[0], SEAM);
    last = pair;
  }
}

/** Window panes on a sphere: rows of trapezoids between two latitudes, round an azimuth. */
function panes(out, center, azimuth, half, columns, lat0, lat1, rows, detail) {
  const at = (a, l) =>
    add(center, [Math.cos(l) * Math.cos(a), Math.sin(l), Math.cos(l) * Math.sin(a)], R + pick(detail, 0.75, 0.32, 0.12, 0.12));
  if (detail === 0) {
    quad4(out, 'glass', at(azimuth + half, lat0), at(azimuth - half, lat0), at(azimuth - half * 0.7, lat1), at(azimuth + half * 0.7, lat1), GLASS);
    return;
  }
  if (detail === 1) {
    columns = 3;
    rows = 1;
  }
  const w = (2 * half) / columns,
    h = (lat1 - lat0) / rows;
  const gap = detail === 1 ? 0 : 0.012;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns; c++) {
      // The glazed fields end along the shell's slanting seams, so the upper row is shorter.
      if (detail > 1 && r === rows - 1 && (c === 0 || c === columns - 1)) continue;
      const a = azimuth - half + c * w + gap,
        b = a + w - 2 * gap,
        l = lat0 + r * h + gap,
        L = l + h - 2 * gap;
      quad4(out, 'glass', at(b, l), at(a, l), at(a, L), at(b, L), GLASS);
    }
}

/** Rings of a round tube between two points, wound for loft(). */
function rings(a, b, sides) {
  const axis = unit(add(b, a, -1));
  const u = unit(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const v = cross(axis, u);
  return (along, radius) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * 2 * Math.PI;
      return add(add(add(a, axis, along), u, radius * Math.cos(t)), v, radius * Math.sin(t));
    });
}

function tube(out, a, b, radius, detail) {
  const sides = pick(detail, 4, 8, 12, 18);
  const length = Math.hypot(...add(b, a, -1));
  const ring = rings(a, b, sides);
  // The shell's facets dip inside the true sphere, the coarser the deeper; the tube starts below them.
  const from = pick(detail, 7.6, 8.4, 8.55, 8.6),
    to = length - from;
  loft(out, 'tube', [ring(from, radius), ring(to, radius)], TUBE, { cap: false });
  if (detail < 2) return;
  const wide = radius * 1.17;
  loft(out, 'tube', [ring(from, wide), ring(9.45, wide), ring(9.6, radius)], COLLAR, { cap: false });
  loft(out, 'tube', [ring(length - 9.6, radius), ring(length - 9.45, wide), ring(to, wide)], COLLAR, { cap: false });
  if (detail === 3)
    loft(
      out,
      'tube',
      [ring(length / 2 - 0.2, radius), ring(length / 2 - 0.12, radius * 1.05), ring(length / 2 + 0.12, radius * 1.05), ring(length / 2 + 0.2, radius)],
      COLLAR,
      { cap: false },
    );
}

/** One support: two splayed box legs, the plate that joins them under the sphere, and the stairs. */
function support(out, turn, detail) {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  // r runs outward from the axis, t to its left; the pair leans in toward the sphere it carries.
  const P = (r, y, t) => [r * c - t * s, y, r * s + t * c];
  const lean = (y) => 48.2 - 0.338 * y;
  const spread = (y) => 7.3 - 0.151 * y;
  const foot = -2.6,
    head = 31.2;
  for (const side of [-1, 1]) {
    // A leg is a box tapering from 2.1 m to 1.7 m across and 1.3 m deep.
    const at = (y, w, d) => {
      const r = lean(y),
        t = side * spread(y);
      const q = [P(r + d, y, t - w), P(r + d, y, t + w), P(r - d, y, t + w), P(r - d, y, t - w)];
      return q;
    };
    loft(out, 'tube', [at(foot, 1.05, 0.65).reverse(), at(head, 0.85, 0.6).reverse()], LEG, { cap: false });
  }
  const plate = (y0, y1, d) => {
    const w0 = spread(y0) - 0.5,
      w1 = spread(y1) - 0.5;
    const f = (r) => [P(lean(y0) + r, y0, -w0), P(lean(y0) + r, y0, w0), P(lean(y1) + r, y1, w1), P(lean(y1) + r, y1, -w1)];
    const [a, b, e, g] = f(d),
      [A, B, E, G] = f(-d);
    quad4(out, 'tube', b, a, g, e, LEG);
    quad4(out, 'tube', A, B, E, G, LEG);
    quad4(out, 'tube', a, b, B, A, LEG);
  };
  plate(25.6, head, 0.55);
  // Zigzag stairs: nine flights between the legs, from landing to landing.
  const flights = 9,
    low = 1.4,
    high = 25.2,
    step = (high - low) / flights;
  const reach = (y) => spread(y) - 1.35;
  const width = pick(detail, 1.4, 1.4, 1.3, 1.2);
  if (detail === 0) {
    for (const y of [7, 16]) {
      const t = reach(y);
      beam(out, 'tube', P(lean(y), y, -t), P(lean(y + 4), y + 4, t), 0.9, 0.5, STAIR);
    }
    return;
  }
  for (let i = 0; i < flights; i++) {
    const y = low + i * step,
      Y = y + step,
      dir = i % 2 ? -1 : 1;
    const a = P(lean(y), y, -dir * (reach(y) - 0.9)),
      b = P(lean(Y), Y, dir * (reach(Y) - 0.9));
    beam(out, 'tube', a, b, width, 0.24, STAIR);
    if (detail === 1) continue;
    const e = P(lean(Y), Y, dir * (reach(Y) + 0.5));
    beam(out, 'tube', b, e, width * 1.35, 0.2, STAIR);
    const rail = (o, h, w) => {
      const lift = (p, q) => add(add(p, [c, 0, s], o), [0, h, 0], q);
      beam(out, 'tube', lift(a, 1), lift(b, 1), w, w, STAIR);
      if (detail === 3) beam(out, 'tube', lift(b, 1), lift(e, 1), w, w, STAIR);
    };
    for (const o of [-width / 2 + 0.05, width / 2 - 0.05]) {
      rail(o, 1.05, detail === 3 ? 0.08 : 0.16);
      if (detail < 3) continue;
      const n = 3;
      for (let k = 0; k <= n; k++) {
        const p = add(a.map((v, m) => v + ((b[m] - v) * k) / n), [c, 0, s], o);
        beam(out, 'tube', p, add(p, [0, 1.05, 0]), 0.06, 0.06, STAIR);
      }
    }
  }
  if (detail > 1)
    for (const t of [-0.9, 0.9])
      beam(out, 'tube', P(lean(foot), foot, t * 1.9), P(lean(25.8), 25.8, t), 0.24, 0.24, LEG);
}

/** The service building the west and south-east supports stand on. */
function footing(out, turn, y, detail) {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  const P = (r, t) => [r * c - t * s, r * s + t * c];
  const box = (r0, r1, t, slot, y0, y1, color, bottom = false) =>
    extrude(out, slot, [P(r0, -t), P(r1, -t), P(r1, t), P(r0, t)], y0, y1, color, { bottom });
  box(45.4, 54.6, 7.6, 'concrete', -3.2, y - 0.5, WALL);
  box(45, 55.1, 8.1, 'concrete', y - 0.5, y, ROOF, true);
  if (detail === 0) return;
  const F = wallFace(...outwardRing([P(54.6, -7.6), P(54.6, 7.6), P(45.4, 0)]).filter((p) => Math.hypot(...p) > 50));
  const front = F.P(7.6, 0, 1);
  const G = Math.hypot(front[0], front[2]) > 55 ? F : wallFace(P(54.6, 7.6), P(54.6, -7.6));
  const n = 8;
  if (detail === 1) {
    quad4(out, 'glass', G.P(0.5, y - 2.1, 0.12), G.P(14.7, y - 2.1, 0.12), G.P(14.7, y - 0.7, 0.12), G.P(0.5, y - 0.7, 0.12), GLASS);
    return;
  }
  for (let i = 0; i < n; i++) {
    const a = 0.4 + (i * 14.4) / n;
    quad4(out, 'glass', G.P(a + 0.12, y - 2.1, 0.06), G.P(a + 1.68, y - 2.1, 0.06), G.P(a + 1.68, y - 0.75, 0.06), G.P(a + 0.12, y - 0.75, 0.06), GLASS);
  }
  fbox(out, 'concrete', G, 0, 15.2, y - 2.45, y - 2.2, 0, 0.12, ROOF, { bottom: true });
}

/** The round pavilion under the lowest sphere and the ticket hall beside it. */
function pavilion(out, detail) {
  const sides = pick(detail, 8, 16, 32, 48);
  const [glass, eave, neck] = [11.7, 13.2, 6.9];
  lathe(out, 'glass', [0, 0], [[-1.2, glass, glass], [3.45, glass, glass]], sides, GLASS, { capTop: false });
  lathe(
    out,
    'concrete',
    [0, 0],
    detail === 0
      ? [[3.3, glass - 0.1, glass - 0.1], [3.3, eave, eave], [5, neck, neck]]
      : [[3.3, glass - 0.2, glass - 0.2], [3.3, eave, eave], [3.75, eave, eave], [4.95, neck + 0.5, neck + 0.5], [5.15, neck, neck], [5.15, neck - 0.9, neck - 0.9]],
    sides,
    ROOF,
    { capTop: false },
  );
  if (detail > 1) {
    lathe(out, 'concrete', [0, 0], [[-1.2, glass + 0.12, glass + 0.12], [0.35, glass + 0.12, glass + 0.12], [0.35, glass - 0.1, glass - 0.1]], sides, WALL, { capTop: false });
    const posts = detail === 3 ? 48 : 24;
    for (let i = 0; i < posts; i++) {
      const t = ((i + 0.5) / posts) * 2 * Math.PI,
        T = [Math.cos(t), Math.sin(t)];
      const [x, z] = [T[0] * (glass + 0.05), T[1] * (glass + 0.05)];
      beam(out, 'tube', [x, 0.3, z], [x, 3.4, z], 0.16, 0.16, LEG);
    }
  }
  // The hall: a bent bar with a glazed front under a thin roof.
  const hall = [[-5.7, -35.9], [12.1, -29.9], [14.7, -28], [34.6, -6.8], [26.6, -5.2], [13.1, -20], [-5.7, -26.1]];
  const roof = [[-7, -37.4], [12.6, -30.9], [15.5, -28.8], [36.6, -6.1], [26, -4], [12.5, -19], [-7, -25.2]];
  extrude(out, 'concrete', hall, -1.4, 3.7, WALL, { top: false });
  extrude(out, 'concrete', roof, 3.7, 4.4, ROOF, { bottom: true });
  if (detail === 0) return;
  const ring = outwardRing(hall);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 5) continue;
    if (detail === 1) {
      quad4(out, 'glass', F.P(0.3, 0.4, 0.12), F.P(F.length - 0.3, 0.4, 0.12), F.P(F.length - 0.3, 3.6, 0.12), F.P(0.3, 3.6, 0.12), GLASS);
      continue;
    }
    const n = Math.round(F.length / 2.4);
    for (let k = 0; k < n; k++) {
      const a = 0.25 + (k * (F.length - 0.5)) / n,
        b = a + (F.length - 0.5) / n;
      quad4(out, 'glass', F.P(a + 0.09, 0.45, 0.06), F.P(b - 0.09, 0.45, 0.06), F.P(b - 0.09, 3.55, 0.06), F.P(a + 0.09, 3.55, 0.06), GLASS);
    }
  }
}

function flag(out, detail) {
  if (detail === 0) return;
  const y = TOP[1] + R - 0.1;
  abox(out, 'tube', [-0.11, y, -0.11], [0.11, y + 5.4, 0.11], LEG);
  if (detail < 2) return;
  const colors = ['1c1c1c', 'f0c62c', 'c8202c'].map(rgb);
  for (let i = 0; i < 3; i++) {
    const a = [0.12 + i * 0.9, 0.1 * i],
      b = [1.02 + i * 0.9, 0.1 * (i + 1)];
    const p = [[a[0], y + 3.2, a[1]], [b[0], y + 3.1, b[1]], [b[0], y + 5.1, b[1]], [a[0], y + 5.2, a[1]]];
    quad4(out, 'flag', ...p, colors[i]);
    quad4(out, 'flag', ...p.slice().reverse(), colors[i]);
  }
}

function build(out, detail) {
  for (const c of [...CORNERS, CENTER]) ball(out, c, detail);
  for (let bits = 0; bits < 8; bits++) {
    tube(out, CORNERS[bits], CENTER, 1.65, detail);
    for (let k = 0; k < 3; k++)
      if (!(bits & (1 << k))) tube(out, CORNERS[bits], CORNERS[bits | (1 << k)], 1.5, detail);
  }
  const deg = Math.PI / 180;
  // Glazing: all round the top sphere, in pairs of fields on the supported ones, a band on the central one.
  for (let i = 0; i < 6; i++)
    panes(out, TOP, (i * 60 + 30) * deg, 24 * deg, 7, 7 * deg, 27 * deg, 2, detail);
  SUPPORTS.forEach((t, k) => {
    for (const a of detail ? [-98, -25, 25, 98] : [])
      panes(out, CORNERS[1 << k], t + a * deg, 20 * deg, 6, 3 * deg, 22 * deg, 2, detail);
    support(out, t, detail);
  });
  if (detail > 0)
    for (let i = 0; i < 6; i++)
      panes(out, CENTER, (i * 60 + 30) * deg, 15 * deg, 4, -6 * deg, 12 * deg, 2, detail);
  footing(out, SUPPORTS[0], 2.2, detail);
  footing(out, SUPPORTS[2], 4.2, detail);
  // The low plant room behind the south-east support.
  extrude(out, 'concrete', [[22, 49.4], [31.2, 44.1], [35.7, 52], [26.5, 57.3]], -1.4, 3.4, WALL, { topColor: ROOF });
  pavilion(out, detail);
  flag(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['steel', 'concrete', 'tube', 'glass', 'flag'],
  });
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
