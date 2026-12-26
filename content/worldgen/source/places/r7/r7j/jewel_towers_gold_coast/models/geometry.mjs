/**
 * Jewel towers, Gold Coast: three cut-crystal towers on a red-brown folded podium. Metres, y 0 at the
 * street. Plan: OpenStreetMap podium and tower outlines. The corner points of the facets were
 * measured in an open photograph from the west (camera solved against the mapped corners) and in two
 * open photographs from the beach.
 */
import {
  beam,
  cross,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  podium: { graph: 'metal_painted', slot: 'wall', roughness: 0.72, metallic: 0.05 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.05 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.3, metallic: 0.15 },
};
const copper = [rgb('7a4b40'), rgb('8c5a4c'), rgb('6a4037')],
  paving = rgb('a39d90'),
  terrace = rgb('8f958a'),
  white = rgb('eceae3'),
  gold = rgb('c08a3e'),
  blue = rgb('2f4d6b'),
  blueLight = rgb('38587a'),
  dark = rgb('232d38'),
  slab = rgb('6c808e'),
  finDark = rgb('323e48'),
  finLight = rgb('8d979b'),
  shop = rgb('3a4247');

const podiumOutline = [
  [76.8, -14], [66.5, 6.5], [60, 14.8], [30.2, 44.9], [17.9, 52.4], [5.9, 39.5], [-2.7, 29.4],
  [26.8, -2], [25.2, -8.7], [27.3, -11.2], [26.2, -12], [28.3, -16.1], [16.8, -18.7], [8.5, -8.6],
  [-2.5, -10.6], [-13.8, -10.3], [-19.5, 11.9], [-22.1, 20], [-27.4, 26], [-39.2, 25.8],
  [-49.2, 21.3], [-62.3, 16.2], [-76.7, 8], [-75.3, 1.3], [-61.8, -16.5], [-56.7, -20.9],
  [-45.3, -19.8], [-39.6, -22.1], [-37.8, -24.7], [-34.6, -37.5], [-16.8, -52.4], [6.4, -48.1],
  [18.5, -43], [18.9, -35], [28.2, -25.8], [34.9, -25.6], [51.4, -29.1], [56, -28.3],
];
const P0 = 10.4; // terrace level, foot of the towers

/**
 * One tower: named corner points, and facets as [points, kind]. Kinds: g plain glass, b glass behind
 * balcony bands, f glass behind upright fins, r roof glass.
 */
