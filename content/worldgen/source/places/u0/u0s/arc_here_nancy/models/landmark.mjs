import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.86 },
  relief: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  floor: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', metalness: 0.63, roughness: 0.46 },
};

const warm = rgb('d3c4a7');
const pale = rgb('e0d5bd');
const shade = rgb('c6bba4');
const stoneFigure = rgb('d2cfc1');
const antiqueGold = rgb('eeb852');
const deepGold = rgb('b68a34');
const roof = rgb('8b867d');
const base = -1.45;
const central = site.modelEnvelope.central;
const bays = [
  { x: -6.65, radius: 1.38, spring: 4.92 },
  { x: 0, radius: 2.74, spring: 6.6 },
  { x: 6.65, radius: 1.38, spring: 4.92 },
];

function box(out, slot, x0, x1, y0, y1, z0, z1, tint, bottom = true) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], tint, { bottom });
}

function band(out, slot, side, z, x0, x1, y0, y1, spread, tint) {
  const inside = z - side * 0.07;
  const outside = z + side * spread;
  box(out, slot, x0, x1, y0, y1, Math.min(inside, outside), Math.max(inside, outside), tint);
}

function opening(out, bay, back, front, crown, segments, trimDepth) {
  const { x, radius, spring } = bay;
  const ring = roundArch(radius, segments).map(([dx, dy]) => [x + dx, spring + dy]);
  const rim = roundArch(radius + trimDepth, segments).map(([dx, dy]) => [x + dx, spring + dy]);
  for (let i = 0; i < segments; i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[i + 1];
    quad4(
      out,
      'wall',
      [ax, ay, front],
      [bx, by, front],
      [bx, crown, front],
      [ax, crown, front],
      warm,
    );
    quad4(out, 'wall', [bx, by, back], [ax, ay, back], [ax, crown, back], [bx, crown, back], shade);
    quad4(out, 'wall', [ax, ay, back], [bx, by, back], [bx, by, front], [ax, ay, front], shade);
    if (!trimDepth) continue;
    for (const [side, z] of [
      [-1, back],
      [1, front],
    ]) {
      const innerA = [ax, ay, z],
        innerB = [bx, by, z];
      const outerA = [...rim[i], z + side * 0.15],
        outerB = [...rim[i + 1], z + side * 0.15];
      const faces = [innerA, innerB, outerB, outerA];
      if (side < 0) faces.reverse();
      quad4(out, 'trim', ...faces, pale);
    }
  }
  for (const side of [-1, 1]) {
    const edge = x + side * radius;
    const jamb = [
      [edge, base, front],
      [edge, base, back],
      [edge, spring, back],
      [edge, spring, front],
    ];
    if (side > 0) jamb.reverse();
    quad4(out, 'wall', ...jamb, shade);
    if (!trimDepth) continue;
    for (const [normal, z] of [
      [-1, back],
      [1, front],
    ]) {
      const outer = edge + side * trimDepth;
      band(
        out,
        'trim',
        normal,
        z,
        Math.min(edge, outer),
        Math.max(edge, outer),
        0.13,
        spring,
        0.13,
        pale,
      );
    }
  }
}

function range(out, envelope, portals, height, segments, trimDepth) {
  const { west, east, back, front } = envelope;
  let previous = west;
  for (const bay of portals) {
    box(out, 'wall', previous, bay.x - bay.radius, base, height, back, front, warm, false);
    opening(out, bay, back, front, height, segments, trimDepth);
    previous = bay.x + bay.radius;
  }
  box(out, 'wall', previous, east, base, height, back, front, warm, false);
  box(out, 'roof', west, east, height, height + 0.16, back, front, roof);
}

function profile(out, slot, x, z, y, height, width, depth, sections, sides, tint) {
  lathe(
    out,
    slot,
    [x, z],
    sections.map(([q, p]) => [y + q * height, p * width, p * depth]),
    sides,
    tint,
  );
}

