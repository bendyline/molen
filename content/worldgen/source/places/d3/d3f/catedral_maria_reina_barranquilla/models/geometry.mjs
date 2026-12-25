/** The tapered nave, seven-kite glazed screen, glass pyramid and columned east porch of María Reina. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.81, metallic: 0 },
  footing: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.85, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.78, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.61, metallic: 0.24 },
  doors: { slot: 'door', graph: 'wood_vertical', roughness: 0.75, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Dark leaded cathedral glass',
    roughness: 0.27,
    metallic: 0.12,
  },
};
const tone = {
  white: rgb('f2f0e8'),
  cream: rgb('dccfae'),
  concrete: rgb('cfc6b2'),
  fascia: rgb('c9ba96'),
  travertine: rgb('ab9671'),
  column: rgb('b8a580'),
  stone: rgb('978e7e'),
  tread: rgb('b0a897'),
  roof: rgb('929b96'),
  joint: rgb('b3a688'),
  glass: rgb('41454a'),
  sideGlass: rgb('4c5154'),
  lattice: rgb('a39d90'),
  metal: rgb('6c695c'),
  rail: rgb('e4e1d8'),
  wood: rgb('5f4634'),
  doorDark: rgb('3a2c22'),
};
const { left, right } = site.facade;
const middle = (left + right) * 0.5;
const ref = 'palette:#ffffff';
const lerp = (a, b, t) => a + (b - a) * t;

function face(out, slot, points, direction, color) {
  const unique = points.filter(
    (p, i) => !points.slice(0, i).some((q) => p.every((v, j) => Math.abs(v - q[j]) < 0.000001)),
  );
  if (unique.length < 3) return;
  const n = normalFor(...unique);
  const p = n.reduce((sum, t, i) => sum + t * direction[i], 0) > 0 ? unique : [...unique].reverse();
  const normal = normalFor(...p);
  if (p.length === 3)
    out.addTriangle(
      slot,
      ref,
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, normal, color);
}

function slab(out, slot, ring, y, dir, color) {
  const indices = triangulate(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => [ring[j][0], y, ring[j][1]]);
    face(out, slot, p, [0, dir, 0], color);
  }
}

function wallEdges(ring) {
  return ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const size = Math.hypot(u - x, v - z),
      dx = (u - x) / size,
      dz = (v - z) / size;
    const point = (t, y, d = 0) => [x + t * (u - x) + d * dz, y, z + t * (v - z) - d * dx];
    return { size, point, normal: [dz, 0, -dx] };
  });
}

function wallPanel(out, slot, edge, a, b, lo, hi, depth, color) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(a, lo, depth), p(b, lo, depth), p(b, hi, depth), p(a, hi, depth)],
    edge.normal,
    color,
  );
}

/** A shallow parabolic saddle in each concrete roof bay, rising toward the façade screen that hides it. */
function roofHeight(u, z) {
  const first = site.roofRows[0][0];
  const v = (z - first) / (site.front - first);
  const phase = (u * 7) % 1;
  const saddle = (1 - Math.abs(2 * phase - 1)) * (0.37 + 1.1 * v);
  const crown = (1 - Math.abs(2 * u - 1)) * 0.8 * v;
  return 15 + 10.6 * v + 1.3 * v * v + saddle + crown;
}

function hallRoof(out, detail) {
  const widthSlices = detail < 0 ? 7 : detail === 0 ? 14 : 28;
  const rows = site.roofRows;
  const point = ([z, x, r], u) => [lerp(x, r, u), roofHeight(u, z), z];
  for (let j = 0; j < rows.length - 1; j++) {
    for (let k = 0; k < widthSlices; k++) {
      const a = k / widthSlices,
        b = (k + 1) / widthSlices;
      face(
        out,
        'roof',
        [point(rows[j], a), point(rows[j], b), point(rows[j + 1], b), point(rows[j + 1], a)],
        [0, 1, 0],
        tone.roof,
      );
    }
  }
  if (detail < 1) return;
  for (let band = 1; band < 7; band++) {
    const u = band / 7;
    for (let j = 0; j < rows.length - 1; j++) {
      const a = point(rows[j], u),
        b = point(rows[j + 1], u);
      beam(out, 'roof', a, b, 0.112, 0.112, tone.concrete);
    }
  }
}

