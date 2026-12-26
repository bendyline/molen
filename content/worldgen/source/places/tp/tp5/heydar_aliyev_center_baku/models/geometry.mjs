import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  shell: { slot: 'roof', graph: 'plaster_lime', roughness: 0.62 },
  rim: { slot: 'wall', graph: 'plaster_tadelakt', roughness: 0.6 },
  seam: { slot: 'trim', graph: 'metal_painted', roughness: 0.8 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Tall glazing under the turned shell',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const WHITE = rgb('e9e7dd'),
  LIP = rgb('f0eee6'),
  JOINT = rgb('b9b8ae'),
  FRAME = rgb('4b555c'),
  STONE = rgb('c9c6bb'),
  PANES = [rgb('5d6c78'), rgb('66767f'), rgb('566571'), rgb('6d7c84')];
const FOOT = -5;

/**
 * Outline of the center from OpenStreetMap relation 19380164, in model meters. `edge` tells how the
 * shell meets it: `wall` curves down to the ground, `open` is cut and closed by set-back glazing.
 */
const OUTLINE = [
  ['wall', -62.5, 90],
  ['open', -62.3, 95],
  ['open', -61.4, 98.6],
  ['open', -59.6, 101],
  ['open', -56.3, 102.4],
  ['open', -42, 99.6],
  ['open', -28.5, 97],
  ['open', -18.4, 96.1],
  ['open', -9.7, 98],
  ['open', 0.9, 101.6],
  ['open', 8.3, 101.1],
  ['open', 14.2, 96.9],
  ['open', 15.9, 94.2],
  ['wall', 16.9, 89.6],
  ['wall', 16.7, 78.6],
  ['wall', 14, 68.6],
  ['wall', 6, 47],
  ['low', -1.9, 25.6],
  ['low', 11, 25],
  ['low', 23, 24.6],
  ['low', 32.4, 27.7],
  ['low', 38, 33],
  ['low', 39.5, 41],
  ['low', 38, 54.5],
  ['low', 36.7, 64],
  ['wall', 39.4, 71.6],
  ['wall', 54, 41.5],
  ['wall', 68.3, 12.1],
  ['wall', 88.5, -29.8],
  ['wall', 92.1, -44.1],
  ['wall', 86.3, -56.1],
  ['wall', 72, -64.5],
  ['wall', 54, -72.3],
  ['open', 47, -74.6],
  ['open', 42.6, -75.8],
  ['open', 5, -76.4],
  ['open', -30, -76.4],
  ['cliff', -62.5, -76.5],
  ['cliff', -62.7, -30],
  ['wall', -62.6, 30],
];
const PATIO = [
  [-34.5, 27],
  [-23, 25.6],
  [-23, 52.5],
  [-25.5, 53.5],
];
/** Heights of the sheet over the plaza: read from the photographs with the fitted cameras. */
const HEIGHTS = [
  // the front edge: small arch, the fold that reaches the ground, the large arch
  [-62.3, 95, 3],
  [-61.4, 98.6, 9.2],
  [-59.6, 101, 12.6],
  [-55.5, 102.2, 14.2],
  [-51, 101.5, 12.4],
  [-46, 100.4, 7.6],
  [-41, 99.4, 2.6],
  [-37, 98.6, 0.2],
  [-28, 97, 0.2],
  [-18, 96.1, 0.2],
  [-14, 97, 3.2],
  [-9.7, 98, 9.6],
  [-5, 99.8, 18.4],
  [-2, 100.7, 24],
  [0.9, 101.6, 29.6],
  [3.4, 101.8, 33.4],
  [5.9, 101.5, 35.7],
  [8.3, 101.1, 36.4],
  [10.6, 99.8, 35.8],
  [12.6, 98.4, 33.8],
  [14.2, 96.9, 30],
  [15.9, 94.2, 23.6],
  [16.9, 89.6, 22],
  // the fold behind it
  [-61, 80, 11.5],
  [-50, 84, 14.6],
  [-38, 84, 11],
  [-28, 84, 9.4],
  [-19, 84, 13],
  [-11, 84, 22],
  [-3, 84, 30.6],
  [5, 84, 34.6],
  [13, 82, 28.4],
  [-60, 60, 12.5],
  [-46, 62, 17],
  [-32, 64, 16.6],
  [-18, 64, 20],
  [-6, 66, 27.4],
  [5, 66, 30.8],
  [12, 66, 25],
  [5, 50, 24.4],
  [-10, 46, 22.4],
  [-3, 30, 18],
  // the body behind the arches
  [-60, 20, 15],
  [-44, 30, 18.4],
  [-28, 20, 19.4],
  [-10, 10, 19],
  [8, 28, 14],
  // the library peak at the back corner
  [-62, -76, 66],
  [-57, -76, 70],
  [-52, -76, 67.4],
  [-47, -76, 60],
  [-41, -76, 48.5],
  [-34, -76, 38.6],
  [-26, -76, 31.4],
  [-16, -76, 27.4],
  [-57, -64, 66],
  [-57, -52, 56],
  [-56, -39, 43.6],
  [-55, -22, 30.4],
  [-54, -4, 21.4],
  [-40, -58, 41],
  [-34, -40, 34],
  [-30, -18, 25],
  [-16, -50, 28.6],
  [-10, -20, 24.6],
  // the auditorium dome and its long tail
  [0, -76, 24.6],
  [20, -76, 22.6],
  [40, -76, 18.6],
  [54, -72, 14.6],
  [6, -50, 27.6],
  [22, -40, 28],
  [40, -44, 27],
  [40, -25, 25],
  [22, -14, 23.4],
  [58, -48, 23.4],
  [60, -28, 22.6],
  [76, -44, 17.4],
  [78, -30, 15.6],
  [88, -42, 11.6],
  [46, -6, 18],
  [62, -6, 14],
  [30, 8, 13.6],
  [48, 12, 10.6],
  [24, 24, 8],
  [38, 28, 8.4],
  [46, 34, 8.4],
  [41, 48, 5.4],
  [38, 60, 3.2],
  [39.4, 70, 0.6],
];
const EDGE = { wall: 0.48, cliff: 0.74, open: 1, low: 1 };

/** Thin-plate spline through HEIGHTS, solved once with plain elimination. */
const spline = (() => {
  const n = HEIGHTS.length,
    phi = (a, b) => {
      const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
      return d < 1e-9 ? 0 : 0.5 * d * Math.log(d);
    };
  const m = HEIGHTS.map((p, i) => [
    ...HEIGHTS.map((q, j) => (i === j ? 1.5 : phi(p, q))),
    1,
    p[0],
    p[1],
    p[2],
  ]);
  for (let k = 0; k < 3; k++) m.push([...HEIGHTS.map((p) => (k ? p[k - 1] : 1)), 0, 0, 0, 0]);
  const size = n + 3;
  for (let c = 0; c < size; c++) {
    let best = c;
    for (let r = c + 1; r < size; r++) if (Math.abs(m[r][c]) > Math.abs(m[best][c])) best = r;
    [m[c], m[best]] = [m[best], m[c]];
    for (let r = c + 1; r < size; r++) {
      const f = m[r][c] / m[c][c];
      if (f) for (let k = c; k <= size; k++) m[r][k] -= f * m[c][k];
    }
  }
  const w = new Array(size).fill(0);
  for (let r = size - 1; r >= 0; r--) {
    let v = m[r][size];
    for (let k = r + 1; k < size; k++) v -= m[r][k] * w[k];
    w[r] = v / m[r][r];
  }
  return (x, z) => {
    let y = w[n] + w[n + 1] * x + w[n + 2] * z;
    for (let i = 0; i < n; i++) y += w[i] * phi([x, z], HEIGHTS[i]);
    return Math.max(0.15, y);
  };
})();

const lerp = (a, b, t) => a + (b - a) * t;
const closed = (p) => p.kind === 'wall' || p.kind === 'cliff';
function inside(p, ring) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [x0, z0] = ring[i],
      [x1, z1] = ring[j];
    if (z0 > p[1] !== z1 > p[1] && p[0] < x0 + ((p[1] - z0) * (x1 - x0)) / (z1 - z0)) hit = !hit;
  }
  return hit;
}
/** Boundary samples about `step` apart, each with its edge kind and its inward direction. */
function boundary(step) {
  const out = [];
  OUTLINE.forEach(([kind, x0, z0], i) => {
    const [, x1, z1] = OUTLINE[(i + 1) % OUTLINE.length];
    const parts = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / step));
    for (let k = 0; k < parts; k++)
      out.push({ x: lerp(x0, x1, k / parts), z: lerp(z0, z1, k / parts), kind });
  });
  const n = out.length;
  out.forEach((p, i) => {
    const a = out[(i + n - 1) % n],
      b = out[(i + 1) % n],
      l = Math.hypot(b.x - a.x, b.z - a.z);
    p.nx = (b.z - a.z) / l;
    p.nz = -(b.x - a.x) / l;
  });
  // how much of the height the edge keeps, and how steep it is: blended along the walls, so that a
  // wall grows out of the opening next to it without a dent
  const REACH = 13;
  out.forEach((p, i) => {
    p.share = EDGE[p.kind];
    p.steep = p.kind === 'cliff' ? 1 : 0;
    if (!closed(p)) return;
    let total = 0,
      share = 0,
      steep = 0;
    for (const dir of [1, -1]) {
      let far = 0;
      for (let k = dir === 1 ? 0 : 1; k < n; k++) {
        const j = (i + dir * k + n * k) % n,
          q = out[j],
          before = out[(j - dir + n) % n];
        if (k) far += Math.hypot(q.x - before.x, q.z - before.z);
        if (far > REACH || (p.kind === 'cliff' && !closed(q))) break;
        const w = 1 - far / REACH;
        total += w;
        share += w * EDGE[q.kind];
        steep += w * (q.kind === 'cliff' ? 1 : 0);
      }
    }
    p.share = share / total;
    p.steep = steep / total;
  });
  return out;
}
function distance(x, z, rim) {
  let best = 1e9,
    near = [1, 0];
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length],
      dx = b.x - a.x,
      dz = b.z - a.z;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - a.x - t * dx, z - a.z - t * dz);
    if (d < best) {
      best = d;
      near = [lerp(a.share, b.share, t), lerp(a.steep, b.steep, t)];
    }
  }
  return [best, near];
}
/** Plain Bowyer-Watson triangulation of a few thousand points. */
function delaunay(points) {
  const big = 1e4,
    all = [...points, [-big, -big], [big, -big], [0, big]],
    n = points.length;
  const circle = (a, b, c) => {
    const [ax, ay] = all[a],
      [bx, by] = all[b],
      [cx, cy] = all[c];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const a2 = ax * ax + ay * ay,
      b2 = bx * bx + by * by,
      c2 = cx * cx + cy * cy;
    const x = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d,
      y = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d;
    return { v: [a, b, c], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let list = [circle(n, n + 1, n + 2)];
  const order = points.map((_, i) => i).sort((a, b) => points[a][0] - points[b][0] || a - b),
    done = [];
  for (const i of order) {
    const [px, py] = points[i],
      edges = new Map(),
      keep = [];
    for (const t of list) {
      if ((px - t.x) ** 2 > t.r && px > t.x) {
        done.push(t);
        continue;
      }
      if ((px - t.x) ** 2 + (py - t.y) ** 2 >= t.r) {
        keep.push(t);
        continue;
      }
      for (let k = 0; k < 3; k++) {
        const a = t.v[k],
          b = t.v[(k + 1) % 3],
          key = a < b ? a * 1e5 + b : b * 1e5 + a;
        if (edges.has(key)) edges.set(key, undefined);
        else edges.set(key, [a, b]);
      }
    }
    for (const e of edges.values()) if (e) keep.push(circle(e[0], e[1], i));
    list = keep;
  }
  return [...done, ...list].map((t) => t.v).filter((t) => t.every((i) => i < n));
}

/** Turn shared edges so that neighboring facets bend as little as possible: flat-shaded far levels then follow the folds. */
function relax(tris, pts, ys) {
  const normal = (a, b, c) => {
    const u = [pts[b][0] - pts[a][0], ys[b] - ys[a], pts[b][1] - pts[a][1]],
      v = [pts[c][0] - pts[a][0], ys[c] - ys[a], pts[c][1] - pts[a][1]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      s = (n[1] < 0 ? -1 : 1) / Math.hypot(...n);
    return n.map((k) => k * s);
  };
  const bend = (m, n) => 1 - (m[0] * n[0] + m[1] * n[1] + m[2] * n[2]);
  const side = (a, b, c) =>
    (pts[b][0] - pts[a][0]) * (pts[c][1] - pts[a][1]) -
    (pts[b][1] - pts[a][1]) * (pts[c][0] - pts[a][0]);
  const id = (a, b) => (a < b ? a * 1e5 + b : b * 1e5 + a);
  for (let pass = 0; pass < 14; pass++) {
    const edges = new Map();
    tris.forEach((t, i) => {
      for (let k = 0; k < 3; k++) {
        const key = id(t[k], t[(k + 1) % 3]);
        if (edges.has(key)) edges.get(key).push(i);
        else edges.set(key, [i]);
      }
    });
    const across = (t, a, b, not) => {
      const e = edges.get(id(a, b));
      const o = e.find((i) => i !== t && i !== not);
      return o === undefined ? undefined : normal(...tris[o]);
    };
    const used = new Set();
    let turned = 0;
    for (const [key, pair] of edges) {
      if (pair.length !== 2 || pair.some((i) => used.has(i))) continue;
      const [i, j] = pair,
        a = Math.floor(key / 1e5),
        b = key % 1e5,
        c = tris[i].find((v) => v !== a && v !== b),
        d = tris[j].find((v) => v !== a && v !== b);
      const area = Math.abs(side(a, b, c)) + Math.abs(side(a, b, d));
      if (side(c, d, a) * side(c, d, b) >= 0) continue;
      if (Math.min(Math.abs(side(c, d, a)), Math.abs(side(c, d, b))) < area * 0.12) continue;
      const rims = [
        [i, a, c],
        [i, b, c],
        [j, a, d],
        [j, b, d],
      ].map(([t, p, q]) => across(t, p, q, t === i ? j : i));
      const sum = (n, m, list) =>
        bend(n, m) + list.reduce((v, [w, k]) => v + (k ? bend(w, k) : 0), 0);
      const n0 = normal(a, b, c),
        n1 = normal(a, b, d),
        m0 = normal(c, d, a),
        m1 = normal(c, d, b);
      const old = sum(n0, n1, [
        [n0, rims[0]],
        [n0, rims[1]],
        [n1, rims[2]],
        [n1, rims[3]],
      ]);
      const next = sum(m0, m1, [
        [m0, rims[0]],
        [m1, rims[1]],
        [m0, rims[2]],
        [m1, rims[3]],
      ]);
      if (next > old - 1e-4) continue;
      tris[i] = [c, d, a];
      tris[j] = [c, d, b];
      used.add(i).add(j);
      turned++;
    }
    if (!turned) break;
  }
  return tris;
}

function sheet(step, rimStep) {
  const rim = boundary(rimStep),
    ring = rim.map((p) => [p.x, p.z]);
  const top = (p) => spline(p.x, p.z) * p.share;
  const pts = rim.map((p) => [p.x, p.z]),
    ys = rim.map(top);
  const patio = [];
  PATIO.forEach((a, i) => {
    const b = PATIO[(i + 1) % PATIO.length],
      parts = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let k = 0; k < parts; k++)
      patio.push([lerp(a[0], b[0], k / parts), lerp(a[1], b[1], k / parts)]);
  });
  const height = (x, z) => {
    const [d, [share, steep]] = distance(x, z, rim),
      r = lerp(Math.min(11, 4 + spline(x, z) * 0.35), 6.5, steep);
    const q = d >= r ? 1 : Math.sqrt(1 - (1 - d / r) ** 2);
    return spline(x, z) * lerp(share, 1, q);
  };
  const hole = pts.length;
  for (const [x, z] of patio) {
    pts.push([x, z]);
    ys.push(height(x, z));
  }
  // rows close to the edge keep the curve of the wall round
  for (const [off, every] of [
    [step * 0.45, 1],
    [step * 1.05, 1],
  ])
    rim.forEach((p, i) => {
      if (i % every) return;
      const x = p.x + p.nx * off,
        z = p.z + p.nz * off;
      if (
        inside([x, z], ring) &&
        distance(x, z, rim)[0] > off * 0.86 &&
        pts.every((q) => Math.hypot(q[0] - x, q[1] - z) > step * 0.33)
      ) {
        pts.push([x, z]);
        ys.push(height(x, z));
      }
    });
  let row = 0;
  for (let z = -76; z < 103; z += step * 0.866, row++)
    for (let x = -62 + (row % 2) * step * 0.5; x < 93; x += step) {
      if (!inside([x, z], ring) || inside([x, z], PATIO)) continue;
      if (distance(x, z, rim)[0] < step * 1.45) continue;
      if (patio.some((q) => Math.hypot(q[0] - x, q[1] - z) < step * 0.5)) continue;
      pts.push([x, z]);
      ys.push(height(x, z));
    }
  const tris = delaunay(pts).filter((t) => {
    const c = [0, 1].map((k) => (pts[t[0]][k] + pts[t[1]][k] + pts[t[2]][k]) / 3);
    return inside(c, ring) && !inside(c, PATIO);
  });
  return { rim, pts, ys, tris, patio, hole, top };
}

const UV = [
  [0, 0],
  [1, 0],
  [0, 1],
];
function tri(out, slot, p, color, want) {
  let n = normalFor(...p);
  if (!n.every(Number.isFinite)) return;
  if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) {
    p = [p[0], p[2], p[1]];
    n = n.map((v) => -v);
  }
  const area = Math.hypot(
    (p[1][1] - p[0][1]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][1] - p[0][1]),
    (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]),
    (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]),
  );
  if (area > 1e-4) out.addTriangle(slot, 'palette:#ffffff', p, n, UV, color);
}
function strip(out, slot, a0, b0, b1, a1, color, want) {
  tri(out, slot, [a0, b0, b1], color, want);
  tri(out, slot, [a0, b1, a1], color, want);
}

