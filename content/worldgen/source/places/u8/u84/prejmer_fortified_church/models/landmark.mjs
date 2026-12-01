import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  foundation: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.91 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
};
const {
  axis,
  front,
  shape: { nave, wings, tower },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const ivory = rgb('e5dcc9'),
  warm = rgb('d1be9f'),
  chalk = rgb('ccc2ac'),
  stone = rgb('b7ab93'),
  darkWood = rgb('57473a'),
  tile = rgb('9b634e'),
  tileShade = rgb('83503f'),
  iron = rgb('4f493e'),
  dark = rgb('4b4840'),
  dial = rgb('3b565a'),
  brass = rgb('c1a877'),
  glass = rgb('454c4c');
const tint = (r, v) => r.map((x) => Math.max(0, Math.min(1, x + v)));
const extrudeRing = (out, s, p, a, b, c, o) => extrude(out, s, outwardRing(p.map(X)), a, b, c, o);
const box = (out, s, l, r, b, f, y0, y1, c, o) =>
  extrudeRing(
    out,
    s,
    [
      [l, b],
      [r, b],
      [r, f],
      [l, f],
    ],
    y0,
    y1,
    c,
    o,
  );
const roofPoly = (out, points, c) => {
  const p = points.map((q) => P(...q));
  if (
    p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[2] - a[2] * b[0];
    }, 0) > 0
  )
    p.reverse();
  if (p.length === 3) tri(out, 'tile', ...p, c);
  else quad4(out, 'tile', ...p, c);
};
const ring = (x, z, r, s = 8) =>
  Array.from({ length: s }, (_, i) => {
    const a = (i / s) * Math.PI * 2 + Math.PI / 8;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const mix = (a, b, t) => a + (b - a) * t;

function cell(out, tier) {
  const { l, r, b, f, base, sill, eaves, ridge } = nave;
  box(out, 'foundation', l - 0.031, r + 0.031, b - 0.039, f + 0.037, base, sill, stone);
  box(out, 'wall', l, r, b, f, sill - 0.019, eaves, ivory, { top: false });
  if (tier > 0)
    box(
      out,
      'limestone',
      l - 0.066,
      r + 0.068,
      b - 0.061,
      f + 0.066,
      sill - 0.05,
      sill + 0.084,
      chalk,
      { top: false },
    );
  gableRoof(out, 'tile', X([(l + r) * 0.5, b]), X([(l + r) * 0.5, f]), r - l, eaves, ridge, tile, {
    overhang: 0.227,
    endSlot: 'wall',
    endColor: ivory,
  });
  if (tier > 0)
    beam(
      out,
      'tile',
      P((l + r) * 0.5, ridge + 0.046, b - 0.219),
      P((l + r) * 0.5, ridge + 0.046, f + 0.218),
      0.126,
      0.128,
      tileShade,
    );
  const west = F([r, f], [l, f]);
  const cx = west.length * 0.515;
  opening(out, west, cx, sill + 0.021, 1.677, 2.818, {
    head: 'tudor',
    rise: 0.546,
    glassSlot: 'wood',
    glass: darkWood,
    frameSlot: 'limestone',
    frame: chalk,
    frameWidth: tier === 0 ? 0.166 : 0.241,
    frameDepth: 0.219,
    sill: false,
    mullions: tier > 1 ? 2 : 0,
    mullionColor: darkWood,
  });
  for (const [y, d] of [
    [sill, 0.163],
    [sill - 0.116, 0.259],
    [sill - 0.219, 0.359],
    [-0.019, 0.599],
  ])
    fbox(out, 'limestone', west, cx - 1.189, cx + 1.189, base, y, -0.052, d, stone);
  if (tier > 0) {
    flower(out, west, cx, 5.682, 0.704, tier);
    for (const f0 of [F([l, f], [l, b]), F([r, b], [r, f])]) {
      for (const t of [0.31, 0.55, 0.787]) {
        const u = f0.length * t;
        lancet(out, f0, u, 3.15, 0.906, 2.768, tier);
      }
    }
  }
}

function hip(out, w, tier) {
  const { ring, eaves, ridge, start, hip, name } = w;
  const ref = [...ring].reduce(
    (a, t) => [a[0] + t[0] / ring.length, a[1] + t[1] / ring.length],
    [0, 0],
  );
  const lower = ring.map(([u, v]) => {
    const d = Math.hypot(u - ref[0], v - ref[1]);
    return [u + ((u - ref[0]) * 0.143) / d, eaves - 0.126, v + ((v - ref[1]) * 0.143) / d];
  });
  extrudeRing(out, 'foundation', ring, nave.base, nave.sill, stone);
  extrudeRing(out, 'wall', ring, nave.sill - 0.023, eaves, ivory);
  const a = (ring.length - 4) / 2,
    b = ring.length - 1 - a;
  const R0 = [start[0], ridge + 0.017, start[1]],
    R1 = [hip[0], ridge - 0.213, hip[1]];
  for (const [first, last, reverse] of [
    [0, a, false],
    [b, ring.length - 1, true],
  ]) {
    const len = last - first;
    for (let j = 0; j < len; j++) {
      const s = reverse ? 1 - j / len : j / len,
        t = reverse ? 1 - (j + 1) / len : (j + 1) / len;
      const rid = (k) => R0.map((p, i) => mix(p, R1[i], k));
      roofPoly(
        out,
        [lower[first + j], lower[first + j + 1], rid(t), rid(s)],
        tint(tile, reverse ? -0.025 : 0.012),
      );
    }
  }
  for (let j = a; j < b; j++)
    roofPoly(out, [lower[j], lower[j + 1], R1], tint(tile, (j - a) * 0.014 - 0.035));
  tri(out, 'wall', P(...lower.at(-1)), P(...lower[0]), P(...R0), ivory);
  if (tier > 0)
    beam(
      out,
      'tile',
      P(R0[0], R0[1] + 0.052, R0[2]),
      P(R1[0], R1[1] + 0.052, R1[2]),
      0.113,
      0.126,
      tileShade,
    );
  if (tier > 1) {
    const x = P(...R1),
      y = [x[0], x[1] + 0.973, x[2]];
    beam(out, 'iron', x, y, 0.059, 0.063, iron);
    beam(
      out,
      'iron',
      [y[0] - 0.258, y[1] - 0.29, y[2]],
      [y[0] + 0.258, y[1] - 0.29, y[2]],
      0.058,
      0.063,
      iron,
    );
  }
  for (let j = a; j < b; j++) {
    const f = F(ring[j], ring[j + 1]),
      c = f.length * 0.48;
    if (name === 'choir' || j !== a + 1) {
      const w = j === a + 1 ? 0.891 : 0.743;
      if (tier > 0) lancet(out, f, c, 2.204, w, 3.454, tier);
    }
    if (tier > 0) flower(out, f, c, 6.518, 0.585, tier);
    if (j !== a + 1) buttress(out, f, 0.322, tier);
    if (tier > 1) weathering(out, f);
  }
  if (tier > 1)
    for (const j of [a - 1, b]) {
      const f = F(ring[j], ring[j + 1]);
      const c = f.length * 0.53;
      flower(out, f, c, 6.264, 0.549, tier);
    }
}

function weathering(out, f) {
  const patches = [
    { u: 0.27, y: 0.794, w: 0.29, h: 0.583 },
    { u: 0.736, y: 0.627, w: 0.414, h: 0.337 },
    { u: 0.815, y: 2.404, w: 0.217, h: 0.353 },
  ];
  for (const { u, y, w, h } of patches) {
    const c = f.length * u;
    const p = [
      [c - w, y],
      [c + w * 0.68, y - h * 0.093],
      [c + w, y + h * 0.62],
      [c - w * 0.21, y + h],
      [c - w * 0.75, y + h * 0.519],
    ];
    fan(
      out,
      'limestone',
      p.map(([x, y]) => f.P(x, y, 0.006)),
      tint(warm, -0.096),
    );
  }
}

function lancet(out, f, u, b, w, h, tier) {
  opening(out, f, u, b, w, h, {
    head: 'pointed',
    rise: w * 0.678,
    glass,
    glassSlot: 'glass',
    frameSlot: 'limestone',
    frame: warm,
    frameWidth: tier === 1 ? 0.149 : 0.211,
    frameDepth: 0.128,
    sill: false,
    mullions: tier > 1 ? 1 : 0,
    mullionColor: chalk,
  });
  if (tier > 1) {
    const spring = b + h - w * 0.678;
    for (const s of [-1, 1])
      beam(
        out,
        'limestone',
        f.P(u + w * 0.335 * s, spring + 0.011, 0.131),
        f.P(u, spring + w * 0.412, 0.142),
        0.044,
        0.06,
        chalk,
      );
  }
}

function flower(out, f, u, y, r, tier) {
  const n = [8, 12, 20, 28][tier];
  const point = (i, r, d) =>
    f.P(u + r * Math.cos((i * 2 * Math.PI) / n), y + r * Math.sin((i * 2 * Math.PI) / n), d);
  const bg = Array.from({ length: n }, (_, i) => point(i, r + 0.066, 0.055));
  fan(out, 'limestone', bg, warm);
  const outer = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const nearestCardinal = Math.round(a / (Math.PI * 0.5)) * Math.PI * 0.5;
    const perpendicular = 0.48 * Math.sin(a - nearestCardinal);
    const m =
      0.48 * Math.cos(a - nearestCardinal) + Math.sqrt(0.44 * 0.44 - perpendicular * perpendicular);
    return point(i, r * m, 0.071);
  });
  const center = f.P(u, y, 0.071);
  for (let i = 0; i < n; i++) tri(out, 'glass', center, outer[i], outer[(i + 1) % n], dark);
  if (tier > 1) {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(
        out,
        'limestone',
        point(i, r - 0.029, 0.093),
        point(j, r - 0.029, 0.093),
        point(j, r + 0.077, 0.09),
        point(i, r + 0.077, 0.09),
        chalk,
      );
    }
  }
}

