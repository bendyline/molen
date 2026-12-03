import {
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  exposed: surface('wall', 'stone_limestone_weathered', 0.97),
};

const { east, south } = site.axes;
const { width, length, deck, base } = site;
const c = palette({
  pale: 'd8d1bd',
  limestone: 'bcb7a8',
  ashlar: 'b1ada0',
  damp: 'a5a198',
  gray: '99958e',
  paleBase: 'e1d7bf',
  floor: 'bcb09a',
  chalk: 'cbc5b6',
});
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const point = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];

function fraction(seed, lane) {
  const n = Math.imul(seed + 333, 19341001) ^ Math.imul(lane + 17, 96313);
  return (Math.imul(n ^ (n >>> 12), 2136349967) >>> 0) / 4294967295;
}

function rectangularRing(x, y, z, w, d) {
  return [
    [x - w / 2, y, z - d / 2],
    [x - w / 2, y, z + d / 2],
    [x + w / 2, y, z + d / 2],
    [x + w / 2, y, z - d / 2],
  ];
}

function stone(out, detail, { x, z, w, d, bottom, top, finish, color, yaw = 0, seed = 0 }) {
  const angle = yaw + (detail ? (fraction(seed, 14) - 0.5) * 0.032 : 0);
  const cos = Math.cos(angle),
    sin = Math.sin(angle);
  const profile = (y, scale, rough) => {
    const bevel = Math.min(w, d, 0.58) * 0.15;
    const ring = detail
      ? chamferedRectangle(0, y, 0, w * scale, d * scale, bevel)
      : rectangularRing(0, y, 0, w * scale, d * scale);
    return ring.map(([a, b, e], i) =>
      point([
        x + a * cos - e * sin,
        b + (rough ? (fraction(seed, i + 31) - 0.5) * 0.07 : 0),
        z + a * sin + e * cos,
      ]),
    );
  };
  loft(out, finish, [profile(bottom, 1, false), profile(top, detail ? 0.98 : 1, detail)], color);
}

function stepCourse(out, tier, w, d, low, high, course) {
  const shade = tint(c.ashlar, c.damp, course < 2 ? 0.65 : 0.26);
  const coreInset = tier === 0 ? 0.024 : 0.28;
  stone(out, false, {
    x: 0,
    z: 0,
    w: w - coreInset,
    d: d - coreInset,
    bottom: low - (course === 0 ? 0 : 0.031),
    top: high - 0.016,
    finish: 'exposed',
    color: shade,
  });
  if (tier === 0) return;
  const finish = course === 0 ? 'exposed' : 'dressed';
  for (let i = 0; i < 4; i++) {
    const xSide = i % 2 === 0,
      sign = i < 2 ? -1 : 1;
    const run = xSide ? w - 0.45 : d - 0.45;
    const n = Math.ceil(run / (tier === 1 ? 4.95 : tier === 2 ? 1.92 : 1.52));
    const edge = (j) =>
      (j === 0 || j === n ? j : j + (fraction(j + course * 83 + i * 19, 3) - 0.5) * 0.4) / n;
    for (let j = 0; j < n; j++) {
      const start = edge(j),
        end = edge(j + 1),
        p = run * ((start + end) / 2 - 0.5);
      const s = 131 + course * 41 + i * 137 + j * 31;
      const face = tint(course === 0 ? c.damp : c.limestone, c.chalk, fraction(s, 6) * 0.59);
      stone(out, tier === 3, {
        x: xSide ? p : sign * (w / 2 - 0.2),
        z: xSide ? sign * (d / 2 - 0.2) : p,
        w: xSide ? (end - start) * run - 0.025 : 0.4,
        d: xSide ? 0.4 : (end - start) * run - 0.025,
        bottom: low + 0.015,
        top: high + (fraction(s, 54) - 0.5) * 0.025,
        finish,
        color: face,
        seed: s,
      });
    }
  }
  for (const [i, x, z] of [
    [0, -1, -1],
    [1, -1, 1],
    [2, 1, -1],
    [3, 1, 1],
  ]) {
    stone(out, tier === 3, {
      x: x * (w / 2 - 0.205),
      z: z * (d / 2 - 0.205),
      w: 0.41,
      d: 0.41,
      bottom: low + 0.014,
      top: high - 0.008,
      finish,
      color: shade,
      seed: course * 77 + i + 19,
    });
  }
}

