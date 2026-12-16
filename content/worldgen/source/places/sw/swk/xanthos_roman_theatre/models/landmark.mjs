/** The ruined Roman cavea, arena wall and stage at Xanthos. */

import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  seats: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  treads: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.96 },
  scree: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  earth: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
};

const colors = Object.fromEntries(
  Object.entries({
    seat: 'acaca5',
    cut: 'c0bcac',
    rise: '92968f',
    worn: '7a8479',
    chalk: 'c7c2b0',
    aisle: 'a7a595',
    coping: 'aeac9e',
    wall: 'aeaea6',
    weather: '9a9d93',
    floor: 'ad9678',
    apron: 'a18f73',
    edge: '868775',
    hill: '817e69',
    damp: '8e8e65',
    opening: '4a4b45',
    warm: 'c2ac88',
    rubble: 'a69c83',
  }).map(([k, v]) => [k, rgb(v)]),
);
const { bowl, axes } = site;
const pi = Math.PI,
  rad = pi / 180;
const mix = (a, b, t) => a + (b - a) * t;
const tint = (p, s) => p.map((value) => value * s);
const shade = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const world = ([x, y, z]) => [
  x * axes.east[0] + z * axes.south[0],
  y,
  x * axes.east[1] + z * axes.south[1],
];
const cross = ([x, z], [u, v]) => x * v - z * u;
const up = [0, 1, 0],
  down = [0, -1, 0];
const radial = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
const fromCircle = (a, { center: [x, z], radius }) => [
  x + Math.sin(a) * radius,
  z + Math.cos(a) * radius,
];
const outer = bowl.outerCircle;
const limits = bowl.endDegrees.map((a) => a * rad);
const [left, right] = limits;
const innerLimits = bowl.innerEndDegrees.map((a) => a * rad);
const groundEdges = site.perimeter.map((a, i) => ({
  a,
  b: site.perimeter[(i + 1) % site.perimeter.length],
}));
const groundAngles = site.perimeter.map(({ point }) => Math.atan2(...point));
const toeHeight = -6.35;

function ear(a) {
  const u = outer.center[0] * Math.sin(a) + outer.center[1] * Math.cos(a);
  return (
    u +
    Math.sqrt(
      outer.radius * outer.radius -
        outer.center[0] * outer.center[0] -
        outer.center[1] * outer.center[1] +
        u * u,
    )
  );
}

function span(u, t, y) {
  const a = mix(left, right, u);
  const inner = fromCircle(mix(...innerLimits, u), bowl.innerCircle);
  const [x, , z] = radial(a, Math.min(ear(a), edgeAt(a).r - 0.25) - 0.27, 0);
  return [mix(inner[0], x, t), y, mix(inner[1], z, t)];
}

function tri(out, mat, c, v, n = up) {
  const w = v.map((p) => world(p).map(Math.fround));
  let normal = normalFor(...w);
  if (Math.hypot(...normal) < 0.9) return;
  const orient = world(n);
  if (normal.reduce((sum, value, i) => sum + value * orient[i], 0) < 0) {
    w.reverse();
    normal = normalFor(...w);
  }
  out.addTriangle(mat, '', w, normal, undefined, c);
}

function quad(out, mat, c, a, b, d, e, n = up) {
  tri(out, mat, c, [a, b, d], n);
  tri(out, mat, c, [a, d, e], n);
}

function band(out, mat, c, u, v, t, k, y0, y1, n = up) {
  const value = (y, s) => (typeof y === 'function' ? y(s) : y);
  quad(
    out,
    mat,
    c,
    span(u, t, value(y0, u)),
    span(v, t, value(y0, v)),
    span(v, k, value(y1, v)),
    span(u, k, value(y1, u)),
    n,
  );
}