function spindle(out, side, z, x, floor, top, lod) {
  const shaftZ = z + side * 0.43;
  band(out, 'trim', side, z, x - 0.62, x + 0.62, floor, floor + 0.44, 0.89, shade);
  band(out, 'trim', side, z, x - 0.53, x + 0.53, floor + 0.44, floor + 0.68, 0.83, pale);
  profile(
    out,
    'trim',
    x,
    shaftZ,
    floor + 0.68,
    top - floor - 1.38,
    0.44,
    0.44,
    lod > 1
      ? [
          [0, 1],
          [0.035, 1.17],
          [0.07, 0.96],
          [0.32, 1],
          [0.86, 0.82],
          [0.97, 0.79],
          [1, 0.92],
        ]
      : [
          [0, 1.1],
          [0.1, 1],
          [1, 0.84],
        ],
    lod > 1 ? 16 : 5,
    pale,
  );
  profile(
    out,
    'relief',
    x,
    shaftZ,
    top - 0.74,
    0.54,
    0.47,
    0.45,
    [
      [0, 0.73],
      [0.2, 0.9],
      [0.65, 1],
      [1, 1.27],
    ],
    lod > 1 ? 14 : 5,
    pale,
  );
  band(out, 'trim', side, z, x - 0.63, x + 0.63, top - 0.2, top, 0.89, pale);
  if (lod > 1) {
    for (let i = 0; i < 12; i++) {
      const θ = (i * Math.PI) / 6;
      const a = [x + 0.469 * Math.cos(θ), floor + 1.1, shaftZ + 0.469 * Math.sin(θ)];
      const b = [
        x + 0.467 * Math.cos(θ + 0.025),
        floor + 1.1,
        shaftZ + 0.467 * Math.sin(θ + 0.025),
      ];
      const c = [x + 0.373 * Math.cos(θ + 0.025), top - 1.11, shaftZ + 0.373 * Math.sin(θ + 0.025)];
      const d = [x + 0.376 * Math.cos(θ), top - 1.11, shaftZ + 0.376 * Math.sin(θ)];
      quad4(out, 'relief', a, d, c, b, shade);
    }
  }
}

