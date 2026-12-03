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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.81 },
  ground: { slot: 'foundation', localRef: 'palette:#8d925f', roughness: 0.96 },
};
const c = {
  brick: rgb('d7ba82'),
  setback: rgb('c6aa73'),
  plaster: rgb('c5c1b5'),
  concrete: rgb('a49e8d'),
  roof: rgb('3c433d'),
  seam: rgb('635e55'),
  glass: rgb('56696e'),
  blocks: rgb('617775'),
  frame: rgb('8a8c7c'),
  door: rgb('6c4d36'),
  turf: rgb('838654'),
};
const uv = [
  [0.32, 0.32],
  [0.68, 0.32],
  [0.68, 0.68],
  [0.32, 0.68],
];
const { u, v } = site.axes;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const W = (p, y) => {
  const [x, z] = P(p);
  return [x, y, z];
};
const ring = site.plan.main;
const { patios, bands, gutterEdges, streetEdges } = site.layout;
const bandAt = (z) => bands.find((b) => z <= b.south);
const clip = (poly, z, keepNorth) => {
  const out = [];
  const inside = (p) => (keepNorth ? p[1] <= z : p[1] >= z);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    if (inside(a) !== inside(b)) out.push([a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]);
    if (inside(b)) out.push(b);
  }
  return out.filter(
    (p, i) =>
      Math.hypot(p[0] - out[(i + 1) % out.length][0], p[1] - out[(i + 1) % out.length][1]) > 0.006,
  );
};
function cap(out, poly, y, slot, tint) {
  const faces = earcut(poly.flat());
  for (let i = 0; i < faces.length; i += 3) {
    const [a, b, c] = faces.slice(i, i + 3).map((j) => poly[j]);
    const p = [W(a, y), W(b, y), W(c, y)];
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) > 0.0001)
      tri(out, slot, p[0], p[area > 0 ? 2 : 1], p[area > 0 ? 1 : 2], tint);
  }
}
function face(out, F, a, b, lo, hi, d, slot, tint) {
  if (b - a < 0.003 || hi - lo < 0.003) return;
  const p = [F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d)];
  if (slot === 'window') out.addQuad(slot, 'metric:uv', p, [F.normal[0], 0, F.normal[1]], uv, tint);
  else quad4(out, slot, ...p, tint);
}
function glazing(out, F, a, b, lo, hi, d, tint, detail, type) {
  face(out, F, a, b, lo, hi, d, 'window', tint);
  if (detail < 2) return;
  const t = type === 'prism' ? 0.018 : 0.032;
  for (const x of [a, b]) fbox(out, 'trim', F, x - t, x + t, lo, hi, d, d + 0.032, c.frame);
  for (const y of [lo, hi]) fbox(out, 'trim', F, a, b, y - t, y + t, d, d + 0.032, c.frame);
  const n = type === 'prism' ? Math.ceil((b - a) / 0.215) : type === 'ribbon' ? 3 : 2;
  for (let i = 1; i < n; i++) {
    const x = a + ((b - a) * i) / n;
    fbox(out, 'trim', F, x - t * 0.65, x + t * 0.65, lo, hi, d, d + 0.016, c.frame);
  }
  if (type === 'prism' && detail === 3) {
    const rows = Math.ceil((hi - lo) / 0.105);
    for (let i = 1; i < rows; i++) {
      const y = lo + ((hi - lo) * i) / rows;
      fbox(out, 'trim', F, a, b, y - 0.01, y + 0.01, d, d + 0.012, c.blocks);
    }
  }
}
function facadeWall(out, F, a, b, lo, hi, windows, detail, tint = c.brick) {
  const breaks = [a, ...windows.flatMap((w) => [w.a, w.b]), b];
  const depth = detail >= 2 ? 0.13 : 0.047;
  for (let i = 1; i < breaks.length; i++) {
    const x0 = breaks[i - 1],
      x1 = breaks[i];
    const w = windows.find((w) => Math.abs(w.a - x0) < 0.002 && Math.abs(w.b - x1) < 0.002);
    if (!w) {
      face(out, F, x0, x1, lo, hi, 0, 'brick', tint);
      continue;
    }
    face(out, F, w.a, w.b, lo, w.lo, 0, 'brick', tint);
    face(out, F, w.a, w.b, w.hi, hi, 0, 'brick', tint);
    if (w.kind === 'door') {
      face(out, F, w.a, w.b, w.lo, w.hi, depth * -1, 'trim', c.door);
      if (detail >= 2)
        fbox(
          out,
          'trim',
          F,
          w.b - 0.19,
          w.b - 0.079,
          w.lo + 0.96,
          w.lo + 1,
          -depth,
          -depth + 0.045,
          c.frame,
        );
    } else
      glazing(
        out,
        F,
        w.a,
        w.b,
        w.lo,
        w.hi,
        depth * -1,
        w.kind === 'prism' ? c.blocks : c.glass,
        detail,
        w.kind,
      );
    if (detail < 2) continue;
    quad4(
      out,
      'brick',
      F.P(w.a, w.hi, -depth),
      F.P(w.a, w.hi, 0),
      F.P(w.a, w.lo, 0),
      F.P(w.a, w.lo, -depth),
      tint,
    );
    quad4(
      out,
      'brick',
      F.P(w.b, w.hi, 0),
      F.P(w.b, w.hi, -depth),
      F.P(w.b, w.lo, -depth),
      F.P(w.b, w.lo, 0),
      tint,
    );
    fbox(
      out,
      'concrete',
      F,
      w.a - 0.026,
      w.b + 0.026,
      w.lo - 0.036,
      w.lo,
      -depth,
      0.032,
      c.concrete,
    );
    quad4(
      out,
      'brick',
      F.P(w.a, w.hi, -depth),
      F.P(w.b, w.hi, -depth),
      F.P(w.b, w.hi, 0),
      F.P(w.a, w.hi, 0),
      tint,
    );
  }
}
function opening(a, b, lo, hi, kind = 'ribbon') {
  return { a, b, lo, hi, kind };
}
function upperOpenings(edge, len, levels, detail) {
  const { front, roof } = levels;
  const regular = (count, width, offset = 0.1) =>
    Array.from({ length: count }, (_, i) => {
      const x = (len * (i + 0.5)) / count + offset;
      return opening(x - width / 2, x + width / 2, front + 0.91, roof - 0.47);
    });
  if (len < 3.1) return [];
  if (edge === 4) return regular(detail === 0 ? 5 : 8, detail === 0 ? 1.65 : 1.48);
  if (edge === 6) return regular(detail === 0 ? 5 : 8, detail === 0 ? 1.7 : 1.47);
  if ([9, 13, 17].includes(edge)) return regular(2, Math.min(1.92, len * 0.365));
  if ([5, 7, 11, 15].includes(edge)) return regular(1, Math.min(1.8, len * 0.55));
  if ([10, 14, 18].includes(edge))
    return [
      opening(0.66, 2.66, front + 0.93, roof - 0.46),
      opening(len - 3.17, len - 0.79, front + 0.93, roof - 0.46),
    ];
  if ([1, 19, 21].includes(edge)) {
    const mid = len * (edge === 19 ? 0.41 : 0.57),
      a = mid - 0.615,
      b = mid + 0.615;
    return [
      opening(Math.max(0.28, a - 1.11), a - 0.25, front + 0.07, front + 2.24, 'door'),
      opening(a, b, front + 0.13, roof - 0.44, 'prism'),
    ];
  }
  if (edge === 3) return regular(2, 1.32);
  return [];
}
function lowerPatio(out, F, edge, len, levels, detail) {
  const { garden, front } = levels;
  const post = [
    0,
    ...Array.from({ length: edge === 6 ? 5 : 1 }, (_, i) => (len * (i + 1)) / (edge === 6 ? 6 : 2)),
    len,
  ];
  face(out, F, 0, len, front - 0.27, front + 0.085, 0, 'concrete', c.concrete);
  const y = front - 0.27;
  const back = -1.62;
  quad4(
    out,
    'brick',
    F.P(0, garden, 0),
    F.P(0, garden, back),
    F.P(0, y, back),
    F.P(0, y, 0),
    c.setback,
  );
  quad4(
    out,
    'brick',
    F.P(len, garden, back),
    F.P(len, garden, 0),
    F.P(len, y, 0),
    F.P(len, y, back),
    c.setback,
  );
  for (let i = 1; i < post.length; i++) {
    const x0 = post[i - 1],
      x1 = post[i],
      w = x1 - x0;
    const wallD = -1.62;
    fbox(out, 'concrete', F, x0 + 0.09, x0 + 0.33, garden, front - 0.27, -0.22, 0.02, c.concrete);
    if (i === post.length - 1)
      fbox(
        out,
        'concrete',
        F,
        len - 0.33,
        len - 0.09,
        garden,
        front - 0.27,
        -0.21,
        0.015,
        c.concrete,
      );
    face(out, F, x0, x1, garden, front - 0.27, wallD, 'brick', c.setback);
    const pane = (x0 + x1) / 2;
    glazing(
      out,
      F,
      pane - Math.min(0.71, w * 0.27),
      pane + Math.min(0.71, w * 0.27),
      garden + 0.08,
      front - 0.44,
      wallD + 0.012,
      c.glass,
      Math.min(2, detail),
      'ribbon',
    );
    fbox(
      out,
      'concrete',
      F,
      x0 + 0.04,
      x1 - 0.04,
      garden - 0.091,
      garden + 0.012,
      wallD,
      0.04,
      c.concrete,
    );
    quad4(
      out,
      'concrete',
      F.P(x0, front - 0.27, wallD),
      F.P(x1, front - 0.27, wallD),
      F.P(x1, front - 0.27, 0),
      F.P(x0, front - 0.27, 0),
      c.concrete,
    );
    if (detail >= 2 && i % 2 === 0) {
      const a = x0 + 0.55,
        b = pane - 0.18,
        d = 0.024;
      if (b > a + 0.3) {
        glazing(out, F, a, b, garden + 0.07, garden + 0.97, d, c.blocks, 0, 'prism');
        fbox(
          out,
          'trim',
          F,
          a - 0.026,
          b + 0.026,
          garden + 0.962,
          garden + 1.012,
          d,
          d + 0.032,
          c.frame,
        );
      }
    }
  }
}
function patioSurface(out, patio, garden) {
  const ys = (row, i) => (i === 2 ? patio.boundary[row] - 0.015 : garden - (i === 0 ? 0 : 0.045));
  for (let row = 1; row < patio.steps.length; row++) {
    for (let i = 0; i < 2; i++) {
      const a = W(patio.steps[row - 1][i], ys(row - 1, i));
      const b = W(patio.steps[row - 1][i + 1], ys(row - 1, i + 1));
      const c0 = W(patio.steps[row][i + 1], ys(row, i + 1));
      const d = W(patio.steps[row][i], ys(row, i));
      tri(out, 'ground', a, d, b, c.turf);
      tri(out, 'ground', d, c0, b, c.turf);
    }
  }
  for (const row of [0, patio.steps.length - 1]) {
    const a = patio.steps[row][0],
      b = patio.steps[row][1],
      d = patio.steps[row][2];
    const finish = patio.boundary[row];
    const q = [W(a, garden), W(b, garden - 0.045), W(d, finish), W(b, finish), W(a, finish)];
    if (row > 0) q.reverse();
    tri(out, 'concrete', q[0], q[1], q[3], c.concrete);
    tri(out, 'concrete', q[0], q[3], q[4], c.concrete);
    tri(out, 'concrete', q[1], q[2], q[3], c.concrete);
  }
}
function roof(out, detail) {
  let prev = -19;
  for (const band of bands) {
    const slice = clip(clip(ring, prev, false), band.south, true);
    if (slice.length > 2) cap(out, slice, band.roof, 'roof', c.roof);
    prev = band.south;
  }
  for (let i = 1; i < bands.length; i++) {
    const a = bands[i - 1],
      b = bands[i];
    if (a.roof === b.roof) continue;
    const pts = clip(clip(ring, a.south - 0.012, false), a.south + 0.012, true);
    const min = Math.min(...pts.map((p) => p[0])),
      max = Math.max(...pts.map((p) => p[0]));
    const F = wallFace(P([min, a.south]), P([max, a.south]));
    face(out, F, 0, F.length, b.roof, a.roof, 0, 'concrete', c.concrete);
  }
  if (detail === 0) return;
  for (const [x, z] of [
    [-15.7, 20.1],
    [-8.4, 9.2],
    [-2.5, -0.8],
    [1.4, -13.4],
    [18.5, -13.7],
  ]) {
    const F = wallFace(P([x - 0.28, z]), P([x + 0.28, z]));
    const y = bandAt(z).roof;
    fbox(out, 'brick', F, 0, F.length, y - 0.016, y + 0.62, -0.37, 0.15, c.brick);
    fbox(
      out,
      'concrete',
      F,
      -0.055,
      F.length + 0.055,
      y + 0.62,
      y + 0.716,
      -0.42,
      0.205,
      c.concrete,
    );
  }
}
function build(out, detail) {
  roof(out, detail);
  cap(out, ring, -2.55, 'concrete', c.concrete);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const levels = bandAt((a[1] + b[1]) / 2);
    const F = wallFace(P(b), P(a));
    const len = F.length;
    const patio = patios.find((p) => p.edge === i);
    const lo = patio
      ? levels.front
      : gutterEdges.includes(i)
        ? levels.garden
        : Math.min(levels.front, -0.31);
    const tint = [0, 2, 8, 12, 16, 20, 22].includes(i) ? c.plaster : c.brick;
    const win = upperOpenings(i, len, levels, detail);
    facadeWall(out, F, 0, len, lo, levels.roof - 0.245, win, detail, tint);
    face(out, F, 0, len, levels.roof - 0.245, levels.roof, 0, 'concrete', c.concrete);
    if (detail > 0)
      fbox(out, 'trim', F, 0, len, levels.roof - 0.065, levels.roof + 0.015, -0.03, 0.026, c.roof);
    if (patio) {
      lowerPatio(out, F, i, len, levels, detail);
      patioSurface(out, patio, levels.garden);
    }
    const street = streetEdges.find((s) => s.edge === i);
    if (detail >= 1 && street) {
      const door = win.find((w) => w.kind === 'door');
      if (door) {
        fbox(
          out,
          'concrete',
          F,
          door.a - 0.22,
          door.b + 0.19,
          Math.min(street.height, levels.front) - 0.11,
          Math.max(street.height + 0.03, levels.front + 0.06),
          -0.04,
          0.8,
          c.concrete,
        );
        if (detail >= 2)
          fbox(
            out,
            'concrete',
            F,
            door.a - 0.1,
            door.b + 0.13,
            levels.roof - 0.33,
            levels.roof - 0.22,
            0,
            0.71,
            c.concrete,
          );
      }
    }
    if (detail >= 2 && len > 5 && (patio || street)) {
      const d = patio ? len - 0.214 : 0.18;
      fbox(
        out,
        'trim',
        F,
        d - 0.027,
        d + 0.027,
        Math.max(lo, -0.05) + 0.04,
        levels.roof - 0.052,
        0.022,
        0.09,
        c.seam,
      );
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
