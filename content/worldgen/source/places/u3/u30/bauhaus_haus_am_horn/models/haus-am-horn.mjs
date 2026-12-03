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
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.98 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
};
const color = {
  wall: rgb('ebe7dc'),
  reveal: rgb('b9b5ab'),
  fascia: rgb('ddd8c9'),
  steel: rgb('767b78'),
  dark: rgb('474c4d'),
  glass: rgb('6b7e81'),
  highlights: rgb('c2c5b9'),
  membrane: rgb('575a57'),
  seam: rgb('666862'),
  bluestone: rgb('969a94'),
  wood: rgb('9e593d'),
  doorPaint: rgb('a6a69a'),
};
const { outline, upper, entries } = site;
const lift = site.approachDeckLiftMetres;
const floorRoof = 3.33 + lift,
  roofEave = 3.54 + lift,
  upperBase = 3.79 + lift,
  lanternTop = 4.8 + lift;
const rev = outwardRing(outline)[0] !== outline[0];
const edge = (ring, i) => {
  const a = ring[i],
    b = ring[(i + 1) % ring.length];
  return rev ? wallFace(b, a) : wallFace(a, b);
};
const glassUV = [
  [0.35, 0.38],
  [0.66, 0.38],
  [0.66, 0.63],
  [0.35, 0.63],
];
const rect = (x, w, lo, hi, m = 1) => ({ a: x - w / 2, b: x + w / 2, lo, hi, m });

