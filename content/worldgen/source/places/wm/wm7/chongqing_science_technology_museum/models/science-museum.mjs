/**
 * Chongqing Science and Technology Museum: the fan-shaped main hall whose glass roof winds upward
 * from the court to the river end, its limestone tower and stone gallery, Annex B and the stepped
 * court between them. Metres, +Y up; y = 0 is the placement elevation. Plan corners are the two
 * mapped building outlines; heights and wall strips were read from open photographs through a
 * fitted camera (reference-rights/open-review.md).
 */
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.86, metallic: 0 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.68, metallic: 0.12 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.13 },
};

// Convex street curve from the court corner to the river end, and the concave park side.
const convex = [
  [48.081, -58.804],
  [44.896, -39.538],
  [40.365, -23.995],
  [33.82, -8.262],
  [22.381, 12.841],
  [7.231, 38.228],
  [-11.49, 56.577],
  [-31.723, 72.572],
];
const concave = [
  [-12.483, -62.386],
  [-11.645, -34.015],
  [-12.193, -26.512],
  [-13.446, -19.091],
  [-16.103, -12.321],
  [-20.527, -5.873],
  [-26.282, 0.985],
  [-35.997, 8.006],
  [-46.036, 14.148],
  [-69.92, 28.195],
];
const annexPlan = [
  [-14.168, -157.718],
  [-12.682, -109.052],
  [47.564, -105.432],
  [45.733, -154.259],
];
/** Limestone tower at the court: its near corner stands 41 m along the glass front. */
const towerPlan = [
  [7.21, -61.22],
  [-12.483, -62.386],
  [-11.645, -34.015],
  [0.9, -33.2],
];
const court = [
  [-13.2, -108.98],
  [47.5, -105.35],
  [51.233, -105.902],
  [72.651, -91.312],
  [70.956, -75.668],
  [57.198, -60.402],
  [48.55, -66.75],
  [-12.05, -70.35],
  [-15.748, -69.215],
  [-25.837, -87.287],
];

const LOW_ROOF = 20.7;
const HIGH_ROOF = 53.7;
const TOWER_TOP = 36.2;
const A_BASE = -4.4;
const B_BASE = -9.4;
const STONE_FROM = 46.5; // metres along the convex curve where glass changes to stone
const TERRACE_FROM = 58;
const TERRACE_TO = 137.7;
const TERRACE_DEPTH = 9;
const END_LEAN = 5; // the river end leans inward by this much at the roof
const MODULE = 2.7;
const ROW = 0.955;
const ROW_ZERO = 18.6;

const stone = ['c6bba6', 'cabfab', 'c2b8a4', 'cbc2b1', 'c4bba8'].map(rgb);
const stoneMean = rgb('bfb4a0');
const greyStone = rgb('918d86');
const glassDark = ['465a66', '4a5f6b', '43565f', '4c626c'].map(rgb);
const glassFront = ['5c7480', '617a86', '58707b', '657e89'].map(rgb);
const glassMean = rgb('556a75');
const blind = ['93a5a8', '9aacae', '8b9ea2'].map(rgb);
const strip = rgb('39454d');
const line = rgb('27333b');
const metal = rgb('717d7c');
const roofColor = rgb('868e90');
const stoneRoof = rgb('9a968c');
const skylight = rgb('3f545f');
const granite = rgb('aaa59a');
const riserColor = rgb('8c887e');
const signRed = rgb('8f2a22');

