import {
  abox,
  facade,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  marble: { slot: 'trim', graph: 'stone_marble', roughness: 0.85 },
  dome: { slot: 'roof', graph: 'metal_painted', roughness: 0.73 },
  plaster: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.59 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
};

const color = {
  brick: rgb('945e48'),
  inner: rgb('8f5641'),
  pier: rgb('a36b53'),
  arch: rgb('9f624b'),
  marble: rgb('e7e3d5'),
  light: rgb('eeeade'),
  shade: rgb('c1bbaa'),
  dome: rgb('e5e5dc'),
  seam: rgb('b6b8b2'),
  porchRoof: rgb('828985'),
  plaster: rgb('d7d3c5'),
  shutter: rgb('58635a'),
  glass: rgb('53636a'),
  clock: rgb('272d2e'),
  gold: rgb('c5aa6c'),
  deck: rgb('b1aaa0'),
  floor: rgb('9a7c68'),
};
const { u, v } = site.axes;
const planPoint = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
function orient(target) {
  return {
    addQuad(slot, mode, p, n, uv, tint) {
      target.addQuad(slot, mode, p.map(planPoint), planPoint(n), uv, tint);
    },
    addTriangle(slot, mode, p, n, uv, tint) {
      target.addTriangle(slot, mode, p.map(planPoint), planPoint(n), uv, tint);
    },
    addConvexPolygon(slot, mode, p, n, uv, tint) {
      target.addConvexPolygon(slot, mode, p.map(planPoint), planPoint(n), uv, tint);
    },
  };
}
const base = -1.34;
const deck = 3.53;
const wingCap = 3.28;
const columnTop = deck + 8.7;
const eave = 14.24;
const roofBase = 15.3;
const porch = {
  south: { sign: 1, center: 0.42, face: 20.93, wall: 13.71, toe: 25.65, toeY: 1.01, count: 16 },
  north: { sign: -1, center: -1.03, face: 15.82, wall: 12.73, toe: 23.55, toeY: -0.77, count: 25 },
};
const shafts = site.columnCenters;
function panel(out, slot, face, a, b, y, h, depth, tint) {
  if (b - a < 0.001 || h - y < 0.001) return;
  quad4(
    out,
    slot,
    face.P(a, y, depth),
    face.P(b, y, depth),
    face.P(b, h, depth),
    face.P(a, h, depth),
    tint,
  );
}

function sash(out, face, a, b, y, h, d, detail, { arch = false, door = false } = {}) {
  const P = face.P;
  const width = b - a;
  const spring = arch ? h - width / 2 : h;
  out.addQuad(
    'glass',
    'metric:uv',
    [P(a, y, d), P(b, y, d), P(b, spring, d), P(a, spring, d)],
    [face.normal[0], 0, face.normal[1]],
    [
      [0.12, 0.17],
      [0.87, 0.17],
      [0.87, 0.87],
      [0.12, 0.87],
    ],
    color.glass,
  );
  if (arch) {
    const center = (a + b) / 2;
    const nodes = roundArch(width / 2, detail > 1 ? 8 : 4);
    for (let i = 0; i < nodes.length - 1; i++) {
      const [x, z] = nodes[i],
        [X, Z] = nodes[i + 1];
      tri(
        out,
        'glass',
        P(center, spring, d),
        P(center + X, spring + Z, d),
        P(center + x, spring + z, d),
        color.glass,
      );
      if (detail > 1) {
        const ratio = 1 + 0.08 / (width / 2);
        quad4(
          out,
          'marble',
          P(center + X, spring + Z, d + 0.045),
          P(center + x, spring + z, d + 0.045),
          P(center + x * ratio, spring + z * ratio, d + 0.045),
          P(center + X * ratio, spring + Z * ratio, d + 0.045),
          color.light,
        );
      }
    }
  }
  if (!detail) return;
  const trim = (lo, hi, bottom, top) =>
    panel(out, 'marble', face, lo, hi, bottom, top, d + 0.052, color.light);
  trim(a, a + 0.07, y, spring);
  trim(b - 0.07, b, y, spring);
  trim(a + 0.07, b - 0.07, y, y + 0.065);
  trim(a + 0.07, b - 0.07, spring - 0.059, spring);
  if (door)
    panel(out, 'plaster', face, a + 0.055, b - 0.055, y + 0.06, y + 1.62, d + 0.073, color.plaster);
  const horizontal = detail > 1 ? 6 : 2;
  for (let i = 1; i < horizontal; i++) {
    const line = y + ((spring - y) * i) / horizontal;
    trim(a + 0.07, b - 0.07, line - 0.017, line + 0.017);
  }
  const vertical = detail > 1 ? 3 : 2;
  for (let i = 1; i < vertical; i++) {
    const line = a + (width * i) / vertical;
    trim(line - 0.019, line + 0.019, y + 0.065, spring - 0.059);
  }
}