const outerCache = new Map();
function edgeAt(a) {
  const cache = outerCache.get(a);
  if (cache) return cache;
  const d = [Math.sin(a), Math.cos(a)];
  let r = Infinity,
    y;
  for (const { a: p, b: q } of groundEdges) {
    const v = q.point.map((x, i) => x - p.point[i]);
    const div = cross(d, v);
    if (Math.abs(div) < 1e-8) continue;
    const s = cross(p.point, d) / div,
      k = cross(p.point, v) / div;
    if (s >= -1e-9 && s <= 1 + 1e-9 && k > 0 && k < r) {
      r = k;
      y = mix(p.height, q.height, s);
    }
  }
  if (!Number.isFinite(r)) throw Error('Missing Xanthos ground edge ' + a);
  const sample = { r, y };
  outerCache.set(a, sample);
  return sample;
}

const lower = {
  start: 0,
  end: bowl.passageT,
  base: bowl.lowerY,
  top: bowl.passageY,
  rows: [2, 8, 10, bowl.lowerRows],
};
const upper = {
  start: bowl.upperT,
  end: 1,
  base: bowl.upperY,
  top: bowl.crestY,
  rows: [2, 4, 6, bowl.upperRows],
};
const bands = [lower, upper];
const flightAngles = [0.125, 0.255, 0.379, 0.509, 0.638, 0.759, 0.89];
const cutRim = (u) =>
  bowl.crestY -
  0.2 -
  0.65 * Math.pow(Math.abs(2 * u - 1), 2) -
  0.58 * Math.exp(-Math.pow((u - 0.71) / 0.054, 2)) -
  0.31 * Math.exp(-Math.pow((u - 0.14) / 0.055, 2));
const flightHalf = (index) => (index === 0 ? 0.0061 : 0.0049);
const inFlight = (u, index) =>
  flightAngles.some((v) => Math.abs(u - v) < flightHalf(index) - 0.00006);

function rowY(profile, t, u) {
  if (profile === lower) return mix(profile.base, profile.top, t);
  const chipped = Math.max(0, Math.sin(u * 134.1 + 1.9) * Math.cos(u * 98.6 - 0.5));
  return mix(profile.base, cutRim(u), t) - 0.19 * chipped * Math.sin(t * pi) * t;
}

function interiorOpening(top, from, distance) {
  if (Math.abs(distance) >= 1) return from;
  return from + (top - from) * Math.sqrt(Math.max(0, 1 - distance * distance));
}

function seatFan(out, u, v, tier) {
  const m = (u + v) / 2,
    a = mix(left, right, m);
  const inward = [-Math.sin(a), 0, -Math.cos(a)];
  for (const [index, profile] of bands.entries()) {
    const rows = profile.rows[tier],
      flight = tier >= 1 && inFlight(m, index);
    const graph = flight ? 'treads' : 'seats';
    for (let j = 0; j < rows; j++) {
      const f = j / rows,
        g = (j + 1) / rows;
      const r = mix(profile.start, profile.end, f),
        s = mix(profile.start, profile.end, g);
      const y0 = (u) => rowY(profile, f, u),
        y1 = (u) => rowY(profile, g, u);
      const broad = index ? 0.13 + 0.27 * Math.max(0, Math.sin(m * 17 - 1.5)) : 0.07;
      const tile = Math.cos((j + 0.3) * 1.91 + Math.floor(m * (tier === 3 ? 125 : 68)) * 2.89);
      const chipped = index
        ? Math.max(0, Math.sin(55 * m + f * 11.1) * Math.cos(22 * m - j * 0.55))
        : 0.18;
      const spall =
        index &&
        f > 0.3 &&
        (Math.abs(m - 0.1) < 0.034 || Math.abs(m - 0.437) < 0.035 || Math.abs(m - 0.89) < 0.032) &&
        Math.sin(m * 215.3 + j * 2.982) > 0.11;
      const stone = flight
        ? colors.aisle
        : shade(shade(colors.seat, colors.worn, broad), colors.cut, 0.17 + 0.16 * tile);
      if (flight && tier >= 2) {
        const half = mix(r, s, 0.48),
          middle = (u) => mix(y0(u), y1(u), 0.48);
        band(out, graph, colors.rise, u, v, r, r, y0, middle, inward);
        band(out, graph, colors.aisle, u, v, r, half, middle, middle);
        band(out, graph, colors.rise, u, v, half, half, middle, y1, inward);
        band(out, graph, colors.aisle, u, v, half, s, y1, y1);
        for (const f of [u, v]) {
          const sign = f === u ? -1 : 1;
          if (inFlight(f + sign * 0.000024, index)) continue;
          const a = mix(left, right, f);
          const n = [-Math.cos(a) * sign, 0, Math.sin(a) * sign];
          quad(
            out,
            'seats',
            colors.rise,
            span(f, r, middle(f)),
            span(f, half, middle(f)),
            span(f, half, y1(f)),
            span(f, r, y1(f)),
            n,
          );
        }
        continue;
      }
      band(out, graph, tint(colors.rise, 0.94 + 0.11 * tile), u, v, r, r, y0, y1, inward);
      band(
        out,
        spall && tier >= 2 ? 'scree' : graph,
        tint(spall ? shade(colors.hill, stone, 0.45) : stone, 0.99 + 0.078 * tile - 0.09 * chipped),
        u,
        v,
        r,
        s,
        y1,
        y1,
      );
    }
  }
  band(
    out,
    'treads',
    colors.coping,
    u,
    v,
    bowl.passageT,
    bowl.upperT,
    bowl.passageY,
    bowl.passageY,
  );
  band(
    out,
    'ashlar',
    colors.wall,
    u,
    v,
    bowl.upperT,
    bowl.upperT,
    bowl.passageY,
    bowl.upperY,
    inward,
  );
}

