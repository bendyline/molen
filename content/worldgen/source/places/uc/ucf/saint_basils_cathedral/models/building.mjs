/**
 * Saint Basil's Cathedral (the Cathedral of the Intercession on the Moat), Moscow, in its painted
 * state of the 2020s: nine churches on one raised podium. The central tent with its gold cupola stands
 * on four rings of semicircular gables; four tall octagonal churches stand on the axes and four round
 * ones on the diagonals; Saint Basil's own chapel, the painted gallery, two stair porches under green
 * tents and the bell tower complete the group. No two domes are alike, and each is drawn with its own
 * relief: gores, twisted gores, zigzag courses, studs, a net, scales.
 *
 * Frame (footprint.json): the central church stands at the origin, +X runs to the altar (east-north-
 * east), +Z to the river, so Red Square lies toward -Z and -X. Plan and body heights follow the mapped
 * building parts; dome outlines are read from the photographs in reference-observations.json. One
 * recipe draws three levels (1 district, 2 street, 3 closeup) and a short one the skyline.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  white: { slot: 'trim', graph: 'plaster_lime', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.7 },
  tile: { slot: 'roof', graph: 'tile_glazed', roughness: 0.55 },
  dome: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.55 },
  gold: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const BRICK = rgb('b9685a'),
  BRICK_DEEP = rgb('98503f'),
  WHITE = rgb('ece5d6'),
  PINK = rgb('d9a99a'),
  STONE = rgb('c9c0ad');
const TEAL = rgb('4f9c86'),
  GREEN = rgb('5b8d52'),
  TENT_GREEN = rgb('3f8a45'),
  TENT_DARK = rgb('46594c');
const GOLD = rgb('dba93f'),
  GILT = rgb('c79a35');
const DARK = rgb('2f2b2c'),
  PANE = rgb('39424c');
const D = {
  green: rgb('4f8a55'),
  cream: rgb('d3cbb0'),
  blue: rgb('2f74b8'),
  snow: rgb('e9e8e6'),
  red: rgb('c04a55'),
  crimson: rgb('b03a3a'),
  viridian: rgb('2f7a62'),
  yellow: rgb('dfaa35'),
  teal: rgb('2c7a80'),
  rose: rgb('a98478'),
};

const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;
const E8 = Math.PI / 8;

// ------------------------------------------------------------------------------------- vocabulary

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The facade standing `r` out from a centre in direction `a`. */
const side = (c, r, a) =>
  facade([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** An octagonal stack whose flats lie on the axes; radii are to the flats. */
const octa = (out, slot, c, layers, color, options = {}) =>
  lathe(
    out,
    slot,
    c,
    layers.map(([y, r]) => [y, r / Math.cos(E8), r / Math.cos(E8)]),
    8,
    color,
    { rotation: E8, ...options },
  );

const round = (out, slot, c, layers, sides, color, options = {}) =>
  lathe(out, slot, c, layers.map(([y, r]) => [y, r, r]), sides, color, options);

/** A quad turned to face away from the axis through c. */
function away(out, slot, c, p, color) {
  const [a, b, d] = [p[0], p[1], p[p.length - 1]];
  const u = b.map((v, i) => v - a[i]),
    w = d.map((v, i) => v - a[i]);
  const nx = u[1] * w[2] - u[2] * w[1],
    nz = u[0] * w[1] - u[1] * w[0];
  const mx = p.reduce((s, q) => s + q[0], 0) / p.length - c[0],
    mz = p.reduce((s, q) => s + q[2], 0) / p.length - c[1];
  const q = nx * mx + nz * mz >= 0 ? p : [...p].reverse();
  if (q.length === 3) tri(out, slot, ...q, color);
  else {
    // The two halves of a twisted quad are not in one plane.
    tri(out, slot, q[0], q[1], q[2], color);
    tri(out, slot, q[0], q[2], q[3], color);
  }
}

/** A raised strip between two points of a wall: a moulding up close, a flat line from farther off. */
function strip(out, slot, F, a, b, width, d, color, detail) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  const p = [
    [a[0] - u, a[1] - y],
    [b[0] - u, b[1] - y],
    [b[0] + u, b[1] + y],
    [a[0] + u, a[1] + y],
  ];
  quad4(out, slot, ...p.map(([x, h]) => F.P(x, h, d)), color);
  if (detail < 3) return;
  quad4(out, slot, F.P(...p[0], 0), F.P(...p[1], 0), F.P(...p[1], d), F.P(...p[0], d), color);
  quad4(out, slot, F.P(...p[2], 0), F.P(...p[3], 0), F.P(...p[3], d), F.P(...p[2], d), color);
}

/** Points of a round head from left to right; `peak` lifts it to an ogee. */
function head(half, rise, n, peak = 0) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI - (i / n) * Math.PI;
    const lift = peak * Math.pow(Math.max(0, 1 - Math.abs(Math.cos(a)) / 0.45), 1.5);
    return [half * Math.cos(a), rise * Math.sin(a) + lift];
  });
}

/** An arched pane with an optional white surround. */
function arched(out, F, u, low, half, spring, d, detail, options = {}) {
  const { color = PANE, slot = 'glass', rim = 0.14, frame = WHITE, frameSlot = 'white' } = options;
  const n = half < 0.3 ? pick(detail, 1, 2, 2, 4) : pick(detail, 1, 2, 3, 6);
  const o = [[-half, low], ...head(half, half, n).map(([x, y]) => [x, spring + y]), [half, low]];
  fan(out, slot, [...o].reverse().filter((p, i, l) => i === 0 || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]).map(([x, y]) => F.P(u + x, y, d)), color);
  if (detail < 2 || !rim) return;
  const k = (half + rim) / half;
  const w = [[-half * k, low], ...head(half * k, half * k, n).map(([x, y]) => [x, spring + y]), [half * k, low]];
  for (let i = 0; i + 1 < o.length; i++) {
    const at = (p, h) => F.P(u + p[0], p[1], h);
    if (Math.hypot(w[i + 1][0] - w[i][0], w[i + 1][1] - w[i][1]) < 1e-6) continue;
    if (Math.hypot(o[i + 1][0] - o[i][0], o[i + 1][1] - o[i][1]) < 1e-6) continue;
    quad4(out, frameSlot, at(w[i], d + 0.09), at(o[i], d + 0.09), at(o[i + 1], d + 0.09), at(w[i + 1], d + 0.09), frame);
    if (detail === 3 && half > 0.3)
      quad4(out, frameSlot, at(w[i], 0), at(w[i], d + 0.09), at(w[i + 1], d + 0.09), at(w[i + 1], 0), frame);
  }
}

/**
 * A kokoshnik: a semicircular gable standing on a cornice, its barrel roof running back into the
 * drum behind. `reach` is how far back that is.
 */
function kokoshnik(out, F, u, y, half, detail, options = {}) {
  const { rise = half, reach = 1.2, face = BRICK, faceSlot = 'brick', roof = TEAL, peak = 0, lip = 0.2, star = false, ring = true } = options;
  if (detail === 1) {
    // Far off: the rim's disc with the field on it.
    const pale = face === WHITE;
    fan(out, 'brick', [...head(half, rise, 4, peak)].reverse().map(([x, h]) => F.P(u + x, y + h, 0.02)), BRICK);
    if (pale) fan(out, 'white', [...head(half * 0.76, rise * 0.76, 2 + (half > 1.8), peak * 0.6)].reverse().map(([x, h]) => F.P(u + x, y + h, 0.12)), WHITE);
    return;
  }
  if (detail === 2) {
    const n = 4;
    const o = head(half, rise, n, peak),
      e = head(half - lip * 1.6, rise - lip * 1.6, n, peak * 0.6);
    const at = ([x, h], d) => F.P(u + x, y + h, d);
    const pale = face === WHITE;
    fan(out, faceSlot, [...(ring ? e : o)].reverse().map((p) => at(p, 0)), face);
    for (let i = 0; i < n; i++) {
      if (ring) quad4(out, pale ? 'brick' : 'white', at(o[i], 0), at(e[i], 0), at(e[i + 1], 0), at(o[i + 1], 0), pale ? BRICK : WHITE);
      quad4(out, 'roof', at(o[i], 0), at(o[i + 1], 0), at(o[i + 1], -reach), at(o[i], -reach), roof);
    }
    return;
  }
  const n = half > 1.6 ? 8 : 6;
  const outer = head(half, rise, n, peak),
    mid = head(half - lip, rise - lip, n, peak * 0.8),
    inner = head(half - lip * 1.75, rise - lip * 1.75, n, peak * 0.6);
  const at = ([x, h], d) => F.P(u + x, y + h, d);
  const sunk = -0.2;
  fan(out, faceSlot, [...inner].reverse().map((p) => at(p, sunk)), face);
  for (let i = 0; i < n; i++) {
    quad4(out, 'brick', at(outer[i], 0), at(mid[i], 0), at(mid[i + 1], 0), at(outer[i + 1], 0), BRICK);
    quad4(out, 'white', at(mid[i], 0), at(inner[i], sunk), at(inner[i + 1], sunk), at(mid[i + 1], 0), WHITE);
    quad4(out, 'roof', at(outer[i], 0), at(outer[i + 1], 0), at(outer[i + 1], -reach), at(outer[i], -reach), roof);
  }
  if (star) {
    const r = half * 0.24,
      m = rise * 0.42;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const p = (rad, b) => F.P(u + rad * Math.cos(b), y + m + rad * Math.sin(b), sunk + 0.06);
      tri(out, 'dome', p(r * 0.3, a - 0.4), p(r, a), p(r * 0.3, a + 0.4), DARK);
    }
  }
}

/** A small triangular gable with its two roof slopes. */
function gable(out, F, u, y, half, rise, reach, detail, color = BRICK, roof = TEAL) {
  tri(out, 'brick', F.P(u - half, y, 0), F.P(u + half, y, 0), F.P(u, y + rise, 0), color);
  quad4(out, 'roof', F.P(u + half + 0.08, y, 0.08), F.P(u + half + 0.08, y, -reach), F.P(u, y + rise + 0.1, -reach), F.P(u, y + rise + 0.1, 0.08), roof);
  quad4(out, 'roof', F.P(u - half - 0.08, y, -reach), F.P(u - half - 0.08, y, 0.08), F.P(u, y + rise + 0.1, 0.08), F.P(u, y + rise + 0.1, -reach), roof);
  if (detail < 3) return;
  for (const s of [-1, 1])
    strip(out, 'white', F, s < 0 ? [u - half + 0.12, y + 0.12] : [u, y + rise - 0.2], s < 0 ? [u, y + rise - 0.2] : [u + half - 0.12, y + 0.12], 0.1, 0.06, WHITE, 2);
}

/** A ring moved out by d at every corner. */
function grow(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n],
      b = ring[(i + 1) % n];
    const e = [p[0] - a[0], p[1] - a[1]],
      f = [b[0] - p[0], b[1] - p[1]];
    const le = Math.hypot(...e),
      lf = Math.hypot(...f);
    const n1 = [-e[1] / le, e[0] / le],
      n2 = [-f[1] / lf, f[0] / lf];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** The same drawing, turned by `angle` about a point and moved there. */