function blankWall(out, detail) {
  const roofEdge = (side, p) => roofHeight(side, p[2]);
  for (const [index, edge] of wallEdges(site.nave).entries()) {
    const a = edge.point(0, site.deck),
      b = edge.point(1, site.deck);
    wallPanel(out, 'footing', edge, 0, 1, site.footing, site.deck, 0, tone.stone);
    if (Math.abs(a[2] - site.front) < 0.001 && Math.abs(b[2] - site.front) < 0.001) continue;
    const side = edge.point(0.5, 0)[0] < middle ? 0 : 1;
    const divisions = Math.max(1, Math.ceil(edge.size / 3.3));
    for (let j = 0; j < divisions; j++) {
      const x = j / divisions,
        y = (j + 1) / divisions;
      const top = (t) => {
        const p = edge.point(t, 0);
        return edge.point(t, roofEdge(side, p));
      };
      face(
        out,
        'wall',
        [edge.point(x, site.deck), edge.point(y, site.deck), top(y), top(x)],
        edge.normal,
        tone.cream,
      );
    }
    if (
      detail < 0 ||
      edge.size < 8.7 ||
      Math.max(a[2], b[2]) < -12 ||
      site.sharedNaveEdges.includes(index)
    )
      continue;
    const leftCount = edge.size > 25 ? 3 : edge.size > 16 ? 2 : 1;
    const low = site.deck + 0.78;
    for (let j = 0; j < leftCount; j++) {
      const center = (j + 0.5) / leftCount;
      const half = Math.min(0.24 / leftCount, 2.42 / edge.size);
      const apex = Math.min(roofEdge(side, edge.point(center, 0)) - 1.4, 25.2);
      const z = 0.022;
      wallPanel(
        out,
        'wall',
        edge,
        center - half - 0.008,
        center + half + 0.008,
        low - 0.26,
        apex + 0.25,
        z,
        tone.concrete,
      );
      wallPanel(
        out,
        'glass',
        edge,
        center - half,
        center + half,
        low,
        apex,
        z + 0.012,
        tone.sideGlass,
      );
      if (detail < 1) continue;
      for (let k = 1; k < 10; k++) {
        const y = lerp(low, apex, k / 10);
        wallPanel(
          out,
          'trim',
          edge,
          center - half,
          center + half,
          y - 0.023,
          y + 0.023,
          z + 0.021,
          tone.metal,
        );
      }
      for (const t of [center - half, center, center + half])
        wallPanel(out, 'trim', edge, t - 0.001, t + 0.001, low, apex, z + 0.028, tone.metal);
    }
  }
}

/** Facade x for a fraction of the screen width, read from the plaza photograph. */
const across = (u) => lerp(left, right, u);
const bays = [0.118, 0.22, 0.329, 0.45, 0.575, 0.693, 0.798, 0.893];
const tips = [0.132, 0.248, 0.374, 0.51, 0.647, 0.77, 0.871];
const shoulder = 22.8;
const tipY = site.balcony + 2.25;
const screen = 0.95;
const glassZ = site.front - 0.42;
const parapet = (u) => 29.5 + (1 - Math.abs(2 * u - 1) ** 1.6) * 0.95;
const peak = (k) => 24.55 + 0.32 * (3 - Math.abs(k - 3)) * 0.6;

function strip(out, slot, a, b, width, z, color) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy),
    [u, v] = [(-dy / n) * (width / 2), (dx / n) * (width / 2)];
  face(
    out,
    slot,
    [
      [a[0] - u, a[1] - v, z],
      [b[0] - u, b[1] - v, z],
      [b[0] + u, b[1] + v, z],
      [a[0] + u, a[1] + v, z],
    ],
    [0, 0, 1],
    color,
  );
}