function auditorium(out, u, v, tier) {
  const a = mix(...innerLimits, u),
    b = mix(...innerLimits, v),
    m = (a + b) / 2;
  const inward = [-Math.sin(m), 0, -Math.cos(m)];
  const courses = tier > 1 ? 4 : 2;
  for (let i = 0; i < courses; i++) {
    const from = mix(bowl.floor, bowl.lowerY, i / courses),
      to = mix(bowl.floor, bowl.lowerY, (i + 1) / courses);
    const swatch =
      i === 0 ? shade(colors.warm, colors.wall, 0.37) : shade(colors.wall, colors.weather, 0.28);
    band(
      out,
      'ashlar',
      tint(swatch, 0.94 + 0.1 * Math.sin(u * 311 + i * 4.62) ** 2),
      u,
      v,
      0,
      0,
      from,
      to,
      inward,
    );
  }
  band(out, 'treads', colors.chalk, u, v, 0, 0.027, bowl.lowerY + 0.03, bowl.lowerY + 0.03);
  const ar = mix(left, right, u),
    br = mix(left, right, v);
  const p0 = backProfile(u, ar),
    p1 = backProfile(v, br);
  const tone = tint(colors.hill, 0.956 + 0.067 * Math.sin(m * 13.1));
  const sorted = [
    ar,
    ...groundAngles.filter((a) => a > ar + 1e-7 && a < br - 1e-7).sort((a, b) => a - b),
    br,
  ];
  if (tier === 0) {
    for (let i = 1; i < sorted.length; i++)
      tri(out, 'earth', tone, [p0[0], gradeEdge(sorted[i - 1]), gradeEdge(sorted[i])]);
    tri(out, 'earth', tone, [p0[0], p1[3], p1[0]]);
  } else {
    quad(out, 'scree', shade(tone, colors.wall, 0.25), p0[0], p1[0], p1[1], p0[1]);
    quad(out, 'earth', tone, p0[1], p1[1], p1[2], p0[2]);
    for (let i = 1; i < sorted.length; i++) {
      const a = sorted[i - 1],
        b = sorted[i];
      const p = (a) => p0[2].map((x, i) => mix(x, p1[2][i], (a - ar) / (br - ar)));
      quad(out, 'earth', tone, p(a), p(b), gradeEdge(b), gradeEdge(a));
    }
  }
}