function figure(out, x, z, baseY, height, index, lod, slot = 'relief', tint = stoneFigure) {
  const facing = index % 2 ? 1 : -1;
  if (lod === 3) {
    const point = (u, v, d) => [x + facing * u * height, baseY + v * height, z + d * height];
    const hipWidth = index % 3 === 1 ? 0.19 : 0.145;
    profile(
      out,
      slot,
      x,
      z,
      baseY,
      height,
      0.23 * height,
      0.15 * height,
      [
        [0, 0.67],
        [0.05, 0.8],
        [0.18, 0.71],
        [0.29, 0.75],
        [0.42, 0.8],
        [0.53, 0.88],
        [0.61, 0.73],
        [0.69, 0.88],
        [0.77, 0.81],
        [0.83, 0.52],
        [0.87, 0.38],
      ],
      16,
      tint,
    );
    sphere(
      out,
      slot,
      point(0.024, 0.913, 0.017),
      [0.077 * height, 0.087 * height, 0.069 * height],
      tint,
      12,
      8,
    );
    tube(
      out,
      slot,
      point(-0.12, 0.776, 0.002),
      point(-0.216, 0.614, 0.047),
      0.052 * height,
      tint,
      8,
    );
    tube(
      out,
      slot,
      point(-0.216, 0.614, 0.047),
      point(-0.106, 0.567, 0.13),
      0.043 * height,
      tint,
      8,
    );
    const raised = index % 3 === 0,
      forward = index % 3 === 2;
    const elbow = point(0.233, raised ? 0.827 : 0.631, forward ? 0.106 : 0.042);
    const wrist = point(
      raised ? 0.296 : 0.16,
      raised ? 0.964 : forward ? 0.73 : 0.526,
      forward ? 0.179 : 0.092,
    );
    tube(out, slot, point(0.143, 0.762, 0.014), elbow, 0.052 * height, tint, 8);
    tube(out, slot, elbow, wrist, 0.04 * height, tint, 8);
    sphere(out, slot, wrist, [0.043 * height, 0.049 * height, 0.044 * height], tint, 8, 5);
    for (const side of [-1, 1]) {
      const a = point(side * hipWidth, 0.49, 0.105),
        b = point(side * 0.075, 0.35, 0.148),
        c = point(side * 0.135, 0.082, 0.1),
        d = point(side * 0.183, 0.29, 0.083);
      tri(out, slot, a, b, d, tint);
      tri(out, slot, b, c, d, tint);
    }
    return;
  }
  const body = [
    [0, 0.66],
    [0.13, 0.65],
    [0.4, 0.93],
    [0.56, 0.64],
    [0.74, 0.89],
    [0.86, 0.42],
    [0.93, 0.31],
  ];
  const head = [
    [0, 0.51],
    [0.13, 0.94],
    [0.59, 1],
    [0.94, 0.71],
    [1, 0],
  ];
  profile(
    out,
    slot,
    x,
    z,
    baseY,
    height,
    0.22 * height,
    0.16 * height,
    lod > 1
      ? body
      : [
          [0, 0.66],
          [0.55, 0.93],
          [0.86, 0.41],
        ],
    lod > 1 ? 10 : 4,
    tint,
  );
  profile(
    out,
    slot,
    x + facing * 0.025 * height,
    z,
    baseY + 0.81 * height,
    0.19 * height,
    0.1 * height,
    0.1 * height,
    lod > 1
      ? head
      : [
          [0, 0.5],
          [0.56, 1],
          [1, 0],
        ],
    lod > 1 ? 10 : 4,
    tint,
  );
  const shoulder = [x + facing * 0.14 * height, baseY + 0.74 * height, z + 0.02 * height];
  const wrist = [
    x + facing * 0.31 * height,
    baseY + (index % 3 === 0 ? 0.94 : 0.58) * height,
    z + 0.11 * height,
  ];
  const h = 0.07 * height;
  quad4(
    out,
    slot,
    [shoulder[0], shoulder[1] - h, shoulder[2]],
    [wrist[0], wrist[1] - h, wrist[2]],
    [wrist[0], wrist[1] + h, wrist[2]],
    [shoulder[0], shoulder[1] + h, shoulder[2]],
    tint,
  );
  quad4(
    out,
    slot,
    [wrist[0], wrist[1] - h, wrist[2] - 0.045 * height],
    [shoulder[0], shoulder[1] - h, shoulder[2] - 0.045 * height],
    [shoulder[0], shoulder[1] + h, shoulder[2] - 0.045 * height],
    [wrist[0], wrist[1] + h, wrist[2] - 0.045 * height],
    tint,
  );
}

function medallion(out, side, z, x, y, radius, depth, segments, gilded) {
  const innerRadius = radius - Math.min(0.1, radius * 0.18);
  const outerRadius = radius + Math.min(0.08, radius * 0.16);
  for (let i = 0; i < segments; i++) {
    const angle = (i * 2 * Math.PI) / segments,
      next = ((i + 1) * 2 * Math.PI) / segments;
    const polar = (r, a, d) => [x + r * Math.cos(a), y + r * Math.sin(a), z + side * d];
    const ring = [
      polar(innerRadius, angle, depth),
      polar(innerRadius, next, depth),
      polar(outerRadius, next, depth - 0.08),
      polar(outerRadius, angle, depth - 0.08),
    ];
    if (side > 0) ring.reverse();
    quad4(out, gilded ? 'gold' : 'trim', ...ring, gilded ? antiqueGold : pale);
    const face = [
      [x, y, z + side * (depth - 0.05)],
      polar(innerRadius, angle, depth - 0.05),
      polar(innerRadius, next, depth - 0.05),
    ];
    if (side < 0) face.reverse();
    tri(out, 'relief', ...face, shade);
  }
}