/** One kite: a low peak between two shoulders, tapering to a point above the balcony. */
function kite(out, k, detail) {
  const a = [across(bays[k]), shoulder],
    b = [across(bays[k + 1]), shoulder],
    top = [across((bays[k] + bays[k + 1]) / 2), peak(k)],
    tip = [across(tips[k]), tipY];
  const at = ([x, y], z = glassZ) => [x, y, z];
  face(out, 'glass', [at(tip), at(b), at(top), at(a)], [0, 0, 1], tone.glass);
  // The cream wall stands in front of the glass: its soffit closes the zigzag opening.
  for (const [p, q] of [
    [a, top],
    [top, b],
  ])
    face(
      out,
      'wall',
      [at(p), at(q), at(q, site.front), at(p, site.front)],
      [0, -1, 0],
      tone.joint,
    );
  const lines = [0, 4, 7, 10][detail + 1];
  const onTop = (t) =>
    t < 0.5
      ? [lerp(a[0], top[0], 2 * t), lerp(a[1], top[1], 2 * t)]
      : [lerp(top[0], b[0], 2 * t - 1), lerp(top[1], b[1], 2 * t - 1)];
  const width = [0, 0.2, 0.12, 0.09][detail + 1];
  for (let i = 1; i < lines; i++) {
    const t = i / lines,
      head = onTop(t);
    strip(
      out,
      'trim',
      head,
      [lerp(tip[0], b[0], t), lerp(tip[1], b[1], t)],
      width,
      glassZ + 0.035,
      tone.lattice,
    );
    strip(
      out,
      'trim',
      head,
      [lerp(tip[0], a[0], 1 - t), lerp(tip[1], a[1], 1 - t)],
      width,
      glassZ + 0.07,
      tone.lattice,
    );
  }
}

/** The white folded spikes between the kites: each fold leans out over the balcony. */
function spikes(out) {
  const base = site.balcony,
    fold = 2.5;
  for (let k = 0; k <= 7; k++) {
    const x = across(bays[k]),
      apex = [x, shoulder, glassZ];
    const foot = [x, base, k === 0 || k === 7 ? glassZ : glassZ + fold];
    for (const side of [k - 1, k]) {
      if (side < 0 || side > 6) continue;
      const tx = across(tips[side]),
        tip = [tx, tipY, glassZ],
        low = [tx, base, glassZ];
      face(out, 'wall', [apex, tip, foot], [0, 0, 1], tone.white);
      face(out, 'wall', [tip, low, foot], [0, 0, 1], tone.white);
    }
  }
}

function gableFace(out, detail) {
  const z = site.front,
    base = site.balcony,
    first = bays[0],
    last = bays[7];
  const p = (u, y, d = 0) => [across(u), y, z - d];
  const cream = (points) => face(out, 'wall', points, [0, 0, 1], tone.cream);
  for (const [a, b] of [
    [0, first],
    [last, 1],
  ]) {
    cream([p(a, base), p(b, base), p(b, parapet(b)), p(a, parapet(a))]);
    // Reveal between the cream wall and the recessed kites.
    const u = a === 0 ? first : last;
    face(
      out,
      'wall',
      [p(u, base), p(u, shoulder), [across(u), shoulder, glassZ], [across(u), base, glassZ]],
      [a === 0 ? 1 : -1, 0, 0],
      tone.cream,
    );
  }
  for (let k = 0; k < 7; k++) {
    const a = bays[k],
      b = bays[k + 1],
      m = (a + b) / 2;
    cream([p(a, shoulder), p(m, peak(k)), p(m, parapet(m)), p(a, parapet(a))]);
    cream([p(m, peak(k)), p(b, shoulder), p(b, parapet(b)), p(m, parapet(m))]);
    kite(out, k, detail);
  }
  spikes(out);
  // Back, top and ends of the free-standing screen above the roof.
  const cuts = [0, first, 0.33, 0.5, 0.67, last, 1];
  for (let i = 0; i < cuts.length - 1; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const [ya, yb] = [parapet(a), parapet(b)];
    face(
      out,
      'wall',
      [p(b, 22, screen), p(a, 22, screen), p(a, ya, screen), p(b, yb, screen)],
      [0, 0, -1],
      tone.concrete,
    );
  }
  const crest = [0, ...bays.slice(0, 7).flatMap((a, k) => [a, (a + bays[k + 1]) / 2]), last, 1];
  for (let i = 0; i < crest.length - 1; i++) {
    const [a, b] = [crest[i], crest[i + 1]];
    face(
      out,
      'wall',
      [p(a, parapet(a)), p(b, parapet(b)), p(b, parapet(b), screen), p(a, parapet(a), screen)],
      [0, 1, 0],
      tone.concrete,
    );
  }
  for (const u of [0, 1])
    face(
      out,
      'wall',
      [p(u, site.deck), p(u, parapet(u)), p(u, parapet(u), screen), p(u, site.deck, screen)],
      [u ? 1 : -1, 0, 0],
      tone.cream,
    );
  if (detail < 1) return;
  for (const u of [first, last])
    strip(
      out,
      'wall',
      [across(u), shoulder + 0.05],
      [across(u), parapet(u) - 0.1],
      0.16,
      z + 0.03,
      tone.joint,
    );
  for (const u of [0.057, 0.958]) {
    const x = across(u);
    box(out, 'doors', [x - 0.75, base, z - 0.1], [x + 0.75, base + 2.2, z + 0.06], tone.wood);
  }
}