const lerp = (a, b, t) => a + (b - a) * t;
const at = (p, y) => [p[0], y, p[1]];
const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const noise = (a, b, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

function measured(points) {
  const s = [0];
  for (let i = 1; i < points.length; i++) s.push(s[i - 1] + dist(points[i - 1], points[i]));
  const total = s.at(-1);
  const locate = (d) => {
    let i = 0;
    while (i < points.length - 2 && d > s[i + 1]) i++;
    const u = (d - s[i]) / (s[i + 1] - s[i]);
    return { i, u };
  };
  return {
    points,
    s,
    total,
    locate,
    point(d) {
      const { i, u } = locate(d);
      return [lerp(points[i][0], points[i + 1][0], u), lerp(points[i][1], points[i + 1][1], u)];
    },
  };
}
const outer = measured(convex);
const inner = measured(concave);
const roofAt = (t) => LOW_ROOF + (HIGH_ROOF - LOW_ROOF) * t;

/** Inward directions at the corners of the street curve, blended along each wall. */
const inward = convex.map((p, i) => {
  const a = convex[Math.max(0, i - 1)],
    b = convex[Math.min(convex.length - 1, i + 1)];
  const len = dist(a, b);
  return [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
});
/** Set the stone gallery back from the street curve: a point `depth` metres inside it. */
function inset(d, depth) {
  const { i, u } = outer.locate(d);
  const p = outer.point(d);
  if (d === TERRACE_FROM || d === TERRACE_TO) {
    // Both ends of the gallery follow the level line of the ramp roof.
    const q = inner.point((d / outer.total) * inner.total);
    const reach = depth / dist(p, q);
    return [lerp(p[0], q[0], reach), lerp(p[1], q[1], reach)];
  }
  const nx = lerp(inward[i][0], inward[i + 1][0], u),
    nz = lerp(inward[i][1], inward[i + 1][1], u);
  const len = Math.hypot(nx, nz);
  return [p[0] + (nx / len) * depth, p[1] + (nz / len) * depth];
}

const terraceProfile = [
  [58, 29.6],
  [64.7, 30.4],
  [76, 31.3],
  [86, 32.1],
  [160, 32.1],
];
function terraceAt(d) {
  for (let i = 1; i < terraceProfile.length; i++) {
    const [a, ya] = terraceProfile[i - 1],
      [b, yb] = terraceProfile[i];
    if (d <= b) return lerp(ya, yb, Math.max(0, (d - a) / (b - a)));
  }
  return terraceProfile.at(-1)[1];
}

/**
 * One planar wall with a sloping top and, at the river end, a leaning end. `offset` is the length
 * already covered by earlier walls of the same run, so that panes keep one rhythm round the curve.
 */
function wall(out, F, L, y0, ha, hb, options, detail) {
  const { leanA = 0, leanB = 0, offset = 0, kind = 'glass', lean = 0, seed = 0, reveal = 0.12 } = options;
  const top = Math.max(ha, hb);
  const P = (u, y, d) => {
    const back = lean ? (lean * (y - y0)) / (top - y0) : 0;
    return F.P(u, y, d - back);
  };
  const left = (y) => leanA * Math.min(1, (y - y0) / (ha - y0));
  const right = (y) => L - leanB * Math.min(1, (y - y0) / (hb - y0));
  const ends = (y) => {
    let a = left(y),
      b = right(y);
    if (y > Math.min(ha, hb) && Math.abs(ha - hb) > 1e-6) {
      const u = leanA + ((y - ha) / (hb - ha)) * (L - leanB - leanA);
      if (hb > ha) a = u;
      else b = u;
    }
    return [a, b];
  };
  const patch = (slot, u0, u1, v0, v1, d, color) => {
    const [a0, b0] = ends(v0),
      [a1, b1] = ends(v1);
    // Stop short of the corner, so that no thin part shows its back round the edge.
    const lo = Math.max(u0, a0 + reveal, a1 + reveal),
      hi = Math.min(u1, b0 - reveal, b1 - reveal);
    if (hi - lo < 0.25) return;
    quad4(out, slot, P(lo, v0, d), P(hi, v0, d), P(hi, v1, d), P(lo, v1, d), color);
  };
  const isStone = kind === 'stone';
  const base = isStone
    ? detail.fine
      ? stone[seed % stone.length]
      : stoneMean
    : detail.fine
      ? (options.palette ?? glassDark)[seed % 4]
      : glassMean;
  quad4(out, isStone ? 'stone' : 'glass', P(0, y0, 0), P(L, y0, 0), P(L - leanB, hb, 0), P(leanA, ha, 0), base);
  const from = Math.ceil((Math.max(y0, options.show ?? y0) - ROW_ZERO) / ROW),
    to = Math.floor((top - ROW_ZERO - 0.2) / ROW);
  if (isStone) {
    if (detail.fine)
      for (let k = from; k <= to; k++) {
        const y = ROW_ZERO + k * ROW;
        patch('stone', 0, L, y - 0.025, y + 0.025, 0.03, stone[2].map((v) => v * 0.72));
      }
    for (const [u0, u1, y, h, color] of options.strips ?? [])
      if (detail.fine || (detail.medium && h > 0.75 && u1 - u0 > 5))
        patch(color ? 'stone' : 'glass', u0 - offset, u1 - offset, y - h / 2, y + h / 2, 0.06, color ?? strip);
    return;
  }
  const palette = options.palette ?? glassDark;
  if (detail.fine) {
    for (let k = from - 1; k <= to; k++) {
      const y = ROW_ZERO + k * ROW;
      // Blinds and printed panes: runs of one to three panes, staggered from row to row.
      const shift = Math.floor(noise(k, 3) * 5);
      for (let g = Math.floor((offset / MODULE + shift) / 5); ; g++) {
        const m0 = g * 5 - shift;
        if (m0 * MODULE - offset > L) break;
        const pick = noise(g, k, 7);
        const run = 1 + Math.floor(noise(g, k, 1) * 3);
        const start = m0 + Math.floor(noise(g, k, 2) * 3);
        const u0 = start * MODULE - offset + 0.06,
          u1 = (start + run) * MODULE - offset - 0.06;
        if (pick < 0.4) patch('glass', u0, u1, y + 0.06, y + ROW - 0.06, 0.03, blind[(g + k + 90) % 3]);
        else if (pick < 0.68)
          patch('glass', u0, u1, y + 0.06, y + ROW - 0.06, 0.03, palette[(g * 3 + k + 91) % 4]);
      }
    }
    for (let k = from; k <= to; k++) {
      const y = ROW_ZERO + k * ROW;
      const heavy = ((k % 3) + 3) % 3 === 0;
      const half = heavy ? 0.13 : 0.04;
      const [a0, b0] = ends(y - half),
        [a1, b1] = ends(y + half);
      const lo = Math.max(a0, a1),
        hi = Math.min(b0, b1);
      if (hi - lo < 0.2) continue;
      if (heavy && !lean) fbox(out, 'trim', F, lo, hi, y - half, y + half, 0, 0.18, line, { bottom: true });
      else patch('trim', lo, hi, y - half, y + half, 0.06, line);
    }
    for (let m = Math.ceil((offset + 0.3) / MODULE); m * MODULE - offset < L - 0.3; m++) {
      const u = m * MODULE - offset;
      const head = Math.min(
        lerp(ha, hb, (u - 0.05 - leanA) / (L - leanA - leanB)),
        lerp(ha, hb, (u + 0.05 - leanA) / (L - leanA - leanB)),
        leanA && u < leanA ? y0 + ((u - 0.06) / leanA) * (ha - y0) : Infinity,
        leanB && u > L - leanB ? y0 + ((L - u - 0.06) / leanB) * (hb - y0) : Infinity,
      );
      const low = Math.max(y0, options.show ?? y0);
      if (head - low < 0.5) continue;
      quad4(out, 'trim', P(u - 0.05, low, 0.09), P(u + 0.05, low, 0.09), P(u + 0.05, head, 0.09), P(u - 0.05, head, 0.09), line);
    }
  } else if (detail.medium)
    for (let k = from; k <= to; k++)
      if (((k % 6) + 6) % 6 === 0) {
        const y = ROW_ZERO + k * ROW;
        patch('trim', 0, L, y - 0.3, y + 0.3, 0.12, line);
      }
}

/** A coping along a sloping roof edge a→b (outside on the wallFace side). */
function coping(out, a, b, ya, yb) {
  const F = wallFace(a, b);
  const L = F.length;
  const q = (u, y, d) => F.P(u, y + lerp(ya, yb, u / L), d);
  for (const [p0, p1, p2, p3] of [
    [q(0, 0, 0.16), q(L, 0, 0.16), q(L, 0.22, 0.16), q(0, 0.22, 0.16)],
    [q(0, 0.22, 0.16), q(L, 0.22, 0.16), q(L, 0.22, -0.2), q(0, 0.22, -0.2)],
    [q(L, -0.3, -0.2), q(0, -0.3, -0.2), q(0, 0.22, -0.2), q(L, 0.22, -0.2)],
    [q(0, 0, 0), q(L, 0, 0), q(L, 0, 0.16), q(0, 0, 0.16)],
    [q(0, 0, -0.2), q(0, 0, 0.16), q(0, 0.22, 0.16), q(0, 0.22, -0.2)],
    [q(L, 0, 0.16), q(L, 0, -0.2), q(L, 0.22, -0.2), q(L, 0.22, 0.16)],
  ])
    quad4(out, 'trim', p0, p1, p2, p3, metal);
}

/** Long dark window strips of the stone gallery: distance along the curve, height, thickness. */
const curveStrips = [
  [76, 99, 28.9, 0.5],
  [49.6, 84.4, 25.7, 0.84],
  [46.6, 58, 22.6, 0.9],
  [58, 94.5, 22.7, 1.3],
  [56.2, 80.8, 19.7, 0.43],
  [46.6, 60.8, 17.4, 0.92],
  [82.6, 99, 16.2, 1],
  [50.1, 65.7, 16, 0.55],
  [46.6, 55.4, 13.6, 0.9],
  [71.2, 101.4, 13.5, 1.2],
  [48.6, 70.1, 10.9, 1.5, greyStone],
  [52.3, 79.1, 8.7, 1],
  // Beyond the photograph the same rhythm continues round the bend.
  [104, 126, 28.9, 0.5],
  [92, 118, 25.7, 0.84],
  [100, 131, 22.7, 1.2],
  [108, 128, 19.7, 0.45],
  [104, 116, 16.2, 1],
  [110, 134, 13.5, 1.1],
  [90, 112, 8.7, 1],
];
/** The tower: metres from the outer end of each face, read from the photograph. */
const towerFront = [
  [8.1, 19.6, 35.1, 0.5],
  [15.1, 19.6, 33.7, 0.5],
  [2, 9.3, 30.9, 2.6, greyStone],
  [0.2, 14.4, 29.3, 0.3],
  [11.2, 19.6, 27, 0.5],
  [0.1, 12.4, 24.6, 0.95],
  [6.9, 19.6, 20.8, 0.65],
  [3, 13.7, 15.5, 1.7, greyStone],
  [10.6, 17.8, 13.2, 1.4, greyStone],
  [5.8, 19.6, 10, 0.8],
  [0.1, 14.4, 7.8, 0.45],
];
const towerSide = [
  [5.1, 15.4, 34.5, 0.8],
  [0.1, 5.9, 31.3, 1.5, greyStone],
  [0.1, 10.9, 29.5, 0.3],
  [4.9, 6.4, 26.2, 1.1, greyStone],
  [0.1, 4.7, 24.9, 0.75],
  [8, 22, 26.8, 0.7],
];

function mainHall(out, detail) {
  // Stations carry every plan corner, so that roof and walls share their edges.
  const marks = new Set([0, 1, TERRACE_FROM / outer.total, TERRACE_TO / outer.total, STONE_FROM / outer.total]);
  for (const s of outer.s) marks.add(s / outer.total);
  for (const s of inner.s) marks.add(s / inner.total);
  if (detail.fine) for (let i = 1; i < 24; i++) marks.add(i / 24);
  const t = [...marks].sort((a, b) => a - b).filter((v, i, all) => i === 0 || v - all[i - 1] > 1e-6);
  // The end corners move inward along their walls because the river end leans: the last wall on
  // either side keeps its first corner and shortens towards the roof.
  const shorten = (run, from) => (v) => {
    const d = v * run.total;
    return run.point(d <= from ? d : from + ((d - from) * (run.total - END_LEAN - from)) / (run.total - from));
  };
  const outerTop = shorten(outer, TERRACE_TO),
    innerTop = shorten(inner, inner.s.at(-2));
  const stations = t;
  const inTerrace = (a, b) => {
    const m = ((a + b) / 2) * outer.total;
    return m > TERRACE_FROM && m < TERRACE_TO;
  };
  for (let i = 0; i + 1 < stations.length; i++) {
    const a = stations[i],
      b = stations[i + 1];
    const set = inTerrace(a, b);
    const exact = (v) => [TERRACE_FROM, TERRACE_TO].find((d) => Math.abs(d - v * outer.total) < 1e-6) ?? v * outer.total;
    const oa = set ? inset(exact(a), TERRACE_DEPTH) : outerTop(a),
      ob = set ? inset(exact(b), TERRACE_DEPTH) : outerTop(b);
    const ia = innerTop(a),
      ib = innerTop(b);
    tri(out, 'roof', at(oa, roofAt(a)), at(ia, roofAt(a)), at(ib, roofAt(b)), roofColor);
    tri(out, 'roof', at(oa, roofAt(a)), at(ib, roofAt(b)), at(ob, roofAt(b)), roofColor);
    if (!set) continue;
    // Stone gallery roof and the glass wall that rises behind it.
    const ca = outerTop(a),
      cb = outerTop(b);
    const ya = terraceAt(a * outer.total),
      yb = terraceAt(b * outer.total);
    tri(out, 'roof', at(ca, ya), at(oa, ya), at(ob, yb), stoneRoof);
    tri(out, 'roof', at(ca, ya), at(ob, yb), at(cb, yb), stoneRoof);
    const F = wallFace(ob, oa);
    wall(out, F, F.length, 28.5, roofAt(b), roofAt(a), { offset: (1 - b) * outer.total, show: 29.6, seed: i }, detail);
    if (detail.fine) {
      coping(out, ob, oa, roofAt(b), roofAt(a));
      coping(out, cb, ca, yb, ya);
    }
  }
  // Short glass returns where the high hall meets the stone gallery roof.
  for (const [d, forward] of [
    [TERRACE_FROM, true],
    [TERRACE_TO, false],
  ]) {
    const a = outer.point(d),
      b = inset(d, TERRACE_DEPTH);
    const F = forward ? wallFace(b, a) : wallFace(a, b);
    const y = roofAt(d / outer.total);
    wall(out, F, F.length, 28.5, y, y, { show: 29.6, seed: 1 }, detail);
    if (detail.fine) coping(out, forward ? b : a, forward ? a : b, y, y);
  }

  // Street curve, from the river end back to the court corner.
  const cuts = [...new Set([...outer.s, STONE_FROM, TERRACE_FROM, TERRACE_TO])].sort((a, b) => b - a);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const s1 = cuts[i],
      s0 = cuts[i + 1];
    const a = outer.point(s1),
      b = outer.point(s0);
    const F = wallFace(a, b);
    const mid = (s0 + s1) / 2;
    const stoneWall = mid > STONE_FROM && mid < TERRACE_TO;
    const low = mid > TERRACE_FROM && mid < TERRACE_TO;
    const height = (s) => (low ? terraceAt(s) : roofAt(s / outer.total));
    if (stoneWall) {
      // The gallery roof line bends between plan corners: split the wall at its profile points.
      const stops = [s1, ...terraceProfile.map(([d]) => d).filter((d) => low && d > s0 + 0.1 && d < s1 - 0.1).sort((x, y) => y - x), s0];
      for (let j = 0; j + 1 < stops.length; j++) {
        const G = wallFace(outer.point(stops[j]), outer.point(stops[j + 1]));
        wall(
          out,
          G,
          G.length,
          A_BASE,
          height(stops[j]),
          height(stops[j + 1]),
          {
            kind: 'stone',
            seed: 1,
            offset: 0,
            reveal: 0,
            strips: curveStrips.map(([d0, d1, ...rest]) => [stops[j] - d1, stops[j] - d0, ...rest]),
          },
          detail,
        );
      }
    } else {
      const leanA = i === 0 ? END_LEAN : 0;
      wall(out, F, F.length, A_BASE, height(s1), height(s0), { leanA, offset: outer.total - s1, seed: i, show: -3 }, detail);
      if (detail.fine) {
        const p = leanA ? outer.point(s1 - END_LEAN) : a;
        coping(out, p, b, height(s1), height(s0));
      }
    }
    if (stoneWall && !low && detail.fine) coping(out, a, b, height(s1), height(s0));
  }

  // Court front: clear glass between the corner and the limestone tower.
  const corner = convex[0];
  const F = wallFace(corner, towerPlan[0]);
  wall(out, F, F.length, A_BASE, LOW_ROOF, LOW_ROOF, { palette: glassFront, seed: 1, show: 1 }, detail);
  if (detail.fine) coping(out, corner, towerPlan[0], LOW_ROOF, LOW_ROOF);

  // Park side: the glass wall climbs along the concave curve to the leaning corner.
  for (let i = 1; i + 1 < concave.length; i++) {
    const last = i + 2 === concave.length;
    const G = wallFace(concave[i], concave[i + 1]);
    const ya = roofAt(inner.s[i] / inner.total),
      yb = roofAt(inner.s[i + 1] / inner.total);
    wall(out, G, G.length, A_BASE, ya, yb, { offset: inner.s[i], leanB: last ? END_LEAN : 0, seed: i, show: -1 }, detail);
    if (detail.fine) coping(out, concave[i], last ? inner.point(inner.total - END_LEAN) : concave[i + 1], ya, yb);
  }

  // River end: one plane leaning inward, framed by the two raking corners.
  const e0 = concave.at(-1),
    e1 = convex.at(-1);
  const E = wallFace(e0, e1);
  const top0 = inner.point(inner.total - END_LEAN),
    top1 = outer.point(outer.total - END_LEAN);
  const rel = (p) => [(p[0] - e0[0]) * E.along[0] + (p[1] - e0[1]) * E.along[1], -((p[0] - e0[0]) * E.normal[0] + (p[1] - e0[1]) * E.normal[1])];
  const [u0, back0] = rel(top0),
    [u1, back1] = rel(top1);
  wall(
    out,
    E,
    E.length,
    A_BASE,
    HIGH_ROOF,
    HIGH_ROOF,
    { leanA: u0, leanB: E.length - u1, lean: (back0 + back1) / 2, seed: 2, show: 5 },
    detail,
  );
  if (detail.fine) coping(out, top0, top1, HIGH_ROOF, HIGH_ROOF);

  // Narrow skylights lie across the ramp, level like the roof beneath them.
  const count = detail.fine ? 13 : detail.medium ? 7 : 0;
  const wide = detail.fine ? 0.0052 : 0.009;
  for (let i = 0; i < count; i++) {
    const v = 0.075 + (i / count) * 0.92;
    const d = v * outer.total;
    const set = d > TERRACE_FROM - 2 && d < TERRACE_TO + 2;
    const edge = (w) => {
      const p = set ? inset(w * outer.total, TERRACE_DEPTH) : outerTop(w),
        q = innerTop(w);
      // The tower covers the inner part of the first stations.
      const inside = v < 0.25 ? 0.6 : 0.92;
      const y = roofAt(w);
      return [at([lerp(p[0], q[0], 0.08), lerp(p[1], q[1], 0.08)], y), at([lerp(p[0], q[0], inside), lerp(p[1], q[1], inside)], y)];
    };
    const [a, b] = edge(v - wide),
      [c, e] = edge(v + wide);
    raised(out, [a, b, e, c]);
  }
}

/** A glazed roof strip on a low kerb over the four given roof points (clockwise or not). */
function raised(out, points) {
  const [a, b, c] = points;
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
  const ring = up ? points : points.toReversed();
  const lift = (p, y) => [p[0], p[1] + y, p[2]];
  for (let i = 0; i < 4; i++) {
    const p = ring[i],
      q = ring[(i + 1) % 4];
    quad4(out, 'trim', lift(p, -0.3), lift(q, -0.3), lift(q, 0.16), lift(p, 0.16), metal);
  }
  fan(out, 'glass', ring.map((p) => lift(p, 0.16)), skylight);
}

function tower(out, detail) {
  const [p0, p1, p2, p3] = towerPlan;
  for (const [a, b, list, mirror] of [
    [p0, p1, towerFront, false],
    [p1, p2, towerFront, false],
    [p2, p3, [], false],
    [p3, p0, towerSide, true],
  ]) {
    const F = wallFace(a, b);
    const placed = mirror ? list.map(([u0, u1, ...rest]) => [F.length - u1, F.length - u0, ...rest]) : list;
    const base = a === p2 ? 20 : A_BASE;
    wall(out, F, F.length, base, TOWER_TOP, TOWER_TOP, { kind: 'stone', seed: a === p0 ? 0 : 3, strips: placed }, detail);
    if (detail.fine) coping(out, a, b, TOWER_TOP, TOWER_TOP);
  }
  fan(out, 'roof', [p0, p1, p2, p3].map((p) => at(p, TOWER_TOP)), stoneRoof);
  if (detail.fine) fbox(out, 'trim', facade([5.4, -58.6], [1, 0]), 0, 0.12, TOWER_TOP, TOWER_TOP + 3.8, 0, 0.12, metal);
}

function annex(out, detail) {
  const mix = (a, b, v) => [lerp(a[0], b[0], v), lerp(a[1], b[1], v)];
  const [b0, b1, b2, b3] = annexPlan;
  const a = mix(b0, b3, 0.44),
    b = mix(b1, b2, 0.44);
  const high = 37.2,
    low = 24.2;
  const run = (seed, length) =>
    Array.from({ length: 13 }, (_, i) => {
      const u0 = noise(i, seed) * length * 0.6;
      return [u0, u0 + 5 + noise(i, seed, 5) * length * 0.4, high - 1.6 - i * 2.55, i % 3 === 1 ? 1 : 0.6];
    });
  const sides = [
    [b0, b1, 'stone', high, B_BASE],
    [b1, b, 'stone', high, B_BASE],
    [b, a, 'stone', high, low - 0.5],
    [a, b0, 'stone', high, B_BASE],
    [b, b2, 'glass', low, B_BASE],
    [b2, b3, 'glass', low, B_BASE],
    [b3, a, 'glass', low, B_BASE],
  ];
  for (const [i, [p, q, kind, y, base]] of sides.entries()) {
    const F = wallFace(p, q);
    wall(out, F, F.length, base, y, y, { kind, seed: i, show: -4, strips: kind === 'stone' ? run(i + 1, F.length) : [] }, detail);
    if (detail.fine) coping(out, p, q, y, y);
  }
  fan(out, 'roof', [b0, b1, b, a].map((p) => at(p, high)), stoneRoof);
  fan(out, 'roof', [a, b, b2, b3].map((p) => at(p, low)), roofColor);
  if (detail.fine || detail.medium)
    for (let i = 0; i < 5; i++) {
      const v = 0.14 + i * 0.18;
      const half = detail.fine ? 0.014 : 0.022;
      const corner = (along, w) => {
        const g = mix(mix(a, b, w), mix(b3, b2, w), along);
        return at(g, low);
      };
      raised(out, [corner(0.05, v - half), corner(0.94, v - half), corner(0.94, v + half), corner(0.05, v + half)]);
    }
  doors(out, wallFace(b, b2), 9, 9.1, 0.5, 3.6, detail);
}

/** A band of glazed doors under a shallow canopy. */
function doors(out, F, u, width, y, height, detail) {
  quad4(out, 'glass', F.P(u, y, 0.22), F.P(u + width, y, 0.22), F.P(u + width, y + height, 0.22), F.P(u, y + height, 0.22), strip);
  if (!detail.fine) return;
  const n = Math.round(width / 1.5);
  for (let i = 0; i <= n; i++) {
    const c = u + (i * width) / n;
    fbox(out, 'trim', F, c - 0.06, c + 0.06, y, y + height, 0.2, 0.34, metal);
  }
  fbox(out, 'trim', F, u - 0.6, u + width + 0.6, y + height, y + height + 0.35, 0, 2.4, metal, { bottom: true });
}

/**
 * Treads of one stair block. `levels` lists [u0, u1, y] along the frame, the block is `d0`..`d1`
 * deep and reaches down to `base`, so that nothing hangs above the ground.
 */
function stair(out, F, levels, d0, d1, base) {
  for (const [i, [u0, u1, y]] of levels.entries()) {
    quad4(out, 'paving', F.P(u0, y, d1), F.P(u1, y, d1), F.P(u1, y, d0), F.P(u0, y, d0), granite);
    quad4(out, 'paving', F.P(u0, base, d1), F.P(u1, base, d1), F.P(u1, y, d1), F.P(u0, y, d1), riserColor);
    quad4(out, 'paving', F.P(u1, base, d0), F.P(u0, base, d0), F.P(u0, y, d0), F.P(u1, y, d0), riserColor);
    const next = levels[i + 1];
    const yn = next ? next[2] : base;
    if (yn < y) quad4(out, 'paving', F.P(u1, yn, d1), F.P(u1, yn, d0), F.P(u1, y, d0), F.P(u1, y, d1), riserColor);
    else if (yn > y) quad4(out, 'paving', F.P(u1, y, d0), F.P(u1, y, d1), F.P(u1, yn, d1), F.P(u1, yn, d0), riserColor);
  }
  const [u0, , y] = levels[0];
  quad4(out, 'paving', F.P(u0, base, d0), F.P(u0, base, d1), F.P(u0, y, d1), F.P(u0, y, d0), riserColor);
}

const flight = (from, to, y0, y1, risers) =>
  Array.from({ length: risers - 1 }, (_, i) => [
    lerp(from, to, i / (risers - 1)),
    lerp(from, to, (i + 1) / (risers - 1)),
    lerp(y0, y1, (i + 1) / risers),
  ]);

/** Part of a simple ring between two x stations. */
function clip(ring, x0, x1) {
  const cut = (points, x, keep) =>
    points.flatMap((p, i) => {
      const q = points[(i + 1) % points.length];
      const inside = keep * (p[0] - x) >= 0,
        next = keep * (q[0] - x) >= 0;
      const cross = () => [x, lerp(p[1], q[1], (x - p[0]) / (q[0] - p[0]))];
      return [...(inside ? [p] : []), ...(inside !== next ? [cross()] : [])];
    });
  return cut(cut(ring, x0, 1), x1, -1);
}

/** Court landings: [from x, to x, landing height, level of the terrace at the hall front]. */
const landings = [
  [-26, -14, 4.15, null],
  [-14, -5, 3.2, 4.3],
  [-5, 4, 2.45, 4.1],
  [4, 14, 1.7, 3.7],
  [14, 24, 0.9, 2.6],
  [24, 34, 0.1, 2.6],
  [34, 44, -0.7, 1.7],
  [44, 54, -1.5, 1.25],
  [54, 73, -2.3, null],
];

function forecourts(out, detail) {
  for (const [i, [x0, x1, y]] of landings.entries()) {
    const next = landings[i + 1];
    const steps = next && detail.fine ? 4 : 0;
    const slabs = [[x0, x1 - steps * 0.34, y]];
    for (let k = 0; k < steps; k++)
      slabs.push([x1 - (steps - k) * 0.34, x1 - (steps - k - 1) * 0.34, lerp(y, next[2], (k + 1) / 5)]);
    for (const [j, [s0, s1, level]] of slabs.entries()) {
      const ring = clip(court, s0, s1);
      if (ring.length < 3) continue;
      const base = -5;
      for (let k = 0; k < ring.length; k++) {
        const a = ring[k],
          b = ring[(k + 1) % ring.length];
        if (dist(a, b) < 1e-3) continue;
        const upstream = Math.abs(a[0] - s0) < 1e-6 && Math.abs(b[0] - s0) < 1e-6;
        const downstream = Math.abs(a[0] - s1) < 1e-6 && Math.abs(b[0] - s1) < 1e-6;
        if (upstream && !(i === 0 && j === 0)) continue;
        const after = slabs[j + 1]?.[2] ?? next?.[2] ?? base;
        // The court ring runs clockwise from above: b→a faces outward.
        quad4(out, 'paving', at(b, downstream ? after : base), at(a, downstream ? after : base), at(a, level), at(b, level), riserColor);
      }
      const corners = earcut(ring.flat());
      for (let k = 0; k < corners.length; k += 3) {
        const [a, b, c] = corners.slice(k, k + 3).map((n) => at(ring[n], level));
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
        tri(out, 'paving', a, up ? b : c, up ? c : b, granite);
      }
    }
  }

  // Terrace and stairs along the hall front, 8 m deep between the wall and the court.
  const front = wallFace(convex[0], concave[0]);
  const uAt = (x) => (convex[0][0] - x) / -front.along[0];
  for (const [x0, x1, y, top] of landings) {
    if (top === null) continue;
    const west = Math.max(x0, concave[0][0] + 0.1),
      east = Math.min(x1, convex[0][0] - 0.02);
    const p = front.P(uAt(west), 0, 0),
      q = front.P(uAt(west), 0, 8);
    const F = wallFace([p[0], p[2]], [q[0], q[2]]);
    const risers = Math.max(3, Math.round((top - y) / 0.16));
    const run = detail.fine ? (risers - 1) * 0.34 : 0;
    const levels = [[0.02, 8 - run, top], ...(detail.fine ? flight(8 - run, 8, top, y, risers) : [])];
    const width = (east - west) / -front.along[0];
    stair(out, F, levels, 0, width, -5);
  }
  doors(out, front, 17.4, 15.3, 2.6, 2.4, detail);
  fbox(out, 'trim', front, 17.4, 32.6, 5.45, 6.75, 0.2, 0.45, signRed, { bottom: true });

  // Park approach along the river end: four landings with flights between them.
  const river = wallFace(concave.at(-1), convex.at(-1));
  const L = river.length;
  const park = detail.fine
    ? [
        [0, 8.6, 10.2],
        ...flight(8.6, 13.4, 10.2, 8.45, 11),
        [13.4, 21.6, 8.45],
        ...flight(21.6, 24.8, 8.45, 7.3, 7),
        [24.8, 39.6, 7.3],
        ...flight(39.6, 42.8, 7.3, 6.2, 7),
        [42.8, L, 6.2],
      ]
    : [
        [0, 11, 10.2],
        [11, 23.2, 8.45],
        [23.2, 41.2, 7.3],
        [41.2, L, 6.2],
      ];
  stair(out, river, park, 0.02, 9, -1);
  // The raking glass stands 0.9 m behind the plan line at door height.
  const porch = { ...river, P: (u, y, d) => river.P(u, y, d - 0.95) };
  doors(out, porch, 26, 11.7, 7.3, 3.4, detail);

  // Side door at the end of the mapped park path.
  const side = wallFace(concave.at(-3), concave.at(-2));
  stair(out, facade([side.P(3, 0, 0)[0], side.P(3, 0, 0)[2]], side.along), [[0, 8, 4.6]], 0.02, 3.2, -1);
  doors(out, side, 4, 6, 4.6, 3.2, detail);

  // Bus side: a stair from the pavement to the landing at the court corner.
  const [e0, e1] = [
    [47.3, -57.4],
    [46.4, -49],
  ];
  const across = wallFace(e1, e0);
  const E = facade(e0, [-across.normal[0], -across.normal[1]]);
  const span = dist(e0, e1);
  const count = 22;
  stair(out, E, detail.fine ? [[0.6, 3, 1.25], ...flight(3, 12.6, 1.25, -2.2, count)] : [[0.6, 3, 1.25], [3, 7.8, -0.2], [7.8, 12.6, -1.8]], -span, 0, -5);
}

function build(out, detail) {
  mainHall(out, detail);
  tower(out, detail);
  annex(out, detail);
  forecourts(out, detail);
}

export const buildSkyline = (out) => build(out, {});
export const buildDistrict = (out) => build(out, { medium: true });
export const buildStreet = (out) => build(out, { medium: true, fine: true });
export const buildCloseup = (out) => build(out, { medium: true, fine: true, near: true });