function windowWall(out, face, sections, detail, lo = base, hi = roofBase, tint = color.brick) {
  let bottom = lo;
  for (const { y, h, span, door = false } of sections) {
    const a = (face.length - span) / 2,
      b = a + span;
    panel(out, 'brick', face, 0, face.length, bottom, y, 0, tint);
    panel(out, 'brick', face, 0, a, y, h, 0, tint);
    panel(out, 'brick', face, b, face.length, y, h, 0, tint);
    const depth = detail > 0 ? -0.15 : -0.025;
    quad4(
      out,
      'brick',
      face.P(a, y, 0),
      face.P(a, h, 0),
      face.P(a, h, depth),
      face.P(a, y, depth),
      color.inner,
    );
    quad4(
      out,
      'brick',
      face.P(b, y, depth),
      face.P(b, h, depth),
      face.P(b, h, 0),
      face.P(b, y, 0),
      color.inner,
    );
    sash(out, face, a, b, y, h, depth, detail, { door });
    if (detail > 0) {
      fbox(out, 'marble', face, a - 0.11, b + 0.11, y - 0.08, y, depth, 0.115, color.shade);
      fbox(out, 'marble', face, a - 0.12, b + 0.12, h, h + 0.088, 0, 0.12, color.marble);
      if (detail > 1 && h - y > 3) {
        const l = a - 0.11,
          r = b + 0.11,
          c = (a + b) / 2;
        tri(
          out,
          'marble',
          face.P(l, h + 0.08, 0.122),
          face.P(r, h + 0.08, 0.122),
          face.P(c, h + 0.49, 0.164),
          color.light,
        );
        quad4(
          out,
          'marble',
          face.P(l - 0.06, h + 0.086, 0.151),
          face.P(c, h + 0.5, 0.196),
          face.P(c, h + 0.54, 0.211),
          face.P(l - 0.06, h + 0.14, 0.177),
          color.marble,
        );
        quad4(
          out,
          'marble',
          face.P(c, h + 0.5, 0.196),
          face.P(r + 0.06, h + 0.086, 0.151),
          face.P(r + 0.06, h + 0.14, 0.177),
          face.P(c, h + 0.54, 0.211),
          color.marble,
        );
      }
    }
    bottom = h;
  }
  panel(out, 'brick', face, 0, face.length, bottom, hi, 0, tint);
}

function circle(center, r, sides) {
  return Array.from({ length: sides }, (_, i) => {
    const a = (-2 * Math.PI * i) / sides;
    return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
  });
}

function drum(out, detail) {
  const sides = [12, 24, 38, 64][detail],
    body = circle([0, 0], 13.12, sides);
  const bounds = Array.from({ length: sides }, (_, i) => wallFace(body[i], body[(i + 1) % sides]));
  const rightIndex = Array.from(
    { length: 5 },
    (_, i) => Math.round(((i - 2) * sides) / 22 + sides - 0.5) % sides,
  );
  const leftIndex = rightIndex.map((i) => (i + sides / 2) % sides);
  for (let i = 0; i < sides; i++) {
    const F = bounds[i];
    const arcWindow = rightIndex.includes(i) || leftIndex.includes(i);
    const span = Math.min(1.52, F.length * 0.77);
    const rows = arcWindow
      ? [
          { y: 1.01, h: 2.55, span: span * 0.86 },
          { y: 4.18, h: 8.25, span },
          { y: 9.34, h: 11.72, span: span * 0.93 },
        ]
      : [];
    if (detail === 0) panel(out, 'brick', F, 0, F.length, base, roofBase, 0, color.brick);
    else windowWall(out, F, rows, detail === 2 ? 1 : detail);
    if (detail > 1 && arcWindow) {
      const a = (F.length - span) / 2,
        b = a + span;
      for (const [l, r] of [
        [a - 0.35, a - 0.105],
        [b + 0.105, b + 0.35],
      ])
        panel(out, 'plaster', F, l, r, 4.22, 8.24, 0.045, color.shutter);
    }
  }
  if (detail < 2) {
    for (const [lo, hi, r] of [
      [12.45, 13.44, 13.23],
      [14.94, 15.4, 13.43],
    ]) {
      lathe(
        out,
        'marble',
        [0, 0],
        [
          [lo, r, r],
          [hi, r, r],
          [hi, r - 1.85, r - 1.85],
        ],
        sides,
        color.marble,
        { capTop: false },
      );
    }
    return;
  }
  lathe(
    out,
    'marble',
    [0, 0],
    [
      [2.83, 13.13, 13.13],
      [2.95, 13.24, 13.24],
      [3.07, 13.24, 13.24],
    ],
    sides,
    color.shade,
    { capTop: false },
  );
  lathe(
    out,
    'marble',
    [0, 0],
    [
      [12.13, 13.15, 13.15],
      [12.31, 13.23, 13.23],
      [12.5, 13.24, 13.24],
      [13.42, 13.31, 13.31],
      [13.67, 13.53, 13.53],
      [13.86, 13.47, 13.47],
    ],
    sides,
    color.marble,
    { capTop: false },
  );
  lathe(
    out,
    'marble',
    [0, 0],
    [
      [14.91, 13.13, 13.13],
      [15.06, 13.39, 13.39],
      [15.26, 13.48, 13.48],
      [15.38, 13.47, 13.47],
      [15.4, 10.48, 10.48],
    ],
    sides,
    color.light,
    { capTop: false },
  );
  if (detail > 2)
    for (let i = 0; i < sides; i++) {
      const F = bounds[i];
      for (let j = 0; j < 2; j++) {
        const t = F.length * (0.22 + 0.5 * j);
        fbox(out, 'marble', F, t - 0.071, t + 0.071, 13.45, 13.59, 0.19, 0.32, color.marble);
      }
    }
}