function moved(out, [x, z], angle) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (p) => [x + p[0] * c - p[2] * s, p[1], z + p[0] * s + p[2] * c];
  const turn = (n) => [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c];
  const plan = (p) => [x + p[0] * c - p[1] * s, z + p[0] * s + p[1] * c];
  return {
    addTriangle: (slot, ref, p, n, uv, color) => out.addTriangle(slot, ref, p.map(at), turn(n), uv, color),
    addQuad: (slot, ref, p, n, uv, color) => out.addQuad(slot, ref, p.map(at), turn(n), uv, color),
    addConvexPolygon: (slot, ref, p, n, uv, color) => out.addConvexPolygon(slot, ref, p.map(at), turn(n), uv, color),
    addCap: (slot, ref, p, holes, h, n, uv, color) => out.addCap(slot, ref, p.map(plan), holes.map((r) => r.map(plan)), h, n, uv, color),
  };
}

// ------------------------------------------------------------------------------------------ domes

// Height above the cornice and radius of the onion, for a dome 4.9 m in radius whose ball stands
// 11.5 m above its cornice; every dome of the group has nearly this outline.
const ONION = [
  [0, 0.72],
  [0.5, 0.84],
  [1.2, 0.93],
  [2.1, 0.99],
  [3, 1],
  [4, 0.955],
  [5, 0.85],
  [6, 0.675],
  [6.8, 0.51],
  [7.6, 0.35],
  [8.3, 0.23],
  [9, 0.14],
  [9.8, 0.085],
];

function radiusAt(h) {
  for (let i = 0; i + 1 < ONION.length; i++) {
    const [a, r] = ONION[i],
      [b, s] = ONION[i + 1];
    if (h > b && i + 2 < ONION.length) continue;
    const t = (h - a) / (b - a);
    // A cubic through the neighbours keeps the outline round at any number of courses.
    const p = ONION[Math.max(0, i - 1)],
      q = ONION[Math.min(ONION.length - 1, i + 2)];
    const m = ((s - p[1]) / (b - p[0])) * (b - a),
      n = ((q[1] - r) / (q[0] - a)) * (b - a);
    return (2 * Math.pow(t, 3) - 3 * t ** 2 + 1) * r + (Math.pow(t, 3) - 2 * t ** 2 + t) * m + (-2 * Math.pow(t, 3) + 3 * t ** 2) * s + (Math.pow(t, 3) - t ** 2) * n;
  }
  return ONION.at(-1)[1];
}

/** Course heights with the arc between two of them `step` of the radius there, so cells keep shape. */
function courses(step, { from = 0, to = 8.4, least = 0.18 } = {}) {
  const list = [from];
  for (let h = from; h < to; ) {
    const r = radiusAt(h) * 4.9,
      want = Math.max(least, step * r);
    let s = 0,
      p = [h, r];
    while (s < want && p[0] < to) {
      const g = p[0] + 0.02,
        q = [g, radiusAt(g) * 4.9];
      s += Math.hypot(q[0] - p[0], q[1] - p[1]);
      p = q;
    }
    h = p[0];
    list.push(Math.min(h, to));
  }
  return list;
}

/** One of the group's domes: its place, cornice height, scale and the point function of its skin. */
function onion(c, y, k, R) {
  const at = (a, h, lift = 0) => {
    const r = radiusAt(h) * R + lift;
    return [c[0] + r * Math.cos(a), y + h * k, c[1] + r * Math.sin(a)];
  };
  return { c, y, k, R, at };
}

/** An octahedron: a bead, a boss or a far-off ball. */
function bead(out, [x, y, z], r, h, color) {
  const p = [[x + r, y, z], [x, y, z + r], [x - r, y, z], [x, y, z - r]];
  for (let i = 0; i < 4; i++) {
    tri(out, 'gold', p[(i + 1) % 4], p[i], [x, y + h * 0.5, z], color);
    tri(out, 'gold', p[i], p[(i + 1) % 4], [x, y - h, z], color);
  }
}

function crown(out, dome, detail, cap, tall = 3.9 * Math.pow(dome.k, 0.6)) {
  const { c, y, k, R } = dome;
  const s = 10;
  const Y = (h) => y + h * k;
  if (detail < 3) {
    const b = 0.1 * R,
      m = Y(11.4);
    round(out, 'dome', c, detail === 1 ? [[Y(8.35), radiusAt(8.35) * R], [Y(10.2), R * 0.08]] : [[Y(8.35), radiusAt(8.35) * R], [Y(9.1), R * 0.14], [Y(9.8), R * 0.08]], detail + 3, cap, { capTop: false });
    bead(out, [c[0], m, c[1]], b, (m - Y(10.1)) , GOLD);
    cross(out, c, m, tall, 1);
    return;
  }
  round(out, 'dome', c, [[Y(8.35), radiusAt(8.35) * R * 1.03], [Y(9), R * 0.14], [Y(9.8), R * 0.085]], s, cap, { capTop: false });
  round(out, 'gold', c, [[Y(9.8), R * 0.095], [Y(11.1), Math.max(0.07, R * 0.03)]], s, GOLD);
  const b = 0.095 * R;
  const m = Y(11.5);
  round(out, 'gold', c, [[m - b, 0], [m - b * 0.7, b * 0.7], [m, b], [m + b * 0.7, b * 0.7], [m + b, 0]], s, GOLD);
  cross(out, c, m + b * 0.8, tall, detail);
}

/** The gilded cross; its bar runs north and south as on every Orthodox church. */
function cross(out, [x, z], y, h, detail) {
  const w = Math.max(0.12, h * 0.036);
  const F = facade([x + w / 2, z], [0, -1]);
  const box = (u0, u1, a, b) => fbox(out, 'gold', F, u0, u1, a, b, -w, 0, GOLD, { bottom: detail > 1 });
  box(-w / 2, w / 2, y, y + h);
  box(-h * 0.19, h * 0.19, y + h * 0.76, y + h * 0.76 + w);
  if (detail > 1) box(-h * 0.09, h * 0.09, y + h * 0.88, y + h * 0.88 + w);
}

/** Bulging gores in two colours, straight or twisted as they rise. */
function gores(out, dome, detail, { n, twist = 0, colors, bulge = 0.055, ribs = 3 }) {
  const { c, at, R } = dome;
  const count = pick(detail, 12, 10, Math.min(24, n), n);
  const m = pick(detail, 1, 1, 1, ribs);
  const levels = pick(detail, 4, 4, 5, 12);
  const h = Array.from({ length: levels + 1 }, (_, j) => 8.4 * Math.pow(j / levels, 0.92));
  const turn = (y) => twist * Math.pow(y / 8.4, 1.15);
  for (let i = 0; i < count; i++)
    for (let j = 0; j < levels; j++)
      for (let q = 0; q < m; q++) {
        const p = (u, y) => at(((i + u) / count) * TAU + turn(y), y, bulge * R * radiusAt(y) * Math.pow(Math.sin(Math.PI * u), 0.8));
        away(out, 'dome', c, [p(q / m, h[j]), p((q + 1) / m, h[j]), p((q + 1) / m, h[j + 1]), p(q / m, h[j + 1])], colors[i % colors.length]);
      }
}

/** Courses of zigzag ribbons, each standing a little over the one below it. */
function zigzag(out, dome, detail, { teeth, colors }) {
  const { c, at } = dome;
  const n = pick(detail, 6, 6, 12, 28);
  const list = courses(pick(detail, 0.4, 0.36, 0.26, 0.128), { least: pick(detail, 1, 1.7, 0.85, 0.36) });
  const amp = (h) => pick(detail, 0, 0.2, 0.26, 0.24) * Math.pow(Math.max(0, 1 - h / 8.2), 0.8);
  const wave = (i, h, out0) => at((i / (2 * n)) * TAU, Math.max(0, h + (i % 2 ? amp(h) : -amp(h)) * (h > 0 && h < 8.4 ? 1 : 0)), out0);
  for (let j = 0; j + 1 < list.length; j++) {
    const color = colors[j % 2];
    const lift = detail === 3 && list[j] < 5.6 ? 0.1 : 0;
    for (let i = 0; i < 2 * n; i++) {
      const a = wave(i, list[j], lift),
        b = wave(i + 1, list[j], lift),
        d = wave(i + 1, list[j + 1], 0.01),
        e = wave(i, list[j + 1], 0.01);
      away(out, 'dome', c, [a, b, d, e], color);
      if (lift && j > 0) away(out, 'dome', c, [wave(i, list[j], 0.01), wave(i + 1, list[j], 0.01), b, a], color);
    }
  }
}

/** Rows of four-sided studs, every row half a stud on from the last. */
function studs(out, dome, detail, { n, colors, spike }) {
  const { c, at } = dome;
  const count = pick(detail, 8, 7, 12, n);
  const list = courses((TAU / count) * 0.56, { from: 0.1, to: 8.4 });
  for (let j = 0; j + 1 < list.length; j++) {
    const lo = list[j],
      hi = list[Math.min(list.length - 1, j + 2)],
      mid = list[j + 1];
    const color = colors[j % colors.length];
    for (let i = 0; i < count; i++) {
      const a = ((i + (j % 2) / 2) / count) * TAU,
        w = (TAU / count) * 0.5;
      // Diamonds: left, bottom, right, top round one apex, so the rows interlock without gaps.
      const p = [at(a - w, mid), at(a, lo), at(a + w, mid), at(a, hi)];
      if (j === 0) away(out, 'dome', c, [at(a, lo), at(a + 2 * w, lo), at(a + w, mid)], colors[1]);
      if (detail < 3) {
        away(out, 'dome', c, hi > mid ? p : p.slice(0, 3), color);
        continue;
      }
      const top = at(a, mid, spike * (radiusAt(mid) * 0.75 + 0.25));
      for (let q = 0; q < 4; q++) {
        if (hi <= mid && q > 1) break;
        away(out, 'dome', c, [p[q], p[(q + 1) % 4], top], color);
      }
      if (hi <= mid) away(out, 'dome', c, [p[0], top, p[2]], color);
    }
  }
}

/** A raised net with a stud in every mesh. */
function net(out, dome, detail, { n, mesh, line }) {
  const { c, at } = dome;
  const count = pick(detail, 8, 7, 10, n);
  const list = courses((TAU / count) * 0.72, { from: 0.05, to: 8.4 });
  const w = TAU / count / 2;
  for (let j = 0; j + 1 < list.length; j++) {
    const lo = list[j],
      mid = list[j + 1],
      hi = list[Math.min(list.length - 1, j + 2)];
    for (let i = 0; i < count; i++) {
      const a = ((i + (j % 2) / 2) / count) * TAU;
      const rim = [at(a - w, mid), at(a, lo), at(a + w, mid), at(a, hi)];
      if (j === 0) away(out, 'dome', c, [at(a, lo), at(a + 2 * w, lo), at(a + w, mid)], line);
      if (detail < 2) {
        away(out, 'dome', c, hi > mid ? rim : rim.slice(0, 3), j % 2 ? line : mesh);
        continue;
      }
      if (detail === 2) {
        const f = 0.7;
        const plate = [at(a - w * f, mid, 0.06), at(a, mid - (mid - lo) * f, 0.06), at(a + w * f, mid, 0.06), at(a, mid + (hi - mid) * f, 0.06)];
        away(out, 'dome', c, hi > mid ? rim : rim.slice(0, 3), line);
        away(out, 'dome', c, hi > mid ? plate : plate.slice(0, 3), mesh);
        continue;
      }
      const f = 0.76;
      const inner = [at(a - w * f, mid), at(a, mid - (mid - lo) * f), at(a + w * f, mid), at(a, mid + (hi - mid) * f)];
      const up = [at(a - w, mid, 0.07), at(a, lo, 0.07), at(a + w, mid, 0.07), at(a, hi, 0.07)];
      const apex = at(a, mid, 0.28 * radiusAt(mid));
      const last = hi <= mid ? 2 : 4;
      for (let q = 0; q < last; q++) {
        away(out, 'dome', c, [up[q], up[(q + 1) % 4], inner[(q + 1) % 4], inner[q]], line);
        away(out, 'dome', c, [inner[q], inner[(q + 1) % 4], apex], mesh);
      }
    }
  }
}