function build(out, step, rimStep, seams, mullions) {
  const m = sheet(step, rimStep),
    shell = [];
  if (!seams) relax(m.tris, m.pts, m.ys);
  const add = (p, want) => {
    tri(out, 'shell', p, WHITE, want);
    if (seams) shell.push([p, want]);
  };
  for (const t of m.tris)
    add(
      t.map((i) => [m.pts[i][0], m.ys[i], m.pts[i][1]]),
      [0, 1, 0],
    );
  const n = m.rim.length;
  // where the shell is a wall it bulges a little and draws in to its foot
  const PROFILE = [
    [0, 1],
    [-0.35, 0.72],
    [0.1, 0.4],
    [1.1, 0.12],
    [1.9, 0],
  ];
  const at = (p, off, y) => [p.x + p.nx * off, y, p.z + p.nz * off];
  for (let i = 0; i < n; i++) {
    const a = m.rim[i],
      b = m.rim[(i + 1) % n],
      ya = m.top(a),
      yb = m.top(b),
      want = [-(a.nx + b.nx), 0, -(a.nz + b.nz)];
    if (closed(a)) {
      for (let k = 0; k + 1 < PROFILE.length; k++) {
        const [o0, s0] = PROFILE[k],
          [o1, s1] = PROFILE[k + 1];
        const pa = closed(m.rim[(i + n - 1) % n]) ? 1 : 0,
          pb = closed(b) ? 1 : 0;
        const q = [
          at(a, o0 * pa, ya * s0),
          at(b, o0 * pb, yb * s0),
          at(b, o1 * pb, yb * s1),
          at(a, o1 * pa, ya * s1),
        ];
        add([q[0], q[1], q[2]], want);
        add([q[0], q[2], q[3]], want);
      }
      const pa = closed(m.rim[(i + n - 1) % n]) ? 1.9 : 0,
        pb = closed(b) ? 1.9 : 0;
      strip(out, 'base', at(a, pa, FOOT), at(b, pb, FOOT), at(b, pb, 0), at(a, pa, 0), STONE, want);
    } else {
      // a pale lip around the cut edge, then glazing set back behind it
      const low = a.kind === 'low',
        depth = low ? 1.6 : 2.1,
        band = low ? 1.3 : 1.9;
      const jamb = (p, y) =>
        p.z > 89 && p.x > 9
          ? Math.min(y - band, 34 * Math.sqrt(Math.max(0, 13.6 - p.x) / 4.6))
          : y - band;
      const ia = Math.max(0, jamb(a, ya)),
        ib = Math.max(0, jamb(b, yb));
      const pa = closed(m.rim[(i + n - 1) % n]) ? 0 : depth,
        pb = closed(b) ? 0 : depth;
      const lipA = at(a, 0, Math.min(Math.max(0, ya - band * 0.55), ia + band * 0.45)),
        lipB = at(b, 0, Math.min(Math.max(0, yb - band * 0.55), ib + band * 0.45));
      strip(out, 'rim', lipA, lipB, at(b, 0, yb), at(a, 0, ya), LIP, want);
      // its under side looks into the opening
      const drop = (yb - ya) / Math.hypot(b.x - a.x, b.z - a.z);
      strip(out, 'rim', at(a, pa, ia), at(b, pb, ib), lipB, lipA, LIP, [
        (b.x - a.x) * drop,
        -Math.hypot(b.x - a.x, b.z - a.z),
        (b.z - a.z) * drop,
      ]);
      strip(
        out,
        'base',
        at(a, 0, FOOT),
        at(b, 0, FOOT),
        at(b, 0, 0.12),
        at(a, 0, 0.12),
        STONE,
        want,
      );
      strip(
        out,
        'base',
        at(a, 0, 0.12),
        at(b, 0, 0.12),
        at(b, pb, 0.12),
        at(a, pa, 0.12),
        STONE,
        [0, 1, 0],
      );
      if (Math.max(ia, ib) < 0.4) continue;
      const width = Math.hypot(b.x - a.x, b.z - a.z),
        bays = mullions ? Math.max(1, Math.round(width / 3)) : 1;
      // frame members are flat bars just in front of the glass
      const long = [(b.x - a.x) / width, (b.z - a.z) / width],
        face = Math.hypot(want[0], want[2]);
      const front = (v, along, off) => [
        v[0] + long[0] * along + (want[0] / face) * off,
        v[1],
        v[2] + long[1] * along + (want[2] / face) * off,
      ];
      for (let k = 0; k < bays; k++) {
        const p = (t, y) => {
          const g = at(a, pa, y),
            h = at(b, pb, y);
          return [lerp(g[0], h[0], t), y, lerp(g[2], h[2], t)];
        };
        const t0 = k / bays,
          t1 = (k + 1) / bays,
          h0 = lerp(ia, ib, t0),
          h1 = lerp(ia, ib, t1),
          high = Math.max(h0, h1);
        const floor = mullions ? 6.2 : 200,
          shift = mullions ? ((i + k) % 2) * 3.1 : 0;
        for (let y = shift ? shift - floor : 0; y < high; y += floor) {
          const lo = Math.max(0.12, y),
            up = y + floor;
          const q = [
            p(t0, Math.min(h0, lo)),
            p(t1, Math.min(h1, lo)),
            p(t1, Math.min(h1, up)),
            p(t0, Math.min(h0, up)),
          ];
          const c = PANES[mullions ? (i * 3 + k + Math.round(y / 3.1)) % 4 : 0];
          strip(out, 'glass', ...q, c, want);
          if (mullions && lo > 0.2 && Math.min(h0, h1) > lo)
            strip(
              out,
              'seam',
              front(p(t0, lo - 0.07), 0, 0.07),
              front(p(t1, lo - 0.07), 0, 0.07),
              front(p(t1, lo + 0.07), 0, 0.07),
              front(p(t0, lo + 0.07), 0, 0.07),
              FRAME,
              want,
            );
        }
        if (mullions && h0 > 0.6)
          strip(
            out,
            'seam',
            front(p(t0, 0.12), -0.09, 0.1),
            front(p(t0, 0.12), 0.09, 0.1),
            front(p(t0, h0), 0.09, 0.1),
            front(p(t0, h0), -0.09, 0.1),
            FRAME,
            want,
          );
      }
      // the large front arch stands on a white beam over its entrance doors
      if (a.z > 90 && a.x > -12.5 && b.x < 13) {
        const w = [-(a.nx + b.nx) / 2, 0, -(a.nz + b.nz) / 2];
        const lo = Math.min(3.4, ia, ib);
        if (lo > 1.2) {
          const f = (p, o, y) => at(p, o, y);
          strip(
            out,
            'rim',
            f(a, 0.1, lo - 1.5),
            f(b, 0.1, lo - 1.5),
            f(b, 0.1, lo),
            f(a, 0.1, lo),
            LIP,
            w,
          );
          strip(
            out,
            'rim',
            f(a, 0.1, lo),
            f(b, 0.1, lo),
            f(b, pb, lo),
            f(a, pa, lo),
            LIP,
            [0, 1, 0],
          );
          strip(
            out,
            'rim',
            f(a, 0.1, lo - 1.5),
            f(b, 0.1, lo - 1.5),
            f(b, pb, lo - 1.5),
            f(a, pa, lo - 1.5),
            LIP,
            [0, -1, 0],
          );
          if (mullions)
            for (const [p, o, end] of [
              [a, pa, -1],
              [b, pb, 1],
            ])
              strip(
                out,
                'rim',
                f(p, 0.1, lo - 1.5),
                f(p, o, lo - 1.5),
                f(p, o, lo),
                f(p, 0.1, lo),
                LIP,
                [(b.x - a.x) * end, 0, (b.z - a.z) * end],
              );
        }
      }
    }
  }
  // the patio cut into the roof
  const count = m.patio.length,
    centre = [0, 1].map((k) => PATIO.reduce((s, p) => s + p[k], 0) / PATIO.length);
  for (let i = 0; i < count; i++) {
    const a = m.patio[i],
      b = m.patio[(i + 1) % count],
      ya = m.ys[m.hole + i],
      yb = m.ys[m.hole + ((i + 1) % count)];
    const want = [centre[0] - a[0], 0, centre[1] - a[1]];
    strip(
      out,
      'rim',
      [a[0], ya - 1.6, a[1]],
      [b[0], yb - 1.6, b[1]],
      [b[0], yb, b[1]],
      [a[0], ya, a[1]],
      LIP,
      want,
    );
    strip(
      out,
      'glass',
      [a[0], 0.2, a[1]],
      [b[0], 0.2, b[1]],
      [b[0], yb - 1.6, b[1]],
      [a[0], ya - 1.6, a[1]],
      PANES[1],
      want,
    );
  }
  const flat = earcut(PATIO.flat());
  for (let i = 0; i < flat.length; i += 3)
    tri(
      out,
      'base',
      [0, 1, 2].map((k) => [PATIO[flat[i + k]][0], 0.2, PATIO[flat[i + k]][1]]),
      STONE,
      [0, 1, 0],
    );
  if (seams) joints(out, shell, seams);
}
/** Panel joints: thin strips laid on the shell where evenly spaced cross planes cut it. */
function joints(out, shell, every) {
  const half = 0.075,
    lift = 0.07,
    slack = 0.05;
  const planes = new Map();
  for (const [p, want] of shell) {
    let n = normalFor(...p);
    if (!n.every(Number.isFinite)) continue;
    if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) n = n.map((v) => -v);
    const zs = p.map((v) => v[2]);
    for (
      let k = Math.ceil((Math.min(...zs) + 1e-6) / every);
      k * every < Math.max(...zs) - 1e-6;
      k++
    ) {
      const c = k * every,
        cut = [];
      for (let i = 0; i < 3; i++) {
        const a = p[i],
          b = p[(i + 1) % 3];
        if (a[2] < c !== b[2] < c) {
          const t = (c - a[2]) / (b[2] - a[2]);
          cut.push(a.map((v, j) => v + (b[j] - v) * t));
        }
      }
      if (cut.length < 2 || distance3(cut[0], cut[1]) < 1e-3) continue;
      if (!planes.has(k)) planes.set(k, []);
      planes.get(k).push({ ends: cut, n, used: false });
    }
  }
  for (const pieces of planes.values())
    for (const line of chains(pieces)) {
      // straight runs become one strip, so that the joints cost few triangles
      const kept = straighten(line.points, 0, line.points.length - 1, slack);
      kept.push(line.points.length - 1);
      for (let i = 0; i + 1 < kept.length; i++) {
        const a = line.points[kept[i]],
          b = line.points[kept[i + 1]],
          l = distance3(a, b);
        if (l < 0.25) continue;
        const sum = [0, 0, 0];
        for (let k = kept[i]; k < kept[i + 1]; k++) {
          const w = distance3(line.points[k], line.points[k + 1]);
          line.normals[k].forEach((v, j) => (sum[j] += v * w));
        }
        const size = Math.hypot(...sum),
          n = sum.map((v) => v / size),
          d = b.map((v, j) => (v - a[j]) / l);
        const s = [
          (n[1] * d[2] - n[2] * d[1]) * half,
          (n[2] * d[0] - n[0] * d[2]) * half,
          (n[0] * d[1] - n[1] * d[0]) * half,
        ];
        const at = (p, side) => p.map((v, j) => v + n[j] * lift + s[j] * side);
        strip(out, 'seam', at(a, -1), at(b, -1), at(b, 1), at(a, 1), JOINT, n);
      }
    }
}
const distance3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Join the cuts of one plane, piece by piece, into running lines. */
function chains(pieces) {
  const key = (p) => p.map((v) => Math.round(v * 1000)).join(),
    ends = new Map();
  for (const piece of pieces)
    for (const p of piece.ends) {
      const at = key(p);
      if (!ends.has(at)) ends.set(at, []);
      ends.get(at).push(piece);
    }
  const lines = [];
  const walk = (piece, from) => {
    const line = { points: [piece.ends[from]], normals: [] };
    for (let side = from, next = piece; next; ) {
      next.used = true;
      const tip = next.ends[1 - side];
      line.points.push(tip);
      line.normals.push(next.n);
      next = ends.get(key(tip)).find((other) => !other.used);
      if (next) side = key(next.ends[0]) === key(tip) ? 0 : 1;
    }
    lines.push(line);
  };
  for (const piece of pieces)
    for (const side of [0, 1])
      if (!piece.used && ends.get(key(piece.ends[side])).length === 1) walk(piece, side);
  for (const piece of pieces) if (!piece.used) walk(piece, 0);
  return lines;
}
/** Indices of the points to keep, without the last, so that no dropped point is farther off than the slack. */
function straighten(points, from, to, slack) {
  const a = points[from],
    b = points[to],
    d = b.map((v, j) => v - a[j]),
    size = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  let far = slack,
    turn = -1;
  for (let i = from + 1; i < to; i++) {
    const q = points[i].map((v, j) => v - a[j]),
      t = size ? Math.min(1, Math.max(0, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / size)) : 0,
      off = Math.hypot(...q.map((v, j) => v - d[j] * t));
    if (off > far) {
      far = off;
      turn = i;
    }
  }
  if (turn < 0) return [from];
  return [...straighten(points, from, turn, slack), ...straighten(points, turn, to, slack)];
}
export const buildSkyline = (out) => build(out, 17, 13, 0, false);
export const buildDistrict = (out) => build(out, 8.4, 6, 0, false);
/** Small enough to serve as the street level too, which keeps its smooth shading there. */
export const buildCloseup = (out) => build(out, 2.7, 2.1, 4.6, true);
