import {
  cross,
  normalize,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { lettering } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';

const verdigris = rgb('75a393');
const foldGreen = rgb('649589');
const brightGreen = rgb('83ad9a');
const darkGreen = rgb('395a54');
const gold = rgb('d4a64a');
const tau = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

/** Twisted cloth and swept joints need independent triangle normals on each panel. */
function loft(out, slot, rings, tint) {
  for (let r = 1; r < rings.length; r++) {
    const lower = rings[r - 1];
    const upper = rings[r];
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      tri(out, slot, lower[i], lower[j], upper[j], tint);
      tri(out, slot, lower[i], upper[j], upper[i], tint);
    }
  }
  for (const [ring, bottom] of [
    [rings[0], true],
    [rings.at(-1), false],
  ]) {
    const center = ring.reduce((p, q) => p.map((n, k) => n + q[k] / ring.length), [0, 0, 0]);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      const [a, b] = bottom ? [ring[j], ring[i]] : [ring[i], ring[j]];
      tri(out, slot, center, a, b, tint);
    }
  }
}

/** Interpolate measured silhouette sections and place their detail rings at each LOD. */
function sample(profile, divisions) {
  const rows = [];
  for (let i = 0; i + 1 < profile.length; i++) {
    for (let j = 0; j < divisions; j++) {
      rows.push(profile[i].map((x, k) => mix(x, profile[i + 1][k], j / divisions)));
    }
  }
  return [...rows, profile.at(-1)];
}

const robe = [
  [0.02, -0.1, -0.18, 4.65, 3.14],
  [1.1, -0.24, -0.21, 3.72, 2.92],
  [4.7, -0.2, -0.33, 3.25, 2.48],
  [9.2, -0.04, -0.28, 3.38, 2.61],
  [13.8, -0.05, -0.23, 3.81, 2.79],
  [18.1, -0.24, -0.2, 4.23, 3.02],
  [22.7, -0.35, -0.02, 4.22, 2.88],
  [26.1, -0.68, 0.13, 3.76, 2.35],
  [27.65, -0.32, 0.06, 3.02, 1.76],
  [29.04, -0.08, -0.12, 0.96, 0.84],
];

function garments(out, level) {
  const rings = [7, 12, 34, 56][level];
  const folds = [0.35, 0.69, 0.96, 1][level];
  const dressProfile = level === 0 ? robe.filter((_, i) => [0, 2, 4, 6, 8, 9].includes(i)) : robe;
  const underdress = sample(dressProfile, [1, 1, 2, 3][level]).map(([height, x, z, width, depth]) =>
    Array.from({ length: rings }, (_, i) => {
      const angle = (i * tau) / rings;
      const sweep = angle - height * 0.055 - 0.12 * Math.sin(height * 0.38);
      const verticalPleat =
        0.27 * Math.sin(8 * sweep) + 0.17 * Math.cos(13 * sweep + height * 0.27);
      const pooledHem = 0.26 * Math.cos(3 * sweep) * Math.max(0, 1 - height / 4.7);
      const radius = folds * (verticalPleat + pooledHem) * Math.min(1, (29.1 - height) * 0.27);
      const underCape = level === 0 ? 1 : 1 - 0.16 * Math.min(1, Math.max(0, (height - 3) / 9));
      return [
        x + (width * underCape + radius) * Math.sin(angle),
        height,
        z + (depth * underCape + radius) * Math.cos(angle),
      ];
    }),
  );
  loft(out, 'copper', underdress, verdigris);
  const cape = [
    [8.2, 0.32, -0.05, 3.68, 3.05, 3.91],
    [11.3, 0.23, 0.07, 3.9, 3.18, 3.25],
    [15.8, 0.31, 0.15, 4.2, 3.32, 2.55],
    [19.9, 0.54, 0.09, 4.39, 3.41, 1.66],
    [23.9, 0.47, 0.05, 4.05, 3.18, 0.95],
    [27.0, 0.15, 0.01, 3.25, 2.19, 0.69],
    [28.43, 0.17, 0.08, 1.5, 1.39, 0.38],
    [28.91, 0.03, 0.03, 1.0, 0.95, 0.1],
  ];
  if (level === 0) return;
  const topCape = sample(cape, [1, 1, 2, 3][level]).map(([height, x, z, width, depth, swing]) =>
    Array.from({ length: rings }, (_, i) => {
      const angle = (i * tau) / rings;
      const twist = angle + 0.089 * (height - 23) + 0.21 * Math.sin(angle * 2.0);
      const draped =
        folds *
        (0.38 * Math.cos(twist * 5) + 0.11 * Math.cos(twist * 9 + 0.46)) *
        Math.min(1, (29.1 - height) * 0.54);
      return [
        x + (width + draped) * Math.sin(angle),
        height + swing * Math.sin(angle + 0.17),
        z + (depth + draped) * Math.cos(angle),
      ];
    }),
  );
  loft(out, 'copper', topCape, brightGreen);
}