/** Overlapping lozenge plates whose colours run in spirals. */
function scales(out, dome, detail, { n, colors }) {
  const { c, at } = dome;
  const count = pick(detail, 8, 7, 13, n);
  const list = courses((TAU / count) * 0.6, { from: 0.05, to: 8.4 });
  const w = TAU / count / 2;
  for (let j = 0; j + 1 < list.length; j++) {
    const lo = list[j],
      mid = list[j + 1],
      hi = list[Math.min(list.length - 1, j + 2)];
    for (let i = 0; i < count; i++) {
      const a = ((i + (j % 2) / 2) / count) * TAU;
      const color = colors[(((i - Math.floor(j / 2)) % 2) + 2) % 2];
      const lift = detail === 3 ? 0.09 * radiusAt(lo) : 0;
      const p = [at(a - w, mid, lift / 2), at(a, lo, lift), at(a + w, mid, lift / 2), at(a, hi)];
      if (j === 0) away(out, 'dome', c, [at(a, lo), at(a + 2 * w, lo), at(a + w, mid)], colors[(i + 1) % 2]);
      away(out, 'dome', c, hi > mid ? p : p.slice(0, 3), color);
    }
  }
}

/** Saint Basil's own dome: green gores between pale tubes, set with red studs. */
function basil(out, dome, detail) {
  const { c, at, R } = dome;
  const n = pick(detail, 6, 6, 9, 16);
  const levels = pick(detail, 4, 3, 5, 11);
  const h = Array.from({ length: levels + 1 }, (_, j) => (8.4 * j) / levels);
  const turn = (y) => -0.5 * Math.pow(y / 8.4, 1.3);
  for (let i = 0; i < n; i++) {
    const at0 = (u, y, l = 0) => at(((i + u) / n) * TAU + turn(y), y, l * R * radiusAt(y));
    for (let j = 0; j < levels; j++) {
      const row = (u, U, l, L, color) => away(out, 'dome', c, [at0(u, h[j], l), at0(U, h[j], L), at0(U, h[j + 1], L), at0(u, h[j + 1], l)], color);
      row(0.3, 1, 0, 0, D.green);
      if (detail === 3) {
        row(0, 0.15, 0, 0.055, D.cream);
        row(0.15, 0.3, 0.055, 0, D.cream);
      } else row(0, 0.3, 0, 0, D.cream);
    }
    if (detail < 3) continue;
    const rows = [1.1, 2.6, 4.1, 5.3, 6.3];
    for (let q = i % 2; q < rows.length; q += 1) {
      const y = rows[q] + (i % 2 ? 0.55 : 0);
      const b = 0.42 * radiusAt(y) + 0.12,
        w = 0.19;
      const p = [at0(0.65 - w, y), at0(0.65, y - b), at0(0.65 + w, y), at0(0.65, y + b)];
      const apex = at0(0.65, y, 0.11);
      for (let s = 0; s < 4; s++) away(out, 'dome', c, [p[s], p[(s + 1) % 4], apex], D.crimson);
    }
  }
}

/** The gilded openwork hanging under a dome's edge, and the ledge it hangs from. */
function skirt(out, c, y, r, sides, detail, rotation) {
  const list = (a) => a.map(([h, q]) => [h, q / Math.cos(Math.PI / sides), q / Math.cos(Math.PI / sides)]);
  if (detail === 1) {
    lathe(out, 'gold', c, list([[y - 0.55, r], [y, r + 0.12]]), sides, GILT, { rotation });
    return;
  }
  if (detail === 2) {
    lathe(out, 'gold', c, list([[y - 0.7, r - 0.2], [y - 0.4, r + 0.1], [y, r + 0.16]]), sides, GILT, { rotation });
    return;
  }
  lathe(out, 'white', c, list([[y - 0.95, r - 0.35], [y - 0.62, r - 0.05], [y - 0.5, r - 0.05]]), sides, WHITE, { rotation, capTop: false });
  lathe(out, 'gold', c, list([[y - 0.5, r + 0.06], [y - 0.02, r + 0.16], [y, r + 0.16]]), sides, GILT, { rotation, capBottom: true });
}

// ------------------------------------------------------------------------ the four tall churches

const TALL = {
  south: { c: [0.25, 14.05], dome: 27, k: 1, R: 4.85, arrow: 2 },
  east: { c: [14.6, 0.1], dome: 27, k: 1, R: 4.9, arrow: 1 },
  north: { c: [0.75, -13.5], dome: 27, k: 0.92, R: 4.4, arrow: 1 },
  west: { c: [-14.5, 0], dome: 29, k: 0.76, R: 3.95, arrow: 0 },
};

function tall(out, name, detail) {
  const { c, dome, k, R, arrow } = TALL[name];
  const west = name === 'west';
  const r = west ? 3.7 : 3.95;
  const eave = west ? 20 : 19;
  const drum = west ? 2.85 : 3.15;
  const faces = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  if (detail === 1) {
    octa(out, 'brick', c, [[12.4, r], [eave - 0.3, r + 0.2]], BRICK, { capTop: false });
    octa(out, 'white', c, [[eave - 0.3, r + 0.2], [eave + 0.45, r + 0.62]], WHITE, { capTop: false });
    octa(out, 'roof', c, [[eave + 0.45, r + 0.62], [eave + 1.7, drum]], TEAL, { capTop: false });
    octa(out, 'brick', c, [[eave + 1.7, drum], [dome - 0.5, drum + 0.1]], BRICK, { capTop: false });
  } else {
  octa(out, 'brick', c, [[11.5, r], [eave - 0.9, r]], BRICK, { capTop: false });
  // The flaring brick arcade of the western church and the plainer cornices of the others.
  octa(out, 'brick', c, west ? [[eave - 2.2, r + 0.02], [eave - 0.5, r + 0.5]] : [[eave - 0.9, r], [eave - 0.3, r + 0.3]], BRICK, { capTop: false });
  octa(out, 'white', c, [[eave - (west ? 0.5 : 0.3), r + (west ? 0.5 : 0.3)], [eave + 0.25, r + 0.62], [eave + 0.45, r + 0.62]], WHITE, { capTop: false });
  octa(out, 'roof', c, [[eave + 0.45, r + 0.62], [eave + 1.5, drum]], TEAL, { capTop: false });
  octa(out, 'brick', c, [[eave + 0.4, drum], [dome - 0.6, drum]], BRICK, { capTop: false });
  }
  const high = eave + 0.45;
  for (const a of faces) {
    const F = side(c, r, a),
      half = r * Math.tan(E8);
    const base = 13.1,
      tip = west ? eave - 2.6 : eave - 1.3;
    if (detail === 1) {
      tri(out, 'white', F.P(-half * 0.85, base, 0.12), F.P(half * 0.85, base, 0.12), F.P(0, tip, 0.12), WHITE);
      tri(out, 'brick', F.P(-half * 0.6, base, 0.24), F.P(half * 0.6, base, 0.24), F.P(0, tip - 1.4, 0.24), BRICK);
    } else {
      // The arrow: two long white mouldings leaning together over a window.
      const w = 0.18;
      const foot = half * (arrow === 0 ? 0.72 : 0.82);
      for (const s of [-1, 1])
        strip(out, 'white', F, [s * foot, base], [s * 0.04, tip], w, 0.09, WHITE, detail);
      arched(out, F, 0, base + 0.15, 0.3, base + 2.1, 0.06, 2, { rim: detail > 2 ? 0.14 : 0, color: Math.round(a / (Math.PI / 4)) % 2 ? WHITE : PANE, slot: Math.round(a / (Math.PI / 4)) % 2 ? 'white' : 'glass' });
    }
    if (detail > 1) {
      if (arrow === 0) flat(out, 'white', F, half - 0.55, half - 0.02, 15, tip + 0.1, 0.07, WHITE);
      if (arrow === 0) flat(out, 'white', F, -half + 0.02, -half + 0.55, 15, tip + 0.1, 0.07, WHITE);
      for (const s of arrow ? [-1, 1] : [])
        for (const u of detail === 2 ? [0.2] : arrow === 2 ? [0.12, 0.42, 0.72] : [0.12, 0.5])
          strip(out, 'white', F, [s * (half - u), base + 1.1 + u * 5], [s * (half - u), tip], 0.13, 0.07, WHITE, detail);
      strip(out, 'white', F, [-half, tip + 0.18], [half, tip + 0.18], 0.16, 0.08, WHITE, detail);
      if (name === 'south' && detail > 2)
        for (const u of [-1.05, -0.35, 0.35, 1.05]) {
          strip(out, 'white', F, [u, tip + 0.42], [u, tip + 0.9], 0.13, 0.05, WHITE, 2);
          strip(out, 'white', F, [u - 0.22, tip + 0.66], [u + 0.22, tip + 0.66], 0.13, 0.06, WHITE, 2);
        }
      if (west && detail === 3) {
        const G = side(c, r + 0.3, a);
        for (let q = -1; q <= 1; q++) arched(out, G, q * 0.98, eave - 1.9, 0.32, eave - 1.15, 0.06, 2, { color: BRICK_DEEP, slot: 'brick', rim: 0.1, frame: BRICK, frameSlot: 'brick' });
      }
    }
    // One great kokoshnik on every face.
    const G = side(c, r + (detail === 1 ? 0.62 : west ? 0.28 : 0.12), a);
    const white = name === 'east' || west;
    kokoshnik(out, G, 0, high, half + 0.02, detail, {
      rise: west ? 1.95 : 1.8,
      reach: 1.35,
      face: white ? WHITE : BRICK,
      faceSlot: white ? 'white' : 'brick',
    });
    if (west && detail === 3) {
      // The western gables are set with small dark roundels round an eye.
      for (let q = 1; q < 10; q++) {
        const t = Math.PI - (q / 10) * Math.PI;
        const u = 1.02 * Math.cos(t),
          y = high + 1.28 * Math.sin(t);
        flat(out, 'glass', G, u - 0.06, u + 0.06, y - 0.06, y + 0.06, -0.16, DARK);
      }
      arched(out, G, 0, high + 0.32, 0.26, high + 0.42, -0.17, 2, { rim: 0 });
    }
    // Upper row: ogee gables on the western church, steep triangles on the rest.
    if (detail > 1) {
      const H = side(c, drum + 0.55, a + E8);
      if (west) kokoshnik(out, H, 0, high + 1.55, 0.72, detail, { rise: 0.75, reach: 0.8, peak: 0.45, lip: 0.14 });
      else gable(out, H, 0, high + 1.35, 0.85, 1.9, 0.75, detail);
    }
    // Slit windows and the ornament under the cornice of the drum.
    const W = side(c, drum, a);
    const low = high + (west ? 3 : 2.9);
    if (detail === 2) flat(out, 'white', W, -0.36, 0.36, low, low + 2.05, 0.06, WHITE);
    if (detail > 1) arched(out, W, 0, low, 0.18, low + 1.75, detail === 2 ? 0.12 : 0.05, 2, { rim: detail === 2 ? 0 : 0.16 });
    if (detail < 2) continue;
    const wide = drum * Math.tan(E8);
    for (const s of [-1, 1]) if (detail === 3) strip(out, 'white', W, [s * (wide - 0.12), low - 0.6], [s * (wide - 0.12), low + 1.9], 0.12, 0.06, WHITE, 2);
    strip(out, 'white', W, [-wide, low + 2.12], [wide, low + 2.12], 0.14, 0.07, WHITE, detail);
    for (const u of west ? [-0.9, -0.3, 0.3, 0.9] : [-0.62, 0.62]) {
      const y = dome - 1.55,
        h = west ? 0.16 : 0.3;
      if (west) flat(out, 'white', W, u - 0.2, u + 0.2, y - 0.2, y + 0.2, 0.05, WHITE);
      if (west && detail === 3) flat(out, 'glass', W, u - 0.09, u + 0.09, y - 0.09, y + 0.09, 0.1, DARK);
      if (!west) fan(out, 'white', [W.P(u - 0.52, y, 0.05), W.P(u, y - h, 0.05), W.P(u + 0.52, y, 0.05), W.P(u, y + h, 0.05)], name === 'south' ? WHITE : BRICK_DEEP);
    }
  }
  skirt(out, c, dome, drum + 0.35, 8, detail, E8);
  const d = onion(c, dome, k, R);
  if (name === 'south') zigzag(out, d, detail, { colors: [D.red, D.snow] });
  else if (name === 'east') gores(out, d, detail, { n: 24, twist: -1.75, colors: [D.green, D.cream] });
  else if (name === 'north') gores(out, d, detail, { n: 24, twist: 0.12, colors: [D.blue, D.snow] });
  else {
    studs(out, d, detail, { n: 18, colors: [D.viridian, D.crimson], spike: 0.42 });
  }
  crown(out, d, detail, { south: D.red, east: D.green, north: D.blue, west: D.viridian }[name]);
}

