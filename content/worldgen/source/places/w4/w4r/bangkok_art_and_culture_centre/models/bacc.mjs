/**
 * Bangkok Art and Culture Centre: a broad curved white wall toward the Pathum Wan crossing, an angular
 * wing under a louvred steel canopy on Rama I Road, and a round drum with a slanting gold rim behind.
 * +Z looks south-east to the forecourt. Plan from the mapped outline, heights from open photographs.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  rgb,
  tri as plainTri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'stucco', roughness: 0.87, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.12 },
  gold: { slot: 'roof', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.2 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.84, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0.16 },
};

const white = ['e4e3dd', 'dfded8', 'e7e6e1'].map(rgb);
const shade = rgb('c9c8c1');
const plinth = rgb('b1b0a6');
const slate = rgb('66718f');
const roofGray = rgb('a3a49e');
const steel = rgb('b4b8b8');
const slat = rgb('8f9596');
const gold = [rgb('c79f45'), rgb('bb933c')];
const parapet = ['7d9ea0', '88a7a8', '7596a0'].map(rgb);
const dark = ['3a474b', '43524f', '333f45'].map(rgb);
const gallery = ['5a6f72', '657a7a', '50666a'].map(rgb);
const timber = rgb('8c6a45');
const ink = rgb('45484a');

const BASE = -4.7;
const FLOOR = 13.8;
const SOFFIT = 18.5;
const WALL = 33;
const RAIL = 34.9;
const WING = 40;
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));

const levels = [
  { bend: 1, drum: 14, slats: 0, pane: 30 },
  { bend: 3, drum: 28, slats: 7, pane: 8 },
  { bend: 5, drum: 44, slats: 16, pane: 3 },
  { bend: 8, drum: 64, slats: 24, pane: 1.5 },
];

// The mapped outline, drawn 0.15 m inside.
const west = [-42.8, -9.2];
const northCorner = [0.1, -39.8];
const east = [38.7, 14.2];
const corner = [-27.1, 12.9];
const joint = [-19.2, 7.45];
const curve = [joint, [-15.3, 10.5], [-6.1, 15.6], [2.9, 18.5], [18.1, 20.2], [29.9, 18.2], east];
// Axes of the wing: along its front wall inward, and along Rama I Road.
const inward = [0.823, -0.568];
const road = [-0.579, -0.815];
const onWing = (a, b) => [corner[0] + inward[0] * a + road[0] * b, corner[1] + inward[1] * a + road[1] * b];
const wingDepth = 16.5;
const wingLength = 27.2;

const drumCenter = [-1, -3];
const drumRadius = 12.8;
const rimHeight = (x, z) => 49.4 - 0.17 * (z - drumCenter[1]) - 0.06 * (x - drumCenter[0]);

function tri(out, slot, a, b, c, color) {
  const [u, v] = [b, c].map((p) => p.map((value, i) => value - a[i]));
  const area = Math.sqrt((u[1] * v[2] - u[2] * v[1]) ** 2 + (u[2] * v[0] - u[0] * v[2]) ** 2 + (u[0] * v[1] - u[1] * v[0]) ** 2);
  if (area > 0.002) plainTri(out, slot, a, b, c, color);
}
function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
function polygon(out, slot, ring, y, color) {
  const at = (i) => [ring[i][0], y, ring[i][1]];
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) tri(out, slot, at(index[i]), at(index[i + 1]), at(index[i + 2]), color);
}
const tone = (color, i) => (Array.isArray(color[0]) ? color[(i * 5 + (i >> 2)) % color.length] : color);

/** Upright strip along a plan line. */
function wall(out, slot, line, y0, y1, color, step = Infinity) {
  let n = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const parts = Math.max(1, Math.round(Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) / step));
    for (let k = 0; k < parts; k++, n++) {
      const [p, q] = [mix(line[i], line[i + 1], k / parts), mix(line[i], line[i + 1], (k + 1) / parts)];
      quad(out, slot, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], tone(color, n));
    }
  }
}
function shelf(out, slot, a, b, y, color) {
  for (let i = 0; i + 1 < a.length; i++) quad(out, slot, [a[i][0], y, a[i][1]], [a[i + 1][0], y, a[i + 1][1]], [b[i + 1][0], y, b[i + 1][1]], [b[i][0], y, b[i][1]], color);
}
/** The plan line moved toward the inside of the building (left of a line that runs west to east). */
function shifted(line, by) {
  return line.map((point, i) => {
    const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [point[0] + ((b[1] - a[1]) / length) * by, point[1] - ((b[0] - a[0]) / length) * by];
  });
}
function smooth(points, steps) {
  const out = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      out.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)));
    }
  }
  return [...out, points.at(-1)];
}
/** Glass set back in a wall with its reveal. */
function window3(out, a, b, y0, y1, back, color, step) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [((b[1] - a[1]) / length) * back, (-(b[0] - a[0]) / length) * back];
  const [p, q] = [a, b].map(([x, z]) => [x + n[0], z + n[1]]);
  wall(out, 'glass', [p, q], y0, y1, color, step);
  shelf(out, 'concrete', [a, b], [p, q], y0, shade);
  shelf(out, 'concrete', [a, b], [p, q], y1, shade);
  for (const [s, t] of [[a, p], [b, q]]) wall(out, 'concrete', [s, t], y0, y1, shade);
}

