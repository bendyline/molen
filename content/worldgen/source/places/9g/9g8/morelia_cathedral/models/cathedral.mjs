import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  cantera: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  carving: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  azulejo: { slot: 'roof', graph: 'tile_glazed', roughness: 0.7 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.72 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.77 },
};
const [
  rose,
  peach,
  cream,
  moulding,
  darkStone,
  brick,
  terracotta,
  indigo,
  pearl,
  deep,
  bronze,
  oak,
] = [
  'caa28e',
  'd9b5a1',
  'd7b5a0',
  'aa8774',
  '8f7466',
  'a9563f',
  'aa6248',
  '638ba5',
  'cccec2',
  '363a3b',
  '695e42',
  '74553d',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const F = (a, b) => wallFace(Q(...a), Q(...b));
const panel = (out, slot, f, x0, x1, y0, y1, c, d = 0) =>
  quad4(out, slot, f.P(x0, y0, d), f.P(x1, y0, d), f.P(x1, y1, d), f.P(x0, y1, d), c);
const rail = (out, slot, f, x0, x1, y0, y1, d0, d1, c) =>
  fbox(out, slot, f, x0, x1, y0, y1, d0, d1, c, { bottom: true });
const rectangular = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];
const poly = (out, slot, ring, y0, y1, c, opt = {}) =>
  extrude(
    withFootprintCaps(out),
    slot,
    ring.map((point) => Q(...point)),
    y0,
    y1,
    c,
    opt,
  );
const box = (out, slot, b, y0, y1, c, opt) => poly(out, slot, rectangular(...b), y0, y1, c, opt);
const faces = (ring) => {
  const points = outwardRing(ring.map((p) => Q(...p)));
  return points.map((p, i) => wallFace(p, points[(i + 1) % points.length]));
};
const centered = (x, z, s) => [x - s, x + s, z - s, z + s];
const radial = (x, z, r, n, phase = Math.PI / 8) =>
  Array.from({ length: n }, (_, i) => {
    const angle = phase + (i * Math.PI * 2) / n;
    return [x + r * Math.cos(angle), z + r * Math.sin(angle)];
  });
const turn = (out, slot, x, z, profile, n, c, opt) => lathe(out, slot, Q(x, z), profile, n, c, opt);
const stroke = (out, slot, a, b, width, color) => beam(out, slot, a, b, width, width, color);
const path = (out, slot, points, width, color) => beamPath(out, slot, points, width, width, color);

function chamfer(out, profile, x, z, n, color, slot = 'cantera') {
  turn(
    out,
    slot,
    x,
    z,
    profile.map(([y, r]) => [y, r, r]),
    n,
    color,
    { capBottom: false },
  );
}

function inset(out, f, u, y, w, h, slot, color, round, depth = 0.085) {
  const r = w / 2,
    spring = y + h - r;
  const ring = round
    ? [
        [u - r, y],
        [u + r, y],
        ...roundArch(r, 5)
          .toReversed()
          .map(([x, v]) => [u + x, spring + v]),
      ]
    : [
        [u - r, y],
        [u + r, y],
        [u + r, y + h],
        [u - r, y + h],
      ];
  fan(
    out,
    slot,
    ring.map(([x, v]) => f.P(x, v, depth)),
    color,
  );
}

function darkWindow(out, f, u, y, w, h, lod, opt = {}) {
  if (lod < 3) {
    const round = opt.head !== 'flat';
    if (lod === 2) {
      const t = 0.17;
      inset(out, f, u, y - t, w + t * 2, h + t * 2, 'carving', cream, round, 0.1);
      inset(out, f, u, y, w, h, 'shadow', deep, round, 0.125);
    } else inset(out, f, u, y, w, h, 'shadow', deep, round);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: opt.head ?? 'round',
    glassSlot: 'shadow',
    glass: deep,
    frameSlot: 'carving',
    frame: cream,
    frameWidth: lod < 2 ? 0.09 : 0.16,
    frameDepth: 0.23,
    d: 0.055,
    sill: lod >= 2,
    mullions: opt.mullions ?? 0,
  });
}

