import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  foot: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.95 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};

const { axis, front, shape: s } = site;
const TAU = Math.PI * 2;
const cream = rgb('cec8b8'),
  light = rgb('ded7c6'),
  gray = rgb('a9a598'),
  foot = rgb('9e9a88'),
  shade = rgb('84837a');
const terra = rgb('a96a43'),
  roof = rgb('464846'),
  pitch = rgb('393733'),
  glass = rgb('575f62'),
  wood = rgb('746355');
const tint = (c, d) => c.map((p) => Math.min(1, Math.max(0, p + d)));
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (points) => outwardRing(points.map(X));
const F = (a, b) => wallFace(X(a), X(b));
const hull = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
const prism = (out, slot, points, lo, hi, c, opts) =>
  extrude(out, slot, ring(points), lo, hi, c, opts);
const panel = (out, slot, f, a, b, lo, hi, d, c) => {
  if (b - a > 1e-5 && hi - lo > 1e-5)
    quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
};
const mix = (a, b, t) => a.map((p, i) => p + (b[i] - p) * t);
const up = (out, slot, points, c) => {
  const [a, b, z] = points;
  const ny = (b[2] - a[2]) * (z[0] - a[0]) - (b[0] - a[0]) * (z[2] - a[2]);
  fan(out, slot, ny < 0 ? points.toReversed() : points, c);
};

function lancet(out, tier, f, o, h, c) {
  const w = o.width / 2,
    l = o.x - w,
    r = o.x + w,
    depth = o.depth ?? 0.28;
  const curve = pointedArch(w, o.rise, [2, 3, 5, 7][tier]).map(([u, y]) => [o.x + u, o.spring + y]);
  const q = [[l, o.low], [r, o.low], ...curve.toReversed()];
  fan(
    out,
    o.door ? 'timber' : 'dark',
    q.map(([x, y]) => f.P(x, y, -depth)),
    o.door ? wood : o.blind ? tint(gray, -0.042) : glass,
  );
  for (const [i, p] of q.entries()) {
    const b = q[(i + 1) % q.length];
    quad4(
      out,
      'trim',
      f.P(...p, 0),
      f.P(...b, 0),
      f.P(...b, -depth),
      f.P(...p, -depth),
      tint(gray, (i % 3) * 0.028),
    );
  }
  for (const [i, p] of curve.slice(0, -1).entries()) {
    const b = curve[i + 1];
    const hi = typeof h === 'function' ? h(p[0]) : h,
      j = typeof h === 'function' ? h(b[0]) : h;
    quad4(out, 'block', f.P(...p), f.P(...b), f.P(b[0], j), f.P(p[0], hi), c);
    if (tier > 0) {
      const rim = ([x, y]) =>
        f.P(o.x + (x - o.x) * (1 + 0.103 / w), o.spring + (y - o.spring) * 1.11 + 0.053, 0.025);
      quad4(out, 'trim', f.P(...p, 0.025), f.P(...b, 0.025), rim(b), rim(p), light);
    }
  }
  if (tier > 0) {
    fbox(out, 'trim', f, l - 0.035, r + 0.04, o.low - 0.072, o.low + 0.006, -0.07, 0.084, light);
    if (tier > 1 && !o.blind) {
      for (const t of o.door ? [0.17, 0.32, 0.5, 0.65, 0.81] : [0.34, 0.68]) {
        const x = l + (r - l) * t;
        panel(
          out,
          o.door ? 'timber' : 'trim',
          f,
          x - 0.025,
          x + 0.025,
          o.low + 0.019,
          o.spring + o.rise * 0.4,
          -depth + 0.007,
          o.door ? tint(wood, -0.1) : foot,
        );
      }
      for (const y of [o.low + (o.spring - o.low) * 0.38, o.low + (o.spring - o.low) * 0.78])
        panel(
          out,
          o.door ? 'timber' : 'trim',
          f,
          l + 0.018,
          r - 0.018,
          y,
          y + 0.049,
          -depth + 0.015,
          o.door ? tint(wood, -0.1) : foot,
        );
    }
  }
}