function body(out, d, o) {
  const front = smooth(curve, o.bend);
  const at = (x) => front.findIndex((p) => p[0] >= x);
  // The open gallery ends where the wall closes toward the east corner.
  const split = Math.max(at(18.1), 1);
  const lowStart = at(-15.31);
  const open = front.slice(0, split + 1);
  const closed = front.slice(split);
  const low = front.slice(lowStart, split + 1);
  wall(out, 'concrete', open, SOFFIT, WALL, white[0]);
  wall(out, 'concrete', closed, BASE, WALL, white[0]);
  wall(out, 'concrete', low, 2.3, FLOOR, white[0]);
  // Gallery: deck, soffit, glass wall behind, rail and two round columns.
  const back = shifted(open, 5);
  back[0] = onWing(wingDepth - 1.5, 0);
  shelf(out, 'concrete', open, back, SOFFIT, white[1]);
  shelf(out, 'roof', low, back.slice(lowStart), FLOOR, roofGray);
  wall(out, 'glass', back, FLOOR, SOFFIT, d ? gallery : gallery[0], o.pane * 1.4);
  wall(out, 'concrete', [front[split], back.at(-1)], FLOOR, SOFFIT, white[1]);
  wall(out, 'glass', shifted(low, 0.12), FLOOR, FLOOR + 1.1, d ? parapet : parapet[0], o.pane);
  if (d) {
    for (const x of [-3.2, 8]) {
      const [cx, cz] = shifted(front, 1.3)[at(x)];
      const n = d > 2 ? 12 : 6;
      const ring = Array.from({ length: n + 1 }, (_, i) => [cx + 0.45 * Math.cos((-i * 2 * Math.PI) / n), cz + 0.45 * Math.sin((-i * 2 * Math.PI) / n)]);
      wall(out, 'concrete', ring, FLOOR, SOFFIT, shade);
    }
  }
  // Ground floor under the curved wall: shop windows, and the entrance beside the wing.
  const inside = shifted(low, 1.4);
  wall(out, 'glass', inside, 0, 2.3, d ? dark : dark[0], o.pane * 2);
  wall(out, 'base', inside, BASE, 0, plinth);
  shelf(out, 'concrete', low, inside, 2.3, shade);
  wall(out, 'concrete', [front[split], inside.at(-1)], BASE, 2.3, shade);
  const hall = [onWing(wingDepth, 0), [-9.5, 4.6]];
  wall(out, 'concrete', [low[0], hall[1]], BASE, FLOOR, white[1]);
  wall(out, 'glass', hall, 0, 5, d ? dark : dark[1], o.pane * 2);
  wall(out, 'concrete', hall, 5, SOFFIT, white[1]);
  wall(out, 'base', hall, BASE, 0, plinth);
  polygon(out, 'base', [joint, low[0], hall[1], hall[0]], 0, plinth);
  // Five slits beside the gallery.
  if (d) {
    for (let k = 0; k < 5; k++) {
      const [p, q] = [mix(closed[0], [29.9, 18.2], 0.52 + k * 0.1), mix(closed[0], [29.9, 18.2], 0.555 + k * 0.1)];
      const bulge = (s) => [s[0], s[1] + 0.95];
      quad(out, 'glass', ...[[bulge(p), 13.4], [bulge(q), 13.4], [bulge(q), 18.6], [bulge(p), 18.6]].map(([s, y]) => [s[0], y, s[1]]), dark[0]);
    }
  }
  // The two straight rear walls, with narrow windows.
  wall(out, 'concrete', [east, northCorner, onWing(wingDepth, wingLength)], BASE, WALL, white[1]);
  if (d) {
    for (const [a, b, count] of [[east, northCorner, d > 1 ? 14 : 8], [northCorner, onWing(wingDepth, wingLength), d > 1 ? 6 : 4]]) {
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(-(b[1] - a[1]) / length) * 0.05, ((b[0] - a[0]) / length) * 0.05];
      for (let k = 0; k < count; k++) {
        const [p, q] = [(k + 0.4) / count, (k + 0.4) / count + 0.9 / length].map((t) => mix(a, b, t)).map(([x, z]) => [x + n[0], z + n[1]]);
        wall(out, 'glass', [p, q], 9 + (k % 3) * 4.4, 27.5, dark[k % 3]);
      }
    }
  }
  // Roof, with the glass parapet on the curve.
  const rear = [northCorner, onWing(wingDepth, wingLength), onWing(wingDepth, 0)];
  polygon(out, 'roof', [...front, ...rear], WALL - 0.7, roofGray);
  const crest = front.slice(d ? 1 : 0);
  wall(out, 'glass', shifted(crest, 0.25), WALL - 0.4, RAIL, d ? parapet : parapet[0], o.pane);
  shelf(out, 'concrete', front, shifted(front, 0.6), WALL, white[2]);
  wall(out, 'concrete', shifted(front, 0.6), WALL - 0.7, WALL, white[1]);
  if (d > 1) wall(out, 'trim', shifted(crest, 0.2), RAIL, RAIL + 0.09, steel);
}

