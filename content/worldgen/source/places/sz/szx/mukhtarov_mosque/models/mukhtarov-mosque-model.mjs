import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.81 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.69, metallic: 0.23 },
  glazing: {
    slot: 'window',
    name: 'mukhtarov-window-lattice',
    localRef: 'palette:#ffffff',
    roughness: 0.52,
  },
};

const C = {
  peach: rgb('b8825c'),
  ochre: rgb('be8d67'),
  darkStone: rgb('9c6e53'),
  stone: rgb('d3c1a1'),
  cream: rgb('dbccb1'),
  mortar: rgb('a29886'),
  slate: rgb('827d72'),
  dome: rgb('62949f'),
  blue: rgb('5d8c9e'),
  aqua: rgb('719ba2'),
  deep: rgb('455e67'),
  door: rgb('47696e'),
  brass: rgb('ac9568'),
  dark: rgb('51473b'),
};

const F = facade(site.frame.origin, site.frame.axis);
const P = F.P;
const G = site.grade;
const { width, foot, floor, eave } = site.meters;
const W = width * 0.5;
const H = (y) => y + G;
const xz = ([x, , z]) => [x, z];

function face(out, slot, f, a, b, lo, hi, d, c) {
  quad4(out, slot, f.P(a, lo, d), f.P(b, lo, d), f.P(b, hi, d), f.P(a, hi, d), c);
}

function profile(out, slot, point, rings, n, c, capTop = true) {
  lathe(
    out,
    slot,
    point,
    rings.map(([y, r]) => [H(y), r, r]),
    n,
    c,
    { capTop },
  );
}

function disc(out, f, u, y, r, d, n, glass) {
  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n,
      end = (2 * Math.PI * (i + 1)) / n;
    const p = (a, s, offset) => f.P(u + Math.cos(a) * s, y + Math.sin(a) * s, d + offset);
    tri(out, 'glazing', f.P(u, y, d), p(angle, r, 0), p(end, r, 0), glass);
    quad4(
      out,
      'trim',
      p(angle, r, 0.021),
      p(angle, r + 0.112, 0.061),
      p(end, r + 0.112, 0.061),
      p(end, r, 0.021),
      C.stone,
    );
  }
}

function openingAt(out, f, u, y, w, h, depth, level) {
  if (level < 2) {
    face(out, 'glazing', f, u - w / 2, u + w / 2, H(y), H(y + h - w * 0.5), depth, C.deep);
    tri(
      out,
      'glazing',
      f.P(u - w / 2, H(y + h - w * 0.5), depth),
      f.P(u + w / 2, H(y + h - w * 0.5), depth),
      f.P(u, H(y + h), depth),
      C.deep,
    );
    return;
  }
  opening(out, f, u, H(y), w, h, {
    head: 'pointed',
    rise: w * 0.59,
    glassSlot: 'glazing',
    glass: C.deep,
    frameSlot: 'trim',
    frame: C.stone,
    frameDepth: depth + 0.125,
    d: depth,
    frameWidth: level === 3 ? 0.083 : 0,
    mullions: level >= 2 ? 1 : 0,
  });
}