function wallBand(out, tier, f, lo, hi, openings, c) {
  if (tier < 2 && openings.every((p) => !p.door)) {
    panel(out, 'block', f, 0, f.length, lo, hi, 0, c);
    for (const o of openings) {
      const radius = o.width / 2;
      const outline = pointedArch(radius, o.rise, tier === 1 ? 3 : 2).map(([x, y]) => [
        o.x + x,
        o.spring + y,
      ]);
      const dome = [[o.x - radius, o.low], [o.x + radius, o.low], ...outline.toReversed()];
      fan(
        out,
        'dark',
        dome.map(([x, y]) => f.P(x, y, 0.017)),
        glass,
      );
      if (tier === 1)
        panel(
          out,
          'trim',
          f,
          o.x - radius - 0.055,
          o.x + radius + 0.055,
          o.low - 0.061,
          o.low + 0.023,
          0.031,
          light,
        );
    }
    return;
  }
  let at = 0;
  for (const o of openings) {
    const left = o.x - o.width / 2,
      right = o.x + o.width / 2;
    panel(out, 'block', f, at, left, lo, hi, 0, c);
    panel(out, 'block', f, left, right, lo, o.low, 0, c);
    lancet(out, tier, f, o, hi, c);
    at = right;
  }
  panel(out, 'block', f, at, f.length, lo, hi, 0, c);
}

function envelope(out, tier) {
  const { main, bottom, baseEave } = s;
  const shell = ring(tier === 0 ? s.skyline : main);
  for (const [i, p] of shell.entries()) {
    const q = shell[(i + 1) % shell.length],
      f = wallFace(p, q),
      color = tint(cream, ((i % 5) - 2) * 0.014);
    const east = f.normal.reduce((sum, p, i) => sum + p * axis[i], 0) > 0.985;
    const cut = east && f.length > 10 && p.reduce((sum, p, i) => sum + p * axis[i], 0) > 28.9;
    if (cut) continue;
    panel(out, 'foot', f, 0, f.length, bottom, -0.084, 0, foot);
    if (tier === 0 || f.length < 5.9) {
      panel(out, 'block', f, 0, f.length, -0.084, baseEave, 0, color);
      continue;
    }
    const n = Math.floor((f.length + 0.35) / 4.75);
    const windows = Array.from({ length: n }, (_, j) => ({
      x: (f.length * (j + 0.5)) / n,
      width: Math.min((f.length / n) * 0.31, 1.68),
      low: f.length > 12 ? 3.74 : 3.0,
      spring: 7.71,
      rise: 1.09,
    }));
    wallBand(out, tier, f, -0.084, baseEave, windows, color);
    if (tier > 1)
      for (const w of windows) {
        const x = w.x - (f.length / n) * 0.405;
        fbox(out, 'trim', f, x - 0.196, x + 0.201, 0.2, baseEave - 0.29, -0.11, 0.19, gray);
        fbox(out, 'foot', f, x - 0.29, x + 0.29, 0.14, 1.03, -0.15, 0.322, foot);
      }
  }
  const cap = (tier === 0 ? s.skyline : main).map(([u, v]) => [Math.min(u, s.east.u - 0.56), v]);
  prism(out, 'block', cap, baseEave - 0.12, baseEave, cream, {
    topSlot: 'clay',
    topColor: tint(terra, -0.067),
  });
}