function wing(out, d, o) {
  const [w, c] = [west, corner];
  wall(out, 'concrete', [w, c], 0, WING, white[1]);
  wall(out, 'base', [w, c, joint, onWing(wingDepth, 0)], BASE, 0, plinth);
  // Blue-grey field that has carried a large picture since 2017, left plain here.
  const out2 = (a, b) => onWing(a - 0.06, b);
  wall(out, 'trim', [out2(0, wingLength - 0.3), out2(0, 0.3)], 5.2, 39.4, slate);
  // Front wall: a deep window under the roof and one at gallery height.
  const p = (a) => onWing(a, 0);
  const rows = [[0, 14], [14, SOFFIT, 1.1, 14.6], [SOFFIT, 32.1], [32.1, 36.7, 1.1, wingDepth - 0.8], [36.7, WING]];
  for (const [y0, y1, a, b] of rows) {
    if (a === undefined) wall(out, 'concrete', [p(0), p(wingDepth)], y0, y1, white[0]);
    else {
      wall(out, 'concrete', [p(0), p(a)], y0, y1, white[0]);
      wall(out, 'concrete', [p(b), p(wingDepth)], y0, y1, white[0]);
      window3(out, p(a), p(b), y0, y1, 0.7, y0 < 20 ? timber : d ? gallery : gallery[1], o.pane);
      if (y0 < 20 && d) wall(out, 'glass', [onWing(a, 0.35), onWing(a + 3.4, 0.35)], y0, y1, gallery[2]);
    }
  }
  wall(out, 'concrete', [p(wingDepth), onWing(wingDepth, wingLength)], WALL - 0.7, WING, white[1]);
  wall(out, 'concrete', [onWing(wingDepth, wingLength), w], BASE, WING, white[1]);
  polygon(out, 'roof', [p(0), p(wingDepth), onWing(wingDepth, wingLength), onWing(0, wingLength)], WING, roofGray);
  if (d > 1) {
    for (let k = 0; k < 9; k++) wall(out, 'glass', [out2(0, 25.6 - k * 1.7), out2(0, 25 - k * 1.7)], 1, 4.4, dark[k % 3]);
  }
  canopy(out, d, o);
}