function panel(out, side, z, x, y, width, height, lod, crowded, clearMedallion = false) {
  band(
    out,
    'trim',
    side,
    z,
    x - width / 2 - 0.2,
    x + width / 2 + 0.2,
    y - 0.16,
    y + height + 0.16,
    0.18,
    pale,
  );
  band(out, 'relief', side, z, x - width / 2, x + width / 2, y, y + height, 0.208, shade);
  if (lod < 2) return;
  const count = lod === 2 ? (crowded ? 5 : 3) : crowded ? 7 : 5;
  for (let i = 0; i < count; i++) {
    const fraction = (i + 1 + 0.27 * Math.sin(i * 2.31 + x)) / (count + 1);
    const cx = x + width * (fraction - 0.5);
    if (clearMedallion && Math.abs(cx - x) < 0.94) continue;
    const h = height * (0.52 + 0.11 * Math.sin(i * 1.46 + x));
    const cy = y + height * (0.09 + 0.06 * ((i + 2) % 3));
    const cz = z + side * 0.245;
    if (side > 0) figure(out, cx, cz, cy, h, i, lod === 2 ? 1 : lod, 'relief', stoneFigure);
    else {
      // Rear reliefs project north of the plane and remain in their own recessed panels.
      const q = h * 0.13;
      const a = [cx - q, cy, cz],
        b = [cx + q, cy, cz],
        c = [cx + q * 0.64, cy + h * 0.73, cz],
        d = [cx - q * 0.64, cy + h * 0.73, cz];
      quad4(out, 'relief', b, a, d, c, stoneFigure);
      medallion(out, -1, cz, cx, cy + h * 0.83, q * 0.72, 0.04, 6, false);
    }
  }
}

function balusters(out, side, z, x0, x1, y, count, lod) {
  band(out, 'trim', side, z, x0, x1, y, y + 0.27, 0.4, pale);
  band(out, 'trim', side, z, x0, x1, y + 1.31, y + 1.52, 0.38, pale);
  const pitch = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const x = x0 + (i + 0.5) * pitch;
    const scale = Math.min(0.23, pitch * 0.34);
    profile(
      out,
      'trim',
      x,
      z + side * 0.12,
      y + 0.24,
      1.1,
      scale,
      scale,
      lod === 3
        ? [
            [0, 0.9],
            [0.17, 0.52],
            [0.4, 1],
            [0.6, 0.86],
            [0.81, 0.47],
            [1, 0.86],
          ]
        : [
            [0, 0.85],
            [0.5, 0.94],
            [1, 0.68],
          ],
      lod === 3 ? 8 : 4,
      pale,
    );
  }
}

function galleries(out, lod) {
  for (const wing of site.modelEnvelope.wings) {
    const centers = wing.west < 0 ? [-26.4, -20.11, -13.83] : [13.85, 20.4, 26.93];
    const grade = wing.west < 0 ? 0.46 : -0.21;
    range(
      out,
      wing,
      centers.map((x) => ({ x, radius: 2.25, spring: 3.48 + grade })),
      7.35,
      lod > 1 ? 12 : lod === 1 ? 6 : 4,
      lod > 0 ? 0.21 : 0,
    );
    for (const [side, z] of [
      [1, wing.front],
      [-1, wing.back],
    ]) {
      band(out, 'trim', side, z, wing.west, wing.east, 7.13, 7.48, 0.2, pale);
      band(out, 'trim', side, z, wing.west, wing.east, 6.7, 6.8, 0.12, pale);
      if (lod > 0)
        balusters(out, side, z, wing.west + 0.25, wing.east - 0.12, 7.44, [0, 4, 9, 14][lod], lod);
      if (lod > 1) {
        const piers = [
          wing.west + 0.15,
          (centers[0] + centers[1]) * 0.5,
          (centers[1] + centers[2]) * 0.5,
          wing.east - 0.2,
        ];
        for (const x of piers) {
          for (let j = 0; j < 8; j++)
            band(
              out,
              'wall',
              side,
              z,
              x - 0.48,
              x + 0.48,
              0.73 + j * 0.69,
              0.8 + j * 0.69,
              0.055,
              shade,
            );
        }
      }
    }
  }
}