function gradeEdge(a) {
  const { r, y } = edgeAt(a);
  return radial(a, r, y + 0.032);
}

function backProfile(u, a) {
  const { r, y } = edgeAt(a),
    crest = span(u, 1, cutRim(u));
  const r0 = Math.hypot(crest[0], crest[2]);
  const ledge = radial(a, mix(r0, r, 0.29), mix(crest[1], y, 0.34));
  const ramp = radial(a, mix(r0, r, 0.66), mix(crest[1], y, 0.8) + 0.15 * Math.sin(a * 10));
  return [crest, ledge, ramp, gradeEdge(a)];
}

const entranceX = [0.32, 0.42];
const entranceWidths = [0.132, 0.13];
const entrySills = [bowl.floor, bowl.floor + 0.065];
function wallY(t, u) {
  if (t <= bowl.passageT) return mix(bowl.lowerY, bowl.passageY, t / bowl.passageT);
  if (t <= bowl.upperT)
    return mix(bowl.passageY, bowl.upperY, (t - bowl.passageT) / (bowl.upperT - bowl.passageT));
  return mix(bowl.upperY, cutRim(u), (t - bowl.upperT) / (1 - bowl.upperT));
}

function frontGrade(a, r) {
  const { r: max, y } = edgeAt(a);
  if (r <= 5.9) return bowl.floor + 0.01;
  const t = Math.min(1, (r - 5.9) / Math.max(0.2, max - 5.9));
  return mix(bowl.floor, y + 0.038, t);
}

// Skyline apron: keep only the perimeter points that stand more than `tolerance` m off the chord
// between their kept neighbours (Douglas-Peucker, the ring split at the first point and the point
// farthest from it).
function coarseRing(points, tolerance) {
  const off = (p, a, b) => {
    const d = b.map((v, i) => v - a[i]);
    const length = d.reduce((sum, v) => sum + v * v, 0);
    const t = length
      ? Math.max(0, Math.min(1, d.reduce((sum, v, i) => sum + v * (p[i] - a[i]), 0) / length))
      : 0;
    return Math.hypot(...p.map((v, i) => v - a[i] - d[i] * t));
  };
  const at = (i) => points[i % points.length];
  const reach = (p) => off(p, points[0], points[0]);
  const far = points.reduce((best, p, i) => (reach(p) > reach(points[best]) ? i : best), 0);
  const keep = new Set([0, far]);
  const split = (i, j) => {
    let worst = tolerance,
      pick = -1;
    for (let k = i + 1; k < j; k++) {
      const d = off(at(k), at(i), at(j));
      if (d > worst) [worst, pick] = [d, k];
    }
    if (pick < 0) return;
    keep.add(pick);
    split(i, pick);
    split(pick, j);
  };
  split(0, far);
  split(far, points.length);
  return points.filter((_, i) => keep.has(i));
}