function buttress(out, f, u, tier) {
  const y0 = nave.sill - 0.192;
  const bands =
    tier === 0
      ? [
          [y0, 0.48, 0.271],
          [5.758, 0.366, 0.123],
        ]
      : [
          [y0, 0.52, 0.325],
          [y0 + 0.44, 0.52, 0.325],
          [1.186, 0.431, 0.252],
          [3.613, 0.418, 0.208],
          [4.14, 0.411, 0.157],
          [5.812, 0.363, 0.032],
        ];
  const p = ([y, w, d]) => [
    f.P(u - w * 0.5, y, -0.039),
    f.P(u + w * 0.5, y, -0.039),
    f.P(u + w * 0.5, y, d),
    f.P(u - w * 0.5, y, d),
  ];
  for (let i = 1; i < bands.length; i++) {
    const a = p(bands[i - 1]),
      b = p(bands[i]);
    for (let j = 1; j < 4; j++)
      quad4(out, 'limestone', a[(j + 1) % 4], a[j], b[j], b[(j + 1) % 4], chalk);
    if (i === bands.length - 1) quad4(out, 'limestone', ...b, chalk);
  }
}

function clockFace(out, f, tier) {
  const u = f.length * 0.5,
    y = tower.upper - 1.181,
    r = 0.646,
    n = [12, 18, 26, 34][tier];
  const disc = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return f.P(u + r * Math.cos(a), y + r * Math.sin(a), 0.041);
  });
  fan(out, 'glass', disc, dial);
  if (tier > 0) {
    for (const [a, l, w] of [
      [2.321, 0.355, 0.037],
      [0.508, 0.456, 0.027],
    ])
      beam(
        out,
        'iron',
        f.P(u, y, 0.058),
        f.P(u + l * Math.cos(a), y + l * Math.sin(a), 0.068),
        w,
        w,
        brass,
      );
  }
  if (tier > 1)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        c = Math.cos(a),
        s = Math.sin(a);
      beam(
        out,
        'iron',
        f.P(u + 0.503 * c, y + 0.503 * s, 0.066),
        f.P(u + 0.58 * c, y + 0.58 * s, 0.069),
        0.021,
        0.022,
        brass,
      );
    }
}