// ------------------------------------------------------------------------- the four round churches

const SMALL = {
  southwest: { c: [-8.3, 7.5], k: 0.65, R: 3.4 },
  northwest: { c: [-8.3, -7.4], k: 0.65, R: 3.4 },
  northeast: { c: [8.8, -7.4], k: 0.55, R: 2.8 },
  southeast: { c: [8.8, 7.5], k: 0.55, R: 2.8 },
};

function small(out, name, detail) {
  const { c, k, R } = SMALL[name];
  const roof = name === 'southeast' ? GREEN : TEAL;
  const y = 12.4;
  const sides = pick(detail, 6, 7, 10, 18);
  const rot = E8;
  // Three rows of eight gables stepping in to the drum, on a rounded green cone.
  round(out, 'roof', c, detail === 1 ? [[y, 3.5], [y + 3.3, 2.9], [y + 5.2, 2.35]] : [[y, 3.55], [y + 1.7, 3.3], [y + 3.3, 2.95], [y + 4.6, 2.55], [y + 5.2, 2.35]], pick(detail, 6, 7, 8, 16), roof, { rotation: rot, capTop: false });
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 8; i++) {
      if (detail === 1 && row !== 1) continue;
      const a = ((i + (row % 2) / 2) / 8) * TAU;
      const F = side(c, [3.62, 3.35, 2.98][row] + (detail === 1 ? 0.12 : 0), a);
      kokoshnik(out, F, 0, y + [0.05, 1.7, 3.25][row], [1.42, 1.28, 1.12][row], detail === 1 ? 1 : detail, { rise: [1.45, 1.35, 1.15][row], reach: 1.05, roof, lip: 0.16, ring: row < 1 });
      if (row === 0 && i % 2 === 0 && detail > 1) arched(out, F, 0, y + 0.1, 0.22, y + 0.75, 0.02, 2, { rim: detail > 2 ? 0.12 : 0 });
    }
  round(out, 'brick', c, [[y + 4.9, 2.32], [21.2, 2.32]], sides, BRICK, { capTop: false, rotation: rot });
  if (detail > 1)
    for (const [a, b] of detail > 2 ? [[17.55, 17.85], [18.05, 18.2], [20.75, 20.95]] : [[17.6, 18.1]])
      round(out, 'white', c, [[a, 2.42], [b, 2.42]], sides, WHITE, { capBottom: detail > 2, capTop: detail > 2, rotation: rot });
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const F = side(c, 2.32, (i / 8) * TAU);
      if (detail === 2) flat(out, 'white', F, -0.32, 0.32, 18.5, 20.3, 0.06, WHITE);
      arched(out, F, 0, 18.5, 0.16, 20, detail === 2 ? 0.12 : 0.05, 2, { rim: detail === 2 ? 0 : 0.13 });
    }
  skirt(out, c, 22, 2.55, sides, detail, rot);
  const d = onion(c, 22, k, R);
  if (name === 'southwest') {
    studs(out, d, detail, { n: 24, colors: [D.yellow, D.viridian], spike: 0.36 });
  } else if (name === 'northwest') net(out, d, detail, { n: 14, mesh: D.yellow, line: D.viridian });
  else if (name === 'northeast') scales(out, d, detail, { n: 26, colors: [D.teal, D.rose] });
  else gores(out, d, detail, { n: 32, twist: 1.7, colors: [D.green, D.cream], bulge: 0.03, ribs: 2 });
  crown(out, d, detail, { southwest: D.viridian, northwest: D.viridian, northeast: D.teal, southeast: D.green }[name]);
}

// ---------------------------------------------------------------------------- the central church

/** Eight points at R and eight at r between them: the plan of the star-shaped upper octagon. */
const star = (R, r) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = E8 + (i / 16) * TAU,
      q = i % 2 ? r : R;
    return [q * Math.cos(a), q * Math.sin(a)];
  });