function crest(out, lod) {
  box(out, 'trim', -2.6, 2.6, 15.82, 16.19, 7.97, 9.47, pale);
  box(out, 'trim', -2.16, 2.16, 16.19, 17.66, 8.1, 9.36, shade);
  box(out, 'relief', -1.86, 1.86, 16.36, 17.51, 9.32, 9.4, roof);
  box(out, 'trim', -2.46, 2.46, 17.59, 17.87, 8.03, 9.51, pale);
  if (lod === 0) {
    box(out, 'gold', -1.42, 1.42, 17.82, 18.52, 8.44, 9.3, deepGold);
    box(out, 'gold', -0.54, 0.54, 18.5, 20.58, 8.55, 9.31, antiqueGold);
    return;
  }
  medallion(out, 1, 9.1, 0, 18.4, 0.57, 0.69, lod > 1 ? 24 : 10, true);
  if (lod === 3) {
    sphere(out, 'relief', [0.02, 18.44, 9.77], [0.215, 0.302, 0.111], stoneFigure, 12, 8);
    sphere(out, 'relief', [0.166, 18.432, 9.847], [0.097, 0.077, 0.037], stoneFigure, 9, 6);
  }
  figure(out, -1.27, 9.1, 17.77, 1.44, 0, lod, 'gold', deepGold);
  figure(out, 1.2, 9.08, 17.78, 1.57, 3, lod, 'gold', antiqueGold);
  figure(out, 0.11, 8.88, 17.88, 2.7, 4, lod, 'gold', antiqueGold);
  const wings = [
    [
      [0.27, 19.43, 8.54],
      [1.54, 20.7, 8.51],
      [2.02, 20.1, 8.65],
      [0.82, 19.26, 8.79],
    ],
    [
      [-0.72, 19.28, 8.79],
      [-1.95, 20.08, 8.64],
      [-1.51, 20.67, 8.49],
      [-0.12, 19.44, 8.54],
    ],
  ];
  for (const [tipRoot, tip, shoulder, baseRoot] of wings) {
    const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const raisedEdge = blend(tipRoot, tip, 0.49);
    raisedEdge[1] += 0.16;
    const shape = [baseRoot, tipRoot, raisedEdge, tip];
    if (lod === 3) {
      for (let i = 1; i <= 9; i++) {
        const feather = blend(tip, shoulder, i / 9),
          notch = blend(tip, shoulder, (i - 0.43) / 9);
        feather[1] -= 0.08 + 0.1 * Math.sin((i * Math.PI) / 11);
        notch[0] = notch[0] * 0.92 + baseRoot[0] * 0.08;
        notch[1] += 0.045;
        shape.push(notch, feather);
      }
    } else shape.push(blend(tip, shoulder, 0.48), shoulder);
    for (let i = 1; i + 1 < shape.length; i++) {
      tri(out, 'gold', shape[0], shape[i], shape[i + 1], i % 2 ? antiqueGold : deepGold);
      tri(out, 'gold', shape[0], shape[i + 1], shape[i], deepGold);
    }
  }
  if (lod > 1)
    for (let i = 0; i < 4; i++)
      band(
        out,
        'relief',
        1,
        9.39,
        -1.43 + i * 0.06,
        1.43 - i * 0.06,
        16.55 + i * 0.22,
        16.582 + i * 0.22,
        0.025,
        stoneFigure,
      );
}

