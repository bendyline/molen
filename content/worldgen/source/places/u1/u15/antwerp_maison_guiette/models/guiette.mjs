import {
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  pane: { slot: 'window', graph: 'window_punched', roughness: 0.72 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  sole: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
};
const col = {
  wall: rgb('edece5'),
  shade: rgb('d1d3cc'),
  trim: rgb('555d5c'),
  edge: rgb('858c84'),
  metal: rgb('4b5251'),
  glass: rgb('5f747d'),
  paleGlass: rgb('819396'),
  blueGlass: rgb('728c9a'),
  recess: rgb('abb1aa'),
  roof: rgb('73786b'),
  floor: rgb('aea998'),
  sole: rgb('c1b7a6'),
  dark: rgb('414944'),
};
const { u, v } = site.axes;
const ring = site.plan.main;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const W = ([x, z], y) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const F = ring.map((p, i) => wallFace(P(ring[(i + 1) % ring.length]), P(p)));
const top = 10.98,
  base = -0.17,
  terrace = 8.38,
  divide = -0.57;
const uv = [
  [0.33, 0.33],
  [0.67, 0.33],
  [0.67, 0.67],
  [0.33, 0.67],
];
function face(out, f, a, b, lo, hi, d, slot, tint) {
  if (b - a < 0.002 || hi - lo < 0.002) return;
  const p = [f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d)];
  if (slot === 'pane') out.addQuad(slot, 'metric:uv', p, [f.normal[0], 0, f.normal[1]], uv, tint);
  else quad4(out, slot, ...p, tint);
}
function holes(out, f, a, b, lo, hi, windows, slot, tint) {
  const x = [a, ...new Set(windows.flatMap((s) => [s.a, s.b])), b].sort((p, q) => p - q);
  const y = [lo, ...new Set(windows.flatMap((s) => [s.lo, s.hi])), hi].sort((p, q) => p - q);
  for (let i = 1; i < x.length; i++)
    for (let j = 1; j < y.length; j++) {
      const xm = (x[i - 1] + x[i]) / 2,
        ym = (y[j - 1] + y[j]) / 2;
      if (windows.some((s) => xm > s.a && xm < s.b && ym > s.lo && ym < s.hi)) continue;
      face(out, f, x[i - 1], x[i], y[j - 1], y[j], 0, slot, tint);
    }
}
const win = (a, b, lo, hi, c, r = 1, tint = col.glass, d = 0.15) => ({
  a,
  b,
  lo,
  hi,
  c,
  r,
  tint,
  d,
});
function reveal(out, f, w, detail, slot = 'render', tint = col.shade) {
  const { a, b, lo, hi, d } = w,
    p = (x, y, z) => f.P(x, y, z);
  if (detail === 0) return;
  quad4(out, slot, p(a, hi, -d), p(a, hi, 0), p(a, lo, 0), p(a, lo, -d), tint);
  quad4(out, slot, p(b, hi, 0), p(b, hi, -d), p(b, lo, -d), p(b, lo, 0), tint);
  quad4(out, slot, p(a, hi, -d), p(b, hi, -d), p(b, hi, 0), p(a, hi, 0), tint);
  quad4(out, slot, p(a, lo, 0), p(b, lo, 0), p(b, lo, -d), p(a, lo, -d), tint);
}
function glazing(out, f, w, detail) {
  const { a, b, lo, hi, d, c, r, tint } = w;
  reveal(out, f, w, detail);
  if (w.open) return;
  if (detail < 2) {
    face(out, f, a, b, lo, hi, -d, 'pane', tint);
  } else {
    const tints = [tint, col.blueGlass, tint, col.paleGlass, tint, tint];
    for (let row = 0; row < r; row++)
      for (let i = 0; i < c; i++) {
        const x = a + ((b - a) * i) / c,
          y = lo + ((hi - lo) * row) / r;
        const xx = a + ((b - a) * (i + 1)) / c,
          yy = lo + ((hi - lo) * (row + 1)) / r;
        face(out, f, x, xx, y, yy, -d, 'pane', tints[(i * 5 + row * 3) % tints.length]);
      }
  }
  if (detail === 0) return;
  const wFrame = detail === 1 ? 0.035 : 0.042;
  for (let i = 0; i <= c; i++) {
    const x = a + ((b - a) * i) / c;
    fbox(out, 'metal', f, x - wFrame / 2, x + wFrame / 2, lo, hi, -d, -d + 0.037, col.metal);
  }
  for (let j = 0; j <= r; j++) {
    const y = lo + ((hi - lo) * j) / r;
    fbox(out, 'metal', f, a, b, y - wFrame / 2, y + wFrame / 2, -d, -d + 0.037, col.metal);
  }
}
function front(out, detail) {
  const f = F[3],
    w = f.length,
    c = detail === 0 ? 1 : 5;
  const windows = [
    win(0.52, 1.16, 0.16, 2.23, 1, 1, col.glass, 0.21),
    win(0.51, 1.18, 2.52, 10.72, 1, detail === 0 ? 1 : 8, col.glass, 0.19),
    win(1.62, w - 0.31, 0.97, 1.93, detail === 0 ? 1 : 7, 1, col.glass),
    win(1.62, w - 0.3, 3.68, 4.77, c),
    win(1.61, w - 0.22, 7.39, 10.76, c, detail === 0 ? 1 : 5, col.glass, 0.16),
  ];
  holes(out, f, 0, w, base, top, windows, 'render', col.wall);
  for (const s of windows) glazing(out, f, s, detail);
  fbox(out, 'slab', f, 0.1, 1.51, 2.26, 2.41, -0.07, 0.73, col.shade);
  fbox(out, 'slab', f, 0.31, w + 0.015, 6.25, 6.47, -0.015, 0.97, col.shade, { bottom: true });
  fbox(out, 'render', f, 0.31, w - 0.018, 6.45, 7.32, 0.83, 0.99, col.wall);
  fbox(out, 'render', f, 0.31, 0.42, 6.45, 7.32, -0.04, 0.85, col.wall);
  if (detail >= 1) {
    for (const y of [6.62, 6.96, 7.3])
      fbox(out, 'metal', f, w - 0.073, w - 0.032, y - 0.019, y + 0.019, 0.02, 0.84, col.edge);
    fbox(out, 'metal', f, w - 0.071, w - 0.024, 6.47, 7.34, 0.025, 0.07, col.edge);
    for (let x = 1.55; x < w - 0.22; x += 1.12)
      fbox(out, 'metal', f, x, x + 0.67, 0.086, 0.215, -0.007, 0.025, col.dark);
    fbox(out, 'metal', f, 1.53, 1.59, 0, top - 0.04, 0.012, 0.04, col.edge);
    fbox(out, 'slab', f, 0.51, 1.2, -0.013, 0.135, -0.16, 0.3, col.sole);
  }
}
function back(out, detail) {
  const f = F[1],
    w = f.length,
    c = detail === 0 ? 1 : 5;
  const windows = [
    win(0.33, w - 1.62, 0.14, 2.64, c, detail === 0 ? 1 : 2, col.glass, 0.2),
    win(0.36, w - 1.62, 3.8, 4.77, c),
    win(0.37, w - 1.64, 6.38, 7.35, c),
    win(w - 1.49, w - 0.7, 0.1, 8.44, 1, detail === 0 ? 1 : 9, col.glass, 0.17),
    { ...win(w - 1.5, w - 0.68, 8.48, 10.72, 1, 1), open: true },
  ];
  holes(out, f, 0, w, base, top, windows, 'render', col.wall);
  for (const s of windows) glazing(out, f, s, detail);
  fbox(out, 'slab', f, w - 1.63, w - 0.47, 8.31, 8.5, -0.23, 0.82, col.sole, { bottom: true });
  fbox(out, 'render', f, w - 1.65, w - 0.44, 8.48, 9.35, 0.68, 0.83, col.wall);
  fbox(out, 'render', f, w - 0.57, w - 0.43, 8.48, 9.35, 0, 0.71, col.wall);
  if (detail >= 1) fbox(out, 'metal', f, w - 1.65, w - 1.61, 8.48, 9.35, 0, 0.72, col.trim);
  fbox(out, 'slab', f, 0.3, w - 0.59, -0.045, 0.08, -0.14, 0.24, col.sole);
}
function side(out, detail) {
  const f = F[2],
    w = f.length;
  const windows = [
    win(w * 0.48, w * 0.739, 3.51, 4.36, detail === 0 ? 1 : 5),
    win(w * 0.48, w * 0.739, 6.31, 7.15, detail === 0 ? 1 : 5),
  ];
  holes(out, f, 0, w, base, 8.7, windows, 'render', col.wall);
  for (const s of windows) glazing(out, f, s, detail);
  const x = w * 0.836,
    y = 10.076,
    r = 0.486,
    n = [12, 18, 26, 40][detail];
  const circle = Array.from({ length: n }, (_, i) => {
    const t = (2 * Math.PI * i) / n;
    return [x + r * Math.cos(t), y + r * Math.sin(t)];
  });
  const rect = [
    [0, 8.7],
    [w, 8.7],
    [w, top],
    [0, top],
  ];
  const poly = [...rect, ...circle];
  const ix = earcut(poly.flat(), [rect.length]);
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = ix.slice(i, i + 3).map((j) => poly[j]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const vs = area > 0 ? [a, b, c] : [a, c, b];
    tri(out, 'render', ...vs.map(([s, h]) => f.P(s, h, 0)), col.wall);
    tri(
      out,
      'render',
      ...vs
        .slice()
        .reverse()
        .map(([s, h]) => f.P(s, h, -0.22)),
      col.shade,
    );
  }
  for (let i = 0; i < n; i++) {
    const a = circle[i],
      b = circle[(i + 1) % n];
    const p = ([x, y], z) => f.P(x, y, z);
    quad4(out, 'slab', p(a, 0), p(b, 0), p(b, -0.22), p(a, -0.22), col.recess);
  }
  if (detail >= 2) {
    for (const z of [4.02, 8.0, 11.79])
      fbox(out, 'render', f, z, z + 0.018, 0.23, 8.686, 0.001, 0.008, col.shade);
  }
}
function horizontal(out, poly, y, slot, colour) {
  const ix = earcut(poly.flat());
  for (let i = 0; i < ix.length; i += 3) {
    const [a, b, c] = ix.slice(i, i + 3).map((j) => poly[j]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    tri(out, slot, W(a, y), W(area < 0 ? b : c, y), W(area < 0 ? c : b, y), colour);
  }
}
const clip = (z) => {
  const pts = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (a[1] < z !== b[1] < z) pts.push([a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]);
  }
  return pts.toSorted((a, b) => a[0] - b[0]);
};
function cover(out, detail) {
  const [a, b] = clip(divide);
  horizontal(out, [ring[3], ring[4], ring[0], b, a], top, 'roof', col.roof);
  horizontal(out, [a, b, ring[1], ring[2]], terrace, 'slab', col.floor);
  const division = wallFace(P(a), P(b));
  face(out, division, 0, division.length, terrace, top, 0.045, 'render', col.shade);
  for (const i of [0, 4]) face(out, F[i], 0, F[i].length, base, top, 0, 'sole', col.sole);
  const walls = [
    [F[1], 0, F[1].length],
    [F[2], 0, F[2].length],
    [F[3], 0, F[3].length],
    [F[4], 0, F[4].length],
    [F[0], 0, F[0].length],
  ];
  for (const [f, a, b] of walls)
    fbox(out, 'roof', f, a, b, top - 0.036, top + 0.044, -0.215, 0.024, col.recess);
  if (detail >= 1) {
    const stair = F[0];
    fbox(out, 'slab', stair, 0.23, 4.5, terrace + 0.008, terrace + 0.28, -0.6, -0.27, col.shade);
    for (let x = 0.44; x < 4.53; x += 1.13)
      fbox(
        out,
        'roof',
        stair,
        x,
        x + 0.9,
        terrace + 0.011,
        terrace + 0.031,
        -3.84,
        -0.4,
        col.floor,
      );
  }
  if (detail >= 2) {
    const f = wallFace(P([0.64, 1.8]), P([0.64, 5.1]));
    fbox(out, 'slab', f, 0, f.length, terrace + 0.011, terrace + 0.29, -0.44, -0.02, col.shade);
    for (const a of [0.13, 3.1])
      fbox(out, 'metal', f, a, a + 0.032, terrace + 0.27, terrace + 0.73, -0.125, -0.08, col.trim);
    fbox(
      out,
      'metal',
      f,
      0.09,
      f.length - 0.09,
      terrace + 0.71,
      terrace + 0.76,
      -0.14,
      -0.061,
      col.trim,
    );
  }
  // The upper terrace has its own inner boundary even where it shares a party wall.
  const eastRoom = wallFace(P([ring[0][0] - 0.19, ring[0][1]]), P([ring[1][0] - 0.19, ring[1][1]]));
  const start = ((divide - ring[0][1]) * eastRoom.length) / (ring[1][1] - ring[0][1]);
  face(out, eastRoom, start, eastRoom.length, terrace, top, 0, 'render', col.wall);
  const rearRoom = wallFace(P([ring[1][0], ring[1][1] - 0.15]), P([ring[2][0], ring[2][1] - 0.15]));
  const portal = win(0.68, 1.5, 8.48, 10.72, 1, 1, col.glass, 0.12);
  holes(out, rearRoom, 0, rearRoom.length, terrace, top, [portal], 'render', col.wall);
}
function build(out, detail) {
  front(out, detail);
  back(out, detail);
  side(out, detail);
  cover(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
