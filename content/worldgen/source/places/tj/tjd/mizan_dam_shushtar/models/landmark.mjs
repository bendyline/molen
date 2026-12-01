import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../mizan-plan.json' with { type: 'json' };

export const surfaces = {
  face: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  foot: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  crown: { slot: 'trim', graph: 'concrete_plain', roughness: 0.97 },
};

function quad4(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

const [X, Z] = plan.axis;
const P = (u, y, v) => [u * X[0] + v * Z[0], y, u * X[1] + v * Z[1]];
const stone = rgb('bda37e'),
  facing = rgb('b69b74'),
  wet = rgb('9b8467');
const crown = rgb('cbbaa0'),
  floor = rgb('9c886b'),
  erosion = rgb('ac9372');
const shade = (s, a) => s.map((c) => c * a);
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (x) => Math.max(0, Math.min(1, x));
const noise = (i, j) =>
  ((((i * i * 531 + i * 849 + j * 2393 + 177) % 10009) + 10009) % 10009) / 10008;
const ring = plan.wallRing;
const pairs = ring.map((p, i) => [p, ring[(i + 1) % ring.length]]);
const minU = Math.min(...ring.map(([u]) => u)) + 0.012;
const maxU = Math.max(...ring.map(([u]) => u)) - 0.012;
const base = plan.apertureFloorY - 0.58;
const apronY = plan.apertureFloorY;
const crest = plan.crestY;
const gates = plan.sluices.map((g) => ({ ...g, lo: g.u - g.width / 2, hi: g.u + g.width / 2 }));
const easternU = gates[0].lo - 3;

function widthAt(u) {
  const points = pairs.flatMap(([[l, a], [r, b]]) =>
    Math.min(l, r) <= u && u < Math.max(l, r) ? [mix(a, b, (u - l) / (r - l))] : [],
  );
  return points.sort((a, b) => a - b);
}
const depth = (u, t) => {
  const [n, s] = widthAt(u);
  return mix(n, s, t);
};
function deck(u) {
  const slope = clamp((u - 112) / 48.8);
  return (
    crest +
    4.165 * slope * (0.66 + 0.34 * slope) -
    2.26 * clamp((-u - 117.6) / 14.7) +
    0.052 * Math.sin(u * 0.074)
  );
}
const value = (u, q) => {
  if (q < 0.6) return deck(u) - 0.043 * (0.6 - q);
  const east = clamp((u - (easternU - 19)) / 24) * clamp((139 - u) / 28);
  const t = (q - 0.6) / 0.4;
  return deck(u) - (1.22 + 1.41 * east) * t;
};
const point = (u, t, y) => P(u, y, depth(u, t));

function segments(rank) {
  const stations = [
    minU,
    maxU,
    ...ring.map((p) => p[0]).filter((u) => u > minU && u < maxU),
    ...gates.flatMap((g) => [g.lo, g.hi]),
    -120.5,
    -118.1,
    125.8,
    131.3,
    138.2,
    151.2,
  ];
  const sorted = [...new Set(stations)]
    .sort((a, b) => a - b)
    .filter((u, i, row) => i === 0 || u - row[i - 1] > 0.028);
  if (rank === 0) return sorted;
  const step = [null, 6.2, 2.7, 1.5][rank];
  return sorted
    .slice(1)
    .flatMap((r, i) => {
      const l = sorted[i],
        n = Math.ceil((r - l) / step);
      return Array.from({ length: n }, (_, j) => mix(l, r, j / n));
    })
    .concat(sorted.at(-1));
}

function topPanel(out, slot, l, r, n, s, lY, rY, lT, rT, c) {
  quad4(out, slot, point(l, s, lT), point(r, s, rT), point(r, n, rY), point(l, n, lY), c);
}

function side(out, slot, l, r, q, lLow, rLow, lHi, rHi, c) {
  const a = point(l, q, lLow),
    b = point(r, q, rLow),
    x = point(l, q, lHi),
    y = point(r, q, rHi);
  if (q > 0.5) quad4(out, slot, a, b, y, x, c);
  else quad4(out, slot, b, a, x, y, c);
}

function section(out, l, r, index, rank) {
  const n = rank === 0 ? [0, 0.6, 1] : [0, 0.18, 0.6, 0.73, 0.84, 1];
  for (let i = 0; i < n.length - 1; i++) {
    const a = n[i],
      b = n[i + 1];
    const skin = b <= 0.61 ? 'crown' : 'face';
    const c = shade(skin === 'face' ? stone : crown, 0.96 + 0.09 * noise(index, i + 91));
    topPanel(out, skin, l, r, a, b, value(l, a), value(r, a), value(l, b), value(r, b), c);
  }
  side(out, 'foot', l, r, 0, base, base, value(l, 0), value(r, 0), wet);
  side(out, 'foot', l, r, 1, base, base, value(l, 1), value(r, 1), shade(wet, 0.95));
}

function gateDeck(out, g, l, r, rank) {
  const n = g.entry,
    s = g.exit;
  const A = point(l, n, deck(l)),
    B = point(r, n, deck(r)),
    C = point(r, s, deck(r)),
    D = point(l, s, deck(l));
  const under = (u, t) => point(u, t, deck(u) - 0.8);
  quad4(out, 'crown', D, C, B, A, crown);
  quad4(out, 'face', under(l, n), under(r, n), under(r, s), under(l, s), shade(stone, 0.8));
  quad4(out, 'face', B, A, under(l, n), under(r, n), stone);
  quad4(out, 'face', D, C, under(r, s), under(l, s), shade(stone, 0.93));
  topPanel(out, 'foot', l, r, 0, 1, apronY, apronY, apronY - 0.18, apronY - 0.18, floor);
  if (rank > 0) {
    const sl = 0.075;
    const color = shade(facing, 0.99);
    topPanel(
      out,
      'crown',
      l,
      r,
      n,
      n + sl,
      deck(l) + 0.06,
      deck(r) + 0.06,
      deck(l) + 0.043,
      deck(r) + 0.043,
      color,
    );
    topPanel(
      out,
      'crown',
      l,
      r,
      s - sl,
      s,
      deck(l) + 0.043,
      deck(r) + 0.043,
      deck(l) + 0.063,
      deck(r) + 0.063,
      color,
    );
  }
}

function gateCheek(out, g, u, positive, rank) {
  const n = [0, g.entry, 0.6, g.exit, 1];
  for (let j = 0; j < n.length - 1; j++) {
    const a = n[j],
      b = n[j + 1];
    if (b - a < 1e-4) continue;
    const covered = a >= g.entry && b <= g.exit;
    const bottom = (t) => apronY - 0.18 * t;
    const pa = point(u, a, bottom(a)),
      pb = point(u, b, bottom(b));
    const roof = (t) => (covered ? deck(u) - 0.795 : value(u, t));
    const pc = point(u, b, roof(b)),
      pd = point(u, a, roof(a));
    const c = shade(stone, 0.84 + 0.11 * noise(Math.round(u), j));
    if (positive) quad4(out, 'face', pb, pa, pd, pc, c);
    else quad4(out, 'face', pa, pb, pc, pd, c);
  }
  if (rank === 0) return;
  const outward = positive ? 0.034 : -0.034;
  const w = u + outward;
  for (const k of [0, 1]) {
    const a = k === 0 ? 0 : g.exit,
      b = k === 0 ? g.entry : 1;
    const ya = value(w, a) - 0.25,
      yb = value(w, b) - 0.25;
    const points = [
      point(w, a, ya),
      point(w, b, yb),
      point(w, b, yb + 0.23),
      point(w, a, ya + 0.23),
    ];
    quad4(out, 'foot', ...(positive ? points.slice().reverse() : points), shade(facing, 1.04));
  }
}

function exteriorEnd(out, u, useBack) {
  const n = [0, 0.6, 1];
  for (let j = 0; j < n.length - 1; j++) {
    const [a, b] = n.slice(j, j + 2);
    const points = [
      point(u, a, base),
      point(u, b, base),
      point(u, b, value(u, b)),
      point(u, a, value(u, a)),
    ];
    quad4(out, 'face', ...(useBack ? points.slice().reverse() : points), shade(stone, 0.94));
  }
}

function blocks(out, rank) {
  if (rank < 2) return;
  const length = maxU - minU;
  const skip = [0, 0, 2.3, 1.25][rank],
    n = Math.ceil(length / skip);
  for (let i = 0; i < n; i++) {
    const l = minU + ((i + 0.035) * length) / n,
      r = Math.min(maxU, l + (0.82 * length) / n);
    if (r - l < 0.08 || gates.some((g) => r > g.lo - 0.13 && l < g.hi + 0.14)) continue;
    const t = 0.625 + 0.23 * noise(i, 48);
    const w = 0.015 + 0.042 * noise(i, 21);
    if (t + w > 0.965) continue;
    const offset = 0.021 + 0.053 * noise(i, 2);
    topPanel(
      out,
      'face',
      l,
      r,
      t,
      t + w,
      value(l, t) + offset,
      value(r, t) + offset,
      value(l, t + w) + offset * 0.86,
      value(r, t + w) + offset * 0.86,
      shade(erosion, 1 + 0.075 * noise(i, 17)),
    );
    if (rank === 3 && i % 3 === 0) {
      const a = point(l, 0.296, deck(l) + 0.018),
        b = point(r, 0.4, deck(r) + 0.022),
        c = point(r, 0.403, deck(r) + 0.022);
      tri(out, 'crown', a, c, b, shade(crown, 0.925));
    }
  }
}

function wallRemainder(out, rank) {
  if (rank === 0) return;
  const start = -125.25,
    end = -116.2,
    n = rank === 1 ? 4 : 12;
  for (let i = 0; i < n; i++) {
    const l = mix(start, end, i / n),
      r = mix(start, end, (i + 1) / n);
    const a = 0.35,
      b = 0.398;
    const h = 0.36 + 0.2 * noise(i, 7);
    topPanel(
      out,
      'foot',
      l + 0.04,
      r - 0.04,
      a,
      b,
      deck(l) + h,
      deck(r) + h,
      deck(l) + h,
      deck(r) + h,
      facing,
    );
    side(
      out,
      'face',
      l + 0.04,
      r - 0.04,
      a,
      deck(l),
      deck(r),
      deck(l) + h,
      deck(r) + h,
      shade(facing, 0.94),
    );
    quad4(
      out,
      'face',
      point(l + 0.04, b, deck(l)),
      point(r - 0.04, b, deck(r)),
      point(r - 0.04, b, deck(r) + h),
      point(l + 0.04, b, deck(l) + h),
      shade(stone, 1.07),
    );
  }
}

function build(out, rank) {
  const s = segments(rank);
  for (let i = 0; i < s.length - 1; i++) {
    const l = s[i],
      r = s[i + 1],
      m = (l + r) / 2;
    const g = gates.find((g) => m >= g.lo && m <= g.hi);
    if (g) gateDeck(out, g, l, r, rank);
    else section(out, l, r, i, rank);
  }
  for (const g of gates) {
    gateCheek(out, g, g.lo, true, rank);
    gateCheek(out, g, g.hi, false, rank);
  }
  exteriorEnd(out, minU, false);
  exteriorEnd(out, maxU, true);
  blocks(out, rank);
  wallRemainder(out, rank);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