function belfry(out, tier) {
  const { u, v, radius: r, lower, shoulder, upper, gallery, eave, peak } = tower;
  const sc = r - 0.119;
  const lowerRing = ring(u, v, r);
  const belfryRing = ring(u, v, sc);
  extrudeRing(out, 'wall', lowerRing, lower - 0.567, shoulder, ivory);
  extrudeRing(out, 'limestone', ring(u, v, r + 0.071), shoulder - 0.217, shoulder - 0.101, warm);
  extrudeRing(out, 'wall', belfryRing, shoulder - 0.025, upper, ivory);
  extrudeRing(out, 'limestone', ring(u, v, r), upper - 0.161, upper + 0.034, chalk);
  const galleryRing = ring(u, v, r + 0.111);
  extrudeRing(out, 'wood', galleryRing, upper, gallery + 0.039, darkWood, { bottom: true });
  extrudeRing(out, 'wood', ring(u, v, r - 0.363), gallery - 0.034, eave - 0.086, darkWood);
  for (let i = 0; i < galleryRing.length; i++) {
    const a = galleryRing[i],
      b = galleryRing[(i + 1) % galleryRing.length],
      f = F(a, b);
    const n = [2, 3, 4, 5][tier];
    for (let k = 0; k < n; k++) {
      const s = (f.length * (k + 0.068)) / n;
      beam(
        out,
        'wood',
        f.P(s, gallery - 0.033, 0.019),
        f.P(s, eave - 0.151, 0.021),
        0.113,
        0.164,
        darkWood,
      );
      if (tier > 0)
        beam(
          out,
          'wood',
          f.P(s, gallery + 0.052, 0.031),
          f.P(s + 0.191, eave - 0.168, 0.022),
          0.088,
          0.099,
          darkWood,
        );
    }
    const q = F(belfryRing[i], belfryRing[(i + 1) % belfryRing.length]);
    if (i % 2 === 1) clockFace(out, q, tier);
    else if (tier > 0)
      opening(out, q, q.length * 0.5, upper - 2.267, 0.581, 0.941, {
        head: 'round',
        glass: dark,
        frame: chalk,
        frameSlot: 'limestone',
        frameWidth: 0.088,
        frameDepth: 0.063,
        sill: false,
      });
    if (tier > 0 && i % 2 === 0) {
      const k = F(lowerRing[i], lowerRing[(i + 1) % lowerRing.length]);
      flower(out, k, k.length * 0.52, shoulder - 1.405, 0.463, tier);
    }
  }
  const coords = ring(u, v, r + 0.281);
  const ridge = ring(u + 0.033, v - 0.061, 1.835);
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    roofPoly(
      out,
      [
        [coords[i][0], eave, coords[i][1]],
        [coords[j][0], eave, coords[j][1]],
        [ridge[j][0], eave + 2.103, ridge[j][1]],
        [ridge[i][0], eave + 2.103, ridge[i][1]],
      ],
      tint(tile, (i % 3) * 0.021),
    );
    roofPoly(
      out,
      [
        [ridge[i][0], eave + 2.103, ridge[i][1]],
        [ridge[j][0], eave + 2.103, ridge[j][1]],
        [u + 0.071, peak, v - 0.025],
      ],
      tileShade,
    );
  }
  const joist = ring(u, v, r + 0.239);
  extrudeRing(out, 'wood', joist, eave - 0.222, eave + 0.024, darkWood, {
    top: false,
    bottom: true,
  });
  const top = [u + 0.071, v - 0.025];
  const fil = [
    [peak - 0.092, 0.05, 0.05],
    [peak + 0.139, 0.071, 0.071],
    [peak + 0.27, 0.133, 0.133],
    [peak + 0.41, 0.128, 0.128],
    [peak + 0.677, 0, 0],
  ];
  lathe(out, 'iron', X(top), fil, tier > 1 ? 9 : 6, iron);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  cell(out, tier);
  for (const w of wings) hip(out, w, tier);
  belfry(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