/** Steel canopy of slats on a tubular rim, reaching 3 m over both street walls. */
function canopy(out, d, o) {
  const [a0, a1, b0, b1] = [-3, wingDepth, -3, wingLength + 0.6];
  const at = (a, b, dy = 0) => {
    const [x, z] = onWing(a, b);
    return [x, 42.1 - 0.06 * (a - a0) - 0.045 * (b - b0) + dy, z];
  };
  if (!o.slats) {
    quad(out, 'trim', at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1), slat);
    return;
  }
  const edges = [[at(a0, b0), at(a1, b0)], [at(a0, b0), at(a0, b1)], [at(a1, b0), at(a1, b1)], [at(a0, b1), at(a1, b1)]];
  for (const [i, [s, t]] of edges.entries()) beam(out, 'trim', s, t, i < 2 ? 0.75 : 0.35, i < 2 ? 0.75 : 0.35, steel);
  for (let k = 0; k < o.slats; k++) {
    const a = lerp(a0 + 0.9, a1 - 0.5, k / (o.slats - 1));
    beam(out, 'trim', at(a, b0 + 0.3), at(a, b1 - 0.2), d > 1 ? 0.34 : 1.1, 0.09, steel);
  }
  for (let k = 0; k <= 7; k++) {
    if (d < 2 && k % 2) continue;
    const b = lerp(b0 + 2.6, b1 - 1.6, k / 7);
    beam(out, 'trim', at(a0 + 0.3, b, -0.3), at(a1 - 0.2, b, -0.3), 0.2, 0.42, slat);
    for (const a of [0.7, 9, wingDepth - 0.8]) {
      const top = at(a, b, -0.45);
      if (d > 1 && b > 0.3) beam(out, 'trim', [top[0], WING, top[2]], top, 0.2, 0.2, slat);
    }
  }
}

function drum(out, d, o) {
  const n = o.drum;
  const ring = (r, i) => {
    const t = (-i * 2 * Math.PI) / n;
    return [drumCenter[0] + r * Math.cos(t), drumCenter[1] + r * Math.sin(t)];
  };
  const point = (r, i, dy) => {
    const [x, z] = ring(r, i);
    const [ux, uz] = ring(drumRadius, i);
    return [x, rimHeight(ux, uz) + dy, z];
  };
  const foot = (r, i, y) => { const [x, z] = ring(r, i); return [x, y, z]; };
  for (let i = 0; i < n; i++) {
    const j = i + 1;
    quad(out, 'concrete', foot(drumRadius, i, WALL - 0.7), foot(drumRadius, j, WALL - 0.7), point(drumRadius, j, -1), point(drumRadius, i, -1), white[0]);
    quad(out, 'gold', point(drumRadius + 0.35, i, -1.05), point(drumRadius + 0.35, j, -1.05), point(drumRadius + 0.35, j, 0), point(drumRadius + 0.35, i, 0), gold[0]);
    quad(out, 'gold', point(drumRadius, i, -1.05), point(drumRadius, j, -1.05), point(drumRadius + 0.35, j, -1.05), point(drumRadius + 0.35, i, -1.05), gold[1]);
    quad(out, 'gold', point(drumRadius + 0.35, i, 0), point(drumRadius + 0.35, j, 0), point(drumRadius - 0.6, j, 0), point(drumRadius - 0.6, i, 0), gold[1]);
    quad(out, 'concrete', point(drumRadius - 0.6, i, 0), point(drumRadius - 0.6, j, 0), foot(drumRadius - 0.6, j, 44.4), foot(drumRadius - 0.6, i, 44.4), white[1]);
    tri(out, 'roof', foot(drumRadius - 0.6, i, 44.4), foot(drumRadius - 0.6, j, 44.4), [drumCenter[0], 44.4, drumCenter[1]], roofGray);
    // Skylight over the round atrium.
    tri(out, 'glass', foot(7, i, 44.45), foot(7, j, 44.45), [drumCenter[0], 46.1, drumCenter[1]], parapet[d ? i % 3 : 0]);
    // A lower wall wraps the rear of the drum.
    const t = (i / n) * 2 * Math.PI;
    if (Math.cos(t - 0.9) > 0.25) {
      quad(out, 'concrete', foot(drumRadius + 1.9, i, WALL - 0.7), foot(drumRadius + 1.9, j, WALL - 0.7), foot(drumRadius + 1.9, j, 44.6), foot(drumRadius + 1.9, i, 44.6), white[1]);
      quad(out, 'roof', foot(drumRadius + 1.9, i, 44.6), foot(drumRadius + 1.9, j, 44.6), foot(drumRadius, j, 44.6), foot(drumRadius, i, 44.6), roofGray);
      for (const [k, edge] of [[-1, i], [1, j]]) {
        const u = ((i + k) / n) * 2 * Math.PI;
        if (Math.cos(u - 0.9) <= 0.25) quad(out, 'concrete', foot(drumRadius, edge, WALL - 0.7), foot(drumRadius + 1.9, edge, WALL - 0.7), foot(drumRadius + 1.9, edge, 44.6), foot(drumRadius, edge, 44.6), white[1]);
      }
    }
  }
  if (d > 1) {
    for (let k = 0; k < 3; k++) {
      const [a, b] = [2.36 - k * 0.13, 2.29 - k * 0.13].map((t) => [drumCenter[0] + (drumRadius + 0.05) * Math.cos(t), drumCenter[1] + (drumRadius + 0.05) * Math.sin(t)]);
      wall(out, 'glass', [a, b], 33.6 + k * 0.4, 37.4, dark[0]);
    }
  }
  // Sail-like gold edge that swings from the drum up to a wedge at the east corner.
  const wedge = [[37.9, 13.2], [30.4, 2.6], [26.2, 6.6], [33.4, 14.8]];
  const top = [42, 37.5, 36.5, 40.5];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, 'concrete', [wedge[i][0], WALL - 0.7, wedge[i][1]], [wedge[j][0], WALL - 0.7, wedge[j][1]], [wedge[j][0], top[j], wedge[j][1]], [wedge[i][0], top[i], wedge[i][1]], white[i % 2]);
  }
  quad(out, 'roof', ...wedge.map(([x, z], i) => [x, top[i], z]), white[2]);
  const sail = smooth([[8.4, 35.6, 6.6], [16, 34.9, 9.4], [25, 36.6, 12], [33, 40.2, 15], [37.6, 43.2, 14.3]], d ? 1 + d : 1);
  for (let i = 0; i + 1 < sail.length; i++) {
    const [p, q] = [sail[i], sail[i + 1]];
    const inner = ([x, y, z]) => [x - 0.9, y - 0.35, z - 2.6];
    quad(out, 'gold', [p[0], p[1] - 0.8, p[2]], [q[0], q[1] - 0.8, q[2]], q, p, gold[0]);
    quad(out, 'gold', p, q, inner(q), inner(p), gold[1]);
    quad(out, 'gold', [p[0], p[1] - 0.8, p[2]], [q[0], q[1] - 0.8, q[2]], inner(q), inner(p), gold[1]);
  }
}