function escutcheon(out, f, u, y, w, h, lod) {
  if (lod < 2) {
    panel(out, 'carving', f, u - w / 2, u + w / 2, y, y + h, moulding, 0.28);
    return;
  }
  const pts = [
    [u - w * 0.49, y + h * 0.23],
    [u - w * 0.48, y + h * 0.81],
    [u, y + h],
    [u + w * 0.48, y + h * 0.81],
    [u + w * 0.49, y + h * 0.23],
    [u, y],
  ];
  fan(
    out,
    'carving',
    pts.toReversed().map(([x, v]) => f.P(x, v, 0.32)),
    cream,
  );
  path(
    out,
    'carving',
    pts.concat([pts[0]]).map(([x, v]) => f.P(x, v, 0.4)),
    0.18,
    moulding,
  );
  if (lod === 3) {
    stroke(out, 'carving', f.P(u, y + h * 0.17, 0.44), f.P(u, y + h * 0.81, 0.44), 0.16, rose);
    for (const v of [0.29, 0.45, 0.61]) {
      stroke(
        out,
        'carving',
        f.P(u, y + h * v, 0.41),
        f.P(u - w * 0.23, y + h * (v + 0.12), 0.41),
        0.12,
        rose,
      );
      stroke(
        out,
        'carving',
        f.P(u, y + h * v, 0.41),
        f.P(u + w * 0.23, y + h * (v + 0.12), 0.41),
        0.12,
        rose,
      );
    }
  }
}

function pilaster(out, f, x, y0, y1, w, lod) {
  if (lod < 3) {
    panel(out, 'carving', f, x - w / 2, x + w / 2, y0, y1, cream, 0.21);
    if (lod === 2) {
      panel(out, 'carving', f, x - w * 0.65, x + w * 0.65, y0, y0 + 0.32, moulding, 0.23);
      panel(out, 'carving', f, x - w * 0.66, x + w * 0.66, y1 - 0.35, y1, cream, 0.24);
    }
    return;
  }
  rail(out, 'carving', f, x - w * 0.69, x + w * 0.69, y0, y0 + 0.35, 0.025, 0.41, moulding);
  rail(out, 'cantera', f, x - w * 0.47, x + w * 0.47, y0 + 0.35, y1 - 0.4, 0.035, 0.31, peach);
  rail(out, 'carving', f, x - w * 0.68, x + w * 0.68, y1 - 0.41, y1, 0.022, 0.48, cream);
  if (lod === 3)
    for (const a of [-0.22, 0, 0.22])
      panel(
        out,
        'carving',
        f,
        x + w * a - 0.026,
        x + w * a + 0.026,
        y0 + 0.43,
        y1 - 0.49,
        cream,
        0.314,
      );
}

function crown(out, f, u, y, width, lod) {
  const h = width * 0.28,
    a = [u - width / 2, y],
    b = [u + width / 2, y],
    c = [u, y + h];
  tri(out, 'cantera', f.P(...a, 0.4), f.P(...b, 0.4), f.P(...c, 0.4), peach);
  if (lod > 0) {
    path(
      out,
      'carving',
      [a, c, b].map((p) => f.P(...p, 0.49)),
      0.2,
      cream,
    );
    rail(out, 'carving', f, a[0], b[0], y - 0.22, y, 0.05, 0.55, moulding);
  }
}

function figure(out, f, u, y, h, lod) {
  darkWindow(out, f, u, y, 0.98, h * 1.28, lod);
  if (lod < 2) return;
  const low = f.P(u, y + 0.1, 0.27),
    high = f.P(u, y + h * 0.8, 0.33);
  stroke(out, 'carving', low, high, 0.42, cream);
  sphere(
    out,
    'carving',
    f.P(u, y + h * 0.86, 0.37),
    [0.19, 0.21, 0.17],
    cream,
    lod === 3 ? 10 : 6,
    lod === 3 ? 5 : 3,
  );
  if (lod === 3) {
    stroke(
      out,
      'carving',
      f.P(u - 0.17, y + h * 0.67, 0.36),
      f.P(u - 0.28, y + h * 0.35, 0.49),
      0.13,
      peach,
    );
    stroke(
      out,
      'carving',
      f.P(u + 0.17, y + h * 0.67, 0.36),
      f.P(u + 0.28, y + h * 0.46, 0.49),
      0.13,
      peach,
    );
  }
}

