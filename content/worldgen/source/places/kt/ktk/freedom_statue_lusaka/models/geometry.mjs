/**
 * The Freedom Statue on Independence Avenue: a dark bronze man in shorts who holds up both hands
 * with the broken chain. One foot stands on a rock. The tall painted plinth carries his word on
 * its front (+Z). y = 0 is the paving in front of the plinth.
 */
import {
  beamPath,
  cross,
  loft,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  foot: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  letter: {
    slot: 'door',
    localRef: 'palette:#4a4c4b',
    name: 'Letters on the plinth',
    roughness: 0.6,
  },
  // The generator smooths this slot, so only the bronze may use it.
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.5, metallic: 0.2 },
};
const frame = rgb('aca78f'),
  panel = rgb('e4e4e0'),
  slab = rgb('cdced0'),
  ink = rgb('4a4c4b');
const skin = rgb('45463f'),
  cloth = rgb('3b3c37'),
  chain = rgb('33342f'),
  deep = rgb('1f201d');

const FOOT = -1.1;
/** Top of the painted plinth, of the two slabs on it and of the bronze base plate. */
const PLINTH = 3.25;
const BASE = 3.97;

/** Capital letters as strokes on a unit box. */
const LETTERS = {
  F: [0, 0, 0, 1, 0, 1, 1, 1, 0, 0.52, 0.8, 0.52],
  R: [0, 0, 0, 1, 0, 1, 1, 0.9, 1, 0.9, 1, 0.6, 1, 0.6, 0, 0.5, 0.35, 0.5, 1, 0],
  E: [0, 0, 0, 1, 0, 1, 1, 1, 0, 0.52, 0.8, 0.52, 0, 0, 1, 0],
  D: [0, 0, 0, 1, 0, 1, 0.65, 1, 0.65, 1, 1, 0.7, 1, 0.7, 1, 0.3, 1, 0.3, 0.65, 0, 0.65, 0, 0, 0],
  O: [
    0.3, 0, 0, 0.3, 0, 0.3, 0, 0.7, 0, 0.7, 0.3, 1, 0.3, 1, 0.7, 1, 0.7, 1, 1, 0.7, 1, 0.7, 1, 0.3, 1,
    0.3, 0.7, 0, 0.7, 0, 0.3, 0,
  ],
  M: [0, 0, 0, 1, 0, 1, 0.5, 0.2, 0.5, 0.2, 1, 1, 1, 1, 1, 0],
};

function lettering(out, F, text, u, y, w, h, pitch, weight, d) {
  [...text].forEach((ch, k) => {
    const s = LETTERS[ch];
    const u0 = u + (k - (text.length - 1) / 2) * pitch - w / 2;
    for (let i = 0; i < s.length; i += 4) {
      const a = [u0 + s[i] * w, y + s[i + 1] * h];
      const b = [u0 + s[i + 2] * w, y + s[i + 3] * h];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [du, dv] = [((b[0] - a[0]) / len) * weight, ((b[1] - a[1]) / len) * weight];
      quad4(
        out,
        'letter',
        F.P(a[0] - dv, a[1] + du, d),
        F.P(a[0] + dv, a[1] - du, d),
        F.P(b[0] + dv, b[1] - du, d),
        F.P(b[0] - dv, b[1] + du, d),
        ink,
      );
    }
  });
}

function plinth(out, detail) {
  const [w, d] = [1.775, 1.5];
  abox(out, 'foot', [-w, FOOT, -d], [w, 0.05, d], frame, { bottom: false });
  abox(out, 'stone', [-w, 0.05, -d], [w, PLINTH, d], frame, { bottom: false });
  abox(out, 'stone', [-1.62, PLINTH, -1.35], [1.62, 3.6, 1.35], slab, { bottom: false });
  abox(out, 'stone', [-1.12, 3.6, -1], [1.12, 3.9, 1], slab, { bottom: false });
  const F = facade([0, d], [1, 0]);
  fbox(out, 'stone', F, -1.62, 1.62, 0.88, 3.06, 0, 0.05, panel, { bottom: true });
  lettering(out, F, 'FREEDOM', 0, 0.98, 0.3, 0.5, 0.46, detail > 1 ? 0.03 : 0.04, 0.09);
}