function portal(out, level) {
  const half = 2.81,
    spring = H(5.91),
    top = H(10.26);
  const shape = pointedArch(half, 3.42, [3, 5, 8, 12][level]);
  for (let i = 0; i + 1 < shape.length; i++) {
    const [a, dy] = shape[i],
      [b, dz] = shape[i + 1],
      y = spring + dy,
      z = spring + dz;
    quad4(out, 'masonry', P(a, y), P(b, z), P(b, top), P(a, top), C.ochre);
    quad4(out, 'trim', P(b, z), P(a, y), P(a, y, -1.21), P(b, z, -1.21), C.stone);
    const p = (u, v) => P(u * 1.109, spring + (v - spring) * 1.112, 0.032);
    quad4(out, 'trim', P(a, y, 0.035), P(b, z, 0.035), p(b, z), p(a, y), i % 2 ? C.cream : C.stone);
  }
  for (const sign of [-1, 1]) {
    const u = sign * half;
    const pts = [P(u, floor, -1.21), P(u, floor), P(u, spring), P(u, spring, -1.21)];
    quad4(out, 'trim', ...(sign < 0 ? pts.reverse() : pts), C.stone);
  }
  for (let i = 0; i < shape.length - 1; i++) {
    const [a, y] = shape[i],
      [b, z] = shape[i + 1];
    tri(
      out,
      'glazing',
      P(0, spring, -1.213),
      P(b, spring + z, -1.213),
      P(a, spring + y, -1.213),
      C.door,
    );
  }
  face(out, 'glazing', F, -half, half, H(3.76), spring, -1.213, C.door);
  face(out, 'masonry', F, -half, half, floor, H(3.76), -1.213, C.darkStone);
  face(out, 'glazing', F, -1.12, 1.12, floor + 0.04, H(3.19), -1.196, C.door);
  if (level >= 1) {
    for (const u of [-1.14, 0, 1.14]) {
      face(out, 'trim', F, u - 0.037, u + 0.037, floor, H(3.23), -1.178, C.stone);
    }
    face(out, 'trim', F, -1.18, 1.18, H(3.16), H(3.23), -1.178, C.stone);
    face(out, 'metal', F, -1.04, 1.04, H(1.75), H(1.815), -1.174, C.brass);
  }
  if (level >= 1) {
    for (const sign of [-1, 1]) {
      face(
        out,
        'trim',
        F,
        sign * 0.96 - 0.047,
        sign * 0.96 + 0.047,
        H(3.71),
        H(7.67),
        -1.174,
        C.cream,
      );
      face(
        out,
        'metal',
        F,
        sign * 0.048 - 0.025,
        sign * 0.048 + 0.025,
        H(0.45),
        H(3.19),
        -1.178,
        C.brass,
      );
      if (level >= 2) {
        beam(
          out,
          'metal',
          P(sign * 2.44, H(5.51), -1.176),
          P(sign * 0.09, H(8.42), -1.176),
          0.054,
          0.038,
          C.brass,
        );
        beam(
          out,
          'metal',
          P(sign * 0.28, H(6.14), -1.171),
          P(sign * 1.93, H(6.69), -1.171),
          0.045,
          0.035,
          C.brass,
        );
      }
    }
  }
  const plinth = H(3.76);
  fbox(out, 'trim', F, -3.02, 3.02, plinth - 0.29, plinth, 0.02, 1.75, C.cream, { bottom: true });
  fbox(out, 'floor', F, -2.99, 2.99, H(-0.18), floor - 0.03, 0, 1.84, C.mortar);
  fbox(out, 'floor', F, -2.66, 2.66, H(-0.3), floor - 0.22, 1.78, 2.16, C.mortar);
  for (const u of [-2.37, 2.37]) {
    profile(
      out,
      'trim',
      xz(P(u, 0, 1.31)),
      [
        [0.34, 0.198],
        [0.59, 0.218],
        [3.24, 0.145],
        [3.48, 0.221],
      ],
      level >= 2 ? 12 : 5,
      C.stone,
    );
  }
  if (level >= 1) {
    fbox(out, 'trim', F, -3.04, 3.04, plinth + 0.42, plinth + 0.535, 1.51, 1.7, C.cream);
    for (let i = 0; i <= (level >= 2 ? 10 : 5); i++) {
      const n = level >= 2 ? 10 : 5,
        u = -2.91 + (5.82 * i) / n;
      profile(
        out,
        'trim',
        xz(P(u, 0, 1.6)),
        [
          [3.75, 0.093],
          [3.88, 0.124],
          [4.12, 0.067],
          [4.25, 0.088],
        ],
        level >= 2 ? 6 : 4,
        C.stone,
      );
    }
  }
}

