import {
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.78 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
};
const color = {
  cream: rgb('e4c99b'),
  ivory: rgb('e9ddbd'),
  inlay: rgb('b2a687'),
  stone: rgb('b4ae9d'),
  roof: rgb('6a6861'),
  ridge: rgb('555951'),
  blue: rgb('607889'),
  glass: rgb('55758b'),
  trim: rgb('8b8a80'),
  plank: rgb('695547'),
};
const uv = [
  [0.35, 0.38],
  [0.66, 0.38],
  [0.66, 0.63],
  [0.35, 0.63],
];
const {
  outline,
  axes: { u, v },
} = site;
const point = (x, y, z) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const xz = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const plan = ([x, z]) => [x * u[0] + z * u[1], x * v[0] + z * v[1]];
const backref = (i, ring = outline) => ring[(i + 1) % ring.length];
const clockwise = outwardRing(outline)[0] !== outline[0];
const face = (i) =>
  clockwise ? wallFace(backref(i), outline[i]) : wallFace(outline[i], backref(i));
const faceEave = 5.42;
const window = (a, w, lo, hi, columns = 2, rows = 3) => ({
  a: a - w / 2,
  b: a + w / 2,
  lo,
  hi,
  columns,
  rows,
});

function panel(out, F, a, b, y0, y1, d, role, tint) {
  if (b - a < 0.005 || y1 - y0 < 0.005) return;
  const P = F.P;
  quad4(out, role, P(a, y0, d), P(b, y0, d), P(b, y1, d), P(a, y1, d), tint);
}
function reveal(out, F, { a, b, lo, hi }, depth) {
  const P = F.P;
  quad4(out, 'stucco', P(a, lo, 0), P(a, lo, depth), P(a, hi, depth), P(a, hi, 0), color.inlay);
  quad4(out, 'stucco', P(b, lo, depth), P(b, lo, 0), P(b, hi, 0), P(b, hi, depth), color.inlay);
  quad4(out, 'stucco', P(a, hi, depth), P(b, hi, depth), P(b, hi, 0), P(a, hi, 0), color.inlay);
  quad4(out, 'base', P(a, lo, 0), P(b, lo, 0), P(b, lo, depth), P(a, lo, depth), color.stone);
}
function glazing(out, F, w, detail) {
  const { a, b, lo, hi, columns, rows } = w,
    d = -0.235,
    r = 0.071,
    P = F.P;
  reveal(out, F, w, d);
  panel(out, F, a, b, lo, hi, d, 'metal', color.trim);
  const A = a + r,
    B = b - r,
    L = lo + r,
    H = hi - r;
  out.addQuad(
    'glass',
    'metric:uv',
    [P(A, L, d + 0.006), P(B, L, d + 0.006), P(B, H, d + 0.006), P(A, H, d + 0.006)],
    [F.normal[0], 0, F.normal[1]],
    uv,
    color.glass,
  );
  if (detail === 0) return;
  const xs = detail === 1 ? Math.min(columns, 3) : columns,
    ys = detail === 3 ? rows : Math.min(rows, 3);
  for (let j = 1; j < xs; j++) {
    const x = A + ((B - A) * j) / xs;
    if (detail > 1)
      fbox(out, 'metal', F, x - 0.022, x + 0.022, L, H, d + 0.008, d + 0.047, color.trim);
    else panel(out, F, x - 0.025, x + 0.025, L, H, d + 0.018, 'metal', color.trim);
  }
  for (let j = 1; j < ys; j++) {
    const y = L + ((H - L) * j) / ys;
    panel(out, F, A, B, y - 0.021, y + 0.021, d + 0.019, 'metal', color.trim);
  }
  if (detail > 1)
    fbox(out, 'base', F, a - 0.065, b + 0.065, lo - 0.065, lo - 0.014, -0.172, 0.105, color.stone);
}
function wall(out, F, base, eave, holes, detail) {
  if (detail === 0) panel(out, F, 0, F.length, base, eave, 0, 'stucco', color.cream);
  else {
    const cuts = [0, ...holes.flatMap((h) => [h.a, h.b]), F.length].sort((a, b) => a - b);
    for (let j = 1; j < cuts.length; j++) {
      const a = cuts[j - 1],
        b = cuts[j],
        mid = (a + b) / 2;
      let y = base;
      for (const w of holes.filter((w) => w.a < mid && mid < w.b).sort((a, b) => a.lo - b.lo)) {
        panel(out, F, a, b, y, w.lo, 0, 'stucco', color.cream);
        y = w.hi;
      }
      panel(out, F, a, b, y, eave, 0, 'stucco', color.cream);
    }
  }
  for (const w of holes) {
    if (detail === 0) {
      panel(out, F, w.a, w.b, w.lo, w.hi, 0.008, 'metal', color.trim);
      continue;
    }
    if (w.portal) {
      reveal(out, F, w, -1.18);
      continue;
    }
    if (w.entry) {
      reveal(out, F, w, -0.155);
      panel(out, F, w.a, w.b, w.lo, w.hi, -0.146, 'metal', color.trim);
      panel(
        out,
        F,
        w.a + 0.091,
        w.b - 0.091,
        w.lo + 0.014,
        w.hi - 0.096,
        -0.128,
        'wood',
        color.plank,
      );
      continue;
    }
    glazing(out, F, w, detail);
  }
}