function dome(out, detail) {
  const roofY = (y) => 15.39 + (y - 15.39) * 1.39;
  const profile = [
    [15.39, 11.44],
    [15.63, 11.44],
    [15.66, 10.93],
    [15.9, 10.93],
    [15.92, 10.45],
    [16.16, 10.45],
    [16.18, 9.92],
    [16.65, 9.71],
    [17.22, 9.26],
    [17.78, 8.68],
    [18.38, 7.92],
    [18.97, 7.0],
    [19.51, 5.95],
    [19.95, 4.83],
    [20.22, 3.7],
    [20.36, 2.8],
  ];
  const selected =
    detail === 0
      ? [0, 6, 9, 12, 15]
      : detail === 1
        ? [0, 3, 6, 8, 10, 13, 15]
        : profile.map((_, i) => i);
  const sides = [12, 24, 36, 64][detail];
  const layers = selected.map((i) => [roofY(profile[i][0]), profile[i][1], profile[i][1]]);
  lathe(out, 'dome', [0, 0], layers, sides, color.dome, { capTop: false });
  lathe(
    out,
    'dome',
    [0, 0],
    [
      [roofY(20.34), 2.82, 2.82],
      [roofY(20.56), 2.82, 2.82],
      [roofY(20.59), 2.66, 2.66],
    ],
    sides,
    color.porchRoof,
    { capTop: false },
  );
  lathe(
    out,
    'glass',
    [0, 0],
    [
      [roofY(20.57), 2.66, 2.66],
      [roofY(20.83), 1.82, 1.82],
      [roofY(21.01), 0.12, 0.12],
    ],
    sides,
    color.glass,
  );
  if (detail < 3) return;
  for (let i = 0; i < sides; i += 2) {
    const a = (2 * Math.PI * i) / sides,
      b = a + 0.003;
    const pt = ([y, r], angle) => [
      (r + 0.026) * Math.cos(angle),
      roofY(y) + 0.018,
      (r + 0.026) * Math.sin(angle),
    ];
    for (let j = 6; j + 1 < profile.length; j++)
      quad4(
        out,
        'dome',
        pt(profile[j], b),
        pt(profile[j], a),
        pt(profile[j + 1], a),
        pt(profile[j + 1], b),
        color.seam,
      );
  }
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12,
      b = a + 0.012;
    quad4(
      out,
      'dome',
      [2.68 * Math.cos(b), roofY(20.58), 2.68 * Math.sin(b)],
      [2.68 * Math.cos(a), roofY(20.58), 2.68 * Math.sin(a)],
      [0.09 * Math.cos(a), roofY(21.035), 0.09 * Math.sin(a)],
      [0.09 * Math.cos(b), roofY(21.035), 0.09 * Math.sin(b)],
      color.porchRoof,
    );
  }
}