function crowns(out, f, a, b, height, level) {
  if (level === 0) return;
  const n = Math.max(2, Math.round((b - a) / (level === 1 ? 1.74 : 0.88)));
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * (i + 0.5)) / n;
    fbox(
      out,
      'masonry',
      f,
      u - 0.18,
      u + 0.18,
      height - 0.055,
      height + 0.38,
      -0.095,
      0.185,
      C.peach,
    );
    if (level >= 2)
      fbox(
        out,
        'trim',
        f,
        u - 0.12,
        u + 0.12,
        height + 0.35,
        height + 0.57,
        -0.064,
        0.151,
        C.cream,
      );
  }
}

function hall(out, level) {
  extrude(out, 'floor', site.outline, foot, floor, C.mortar);
  const roofR = outwardRing(site.outline);
  for (let i = 0; i < roofR.length; i++) {
    const a = roofR[i],
      b = roofR[(i + 1) % roofR.length],
      f = wallFace(a, b);
    if (f.normal[0] * F.normal[0] + f.normal[1] * F.normal[1] > 0.98) continue;
    const L = f.length;
    face(out, 'masonry', f, 0, L, floor, eave, 0, C.peach);
    if (level > 0) fbox(out, 'trim', f, 0, L, H(1.52), H(1.69), 0, 0.11, C.stone);
    if (level > 0) fbox(out, 'trim', f, 0, L, H(4.91), H(5.12), 0, 0.119, C.stone);
    fbox(out, 'trim', f, 0, L, eave - 0.245, eave + 0.06, -0.045, 0.145, C.cream);
    if (level >= 1) {
      const n = Math.round(L / 3.65);
      for (let j = 0; j < n; j++) {
        const u = (L * (j + 0.5)) / n;
        openingAt(out, f, u - 0.44, 2.21, 0.61, 2.08, 0.023, level);
        openingAt(out, f, u + 0.44, 2.21, 0.61, 2.08, 0.023, level);
        openingAt(out, f, u, 5.76, 0.57, 1.66, 0.023, level);
        if (level >= 2) face(out, 'trim', f, u - 1.03, u + 1.03, H(7.8), H(8.0), 0.016, C.stone);
      }
    }
    crowns(out, f, 0.39, L - 0.39, eave + 0.08, level);
  }
  extrude(out, 'trim', site.outline, eave - 0.14, eave + 0.145, C.cream);
  for (const sign of [-1, 1]) {
    const [a, b] = sign < 0 ? [-W, -2.81] : [2.81, W],
      u = sign * 5.86;
    face(out, 'masonry', F, a, b, floor, eave, 0, C.peach);
    const [p, q] = sign < 0 ? [-4.3, -2.81] : [2.81, 4.3];
    face(out, 'masonry', F, p, q, eave, H(10.26), 0, C.ochre);
    disc(out, F, u, H(5.82), 0.6, 0.022, [6, 10, 16, 20][level], C.deep);
    openingAt(out, F, u - 0.38, 2.12, 0.52, 2.42, 0.024, level);
    openingAt(out, F, u + 0.38, 2.12, 0.52, 2.42, 0.024, level);
    for (let i = 0; i < (level >= 2 ? 13 : 5); i++) {
      const n = level >= 2 ? 13 : 5,
        y = H(0.97 + (i * 7.75) / n),
        h = level >= 2 ? 0.166 : 0.18;
      face(out, 'trim', F, a + 0.02, a + 0.56, y, y + h, 0.032, C.cream);
      face(out, 'trim', F, b - 0.56, b - 0.02, y, y + h, 0.032, C.cream);
    }
    fbox(out, 'trim', F, a, b, eave - 0.42, eave - 0.21, 0, 0.15, C.cream);
  }
  portal(out, level);
  fbox(out, 'trim', F, -3.22, 3.22, H(10.16), H(10.44), -0.48, 0.171, C.cream);
  crowns(out, F, -3.18, 3.18, H(10.44), level);
}