/** Loft a sequence of elliptic sections perpendicular to a sculpturally posed limb. */
function sweep(out, slot, sections, sides, tint, ripples = 0) {
  const rings = sections.map(([x, y, z, across, deep], k) => {
    const previous = sections[Math.max(0, k - 1)];
    const next = sections[Math.min(sections.length - 1, k + 1)];
    const axis = normalize([next[0] - previous[0], next[1] - previous[1], next[2] - previous[2]]);
    const around = normalize(cross(axis, [0, 0, 1]));
    const front = cross(around, axis);
    return Array.from({ length: sides }, (_, i) => {
      const angle = (i * tau) / sides;
      const dr = ripples * Math.cos(5 * angle + k * 0.76);
      const u = (across + dr) * Math.sin(angle);
      const v = (deep + dr) * Math.cos(angle);
      return [
        x + around[0] * u + front[0] * v,
        y + around[1] * u + front[1] * v,
        z + around[2] * u + front[2] * v,
      ];
    });
  });
  loft(out, slot, rings, tint);
}

function raisedArm(out, level) {
  const sides = [5, 7, 16, 24][level];
  sweep(
    out,
    'copper',
    [
      [-2.16, 25.5, 0.1, 1.47, 1.46],
      [-3.65, 26.94, 0.16, 1.99, 1.7],
      [-4.6, 29.0, 0.3, 1.56, 1.4],
      [-5.03, 30.72, 0.56, 1.19, 1.17],
      [-5.12, 31.55, 0.67, 1.15, 1.03],
    ].filter((_, i) => level > 0 || i % 2 === 0),
    sides,
    foldGreen,
    level ? 0.22 : 0,
  );
  sweep(
    out,
    'copper',
    [
      [-5.13, 30.88, 0.64, 1.06, 1.02],
      [-5.39, 32.48, 0.73, 1.12, 1.02],
      [-5.94, 34.0, 0.74, 0.91, 0.87],
      [-6.25, 35.25, 0.73, 0.89, 0.79],
      [-6.78, 36.98, 0.76, 0.79, 0.71],
      [-7.24, 38.9, 0.74, 0.56, 0.56],
    ].filter((_, i) => level > 0 || [0, 2, 5].includes(i)),
    sides,
    verdigris,
  );
  sweep(
    out,
    'copper',
    [
      [-7.24, 38.58, 0.73, 0.54, 0.54],
      [-7.4, 39.56, 0.82, 0.73, 0.62],
      [-7.52, 40.72, 0.89, 0.71, 0.6],
      [-7.54, 41.25, 0.84, 0.53, 0.54],
    ].filter((_, i) => level > 0 || [0, 2, 3].includes(i)),
    sides,
    verdigris,
  );
  if (level > 1) {
    for (let digit = 0; digit < 4; digit++) {
      const y = 39.53 + digit * 0.37;
      sweep(
        out,
        'copper',
        [
          [-7.92, y, 0.82, 0.2, 0.25],
          [-7.9, y + 0.05, 1.36, 0.22, 0.22],
          [-7.58, y + 0.08, 1.43, 0.18, 0.2],
          [-7.31, y + 0.12, 1.19, 0.16, 0.16],
        ],
        8,
        brightGreen,
      );
    }
  }
  const torch = [-7.63, 0.7];
  const stem = [
    [40.85, 0.29],
    [42.4, 0.42],
    [42.73, 0.68],
    [43.05, 1.16],
    [43.52, 1.42],
    [43.83, 1.35],
    [43.99, 0.91],
  ];
  lathe(
    out,
    'copper',
    torch,
    stem
      .filter((_, i) => level > 0 || [0, 1, 4, 6].includes(i))
      .map(([height, r]) => [height, r, r]),
    sides,
    verdigris,
  );
  const flame = [
    [43.74, -7.61, 0.68, 0.78, 0.65],
    [44.14, -7.58, 0.65, 0.94, 0.7],
    [44.95, -7.33, 0.68, 0.72, 0.58],
    [45.6, -7.05, 0.47, 0.44, 0.38],
    [46.05, -6.85, 0.47, 0.026, 0.028],
  ];
  const flameRings = flame
    .filter((_, i) => level > 0 || [0, 2, 4].includes(i))
    .map(([height, x, z, w, d], k) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (i * tau) / sides;
        const ridge = 1 + (level > 0 ? 0.27 * Math.cos(a * 5 + k * 0.41) : 0);
        return [x + w * ridge * Math.sin(a), height, z + d * ridge * Math.cos(a)];
      }),
    );
  loft(out, 'gold', flameRings, gold);
}