/** Smooth curve through rows of numbers, `n` pieces between two rows. */
function curve(rows, n) {
  const at = (i) => rows[Math.min(rows.length - 1, Math.max(0, i))];
  const points = [];
  for (let i = 0; i + 1 < rows.length; i++)
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      points.push(
        q.map(
          (v, k) =>
            v +
            (t * (r[k] - p[k])) / 2 +
            t * t * (p[k] - 2.5 * v + 2 * r[k] - s[k] / 2) +
            t * t * t * (1.5 * v - p[k] / 2 - 1.5 * r[k] + s[k] / 2),
        ),
      );
    }
  return [...points, rows.at(-1)];
}

/**
 * A limb through rows [x, y, z, half width, half depth], heights above the bronze base. The half
 * depth points along `front` as far as the direction of the limb allows.
 */
function limb(out, rows, sides, n, color, front = [0, 0, 1]) {
  const p = n ? curve(rows, n) : rows;
  const rings = p.map((row, i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)];
    const d = normalize([0, 1, 2].map((k) => b[k] - a[k]));
    const r = normalize(cross(d, front));
    const s = cross(d, r);
    return Array.from({ length: sides }, (_, j) => {
      const t = (j * 2 * Math.PI) / sides;
      return [0, 1, 2].map(
        (k) =>
          row[k] + (k === 1 ? BASE : 0) + r[k] * row[3] * Math.cos(t) + s[k] * row[4] * Math.sin(t),
      );
    });
  });
  loft(out, 'bronze', rings, color);
}

const bell = (v, center, width) => Math.exp(-(((v - center) / width) ** 2));
/** How far chest and belly stand out in front, `u` meters beside the middle at height `y`. */
const relief = (u, y) =>
  0.03 * bell(Math.abs(u), 0.15, 0.13) * bell(y, 2.13, y < 2.13 ? 0.1 : 0.16) +
  0.016 * bell(Math.abs(u), 0.075, 0.05) * bell(y, 1.8, 0.13) -
  0.018 * bell(u, 0, 0.045) * bell(y, 1.95, 0.27);

/** The torso: ellipses [x, y, z, half width, half depth, rise toward +x]. */
function trunk(out, rows, sides, n, color, shape = () => 0) {
  const rings = (n ? curve(rows, n) : rows).map(([x, y, z, w, d, tilt]) =>
    Array.from({ length: sides }, (_, j) => {
      const t = (-j * 2 * Math.PI) / sides;
      const u = w * Math.cos(t);
      const front = Math.max(0, Math.sin(t));
      return [x + u, BASE + y + tilt * u, z + d * Math.sin(t) + front * shape(u, y + tilt * u)];
    }),
  );
  loft(out, 'bronze', rings, color);
}

const ball = (out, [x, y, z], radii, color, sides, rows) =>
  sphere(out, 'bronze', [x, BASE + y, z], radii, color, sides, rows);

