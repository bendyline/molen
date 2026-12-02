/** The surviving Hellenistic cavea and bounded hillside contact at Letoon. */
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
    floor: 'a29b86',
    apron: '949586',
    edge: '868775',
    hill: '858672',
    damp: '777e69',
    opening: '555c53',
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
const toeHeight = -0.66;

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
  if (!Number.isFinite(r)) throw Error('Missing Letoon ground edge ' + a);
  const sample = { r, y };
  outerCache.set(a, sample);
  return sample;
}

const lower = {
  start: 0,
  end: bowl.passageT,
  base: bowl.lowerY,
  top: bowl.passageY,
  rows: [2, 8, 13, bowl.lowerRows],
};
const upper = {
  start: bowl.upperT,
  end: 1,
  base: bowl.upperY,
  top: bowl.crestY,
  rows: [2, 6, 12, bowl.upperRows],
};
const bands = [lower, upper];
const flightAngles = [0.08, 0.155, 0.231, 0.314, 0.398, 0.485, 0.575, 0.665, 0.752, 0.839, 0.926];
const cutRim = (u) =>
  bowl.crestY -
  0.25 -
  0.78 * Math.pow(Math.abs(2 * u - 1), 2) -
  0.87 * Math.exp(-Math.pow((u - 0.43) / 0.038, 2)) -
  0.44 * Math.exp(-Math.pow((u - 0.1) / 0.058, 2));
const flightHalf = (index) => (index === 0 ? 0.0061 : 0.0049);
const inFlight = (u, index) =>
  flightAngles.some((v) => Math.abs(u - v) < flightHalf(index) - 0.00006);

function rowY(profile, t, u) {
  if (profile === lower) return mix(profile.base, profile.top, t);
  const chipped = Math.max(0, Math.sin(u * 134.1 + 1.9) * Math.cos(u * 98.6 - 0.5));
  return mix(profile.base, cutRim(u), t) - 0.19 * chipped * Math.sin(t * pi) * t;
}

const insideEntries = [
  { u: 0.148, width: 0.028 },
  { u: 0.858, width: 0.033 },
];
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
  const entry = insideEntries.find(({ u, width }) => Math.abs(m - u) < width);
  const top = (a) =>
    entry
      ? interiorOpening(bowl.upperY - 0.11, bowl.passageY, (a - entry.u) / entry.width)
      : bowl.passageY;
  band(
    out,
    'ashlar',
    tint(colors.wall, entry ? 1.11 : 0.96),
    u,
    v,
    bowl.upperT,
    bowl.upperT,
    top,
    bowl.upperY,
    inward,
  );
  if (entry) {
    const deep = bowl.upperT + 0.075;
    band(out, 'ashlar', colors.weather, u, v, bowl.upperT, deep, top, top, down);
    band(out, 'scree', colors.opening, u, v, deep, deep, bowl.passageY, top, inward);
    band(
      out,
      'treads',
      shade(colors.aisle, colors.opening, 0.43),
      u,
      v,
      bowl.upperT,
      deep,
      bowl.passageY,
      bowl.passageY,
    );
  }
}

