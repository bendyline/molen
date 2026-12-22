/**
 * Vijaya Stambha's skyline and district levels, from its master's storeys
 * (vijaya-stambha-model.mjs). Simplification tore the carved shaft into rings with sky between them;
 * here it is one closed wall on the stepped plan, with a cornice at every floor. The nearer levels
 * are reductions of the master.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  box,
  face,
  openBox,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import {
  light,
  plan,
  sand,
} from '../../../../../../../../packages/worldgen/scripts/vijaya-stambha-model.mjs';

export const surfaces = {
  yser_stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96, metallic: 0 },
  shadow: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};

const stone = 'yser_stone';
const shade = (k) => sand.map((value) => value * k);
// Carving, brackets and mouldings throw small shadows all over the shaft; from afar they are a tone.
const carved = shade(0.92),
  niche = shade(0.68),
  under = shade(0.84),
  cornice = sand,
  dark = [0.065, 0.047, 0.03];
const STOREYS = [
  [1.9, 6.25, 4.57],
  [6.25, 10.9, 4.57],
  [10.9, 14.85, 3.77],
  [14.85, 18.78, 3.73],
  [18.78, 22.7, 3.69],
  [22.7, 25.95, 3.64],
  [25.95, 28.7, 3.57],
];
const sides = [0, 1, 2, 3].map((side) => (side * Math.PI) / 2);

/** The stepped cross; from kilometers away its two steps are one. */
function outline(r, level) {
  if (level) return plan(r);
  const k = r * 0.46;
  return [
    [k, -r],
    [-k, -r],
    [-k, -k],
    [-r, -k],
    [-r, k],
    [-k, k],
    [-k, r],
    [k, r],
    [k, k],
    [r, k],
    [r, -k],
    [k, -k],
  ];
}

/** Walls through a profile of [height, reach, color of the band below]. */
function shaft(out, level, profile) {
  for (let j = 1; j < profile.length; j++) {
    const [[y0, r0], [y1, r1, color]] = [profile[j - 1], profile[j]];
    const low = outline(r0, level),
      high = outline(r1, level);
    low.forEach(([x, z], i) => {
      const k = (i + 1) % low.length;
      face(
        out,
        stone,
        [
          [x, y0, z],
          [low[k][0], y0, low[k][1]],
          [high[k][0], y1, high[k][1]],
          [high[i][0], y1, high[i][1]],
        ],
        color,
      );
    });
  }
}

/** The double bulge of the mouldings over and under a floor at `y`. */
function moulding(y, below, above, level) {
  if (!level)
    return [
      [y - 0.6, below, carved],
      [y - 0.1, below + 0.28, under],
      [y + 0.55, above, cornice],
    ];
  return [
    [y - 0.67, below, carved],
    [y - 0.25, below + 0.31, under],
    [y, below + 0.07, cornice],
    [y + 0.34, above + 0.31, under],
    [y + 0.55, above + 0.03, cornice],
  ];
}

const quad = (out, slot, [x0, x1], [y0, y1], z, color) =>
  face(
    out,
    slot,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    color,
    [0, 0, 1],
  );

function storeys(out, level) {
  const profile = [[1.9, 4.6]];
  STOREYS.forEach(([, top, r], i) => {
    if (i === 0 && level) profile.push([2.24, 4.88, cornice], [2.45, 4.6, cornice]);
    profile.push(...moulding(top, r, STOREYS[i + 1]?.[2] ?? 3.97, level));
  });
  profile.push([29.37, 3.97, cornice]);
  shaft(out, level, profile);
  STOREYS.forEach(([a, b, r], i) => {
    const h = i ? Math.min(1.32, (b - a) * 0.36) : 2.5;
    const y = i ? a + Math.min(1.47, (b - a) * 0.32) : a + 0.55;
    for (const [side, angle] of sides.entries()) {
      const wall = transform(out, angle);
      // Three of the ground floor's doorways are closed half-way up by pierced screens; higher up
      // the parapets of the balconies cover the sills.
      const sill = i === 0 ? (side ? y + 1.27 : y) : y + 0.5;
      quad(wall, 'shadow', [-0.6, 0.6], [sill, y + h], r + 0.06, dark);
      if (!level) continue;
      if (i) balcony(wall, r, y - 0.1, h + 0.18);
      else {
        if (side) quad(wall, 'shadow', [-0.6, 0.6], [y, sill], r + 0.06, shade(0.6));
        quad(wall, 'shadow', [-0.55, 0.55], [a + 3.15, a + 3.67], r + 0.06, shade(0.6));
      }
      for (const way of [-1, 1]) {
        const x = way * (r * 0.32 - 0.22);
        quad(wall, stone, [x - 0.13, x + 0.13], [a + 0.8, b - 1], r + 0.1, light);
      }
    }
    if (level) figures(out, a, b, r);
  });
}