function central(out, detail) {
  const c = [0, 0];
  const faces = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  const lids = detail > 1;
  octa(out, 'brick', c, [[12, 7.7], [16.6, 7.7]], BRICK, { capTop: false });
  octa(out, 'roof', c, [[16.6, 7.95], [18, 6.85]], TEAL, { capTop: false, capBottom: lids });
  octa(out, 'brick', c, [[17.6, 6.88], [21.7, 6.88]], BRICK, { capTop: false });
  octa(out, 'white', c, lids ? [[21.7, 6.9], [22, 7.15], [22.2, 7.15]] : [[21.7, 6.9], [22.2, 7.15]], WHITE, { capTop: false });
  octa(out, 'roof', c, [[22.2, 7.15], [22.6, 6.35]], TEAL, { capTop: false });
  octa(out, 'brick', c, [[22.4, 6.35], [28.5, 6.35]], BRICK, { capTop: false });
  if (lids) octa(out, 'brick', c, [[28.5, 6.35], [29, 6.75]], BRICK_DEEP, { capTop: false });
  octa(out, 'white', c, lids ? [[29, 6.8], [29.5, 7.05], [29.75, 7.05]] : [[28.5, 6.4], [29.75, 7.05]], WHITE, { capTop: false });
  octa(out, 'roof', c, lids ? [[29.75, 7.05], [30, 6], [33, 5.2], [35.6, 4.6]] : [[29.75, 7.05], [35.6, 4.6]], TEAL, { capTop: false });
  for (const [i, a] of faces.entries()) {
    // Loggia, its three little gables, and the small square lights over them.
    const L = side(c, 7.7, a);
    for (const u of detail > 1 ? [-2.05, 0, 2.05] : [])
      arched(out, L, u, 12.9, 0.68, 15.1, 0.05, detail, { color: DARK, rim: detail > 2 ? 0.14 : 0 });
    const G = side(c, 7.78, a);
    for (const u of detail > 1 ? [-2.05, 0, 2.05] : [0]) gable(out, G, u, 16.6, detail > 1 ? 0.95 : 2.4, detail > 1 ? 1.3 : 1.5, 1.2, detail);
    const S = side(c, 6.88, a);
    if (detail > 1)
      for (const u of [-1.5, 1.5]) {
        flat(out, 'white', S, u - 0.36, u + 0.36, 19.1, 19.85, 0.06, WHITE);
        flat(out, 'glass', S, u - 0.17, u + 0.17, 19.28, 19.67, 0.12, DARK);
        if (detail === 3) for (const s of [-1, 1]) strip(out, 'brick', S, [u + s * 0.6, 19.9], [u, 21.4], 0.14, 0.1, BRICK_DEEP, 3);
      }
    // The tall octagon: a gabled window, blind lozenges and a corner column of white and red rolls.
    const T = side(c, 6.35, a);
    if (detail > 0) {
      arched(out, T, 0, 23.2, 0.42, 25.2, 0.06, detail, { rim: 0.2 });
      if (detail > 1) for (const s of [-1, 1]) strip(out, 'white', T, [s * 0.95, 25.5], [0, 27], 0.16, 0.14, WHITE, detail);
      for (const u of detail > 1 ? [-1.75, -0.58, 0.58, 1.75] : [])
        fan(out, 'brick', [T.P(u - 0.42, 27.5, 0.06), T.P(u, 27.05, 0.06), T.P(u + 0.42, 27.5, 0.06), T.P(u, 27.95, 0.06)], BRICK_DEEP);
      const q = a + E8,
        R = 6.35 / Math.cos(E8);
      const at = [R * Math.cos(q), R * Math.sin(q)];
      const s = pick(detail, 4, 4, 4, 6);
      const rolls = detail === 3 ? 5 : 3,
        step = 5.9 / rolls;
      for (let j = 0; j < (detail > 1 ? rolls : 0); j++) {
        const y = 22.4 + j * step;
        const e = 0.42;
        round(out, 'white', at, detail === 3 ? [[y, e], [y + step * 0.16, 0.6], [y + step * 0.44, 0.6], [y + step * 0.58, e]] : [[y, 0.52], [y + step * 0.56, 0.52]], s, WHITE, { capTop: false });
        round(out, 'brick', at, [[y + step * 0.56, e], [y + step, e]], s, BRICK, { capTop: false });
      }
    }
    if (detail === 3)
      for (let q = -4; q <= 4; q++) {
        const M = side(c, 6.5, a);
        flat(out, 'glass', M, q * 0.6 - 0.14, q * 0.6 + 0.14, 28.45, 28.95, 0.13, DARK);
      }
    // Four rings of kokoshniks, every ring turned half a face from the last.
    for (const [row, y, r, half, rise] of [
      [0, 29.75, 6.55, 2.5, 2.35],
      [1, 31.5, 6.1, 2.25, 2.15],
      [2, 33.2, 5.5, 2.0, 1.95],
      [3, 34.8, 4.95, 1.75, 1.7],
    ]) {
      if (detail === 1 && row % 2) continue;
      const F = side(c, r + (detail === 1 ? 0.45 : 0), a + (row % 2) * E8);
      kokoshnik(out, F, 0, y, half, detail, { rise, reach: 1.5, face: WHITE, faceSlot: 'white', star: true, lip: 0.36 });
    }
    // The last row under the star octagon: a pair of narrow gables on every face.
    if (detail > 1)
      for (const s of [-1, 1]) {
        const F = side(c, 4.72, a);
        kokoshnik(out, F, s * 0.95, 36.2, 0.72, detail === 2 ? 1 : detail, { rise: 0.72, reach: 0.9, peak: 0.35, face: WHITE, faceSlot: 'white', lip: 0.17 });
        fbox(out, 'brick', F, s * 0.95 - 0.72, s * 0.95 + 0.72, 35, 36.22, -0.8, 0, BRICK);
      }
  }
  // Star octagon and its broken cornice.
  if (detail === 1) {
    octa(out, 'brick', c, [[35, 4.5], [39.3, 4.4]], BRICK, { capTop: false });
    octa(out, 'white', c, [[39.3, 4.9], [40.3, 5.1]], WHITE, { capBottom: true });
  } else {
    extrude(out, 'brick', star(5, 4.2), 34.5, 39.3, BRICK, { top: false });
    if (detail > 2) {
      extrude(out, 'white', star(5.35, 4.5), 38.6, 38.85, WHITE, { bottom: true });
      extrude(out, 'white', star(5.45, 4.55), 39.3, 39.75, WHITE, { bottom: true });
    }
    extrude(out, 'white', star(5.85, 4.85), detail > 2 ? 39.75 : 39.3, 40.1, WHITE, { bottom: true, top: false });
    extrude(out, 'roof', star(5.95, 4.95), 40.1, 40.3, TEAL, { bottom: detail > 2 });
  }
  // The crown of little gables round the foot of the tent.
  for (const a of detail > 0 ? faces : []) {
    if (detail === 1) {
      gable(out, side(c, 4.2, a), 0, 40.3, 1.6, 3.2, 0.9, 1, WHITE);
      continue;
    }
    const row = (r, y, list, half, rise, peak = 0, row0 = !peak) => {
      const F = side(c, r, a);
      for (const u of list) kokoshnik(out, F, u, y, half, detail === 2 && row0 ? 1 : 2, { rise, reach: 0.6, peak, lip: 0.16, face: WHITE, faceSlot: 'white', roof: peak ? BRICK_DEEP : TEAL });
    };
    row(4.35, 40.3, [-1.25, 0, 1.25], 0.62, 0.95);
    if (detail > 2) row(3.95, 41.25, [-0.68, 0.68], 0.66, 0.95);
    row(3.6, 42.2, [0], 0.8, 1.2, 1.1);
    const F = side(c, 4.2, a + E8);
    gable(out, F, 0, 40.3, 0.7, 2.6, 0.5, 2, BRICK, BRICK_DEEP);
  }
  // The tent and its gilded ribs.
  const tent = (y) => 4.05 - ((y - 40.3) / 9.9) * 2.95;
  octa(out, 'brick', c, [[40.3, 4.05], [50.2, 1.1]], BRICK, { capTop: false });
  for (const a of faces) {
    const q = a + E8;
    const rib = (y) => tent(y) / Math.cos(E8);
    const beads = pick(detail, 0, 0, 0, 16);
    if (detail === 2) {
      const at = (y, d, l) => [(rib(y) + l) * Math.cos(q) - d * Math.sin(q), y, (rib(y) + l) * Math.sin(q) + d * Math.cos(q)];
      for (const s of [-1, 1]) away(out, 'gold', c, [at(42.2, s * 0.16, -0.02), at(42.2, 0, 0.12), at(50, 0, 0.12), at(50, s * 0.16, -0.02)], GOLD);
    }
    for (let j = 0; j < beads; j++) {
      const y = 42.4 + (7.4 * j) / beads,
        r = rib(y) + 0.05,
        s = detail === 3 ? 0.19 : 0.26;
      bead(out, [r * Math.cos(q), y + s, r * Math.sin(q)], s, s, GOLD);
    }
    if (detail < 3) continue;
    // Studs and gilt rings on the faces of the tent.
    for (const [y, n] of [[44.6, 3], [45.7, 2], [46.8, 2], [48, 1]])
      for (let j = 0; j < n; j++) {
        const F = side(c, tent(y) + 0.02, a);
        const u = (j - (n - 1) / 2) * 0.72;
        fan(out, 'gold', [F.P(u - 0.13, y, 0.06), F.P(u, y - 0.13, 0.09), F.P(u + 0.13, y, 0.06), F.P(u, y + 0.13, 0.03)], GOLD);
      }
  }
  // Neck, its ring of tiny gables, and the gold cupola.
  if (detail > 1) octa(out, 'white', c, [[50.1, 1.1], [50.35, 1.35], [50.7, 1.35], [50.9, 1.15]], WHITE, { capBottom: true, capTop: false });
  octa(out, 'brick', c, [[detail > 1 ? 50.7 : 50, 1.12], [54.1, 1.12]], BRICK, { capTop: false });
  if (detail > 2) octa(out, 'white', c, [[52.1, 1.25], [52.35, 1.25]], WHITE, { capBottom: true });
  for (const a of detail > 2 ? faces : []) {
    kokoshnik(out, side(c, 1.36, a), 0, 50.95, 0.52, 2, { rise: 0.75, reach: 0.4, lip: 0.13 });
    if (detail === 3) flat(out, 'glass', side(c, 1.12, a), -0.14, 0.14, 52.6, 53.6, 0.05, DARK);
  }
  octa(out, 'white', c, detail > 1 ? [[53.7, 1.15], [54.1, 1.45], [54.6, 1.6]] : [[53.7, 1.15], [54.6, 1.6]], WHITE);
  const d = onion(c, 54.6, 0.44, 1.98);
  const n = pick(detail, 6, 7, 10, 20);
  const h = pick(detail, [0, 3, 8.4], [0, 1.4, 3, 5.4, 8.4], [0, 0.7, 1.7, 3, 4.2, 5.6, 7, 8.4], [0, 0.5, 1.1, 2, 3, 4, 5, 6, 7, 8.4]);
  round(out, 'gold', c, h.map((v) => [54.6 + v * 0.44, radiusAt(v) * 1.98]), n, GOLD, { capTop: false });
  crown(out, d, detail, GOLD, 4.4);
}

// ---------------------------------------------------------------------- podium, gallery, porches

// The brick body the churches stand on: a square with a lobe under every tall church.
const BODY = outwardRing([
  [-16.4, -4.7], [-11.9, -4.7], [-11.9, -11.1], [-3.2, -11.1], [-3.2, -15.2], [-0.8, -17.45],
  [2.4, -17.45], [4.65, -15.2], [4.65, -11.1], [12.4, -11.1], [12.4, -3.9], [16.4, -3.9],
  [18.7, -1.55], [18.7, 1.75], [16.4, 4], [12.4, 4], [12.4, 11.1], [4.3, 11.1], [4.3, 15.7],
  [1.95, 18.05], [-1.5, 18.05], [-3.9, 15.7], [-3.9, 11.1], [-11.9, 11.1], [-11.9, 4.7], [-16.5, 4.7],
  [-19.15, 1.95], [-19.15, -2],
]);
// Outer line of the gallery; it closes through the inside of the body on the altar side.
const GALLERY = outwardRing([
  [-17.05, -16.4], [-6, -16.4], [-3.8, -15.6], [-1.1, -18.15], [2.66, -18.15], [4.95, -16],
  [17.6, -16], [17.6, -11.3], [10, -10], [10, 5], [13.9, 5], [13.9, 13.8], [8.2, 13.8], [8.2, 16.7],
  [6.1, 16.7], [5.05, 16.2], [2.1, 18.8], [-1.85, 18.8], [-4.65, 15.9], [-6.6, 16.3], [-16.55, 16.3],
  [-16.65, 5.45], [-19.85, 2.2], [-19.85, -2.2], [-16.8, -5.4], [-17.05, -6.2],
]);

function bandRound(out, slot, ring, y, Y, d, color) {
  const r = grow(ring, d);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    flat(out, slot, F, 0, F.length, y, Y, 0, color);
  }
}

/** One stretch of the gallery: brick arcade below, painted parapet, arched lights, gilded eave. */
function galleryWall(out, F, length, detail) {
  if (length < 1) return;
  const lit = Math.max(1, Math.round(length / 1.85)),
    step = length / lit;
  if (detail === 1) {
    if (length < 2.4) return;
    const n = Math.max(1, Math.round(length / 5));
    for (let i = 0; i < n; i++) flat(out, 'glass', F, (length * (i + 0.12)) / n, (length * (i + 0.88)) / n, 6.6, 8.1, 0.12, PANE);
    return;
  }
  flat(out, 'white', F, 0, length, 5, 9, 0.05, WHITE);
  if (detail === 2) flat(out, 'white', F, 0, length, 4.55, 5, 0.12, STONE);
  else {
    fbox(out, 'white', F, 0, length, 4.55, 5, 0, 0.26, STONE, { bottom: true });
    fbox(out, 'white', F, 0, length, 6.3, 6.5, 0, 0.18, WHITE, { bottom: true });
  }
  for (let i = 0; i < lit; i++) {
    const u = step * (i + 0.5);
    arched(out, F, u, 6.55, step * 0.31, 7.6, 0.11, detail, { rim: detail > 2 ? 0.1 : 0 });
    // Square painted panels on the parapet, brick piers between the lights.
    flat(out, 'white', F, u - step * 0.34, u + step * 0.34, 5.2, 6.15, 0.1, PINK);
    if (detail === 3) flat(out, 'white', F, u - step * 0.2, u + step * 0.2, 5.38, 5.97, 0.15, WHITE);
    if (i > 0) flat(out, 'brick', F, step * i - 0.13, step * i + 0.13, 6.5, 7.6, 0.13, BRICK);
  }
}

/** A lean-to roof slope between an eave edge and the wall above it. */
const slope = (out, a, b, c, d, color) => {
  const p = [a, b, c, d];
  quad4(out, 'roof', ...p, color);
};