function foreheadAndCrown(out, level) {
  const sides = [6, 12, 32, 56][level];
  const profile = [
    [28.57, -0.09, -0.02, 0.86, 0.82],
    [29.18, -0.12, 0.25, 0.85, 0.79],
    [29.53, -0.18, 0.44, 0.78, 1.02],
    [29.95, -0.22, 0.28, 1.02, 1.19],
    [30.47, -0.25, 0.19, 1.27, 1.28],
    [31.1, -0.29, 0.14, 1.47, 1.35],
    [31.85, -0.29, 0.03, 1.53, 1.53],
    [32.55, -0.27, -0.12, 1.5, 1.58],
    [33.2, -0.19, -0.2, 1.38, 1.5],
    [33.65, -0.19, -0.23, 1.16, 1.29],
    [33.86, -0.19, -0.23, 0.65, 0.81],
  ];
  const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
  const head = sample(
    level === 0 ? profile.filter((_, i) => [0, 2, 5, 7, 10].includes(i)) : profile,
    [1, 1, 2, 3][level],
  );
  const headRings = head.map(([y, cx, cz, w, d]) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (i * tau) / sides,
        sine = Math.sin(angle),
        front = Math.cos(angle);
      const x = w * sine,
        abs = Math.abs(x);
      const mask = Math.max(0, front);
      const relief =
        0.48 * gauss(x, 0.33) * gauss(y - 31.31, 0.67) +
        0.3 * gauss(x, 0.45) * gauss(y - 30.99, 0.22) +
        0.14 * gauss(x, 0.57) * gauss(y - 30.34, 0.2) -
        0.11 * gauss(x, 0.58) * gauss(y - 30.27, 0.038) +
        0.16 * gauss(abs - 0.66, 0.46) * gauss(y - 32.03, 0.18) -
        0.17 * gauss(abs - 0.66, 0.37) * gauss(y - 31.81, 0.23) +
        0.08 * gauss(abs - 0.6, 0.29) * gauss(y - 31.78, 0.13) +
        0.12 * gauss(abs - 0.96, 0.38) * gauss(y - 31.25, 0.34);
      return [
        cx + x,
        y,
        cz + d * front + mask * mask * (level > 0 ? relief : 0.13 * gauss(y - 31.5, 0.45)),
      ];
    }),
  );
  loft(out, 'copper', headRings, verdigris);
  if (level > 0) {
    for (const sign of [-1, 1]) {
      sphere(
        out,
        'copper',
        [-0.24 + 1.39 * sign, 31.51, -0.24],
        [0.27, 0.61, 0.37],
        foldGreen,
        8,
        5,
      );
      sweep(
        out,
        'copper',
        [
          [-0.23 + 1.23 * sign, 32.5, -0.52, 0.51, 0.58],
          [-0.24 + 1.34 * sign, 31.47, -0.68, 0.45, 0.52],
          [-0.2 + 1.15 * sign, 30.58, -0.75, 0.4, 0.49],
          [-0.16 + 0.89 * sign, 29.22, -0.91, 0.28, 0.34],
          [-0.13 + 0.69 * sign, 28.78, -0.92, 0.12, 0.17],
        ],
        [6, 8, 12, 16][level],
        foldGreen,
        level > 1 ? 0.07 : 0.03,
      );
    }
  }
  const crowntip = [
    [-4.88, 34.07, -0.83],
    [-4.8, 35.97, -0.26],
    [-2.94, 37.87, -0.16],
    [-0.19, 38.31, -0.1],
    [2.61, 37.64, -0.13],
    [4.47, 35.92, -0.27],
    [4.47, 34.06, -0.76],
  ];
  const crownBase = [-0.19, 33.35, -0.29];
  const crownRings = [
    [32.77, 1.55, 1.54],
    [33.05, 1.77, 1.67],
    [33.98, 1.77, 1.67],
    [34.12, 1.58, 1.6],
  ];
  lathe(out, 'copper', [crownBase[0], crownBase[2]], crownRings, sides, brightGreen);
  if (level > 0) {
    for (let i = 0; i < 25; i++) {
      const theta = -1.94 + i * (3.88 / 24),
        half = 0.056;
      const p = (a, y) => [
        crownBase[0] + 1.785 * Math.sin(a),
        y,
        crownBase[2] + 1.685 * Math.cos(a),
      ];
      quad4(
        out,
        'dark',
        p(theta - half, 33.25),
        p(theta + half, 33.25),
        p(theta + half, 33.79),
        p(theta - half, 33.79),
        darkGreen,
      );
    }
  }
  for (const [i, apex] of crowntip.entries()) {
    const direction = ((i - 3) * Math.PI) / 7.7;
    const x = crownBase[0] + 1.68 * Math.sin(direction),
      y = 33.52 + 0.39 * Math.cos(direction);
    const z = -0.38 + 0.31 * Math.cos(direction);
    const base = [
      [x - 0.21, y, z],
      [x, y - 0.12, z - 0.22],
      [x + 0.21, y, z],
      [x, y + 0.12, z + 0.2],
    ];
    for (let p = 0; p < 4; p++) tri(out, 'copper', base[p], base[(p + 1) % 4], apex, verdigris);
  }
}