function chord(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function clip(poly, axis, line, greater) {
  const result = [];
  for (let k = 0; k < poly.length; k++) {
    const a = poly[k],
      b = poly[(k + 1) % poly.length];
    const aia = greater ? a[axis] >= line : a[axis] <= line,
      bia = greater ? b[axis] >= line : b[axis] <= line;
    if (aia) result.push(a);
    if (aia !== bia) result.push(chord(a, b, (line - a[axis]) / (b[axis] - a[axis])));
  }
  return result.filter(
    (p, i) => !i || Math.hypot(...p.map((x, j) => x - result[i - 1][j])) > 0.000004,
  );
}
function flatPoly(out, ring, height, role, tint) {
  const idx = earcut(ring.flat());
  for (let k = 0; k < idx.length; k += 3) {
    const [a, b, c] = idx.slice(k, k + 3).map((i) => ring[i]);
    const signed = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(signed) < 0.00000001) continue;
    const [p, q, r] = (signed < 0 ? [a, b, c] : [a, c, b]).map(([x, z]) =>
      point(x, height([x, z]), z),
    );
    tri(out, role, p, q, r, tint);
  }
}
function rowsBetween(profile, depth) {
  for (let i = 1; i < profile.length; i++) {
    const [z, y0] = profile[i - 1],
      [end, y1] = profile[i];
    if (depth <= end + 0.000001) return y0 + ((y1 - y0) * (depth - z)) / (end - z);
  }
  return profile.at(-1)[1];
}

const south = face(3);
const capProfile = [
  [0, 5.37],
  [0.7, 5.37],
  [1.77, 9.88],
  [3.9, 11.76],
  [5.94, 12.78],
  [7.49, 13.07],
  [9.04, 12.82],
  [11.0, 11.77],
  [13.15, 9.88],
  [14.29, 5.38],
  [south.length, 5.38],
];
const archOuter = [
  [0.97, 4.56],
  [0.99, 6.71],
  [1.04, 8.54],
  [1.44, 9.94],
  [2.88, 11.15],
  [4.63, 12.18],
  [6.16, 12.81],
  [7.49, 13.08],
  [8.82, 12.82],
  [10.37, 12.2],
  [12.1, 11.15],
  [13.55, 9.95],
  [13.94, 8.54],
  [13.98, 6.71],
  [14.02, 4.56],
];
const archInner = [
  [2.49, 4.79],
  [1.93, 6.73],
  [1.91, 8.21],
  [2.45, 9.59],
  [3.55, 10.7],
  [4.89, 11.55],
  [6.24, 12.1],
  [7.49, 12.37],
  [8.75, 12.1],
  [10.1, 11.55],
  [11.43, 10.7],
  [12.52, 9.6],
  [13.07, 8.22],
  [13.04, 6.74],
  [12.49, 4.78],
];