function body(out, detail) {
  const sides = [6, 9, 16, 24][detail];
  const thin = [5, 7, 12, 18][detail];
  const n = [0, 1, 3, 5][detail];
  const back = [
    [0.02, 1.4, 0, 0.28, 0.2, 0],
    [0.03, 1.58, 0, 0.292, 0.195, 0],
    [0.02, 1.74, 0.01, 0.302, 0.2, 0.04],
    [0, 1.9, 0.02, 0.33, 0.215, 0.08],
    [-0.02, 2.07, 0.03, 0.358, 0.225, 0.14],
    [-0.04, 2.22, 0.03, 0.362, 0.215, 0.2],
    [-0.07, 2.34, 0.025, 0.27, 0.165, 0.2],
    [-0.12, 2.42, 0.035, 0.165, 0.138, 0.1],
    [-0.17, 2.51, 0.055, 0.12, 0.122, 0],
    [-0.205, 2.6, 0.07, 0.112, 0.115, 0],
  ];
  trunk(out, back, detail > 1 ? sides * 2 - 8 : sides, n && n - 1, skin, detail > 1 ? relief : undefined);
  // Shorts: a waistband, the seat and two flared legs.
  const seat = [
    [0.03, 1.63, 0, 0.3, 0.21, 0],
    [0.03, 1.5, 0, 0.325, 0.24, 0],
    [0.03, 1.38, 0.01, 0.335, 0.25, 0],
    [0.02, 1.25, 0.03, 0.25, 0.205, 0],
  ].reverse();
  trunk(out, detail ? seat : [seat[0], seat[2], seat[3]], sides, detail > 1 ? 2 : 0, cloth);
  if (detail > 1)
    trunk(
      out,
      [
        [0.03, 1.57, 0, 0.32, 0.23, 0],
        [0.03, 1.655, 0, 0.311, 0.221, 0],
      ],
      sides,
      0,
      cloth,
    );
  limb(
    out,
    [
      [-0.12, 1.42, 0, 0.19, 0.205],
      [-0.135, 1.24, 0.02, 0.195, 0.205],
      [-0.145, 1.07, 0.025, 0.205, 0.21],
    ],
    sides,
    detail > 1 ? 2 : 0,
    cloth,
  );
  limb(
    out,
    [
      [0.16, 1.42, 0.04, 0.19, 0.205],
      [0.25, 1.35, 0.23, 0.19, 0.2],
      [0.33, 1.275, 0.41, 0.19, 0.185],
    ],
    sides,
    detail > 1 ? 2 : 0,
    cloth,
    [0, 1, 0],
  );
  const pick = (rows, keep) => (detail ? rows : keep.map((i) => rows[i]));
  // The straight leg.
  limb(
    out,
    pick(
      [
        [-0.14, 1.16, 0.02, 0.155, 0.16],
        [-0.15, 0.98, 0.03, 0.132, 0.138],
        [-0.155, 0.82, 0.045, 0.108, 0.112],
        [-0.16, 0.72, 0.03, 0.1, 0.104],
        [-0.165, 0.54, -0.01, 0.114, 0.12],
        [-0.17, 0.33, -0.025, 0.08, 0.086],
        [-0.172, 0.16, -0.03, 0.062, 0.07],
        [-0.174, 0.05, -0.03, 0.07, 0.08],
      ],
      [0, 2, 4, 7],
    ),
    thin,
    n,
    skin,
  );
  // The bent leg on the rock.
  limb(
    out,
    pick(
      [
        [0.29, 1.32, 0.33, 0.152, 0.152],
        [0.345, 1.25, 0.46, 0.132, 0.134],
        [0.38, 1.17, 0.525, 0.115, 0.118],
        [0.41, 1.07, 0.525, 0.1, 0.104],
        [0.465, 0.87, 0.47, 0.108, 0.118],
        [0.525, 0.65, 0.435, 0.076, 0.084],
        [0.565, 0.51, 0.42, 0.061, 0.068],
        [0.575, 0.42, 0.42, 0.068, 0.078],
      ],
      [0, 2, 4, 7],
    ),
    thin,
    n,
    skin,
    [0.2, 0.35, 0.9],
  );
  const foot = (x, y, z, turn) =>
    limb(
      out,
      pick(
        [
          [-0.13, 0.065, 0.05, 0.05],
          [-0.05, 0.08, 0.072, 0.075],
          [0.09, 0.075, 0.08, 0.07],
          [0.24, 0.05, 0.088, 0.045],
          [0.34, 0.035, 0.05, 0.028],
        ],
        [0, 2, 4],
      ).map(([s, h, w, t]) => [x + s * turn, y + h, z + s, w, t]),
      Math.max(5, thin - 4),
      detail > 1 ? 2 : 0,
      skin,
      [0, 1, 0],
    );
  foot(-0.174, 0, -0.03, -0.15);
  foot(0.575, 0.375, 0.42, 0.2);
  arms(out, thin, n, pick);
  head(out, detail);
}