function lowerArmAndTablet(out, level) {
  const sides = [6, 10, 14, 20][level];
  sweep(
    out,
    'copper',
    [
      [2.9, 25.6, 0.06, 1.4, 1.21],
      [4.12, 24.58, 0.09, 1.39, 1.31],
      [5.58, 21.17, -0.12, 1.45, 1.18],
      [6.04, 19.55, 0.48, 1.26, 1.19],
      [6.15, 20.19, 1.39, 1.1, 0.86],
      [6.05, 21.76, 2.03, 0.77, 0.69],
      [6.02, 23.01, 2.62, 0.64, 0.65],
    ],
    sides,
    foldGreen,
    level > 0 ? 0.19 : 0.0,
  );
  const center = [4.98, 21.31, 3.28];
  const along = normalize([0.569, 0.0, -0.822]);
  const vertical = normalize([0.38, 0.884, 0.263]);
  const outward = normalize(cross(along, vertical));
  const p = (u, v, d) => center.map((c, i) => c + u * along[i] + v * vertical[i] + d * outward[i]);
  const fill = [
    [-2.07, -3.6],
    [2.07, -3.6],
    [2.07, 2.8],
    [1.82, 3.37],
    [1.07, 3.6],
    [-1.13, 3.6],
    [-1.82, 3.37],
    [-2.07, 2.8],
  ];
  const back = fill.toReversed().map(([u, v]) => p(u, v, -0.305));
  const face = fill.map(([u, v]) => p(u, v, 0.305));
  for (let i = 1; i + 1 < face.length; i++) {
    tri(out, 'copper', face[0], face[i], face[i + 1], brightGreen);
    tri(out, 'copper', back[0], back[i], back[i + 1], foldGreen);
  }
  for (let i = 0; i < fill.length; i++) {
    const [a, b] = fill[i],
      [c, d] = fill[(i + 1) % fill.length];
    quad4(
      out,
      'copper',
      p(a, b, -0.305),
      p(c, d, -0.305),
      p(c, d, 0.305),
      p(a, b, 0.305),
      verdigris,
    );
  }
  if (level > 1) {
    for (let i = 0; i < 4; i++) {
      const alongSide = 2.0;
      const y = -0.52 + i * 0.36;
      const a = p(alongSide + 0.08, y, -0.5),
        b = p(alongSide + 0.16, y, 0.32),
        c = p(alongSide - 0.19, y + 0.08, 0.49);
      sweep(
        out,
        'copper',
        [
          [...a, 0.17, 0.23],
          [...b, 0.15, 0.24],
          [...c, 0.12, 0.15],
        ],
        8,
        verdigris,
      );
    }
  }
  if (level === 3) {
    // Engraved lettering is mapped on the visible plane of the tablet.
    const posedNormal = ([x, y, z]) =>
      along.map((component, i) => x * component + y * vertical[i] + z * outward[i]);
    const textSink = {
      addQuad(slot, ref, points, normal, uv, color) {
        out.addQuad(
          slot,
          ref,
          points.map((q) => p(...q)),
          posedNormal(normal),
          uv,
          color,
        );
      },
      addConvexPolygon(slot, ref, points, normal, uv, color) {
        out.addConvexPolygon(
          slot,
          ref,
          points.map((q) => p(...q)),
          posedNormal(normal),
          uv,
          color,
        );
      },
    };
    lettering(textSink, 'JULY IV', {
      width: 2.5,
      height: 0.44,
      y: 0.36,
      z: 0.325,
      stroke: 0.043,
      color: foldGreen,
      slot: 'copper',
    });
    lettering(textSink, 'MDCCLXXVI', {
      width: 3.35,
      height: 0.39,
      y: -0.3,
      z: 0.325,
      stroke: 0.042,
      color: foldGreen,
      slot: 'copper',
    });
  }
}

export function buildFigure(out, level) {
  garments(out, level);
  raisedArm(out, level);
  lowerArmAndTablet(out, level);
  foreheadAndCrown(out, level);
  if (level > 0) {
    // Planted and trailing sandals remain partly visible through the lower robe.
    sphere(
      out,
      'copper',
      [-1.63, 0.44, 2.52],
      [0.86, 0.37, 1.82],
      brightGreen,
      [6, 8, 12, 16][level],
      5,
    );
    sphere(
      out,
      'copper',
      [1.94, 0.59, -1.75],
      [0.81, 0.48, 1.69],
      foldGreen,
      [6, 8, 12, 16][level],
      5,
    );
    sphere(out, 'copper', [1.39, 27.48, 1.78], [0.45, 0.22, 0.45], brightGreen, 8, 5);
  }
}