function court(out, arcs, tier) {
  const seats = arcs
    .map((u) => span(u, 0, bowl.floor))
    .map(([x, y, z]) => [x * 0.987, y, z * 0.987]);
  // The stage court is the stage footprint widened 2.5 m to the sides and back.
  const { frontZ, backZ, run } = site.stage;
  const north = [
    [run[1] + 2.5, frontZ + 1],
    [run[1] + 2.5, backZ - 2.5],
    [run[0] - 2.5, backZ - 2.5],
    [run[0] - 2.5, frontZ + 1],
  ].map(([x, z]) => [x, bowl.floor, z]);
  const basin = [...seats, ...north];
  const ring = site.perimeter.map(({ point: [x, z], height }) => [
    x,
    Math.min(bowl.floor - 0.18, height + 0.02),
    z,
  ]);
  const render = (points, palette) => {
    const indices = earcut(
      points.flatMap(([x, , z]) => [x, z]),
      null,
      2,
    );
    if (!indices.length) throw Error('Could not triangulate the mapped Xanthos terrain');
    for (let i = 0; i < indices.length; i += 3) {
      const poly = indices.slice(i, i + 3).map((j) => points[j]);
      tri(out, 'earth', tint(palette, 0.978 + 0.035 * Math.sin(i * 0.67) ** 2), poly);
    }
  };
  render(tier === 0 ? coarseRing(ring, 0.2) : ring, colors.apron);
  render(basin, colors.floor);
  const ray = (a) => {
    const direction = [Math.sin(a), Math.cos(a)];
    let edge = Infinity,
      y;
    for (let i = 0; i < basin.length; i++) {
      const [x, h, z] = basin[i],
        [u, j, v] = basin[(i + 1) % basin.length];
      const p = [x, z],
        d = [u - x, v - z],
        k = cross(direction, d);
      if (Math.abs(k) < 1e-8) continue;
      const along = cross(p, direction) / k,
        r = cross(p, d) / k;
      if (r > 0 && r < edge && along >= -1e-8 && along <= 1 + 1e-8) {
        edge = r;
        y = mix(h, j, along) - 0.008;
      }
    }
    if (!Number.isFinite(edge)) throw Error('Missing inner arena edge ' + a);
    return radial(a, edge, y);
  };
  const stageAngles = [
    -pi,
    left,
    right,
    pi,
    ...groundAngles,
    ...basin.map(([x, , z]) => Math.atan2(x, z)),
  ]
    .filter((a) => a <= left || a >= right)
    .sort((a, b) => a - b)
    .filter((a, i, all) => i === 0 || a - all[i - 1] > 1e-6);
  for (let i = 1; i < stageAngles.length; i++) {
    const a = stageAngles[i - 1],
      b = stageAngles[i];
    if (a < 0 && b > 0) continue;
    const p = ray(a),
      q = ray(b),
      r = gradeEdge(b),
      t = gradeEdge(a);
    const toe = (angle, inner, outer) => {
      const r = Math.hypot(outer[0], outer[2]),
        s = Math.hypot(inner[0], inner[2]);
      const margin = Math.min(1.18, (r - s) * 0.63);
      return radial(angle, r - margin, Math.min(inner[1] - 0.018, outer[1] - 0.018));
    };
    const k = toe(a, p, t),
      l = toe(b, q, r);
    const paint = shade(colors.apron, colors.hill, 0.25);
    quad(out, 'earth', paint, p, q, l, k);
    quad(out, 'earth', shade(paint, colors.hill, 0.43), k, l, r, t);
  }
}