const FISTS = [
  [-0.62, 3.12, 0.24],
  [0.36, 3.55, 0.25],
];
function arms(out, thin, n, pick) {
  limb(
    out,
    pick(
      [
        [-0.25, 2.17, 0.03, 0.14, 0.14],
        [-0.4, 2.185, 0.05, 0.162, 0.16],
        [-0.6, 2.18, 0.12, 0.13, 0.132],
        [-0.79, 2.21, 0.17, 0.104, 0.108],
        [-0.905, 2.3, 0.195, 0.09, 0.094],
        [-0.89, 2.47, 0.21, 0.106, 0.108],
        [-0.81, 2.72, 0.22, 0.09, 0.092],
        [-0.71, 2.96, 0.23, 0.058, 0.062],
        [-0.63, 3.1, 0.235, 0.053, 0.058],
      ],
      [0, 2, 4, 6, 8],
    ),
    thin,
    n,
    skin,
  );
  limb(
    out,
    pick(
      [
        [0.16, 2.27, 0.03, 0.14, 0.14],
        [0.29, 2.355, 0.06, 0.162, 0.16],
        [0.39, 2.54, 0.17, 0.13, 0.132],
        [0.455, 2.73, 0.27, 0.106, 0.108],
        [0.495, 2.91, 0.32, 0.086, 0.09],
        [0.5, 3.06, 0.31, 0.098, 0.1],
        [0.47, 3.26, 0.285, 0.08, 0.082],
        [0.42, 3.43, 0.26, 0.054, 0.058],
        [0.375, 3.53, 0.25, 0.05, 0.055],
      ],
      [0, 2, 4, 6, 8],
    ),
    thin,
    n,
    skin,
    [0.2, -0.3, 1],
  );
  for (const p of FISTS)
    ball(out, p, [0.105, 0.09, 0.095], skin, Math.max(5, thin - 2), thin > 7 ? 8 : 4);
}

/** The head leans toward the lower hand and looks a little toward the higher one. */
function head(out, detail) {
  const [cx, cy, cz] = [-0.235, 2.75, 0.095];
  const [yaw, lean] = [0.22, 0.1];
  const place = ([x, y, z]) => {
    const u = x * Math.cos(yaw) + z * Math.sin(yaw),
      w = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [
      cx + u * Math.cos(lean) - y * Math.sin(lean),
      cy + y * Math.cos(lean) + u * Math.sin(lean),
      cz + w,
    ];
  };
  const rows = [
    [-0.215, 0.045, 0.05, 0.075],
    [-0.18, 0.082, 0.1, 0.045],
    [-0.1, 0.122, 0.144, 0.015],
    [0, 0.142, 0.164, 0],
    [0.09, 0.146, 0.17, -0.01],
    [0.16, 0.114, 0.137, -0.015],
    [0.2, 0.06, 0.075, -0.018],
    [0.212, 0.015, 0.02, -0.018],
  ];
  const sides = [6, 9, 16, 24][detail];
  const shape = detail ? curve(rows, detail > 1 ? detail : 1) : [rows[0], rows[2], rows[4], rows[7]];
  loft(
    out,
    'bronze',
    shape.map(([y, w, d, z]) =>
      Array.from({ length: sides }, (_, j) => {
        const t = (-j * 2 * Math.PI) / sides;
        const p = place([w * Math.cos(t), y, z + d * Math.sin(t)]);
        return [p[0], BASE + p[1], p[2]];
      }),
    ),
    skin,
  );
  if (detail < 2) return;
  const bit = (p, radii, color, s = 10, r = 6) => ball(out, place(p), radii, color, s, r);
  bit([0, -0.015, 0.165], [0.028, 0.05, 0.034], skin);
  bit([0, -0.045, 0.165], [0.042, 0.022, 0.028], skin);
  bit([0, -0.105, 0.143], [0.047, 0.024, 0.022], deep);
  for (const e of [-1, 1]) {
    bit([e * 0.052, 0.022, 0.146], [0.026, 0.014, 0.014], deep);
    bit([e * 0.055, 0.052, 0.146], [0.045, 0.016, 0.022], skin);
    bit([e * 0.146, -0.01, 0.0], [0.02, 0.045, 0.03], skin);
  }
}

/** One link: an oval of round iron around `center`; `long` and `wide` span its plane. */
function link(out, detail, center, long, wide, { half = 0.165, open = 0 } = {}) {
  const l = normalize(long);
  const k = l[0] * wide[0] + l[1] * wide[1] + l[2] * wide[2];
  const w = normalize(wide.map((v, i) => v - k * l[i]));
  const n = [6, 6, 10, 18][detail];
  const c = [center[0], center[1] + BASE, center[2]];
  // An open link starts and ends beside the break at its far end.
  const points = Array.from({ length: open ? n + 1 : n }, (_, i) => {
    const t = open ? open + ((2 * Math.PI - 2 * open) * i) / n : (2 * Math.PI * i) / n;
    const [a, b] = [Math.cos(t), Math.sin(t)];
    const s = 1 / (Math.abs(a) ** 3 + Math.abs(b) ** 3) ** (1 / 3);
    return c.map((v, j) => v + l[j] * a * s * half + w[j] * b * s * 0.085);
  });
  beamPath(out, 'bronze', points, 0.058, 0.058, chain, !open);
}