function shaft(out, x, z, lo, top, detail, small = false) {
  const sides = small ? [4, 6, 8, 10][detail] : [5, 8, 12, 18][detail];
  const r = small ? 0.18 : 0.445,
    h = top - lo;
  const rings =
    detail === 0
      ? [
          [lo, r * 1.15],
          [top, r],
        ]
      : detail === 1
        ? [
            [lo, r * 1.14],
            [lo + h * 0.065, r],
            [top - h * 0.111, r * 0.84],
            [top, r * 1.18],
          ]
        : [
            [lo, r * 1.21],
            [lo + h * 0.031, r * 1.21],
            [lo + h * 0.052, r],
            [lo + h * 0.079, r * 0.96],
            [top - h * 0.127, r * 0.84],
            [top - h * 0.108, r * 0.88],
            [top - h * 0.091, r * 0.93],
            [top - h * 0.036, r * 1.16],
            [top, r * 1.18],
          ];
  lathe(
    out,
    'marble',
    [x, z],
    rings.map(([y, r]) => [y, r, r]),
    sides,
    color.marble,
    { capTop: false },
  );
  if (detail > 2 && !small) {
    abox(out, 'marble', [x - 0.56, top - 0.12, z - 0.56], [x + 0.56, top, z + 0.56], color.light, {
      bottom: false,
    });
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4,
        px = x + 0.387 * Math.cos(a),
        pz = z + 0.387 * Math.sin(a);
      lathe(
        out,
        'marble',
        [px, pz],
        [
          [top - 0.72, 0.062, 0.062],
          [top - 0.37, 0.132, 0.132],
          [top - 0.14, 0.079, 0.079],
        ],
        6,
        color.light,
        { capTop: false },
      );
    }
  }
}

function clock(out, F, center, y, detail) {
  const r = 0.67,
    sides = detail > 1 ? 32 : 12;
  const p = (a, r, d) => F.P(center + Math.cos(a) * r, y + Math.sin(a) * r, d);
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides,
      b = ((i + 1) * 2 * Math.PI) / sides;
    tri(out, 'plaster', F.P(center, y, 0.077), p(a, r, 0.077), p(b, r, 0.077), color.clock);
    quad4(
      out,
      'marble',
      p(a, r, 0.078),
      p(a, r + 0.085, 0.092),
      p(b, r + 0.085, 0.092),
      p(b, r, 0.078),
      color.light,
    );
  }
  if (!detail) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    quad4(
      out,
      'dome',
      p(a - 0.032, r - 0.18, 0.092),
      p(a - 0.032, r - 0.064, 0.092),
      p(a + 0.032, r - 0.064, 0.092),
      p(a + 0.032, r - 0.18, 0.092),
      color.gold,
    );
  }
  for (const [a, len, w] of [
    [2.15, 0.36, 0.11],
    [-1.37, 0.51, 0.063],
  ])
    tri(
      out,
      'dome',
      F.P(center - w, y, 0.093),
      F.P(center + w, y, 0.093),
      p(a, len, 0.093),
      color.gold,
    );
}