function endWall(out, u, tier) {
  const end = u === 0 ? 0 : 1,
    sign = end === 0 ? -1 : 1;
  const a = mix(left, right, u);
  const n = [Math.cos(a) * sign, 0, -Math.sin(a) * sign];
  const entry = entranceX[end],
    w = entranceWidths[end],
    sill = entrySills[end];

  const spring = sill + 1.35,
    crown = sill + 2.79;
  const open = (t) => interiorOpening(crown, spring, (t - entry) / w);
  const cuts = [
    0,
    bowl.passageT,
    bowl.upperT,
    1,
    entry - w,
    entry + w,
    ...Array.from({ length: [5, 8, 12, 18][tier] - 1 }, (_, k) => (k + 1) / [5, 8, 12, 18][tier]),
    ...Array.from(
      { length: [4, 10, 14, 20][tier] + 1 },
      (_, k) => entry + w * Math.cos((pi * k) / [4, 10, 14, 20][tier]),
    ),
  ]
    .sort((a, b) => a - b)
    .filter((v, i, row) => i === 0 || v - row[i - 1] > 1e-7);
  const p0 = span(u, 0, 0),
    p1 = span(u, 1, 0);
  const wing = (t) => span(u, t, 0);
  const foot = (t) => {
    const p = wing(t);
    return Math.max(
      toeHeight,
      Math.min(
        bowl.floor - 0.18,
        frontGrade(Math.atan2(p[0], p[2]), Math.hypot(p[0], p[2])) - 0.13,
      ),
    );
  };
  const offset = (p, d) => [p[0] - n[0] * d, p[1], p[2] - n[2] * d];
  const at = (t, y) => span(u, t, y);
  const coping = (t) =>
    wallY(t, u) +
    (tier < 2
      ? 0
      : Math.max(0, t - 0.67) * (0.73 + 0.42 * Math.cos(t * 133) + (end === 1 ? 0.65 : 0)));
  const crownAt = (t) => Math.min(open(t), wallY(t, u) - 0.14);
  for (let i = 1; i < cuts.length; i++) {
    const t = cuts[i - 1],
      s = cuts[i],
      m = (t + s) / 2;
    const opening = Math.abs(m - entry) < w;
    const minT = opening ? crownAt(t) : foot(t),
      minS = opening ? crownAt(s) : foot(s);
    const tinting = 0.982 + 0.048 * Math.sin(i * 3.2 + a);
    const courseCount = tier === 0 ? 1 : [1, 5, 9, 13][tier];
    for (let j = 1; j <= courseCount; j++) {
      const f = (j - 1) / courseCount,
        g = j / courseCount;
      const c = tint(
        (i + j * 7) % 11 === 0 ? colors.weather : colors.wall,
        tinting + 0.048 * Math.cos(j * 4.4 + i),
      );
      quad(
        out,
        'ashlar',
        c,
        at(t, mix(minT, coping(t), f)),
        at(s, mix(minS, coping(s), f)),
        at(s, mix(minS, coping(s), g)),
        at(t, mix(minT, coping(t), g)),
        n,
      );
    }
    if (opening) {
      const d = tier === 0 ? 1.5 : 2.8;
      const pt = at(t, minT),
        ps = at(s, minS),
        topT = offset(pt, d),
        topS = offset(ps, d);
      quad(out, 'ashlar', shade(colors.wall, colors.opening, 0.38), pt, ps, topS, topT, down);
      quad(
        out,
        'scree',
        colors.opening,
        offset(at(t, sill), d),
        offset(at(s, sill), d),
        topS,
        topT,
        n,
      );
      quad(
        out,
        'treads',
        colors.aisle,
        at(t, sill),
        at(s, sill),
        offset(at(s, sill), d),
        offset(at(t, sill), d),
      );
      if (tier > 0)
        quad(
          out,
          'treads',
          tint(colors.chalk, tinting),
          offset(pt, -0.036),
          offset(ps, -0.036),
          offset(at(s, Math.min(minS + 0.26, wallY(s, u))), -0.036),
          offset(at(t, Math.min(minT + 0.26, wallY(t, u))), -0.036),
          n,
        );
    }
    const depth = 0.33;
    const ts = at(t, coping(t)),
      ss = at(s, coping(s));
    if (tier >= 2)
      quad(
        out,
        'ashlar',
        colors.weather,
        offset(at(t, wallY(t, u)), depth),
        offset(at(s, wallY(s, u)), depth),
        offset(ss, depth),
        offset(ts, depth),
        n.map((value) => -value),
      );
    quad(out, 'treads', colors.chalk, ts, ss, offset(ss, depth), offset(ts, depth));
  }
  for (const [t, sign] of [
    [entry - w, 1],
    [entry + w, -1],
  ]) {
    const p = at(t, sill),
      q = at(t, crownAt(t));
    const d = tier === 0 ? 1.5 : 2.8;
    const norm = [sign * (p1[0] - p0[0]), 0, sign * (p1[2] - p0[2])];
    quad(out, 'ashlar', colors.wall, p, offset(p, d), offset(q, d), q, norm);
    quad(
      out,
      'ashlar',
      colors.weather,
      at(t, foot(t)),
      p,
      offset(p, d),
      offset(at(t, foot(t)), d),
      norm,
    );
  }
  const back = backProfile(u, a);
  const anchor = (point) => [
    point[0],
    Math.min(bowl.floor - 0.16, frontGrade(a, Math.hypot(point[0], point[2])) - 0.115),
    point[2],
  ];
  const edge = tier === 0 ? [back[0], back[3]] : back;
  for (let i = 1; i < edge.length; i++)
    quad(
      out,
      'scree',
      shade(colors.hill, colors.weather, 0.28),
      anchor(edge[i - 1]),
      anchor(edge[i]),
      edge[i],
      edge[i - 1],
      n,
    );
}