const X = [1, 0, 0],
  Z = [0, 0, 1];
/** Links from each fist down past the arm: center, direction, width. */
const CHAINS = [
  {
    broken: [[-0.46, 3.22, 0.27], [1, 0.36, 0], [0, 1, 0.1]],
    links: [
      [[-0.66, 3.29, 0.23], [-0.5, 0.35, 0], [0, 1, 0]],
      [[-0.85, 3.01, 0.2], [0.05, 1, 0], X],
      [[-0.79, 2.77, 0.34], [-0.35, 1, 0.1], Z],
      [[-0.69, 2.55, 0.37], [-0.35, 1, 0], X],
      [[-0.6, 2.32, 0.35], [-0.3, 1, 0.1], Z],
      [[-0.56, 2.08, 0.32], [0, 1, 0], X],
    ],
  },
  {
    broken: [[0.19, 3.52, 0.27], [-1, -0.12, 0], [0, 1, 0.1]],
    links: [
      [[0.31, 3.38, 0.35], [0.4, -1, 0], X],
      [[0.5, 3.25, 0.4], [1, -0.6, 0], Z],
      [[0.64, 3.01, 0.36], [0.05, 1, 0], X],
      [[0.62, 2.76, 0.34], [0.12, 1, 0], Z],
      [[0.575, 2.52, 0.33], [0.2, 1, 0], X],
      [[0.545, 2.29, 0.33], [0.6, 0.7, 0.2], [0.6, -0.6, 0]],
    ],
  },
];
function chains(out, detail) {
  for (const { broken, links } of CHAINS) {
    if (detail === 0) {
      const path = [broken[0], ...links.slice(1).map(([c]) => c)].filter((_, i) => i % 2 === 0);
      beamPath(
        out,
        'bronze',
        path.map(([x, y, z]) => [x, y + BASE, z]),
        0.13,
        0.1,
        chain,
      );
      continue;
    }
    link(out, detail, ...broken, { half: 0.23, open: 0.5 });
    for (const [center, long, wide] of links) link(out, detail, center, long, wide);
  }
}

/** The bronze base plate and the rock under the raised foot. */
function rock(out, detail) {
  const sides = [7, 9, 14, 20][detail];
  const plate = (y, grow) =>
    Array.from({ length: sides + 4 }, (_, i) => {
      const t = (-i * 2 * Math.PI) / (sides + 4);
      const [a, b] = [Math.cos(t), Math.sin(t)];
      const s = 1 / (a ** 6 + b ** 6) ** (1 / 6);
      return [a * s * (0.88 + grow), y, 0.08 + b * s * (0.72 + grow)];
    });
  loft(out, 'bronze', [plate(3.88, 0.01), plate(BASE, 0)], chain);
  const ring = (y, x, z, rx, rz, rough) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (-i * 2 * Math.PI) / sides;
      const k = 1 + rough * Math.sin(i * 2.4 + y * 5) * 0.09;
      return [x + rx * k * Math.cos(t), BASE + y, z + rz * k * Math.sin(t)];
    });
  const rows = [
    ring(-0.02, 0.45, 0.34, 0.42, 0.42, 1),
    ring(0.14, 0.48, 0.36, 0.37, 0.4, 1),
    ring(0.27, 0.53, 0.4, 0.31, 0.36, 1),
    ring(0.36, 0.56, 0.44, 0.24, 0.32, 0.6),
    ring(0.385, 0.57, 0.46, 0.15, 0.24, 0),
  ];
  loft(out, 'bronze', detail ? rows : [rows[0], rows[2], rows[4]], chain);
}

function build(out, detail) {
  plinth(out, detail);
  rock(out, detail);
  body(out, detail);
  chains(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