function tiledRoof(out, tier, range) {
  const { x0, x1, z0, z1, eave, ridge, along, base } = range;
  const bounds =
    along === 'u'
      ? [
          [x0, z0],
          [x1, z0],
          [x1, z1],
          [x0, z1],
        ]
      : [
          [x1, z0],
          [x1, z1],
          [x0, z1],
          [x0, z0],
        ];
  const [a, b, c, d] = bounds;
  const l = mix(a, d, 0.5),
    r = mix(b, c, 0.5);
  const q0 = [P(a[0], eave, a[1]), P(b[0], eave, b[1]), P(r[0], ridge, r[1]), P(l[0], ridge, l[1])];
  const q1 = [P(d[0], eave, d[1]), P(c[0], eave, c[1]), P(r[0], ridge, r[1]), P(l[0], ridge, l[1])];
  for (const [i, q] of [q0, q1].entries()) {
    up(out, 'clay', q, tint(terra, (i - 0.48) * 0.052 + (range.paint ?? 0)));
    if (tier > 1)
      for (const t of [0.17, 0.35, 0.53, 0.71, 0.89]) {
        const p = [
          mix(q[0], q[3], t),
          mix(q[1], q[2], t),
          mix(q[1], q[2], t + 0.013),
          mix(q[0], q[3], t + 0.013),
        ];
        up(
          out,
          'clay',
          p.map(([x, y, z]) => [x, y + 0.025, z]),
          tint(terra, i ? -0.021 : 0.033),
        );
      }
  }
  for (const [i, [p, q, mid]] of [
    [a, d, l],
    [c, b, r],
  ].entries()) {
    const left = range.skipEnd === i;
    if (left) continue;
    const f = F(p, q);
    tri(out, 'block', f.P(0, eave), f.P(f.length, eave), P(mid[0], ridge, mid[1]), cream);
  }
  const q = ring(bounds);
  for (const [i, p] of q.entries()) {
    const f = wallFace(p, q[(i + 1) % q.length]);
    const long = f.length > 16.8,
      skip =
        range.skipEnd !== undefined && f.normal.reduce((sum, x, j) => sum + x * axis[j], 0) > 0.98;
    if (skip) continue;
    const count = Math.floor(f.length / (tier === 1 ? 4.86 : 3.38));
    const windows =
      long && tier > 0 && range.clerestory
        ? Array.from({ length: count }, (_, i) => ({
            x: (f.length * (i + 0.5)) / count,
            width: 0.84,
            low: eave - 2.21,
            spring: eave - 1.21,
            rise: 0.47,
            depth: 0.21,
          }))
        : [];
    wallBand(out, tier, f, base, eave, windows, tint(cream, ((i % 3) - 1) * 0.018));
  }
}

function endsAndPorch(out, tier) {
  const e = s.east,
    f = F([e.u, e.south], [e.u, e.north]);
  const w = f.length,
    c = w * 0.5;
  const y0 = e.landing;
  const door = {
    x: c,
    width: 2.33,
    low: y0 + 0.04,
    spring: y0 + 2.83,
    rise: 0.92,
    depth: 0.458,
    door: true,
  };
  panel(out, 'foot', f, 0, w, s.bottom, y0, 0, foot);
  wallBand(out, tier, f, y0, 8.2, [door], cream);
  const windows = [
    { x: w * 0.27, width: 1.28, low: 9.49, spring: 14.12, rise: 1.1 },
    { x: w * 0.72, width: 1.28, low: 9.49, spring: 14.13, rise: 1.11 },
  ];
  wallBand(out, tier, f, 8.2, e.eave, windows, cream);
  tri(out, 'block', f.P(0, e.eave), f.P(w, e.eave), f.P(c, e.ridge), cream);
  if (tier > 0) {
    for (const [a, b] of [
      [0, c],
      [c, w],
    ]) {
      const k = a === 0 ? e.eave : e.ridge,
        j = b === w ? e.eave : e.ridge;
      quad4(
        out,
        'trim',
        f.P(a, k - 0.195, 0.067),
        f.P(b, j - 0.195, 0.067),
        f.P(b, j + 0.073, 0.067),
        f.P(a, k + 0.073, 0.067),
        light,
      );
    }
    const y = e.eave + 1.04,
      u = c;
    const detail = pointedArch(0.78, 0.64, 5).map(([a, b]) => [a + u, b + y + 1.62]);
    fan(
      out,
      'dark',
      [[u - 0.78, y], [u + 0.78, y], ...detail.toReversed()].map(([a, b]) => f.P(a, b, 0.028)),
      shade,
    );
    fbox(out, 'trim', f, u - 0.31, u + 0.28, y - 0.08, y + 0.21, -0.032, 0.2, foot);
    fbox(out, 'trim', f, u - 0.24, u + 0.26, y + 0.095, y + 1.22, -0.012, 0.14, light);
    fbox(out, 'trim', f, u - 0.11, u + 0.11, y + 1.17, y + 1.56, -0.008, 0.165, light);
    fbox(out, 'trim', f, c - 0.053, c + 0.05, e.ridge, e.ridge + 0.76, -0.026, 0.126, light);
    fbox(out, 'trim', f, c - 0.23, c + 0.24, e.ridge + 0.49, e.ridge + 0.58, -0.026, 0.12, light);
  }
  for (const [j, x] of [0.13, 0.872].entries()) {
    const u = w * x;
    fbox(out, 'trim', f, u - 0.28, u + 0.28, e.landing, 12.81, -0.24, 0.71, gray);
    fbox(
      out,
      'foot',
      f,
      u - 0.355,
      u + 0.355,
      e.landing - 0.4,
      e.landing + 0.48,
      -0.23,
      0.78,
      foot,
    );
    if (tier > 0)
      fan(
        out,
        'trim',
        [f.P(u - 0.36, 12.68, 0.714), f.P(u + 0.36, 12.68, 0.714), f.P(u, 13.48, 0.03)],
        light,
      );
  }
  for (let j = 0; j < 4; j++) {
    const b = e.u + e.steps * (1 - j / 4),
      a = b - e.steps / 4 - 0.026;
    const z = (e.north + e.south) / 2;
    prism(
      out,
      'foot',
      hull(a, b, z - 1.61, z + 1.69),
      e.toe - 0.36,
      e.toe + ((e.landing - e.toe) * (j + 1)) / 4,
      foot,
      { topSlot: 'trim', topColor: gray },
    );
  }
}