/** Every return of the plan holds a pale figure in a shaded niche under a lintel. */
function figures(out, a, b, r) {
  const p = plan(r);
  const top = Math.min(b - a - 1.82, 1.8) + a + 0.9;
  p.forEach(([x, z], i) => {
    if (i % 5 === 0) return;
    const [u, w] = p[(i + 1) % p.length];
    const wall = transform(out, Math.atan2(z - w, u - x), [(x + u) / 2, 0, (z + w) / 2]);
    quad(wall, stone, [-0.36, 0.36], [a + 0.95, top], 0.06, niche);
    quad(wall, stone, [-0.17, 0.17], [a + 0.95, top - 0.1], 0.14, light);
    quad(wall, stone, [-0.54, 0.54], [top, top + 0.17], 0.2, light);
  });
}

/** A carved balcony before every window, under a flat pale eave. */
function balcony(out, r, y, h) {
  openBox(out, stone, [-1.05, y - 0.22, r], [1.05, y, r + 0.48], cornice, '+y -z');
  openBox(out, stone, [-0.77, y - 0.02, r + 0.22], [0.77, y + 0.6, r + 0.35], sand, '-x +x -y -z');
  for (const x of [-0.77, 0.77]) quad(out, stone, [x - 0.13, x + 0.13], [y, y + h], r + 0.42, sand);
  openBox(out, stone, [-1.12, y + h - 0.12, r], [1.12, y + h + 0.14, r + 0.6], light, '-z');
}

/** The top of a stepped floor: its middle and four arms. */
function deck(out, level, r, y) {
  const [a, b] = level ? [0.32, 0.67] : [0.46, 0.46];
  for (const [x, z0, z1] of [
    [b, -b, b],
    [a, b, 1],
  ])
    for (const angle of z1 === 1 ? sides : [0])
      face(
        transform(out, angle),
        stone,
        [
          [-x * r, y, z0 * r],
          [x * r, y, z0 * r],
          [x * r, y, z1 * r],
          [-x * r, y, z1 * r],
        ],
        cornice,
        [0, 1, 0],
      );
}

/** An open gallery round a solid core: parapet, pillars and a wide flat eave. */
function pavilion(out, level, r, y0, y1) {
  const rim = r + 0.22,
    wide = r * 0.84;
  shaft(out, level, [
    [y0, rim],
    [y0 + 0.25, rim, cornice],
  ]);
  deck(out, level, rim, y0 + 0.25);
  const top = y0 + 0.8;
  if (level) {
    box(out, stone, [-wide, y0 + 0.02, -wide], [wide, y0 + 0.31, wide], sand);
    for (const angle of sides) {
      const wall = transform(out, angle);
      const reach = angle % Math.PI ? r * 0.65 : r * 0.89;
      openBox(wall, stone, [-reach, y0 + 0.24, r * 0.65], [reach, top, r * 0.79], sand, '-y');
      for (const x of [-r * 0.25, r * 0.25])
        strut(wall, stone, [x, top, r * 0.72], [x, y1, r * 0.72], 0.34, 0.34, sand);
    }
  } else openBox(out, stone, [-wide, y0, -wide], [wide, top, wide], sand, '-y');
  openBox(out, stone, [-1.2, y0 + 0.3, -1.2], [1.2, y1, 1.2], sand, '-y +y');
  for (const x of [-r * 0.73, r * 0.73])
    for (const z of [-r * 0.73, r * 0.73])
      strut(out, stone, [x, y0 + 0.3, z], [x, y1, z], 0.62, 0.62, sand);
  box(out, stone, [-r * 0.97, y1 - 0.12, -r * 0.97], [r * 0.97, y1 + 0.12, r * 0.97], light);
}