const towers = [
  {
    // north tower, 41 levels
    floors: 41,
    axis: [50, -9],
    points: {
      a0: [69.6, P0, -7.8], a1: [70.4, 30.9, -7.8], a2: [69.4, 88.3, -7.6], a3: [66.8, 130, -7],
      b0: [57, P0, -21.6], b1: [57.3, 16.4, -22.1], b2: [57.1, 61.1, -22.1],
      t1: [54.4, 126, -21], t2: [44.6, 120, -22.6],
      c0: [34.4, P0, -25], c1: [34.9, 24.8, -25.6], c3: [33.8, 114.5, -24.6], u2: [35, 127, -23.6], u1: [35.6, 132, -22.6],
      d0: [30.4, P0, -10.6], d1: [29.6, 22, -10.6], d2: [29.2, 31, -10.6], d3: [29.6, 81, -10.4], d4: [30.2, 114.5, -10], d5: [31.6, 128, -9.4], d6: [33, 133, -8.8],
      e0: [44.6, P0, 5], e1: [44.6, 30, 5.8], e2: [44.8, 101, 5.4], e3: [46, 133, 3.6],
      f0: [60.4, P0, 9], f1: [60.6, 86, 9.8], f3: [58.4, 135, 7],
      q: [45.4, 143, -14.6], r: [43, 144, -3],
    },
    faces: [
      ['a0 a1 b1 b0', 'f'], ['a1 b2 b1', 'f'], ['a1 a2 b2', 'g'], ['a2 a3 b2', 'b'], ['a3 t1 b2', 'g'],
      ['b0 b1 c1 c0', 'f'], ['b1 b2 c1', 'f'], ['b2 t1 t2', 'b'], ['b2 t2 c1', 'b'], ['t2 c3 c1', 'g'],
      ['c0 c1 d1 d0', 'f'], ['c1 d2 d1', 'f'], ['c1 c3 d2', 'g'], ['c3 d3 d2', 'g'], ['c3 d4 d3', 'g'],
      ['t2 u2 c3', 'g'], ['c3 u2 d5', 'g'], ['c3 d5 d4', 'g'], ['u2 u1 d6 d5', 'b'],
      ['d0 d2 e1 e0', 'f'], ['d2 d3 e1', 'b'], ['d3 e2 e1', 'b'], ['d3 d4 e2', 'g'], ['d4 d5 e2', 'g'], ['d5 d6 e3', 'g'], ['d5 e3 e2', 'g'],
      ['e0 e1 f0', 'f'], ['e1 f1 f0', 'g'], ['e1 e2 f1', 'b'], ['e2 f3 f1', 'b'], ['e2 e3 f3', 'g'],
      ['f0 a1 a0', 'f'], ['f0 f1 a1', 'f'], ['f1 a2 a1', 'g'], ['f1 a3 a2', 'g'], ['f1 f3 a3', 'g'],
      ['a3 q t1', 'r'], ['t1 q t2', 'r'], ['t2 q u2', 'r'], ['u2 q u1', 'r'], ['u1 q r d6', 'b'], ['d6 r e3', 'r'],
      ['e3 r f3', 'r'], ['f3 r q', 'r'], ['f3 q a3', 'r'],
    ],
  },
  {
    // central tower, 47 levels, highest
    floors: 47,
    axis: [-6.5, -27],
    points: {
      a0: [-21, P0, -16.6], a1: [-21.6, 23, -16.3], a3: [-19.6, 150, -17.6],
      b0: [-23, P0, -34], b1: [-24.5, 30.8, -34.8], b3: [-22.8, 151.6, -33.6],
      c0: [-9.2, P0, -41], c1: [-9.1, 20.3, -41.6], c2: [-9.1, 60.7, -41.6], cl: [-3.6, 152.1, -38.2], cr: [-12.6, 147.1, -38.4],
      d0: [10.9, P0, -35], d1: [11.2, 17, -35.2], d2: [11.5, 40.7, -35.3], d3: [7.4, 151.8, -33.8],
      e0: [10.4, P0, -18.8], e1: [10.7, 34, -18.6], e3: [7.4, 156, -19.6],
      f0: [-2.9, P0, -11.6], f1: [-2.9, 16.5, -11.1], f2: [-2.9, 53, -11.1], fl: [-9.4, 156, -14],
      p1: [-3.4, 170, -27], p2: [-13, 161.5, -31], p3: [-11.4, 166.4, -21],
    },
    faces: [
      ['d0 c1 c0', 'f'], ['d0 d1 c1', 'f'], ['d1 d2 c1', 'b'], ['d2 c2 c1', 'b'], ['d2 cl c2', 'b'], ['d2 d3 cl', 'b'],
      ['c2 cl cr', 'g'], ['c0 c1 b0', 'f'], ['c1 b1 b0', 'f'], ['c1 c2 b1', 'f'], ['c2 b3 b1', 'b'], ['c2 cr b3', 'g'],
      ['b0 b1 a1 a0', 'f'], ['b1 b3 a1', 'g'], ['b3 a3 a1', 'g'],
      ['a0 a1 f1 f0', 'g'], ['a1 f2 f1', 'g'], ['a1 a3 f2', 'g'], ['a3 fl f2', 'b'], ['f2 fl e3', 'g'],
      ['f0 f1 e0', 'f'], ['f1 e1 e0', 'f'], ['f1 f2 e1', 'g'], ['f2 e3 e1', 'b'],
      ['e0 e1 d1 d0', 'f'], ['e1 d2 d1', 'b'], ['e1 e3 d2', 'g'], ['e3 d3 d2', 'b'],
      ['d3 p1 cl', 'r'], ['cl p1 p2', 'r'], ['cl p2 cr', 'r'], ['cr p2 b3', 'r'], ['b3 p2 p3', 'r'], ['p1 p3 p2', 'r'],
      ['b3 p3 a3', 'r'], ['a3 p3 fl', 'r'], ['fl p3 e3', 'r'], ['e3 p3 p1', 'r'], ['e3 p1 d3', 'r'],
    ],
  },
  {
    // south tower, 34 levels
    floors: 34,
    axis: [-52, -1],
    points: {
      a0: [-31.6, P0, -1], a1: [-30.2, 33.3, -1], a2: [-32, 94, -1], ta: [-39.2, 121, -1.6],
      b0: [-43.4, P0, -18.8], b1: [-42.9, 39.4, -19.3], b2: [-44, 97.3, -18.8], tb: [-48, 121, -12.6],
      c0: [-60.4, P0, -11.4], c1: [-58.4, 58.6, -12.7], c2: [-55.4, 71.3, -14.1], c3: [-57, 100, -12.6], tc: [-62, 116, -5],
      d0: [-69.2, P0, 1], d1: [-70.8, 35.5, 1.1], d2: [-71.9, 71, 1.1], d3: [-71.4, 111, 1.4],
      e0: [-63, P0, 14], e1: [-63.5, 31, 15.5], e2: [-63.5, 64, 15.5], es: [-61, 101.5, 13.6], et: [-63.6, 110, 14],
      f0: [-44.8, P0, 11.2], f1: [-44.6, 70, 12], f2: [-45.4, 97, 10.6], f3: [-47, 106.5, 7.4],
    },
    faces: [
      ['a0 a1 b0', 'f'], ['a1 b1 b0', 'b'], ['a1 b2 b1', 'b'], ['a1 a2 b2', 'g'], ['a2 ta b2', 'g'], ['b2 ta tb', 'g'],
      ['b0 b1 c0', 'f'], ['b1 c1 c0', 'f'], ['b1 c2 c1', 'b'], ['b1 b2 c2', 'b'], ['b2 c3 c2', 'b'], ['b2 tb c3', 'b'], ['c3 tb tc', 'g'],
      ['c0 d1 d0', 'f'], ['c0 d2 d1', 'f'], ['c0 c1 d2', 'f'], ['c1 d3 d2', 'g'], ['c1 c2 d3', 'g'], ['c2 c3 d3', 'g'], ['c3 tc d3', 'g'],
      ['d0 d1 e0', 'f'], ['d1 e1 e0', 'f'], ['d1 e2 e1', 'f'], ['d1 d2 e2', 'g'], ['d2 d3 e2', 'g'], ['d3 et e2', 'g'], ['e2 et es', 'g'],
      ['e0 e1 f0', 'g'], ['e1 e2 f0', 'g'], ['e2 f1 f0', 'b'], ['e2 es f1', 'b'], ['es f2 f1', 'g'], ['es f3 f2', 'g'], ['es et f3', 'r'],
      ['f0 a1 a0', 'f'], ['f0 f1 a1', 'b'], ['f1 a2 a1', 'g'], ['f1 f2 a2', 'g'], ['f2 f3 a2', 'g'], ['f3 ta a2', 'g'],
      ['ta et d3 tc tb', 'r'], ['ta f3 et', 'r'],
    ],
  },
];