function horseshoe(out, F, detail) {
  for (let i = 1; i < archOuter.length; i++) {
    const a = archOuter[i - 1],
      b = archOuter[i],
      c = archInner[i],
      d = archInner[i - 1];
    const P = ([x, y], offset) => F.P(x, y, offset);
    const tint = detail > 2 && i % 3 === 0 ? color.stone : color.ivory;
    quad4(out, 'base', P(d, 0.204), P(c, 0.204), P(b, 0.204), P(a, 0.204), tint);
    quad4(out, 'base', P(b, -0.028), P(b, 0.204), P(a, 0.204), P(a, -0.028), color.stone);
    quad4(out, 'base', P(d, -0.028), P(d, 0.204), P(c, 0.204), P(c, -0.028), color.stone);
  }
}
function yAt(s) {
  return rowsBetween(capProfile, s);
}
function gable(out, F, minY, detail) {
  const openings = [
    window(F.length * 0.277, 1.77, 2.43, 4.48, 3, 4),
    window(F.length * 0.5, 1.78, 2.43, 4.48, 3, 4),
    window(F.length * 0.722, 1.77, 2.43, 4.48, 3, 4),
    window(F.length * 0.276, 2.39, 6.06, 8.38, 4, 4),
    window(F.length * 0.488, 2.44, 6.06, 8.38, 4, 4),
    window(F.length * 0.709, 2.39, 6.06, 8.38, 4, 4),
    window(F.length * 0.5, 2.53, 11.1, 12.03, 5, 2),
  ];
  const P = F.P;
  const cuts = [
    ...new Set([...capProfile.map(([u]) => u), ...openings.flatMap((w) => [w.a, w.b])]),
  ].sort((a, b) => a - b);
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i],
      mid = (a + b) / 2;
    let h = minY;
    for (const w of openings.filter((q) => q.a < mid && mid < q.b).sort((a, b) => a.lo - b.lo)) {
      panel(out, F, a, b, h, w.lo, 0, 'stucco', color.cream);
      h = w.hi;
    }
    const y0 = yAt(a),
      y1 = yAt(b);
    if (y0 - h > 0.004 && y1 - h > 0.004)
      quad4(out, 'stucco', P(a, h, 0), P(b, h, 0), P(b, y1, 0), P(a, y0, 0), color.cream);
  }
  for (const w of openings) glazing(out, F, w, detail);
  panel(out, F, 0, F.length, minY, 2.015, 0.036, 'base', color.stone);
  horseshoe(out, F, detail);
  if (detail > 0) {
    for (let j = 2; j < capProfile.length - 1; j++) {
      const [a, y0] = capProfile[j - 1],
        [b, y1] = capProfile[j];
      const lip = 0.074;
      quad4(
        out,
        'metal',
        P(a, y0 - lip, 0.23),
        P(b, y1 - lip, 0.23),
        P(b, y1 + 0.024, 0.23),
        P(a, y0 + 0.024, 0.23),
        color.ridge,
      );
    }
    fbox(out, 'base', F, 3.2, F.length - 3, 8.38, 8.51, -0.06, 0.15, color.stone);
    fbox(out, 'base', F, 2.48, F.length - 2.49, 4.45, 4.59, -0.04, 0.12, color.stone);
  }
}
function roof(out, ring, axis, eave, ridge, openEdge = -1) {
  const lows = ring.map((p) => p[axis]),
    lo = Math.min(...lows),
    hi = Math.max(...lows),
    w = hi - lo;
  const profile = [
    [lo, eave],
    [lo + w * 0.129, eave + 2.64],
    [lo + w * 0.275, eave + 4.67],
    [(hi + lo) / 2, ridge],
    [hi - w * 0.275, eave + 4.67],
    [hi - w * 0.129, eave + 2.64],
    [hi, eave],
  ];
  const P = (p) => rowsBetween(profile, p[axis]);
  for (let i = 1; i < profile.length; i++) {
    const [a] = profile[i - 1],
      [b] = profile[i];
    const region = clip(clip(ring, axis, a, true), axis, b, false);
    if (region.length >= 3) flatPoly(out, region, P, 'tile', color.roof);
  }
  for (let i = 0; i < ring.length; i++) {
    if (i === openEdge) continue;
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const boundaries = [
      0,
      1,
      ...profile
        .slice(1, -1)
        .map(([R]) => (R - a[axis]) / (b[axis] - a[axis]))
        .filter((v) => v > 0 && v < 1),
    ].sort((a, b) => a - b);
    for (let i = 1; i < boundaries.length; i++) {
      const p = chord(a, b, boundaries[i - 1]),
        q = chord(a, b, boundaries[i]),
        h = eave - 0.013;
      if (Math.max(P(p), P(q)) - h < 0.04) continue;
      quad4(
        out,
        'tile',
        point(q[0], h, q[1]),
        point(p[0], h, p[1]),
        point(p[0], P(p), p[1]),
        point(q[0], P(q), q[1]),
        color.roof,
      );
    }
  }
}
function dormer(out, F, center, width, elev, detail) {
  const left = center - width * 0.5,
    right = center + width * 0.5,
    low = elev,
    top = elev + 2.34;
  const P = F.P,
    d = 0.024;
  const opening = window(center, width - 0.36, low + 0.27, top - 0.25, width > 3.1 ? 5 : 4, 3);
  if (detail === 0) {
    panel(out, F, left, right, low, top, d, 'stucco', color.ivory);
    panel(out, F, opening.a, opening.b, opening.lo, opening.hi, d + 0.03, 'metal', color.trim);
  } else {
    for (const [a, b] of [
      [left, opening.a],
      [opening.b, right],
    ])
      panel(out, F, a, b, low, top, d, 'stucco', color.ivory);
    panel(out, F, opening.a, opening.b, low, opening.lo, d, 'stucco', color.ivory);
    panel(out, F, opening.a, opening.b, opening.hi, top, d, 'stucco', color.ivory);
    glazing(out, F, opening, detail);
    for (const a of [left, right])
      quad4(
        out,
        'stucco',
        P(a, low, d),
        P(a, top, d),
        P(a, top + 0.34, -1.32),
        P(a, low + 0.64, -1.32),
        color.cream,
      );
  }
  const points = [
    P(right + 0.11, top, 0.135),
    P(left - 0.11, top, 0.135),
    P(left - 0.11, top + 0.34, -1.4),
    P(right + 0.11, top + 0.34, -1.4),
  ];
  quad4(out, 'tile', points[0], points[1], points[2], points[3], color.ridge);
  if (detail > 0)
    fbox(
      out,
      'metal',
      F,
      left - 0.12,
      right + 0.12,
      top - 0.074,
      top + 0.032,
      0.02,
      0.151,
      color.ridge,
    );
  if (detail > 1)
    fbox(
      out,
      'base',
      F,
      opening.a - 0.054,
      opening.b + 0.054,
      opening.lo - 0.063,
      opening.lo - 0.013,
      -0.14,
      0.122,
      color.stone,
    );
}
function shell(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const F = face(i),
      last = (i + 1) % outline.length,
      g = site.floorControls.perimeter;
    const low = Math.min(g[i], g[last]) - site.terrainDatum - 0.24;
    if (i === 3) {
      gable(out, F, low, detail);
      continue;
    }
    const bays = Math.max(1, Math.round(F.length / (i === 2 || i === 4 ? 5.45 : 4.58)));
    const windows = [];
    const doors = detail > 0 ? site.doors.filter((d) => d.edge === i) : [];
    const entry = doors.map((d) => {
      const y = d.terrainDatum - site.terrainDatum + 0.12;
      return {
        ...window(d.along, Math.min(d.along * 1.63, 1.3), y, y + (d.entry === 'main' ? 2.39 : 2.2)),
        entry: true,
      };
    });
    if (F.length > 2.08)
      for (let j = 0; j < bays; j++) {
        const U = (F.length * (j + 0.5)) / bays,
          w = Math.min((F.length * 0.7) / bays, i === 2 || i === 4 ? 2.51 : 1.66);
        const ratio = clockwise ? 1 - U / F.length : U / F.length;
        const terrain = g[i] * (1 - ratio) + g[last] * ratio - site.terrainDatum;
        const W = window(U, w, Math.max(1.16, terrain + 0.89), 4.19, w > 2.1 ? 4 : 3, 4);
        if (!entry.some((e) => e.a < W.b && e.b > W.a)) windows.push(W);
      }
    wall(out, F, low, faceEave, [...windows, ...entry], detail);
    const stops = [0, ...entry.flatMap((d) => [d.a, d.b]), F.length].sort((a, b) => a - b);
    for (let j = 1; j < stops.length; j++) {
      const a = stops[j - 1],
        b = stops[j];
      if (!entry.some((d) => d.a < (a + b) / 2 && d.b > (a + b) / 2)) {
        const P = F.P,
          from = clockwise ? g[last] : g[i],
          to = clockwise ? g[i] : g[last];
        const edgeTop = (s) =>
          Math.max(0.94, from + ((to - from) * s) / F.length - site.terrainDatum + 0.56);
        quad4(
          out,
          'base',
          P(a, low, 0.021),
          P(b, low, 0.021),
          P(b, edgeTop(b), 0.021),
          P(a, edgeTop(a), 0.021),
          color.stone,
        );
      }
    }
    fbox(
      out,
      'stucco',
      F,
      0,
      F.length,
      faceEave - 0.162,
      faceEave + 0.018,
      -0.04,
      0.151,
      color.ivory,
      { bottom: true },
    );
    for (const d of entry)
      fbox(out, 'base', F, d.a - 0.13, d.b + 0.13, d.lo - 0.29, d.lo, -0.052, 0.29, color.stone);
  }
}
function build(out, detail) {
  shell(out, detail);
  roof(out, [site.plan[2], site.plan[3], site.plan[4], site.plan[5]], 0, faceEave, 12.6, 1);
  roof(out, [...site.plan.slice(5), ...site.plan.slice(0, 3)], 1, faceEave, 11.89);
  const east = facade(
    xz(-1.24, 0),
    v.map((x) => -x),
  );
  const west = facade(xz(-14.8, 0), v);
  for (const z of [8.56, 15.03, 21.28]) {
    dormer(out, east, -z, 3.18, 6.16, detail);
    dormer(out, west, z, 2.85, 6.16, detail);
  }
  const court = facade(xz(0, 1.29), u);
  const north = facade(
    xz(0, -15.04),
    u.map((x) => -x),
  );
  for (const x of [7.15, 13.9, 20.43, 25.0]) {
    dormer(out, court, x, 2.71, 6.21, detail);
    dormer(out, north, -x, 2.36, 6.28, detail);
  }
  if (detail > 0)
    for (const [x, z] of [
      [-10.1, 10.4],
      [16.75, -7.08],
    ]) {
      const F = facade(xz(x, z), u);
      fbox(out, 'base', F, -0.45, 0.45, 10.48, 12.47, -0.8, 0, color.stone);
      fbox(out, 'tile', F, -0.51, 0.51, 12.44, 12.55, -0.87, 0.06, color.ridge);
    }
}

export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = buildCloseup;