function portico(out, key, detail) {
  const { sign, center, face, wall, toe, toeY, count } = porch[key];
  const a = center - 7.92,
    b = center + 7.92;
  const za = sign * Math.min(face, wall - 2.34),
    zb = sign * face;
  // A shallow entrance block joins the circular drum, with the landing open above it.
  abox(out, 'brick', [a, base, Math.min(za, zb)], [b, deck - 0.16, Math.max(za, zb)], color.brick, {
    bottom: false,
  });
  abox(
    out,
    'marble',
    [a - 0.08, deck - 0.18, Math.min(sign * wall, zb)],
    [b + 0.08, deck, Math.max(sign * wall, zb)],
    color.deck,
    { bottom: false },
  );
  const steps = detail === 0 ? 2 : detail === 1 ? 6 : count;
  for (let i = 0; i < steps; i++) {
    const z0 = sign * (toe + ((face - toe) * i) / steps),
      z1 = sign * (toe + ((face - toe) * (i + 1)) / steps);
    const y = toeY + ((deck - toeY) * (i + 1)) / steps;
    abox(
      out,
      'marble',
      [a + 0.29, base, Math.min(z0, z1)],
      [b - 0.29, y, Math.max(z0, z1)],
      i % 3 === 0 ? color.marble : color.shade,
      { bottom: false },
    );
  }
  for (const X of [a - 0.26, b - 0.2]) {
    const S = facade([X, 0], [0, 1]);
    const front = sign * toe,
      back = sign * face;
    // Curved stone stair cheek with a buried bottom edge and a durable top cap.
    const slopePoints = [
      [front, toeY + 0.2],
      [front * 0.7 + back * 0.3, toeY + (deck - toeY) * 0.36 + 0.18],
      [back, deck + 0.16],
    ];
    for (let i = 0; i < slopePoints.length - 1; i++) {
      const [z, y] = slopePoints[i],
        [Z, Y] = slopePoints[i + 1];
      quad4(
        out,
        'marble',
        S.P(z, base, 0.53),
        S.P(Z, base, 0.53),
        S.P(Z, Y, 0.53),
        S.P(z, y, 0.53),
        color.shade,
      );
      quad4(
        out,
        'marble',
        S.P(Z, base, 0),
        S.P(z, base, 0),
        S.P(z, y, 0),
        S.P(Z, Y, 0),
        color.shade,
      );
      const top = [S.P(z, y, 0), S.P(Z, Y, 0), S.P(Z, Y, 0.53), S.P(z, y, 0.53)];
      quad4(out, 'marble', ...(sign < 0 ? top : top.reverse()), color.marble);
    }
  }
  const W =
    sign > 0
      ? wallFace([a, sign * wall], [b, sign * wall])
      : wallFace([b, sign * wall], [a, sign * wall]);
  for (let i = 0; i < 3; i++) {
    const start = (W.length * i) / 3;
    const area = facade([W.P(start, 0, 0)[0], W.P(start, 0, 0)[2]], W.along);
    area.length = W.length / 3;
    if (detail === 0) panel(out, 'brick', area, 0, area.length, deck, roofBase, 0, color.brick);
    else
      windowWall(
        out,
        area,
        [
          {
            y: i === 1 ? deck : deck + 0.52,
            h: deck + 3.24,
            span: i === 1 ? 2.48 : 1.45,
            door: i === 1,
          },
          { y: 8.6, h: 11.52, span: 1.49 },
        ],
        detail === 2 ? 1 : detail,
        deck,
        roofBase,
      );
  }
  for (const [x, z] of shafts[key]) shaft(out, x, z, deck, columnTop, detail === 2 ? 1 : detail);
  const front = sign > 0 ? wallFace([a, zb], [b, zb]) : wallFace([b, zb], [a, zb]);
  fbox(
    out,
    'plaster',
    front,
    -0.04,
    front.length + 0.04,
    columnTop,
    eave - 0.14,
    -Math.abs(zb - za),
    0.1,
    color.plaster,
    { bottom: true },
  );
  const bands =
    detail === 0
      ? [[columnTop, eave, 0.26]]
      : [
          [columnTop, columnTop + 0.21, 0.19],
          [columnTop + 0.22, columnTop + 0.5, 0.24],
          [13.28, 13.55, 0.24],
          [13.56, 13.76, 0.41],
          [13.84, eave, 0.53],
        ];
  for (const [y, Y, o] of bands)
    fbox(out, 'marble', front, -o, front.length + o, y, Y, -0.03, o, color.marble);
  const gable = 16.86;
  gableRoof(
    out,
    'dome',
    [center, zb],
    [center, sign * (wall - 2.5)],
    b - a,
    eave,
    gable,
    color.porchRoof,
    { overhang: 0.052, endSlot: 'marble', endColor: color.light, ends: [true, false] },
  );
  const half = front.length / 2;
  for (const end of [0, front.length]) {
    const [l, r, L, R] =
      end === 0 ? [0, half, -0.32, half] : [half, front.length, half, front.length + 0.32];
    const y0 = end === 0 ? eave : gable,
      y1 = end === 0 ? gable : eave;
    quad4(
      out,
      'marble',
      front.P(l, y0 - 0.12, 0.16),
      front.P(r, y1 - 0.12, 0.16),
      front.P(R, y1 + 0.22, 0.18),
      front.P(L, y0 + 0.22, 0.18),
      color.light,
    );
  }
  clock(out, front, half, 15.47, detail);
  if (detail > 2)
    for (let i = 0; i < 42; i++) {
      const at = ((i + 0.5) * front.length) / 42;
      fbox(out, 'marble', front, at - 0.085, at + 0.085, 13.68, 13.79, 0.21, 0.46, color.light);
      const y = eave + (gable - eave) * (1 - Math.abs(at - half) / half) - 0.15;
      fbox(
        out,
        'marble',
        front,
        at - 0.08,
        at + 0.08,
        y - 0.18,
        y - 0.07,
        0.085,
        0.199,
        color.marble,
      );
    }
  if (detail > 0)
    fbox(
      out,
      'marble',
      front,
      0.68,
      front.length - 0.68,
      columnTop - 0.045,
      columnTop - 0.003,
      -(Math.abs(zb - za) - 0.26),
      -0.49,
      color.shade,
    );
}