function forecourt(out, d) {
  // Curved gold canopy over the entrance beside the wing.
  const edge = smooth([[-23.6, 3.8, 17.1], [-19, 3.1, 18.6], [-14, 3.2, 18.8], [-9.6, 4.2, 17.6]], d ? 1 + d : 1);
  const back = smooth([[-20.4, 5.8, 8.35], [-17.5, 5.3, 9.3], [-14.6, 5.1, 11.2], [-9.6, 4.9, 14.4]], d ? 1 + d : 1);
  const down = ([x, y, z]) => [x, y - 0.28, z];
  const rows = d > 1 ? 4 : 1;
  for (let i = 0; i + 1 < edge.length; i++) {
    for (let k = 0; k < rows; k++) {
      const [a, b, c, e] = [mix(edge[i], back[i], k / rows), mix(edge[i + 1], back[i + 1], k / rows), mix(edge[i + 1], back[i + 1], (k + 1) / rows), mix(edge[i], back[i], (k + 1) / rows)];
      quad(out, 'gold', a, b, c, e, gold[(i + k) % 2]);
      quad(out, 'gold', down(a), down(b), down(c), down(e), gold[1]);
    }
    quad(out, 'gold', down(edge[i]), down(edge[i + 1]), edge[i + 1], edge[i], gold[1]);
    quad(out, 'gold', down(back[i]), down(back[i + 1]), back[i + 1], back[i], gold[1]);
  }
  for (const i of [0, edge.length - 1]) quad(out, 'gold', down(edge[i]), down(back[i]), back[i], edge[i], gold[1]);
  // Three free-standing blades with slanting gold tops.
  for (const [x, z, w, high, low] of [[-10.4, 34, 2, 15.6, 14.4], [-5.6, 36.6, 2.4, 9.6, 6.9], [4.2, 38.6, 2.2, 11.1, 9.3]]) {
    const ring = [[x - w / 2, z + 0.45], [x + w / 2, z + 0.45], [x + w / 2, z - 0.45], [x - w / 2, z - 0.45]];
    const h = [high, low, low, high];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const p = (k, y) => [ring[k][0], y, ring[k][1]];
      quad(out, 'concrete', p(i, BASE), p(j, BASE), p(j, h[j] - 0.4), p(i, h[i] - 0.4), white[i % 2]);
      const o = (k, y) => [x + (ring[k][0] - x) * 1.08, y, z + (ring[k][1] - z) * 1.3];
      quad(out, 'gold', o(i, h[i] - 0.4), o(j, h[j] - 0.4), o(j, h[j]), o(i, h[i]), gold[0]);
    }
    quad(out, 'gold', ...[0, 1, 2, 3].map((k) => [x + (ring[k][0] - x) * 1.08, h[k], z + (ring[k][1] - z) * 1.3]), gold[1]);
  }
}