function towerBase(out, tier, t) {
  const q = ring(hull(t.u - t.square, t.u + t.square, t.v - t.square, t.v + t.square));
  for (const [i, p] of q.entries()) {
    const f = wallFace(p, q[(i + 1) % q.length]),
      color = tint(cream, ((i % 3) - 1) * 0.022),
      lo = t.base;
    panel(out, 'foot', f, 0, f.length, lo, 1.62, 0, foot);
    const windows = [
      {
        x: f.length * 0.5,
        width: t.west ? 1.4 : 0.92,
        low: 2.7,
        spring: 4.52,
        rise: 0.77,
        depth: 0.26,
      },
    ];
    if (tier > 0)
      windows.push({
        x: f.length * 0.5,
        width: t.west ? 1.32 : 1.15,
        low: t.squareTop - 4.33,
        spring: t.squareTop - 2.12,
        rise: 0.92,
        depth: 0.3,
      });
    wallBand(
      out,
      tier,
      f,
      1.62,
      tier > 0 ? t.squareTop - 4.61 : t.squareTop,
      windows.slice(0, 1),
      color,
    );
    if (tier > 0) wallBand(out, tier, f, t.squareTop - 4.61, t.squareTop, windows.slice(1), color);
    if (tier > 0) {
      fbox(
        out,
        'trim',
        f,
        0,
        f.length,
        t.squareTop - 0.231,
        t.squareTop - 0.114,
        -0.06,
        0.058,
        light,
      );
      fbox(out, 'foot', f, 0.024, f.length - 0.025, 1.63, 1.78, -0.03, 0.061, gray);
    }
  }
  prism(
    out,
    'block',
    hull(t.u - t.square, t.u + t.square, t.v - t.square, t.v + t.square),
    t.squareTop - 0.127,
    t.squareTop,
    cream,
    { topSlot: 'trim', topColor: gray },
  );
}