function block(out, mat, center, length, width, angle, base, height, c) {
  const z = angle * rad,
    sin = Math.sin(z),
    cos = Math.cos(z);
  const p = [
    [-1, -1],
    [-1, 1],
    [1, 1],
    [1, -1],
  ].map(([a, b]) => [
    center[0] + ((a * length) / 2) * cos - ((b * width) / 2) * sin,
    base,
    center[1] + ((a * length) / 2) * sin + ((b * width) / 2) * cos,
  ]);
  const q = p.map(([x, y, z]) => [x, y + height, z]);
  quad(out, mat, c, ...q);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const n = [(p[i][0] + p[j][0]) / 2 - center[0], 0, (p[i][2] + p[j][2]) / 2 - center[1]];
    quad(out, mat, tint(c, 0.97), p[i], p[j], q[j], q[i], n);
  }
}

function stageBlock(out, mat, x, z, length, width, base, height, color) {
  block(out, mat, [x, z], length, width, 0, base, height, color);
}

function stageFoundation(out, x, z, length, width, height, clr) {
  const a = Math.atan2(x, z),
    r = Math.hypot(x, z);
  const y = frontGrade(a, r);
  stageBlock(out, 'treads', x, z, length, width, y - 0.16, height + 0.16, clr);
}

function stage(out, tier) {
  const { frontZ, backZ, run, wallCrests, panels, doors, sideFootings } = site.stage;
  const [from, to] = run;
  const doorways = tier === 0 ? doors.filter((_, i) => i % 2 === 0) : doors;
  const tie = bowl.floor - 0.24;
  const wallColor = shade(colors.rubble, colors.wall, 0.41);
  for (const [i, [a, b, height]] of wallCrests.entries()) {
    const sections = [1, 2, 4, 6][tier];
    for (let j = 0; j < sections; j++) {
      const start = mix(a, b, j / sections),
        end = mix(a, b, (j + 1) / sections);
      const center = (start + end) / 2;
      const h = height - 0.43 - 0.39 * Math.sin(i * 2.9 + j * 0.77) ** 2;
      const y = Math.min(
        tie,
        frontGrade(Math.atan2(center, backZ), Math.hypot(center, backZ)) - 0.18,
      );
      stageBlock(
        out,
        'ashlar',
        center,
        backZ,
        end - start + 0.009,
        1.13,
        y,
        h - y,
        tint(
          shade(wallColor, colors.weather, 0.27),
          0.94 + 0.084 * Math.sin(i * 2.33 + j * 3.124) ** 2,
        ),
      );
      if (tier >= 2) {
        const rows = tier === 3 ? 5 : 3;
        for (let k = 0; k < rows; k++) {
          const step = (h - y) / rows;
          const offset = Math.sin(k * 61 + j * 41 + i) * 0.07;
          const z = backZ + 0.56 + 0.13 * Math.sin(i * 7 + j * 5 + k * 4.31) ** 2;
          stageBlock(
            out,
            'ashlar',
            center + offset,
            z,
            (end - start) * (0.69 + 0.22 * Math.sin(i * 1.9 + j * 1.77 + k * 5.12) ** 2),
            0.34,
            y + step * k,
            step * 0.91,
            shade(wallColor, colors.chalk, 0.2 + 0.18 * Math.cos(k + i * 3.2 + j * 4.2) ** 2),
          );
        }
      }
    }
  }

  const rowCount = [2, 7, 14, 23][tier];
  for (let i = 0; i < rowCount; i++) {
    const a = mix(from, to, i / rowCount),
      b = mix(from, to, (i + 1) / rowCount);
    const x = (a + b) / 2;
    stageFoundation(
      out,
      x,
      frontZ + 0.64,
      b - a - 0.028,
      0.96,
      0.31 + 0.15 * Math.sin(i * 5.2) ** 2,
      colors.chalk,
    );
    if (tier >= 1)
      stageFoundation(
        out,
        x,
        frontZ - 0.12,
        b - a - 0.026,
        0.7,
        0.49 + 0.16 * Math.cos(i * 6.28) ** 2,
        colors.rubble,
      );
  }

  for (const [i, [a, b, h]] of panels.entries()) {
    const z = frontZ - 1.46;
    const breaks = [
      a,
      b,
      ...doorways.flatMap(([x, w]) => [x - w / 2, x + w / 2]).filter((x) => x > a && x < b),
    ].sort((a, b) => a - b);
    for (let j = 1; j < breaks.length; j++) {
      const start = breaks[j - 1],
        end = breaks[j],
        x = (start + end) / 2;
      const door = doorways.find(([d, w]) => Math.abs(d - x) < w / 2 - 1e-5);
      const c = shade(colors.warm, colors.wall, 0.2 + 0.28 * Math.sin(j + i * 5.75) ** 2);
      const floor = Math.min(tie, frontGrade(Math.atan2(x, z), Math.hypot(x, z)) - 0.13);
      const lintel = door ? bowl.floor + door[2] : floor;
      const high = Math.max(lintel + 0.27, h + 0.53);
      stageBlock(out, 'ashlar', x, z, end - start - 0.027, 1.2, lintel, high - lintel, c);
      if (tier >= 1)
        stageBlock(
          out,
          'treads',
          x,
          z + 0.055,
          end - start - 0.02,
          1.33,
          high - 0.05,
          0.16,
          shade(c, colors.chalk, 0.32),
        );
      if (tier >= 2 && !door) {
        const count = tier === 3 ? 4 : 2;
        for (let piece = 0; piece < count; piece++) {
          const length = (end - start) / count;
          const u = start + length * (piece + 0.5);
          const y = mix(floor, high, (piece % 3) * 0.095);
          stageBlock(
            out,
            'ashlar',
            u,
            z + 0.64,
            length * 0.81,
            0.29,
            y,
            Math.min(0.49, high - y),
            tint(c, 0.91 + 0.15 * Math.cos(piece + j) ** 2),
          );
        }
      }
    }
  }
  for (const [i, [x, z, l, w, h]] of sideFootings.entries())
    stageFoundation(
      out,
      x,
      z,
      l,
      w,
      h,
      shade(colors.wall, colors.warm, 0.22 + 0.19 * Math.sin(i) ** 2),
    );
}

export function buildModel(out, name) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[name];
  if (tier === undefined) throw Error('Unknown Xanthos theatre tier ' + name);
  const count = [6, 25, 48, 77][tier];
  const fan = Array.from({ length: count + 1 }, (_, i) => i / count);
  if (tier >= 2)
    for (const u of flightAngles)
      for (const w of tier === 3 ? [flightHalf(0), flightHalf(1)] : [flightHalf(0)])
        fan.push(u - w, u + w);
  const angles = fan
    .sort((a, b) => a - b)
    .filter((u, i, row) => i === 0 || u - row[i - 1] > 0.000022);
  for (let i = 1; i < angles.length; i++) {
    auditorium(out, angles[i - 1], angles[i], tier);
    seatFan(out, angles[i - 1], angles[i], tier);
  }
  court(out, angles, tier);
  endWall(out, 0, tier);
  endWall(out, 1, tier);
  stage(out, tier);
}
export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
export const buildStreet = (out) => buildModel(out, 'street');
export const buildCloseup = (out) => buildModel(out, 'closeup');
export const buildMaster = (out) => buildModel(out, 'master');