function roofDome(out, level) {
  const { center, radius, drum, rise } = site.dome;
  const sides = [11, 20, 34, 48][level];
  const rings = [
    [-0.008, 0.87],
    [0.08, 0.98],
    [0.2, 1],
    [0.37, 0.938],
    [0.61, 0.78],
    [0.83, 0.54],
    [0.961, 0.272],
    [1, 0.035],
  ].map(([h, r]) => [drum - G + h * rise, r * radius]);
  profile(
    out,
    'dome',
    center,
    level === 0 ? rings.filter((_, i) => i % 2 === 0 || i === 7) : rings,
    sides,
    C.dome,
  );
  const tip = drum - G + rise;
  profile(
    out,
    'metal',
    center,
    [
      [tip - 0.09, 0.254],
      [tip + 0.26, 0.15],
      [tip + 0.47, 0.245],
      [tip + 0.68, 0.089],
      [tip + 0.84, 0.13],
      [tip + 1.34, 0.057],
    ],
    level >= 1 ? 8 : 5,
    C.brass,
  );
  crescent(out, center, tip + 1.48, 0.22, level);
  if (level < 2) return;
  const n = level === 3 ? 16 : 10;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      axis = [Math.cos(a), Math.sin(a)];
    const stripe = (ring, delta) => [
      center[0] + (ring[1] + 0.026) * Math.cos(a + delta),
      H(ring[0]),
      center[1] + (ring[1] + 0.026) * Math.sin(a + delta),
    ];
    for (let j = 1; j < rings.length - 1; j++) {
      const v = rings[j - 1],
        r = rings[j];
      quad4(
        out,
        'dome',
        stripe(v, 0.012),
        stripe(v, -0.012),
        stripe(r, -0.012),
        stripe(r, 0.012),
        i % 2 ? C.blue : C.aqua,
      );
    }
    if (i % 2 === 0) {
      const f = facade(
        center.map((v, j) => v + axis[j] * radius * 0.925),
        [axis[1], -axis[0]],
      );
      disc(out, f, 0, drum + rise * 0.39, 0.3, 0.038, level === 3 ? 12 : 8, C.deep);
      const point = center.map((v, j) => v + axis[j] * radius * 0.739);
      const copper = facade(point, [axis[1], -axis[0]]);
      const h = drum + rise * 0.66;
      quad4(
        out,
        'metal',
        copper.P(0, h - 0.124, 0.02),
        copper.P(0.11, h, 0.02),
        copper.P(0, h + 0.142, 0.02),
        copper.P(-0.11, h, 0.02),
        C.brass,
      );
    }
  }
}

function crescent(out, point, y, r, level) {
  const f = facade(point, F.along),
    n = level >= 2 ? 10 : 5;
  const p = (i, inside, d) => {
    const t = i / n,
      a = ((158 + 224 * t) * Math.PI) / 180;
    const h = r * (1 - (inside ? 0.47 * Math.sin(Math.PI * t) : 0));
    return f.P(Math.cos(a) * h, H(y) + Math.sin(a) * h, d);
  };
  for (let i = 0; i < n; i++) {
    for (const d of [-0.017, 0.017]) {
      const ring = [p(i, false, d), p(i + 1, false, d), p(i + 1, true, d), p(i, true, d)];
      if (i === 0) ring.pop();
      if (i === n - 1) ring.splice(2, 1);
      if (d < 0) ring.reverse();
      if (ring.length === 3) tri(out, 'metal', ...ring, C.brass);
      else quad4(out, 'metal', ...ring, C.brass);
    }
  }
}