const uvOf = (n) => (Math.abs(n[1]) > 0.8 ? (p) => [p[0], p[2]] : Math.abs(n[0]) > Math.abs(n[2]) ? (p) => [p[2], p[1]] : (p) => [p[0], p[1]]);
function sheet(out, slot, points, n, color) {
  const uv = uvOf(n);
  for (let i = 1; i + 1 < points.length; i++) {
    const p = [points[0], points[i], points[i + 1]];
    const area = Math.hypot(...cross(p[1].map((v, k) => v - p[0][k]), p[2].map((v, k) => v - p[0][k])));
    if (area > 1e-3) out.addTriangle(slot, 'palette:#ffffff', p, normalFor(...p), p.map(uv), color);
  }
}
/** Part of a convex polygon where lo <= value(p) <= hi. */
function slice(points, value, lo, hi) {
  for (const [limit, sign] of [[lo, 1], [hi, -1]]) {
    const next = [];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length],
        a = sign * (value(p) - limit),
        b = sign * (value(q) - limit);
      if (a >= 0) next.push(p);
      if (a >= 0 !== b >= 0) next.push(p.map((v, k) => v + ((q[k] - v) * a) / (a - b)));
    });
    points = next;
    if (points.length < 3) return [];
  }
  return points;
}

/** Glass with its pattern: every strip lies in the facet's own plane, side by side. */
function facet(out, points, n, kind, story, detail, index) {
  const tint = index % 3 === 1 ? blueLight : blue;
  if (detail === 0) {
    sheet(out, 'glass', points, n, { g: tint, r: tint, b: rgb('465866'), f: rgb('53606a') }[kind]);
    return;
  }
  const cuts = [];
  if (kind === 'f') {
    const along = normalize([-n[2], 0, n[0]]);
    const value = (p) => p[0] * along[0] + p[2] * along[2];
    const step = detail === 1 ? 5.4 : 1.8;
    const all = points.map(value);
    for (let k = Math.floor(Math.min(...all) / step); k * step < Math.max(...all); k++)
      cuts.push([value, k * step, k * step + step * 0.68, finDark], [value, (k + 0.68) * step, (k + 1) * step, finLight]);
  } else {
    const value = (p) => p[1] - P0;
    const step = story * (detail === 1 ? (kind === 'b' ? 4 : 200) : kind === 'b' ? 1 : 2);
    const all = points.map(value);
    for (let k = Math.floor(Math.min(...all) / step); k * step < Math.max(...all); k++)
      if (kind === 'b') cuts.push([value, k * step, (k + 0.45) * step, slab], [value, (k + 0.45) * step, (k + 1) * step, dark]);
      else cuts.push([value, k * step, (k + 1) * step, k % 2 ? tint : tint.map((v) => v * 0.86)]);
  }
  for (const [value, lo, hi, color] of cuts) {
    const strip = slice(points, value, lo, hi);
    if (strip.length > 2) sheet(out, 'glass', strip, n, color);
  }
}