function podium(out, detail) {
  if (detail === 1) {
    extrude(out, 'brick', BODY, -1.4, 11.6, BRICK, { top: false });
    extrude(out, 'white', grow(BODY, 0.36), 11.6, 12.6, WHITE, { topSlot: 'roof', topColor: TEAL });
    extrude(out, 'brick', GALLERY, -1.4, 4.8, BRICK, { top: false });
    extrude(out, 'white', GALLERY, 4.8, 9, WHITE, { top: false });
    extrude(out, 'roof', grow(GALLERY, 0.42), 8.9, 9.4, GREEN);
  } else {
    extrude(out, 'brick', BODY, -1.4, 12, BRICK, { top: false });
    extrude(out, 'white', grow(BODY, 0.32), 11.9, 12.35, WHITE, { bottom: true, top: false });
    extrude(out, 'roof', grow(BODY, 0.48), 12.35, 12.6, TEAL, { bottom: true });
    extrude(out, 'brick', GALLERY, -1.4, 9, BRICK, { top: false });
    extrude(out, 'roof', grow(GALLERY, 0.42), 9.2, 9.4, GREEN, { bottom: true });
    // The gilded openwork under the eave.
    extrude(out, 'gold', grow(GALLERY, 0.3), 8.95, 9.2, GILT, { bottom: true, top: false });
  }
  if (detail > 1) for (const [y, Y] of [[10.75, 10.95], [11.2, 11.45]]) bandRound(out, 'white', BODY, y, Y, 0.07, WHITE);
  const g = GALLERY;
  for (let i = 0; i < g.length; i++) {
    const a = g[i],
      b = g[(i + 1) % g.length];
    // Skip the hidden closing line on the altar side.
    if ([a, b].some(([x, z]) => x === 10 && (z === 5 || z === -10))) continue;
    const F = wallFace(a, b);
    galleryWall(out, F, F.length, detail);
    if (detail < 2 || F.length < 2.4) continue;
    // Recessed panels and slit lights in the brick ground storey.
    const wide = F.length > 6;
    if (!wide) {
      flat(out, 'brick', F, F.length / 2 - 0.9, F.length / 2 + 0.9, 0.7, 3.9, 0.06, BRICK_DEEP);
      arched(out, F, F.length / 2, 1.5, 0.17, 2.4, 0.1, 2, { rim: 0.12 });
    }
  }
  // The open arches of the ground storey, and the white painted niche on the river side.
  const arch = (F, u, half, slot, color, rim = BRICK_DEEP) =>
    detail > 0 && arched(out, F, u, 0.3, half, 1.7, 0.07, detail, { slot, color, rim: 0.35, frame: rim, frameSlot: 'brick' });
  const south = facade([0, 16.3], [1, 0]),
    north = facade([0, -16.4], [-1, 0]);
  arch(south, -8.8, 2.05, 'glass', DARK);
  arch(north, 9.4, 2.05, 'glass', DARK);
  arch(facade([-17.05, 0], [0, 1]), -11.6, 1.8, 'glass', DARK);
  arch(facade([-16.6, 0], [0, 1]), 11, 1.8, 'glass', DARK);
  arch(facade([0, 16.7], [1, 0]), 7.15, 0.85, 'white', WHITE);
  arch(facade([0, 13.8], [1, 0]), 11, 2, 'white', WHITE);
  // Roofs of the gallery, rising from the eave to the body, hipped at the corners.
  const y = 9.4,
    Y = 10.7;
  const roof = (x, h, z) => [x, h, z];
  slope(out, roof(-17.45, y, -5.4), roof(-17.45, y, -16.8), roof(-11.85, Y, -11.05), roof(-11.85, Y, -4.6), GREEN);
  slope(out, roof(-17.45, y, -16.8), roof(-5.9, y, -16.8), roof(-3.15, Y, -11.05), roof(-11.85, Y, -11.05), GREEN);
  tri(out, 'roof', roof(-5.9, y, -16.8), roof(-3.15, y, -15.4), roof(-3.15, Y, -11.05), GREEN);
  slope(out, roof(-16.95, y, 16.7), roof(-16.95, y, 5.4), roof(-11.85, Y, 4.6), roof(-11.85, Y, 11.05), GREEN);
  slope(out, roof(-6.5, y, 16.7), roof(-16.95, y, 16.7), roof(-11.85, Y, 11.05), roof(-3.85, Y, 11.05), GREEN);
  tri(out, 'roof', roof(-3.85, y, 15.8), roof(-6.5, y, 16.7), roof(-3.85, Y, 11.05), GREEN);
  slope(out, roof(8.6, y, 17.1), roof(4.3, y, 17.1), roof(4.3, Y, 11.05), roof(8.6, Y, 11.05), GREEN);
  tri(out, 'roof', roof(8.6, y, 14.2), roof(8.6, y, 17.1), roof(8.6, Y, 11.05), GREEN);
  slope(out, roof(14.3, y, 14.2), roof(8.6, y, 14.2), roof(8.6, Y, 11.05), roof(12.35, Y, 11.05), GREEN);
  slope(out, roof(14.3, y, 4), roof(14.3, y, 14.2), roof(12.35, Y, 11.05), roof(12.35, Y, 4), GREEN);
  // The arm toward Saint Basil's chapel runs on past the body under a hipped end.
  slope(out, roof(4.6, y, -16.4), roof(18, y, -16.4), roof(16, 11.4, -12.6), roof(4.6, 11.4, -12.6), GREEN);
  tri(out, 'roof', roof(18, y, -16.4), roof(18, y, -10.8), roof(16, 11.4, -12.6), GREEN);
  slope(out, roof(18, y, -10.8), roof(12.3, y, -10.8), roof(12.3, 11.4, -12.6), roof(16, 11.4, -12.6), GREEN);
  slope(out, roof(12.3, 11.4, -11.05), roof(4.6, 11.4, -11.05), roof(4.6, 11.4, -12.6), roof(12.3, 11.4, -12.6), GREEN);
  tri(out, 'roof', roof(12.3, 9.4, -10.9), roof(12.3, 11.4, -11.05), roof(12.3, 11.4, -12.6), GREEN);
}

/** An octagonal tent of glazed tiles with spotted ribs and a gilded finial. */
function tent(out, c, y, Y, r, detail, { color, rib, squash = 1 }) {
  const s = 8;
  const at = (i, R, h) => {
    const a = E8 + (i / s) * TAU;
    return [c[0] + (R * Math.cos(a)) / Math.cos(E8), h, c[1] + ((R * Math.sin(a)) / Math.cos(E8)) * squash];
  };
  const top = 0.16;
  for (let i = 0; i < s; i++) away(out, 'tile', c, [at(i, r, y), at(i + 1, r, y), at(i + 1, top, Y), at(i, top, Y)], color);
  if (detail < 2) return;
  const n = detail === 3 ? 12 : 1;
  for (let i = 0; i < s; i++)
    for (let j = 0; j < n; j++) {
      const mix = (t, d) => {
        const R = r + (top - r) * t;
        const p = at(i, R + 0.05, y + (Y - y) * t),
          a = E8 + (i / s) * TAU;
        return [p[0] - Math.sin(a) * d, p[1], p[2] + Math.cos(a) * d];
      };
      const a = j / n,
        b = (j + 1) / n,
        w = 0.1;
      const q = [mix(a, -w), mix(a, w), mix(b, w), mix(b, -w)];
      away(out, 'white', c, q, rib[j % rib.length]);
      if (detail === 3) {
        const inside = (t, d) => {
          const p = mix(t, d);
          return [c[0] + (p[0] - c[0]) * 0.94, p[1] - 0.05, c[1] + (p[2] - c[1]) * 0.94];
        };
        quad4(out, 'white', q[0], q[3], inside(b, -w), inside(a, -w), rib[j % rib.length]);
        quad4(out, 'white', q[2], q[1], inside(a, w), inside(b, w), rib[j % rib.length]);
      }
    }
}

const RIB = [WHITE, D.yellow, WHITE, rgb('6fa39a')];

/** A stair porch: four painted piers, twin arches with a hanging boss, and a green tent. */
function porch(out, s, detail) {
  const x0 = s > 0 ? -16.9 : -17.4,
    x1 = s > 0 ? -11.35 : -11.45,
    z0 = s > 0 ? 19.1 : 20.3,
    z1 = s > 0 ? 24.6 : 26.4;
  const c = [(x0 + x1) / 2, (s * (z0 + z1)) / 2];
  const box = (slot, a, b, y, Y, color, bottom = false) =>
    fbox(out, slot, facade([a[0], Math.max(a[1], b[1])], [1, 0]), 0, b[0] - a[0], y, Y, -Math.abs(b[1] - a[1]), 0, color, { bottom });
  if (detail === 1) box('white', [x0, s * z0], [x1, s * z1], -1.4, 6.6, WHITE);
  // The shade inside: a dark core well behind the arches.
  else box('glass', [x0 + 1, s * (z0 - 0.5)], [x1 - 1, s * (z1 - 1)], 0.2, 5.6, DARK);
  if (detail > 1) box('white', [x0 - 0.25, s * (z0 + 0.1)], [x1 + 0.25, s * (z1 + 0.25)], -1.4, 0.4, STONE);
  const span = [
    [facade([c[0], s * z1], [s, 0]), (x1 - x0) / 2],
    [facade([x1, c[1]], [0, -1]), (z1 - z0) / 2],
    [facade([x0, c[1]], [0, 1]), (z1 - z0) / 2],
  ];
  for (const [F, half] of span) {
    if (detail === 1) {
      arched(out, F, 0, 0.4, half - 1.05, 3.6, 0.12, 1, { color: DARK });
      continue;
    }
    for (const e of [-1, 1]) {
      const a = e < 0 ? -half : half - 1.05;
      fbox(out, 'white', F, a, a + 1.05, 0.3, 6.6, -1.05, 0, WHITE);
      if (detail === 2) flat(out, 'white', F, a + 0.15, a + 0.9, 0.95, 3.1, 0.06, PINK);
      if (detail > 2) {
        fbox(out, 'white', F, a - 0.1, a + 1.15, 0.3, 0.75, -1, 0.12, WHITE);
        fbox(out, 'white', F, a - 0.08, a + 1.13, 3.4, 3.75, -1, 0.12, WHITE, { bottom: true });
        for (const [y, Y] of [[0.95, 1.75], [2.1, 3.1]]) flat(out, 'white', F, a + 0.2, a + 0.85, y, Y, 0.06, y < 1 ? BRICK : PINK);
      }
    }
    // The wall over the arches, cut by two round heads that share a hanging boss.
    const w = half - 1.05,
      n = pick(detail, 2, 2, 3, 6),
      spring = 3.9;
    const profile = [];
    for (const m of [-w / 2, w / 2]) for (const [u, h] of head(w / 2, w * 0.5, n)) profile.push([m + u, spring + h]);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [u, h] = profile[i],
        [v, g] = profile[i + 1];
      if (v - u < 1e-6) continue;
      quad4(out, 'white', F.P(u, h, -0.06), F.P(v, g, -0.06), F.P(v, 6.6, -0.06), F.P(u, 6.6, -0.06), WHITE);
      quad4(out, 'white', F.P(u, h, -0.9), F.P(v, g, -0.9), F.P(v, g, -0.06), F.P(u, h, -0.06), PINK);
    }
    if (detail > 1) {
      const [bx, , bz] = F.P(0, 0, -0.4);
      if (detail > 2) round(out, 'white', [bx, bz], [[3.2, 0.06], [3.45, 0.2], [3.95, 0.24]], 6, WHITE);
      const big = head(w * 0.98, w * 1.02, detail === 3 ? 10 : 6);
      for (let i = 0; i + 1 < big.length; i++) strip(out, 'white', F, [big[i][0], spring + big[i][1]], [big[i + 1][0], spring + big[i + 1][1]], 0.2, 0.05, i % 2 ? PINK : rgb('cf8f80'), 2);
    }
  }
  box('gold', [x0 - 0.35, s * z0], [x1 + 0.35, s * (z1 + 0.35)], 6.45, 6.75, GILT, true);
  // Green skirt roof, then the tent.
  const e = 0.6;
  const cx = c[0],
    cz = c[1];
  const hx = (x1 - x0) / 2 + e,
    hz = (z1 - z0) / 2 + e;
  lathe(out, 'roof', c, [[6.75, hx * Math.SQRT2, hz * Math.SQRT2], [6.9, hx * Math.SQRT2, hz * Math.SQRT2], [7.9, 2.3 * Math.SQRT2, 2.3 * Math.SQRT2]], 4, GREEN, { rotation: Math.PI / 4, capBottom: true });
  tent(out, [cx, cz], 7.55, 13.9, 2.5, detail, { color: s > 0 ? TENT_GREEN : rgb('3d7a48'), rib: RIB });
  const f = pick(detail, 3, 3, 4, 8);
  round(out, 'gold', c, detail > 2 ? [[13.8, 0.26], [14.2, 0.16], [14.35, 0.3], [14.6, 0.3], [14.8, 0.08], [15.9, 0.05]] : [[13.8, 0.26], [15.9, 0.06]], f, GOLD);
  if (detail > 1) flat(out, 'gold', facade([c[0], c[1]], [1, 0]), 0.02, 0.5, 15.5, 15.8, 0, GOLD);
  // The covered flight up to the gallery.
  const zi = s > 0 ? 16.2 : 16.3;
  const wall = (x, dir) => {
    const F = facade([x, 0], [0, dir]);
    const a = [dir * s * zi, 9],
      b = [dir * s * z0, 6.5];
    const p = [[a[0], -1.4], [b[0], -1.4], b, a];
    const q = p[0][0] < p[1][0] ? p : [...p].reverse();
    fan(out, 'brick', q.map(([u, y]) => F.P(u, y, 0)), BRICK);
    if (detail < 2) return;
    // Rising parapet, and the glazed triangle over it.
    const band = (lo, hi, d, slot, color) => {
      const r = [[a[0], lo + 2.3], [b[0], lo], [b[0], hi], [a[0], hi + 2.3]];
      fan(out, slot, (r[0][0] < r[1][0] ? r : [...r].reverse()).map(([u, y]) => F.P(u, y, d)), color);
    };
    band(2.7, 4.1, 0.07, 'white', WHITE);
    band(3.0, 3.8, 0.12, 'white', PINK);
    band(4.2, 6.1, 0.07, 'glass', PANE);
  };
  wall(-11.45, -1);
  wall(s > 0 ? -16.55 : -17.05, 1);
  const L = s > 0 ? -17 : -17.5,
    Rr = -11,
    M = (L + Rr) / 2;
  const zo = s * (z0 + 0.4),
    zn = s * (zi - 0.2);
  const up = (x, h, z) => [x, h, z];
  const roofs = [
    [up(L, 6.6, zo), up(M, 7.9, zo), up(M, 10.4, zn), up(L, 9.1, zn)],
    [up(Rr, 6.6, zo), up(Rr, 9.1, zn), up(M, 10.4, zn), up(M, 7.9, zo)],
  ];
  for (const r of roofs) quad4(out, 'roof', ...(s > 0 ? r : [...r].reverse()), GREEN);
}