// The arched end passages remain open through the full depth of each terrace wing.
function arcadeBay(out, F, width, bore, open, detail, railBase, invert, lunette = false) {
  const h = wingCap - 0.27,
    lo = base;
  const side = invert ? color.inner : color.brick;
  const c = width / 2,
    r = Math.min(width * 0.387, 0.98),
    spring = h - r - 0.08;
  const head = roundArch(r, detail > 1 ? 10 : detail === 1 ? 6 : 4);
  panel(out, 'brick', F, 0, c - r, lo, h, 0, side);
  panel(out, 'brick', F, c + r, width, lo, h, 0, side);
  for (let i = 0; i < head.length - 1; i++) {
    const [a, ay] = head[i],
      [b, by] = head[i + 1];
    quad4(
      out,
      'brick',
      F.P(c + a, spring + ay, 0),
      F.P(c + b, spring + by, 0),
      F.P(c + b, h, 0),
      F.P(c + a, h, 0),
      side,
    );
    if (!invert && open) {
      quad4(
        out,
        'brick',
        F.P(c + b, spring + by, 0),
        F.P(c + a, spring + ay, 0),
        F.P(c + a, spring + ay, -bore),
        F.P(c + b, spring + by, -bore),
        color.inner,
      );
    }
    if (detail > 0) {
      const k = (r + 0.115) / r;
      quad4(
        out,
        'brick',
        F.P(c + a, spring + ay, 0.015),
        F.P(c + b, spring + by, 0.015),
        F.P(c + b * k, spring + by * k, 0.015),
        F.P(c + a * k, spring + ay * k, 0.015),
        color.arch,
      );
    }
  }
  if (open) {
    if (!invert) {
      quad4(
        out,
        'brick',
        F.P(c - r, lo, 0),
        F.P(c - r, spring, 0),
        F.P(c - r, spring, -bore),
        F.P(c - r, lo, -bore),
        color.inner,
      );
      quad4(
        out,
        'brick',
        F.P(c + r, lo, -bore),
        F.P(c + r, spring, -bore),
        F.P(c + r, spring, 0),
        F.P(c + r, lo, 0),
        color.inner,
      );
    }
  } else {
    const y = lunette ? spring - 0.016 : railBase + 0.55;
    panel(out, 'brick', F, c - r, c + r, lo, y, -0.075, side);
    sash(out, F, c - r, c + r, y, spring + r, -0.106, detail, { arch: true });
    if (invert && !lunette && detail > 0) {
      const faceHeight = spring - y;
      panel(
        out,
        'plaster',
        F,
        c - r - 0.25,
        c - r - 0.025,
        y,
        y + faceHeight,
        0.013,
        color.shutter,
      );
      panel(
        out,
        'plaster',
        F,
        c + r + 0.025,
        c + r + 0.25,
        y,
        y + faceHeight,
        0.013,
        color.shutter,
      );
    }
    if (detail > 0)
      fbox(
        out,
        'marble',
        F,
        c - r - 0.083,
        c + r + 0.083,
        y - 0.06,
        y + 0.016,
        -0.11,
        0.113,
        color.shade,
      );
  }
  if (detail > 0) {
    fbox(out, 'brick', F, 0, 0.14, lo, h - 0.07, 0, 0.09, color.pier);
    fbox(out, 'brick', F, width - 0.14, width, lo, h - 0.07, 0, 0.09, color.pier);
    if (detail > 1 && open)
      fbox(out, 'marble', F, c - 0.073, c + 0.073, h - 0.16, h - 0.052, 0.008, 0.115, color.marble);
  }
}