function facade(out, side, z, lod) {
  const front = side === 1;
  const floor = front ? 0.0 : -0.32;
  const columns = [-9.16, -4.04, 4.04, 9.16];
  if (lod === 0) {
    for (const x of columns)
      band(out, 'trim', side, z, x - 0.48, x + 0.48, floor, 11.56, 0.59, pale);
    band(out, 'trim', side, z, -10.57, 10.57, 11.43, 12.68, 0.81, pale);
    if (front) {
      box(out, 'wall', -10.15, 10.15, 12.5, 15.54, 6.57, 8.93, warm);
      band(out, 'trim', 1, 8.94, -10.42, 10.42, 15.43, 15.69, 0.56, pale);
    }
    for (const x of columns)
      band(
        out,
        'relief',
        side,
        z,
        x - 0.31,
        x + 0.31,
        front ? 15.52 : 12.61,
        front ? 17.24 : 15.49,
        1.03,
        stoneFigure,
      );
    return;
  }
  for (const x of columns) spindle(out, side, z, x, floor, 11.45, lod);
  for (const [y0, y1, projection] of [
    [11.43, 11.69, 0.63],
    [11.68, 12.14, 0.55],
    [12.12, 12.42, 0.84],
    [12.43, 12.66, 1.07],
  ]) {
    band(out, 'trim', side, z, -10.59, 10.59, y0, y1, projection, pale);
  }
  if (lod > 1)
    for (let i = 0; i < 34; i++) {
      const x = -10.1 + i * 0.612;
      band(out, 'trim', side, z, x - 0.13, x + 0.13, 12.2, 12.4, 0.76, shade);
    }
  for (const x of [-6.57, 6.57]) {
    if (front) {
      panel(out, side, z, x, 7.08, 3.37, 2.52, lod, false, true);
      medallion(out, side, z, x, 8.32, 0.83, 0.47, lod > 1 ? 24 : 10, true);
    } else panel(out, side, z, x, 7.14, 3.44, 2.52, lod, false);
  }
  if (front) {
    box(out, 'wall', -10.15, 10.15, 12.5, 15.54, 6.57, 8.93, warm);
    for (const [x, w] of [
      [-6.62, 4.32],
      [0, 7.2],
      [6.62, 4.32],
    ])
      panel(out, 1, 8.92, x, 13.2, w, 1.68, lod, true);
    band(out, 'trim', 1, 8.94, -10.42, 10.42, 15.43, 15.69, 0.56, pale);
  } else {
    for (const [x0, x1, n] of [
      [-9.34, -4.95, 5],
      [-3.26, 3.26, 8],
      [4.95, 9.34, 5],
    ])
      balusters(out, -1, z, x0, x1, 13.16, n, lod);
  }
  for (let i = 0; i < columns.length; i++) {
    const x = columns[i],
      y = front ? 15.57 : 14.51,
      d = z + side * 0.955;
    band(out, 'trim', side, z, x - 0.49, x + 0.49, 12.55, y, 0.59, pale);
    band(out, 'trim', side, z, x - 0.46, x + 0.46, y, y + 0.24, 1.21, pale);
    figure(out, x, d, y + 0.24, front ? 2.12 : 1.69, i, lod);
  }
}

function foundations(out) {
  for (const x of [-6.65, 6.65]) {
    const l = x - 1.71,
      r = x + 1.71;
    box(out, 'floor', l, r, -1.29, 0.19, -8.97, 9.22, shade);
    box(out, 'floor', l, r, -1.28, 0.12, 9.22, 9.48, shade);
    box(out, 'floor', l, r, -1.27, 0.045, 9.48, 9.74, shade);
  }
}

function build(out, lod) {
  range(out, central, bays, 12.76, [6, 10, 16, 24][lod], lod > 0 ? 0.29 : 0);
  galleries(out, lod);
  foundations(out);
  facade(out, 1, central.front, lod);
  facade(out, -1, central.back, lod);
  crest(out, lod);
}

export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