function door(out, f, u, y, w, h, lod) {
  if (lod < 2) {
    inset(out, f, u, y, w, h, 'oak', oak, true);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'round',
    glassSlot: 'oak',
    glass: oak,
    frameSlot: 'carving',
    frame: cream,
    frameWidth: lod === 0 ? 0.13 : 0.23,
    frameDepth: 0.49,
    d: 0.071,
    sill: false,
  });
  panel(out, 'cantera', f, u - 0.052, u + 0.052, y, y + h - 0.39, darkStone, 0.085);
  for (const t of [0.21, 0.41, 0.63]) {
    for (const s of [-1, 1]) {
      const c = u + s * w * 0.26,
        ww = w * 0.175,
        cy = y + h * t;
      panel(out, 'oak', f, c - ww, c + ww, cy - 0.3, cy + 0.3, darkStone, 0.088);
      panel(out, 'oak', f, c - ww + 0.055, c + ww - 0.055, cy - 0.25, cy + 0.25, oak, 0.093);
    }
  }
  if (lod === 3)
    for (const t of [0.16, 0.32, 0.52, 0.72])
      for (const x of [-0.39, -0.16, 0.16, 0.39])
        fbox(
          out,
          'metal',
          f,
          u + w * x - 0.044,
          u + w * x + 0.044,
          y + h * t - 0.046,
          y + h * t + 0.046,
          0.09,
          0.106,
          bronze,
        );
}

function dial(out, f, u, y, r, lod) {
  const bands = [6, 12, 18, 24][lod],
    point = (angle, radius, depth) =>
      f.P(u + Math.cos(angle) * radius, y + Math.sin(angle) * radius, depth);
  for (const [scale, c, d] of [
    [1.16, moulding, 0.16],
    [1, deep, 0.2],
    [0.87, pearl, 0.22],
  ])
    fan(
      out,
      scale === 1.16 ? 'carving' : 'shadow',
      Array.from({ length: bands }, (_, i) => point((i * Math.PI * 2) / bands, r * scale, d)),
      c,
    );
  if (lod > 0)
    for (let i = 0; i < bands; i += lod === 1 ? 3 : 2)
      stroke(
        out,
        'metal',
        point((i * Math.PI * 2) / bands, r * 0.67, 0.223),
        point((i * Math.PI * 2) / bands, r * 0.81, 0.223),
        0.042,
        bronze,
      );
  if (lod > 1) {
    stroke(out, 'metal', point(0, 0, 0.245), point(2.08, r * 0.66, 0.245), 0.057, bronze);
    stroke(out, 'metal', point(0, 0, 0.247), point(0.1, r * 0.48, 0.247), 0.074, bronze);
  }
}

function front(out, lod) {
  const f = F([11.697, -35.422], [-7.342, -35.407]),
    mid = f.length / 2;
  rail(out, 'cantera', f, 0, f.length, 11.24, 19.06, -0.63, 0.065, rose);
  rail(out, 'cantera', f, 5.04, f.length - 5.04, 19.04, 24.12, -0.63, 0.072, peach);
  for (const [x, w, h, roof] of [
    [3.01, 2.24, 4.8, 19.52],
    [mid, 3.95, 7.4, 24.65],
    [f.length - 3.01, 2.24, 4.8, 19.52],
  ]) {
    door(out, f, x, 0.23, w, h, lod);
    if (lod === 0) continue;
    const c = x === mid;
    for (const s of [-1, 1]) {
      for (const [bottom, top] of c
        ? [
            [0.26, 8.35],
            [9.05, 15.3],
            [16.16, 21.65],
          ]
        : [
            [0.26, 6.22],
            [6.93, 13.25],
            [14, 18.78],
          ])
        pilaster(out, f, x + s * (w * 0.57 + 0.27), bottom, top, c ? 1.1 : 0.72, lod);
    }
    for (const line of c ? [8.49, 15.52, 21.88, 24.52] : [6.25, 13.38, 19.03])
      rail(out, 'carving', f, x - w * 0.74, x + w * 0.74, line, line + 0.34, 0.02, 0.58, cream);
    if (c) {
      figure(out, f, x - 2.43, 11.34, 2.15, lod);
      figure(out, f, x + 2.43, 11.34, 2.15, lod);
      darkWindow(out, f, x, 10.2, 1.45, 3.3, lod);
      escutcheon(out, f, x, 16.82, 2.44, 3.43, lod);
    } else {
      darkWindow(out, f, x, 8.8, 1.25, 2.36, lod);
      escutcheon(out, f, x, 15.14, 1.78, 2.31, lod);
    }
    crown(out, f, x, roof - 0.51, c ? 6.42 : 3.69, lod);
  }
  if (lod > 0) {
    for (const x of [1.28, 4.84, 6.52, f.length - 6.52, f.length - 4.84, f.length - 1.28]) {
      const [a, , z] = f.P(x, 0, -0.05),
        y = x > 5 && x < f.length - 5 ? 24.45 : 19.01;
      lathe(
        out,
        'carving',
        [a, z],
        [
          [y, 0.28, 0.28],
          [y + 0.28, 0.23, 0.23],
          [y + 0.46, 0.16, 0.16],
          [y + 0.85, 0.27, 0.27],
          [y + 1.22, 0.05, 0.05],
        ],
        lod > 1 ? 8 : 5,
        cream,
      );
    }
  }
}