/** The half pyramid of leaded glass that rises directly behind the screen. */
function skylight(out, detail) {
  const x = across(0.51),
    z = site.front - screen - 0.2;
  const tip = [x, 38, z - 1.2];
  const seat = (u, d) => roofHeight(u, site.front - d) - 0.5;
  const ring = [
    [x - 11, 28.6, z],
    [x + 11, 28.6, z],
    [x + 5.6, seat(0.6, 15), z - 14],
    [x - 5.6, seat(0.4, 15), z - 14],
  ];
  const lines = [0, 4, 7, 9][detail + 1];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const outward = [
      [0, 0.2, 1],
      [1, 0.6, 0],
      [0, 0.6, -1],
      [-1, 0.6, 0],
    ][i];
    face(out, 'glass', [a, b, tip], outward, tone.glass);
    if (detail >= 0) beam(out, 'trim', a, tip, 0.2, 0.2, tone.lattice);
    if (detail < 1 || i === 2) continue;
    const on = (p, q, t) => p.map((v, k) => lerp(v, q[k], t));
    for (let j = 1; j < lines; j++) {
      const foot = on(a, b, j / lines);
      beam(out, 'trim', foot, on(b, tip, 1 - j / lines), 0.09, 0.09, tone.lattice);
      beam(out, 'trim', foot, on(a, tip, j / lines), 0.09, 0.09, tone.lattice);
    }
  }
  if (detail >= 0)
    beam(out, 'trim', [x, 28.6, z + 0.02], [x, 38, tip[2] + 0.02], 0.2, 0.2, tone.lattice);
}

/** Front edge of the porch at x, from the mapped outline. */
function porchEdge(x) {
  const line = [0, 5, 4, 3].map((i) => site.porch[i]);
  const j = line.findIndex((p, i) => i > 0 && x <= p[0]);
  const [a, b] = j < 1 ? [line[0], line[1]] : [line[j - 1], line[j]];
  return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
}
// Offsets of the ten pillars from the middle, wider toward the main door, from the photograph.
const pillars = [-25.1, -20.3, -15.2, -9.1, -3, 3.6, 10.2, 15.3, 20.3, 24.9];