function face(out, F, a, b, y0, y1, d, role, tint) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  const P = F.P;
  quad4(out, role, P(a, y0, d), P(b, y0, d), P(b, y1, d), P(a, y1, d), tint);
}
function cap(out, ring, height, role, tint) {
  const hits = earcut(ring.flat());
  for (let k = 0; k < hits.length; k += 3) {
    const [a, b, c] = hits.slice(k, k + 3).map((i) => ring[i]);
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    const [p, q, r] = (up ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, height, z]);
    tri(out, role, p, q, r, tint);
  }
}
function inset(out, F, { a, b, lo, hi }, depth) {
  const P = F.P;
  quad4(out, 'plaster', P(a, lo, 0), P(a, lo, depth), P(a, hi, depth), P(a, hi, 0), color.reveal);
  quad4(out, 'plaster', P(b, lo, depth), P(b, lo, 0), P(b, hi, 0), P(b, hi, depth), color.reveal);
  quad4(out, 'plaster', P(a, hi, depth), P(b, hi, depth), P(b, hi, 0), P(a, hi, 0), color.reveal);
  quad4(out, 'base', P(a, lo, 0), P(b, lo, 0), P(b, lo, depth), P(a, lo, depth), color.bluestone);
}
function window(out, F, w, detail, upper) {
  const { a, b, lo, hi, m } = w,
    depth = upper ? -0.101 : -0.182,
    rim = upper ? 0.039 : 0.062;
  inset(out, F, w, depth);
  face(out, F, a, b, lo, hi, depth, 'trim', upper ? color.dark : color.highlights);
  const A = a + rim,
    B = b - rim,
    L = lo + rim,
    H = hi - rim;
  const P = F.P,
    d = depth + 0.007;
  out.addQuad(
    'glass',
    'metric:uv',
    [P(A, L, d), P(B, L, d), P(B, H, d), P(A, H, d)],
    [F.normal[0], 0, F.normal[1]],
    glassUV,
    color.glass,
  );
  const columns = detail === 0 ? 1 : m;
  for (let j = 1; j < columns; j++) {
    const x = A + ((B - A) * j) / columns;
    fbox(
      out,
      'trim',
      F,
      x - 0.022,
      x + 0.022,
      L,
      H,
      d,
      d + 0.027,
      upper ? color.dark : color.highlights,
    );
  }
  if (!upper && detail > 1)
    fbox(
      out,
      'base',
      F,
      a - 0.045,
      b + 0.045,
      lo - 0.051,
      lo - 0.011,
      depth - 0.006,
      0.084,
      color.bluestone,
      { bottom: true },
    );
}
function entry(out, F, w, detail) {
  const { a, b, lo, hi, front } = w,
    start = front.localHeight + lift;
  const primary = front.edge === 1,
    recess = primary ? -0.17 : -0.125;
  inset(out, F, w, recess);
  face(out, F, a, b, lo, hi, recess, 'trim', color.dark);
  face(
    out,
    F,
    a + 0.056,
    b - 0.056,
    lo + 0.035,
    hi - 0.062,
    recess + 0.009,
    primary ? 'wood' : 'plaster',
    primary ? color.wood : color.doorPaint,
  );
  const count = primary ? (detail === 0 ? 2 : 3) : 1,
    width = primary ? 0.23 : 0.18,
    depth = primary ? 0.342 : 0.3;
  for (let j = 0; j < count; j++) {
    const h = lo - (lo - start) * (j / count);
    fbox(
      out,
      'base',
      F,
      a - width,
      b + width,
      front.localHeight - 0.16,
      h,
      j * depth,
      (j + 1) * depth,
      color.bluestone,
    );
  }
  if (detail > 1)
    fbox(
      out,
      'trim',
      F,
      b - 0.19,
      b - 0.105,
      lo + 1.035,
      lo + 1.066,
      recess + 0.012,
      recess + 0.086,
      color.steel,
    );
}
function grille(out, F, w, detail) {
  inset(out, F, w, -0.102);
  face(out, F, w.a, w.b, w.lo, w.hi, -0.1, 'trim', color.dark);
  if (detail > 1) {
    const n = detail === 3 ? 7 : 4;
    for (let j = 1; j <= n; j++) {
      const y = w.lo + 0.022 + (j * (w.hi - w.lo - 0.04)) / (n + 1);
      fbox(
        out,
        'trim',
        F,
        w.a + 0.025,
        w.b - 0.025,
        y - 0.007,
        y + 0.007,
        -0.095,
        -0.079,
        color.steel,
      );
    }
  }
}
function wall(out, F, start, top, holes, detail, isUpper = false) {
  for (const h of holes) {
    if (h.a < 0 || h.b > F.length || h.lo < start || h.hi > top)
      throw Error('Opening lies outside its face');
  }
  const edges = [0, ...holes.flatMap((h) => [h.a, h.b]), F.length].sort((a, b) => a - b);
  for (let i = 1; i < edges.length; i++) {
    const a = edges[i - 1],
      b = edges[i],
      mid = (a + b) / 2;
    let lo = start;
    for (const h of holes.filter((h) => h.a < mid && h.b > mid).sort((a, b) => a.lo - b.lo)) {
      face(out, F, a, b, lo, h.lo, 0, 'plaster', color.wall);
      lo = h.hi;
    }
    face(out, F, a, b, lo, top, 0, 'plaster', color.wall);
  }
  for (const hole of holes) {
    if (hole.front) entry(out, F, hole, detail);
    else if (hole.vent) grille(out, F, hole, detail);
    else window(out, F, hole, detail, isUpper);
  }
}
function surfaceAround(out, outer, inner, y0, y1, detail) {
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length,
      p = (r, k, y) => [r[k][0], y, r[k][1]];
    quad4(
      out,
      'roof',
      p(outer, j, y0),
      p(outer, i, y0),
      p(inner, i, y1),
      p(inner, j, y1),
      color.membrane,
    );
    if (detail === 0) continue;
    const rows = detail === 3 ? 10 : detail === 2 ? 6 : 4;
    const point = (t, s) => {
      const xy = outer[i].map(
        (v, k) =>
          (v + (outer[j][k] - v) * t) * (1 - s) +
          (inner[i][k] + (inner[j][k] - inner[i][k]) * t) * s,
      );
      return [xy[0], y0 + (y1 - y0) * s + 0.008, xy[1]];
    };
    for (let r = 1; r < rows; r++) {
      const t = r / rows,
        thin = 0.0016;
      quad4(
        out,
        'roof',
        point(t + thin, 0.05),
        point(t - thin, 0.05),
        point(t - thin, 0.97),
        point(t + thin, 0.97),
        color.seam,
      );
    }
  }
}
const apertures = [
  [rect(1.88, 0.92, 1.22, 2.61), rect(4.95, 1.98, 1.27, 2.81, 3), rect(8.78, 1.16, 1.18, 2.7)],
  [rect(2.28, 1.06, 1.17, 2.69), rect(9.82, 1.82, 1.41, 2.46, 2)],
  [rect(1.46, 1.07, 1.28, 2.38), rect(7.72, 1.92, 2.31, 2.69, 2), rect(10.86, 0.88, 1.45, 2.5)],
  [rect(2.19, 1.37, 1.14, 2.61), rect(5.97, 2.11, 1.17, 2.72, 2), rect(9.63, 0.99, 1.3, 2.58)],
];
function build(out, detail) {
  for (let i = 0; i < outline.length; i++) {
    const F = edge(outline, i),
      g = site.floorControls.perimeter;
    const below = Math.min(g[i], g[(i + 1) % outline.length]) - site.terrainDatum - 0.15;
    const front = entries.find((door) => door.edge === i);
    const holes = apertures[i].map((w) => ({ ...w, lo: w.lo + lift, hi: w.hi + lift }));
    if (front) {
      const lo = front.localHeight + lift + (i === 1 ? 0.475 : 0.18);
      holes.push({
        ...rect(front.along, i === 1 ? 1.27 : 0.96, lo, lo + (i === 1 ? 2.3 : 2.06)),
        front,
      });
    }
    if (detail > 0 && i === 0)
      holes.push({ ...rect(10.69, 0.53, 0.105 + lift, 0.348 + lift), vent: true });
    if (detail > 0 && i === 3)
      holes.push({ ...rect(1.18, 0.51, 0.115 + lift, 0.342 + lift), vent: true });
    wall(out, F, below, floorRoof, holes, detail);
    fbox(
      out,
      'plaster',
      F,
      -0.177,
      F.length + 0.177,
      floorRoof - 0.011,
      roofEave,
      -0.045,
      0.225,
      color.fascia,
      { bottom: true },
    );
    fbox(
      out,
      'trim',
      F,
      -0.177,
      F.length + 0.177,
      roofEave - 0.018,
      roofEave + 0.036,
      -0.013,
      0.233,
      color.steel,
    );
  }
  const outside = outline.map((p) => p.map((x) => x * 1.031));
  const innerRoof = [upper[3], ...upper.slice(0, 3)];
  surfaceAround(out, outside, innerRoof, roofEave + 0.021, upperBase + 0.025, detail);
  for (let i = 0; i < upper.length; i++) {
    const F = edge(upper, i);
    const w =
      i > 1
        ? [rect(F.length * 0.49, F.length * 0.735, upperBase + 0.035, lanternTop - 0.184, 3)]
        : [];
    wall(out, F, upperBase, lanternTop, w, detail, true);
    fbox(
      out,
      'trim',
      F,
      -0.075,
      F.length + 0.075,
      lanternTop - 0.07,
      lanternTop + 0.021,
      -0.018,
      0.113,
      color.dark,
    );
  }
  cap(out, upper, lanternTop, 'roof', color.membrane);
  const chimney = facade([upper[1][0] + 0.05, upper[1][1] - 0.064], site.axes.u);
  fbox(
    out,
    'plaster',
    chimney,
    -0.65,
    0.18,
    upperBase - 0.06,
    lanternTop + 0.26,
    -0.2,
    0.56,
    color.wall,
  );
  fbox(
    out,
    'base',
    chimney,
    -0.71,
    0.243,
    lanternTop + 0.236,
    lanternTop + 0.308,
    -0.27,
    0.62,
    color.bluestone,
  );
  if (detail > 0) {
    const north = edge(outline, 1);
    for (const x of [3.79, 6.28]) {
      fbox(
        out,
        'plaster',
        north,
        x - 0.31,
        x + 0.31,
        3.601 + lift,
        3.823 + lift,
        -2.035,
        -1.516,
        color.fascia,
      );
      fbox(
        out,
        'trim',
        north,
        x - 0.32,
        x + 0.32,
        3.805 + lift,
        3.852 + lift,
        -2.07,
        -1.48,
        color.steel,
      );
      fbox(
        out,
        'roof',
        north,
        x - 0.25,
        x + 0.25,
        3.842 + lift,
        3.875 + lift,
        -2.004,
        -1.545,
        color.bluestone,
      );
    }
  }
}

export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