function aperture(out, f, y0, y1, width, rise, lod, headBand) {
  const half = width / 2,
    u = f.length / 2,
    h = y1 - y0;
  const sill = y0 + Math.min(1.25, h * 0.14),
    spring = y1 - (headBand ?? Math.min(0.63, h * 0.18)) - rise;
  const n = [2, 4, 5, 12][lod];
  const arch =
    rise > 0.2
      ? roundArch(half, n).map(([x, y]) => [x, (y * rise) / half])
      : [
          [-half, 0],
          [half, 0],
        ];
  panel(out, 'cantera', f, 0, f.length, y0, sill, rose);
  panel(out, 'cantera', f, 0, u - half, sill, y1, rose);
  panel(out, 'cantera', f, u + half, f.length, sill, y1, rose);
  for (let i = 1; i < arch.length; i++) {
    const [x, v] = arch[i - 1],
      [nx, nv] = arch[i],
      A = f.P(u + x, spring + v),
      B = f.P(u + nx, spring + nv);
    quad4(out, 'cantera', A, B, f.P(u + nx, y1), f.P(u + x, y1), rose);
    if (lod > 1) {
      if (lod === 3)
        quad4(
          out,
          'cantera',
          f.P(u + x, spring + v, -0.47),
          f.P(u + nx, spring + nv, -0.47),
          B,
          A,
          darkStone,
        );
      quad4(
        out,
        'carving',
        A,
        B,
        f.P(u + nx, spring + nv + 0.34, 0.14),
        f.P(u + x, spring + v + 0.34, 0.14),
        cream,
      );
    }
  }
  if (lod === 3) {
    rail(out, 'carving', f, u - half - 0.19, u - half + 0.025, sill, spring, -0.48, 0.14, cream);
    rail(out, 'carving', f, u + half - 0.025, u + half + 0.19, sill, spring, -0.48, 0.14, cream);
    rail(
      out,
      'carving',
      f,
      u - half - 0.07,
      u + half + 0.07,
      sill - 0.12,
      sill,
      -0.52,
      0.27,
      cream,
    );
  }
  if (lod === 2) {
    panel(out, 'carving', f, u - half - 0.19, u - half + 0.025, sill, spring, cream, 0.14);
    panel(out, 'carving', f, u + half - 0.025, u + half + 0.19, sill, spring, cream, 0.14);
    panel(out, 'carving', f, u - half - 0.07, u + half + 0.07, sill - 0.12, sill, cream, 0.26);
  }
  if (lod > 1) {
    for (const x of [0.38, f.length - 0.38])
      if (f.length > 2.2) pilaster(out, f, x, y0 + 0.31, y1 - 0.09, 0.45, lod);
    if (rise > 0.2 && f.length > 2.7 && (lod === 3 || f.length > 5.8)) {
      const [a, , z] = f.P(u, 0, -1.02),
        axis = f.length > 6 ? 1 : 0.73;
      lathe(
        out,
        'metal',
        [a, z],
        [
          [sill + 1.02, axis, axis],
          [sill + 1.28, axis * 0.69, axis * 0.69],
          [sill + 2.24, axis * 0.46, axis * 0.46],
          [sill + 2.42, axis * 0.24, axis * 0.24],
        ],
        lod === 3 ? 12 : 8,
        bronze,
      );
      rail(out, 'carving', f, u - half, u + half, sill + 0.66, sill + 0.82, 0.02, 0.21, moulding);
      if (lod === 3)
        for (let i = 0; i < 6; i++) {
          const p = u - half + ((i + 0.5) * width) / 6;
          rail(out, 'carving', f, p - 0.052, p + 0.052, sill, sill + 0.69, 0.043, 0.16, cream);
        }
    }
  }
}