function platform(out, detail) {
  const y = site.balcony,
    z = site.front,
    deck = site.deck,
    thick = 0.95;
  slab(out, 'wall', site.porch, y, 1, tone.concrete);
  slab(out, 'wall', site.porch, y - thick, -1, tone.fascia);
  slab(out, 'footing', site.porch, deck, 1, tone.tread);
  for (const edge of wallEdges(site.porch)) {
    if (Math.abs(edge.point(0.5, 0)[2] - z) < 0.06) continue;
    wallPanel(out, 'wall', edge, 0, 1, y - thick, y, 0, tone.fascia);
    wallPanel(out, 'footing', edge, 0, 1, site.footing, deck, 0, tone.stone);
    if (detail < 1) continue;
    const rails = detail > 1 ? [0.36, 0.7, 1.05] : [1.05];
    for (const h of rails)
      beam(out, 'trim', edge.point(0, y + h, -0.15), edge.point(1, y + h, -0.15), 0.07, 0.07, tone.rail);
    const posts = Math.max(2, Math.round(edge.size / (detail > 1 ? 2.1 : 4.2)));
    for (let i = 0; i <= posts; i++)
      beam(
        out,
        'trim',
        edge.point(i / posts, y, -0.15),
        edge.point(i / posts, y + 1.05, -0.15),
        0.07,
        0.07,
        tone.rail,
      );
  }
  for (const offset of pillars) {
    const x = middle + offset,
      r = 0.5,
      cz = porchEdge(x) - 1.1;
    box(out, 'wall', [x - r, deck - 0.05, cz - r], [x + r, y - thick, cz + r], tone.column);
  }
  // Three portals in the travertine wall under the balcony.
  const doors = [
    [-17.8, 1.2, 3.9],
    [0.2, 1.9, 4.5],
    [17.8, 1.2, 3.9],
  ].map(([d, half, high]) => [middle + d - half, middle + d + half, deck + high]);
  const ceiling = y - thick;
  const wall = (a, b, lo, hi) =>
    face(
      out,
      'wall',
      [
        [a, lo, z],
        [b, lo, z],
        [b, hi, z],
        [a, hi, z],
      ],
      [0, 0, 1],
      tone.travertine,
    );
  let from = left;
  for (const [a, b, top] of doors) {
    wall(from, a, deck, ceiling);
    wall(a, b, top, ceiling);
    box(out, 'doors', [a - 0.1, deck, z - 0.3], [b + 0.1, top + 0.05, z - 0.2], tone.doorDark);
    if (detail >= 0) {
      box(out, 'wall', [a - 0.42, deck, z - 0.25], [a, top + 0.42, z + 0.16], tone.column);
      box(out, 'wall', [b, deck, z - 0.25], [b + 0.42, top + 0.42, z + 0.16], tone.column);
      box(out, 'wall', [a, top, z - 0.25], [b, top + 0.42, z + 0.16], tone.column);
    }
    if (detail > 0)
      for (const t of [1 / 4, 2 / 4, 3 / 4])
        box(
          out,
          'doors',
          [lerp(a, b, t) - 0.04, deck + 0.05, z - 0.21],
          [lerp(a, b, t) + 0.04, top, z - 0.14],
          tone.wood,
        );
    from = b;
  }
  wall(from, right, deck, ceiling);
}

function steps(out, detail) {
  const line = site.stairThresholds.filter((_, i) => detail >= 0 || i % 2 === 0);
  const rows = detail < 0 ? 4 : detail === 0 ? 8 : 14;
  // The flight starts 4.4 m in front of the mapped porch edge, below the forecourt, and lands on it.
  const at = (point, row, isNear) => {
    const t = row / rows,
      n = (row + Number(isNear)) / rows;
    return [
      point[0],
      lerp(point[1] - 0.9, site.deck, t),
      lerp(point[2] + 4.4, porchEdge(point[0]) - 0.15, n),
    ];
  };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i],
        b = line[i + 1];
      face(
        out,
        'footing',
        [at(a, j, false), at(b, j, false), at(b, j, true), at(a, j, true)],
        [0, 1, 0],
        tone.tread,
      );
      face(
        out,
        'footing',
        [at(a, j, true), at(b, j, true), at(b, j + 1, false), at(a, j + 1, false)],
        [0, 0, 1],
        tone.stone,
      );
    }
  }
  for (const [d, i] of [
    [-1, 0],
    [1, line.length - 1],
  ]) {
    const p = line[i];
    for (let j = 0; j < rows; j++) {
      const a = at(p, j, false),
        b = at(p, j, true);
      face(
        out,
        'footing',
        [a, b, [b[0], site.footing, b[2]], [a[0], site.footing, a[2]]],
        [d, 0, 0],
        tone.stone,
      );
    }
  }
}

function build(out, detail) {
  blankWall(out, detail);
  hallRoof(out, detail);
  gableFace(out, detail);
  skylight(out, detail);
  platform(out, detail);
  steps(out, detail);
}
export const buildSkyline = (out) => build(out, -1);
export const buildDistrict = (out) => build(out, 0);
export const buildStreet = (out) => build(out, 1);
export const buildCloseup = (out) => build(out, 2);