// ----------------------------------------------------------- Saint Basil's chapel and the altar side

function chapel(out, detail) {
  const block = (slot, ring, Y, color) => extrude(out, slot, outwardRing(ring), -1.4, Y, color, { top: false });
  const hip = (ring, y, Y, k0, color = GREEN) => {
    const r = grow(outwardRing(ring), 0.35);
    const k = detail === 1 ? 0 : k0;
    const m = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
    if (detail > 1) extrude(out, 'roof', r, y, y + 0.18, color, { top: false, bottom: detail > 2 });
    const inner = r.map((p) => [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]);
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length;
      const a = [r[i][0], y + 0.18, r[i][1]],
        b = [r[j][0], y + 0.18, r[j][1]];
      if (k < 0.02) tri(out, 'roof', a, b, [m[0], Y, m[1]], color);
      else quad4(out, 'roof', a, b, [inner[j][0], Y, inner[j][1]], [inner[i][0], Y, inner[i][1]], color);
    }
    if (k >= 0.02) fan(out, 'roof', [...inner].map(([x, z]) => [x, Y, z]), color);
  };
  // Saint Basil's chapel over the saint's grave.
  const nave = [[13.4, -11.6], [19.8, -11.6], [19.8, -2.8], [13.4, -2.8]];
  block('white', nave, 8.3, WHITE);
  hip(nave, 8.3, 9.7, 0.5);
  const c = [16.6, -7.4];
  const sides = pick(detail, 6, 6, 10, 18);
  round(out, 'brick', c, [[8.4, 1.95], [15, 1.95]], sides, BRICK, { capTop: false });
  for (const [a, b] of detail > 2 ? [[9.6, 10.1], [10.8, 11.2], [14.2, 14.5]] : [[9.8, 10.9]])
    round(out, 'white', c, [[a, 2.06], [b, 2.06]], sides, WHITE, { capBottom: detail > 2, capTop: detail > 2 });
  if (detail > 1)
    for (let i = 0; i < 8; i++) arched(out, side(c, 1.95 * Math.cos(Math.PI / sides), (i / 8) * TAU), 0, 11.5, 0.15, 13.3, 0.11, 2, { rim: detail > 2 ? 0.12 : 0, slot: detail > 2 ? 'glass' : 'white', color: detail > 2 ? PANE : WHITE });
  skirt(out, c, 15.9, 2.15, sides, detail, 0);
  const d = onion(c, 15.9, 0.53, 2.75);
  basil(out, d, detail);
  crown(out, d, detail, D.green);
  // Two low apses, the sacristy, and the chapel on the river side.
  const apse = (x, z, r, wide) => {
    const n = pick(detail, 3, 3, 5, 8);
    return [[17, z - r], ...Array.from({ length: n + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI;
      return [x + wide * Math.cos(a), z + r * Math.sin(a)];
    }), [17, z + r]];
  };
  const low = [
    [apse(20.6, -14.1, 2.5, 2.8), 5.3, 6.9],
    [apse(20.6, -7.9, 3.6, 3.8), 5.3, 7.6],
    [[[9.9, -20.9], [17.6, -20.9], [17.6, -15.8], [9.9, -15.8]], 7.2, 9],
    [[[13.7, 3.5], [18.4, 3.5], [20.8, 4.9], [21.2, 6.2], [20.8, 7.6], [18.8, 9.3], [13.7, 9.3]], 5.3, 7],
  ];
  for (const [ring, y, Y] of low) {
    block('white', ring, y, WHITE);
    hip(ring, y, Y, 0.3);
    if (detail < 2) continue;
    bandRound(out, 'brick', outwardRing(ring), y - 0.55, y - 0.2, 0.06, BRICK);
    if (detail > 2) bandRound(out, 'brick', outwardRing(ring), -0.2, 1.3, 0.08, BRICK);
  }
  // Windows with coloured frames on the low white walls.
  if (detail > 1) {
    const light = (F, u, y) => {
      flat(out, 'gold', F, u - 0.5, u + 0.5, y - 0.12, y + 1.42, 0.05, D.yellow);
      flat(out, 'glass', F, u - 0.36, u + 0.36, y, y + 1.3, 0.1, DARK);
    };
    const N = facade([13.75, -20.9], [-1, 0]);
    for (const u of [-2.4, 0, 2.4]) light(N, u, 3.6);
    light(facade([17.6, -18.4], [0, -1]), 0, 3.6);
    light(facade([19.8, -3.4], [0, -1]), 0, 6);
    for (const z of [-14.1, -7.9]) light(facade([z < -10 ? 23.36 : 24.36, z], [0, -1]), 0, 2.4);
    light(facade([15.9, 9.3], [1, 0]), 0, 2.4);
  }
  // Brick apse of the eastern church: long blind strips down to the ground.
  if (detail > 1)
    for (const [a, b] of [[[16.4, 4], [18.7, 1.75]], [[18.7, 1.75], [18.7, -1.55]], [[18.7, -1.55], [16.4, -3.9]]]) {
      const F = wallFace(a, b);
      for (const u of [0.3, F.length / 2, F.length - 0.3]) strip(out, 'white', F, [u, 6.5], [u, 10.4], 0.16, 0.08, WHITE, detail);
      arched(out, F, F.length * 0.27, 7.2, 0.25, 8.9, 0.05, 2);
    }
  // The passage to the bell tower.
  const walk = [[13.8, 9.2], [18.9, 9.2], [18.4, 17.9], [13.8, 17]];
  block('white', walk, 3.7, WHITE);
  hip(walk, 3.7, 5.3, 0.35);
  if (detail > 1) {
    bandRound(out, 'brick', outwardRing(walk), 3, 3.35, 0.06, BRICK);
    bandRound(out, 'brick', outwardRing(walk), -0.2, 0.9, 0.08, BRICK);
  }
}

// ----------------------------------------------------------------------------------- bell tower