function crossFinial(out, x, z, y, height, stoneCross = false) {
  const arm = height * 0.37,
    material = stoneCross ? 'carving' : 'metal',
    color = stoneCross ? cream : deep;
  stroke(out, material, P(x, y, z), P(x, y + height, z), stoneCross ? 0.2 : 0.1, color);
  stroke(
    out,
    material,
    P(x - arm, y + height * 0.68, z),
    P(x + arm, y + height * 0.68, z),
    stoneCross ? 0.18 : 0.09,
    color,
  );
}

function tower(out, { x, z, base, west }, lod) {
  box(out, 'cantera', base, 11.46, 25.76, rose);
  const frontFace = F([base[1], base[2]], [base[0], base[2]]);
  const width = Math.min(base[1] - base[0], base[3] - base[2]);
  const square = rectangular(...centered(x, z, width * 0.4));
  box(out, 'cantera', centered(x, z, width * 0.41), 25.7, 30.52, rose);
  for (const [y, s, h] of lod === 0
    ? [[25.72, 0.24, 0.69]]
    : [
        [15.69, 0.08, 0.37],
        [25.72, 0.24, 0.69],
      ]) {
    box(
      out,
      'carving',
      [base[0] - s, base[1] + s, base[2] - s, base[3] + s],
      y,
      y + h,
      y > 29 ? cream : moulding,
    );
  }
  if (lod > 0) box(out, 'carving', centered(x, z, width * 0.419), 29.64, 30.02, cream);
  if (lod > 0) {
    for (const f of faces(rectangular(...base))) {
      for (const y of [8.14, 19.27, 23.64])
        darkWindow(out, f, f.length / 2, y, 0.66, 1.23, lod, { head: 'flat' });
    }
    for (const y of [14.85, 25.21])
      rail(
        out,
        'carving',
        frontFace,
        0.05,
        frontFace.length - 0.05,
        y,
        y + 0.19,
        0.05,
        0.24,
        cream,
      );
    dial(
      out,
      F([x + width * 0.41, z - width * 0.41 - 0.045], [x - width * 0.41, z - width * 0.41 - 0.045]),
      width * 0.41,
      27.88,
      1.03,
      lod,
    );
  }
  const oct = radial(x, z, 5.13, 8);
  const lantern = radial(x, z, 2.63, 8);
  for (const f of faces(square)) {
    aperture(out, f, 30.49, 41.73, f.length * 0.4, 1.32, lod, 4.1);
    if (lod > 0) rail(out, 'carving', f, 0.035, f.length - 0.035, 39.15, 39.46, 0.02, 0.24, cream);
    if (lod === 3) {
      for (const u of [f.length * 0.16, f.length * 0.84]) {
        figure(out, f, u, 33.22, 1.77, lod);
        rail(out, 'carving', f, u - 0.52, u + 0.52, 32.97, 33.22, 0.03, 0.32, moulding);
      }
    }
  }
  for (const f of faces(lod === 0 ? rectangular(...centered(x, z, 3.75)) : oct))
    aperture(out, f, 42.51, 55.46, f.length * 0.48, 1.0, lod, 4.35);
  for (const f of faces(lod === 0 ? rectangular(...centered(x, z, 2.09)) : lantern))
    aperture(out, f, 56.08, 61.7, f.length * 0.55, 0, lod);
  const n = lod === 0 ? 4 : 8,
    shoulder = width * 0.4 * Math.SQRT2 + 0.04;
  box(out, 'carving', centered(x, z, width * 0.402), 41.59, 41.91, cream);
  chamfer(
    out,
    lod === 0
      ? [
          [41.89, shoulder],
          [42.5, 5.23],
        ]
      : [
          [41.89, shoulder],
          [42.18, 5.95],
          [42.5, 5.23],
        ],
    x,
    z,
    n,
    cream,
  );
  chamfer(
    out,
    lod === 0
      ? [
          [55.4, 5.23],
          [56.18, 3.18],
        ]
      : [
          [55.38, 5.17],
          [55.74, 5.43],
          [56.03, 4.37],
          [56.18, 3.18],
        ],
    x,
    z,
    n,
    moulding,
  );
  chamfer(
    out,
    lod === 0
      ? [
          [61.57, 2.64],
          [63.28, 2.08],
          [65.69, 0.24],
        ]
      : [
          [61.57, 2.64],
          [61.91, 2.82],
          [62.17, 2.74],
          [63.24, 2.36],
          [64.4, 1.42],
          [64.89, 0.57],
        ],
    x,
    z,
    n,
    peach,
  );
  if (lod > 0)
    chamfer(
      out,
      [
        [64.88, 0.62],
        [65.23, 0.57],
        [65.69, 0.24],
      ],
      x,
      z,
      n,
      cream,
    );
  crossFinial(out, x, z, 65.64, 1.16, west);
  if (lod > 1) {
    for (const [xx, zz] of radial(x, z, 5.28, 4, Math.PI / 4)) {
      chamfer(
        out,
        [
          [42.25, 0.49],
          [42.56, 0.54],
          [42.77, 0.35],
          [43.49, 0.29],
          [43.89, 0.04],
        ],
        xx,
        zz,
        lod > 2 ? 8 : 5,
        cream,
      );
    }
    for (const f of faces(oct)) {
      escutcheon(out, f, f.length / 2, 52.5, 0.89, 1.06, lod);
      rail(out, 'carving', f, 0.18, f.length - 0.18, 52.12, 52.31, 0.015, 0.12, cream);
    }
  }
}