/** Capitals as strokes [x0, y0, x1, y1] on a cell 0.7 wide and 1 high. */
const glyphs = {
  A: [[0.05, 0, 0.35, 1], [0.65, 0, 0.35, 1], [0.18, 0.36, 0.52, 0.36]],
  B: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.55, 0.95], [0.08, 0.52, 0.58, 0.52], [0.08, 0.05, 0.58, 0.05], [0.58, 0.05, 0.58, 0.95]],
  C: [[0.08, 0.1, 0.08, 0.9], [0.08, 0.94, 0.62, 0.94], [0.08, 0.06, 0.62, 0.06]],
  D: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.45, 0.95], [0.08, 0.05, 0.45, 0.05], [0.45, 0.95, 0.62, 0.7], [0.62, 0.7, 0.62, 0.3], [0.62, 0.3, 0.45, 0.05]],
  E: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.6, 0.95], [0.08, 0.5, 0.52, 0.5], [0.08, 0.05, 0.6, 0.05]],
  G: [[0.08, 0.1, 0.08, 0.9], [0.08, 0.94, 0.62, 0.94], [0.08, 0.06, 0.62, 0.06], [0.62, 0.06, 0.62, 0.48], [0.38, 0.48, 0.62, 0.48]],
  K: [[0.08, 0, 0.08, 1], [0.08, 0.45, 0.6, 1], [0.24, 0.6, 0.62, 0]],
  L: [[0.08, 0, 0.08, 1], [0.08, 0.05, 0.58, 0.05]],
  N: [[0.08, 0, 0.08, 1], [0.62, 0, 0.62, 1], [0.08, 1, 0.62, 0]],
  O: [[0.08, 0.05, 0.08, 0.95], [0.62, 0.05, 0.62, 0.95], [0.08, 0.95, 0.62, 0.95], [0.08, 0.05, 0.62, 0.05]],
  R: [[0.08, 0, 0.08, 1], [0.08, 0.95, 0.58, 0.95], [0.58, 0.95, 0.58, 0.5], [0.08, 0.5, 0.58, 0.5], [0.3, 0.5, 0.62, 0]],
  T: [[0.35, 0, 0.35, 1], [0.03, 0.95, 0.67, 0.95]],
  U: [[0.08, 0.05, 0.08, 1], [0.62, 0.05, 0.62, 1], [0.08, 0.05, 0.62, 0.05]],
};

/** The English name on the curved wall, set letter by letter along the curve. */
function name(out, o) {
  const front = smooth(curve, o.bend);
  const lengths = [0];
  for (let i = 1; i < front.length; i++) lengths.push(lengths[i - 1] + Math.hypot(front[i][0] - front[i - 1][0], front[i][1] - front[i - 1][1]));
  const along = (s) => {
    const i = Math.max(1, lengths.findIndex((l) => l >= s));
    const t = (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
    const [a, b] = [front[i - 1], front[i]];
    const [p, l] = [mix(a, b, t), Math.hypot(b[0] - a[0], b[1] - a[1])];
    return [p[0] - ((b[1] - a[1]) / l) * 0.13, p[1] + ((b[0] - a[0]) / l) * 0.13];
  };
  const text = 'BANGKOK ART AND CULTURE CENTRE';
  const [size, pitch, start] = [0.86, 0.72, lengths.at(-1) - 0.9 - text.length * 0.72];
  [...text].forEach((letter, index) => {
    for (const [x0, y0, x1, y1] of glyphs[letter] ?? []) {
      const at = (x, y) => { const [px, pz] = along(start + index * pitch + x * size * 0.8); return [px, 20.3 + y * size, pz]; };
      beam(out, 'trim', at(x0, y0), at(x1, y1), 0.12, 0.12, ink);
    }
  });
}

function build(out, d) {
  const o = levels[d];
  body(out, d, o);
  wing(out, d, o);
  drum(out, d, o);
  forecourt(out, d);
  if (d > 2) name(out, o);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