function tower(out, { floors, axis, points, faces }, detail) {
  const top = Math.max(...Object.values(points).map((p) => p[1]));
  const story = (top - P0) / (floors - 2);
  const edges = new Map();
  faces.forEach(([names, kind], index) => {
    let ids = names.split(' ');
    let p = ids.map((id) => points[id]);
    let n = normalFor(p[0], p[1], p[2]);
    const mid = [0, 1, 2].map((k) => p.reduce((s, q) => s + q[k], 0) / p.length);
    const out2 = [mid[0] - axis[0], kind === 'r' ? 40 : 0, mid[2] - axis[1]];
    if (n[0] * out2[0] + n[1] * out2[1] + n[2] * out2[2] < 0) {
      ids = ids.reverse();
      p = ids.map((id) => points[id]);
      n = normalFor(p[0], p[1], p[2]);
    }
    for (let i = 1; i + 1 < p.length; i++) {
      const part = [p[0], p[i], p[i + 1]];
      facet(out, part, normalFor(...part), kind, story, detail, index);
    }
    ids.forEach((id, i) => {
      const other = ids[(i + 1) % ids.length],
        key = [id, other].sort().join(' ');
      edges.set(key, [...(edges.get(key) ?? []), n]);
    });
  });
  // the white lines along every fold
  for (const [key, normals] of edges) {
    const [a, b] = key.split(' ').map((id) => points[id]);
    const face = normalize([0, 1, 2].map((k) => normals.reduce((s, n) => s + n[k], 0)));
    if (a[1] < P0 + 0.1 && b[1] < P0 + 0.1) continue;
    if (detail === 0) {
      const side = normalize(cross(face, normalize(b.map((v, k) => v - a[k]))));
      const at = (p, s) => p.map((v, k) => v + face[k] * 0.45 + side[k] * s * 0.55);
      const ribbon = [at(a, -1), at(b, -1), at(b, 1), at(a, 1)];
      const n = normalFor(ribbon[0], ribbon[1], ribbon[2]);
      sheet(out, 'metal', n[0] * face[0] + n[1] * face[1] + n[2] * face[2] < 0 ? ribbon.reverse() : ribbon, face, white);
      continue;
    }
    const lift = (p) => p.map((v, k) => Math.min(v + face[k] * 0.1, k === 1 ? top - 0.45 : 1e9));
    beam(out, 'metal', lift(a), lift(b), 0.62, 0.62, white);
  }
}