function dome(out, x, z, r, y, scale, lod, small = false) {
  const detail = small && lod === 0 ? 6 : [8, 12, 20, 32][lod];
  const around = detail,
    drum = small ? 2.45 : 6.35,
    rise = small ? 2.0 : 5.17;
  const foot = radial(x, z, r, around);
  poly(out, 'cantera', foot, y, y + drum, rose, { top: false });
  if (lod > 0) {
    for (const [i, f] of faces(foot).entries()) {
      if (i % (around / [0, 6, 10, 16][lod]) === 0)
        darkWindow(out, f, f.length * 0.5, y + drum * 0.26, f.length * 0.52, drum * 0.45, lod, {
          head: small ? 'round' : 'flat',
        });
      if (lod > 1) pilaster(out, f, 0.09, y + 0.16, y + drum - 0.11, small ? 0.12 : 0.23, lod);
    }
  }
  const ringY = y + drum;
  chamfer(
    out,
    [
      [ringY - 0.22, r],
      [ringY - 0.03, r * 1.047],
      [ringY + 0.19, r],
    ],
    x,
    z,
    around,
    cream,
  );
  const layers = [2, 5, 8, 14][lod],
    p = (i, j) => {
      const a = (i * Math.PI * 2) / around,
        b = (j * Math.PI * 0.47) / layers;
      return P(
        x + r * Math.cos(a) * Math.cos(b),
        ringY + rise * Math.sin(b),
        z + r * Math.sin(a) * Math.cos(b),
      );
    };
  for (let i = 0; i < around; i++)
    for (let j = 0; j < layers; j++) {
      const color = (i + j) % 2 === 0 || lod < 2 ? indigo : pearl;
      const a = p(i, j),
        b = p(i, j + 1),
        c = p(i + 1, j + 1),
        d = p(i + 1, j);
      quad4(out, 'azulejo', a, b, c, d, color);
    }
  if (lod > 1)
    for (let i = 0; i < around; i += lod === 2 ? 4 : 2) {
      path(
        out,
        'carving',
        Array.from({ length: layers + 1 }, (_, j) => p(i, j)),
        small ? 0.08 : 0.16,
        cream,
      );
    }
  const top = ringY + rise * 0.996,
    lanternR = scale * 0.64;
  chamfer(
    out,
    [
      [top - 0.12, lanternR * 1.32],
      [top + 0.35 * scale, lanternR],
    ],
    x,
    z,
    around,
    cream,
  );
  if (lod === 0)
    chamfer(
      out,
      [
        [top + 0.3 * scale, lanternR],
        [top + 1.58 * scale, lanternR],
      ],
      x,
      z,
      4,
      rose,
    );
  else
    for (const f of faces(radial(x, z, lanternR, lod === 1 ? 4 : 8)))
      aperture(out, f, top + 0.32 * scale, top + 1.53 * scale, f.length * 0.44, 0, lod);
  chamfer(
    out,
    [
      [top + 1.47 * scale, lanternR],
      [top + 1.7 * scale, lanternR * 1.14],
      [top + 2.22 * scale, lanternR * 0.33],
    ],
    x,
    z,
    around,
    cream,
  );
  crossFinial(out, x, z, top + 2.13 * scale, 0.83 * scale);
}