function belfry(world, detail) {
  const out = moved(world, [22.65, 15.6], (12.7 * Math.PI) / 180);
  const c = [0, 0];
  const h = 4.1;
  const square = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]];
  extrude(out, 'brick', outwardRing(square(h)), -1.4, 8.7, BRICK, { top: false });
  if (detail > 1) extrude(out, 'gold', outwardRing(square(h + 0.3)), 8.55, 8.85, GILT, { bottom: true, top: false });
  lathe(out, 'roof', c, [[detail === 1 ? 8.6 : 8.85, (h + 0.45) * Math.SQRT2, (h + 0.45) * Math.SQRT2], [9, (h + 0.45) * Math.SQRT2, (h + 0.45) * Math.SQRT2], [9.9, 3.4 * Math.SQRT2, 3.4 * Math.SQRT2]], 4, GREEN, { rotation: Math.PI / 4, capBottom: true });
  const walls = [0, 1, 2, 3].map((i) => side(c, h, (i * Math.PI) / 2));
  for (const [i, F] of walls.entries()) {
    if (detail === 0) break;
    if (detail > 1) {
      for (const s of [-1, 1]) {
        fbox(out, 'brick', F, s * 3.35 - 0.6, s * 3.35 + 0.6, -1.4, 8.5, 0, 0.22, BRICK);
        flat(out, 'white', F, s * 2.35 - 0.3, s * 2.35 + 0.3, 1.4, 7.6, 0.07, WHITE);
      }
      fbox(out, 'white', F, -h - 0.05, h + 0.05, 7.8, 8.1, 0, 0.3, WHITE, { bottom: true });
    }
    // The river and the square sides carry an icon under a curved gilded canopy.
    if (i % 2) {
      arched(out, F, 0, 1.6, 1.75, 5.2, 0.12, detail, { slot: 'white', color: WHITE, rim: 0.3, frame: GILT, frameSlot: 'gold' });
      if (detail > 1) {
        flat(out, 'gold', F, -1.05, 1.05, 2, 5.4, 0.2, rgb('8c5a35'));
        const o = head(2.25, 1.9, detail === 3 ? 10 : 4);
        const at = ([u, y], d, k = 1) => F.P(u * k, 5.6 + y * k, d);
        for (let q = 0; q + 1 < o.length; q++) {
          quad4(out, 'gold', at(o[q], 1.3), at(o[q + 1], 1.3), at(o[q + 1], 0), at(o[q], 0), TENT_DARK);
          quad4(out, 'gold', at(o[q], 0, 0.93), at(o[q + 1], 0, 0.93), at(o[q + 1], 1.3, 0.93), at(o[q], 1.3, 0.93), GILT);
          quad4(out, 'gold', at(o[q], 1.3, 0.93), at(o[q + 1], 1.3, 0.93), at(o[q + 1], 1.3), at(o[q], 1.3), GILT);
        }
      }
    } else arched(out, F, 0, 1, 1.1, 3.6, 0.07, detail, { color: DARK });
  }
  // The ringing chamber: eight piers of white and red rolls, arches between, bells in the dark.
  octa(out, 'white', c, [[9.2, 3.5], [10.4, 3.5]], WHITE);
  if (detail > 2) for (let i = 0; i < 8; i++) for (const u of [-0.75, 0.75]) flat(out, 'brick', side(c, 3.5, (i * Math.PI) / 4), u - 0.4, u + 0.4, 9.65, 10.2, 0.06, BRICK);
  octa(out, 'glass', c, [[10.3, 1.5], [14.6, 1.5]], DARK, { capTop: false });
  octa(out, 'brick', c, [[14.4, 3.42], [15.2, 3.42], [15.2, 3.5]], BRICK, { capBottom: true });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + E8,
      R = 3.2 / Math.cos(E8);
    const p = [R * Math.cos(a), R * Math.sin(a)];
    if (detail < 2) round(out, 'brick', p, [[10.3, 0.6], [14.6, 0.6]], 3, i % 2 ? BRICK : WHITE, { capTop: false });
    else {
      const s = detail === 3 ? 6 : 4;
      round(out, 'brick', p, [[10.3, 0.46], [14.6, 0.46]], s, BRICK, { capTop: false });
      for (const y of detail === 3 ? [10.4, 11.5, 12.6] : [10.5, 12.2]) round(out, 'white', p, detail === 3 ? [[y, 0.46], [y + 0.12, 0.6], [y + 0.42, 0.6], [y + 0.55, 0.46]] : [[y, 0.56], [y + 0.8, 0.56]], s, WHITE, { capTop: false });
    }
    if (detail === 1) {
      kokoshnik(out, side(c, 3.62, (i * Math.PI) / 4), 0, 14.3, 1.5, 1, { rise: 1.35 });
      continue;
    }
    const F = side(c, 3.42, (i * Math.PI) / 4),
      half = 3.42 * Math.tan(E8);
    // Spandrels over every opening, with a toothed white head.
    const n = pick(detail, 2, 2, 4, 6),
      o = head(half - 0.42, 1.05, n);
    for (let q = 0; q < n; q++) quad4(out, 'brick', F.P(o[q][0], 13.3 + o[q][1], 0), F.P(o[q + 1][0], 13.3 + o[q + 1][1], 0), F.P(o[q + 1][0], 14.6, 0), F.P(o[q][0], 14.6, 0), BRICK);
    kokoshnik(out, side(c, 3.62, (i * Math.PI) / 4), 0, 14.3, half + 0.05, detail, { rise: 1.35, reach: 1.1, lip: 0.24, roof: GREEN });
    if (detail === 3) {
      const [bx, , bz] = F.P(0, 0, -0.9);
      round(out, 'gold', [bx, bz], [[12.2, 0.44], [12.45, 0.36], [12.9, 0.27], [13.1, 0.1]], 8, rgb('5b5a45'), { capBottom: true });
    }
  }
  tent(out, c, 15.1, 29.3, 3.3, detail, { color: TENT_DARK, rib: [D.cream, D.yellow] });
  // Three rows of dormers, one to a face.
  for (let row = 0; row < pick(detail, 0, 0, 2, 3); row++)
    for (let i = 0; i < 8; i++) {
      const y = 16.7 + row * 2.5;
      const r = 3.3 + ((0.16 - 3.3) * (y - 15.1)) / 14.2;
      const k = 1 - row * 0.16;
      const F = side(c, r + 0.12, (i * Math.PI) / 4);
      fbox(out, 'brick', F, -0.5 * k, 0.5 * k, y, y + 1.1 * k, -0.7, 0, BRICK);
      if (detail > 2) flat(out, 'white', F, -0.3 * k, 0.3 * k, y + 0.15, y + 0.95 * k, 0.05, WHITE);
      flat(out, 'glass', F, -0.17 * k, 0.17 * k, y + 0.25, y + 0.85 * k, 0.1, DARK);
      gable(out, F, 0, y + 1.1 * k, 0.55 * k, 0.6 * k, 0.8, 2, BRICK, BRICK_DEEP);
    }
  round(out, 'white', c, detail < 3 ? [[29, 0.45], [31, 0.6]] : [[29, 0.42], [29.3, 0.62], [29.5, 0.62], [29.6, 0.46], [30.6, 0.46], [30.8, 0.66], [31, 0.6]], pick(detail, 4, 5, 6, 12), WHITE);
  const s = pick(detail, 5, 5, 8, 14);
  const g = 31;
  round(out, 'dome', c, (detail === 1 ? [0, 3, 8.4] : [0, 1.2, 3, 5, 6.8, 8.4]).map((v) => [g + v * 0.21, radiusAt(v) * 1.05]), s, D.green, { capTop: false });
  crown(out, onion(c, g, 0.21, 1.05), detail, D.green);
}

// ------------------------------------------------------------------------------------- the levels

/**
 * The skyline level on its own: a ring of small coloured onions round the tall tent, each still in
 * its two colours, over the brick mass and the white line of the gallery.
 */
function skyline(out) {
  const bulb = (c, y, k, R, sides, colors, mode, cap) => {
    const h = sides > 5 ? [0, 2.2, 4.6, 6.8, 9.8] : [0, 2.6, 5.6, 9.8];
    for (let j = 0; j + 1 < h.length; j++)
      for (let i = 0; i < sides; i++) {
        const twist = mode === 'twist' ? -0.35 : 0;
        const p = (q, l) => {
          const a = (q / sides) * TAU + twist * l,
            r = radiusAt(h[l]) * R;
          return [c[0] + r * Math.cos(a), y + h[l] * k, c[1] + r * Math.sin(a)];
        };
        const color = mode === 'rings' ? colors[j % 2] : mode === 'checks' ? colors[(i + j) % 2] : colors[i % 2];
        if (j === h.length - 2) away(out, 'dome', c, [p(i, j), p(i + 1, j), [c[0], y + 11.5 * k, c[1]]], cap);
        else away(out, 'dome', c, [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], color);
      }
  };
  const spike = (c, y, h) => round(out, 'gold', c, [[y, 0.2], [y + h, 0]], 3, GOLD);
  const body = [[-19, -2], [-12, -11], [-3, -15], [0, -17.6], [4.6, -15], [12.4, -11], [18.7, 0], [12.4, 11], [4.3, 15.5], [0, 18], [-4, 15.5], [-12, 11], [-19, 2]];
  extrude(out, 'brick', outwardRing(body), -1.4, 12.4, BRICK, { topSlot: 'roof', topColor: TEAL });
  extrude(out, 'white', outwardRing([[-17, -16.3], [17.6, -16.3], [17.6, -11], [13.9, -11], [13.9, 13.8], [8.2, 16.5], [-16.8, 16.5]]), -1.4, 9.4, BRICK, { topSlot: 'roof', topColor: GREEN });
  for (const [F, a, b] of [[facade([0, 16.5], [1, 0]), -16.8, 8.2], [facade([0, -16.3], [-1, 0]), -17.6, 17], [facade([-17, 0], [0, 1]), -16.3, 16.4]]) flat(out, 'white', F, a, b, 5, 9, 0.3, WHITE);
  for (const [n, colors, mode, cap] of [['south', [D.red, D.snow], 'rings', D.red], ['east', [D.green, D.cream], 'twist', D.green], ['north', [D.blue, D.snow], 'gores', D.blue], ['west', [D.crimson, D.viridian], 'checks', D.viridian]]) {
    const t = TALL[n];
    round(out, 'brick', t.c, [[12, 4.3], [19.4, 4.5]], 6, BRICK, { capTop: false });
    round(out, 'roof', t.c, [[19.4, 4.6], [21.6, 3.4]], 6, TEAL, { capTop: false });
    round(out, 'brick', t.c, [[21.4, 3.4], [t.dome, 3.5]], 6, BRICK, { capTop: false });
    bulb(t.c, t.dome, t.k, t.R, 6, colors, mode, cap);
    spike(t.c, t.dome + 11.3 * t.k, 4);
  }
  for (const [n, colors, mode, cap] of [['southwest', [D.yellow, D.viridian], 'checks', D.viridian], ['northwest', [D.yellow, D.viridian], 'checks', D.viridian], ['northeast', [D.teal, D.rose], 'checks', D.teal], ['southeast', [D.green, D.cream], 'gores', D.green]]) {
    const t = SMALL[n];
    round(out, 'brick', t.c, [[12.3, 3.5], [22, 2.3]], 5, BRICK, { capTop: false });
    bulb(t.c, 22, t.k, t.R, 4, colors, mode, cap);
  }
  extrude(out, 'white', outwardRing([[13.4, -11.6], [21, -11.6], [23, -7.5], [21, -3], [13.4, -3]]), -1.4, 8.4, WHITE, { topSlot: 'roof', topColor: GREEN });
  bulb([16.6, -7.4], 15.9, 0.53, 2.75, 4, [D.green, D.cream], 'gores', D.green);
  round(out, 'brick', [16.6, -7.4], [[8.3, 2], [15.9, 2]], 4, BRICK, { capTop: false });
  octa(out, 'brick', [0, 0], [[12, 7.4], [29.6, 6.7]], BRICK, { capTop: false });
  octa(out, 'white', [0, 0], [[29.4, 7], [35.5, 4.8]], rgb('d3bba8'), { capTop: false });
  octa(out, 'brick', [0, 0], [[35.4, 4.7], [40, 4.8], [40.4, 4.2], [50.3, 1.2], [54.6, 1.3]], BRICK, { capTop: false });
  round(out, 'gold', [0, 0], [[54.4, 1.3], [55.9, 2], [57.4, 1.3], [59.2, 0.3], [64, 0]], 6, GOLD);
  for (const [x, z] of [[-14.1, 21.9], [-14.4, -23.3]]) {
    const zi = Math.sign(z) * 16,
      zo = z + Math.sign(z) * 2.8;
    extrude(out, 'white', outwardRing([[x - 2.8, zi], [x + 2.8, zi], [x + 2.8, zo], [x - 2.8, zo]]), -1.4, 6.8, WHITE, { topSlot: 'roof', topColor: GREEN });
    round(out, 'tile', [x, z], [[6.8, 2.9], [15, 0]], 5, TENT_GREEN);
  }
  const b = moved(out, [22.65, 15.6], (12.7 * Math.PI) / 180);
  extrude(b, 'brick', outwardRing([[-4.2, -4.2], [4.2, -4.2], [4.2, 4.2], [-4.2, 4.2]]), -1.4, 9.2, BRICK, { topSlot: 'roof', topColor: GREEN });
  round(b, 'glass', [0, 0], [[9.2, 3.4], [13.8, 3.4]], 6, rgb('6b4138'), { capTop: false });
  round(b, 'white', [0, 0], [[13.8, 3.7], [15.2, 3.7]], 6, WHITE, { capTop: false });
  round(b, 'tile', [0, 0], [[15.2, 3.5], [30.8, 0.4]], 6, TENT_DARK);
  round(b, 'dome', [0, 0], [[30.8, 0.6], [31.7, 1.05], [33.4, 0]], 5, D.green);
}

function build(out, detail) {
  podium(out, detail);
  central(out, detail);
  for (const name of Object.keys(TALL)) tall(out, name, detail);
  for (const name of Object.keys(SMALL)) small(out, name, detail);
  chapel(out, detail);
  for (const s of [-1, 1]) porch(out, s, detail);
  belfry(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['brick', 'white', 'roof', 'tile', 'dome', 'gold', 'glass'],
  });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