function podium(out, detail) {
  const p = detail === 0 ? podiumOutline.filter((_, i) => i % 2 === 0) : podiumOutline;
  const n = p.length;
  // folded copper-brown screen: its upper edge jumps up and down like cut paper
  const rise = (i) => [10.1, 11.9, 10.4, 12.4, 10.1, 11.2, 10.8][(i * 5) % 7];
  const foot = -4.5;
  const wall = (points, slot, color) => sheet(out, slot, points, normalFor(points[0], points[1], points[2]), color);
  for (let i = 0; i < n; i++) {
    const [ax, az] = p[i],
      [bx, bz] = p[(i + 1) % n];
    const len = Math.hypot(bx - ax, bz - az),
      ox = (bz - az) / len,
      oz = (ax - bx) / len; // outward for this order of the outline
    const at = (f, y, o) => [ax + (bx - ax) * f + ox * o, y, az + (bz - az) * f + oz * o];
    const quadAt = (y0, y1, slot, color, o = 0) => wall([at(0, y0, o), at(1, y0, o), at(1, y1, o), at(0, y1, o)].reverse(), slot, color);
    quadAt(foot, 0.5, 'deck', paving);
    quadAt(0.5, 4.1, 'glass', shop);
    const c0 = [ax, 4.1, az],
      c1 = [bx, 4.1, bz],
      h0 = [ax, rise(i), az],
      h1 = [bx, rise(i + 1 === n ? 0 : i + 1), bz],
      fold = at(0.42, 6.4, -0.02);
    fold[0] += ox * 0.9;
    fold[2] += oz * 0.9;
    const tris = [[c0, fold, c1], [c1, fold, h1], [h1, fold, h0], [h0, fold, c0]];
    tris.forEach((t, k) => wall(t, 'podium', copper[(i + k) % 3]));
    // the back of the screen above the terrace
    if (detail > 0) {
      wall([at(0, P0 - 0.6, -0.3), at(1, P0 - 0.6, -0.3), [h1[0] - ox * 0.3, Math.max(h1[1], P0), h1[2] - oz * 0.3], [h0[0] - ox * 0.3, Math.max(h0[1], P0), h0[2] - oz * 0.3]], 'podium', copper[2]);
      if (detail === 1) continue;
      const lip = (h) => [h[0] - ox * 0.15, h[1], h[2] - oz * 0.15];
      beam(out, 'podium', lip(h0), lip(h1), 0.34, 0.34, copper[2]);
    }
  }
  // the terrace ends inside the screen, 0.15 m behind the outline
  const floor = p.map(([x, z], i) => {
    const away = [p[(i + n - 1) % n], [x, z], p[(i + 1) % n]];
    const side = [0, 1].map((k) => {
      const dx = away[k + 1][0] - away[k][0],
        dz = away[k + 1][1] - away[k][1],
        l = Math.hypot(dx, dz);
      return [dz / l, -dx / l];
    });
    const s = 0.15 / Math.max(0.4, 1 + side[0][0] * side[1][0] + side[0][1] * side[1][1]);
    return [x - (side[0][0] + side[1][0]) * s, z - (side[0][1] + side[1][1]) * s];
  });
  const index = earcut(floor.flat(), [], 2);
  for (let i = 0; i < index.length; i += 3) {
    const t = index.slice(i, i + 3).map((k) => [floor[k][0], P0 - 0.5, floor[k][1]]);
    if (normalFor(...t)[1] < 0) t.reverse();
    sheet(out, 'deck', t, [0, 1, 0], terrace);
  }
}

function sign(out) {
  // the round gold sign of the hotel on the cut corner of the central tower
  const { cl, cr, p2 } = towers[1].points;
  let n = normalFor(p2, cl, cr);
  if (n[2] > 0) n = n.map((v) => -v);
  const u = normalize(cross([0, 1, 0], n)),
    v = cross(n, u);
  const c = [0, 1, 2].map((k) => 0.3 * cl[k] + 0.34 * cr[k] + 0.36 * p2[k]);
  const ring = (r, o) =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2;
      return c.map((w, k) => w + u[k] * Math.cos(a) * r + v[k] * Math.sin(a) * r + n[k] * o);
    });
  sheet(out, 'metal', ring(2.9, 0.4), n, gold);
  const p = (x, y) => c.map((w, k) => w + u[k] * x + v[k] * y + n[k] * 0.5);
  beam(out, 'metal', p(0.4, 1.5), p(-0.5, -1.2), 0.42, 0.12, white);
  beam(out, 'metal', p(-0.6, -1.2), p(1.3, -0.9), 0.36, 0.12, white);
}

function jewel(out, detail) {
  podium(out, detail);
  for (const one of towers) tower(out, one, detail);
  if (detail > 0) sign(out);
}
export const buildSkyline = (out) => jewel(out, 0);
export const buildDistrict = (out) => jewel(out, 1);
export const buildMaster = (out) => jewel(out, 2);