function platform(out, tier) {
  const run = [base, deck - 0.89, deck - 0.6, deck - 0.3, deck];
  for (let i = 0; i < run.length - 1; i++) {
    const inset = i * 0.37;
    stepCourse(out, tier, width - 2 * inset, length - 2 * inset, run[i], run[i + 1], i);
  }
  if (tier === 0) return;
  const bedW = width - 2.35,
    bedD = length - 2.38;
  const rows = tier === 1 ? 4 : 7;
  for (let i = 0; i < rows; i++) {
    const n = tier > 1 ? 3 + (i % 2) : 2;
    for (let j = 0; j < n; j++) {
      const k = 241 + i * 29 + j * 17;
      stone(out, tier === 3, {
        x: bedW * ((j + 0.5) / n - 0.5),
        z: bedD * ((i + 0.5) / rows - 0.5),
        w: bedW / n - 0.027,
        d: bedD / rows - 0.028,
        bottom: deck - 0.05,
        top: deck + 0.018 + fraction(k, 23) * 0.018,
        finish: 'dressed',
        color: tint(c.floor, c.limestone, fraction(k, 19) * 0.83),
        seed: k,
      });
    }
  }
}

const cella = [
  {
    section: [
      [-4.24, -10.52, 2.1],
      [-2.15, -10.6, 2.29],
      [0.75, -10.6, 2.37],
      [3.77, -10.55, 2.02],
    ],
    width: 0.98,
  },
  {
    section: [
      [-4.24, -10.47, 2.06],
      [-4.28, -7.2, 1.83],
      [-4.26, -4.3, 1.59],
      [-4.29, -1.4, 1.22],
      [-4.31, 2.2, 0.81],
      [-4.31, 4.6, 0.51],
    ],
    width: 1.02,
  },
  {
    section: [
      [-4.33, 5.03, 0.35],
      [-4.4, 8.12, 0.52],
      [-4.33, 9.02, 0.34],
    ],
    width: 0.91,
  },
  {
    section: [
      [3.82, -10.5, 1.94],
      [3.85, -7.96, 1.71],
      [3.86, -4.37, 1.3],
      [3.79, -2.05, 0.93],
      [3.78, 0.02, 0.7],
    ],
    width: 1.03,
  },
  {
    section: [
      [3.8, 0.35, 0.56],
      [3.83, 4.12, 0.51],
      [3.9, 8.52, 0.38],
    ],
    width: 0.86,
  },
  {
    section: [
      [-4.27, 8.73, 0.37],
      [-2.43, 8.7, 0.35],
      [-1.77, 8.71, 0.35],
    ],
    width: 0.74,
  },
  {
    section: [
      [1.95, 8.75, 0.22],
      [3.0, 8.74, 0.27],
      [3.87, 8.73, 0.32],
    ],
    width: 0.74,
  },
];

function wall(out, tier, a, b, d, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    run = Math.hypot(dx, dz),
    yaw = Math.atan2(dz, dx);
  const mid = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const H = (a[2] + b[2]) / 2;
  const core = tint(c.damp, c.ashlar, 0.6);
  stone(out, false, {
    ...mid(0.5),
    w: run + 0.018,
    d: tier === 0 ? d : d * 0.87,
    bottom: deck - 0.06,
    top: deck + (tier === 0 ? H : H * 0.7),
    finish: 'exposed',
    color: core,
    yaw,
  });
  if (tier === 0) return;
  const rows = tier === 1 ? 1 : Math.max(1, Math.round(H / 0.42));
  const n = Math.ceil(run / (tier === 1 ? 1.82 : tier === 2 ? 1.36 : 1.1));
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < n; j++) {
      const s = seed * 17 + i * 47 + j * 19;
      const edge = (k) =>
        (k === 0 || k === n
          ? k
          : k + (i % 2 ? 0.21 : -0.15) + (fraction(k + seed, i) - 0.5) * 0.23) / n;
      const l = edge(j),
        r = edge(j + 1),
        t = (l + r) / 2,
        h = mix(a[2], b[2], t);
      const low = tier === 1 ? h * 0.58 : (h * i) / rows - 0.013;
      const top = (h * (i + 1)) / rows + (i === rows - 1 ? (fraction(s, 69) - 0.5) * 0.16 : 0);
      const role = fraction(s, 52) > 0.17 ? 'dressed' : 'exposed';
      const color = tint(role === 'dressed' ? c.ashlar : c.chalk, c.pale, fraction(s, 38) * 0.4);
      stone(out, tier > 1, {
        ...mid(t),
        w: (r - l) * run - 0.022,
        d: d * (0.94 + fraction(s, 31) * 0.09),
        bottom: deck + low,
        top: deck + Math.max(low + 0.05, top - 0.024),
        finish: role,
        color,
        seed: s,
        yaw,
      });
    }
}