function sideDetails(out, lod) {
  if (lod === 0) return;
  const east = F([16.104, 18.51], [16.066, -2.29]),
    west = F([-13.54, -2.41], [-13.53, 11.9]);
  for (const [f, walls] of [
    [east, 4],
    [west, 3],
  ]) {
    for (let i = 0; i < walls; i++) {
      const p = (f.length * (i + 0.5)) / walls;
      darkWindow(out, f, p, 5.02, 1.04, 2.94, lod, { head: 'flat' });
      if (i < walls - 1) pilaster(out, f, p + (0.5 * f.length) / walls, 0.41, 11.25, 0.8, lod);
    }
    rail(out, 'carving', f, 0.07, f.length - 0.07, 10.82, 11.42, 0.01, 0.41, cream);
  }
  for (const [side, x, z0, z1] of [
    [-1, -13.52, -19.5, 11.82],
    [1, 16.07, 13.53, -19.5],
  ]) {
    const f = F([x, z0], [x, z1]);
    for (const t of [0.17, 0.37, 0.63, 0.83]) {
      const u = f.length * t;
      darkWindow(out, f, u, 14.38, 1.63, 2.54, lod);
      if (lod > 1) {
        const z = z0 + (z1 - z0) * t;
        const pier = F([x + side * 0.1, z + side * 0.54], [x + side * 0.1, z - side * 0.54]);
        rail(out, 'cantera', pier, 0, pier.length, 11.35, 16.65, -0.57, 0.72, peach);
        rail(out, 'carving', pier, 0, pier.length, 16.58, 16.89, -0.6, 0.86, cream);
      }
    }
  }
  for (const [sign, x, z1, z2, y] of [
    [1, 20.553, 42.86, 18.58, 10.9],
    [-1, -66.57, 14.71, 42.84, 10.9],
    [-1, -24.42, -21.84, -2.41, 10.9],
    [1, 29.836, -2.33, -21.96, 10.9],
  ]) {
    const wall = F([x, z1], [x, z2]);
    const count = Math.ceil(wall.length / 7.0);
    for (let i = 0; i < count; i++) {
      const u = (wall.length * (i + 0.5)) / count;
      if (sign === 1 && x > 28 && i === 1) {
        door(out, wall, u, 0.13, 2.23, 5.2, lod);
        darkWindow(out, wall, u, y + 0.39, 1.58, 2.64, lod);
        escutcheon(out, wall, u, 8.12, 1.68, 1.5, lod);
      } else darkWindow(out, wall, u, 6.24, 1.14, 2.08, lod, { head: 'flat' });
    }
  }
  const back = F([-66.47, 42.918], [20.48, 42.918]);
  for (const x of [5.2, 12.5, 21, 39, 55, 68, 78, 83]) {
    darkWindow(out, back, x, 6.73, 1.13, 2.33, lod, { head: 'flat' });
    if (lod >= 2) pilaster(out, back, x + 3.8, 0.4, 10.97, 0.61, lod);
  }
  const eastPortal = F([17.35, 10.42], [17.35, -1.77]);
  rail(out, 'cantera', eastPortal, 0, eastPortal.length, 0, 17.35, -1.36, 0.035, peach);
  const westPortal = F([-14.82, -1.75], [-14.82, 9.67]);
  rail(out, 'cantera', westPortal, 0, westPortal.length, 0, 17.35, -1.34, 0.035, peach);
  for (const f of [eastPortal, westPortal]) {
    const u = f.length / 2;
    door(out, f, u, 0.24, 2.68, 5.85, lod);
    darkWindow(out, f, u, 11.48, 1.83, 2.45, lod);
    escutcheon(out, f, u, 7.18, 2.38, 1.74, lod);
    for (const x of [1.13, f.length - 1.13]) {
      pilaster(out, f, x, 0.32, 17.31, 0.83, lod);
      if (lod > 1) figure(out, f, (x + u) * 0.5, 8.97, 1.35, lod);
    }
    for (const y of [6.65, 10.67, 16.7])
      rail(out, 'carving', f, 0.1, f.length - 0.1, y, y + 0.33, 0.055, 0.43, cream);
    crown(out, f, u, 17.08, f.length - 0.56, lod);
  }
}