/** The ribbed cap is a rounded square. */
function cap(out, level) {
  const corner = (r, y) => (s) => {
    const [c, d] = [Math.cos(s * Math.PI * 2), Math.sin(s * Math.PI * 2)];
    const reach = r / Math.sqrt(Math.sqrt(c ** 4 + d ** 4));
    return [c * reach, y, d * reach];
  };
  const profile = level
    ? [
        [34.94, 2.8],
        [35.37, 2.66],
        [35.95, 1.94],
        [36.54, 1.05],
        [36.77, 0.44],
      ]
    : [
        [34.94, 2.8],
        [35.37, 2.66],
        [36.4, 1.35],
        [36.77, 0.3],
      ];
  const cells = level ? 24 : 8;
  const cuts = Array.from({ length: cells + 1 }, (_, i) => (i + (level ? 0 : 0.5)) / cells);
  for (let j = 1; j < profile.length; j++)
    band(
      out,
      stone,
      cuts,
      corner(profile[j - 1][1], profile[j - 1][0]),
      corner(profile[j][1], profile[j][0]),
      sand,
      'up',
    );
  for (const angle of sides) {
    const half = level ? 0.39 : 0.3;
    const points = [
      [-half, 36.76, half],
      [half, 36.76, half],
      [0, 37.19, 0],
    ];
    const uv = points.map((p) => [p[0], p[1]]);
    transform(out, angle).addTriangle(stone, 'palette:#ffffff', points, [0, 0, 1], uv, light);
  }
}

function terrace(out, level) {
  const low = 7.16,
    high = level ? 6.98 : 6.95;
  for (const angle of sides) {
    const wall = transform(out, angle);
    face(
      wall,
      stone,
      [
        [-low, 0, low],
        [low, 0, low],
        [high, 1.9, high],
        [-high, 1.9, high],
      ],
      sand,
      [0, 0, 1],
    );
    // The south side opens to the stairs.
    const runs = angle
      ? [[-high, high]]
      : [
          [-high, -1.35],
          [1.35, high],
        ];
    for (const [x0, x1] of runs)
      if (level) {
        openBox(wall, stone, [x0, 1.9, 6.72], [x1, 2.26, 6.98], sand, '-y -x +x');
        openBox(wall, stone, [x0, 2.48, 6.68], [x1, 2.63, 7.01], light, '-x +x');
      } else openBox(wall, stone, [x0, 1.9, 6.72], [x1, 2.6, 6.95], light, '-y -x +x');
  }
  face(
    out,
    stone,
    [
      [-high, 1.9, -high],
      [high, 1.9, -high],
      [high, 1.9, high],
      [-high, 1.9, high],
    ],
    sand,
    [0, 1, 0],
  );
  const step = (y, z) => [
    [-1.16, y, z],
    [1.16, y, z],
  ];
  const [foot, head] = [step(0.19, 10.46), step(1.9, 7.1)];
  const flight = (drop) => [...foot, ...[...head].reverse()].map(([x, y, z]) => [x, y - drop, z]);
  face(out, stone, flight(0), sand, [0, 1, 0]);
  if (!level) return;
  face(out, stone, flight(0.19), sand, [0, -1, 0]);
  for (const x of [-1.16, 1.16])
    face(
      out,
      stone,
      [
        [x, 0, 10.46],
        [x, 0.19, 10.46],
        [x, 1.9, 7.1],
        [x, 1.71, 7.1],
      ],
      sand,
      [x, 0, 0],
    );
}

function build(out, level) {
  terrace(out, level);
  storeys(out, level);
  pavilion(out, level, 4, 29.37, 32.02);
  shaft(out, level, [
    [32.02, 4.07],
    [32.43, 4.38, under],
    [32.68, 4.1, cornice],
  ]);
  deck(out, level, 4.1, 32.68);
  pavilion(out, level, 2.93, 32.68, 34.84);
  cap(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