function railing(out, F, detail) {
  const length = F.length;
  const steps = Math.max(1, Math.floor(length / 2.47)),
    post = detail > 1 ? 0.24 : 0.3;
  fbox(out, 'marble', F, 0, length, wingCap - 0.31, wingCap - 0.16, -0.13, 0.135, color.marble);
  fbox(out, 'marble', F, 0, length, wingCap - 0.16, wingCap + 0.035, -0.18, 0.197, color.light);
  fbox(out, 'marble', F, 0, length, wingCap + 0.7, wingCap + 0.838, -0.132, 0.157, color.light);
  for (let i = 0; i <= steps; i++) {
    let x = (length * i) / steps;
    fbox(
      out,
      'marble',
      F,
      Math.max(0, x - post * 0.5),
      Math.min(length, x + post * 0.5),
      wingCap + 0.029,
      wingCap + 0.736,
      -0.117,
      0.141,
      color.marble,
    );
  }
  if (detail > 0)
    for (let i = 0; i < steps; i++)
      for (let j = 1; j <= (detail > 1 ? 5 : 3); j++) {
        const x = ((i + j / (detail > 1 ? 6 : 4)) * length) / steps;
        if (detail > 2) {
          const p = F.P(x, 0, 0);
          lathe(
            out,
            'marble',
            [p[0], p[2]],
            [
              [wingCap + 0.025, 0.066, 0.066],
              [wingCap + 0.28, 0.09, 0.09],
              [wingCap + 0.6, 0.046, 0.046],
              [wingCap + 0.7, 0.066, 0.066],
            ],
            4,
            color.light,
            { capTop: false },
          );
        } else
          panel(
            out,
            'marble',
            F,
            x - 0.05,
            x + 0.05,
            wingCap + 0.033,
            wingCap + 0.7,
            0.021,
            color.light,
          );
      }
}

function wing(out, side, south, detail) {
  const z = south ? (side < 0 ? 22.26 : 21.71) : side < 0 ? -18.79 : -19.33;
  const lip = south ? (side < 0 ? 12.54 : 11.74) : side < 0 ? -10.35 : -10.64;
  const outer = side < 0 ? -33.84 : 32.81,
    inner = side < 0 ? (south ? -7.54 : -8.93) : south ? 8.31 : 6.85;
  const a = Math.min(inner, outer),
    b = Math.max(inner, outer);
  const sign = south ? 1 : -1,
    front = sign === 1 ? wallFace([a, z], [b, z]) : wallFace([b, z], [a, z]);
  const rear = sign === 1 ? wallFace([b, lip], [a, lip]) : wallFace([a, lip], [b, lip]);
  const span = front.length / 9,
    bore = Math.abs(z - lip);
  for (let i = 0; i < 9; i++) {
    const p = front.P(span * i, 0, 0),
      q = rear.P(span * (8 - i), 0, 0);
    const atEnd = side * (south ? 1 : -1) < 0 ? i === 0 : i === 8;
    const atDrum = side * (south ? 1 : -1) < 0 ? i === 8 : i === 0;
    const open = atEnd || (south && atDrum);
    arcadeBay(
      out,
      facade([p[0], p[2]], front.along),
      span,
      bore,
      open,
      detail === 2 ? 0 : detail,
      south ? 0.26 : -0.45,
      false,
      south && i % 2 === 0,
    );
    arcadeBay(
      out,
      facade([q[0], q[2]], rear.along),
      span,
      bore,
      open,
      detail === 2 ? 0 : detail,
      south ? 0.12 : -0.38,
      true,
    );
  }
  const low = Math.min(z, lip),
    high = Math.max(z, lip);
  abox(out, 'paving', [a, wingCap - 0.33, low], [b, wingCap + 0.035, high], color.deck, {
    bottom: true,
  });
  const sideEnds = [outer, inner];
  for (const x of sideEnds) {
    const face = x === a ? wallFace([x, low], [x, high]) : wallFace([x, high], [x, low]);
    const open = x === outer;
    for (let i = 0; i < 3; i++) {
      const p = face.P((face.length * i) / 3, 0, 0);
      arcadeBay(
        out,
        facade([p[0], p[2]], face.along),
        face.length / 3,
        1.1,
        open && i === 1,
        detail === 2 ? 0 : detail,
        south ? 0.22 : -0.43,
        false,
      );
    }
    railing(out, face, detail);
  }
  railing(out, front, detail);
  railing(out, rear, detail);
}

function colonnade(out, side, detail) {
  const a = side < 0 ? -33.84 : 28.59,
    b = side < 0 ? -30.33 : 32.81;
  const start = side < 0 ? -10.35 : -10.64,
    end = side < 0 ? 12.54 : 11.74;
  const length = end - start;
  abox(
    out,
    'paving',
    [a, wingCap - 0.33, start - 0.019],
    [b, wingCap + 0.033, end + 0.019],
    color.deck,
    { bottom: true },
  );
  for (const x of [a + 0.41, b - 0.41])
    for (let i = 0; i <= 8; i++) {
      shaft(
        out,
        x,
        start + (length * i) / 8,
        (i / 8) * 0.7 - 0.63,
        wingCap - 0.29,
        detail === 2 ? 1 : detail,
        true,
      );
    }
  railing(out, wallFace([a, start], [a, end]), detail);
  railing(out, wallFace([b, end], [b, start]), detail);
}