function towerCrown(out, tier, t) {
  const mod = tier === 0 ? 8 : tier === 1 ? 8 : tier === 2 ? 16 : 24;
  const capPoint = (a, y, r) => P(t.u + r * Math.cos(a), y, t.v + r * Math.sin(a));
  const sample = (r, y, n = mod) =>
    Array.from({ length: n }, (_, i) => capPoint((TAU * i) / n + Math.PI / 8, y, r));
  if (!t.west) {
    const oct = sample(t.radius, t.squareTop, 8);
    for (const [i, [x, , z]] of oct.entries()) {
      const [a, , b] = oct[(i + 1) % oct.length],
        f = wallFace([a, b], [x, z]);
      const mid = f.length * 0.5,
        lo = t.squareTop;
      const y = t.squareTop + 4.31;
      if (tier === 0 || (tier === 1 && i % 2 === 1)) {
        panel(out, 'block', f, 0, f.length, lo, t.masonry, 0, cream);
        if (tier === 0 && i % 2 === 0)
          panel(
            out,
            'dark',
            f,
            mid - 0.25,
            mid + 0.25,
            lo + 0.68,
            y - 0.74,
            0.005,
            tint(glass, -0.056),
          );
        continue;
      }
      wallBand(
        out,
        tier,
        f,
        lo,
        y,
        [{ x: mid, width: 0.59, low: lo + 0.66, spring: lo + 2.88, rise: 0.62 }],
        cream,
      );
      wallBand(
        out,
        tier,
        f,
        y,
        t.masonry,
        [{ x: mid, width: 0.57, low: y + 0.71, spring: t.masonry - 1.91, rise: 0.69 }],
        cream,
      );
      if (tier > 0) fbox(out, 'trim', f, 0, f.length, y - 0.163, y + 0.072, -0.035, 0.082, light);
    }
  }
  const bands = t.west
    ? [
        [t.masonry, t.radius * 1.42],
        [t.masonry + 2.42, t.radius * 0.88],
        [t.masonry + 3.06, t.radius * 0.87],
        [t.masonry + 5.08, t.radius * 0.64],
        [t.masonry + 5.96, t.radius * 0.73],
        [t.masonry + 7.43, t.radius * 0.79],
        [t.masonry + 9.35, t.radius * 0.51],
        [t.masonry + 10.74, t.radius * 0.36],
        [t.masonry + 12.06, t.radius * 0.11],
        [t.masonry + 12.44, t.radius * 0.016],
      ]
    : [
        [t.masonry, t.radius * 1.08],
        [t.masonry + 0.62, t.radius * 1.085],
        [t.masonry + 1.38, t.radius * 0.88],
        [t.masonry + 2.42, t.radius * 0.71],
        [t.masonry + 3.05, t.radius * 0.685],
        [t.masonry + 4.52, t.radius * 0.61],
        [t.masonry + 7.89, t.radius * 0.55],
        [t.masonry + 9.22, t.radius * 0.46],
        [t.masonry + 10.32, t.radius * 0.39],
        [t.masonry + 11.59, t.radius * 0.06],
        [t.masonry + 11.91, t.radius * 0.02],
      ];
  const selected =
    tier === 0 ? bands.filter((_, i) => i % 2 === 0 || i === bands.length - 1) : bands;
  fan(out, 'slate', sample(selected[0][1], t.masonry), tint(roof, -0.061));
  for (const [j, [y, r]] of selected.slice(0, -1).entries()) {
    const [h, z] = selected[j + 1],
      a = sample(r, y),
      b = sample(z, h);
    const color = tint(roof, ((j % 3) - 1) * 0.032);
    for (const [i, p] of a.entries()) {
      const k = (i + 1) % a.length;
      quad4(out, 'slate', a[k], p, b[i], b[k], color);
    }
  }
  const [cap, r] = bands.at(-1),
    end = P(t.u, cap + 0.74, t.v);
  const q = sample(Math.max(r, 0.071), cap, 6);
  for (const [i, p] of q.entries()) tri(out, 'dark', q[(i + 1) % q.length], p, end, rgb('a08a55'));
  if (tier > 1) {
    for (const [i, y] of (t.west
      ? [t.masonry + 4.28, t.masonry + 7.15]
      : [t.masonry + 4.54, t.masonry + 7.08]
    ).entries()) {
      const n = 8,
        rr = t.radius * (i === 0 ? 0.661 : 0.568),
        q = sample(rr, y, n);
      for (const [j, [x, , z]] of q.entries()) {
        const [a, , b] = q[(j + 1) % q.length],
          f = wallFace([a, b], [x, z]),
          u = f.length * 0.5;
        if (f.length > 0.49) panel(out, 'dark', f, u - 0.153, u + 0.155, y, y + 1.45, 0.007, pitch);
      }
    }
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  envelope(out, tier);
  for (const r of s.roofs) tiledRoof(out, tier, r);
  endsAndPorch(out, tier);
  for (const t of s.towers) {
    towerBase(out, tier, t);
    towerCrown(out, tier, t);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