function tower(out, { center, u }, level) {
  const n = [6, 12, 18, 24][level];
  fbox(out, 'masonry', F, u - 1.67, u + 1.67, eave - 0.24, H(12.24), -3.76, 0.038, C.ochre);
  fbox(out, 'trim', F, u - 1.8, u + 1.8, H(12.13), H(12.43), -3.87, 0.15, C.cream);
  profile(
    out,
    'dome',
    center,
    [[12.43, 1.73], ...(level === 0 ? [] : [[12.76, 1.6]]), [13.73, 1.27]],
    level === 0 ? 6 : 8,
    C.slate,
  );
  const shaft = [
    [13.62, 1.24],
    [14.45, 1.24],
    [17.1, 1.11],
    [20.46, 1.08],
    [25.31, 0.96],
    [28.12, 0.84],
  ];
  profile(
    out,
    'masonry',
    center,
    level === 0 ? [shaft[0], shaft[2], shaft.at(-1)] : shaft,
    level === 0 ? 6 : 8,
    C.peach,
  );
  for (const [y, r, major] of [
    [16.04, 1.44, false],
    [23.21, 1.65, true],
  ]) {
    const rings = [
      [y - 0.93, 1.08],
      [y - 0.59, r * 0.87],
      [y - 0.21, r],
      [y, r + 0.035],
      [y + 0.17, r],
    ];
    profile(out, 'trim', center, level === 0 ? [rings[0], rings[2], rings[4]] : rings, n, C.stone);
    if (level < 1) continue;
    const count = major ? (level >= 2 ? 14 : 8) : 8;
    for (let i = 0; i < count; i++) {
      const a = (2 * Math.PI * i) / count;
      const p = [center[0] + r * 0.91 * Math.cos(a), center[1] + r * 0.91 * Math.sin(a)];
      const h = major ? 1.18 : 0.74;
      profile(
        out,
        'trim',
        p,
        [
          [y + 0.08, 0.082],
          [y + h - 0.19, 0.073],
          [y + h - 0.055, 0.12],
          [y + h, 0],
        ],
        level >= 2 ? 6 : 4,
        C.stone,
      );
      if (level >= 2 && major) {
        const b = a + (2 * Math.PI) / count;
        const q = [center[0] + r * 0.91 * Math.cos(b), center[1] + r * 0.91 * Math.sin(b)];
        beam(
          out,
          'metal',
          [p[0], H(y + 0.8), p[1]],
          [q[0], H(y + 0.8), q[1]],
          0.043,
          0.044,
          C.brass,
        );
      }
    }
  }
  profile(
    out,
    'trim',
    center,
    [[27.63, 0.9], ...(level === 0 ? [] : [[27.84, 1.11]]), [28.17, 1.31], [28.51, 1.19]],
    n,
    C.stone,
  );
  const cap = [
    [28.47, 1.19],
    [28.64, 0.99],
    [29.1, 0.48],
    [29.64, 0.396],
    [30.02, 0.48],
    [30.31, 0.6],
    [30.64, 0.58],
    [31.1, 0.38],
    [31.6, 0.085],
  ];
  profile(out, 'dome', center, level === 0 ? cap.filter((_, i) => i % 2 === 0) : cap, n, C.slate);
  profile(
    out,
    'metal',
    center,
    [
      [31.58, 0.093],
      ...(level === 0
        ? []
        : [
            [31.91, 0.104],
            [32.1, 0.058],
            [32.48, 0.045],
          ]),
      [32.61, 0.046],
    ],
    level >= 2 ? 8 : 5,
    C.brass,
  );
  crescent(out, center, 32.78, 0.28, level);
  if (level < 1) return;
  for (const d of [-0.63, 0, 0.63]) openingAt(out, F, u + d, 9.72, 0.34, 1.66, 0.057, level);
  for (let i = 0; i < 8; i++) {
    const a = (2 * Math.PI * i) / 8;
    const t = [Math.cos(a), Math.sin(a)],
      f = facade(
        center.map((x, j) => x + t[j] * 1.106),
        [t[1], -t[0]],
      );
    openingAt(out, f, 0, 17.18, 0.461, 2.4, 0.036, level);
    if (level >= 2) {
      const upperF = facade(
        center.map((x, j) => x + t[j] * 0.956),
        [t[1], -t[0]],
      );
      openingAt(out, upperF, 0, 24.2, 0.45, 2.25, 0.024, level);
      for (const h of [18.0, 19.06, 20.5, 21.37, 22.24, 26.84])
        face(out, 'trim', f, -0.34, 0.34, H(h), H(h + 0.102), 0.041, C.stone);
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  hall(out, level);
  roofDome(out, level);
  for (const towerPosition of site.towerPositions) tower(out, towerPosition, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