function skylineWing(out, side, south) {
  const a = side < 0 ? -33.83 : 8.1,
    b = side < 0 ? -7.94 : 32.78;
  const start = south ? 12.02 : -19.06,
    end = south ? 22.03 : -10.54;
  const edge = side < 0 ? a : b;
  abox(out, 'brick', [a, base, start], [b, wingCap - 0.22, end], color.brick, { bottom: false });
  abox(out, 'marble', [a, wingCap - 0.22, start], [b, wingCap + 0.09, end], color.marble, {
    bottom: false,
  });
  if (south) {
    const court = side < 0 ? 10.44 : 10.59;
    const left = side < 0 ? edge : edge - 4.12;
    const right = side < 0 ? edge + 3.42 : edge;
    abox(
      out,
      'marble',
      [left, wingCap - 0.22, -court],
      [right, wingCap + 0.09, court],
      color.marble,
      { bottom: false },
    );
  }
}

function courtFloor(out, site, side, detail) {
  const { x, X, z, Z, values } = site;
  const radius = 3.27;
  const center = [(x + X) / 2, (z + Z) / 2];
  const sample = (a, b) => {
    const wa = (8 * (a - x)) / (X - x),
      wb = (8 * (b - z)) / (Z - z),
      i = Math.min(7, Math.floor(wa)),
      j = Math.min(7, Math.floor(wb));
    const c = wa - i,
      d = wb - j;
    return (
      values[j * 9 + i] * (1 - c) * (1 - d) +
      values[j * 9 + i + 1] * c * (1 - d) +
      values[(j + 1) * 9 + i] * (1 - c) * d +
      values[(j + 1) * 9 + i + 1] * c * d
    );
  };
  const p = (i, j) => [x + ((X - x) * i) / 8, values[j * 9 + i] + 0.042, z + ((Z - z) * j) / 8];
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      const bed = (i < 2 || i > 5) && (j < 2 || j > 5);
      if (!bed)
        quad4(out, 'brick', p(i, j), p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), color.floor);
    }
  const sides = detail === 3 ? 28 : 16;
  const circlePoint = (i, r, offset) => {
    const theta = (i * 2 * Math.PI) / sides,
      a = center[0] + Math.cos(theta) * r,
      b = center[1] + Math.sin(theta) * r;
    return [a, sample(a, b) + offset, b];
  };
  const y = sample(...center) + 0.062;
  for (let i = 0; i < sides; i++) {
    if (side < 0)
      tri(
        out,
        'paving',
        [center[0], y, center[1]],
        circlePoint(i + 1, radius, 0.067),
        circlePoint(i, radius, 0.067),
        color.shade,
      );
    else
      quad4(
        out,
        'paving',
        circlePoint(i, radius, 0.057),
        circlePoint(i + 1, radius, 0.057),
        circlePoint(i + 1, radius + 0.13, 0.057),
        circlePoint(i, radius + 0.13, 0.057),
        color.marble,
      );
  }
  if (side < 0) return;
  const a = center[0] - 1.83,
    b = center[0] + 1.83,
    c = center[1] - 1.83,
    d = center[1] + 1.83;
  const top = Math.max(sample(a, c), sample(a, d), sample(b, c), sample(b, d)) + 0.24;
  for (const [p0, p1, p2, p3] of [
    [a, a + 0.18, c, d],
    [b - 0.18, b, c, d],
    [a + 0.18, b - 0.18, c, c + 0.18],
    [a + 0.18, b - 0.18, d - 0.18, d],
  ]) {
    abox(out, 'marble', [p0, y - 0.21, p2], [p1, top, p3], color.light, { bottom: false });
  }
  abox(
    out,
    'dome',
    [a + 0.18, y - 0.18, c + 0.18],
    [b - 0.18, top - 0.095, d - 0.18],
    rgb('718b8e'),
    { bottom: false },
  );
}

function build(target, detail) {
  const out = orient(target);
  drum(out, detail);
  dome(out, detail);
  portico(out, 'north', detail);
  portico(out, 'south', detail);
  for (const side of [-1, 1]) {
    for (const south of [false, true]) {
      if (detail > 1) wing(out, side, south, detail);
      else skylineWing(out, side, south);
    }
    if (detail > 1) {
      colonnade(out, side, detail);
      courtFloor(out, site.floorSamples[side < 0 ? 0 : 1], side, detail);
    }
  }
}

export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { maxTriangles: 4000 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { maxTriangles: 16000 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = outward(function buildMaster(out) {
  buildCloseup(out);
});