function cellaWalls(out, tier) {
  for (const [i, { section, width }] of cella.entries()) {
    const points =
      tier === 0 ? section.filter((_, j) => j % 2 === 0 || j === section.length - 1) : section;
    for (const [j, b] of points.slice(1).entries())
      wall(out, tier, points[j], b, width, i * 37 + j * 19 + 11);
  }
}

function roundStack(out, finish, x, z, profile, count, color) {
  loft(
    out,
    finish,
    profile.map(([y, r]) => radialRing(y, r, r, count, [x, z]).map(point)),
    color,
  );
}

function baseProfile(out, tier, x, z, r, restored, seed) {
  const baseTone = restored ? c.paleBase : tint(c.ashlar, c.pale, 0.51);
  const finish = restored ? 'dressed' : 'exposed';
  stone(out, tier > 1, {
    x,
    z,
    w: r * 2.57,
    d: r * 2.53,
    bottom: deck + 0.008,
    top: deck + 0.163,
    finish,
    color: baseTone,
    seed,
  });
  const lower = deck + 0.163;
  const s =
    tier === 0
      ? [
          [-0.008, 1.19],
          [0.2, 1.01],
        ]
      : tier === 1
        ? [
            [-0.008, 1.23],
            [0.05, 1.29],
            [0.12, 1.06],
            [0.208, 1.05],
          ]
        : [
            [-0.008, 1.23],
            [0.035, 1.29],
            [0.078, 1.22],
            [0.107, 1.07],
            [0.141, 1.04],
            [0.177, 1.11],
            [0.208, 1.05],
          ];
  roundStack(
    out,
    finish,
    x,
    z,
    s.map(([dy, rad]) => [lower + dy, r * rad]),
    [8, 12, 18, 26][tier],
    baseTone,
  );
  return lower + (tier === 0 ? 0.2 : 0.208);
}

function drumBody(out, tier, x, z, low, high, r, height, seed, top) {
  const N = [10, 14, 48, 96][tier];
  const scallop = tier >= 2 ? (tier === 2 ? [1, 0.934] : [1, 0.971, 0.918, 0.971]) : [1];
  const p = (y, i) => {
    const angle = (-i / N) * Math.PI * 2;
    const rad = r * (1 - (y / height) * 0.092) * scallop[i % scallop.length];
    const chipped = top && tier >= 2 && y === high ? (fraction(seed, i + 61) - 0.53) * 0.073 : 0;
    return point([x + Math.cos(angle) * rad, low.base + y + chipped, z + Math.sin(angle) * rad]);
  };
  const tiers = [low.metres, high];
  const shade = tint(c.gray, c.limestone, 0.19 + 0.6 * fraction(seed, 29));
  const rings = tiers.map((h) => Array.from({ length: N }, (_, i) => p(h, i)));
  loft(out, 'dressed', rings, shade, { cap: false });
  if (!top) return;
  const ring = rings[1];
  const center = point([x, low.base + high - 0.013, z]);
  for (let i = 0; i < N; i++) {
    const face = [center, ring[i], ring[(i + 1) % N]];
    out.addTriangle(
      'dressed',
      'palette:#ffffff',
      face,
      normalFor(...face),
      face.map(([x, , z]) => [x, z]),
      shade,
    );
  }
}