function auditorium(out, u, v, tier) {
  const a = mix(...innerLimits, u),
    b = mix(...innerLimits, v),
    m = (a + b) / 2;
  const p = radial(a, 15.5, bowl.floor),
    q = radial(b, 15.5, bowl.floor);
  const c = 0.08 + 0.2 * Math.max(0, Math.sin(m * 2.7 - 0.46));
  tri(out, 'earth', shade(colors.floor, colors.damp, c), [[0, bowl.floor + 0.01, 0], p, q]);
  quad(
    out,
    'earth',
    shade(colors.floor, colors.damp, 0.3),
    p,
    q,
    radial(b, 17.62, -0.235),
    radial(a, 17.62, -0.235),
  );
  const inward = [-Math.sin(m), 0, -Math.cos(m)];
  band(out, 'treads', colors.coping, u, v, 0, 0, -0.225, bowl.lowerY, inward);
  quad(
    out,
    'treads',
    tint(colors.chalk, 0.98 + 0.11 * Math.sin(m * 19)),
    radial(a, 17.62, -0.228),
    radial(b, 17.62, -0.228),
    span(v, 0, -0.225),
    span(u, 0, -0.225),
  );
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

const entranceX = [0.64, 0.54];
const entranceWidths = [0.096, 0.073];
const entrySills = [0.32, 0.05];
function wallY(t, u) {
  if (t <= bowl.passageT) return mix(bowl.lowerY, bowl.passageY, t / bowl.passageT);
  if (t <= bowl.upperT)
    return mix(bowl.passageY, bowl.upperY, (t - bowl.passageT) / (bowl.upperT - bowl.passageT));
  return mix(bowl.upperY, cutRim(u), (t - bowl.upperT) / (1 - bowl.upperT));
}

function frontGrade(a, r) {
  const { r: max, y } = edgeAt(a);
  if (r <= 15.5) return bowl.floor + 0.01;
  const t = Math.min(1, (r - 15.5) / Math.max(0.2, max - 15.5));
  return mix(bowl.floor, y + 0.038, t);
}

function plaza(out, a, b) {
  const m = (a + b) / 2;
  const top = (r) => r.y + 0.035;
  const p = radial(a, 15.5, bowl.floor),
    q = radial(b, 15.5, bowl.floor);
  const from = edgeAt(a),
    to = edgeAt(b);
  const dry = tint(colors.apron, 0.985 + 0.055 * Math.cos(m * 11.5));
  tri(out, 'earth', colors.floor, [[0, bowl.floor + 0.01, 0], p, q]);
  quad(out, 'earth', dry, p, q, radial(b, to.r, top(to)), radial(a, from.r, top(from)));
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
    return Math.max(toeHeight, frontGrade(Math.atan2(p[0], p[2]), Math.hypot(p[0], p[2])) - 0.11);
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
  if (end === 1 && tier >= 1) {
    const face = (t, y, d = 0.15) => offset(at(t, y), -d);
    const west = entry - w - 0.024,
      east = entry + w + 0.024;
    const lintel = crown + 0.2;
    const frame = (l, r, base, top, depth, paint) => {
      const a = face(l, base, depth),
        b = face(r, base, depth),
        c = face(r, top, depth),
        d = face(l, top, depth);
      quad(out, 'treads', paint, a, b, c, d, n);
      quad(out, 'treads', paint, d, c, at(r, top), at(l, top));
      for (const [t, start, finish, normal] of [
        [l, a, d, [p0[0] - p1[0], 0, p0[2] - p1[2]]],
        [r, b, c, [p1[0] - p0[0], 0, p1[2] - p0[2]]],
      ])
        quad(out, 'treads', colors.coping, at(t, base), start, finish, at(t, top), normal);
    };
    for (const [l, r] of [
      [west, west + 0.016],
      [east - 0.016, east],
    ])
      frame(l, r, sill - 0.085, lintel, 0.215, colors.chalk);
    frame(west - 0.006, east + 0.006, lintel - 0.04, lintel + 0.12, 0.28, colors.chalk);
    const shoulders = lintel + 0.12,
      peak = shoulders + 0.45;
    tri(
      out,
      'treads',
      colors.cut,
      [face(west, shoulders, 0.16), face(east, shoulders, 0.16), face(entry, peak, 0.16)],
      n,
    );
    for (const t of [west, east]) {
      quad(
        out,
        'treads',
        colors.chalk,
        face(t, shoulders, 0.29),
        face(entry, peak, 0.29),
        face(entry, peak + 0.078, 0.29),
        face(t, shoulders + 0.078, 0.29),
        n,
      );
      quad(
        out,
        'treads',
        colors.coping,
        face(t, shoulders + 0.078, 0.29),
        face(entry, peak + 0.078, 0.29),
        at(entry, peak + 0.078),
        at(t, shoulders + 0.078),
      );
    }
  }
  // Retain the open floor between the two battered radial wing walls.
  const near = span(u, 0, -0.225),
    far = span(u, 1, foot(1));
  const cut = radial(a, edgeAt(a).r, edgeAt(a).y + 0.028);
  const join = radial(a, 15.5, bowl.floor);
  quad(out, 'earth', colors.apron, join, cut, far, near);
  const back = backProfile(u, a);
  const anchor = (point) => [
    point[0],
    frontGrade(a, Math.hypot(point[0], point[2])) - 0.085,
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

function remains(out, tier) {
  for (const [i, { center, length, width, angleDegrees, height }] of site.stageFootings.entries()) {
    if (tier === 0 && i > 3) break;
    const rows = tier === 0 ? 1 : tier === 1 ? 2 : [1, 2, 4, 7][tier];
    for (let j = 0; j < rows; j++) {
      const step = length * ((j + 0.5) / rows - 0.5),
        a = angleDegrees * rad;
      const pos = [center[0] + Math.cos(a) * step, center[1] + Math.sin(a) * step];
      const base = frontGrade(Math.atan2(...pos), Math.hypot(...pos)) - 0.085;
      block(
        out,
        'ashlar',
        pos,
        length / rows - 0.03,
        width,
        angleDegrees,
        base,
        height * (0.88 + 0.18 * Math.cos(1.8 * i + 2.03 * j)),
        shade(colors.wall, colors.chalk, 0.26 + 0.2 * Math.sin(2.4 * i + j)),
      );
    }
  }
  if (tier <= 1) return;
  for (const [i, u] of [
    0.072, 0.115, 0.21, 0.245, 0.399, 0.429, 0.45, 0.476, 0.672, 0.806, 0.897, 0.926,
  ].entries()) {
    const p = span(u, 0.94, cutRim(u));
    block(
      out,
      'ashlar',
      [p[0], p[2]],
      0.52 + 0.33 * Math.sin(i),
      0.47 + 0.16 * Math.cos(i * 4),
      i * 21,
      p[1] - 0.36,
      0.18 + 0.12 * Math.cos(i),
      shade(colors.chalk, colors.weather, 0.34 + 0.3 * Math.sin(i * 2.2)),
    );
  }
}

export function buildModel(out, name) {
  const tier = { skyline: 0, district: 1, street: 2, closeup: 3, master: 3 }[name];
  if (tier === undefined) throw Error('Unknown Letoon theatre tier ' + name);
  const count = [9, 23, 49, 85][tier];
  const fan = Array.from({ length: count + 1 }, (_, i) => i / count);
  if (tier >= 2)
    for (const u of flightAngles)
      for (const w of tier === 3 ? [flightHalf(0), flightHalf(1)] : [flightHalf(0)])
        fan.push(u - w, u + w);
  for (const { u, width } of insideEntries) {
    const k = [3, 6, 9, 14][tier];
    for (let i = 0; i <= k; i++) fan.push(u + width * Math.cos((pi * i) / k));
  }
  const angles = fan
    .sort((a, b) => a - b)
    .filter((u, i, row) => i === 0 || u - row[i - 1] > 0.000022);
  for (let i = 1; i < angles.length; i++) {
    auditorium(out, angles[i - 1], angles[i], tier);
    seatFan(out, angles[i - 1], angles[i], tier);
  }
  const front = [-pi, left, right, pi, ...innerLimits, ...groundAngles]
    .filter((a) => a <= left || a >= right)
    .sort((a, b) => a - b)
    .filter((a, i, row) => i === 0 || a - row[i - 1] > 1e-7);
  for (let i = 1; i < front.length; i++) {
    const a = front[i - 1],
      b = front[i];
    if (a < 0 && b > 0) continue;
    plaza(out, a, b);
  }
  endWall(out, 0, tier);
  endWall(out, 1, tier);
  remains(out, tier);
}
export const buildSkyline = (out) => buildModel(out, 'skyline');
export const buildDistrict = (out) => buildModel(out, 'district');
export const buildStreet = (out) => buildModel(out, 'street');
export const buildCloseup = (out) => buildModel(out, 'closeup');
export const buildMaster = (out) => buildModel(out, 'master');