function parapets(out, lod) {
  if (lod === 0) return;
  for (const [a, b, y] of [
    [[-65.88, 42.43], [-23.5, 42.48], 11.45],
    [[20.19, 42.38], [-21.65, 42.52], 11.45],
    [[20.13, 42.5], [20.15, 19.2], 11.45],
    [[-66.02, 15.2], [-66.03, 42.66], 11.45],
    [[-12.8, -21.4], [-12.84, 40.7], 19.24],
    [[15.42, 40.7], [15.48, -20.98], 19.24],
  ]) {
    const f = F(a, b);
    if (lod === 1) {
      panel(out, 'carving', f, 0, f.length, y, y + 0.41, cream);
      panel(out, 'carving', f, 0, f.length, y + 1.1, y + 1.38, cream);
    } else {
      rail(out, 'carving', f, 0, f.length, y, y + 0.34, -0.34, 0.11, cream);
      rail(out, 'carving', f, 0, f.length, y + 1.15, y + 1.37, -0.29, 0.08, cream);
    }
    const n = Math.ceil(f.length / (lod === 3 ? 1.24 : lod === 2 ? 1.74 : 3.2));
    for (let i = 0; i <= n; i++) {
      const p = (i * f.length) / n;
      if (lod < 3) panel(out, 'cantera', f, p - 0.07, p + 0.07, y + 0.31, y + 1.17, peach, 0.02);
      else rail(out, 'cantera', f, p - 0.077, p + 0.077, y + 0.31, y + 1.17, -0.26, 0.027, peach);
      if (lod > 1 && i % (lod === 3 ? 4 : 8) === 0) {
        const [x, , z] = f.P(p, 0, -0.12);
        lathe(
          out,
          'carving',
          [x, z],
          [
            [y + 1.33, 0.22, 0.22],
            [y + 1.72, 0.24, 0.24],
            [y + 2.07, 0.09, 0.09],
          ],
          lod === 3 ? 7 : 5,
          cream,
        );
      }
    }
  }
}

function build(out, lod) {
  const [outer, courtyard] = site.relationRings;
  poly(out, 'cantera', outer, -2.35, 11.5, rose, {
    holes: [courtyard.map((p) => Q(...p))],
    bottom: true,
    topSlot: 'clay',
    topColor: terracotta,
  });
  if (lod > 0) {
    poly(out, 'cantera', site.westRange, 11.48, 12.94, rose, {
      holes: [courtyard.map((p) => Q(...p))],
      topSlot: 'clay',
      topColor: terracotta,
    });
    const crownRadius = site.westRoofCap;
    const x = crownRadius.reduce((sum, p) => sum + p[0] / crownRadius.length, 0);
    const z = crownRadius.reduce((sum, p) => sum + p[1] / crownRadius.length, 0);
    poly(out, 'cantera', crownRadius, 11.48, 12.01, rose, { top: false });
    chamfer(
      out,
      [
        [11.99, 4.39],
        [12.94, 4.13],
        [14.19, 2.53],
        [14.5, 0.33],
      ],
      x,
      z,
      lod > 2 ? 16 : 8,
      terracotta,
      'clay',
    );
  }
  const body = rectangular(-13.5, 16.08, -35.3, 42.72);
  poly(out, 'cantera', body, 11.46, 19.31, peach, { top: false });
  gableRoof(out, 'clay', Q(1.29, -34.94), Q(1.29, 42.25), 29.58, 19.24, 20.79, brick, {
    overhang: 0.05,
    endSlot: 'cantera',
    endColor: rose,
  });
  front(out, lod);
  for (const detail of site.towers) tower(out, detail, lod);
  dome(out, 1.97, 4.71, 5.72, 19.66, 1.57, lod);
  dome(out, 25.91, -18.41, 2.38, 11.48, 0.77, lod, true);
  sideDetails(out, lod);
  parapets(out, lod);
}

export const buildMaster = outward((out) => build(out, 3), { grade: -3 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -3 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -3 });