function columns(out, tier) {
  for (const [i, [x, z, h, r, drums]] of site.survivingColumns.entries()) {
    const lower = baseProfile(out, tier, x, z, r, i < 2, 89 + i * 13);
    const height = h - (lower - deck),
      count = tier === 0 ? 1 : tier === 1 ? Math.ceil(drums * 0.55) : drums;
    const edge = (j) =>
      (height * (j === 0 || j === count ? j : j + (fraction(i * 39 + j, 7) - 0.5) * 0.31)) / count;
    if (tier > 0) {
      roundStack(
        out,
        'exposed',
        x,
        z,
        [
          [lower - 0.013, r * 0.89],
          [lower + height - 0.034, r * 0.8],
        ],
        tier === 1 ? 10 : 18,
        tint(c.gray, c.damp, 0.42),
      );
    }
    for (let j = 0; j < count; j++) {
      const join = tier === 0 ? 0 : 0.009;
      drumBody(
        out,
        tier,
        x,
        z,
        { base: lower, metres: edge(j) },
        edge(j + 1) - join,
        r,
        height,
        i * 191 + j * 89 + 47,
        j === count - 1,
      );
    }
  }
  const bays = [1.96, 4.61, 6.44];
  for (const [i, x] of bays.entries()) {
    baseProfile(out, Math.min(tier, 2), x, site.front, 0.42, i === 0, 883 + i * 61);
  }
}

function fragments(out, tier) {
  if (tier === 0) return;
  const x = 6.02,
    p = [
      [-x, -10.7, 0.27, 0.35],
      [-x, -5.22, 0.45, 0.48],
      [-x, -0.43, 0.22, 0.37],
      [-x, 5.74, 0.34, 0.43],
      [-x, 10.4, 0.21, 0.38],
      [x, -10.4, 0.24, 0.36],
      [x, -7.56, 0.34, 0.43],
      [x, -3.42, 0.19, 0.37],
      [x, 3.67, 0.27, 0.34],
      [x, 8.34, 0.22, 0.32],
      [-4.91, 11.75, 0.36, 0.43],
      [-2.29, 11.94, 0.19, 0.34],
      [2.65, 11.94, 0.19, 0.38],
      [5.1, 11.83, 0.24, 0.44],
      [-2.05, -11.34, 0.56, 0.26],
      [2.85, -11.15, 0.65, 0.28],
      [2.25, 7.68, 0.38, 0.37],
    ];
  for (const [i, [x, z, h, r]] of p.entries()) {
    if (tier === 1 && i % 2) continue;
    const k = 719 + i * 127,
      color = tint(c.ashlar, c.chalk, fraction(k, 19));
    stone(out, tier === 3, {
      x,
      z,
      w: r * 2.05,
      d: r * 2.05,
      bottom: deck + 0.02,
      top: deck + 0.12,
      finish: 'dressed',
      color,
      seed: k,
    });
    roundStack(
      out,
      'exposed',
      x,
      z,
      [
        [deck + 0.105, r],
        [deck + h, r * (0.85 + fraction(k, 31) * 0.15)],
      ],
      tier === 3 ? 12 : 8,
      color,
    );
  }
  if (tier < 2) return;
  for (const [i, [x, z]] of [
    [-3.03, 2.66],
    [-2.62, 2.91],
    [3.15, -1.41],
    [2.94, -1.05],
    [-4.96, 3.85],
    [-5.28, 4.11],
    [4.75, 7.3],
    [4.79, 7.65],
    [2.72, 8.87],
    [1.73, 9.21],
    [-5.75, 10.2],
    [4.5, 11.07],
  ].entries()) {
    const k = 1301 + i * 47,
      w = 0.3 + fraction(k, 13) * 0.32;
    stone(out, tier === 3, {
      x,
      z,
      w,
      d: w * 0.73,
      bottom: deck + 0.025,
      top: deck + 0.15 + fraction(k, 61) * 0.2,
      finish: 'dressed',
      color: tint(c.ashlar, c.pale, fraction(k, 22)),
      seed: k,
      yaw: fraction(k, 71),
    });
  }
}

function build(out, tier) {
  platform(out, tier);
  cellaWalls(out, tier);
  columns(out, tier);
  fragments(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
