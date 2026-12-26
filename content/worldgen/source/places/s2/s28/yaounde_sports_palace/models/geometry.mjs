/**
 * Palais polyvalent des sports de Yaoundé. +Z is the grand stair (south-east), -Z the leaning
 * concrete-white mast that the roof hangs from (north-west). Plan radii come from OSM way
 * 220772938; heights are read from the open side and front photographs at that scale.
 */
import {
  beam,
  loft,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad as unitQuad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.87 },
  shell: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.15 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.1 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'Arena glass', roughness: 0.4 },
};
const C = {
  silver: rgb('bdc0c1'),
  rib: rgb('d2cec4'),
  lip: rgb('8d857c'),
  soffit: rgb('4d4a47'),
  membrane: rgb('e6dcc6'),
  seam: rgb('b3a892'),
  mast: rgb('e3e3de'),
  mastTop: rgb('a89c86'),
  joint: rgb('a3a6a5'),
  plaster: rgb('e4d8c0'),
  parapet: rgb('efe8d8'),
  paving: rgb('b99b7b'),
  stair: rgb('ae9c86'),
  plinth: rgb('a39d92'),
  glass: rgb('5f7678'),
  dark: rgb('394244'),
  white: rgb('eceae3'),
};
const REF = 'palette:#ffffff';
const FOOT = -8;
const TERRACE = 5.2;
const deg = Math.PI / 180;
const quad = (out, slot, points, normal, color) =>
  unitQuad(out, slot, points, normalize(normal), color);

/** Catmull-Rom through [angle, height] knots, mirrored about the front-back axis. */
function heights(knots) {
  return (degrees) => {
    const a = Math.abs(((degrees + 540) % 360) - 180);
    let i = 0;
    while (i < knots.length - 2 && a > knots[i + 1][0]) i++;
    const [x1, y1] = knots[i];
    const [x2, y2] = knots[i + 1];
    const y0 = (knots[i - 1] ?? knots[i + 1])[1];
    const y3 = (knots[i + 2] ?? knots[i])[1];
    const t = (a - x1) / (x2 - x1);
    return (
      0.5 *
      (2 * y1 +
        (y2 - y0) * t +
        (2 * y0 - 5 * y1 + 4 * y2 - y3) * t * t +
        (3 * y1 - y0 - 3 * y2 + y3) * t * t * t)
    );
  };
}
/** The eave is high over the front and rear terraces and comes down to the terrace at the sides. */
const eaveY = heights([
  [0, 15.4],
  [15, 15.2],
  [30, 14.4],
  [45, 12.8],
  [57, 10.2],
  [68, 6.8],
  [78, 4.4],
  [90, 3.6],
  [100, 4.4],
  [109, 7.4],
  [120, 10.8],
  [135, 12.6],
  [150, 13.2],
  [165, 13.4],
  [180, 13.4],
]);
/** Upper edge of the metal shell: it climbs to the mast. */
const rimY = heights([
  [0, 24],
  [30, 23.4],
  [60, 22],
  [90, 21.2],
  [115, 21.6],
  [135, 23.2],
  [150, 25.8],
  [165, 29.4],
  [180, 31.8],
]);
const EAVE_R = 51.4;
/** The eave draws in behind the terrace where it ends against the mast. */
const eaveR = heights([
  [0, EAVE_R],
  [120, EAVE_R],
  [138, 50.2],
  [150, 46.4],
  [165, 41.2],
  [180, 39.2],
]);
const eave = (a, out = 0, up = 0) => [
  (eaveR(a) + out) * Math.sin(a * deg),
  eaveY(a) + up,
  (eaveR(a) + out) * Math.cos(a * deg),
];
const rim = (a) => [35.5 * Math.sin(a * deg), rimY(a), 13.5 + 28 * Math.cos(a * deg)];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** Point on the shell, 0 at the eave and 1 at the rim, slightly bellied. */
function shell(a, t, lift = 0) {
  const p = mix(eave(a), rim(a), t);
  p[1] += 1.1 * Math.sin(Math.PI * t) + lift;
  return p;
}
/** Radius of the glazed hall wall behind the terrace. */
const HALL = (a) => Math.min(41, eaveR(a) - 4);
const CROWN = [0, 27.6, 13.5];
const roof = (a, t, lift = 0) => {
  const p = mix(rim(a), CROWN, t);
  p[1] += lift;
  return p;
};
const face = (out, slot, p, color, n = normalFor(p[0], p[1], p[2])) => quad(out, slot, p, n, color);

/** Quads between two curves sampled at the same angles; `up` picks the visible side. */
function sheet(out, slot, lower, upper, angles, color, side) {
  for (let i = 0; i + 1 < angles.length; i++) {
    const [a, b] = [angles[i], angles[i + 1]];
    const p = [lower(a), lower(b), upper(b), upper(a)];
    const mid = ((a + b) / 2) * deg;
    let n = normalFor(p[0], p[1], p[2]);
    const radial = n[0] * Math.sin(mid) + n[2] * Math.cos(mid);
    const want = { out: radial, in: -radial, up: n[1], down: -n[1] }[side];
    if (want < 0) n = n.map((v) => -v);
    quad(out, slot, p, n, color);
  }
}
const arc = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
const ring = (r, y) => (a) => [r * Math.sin(a * deg), y, r * Math.cos(a * deg)];

function shellRoof(out, detail) {
  const n = [24, 48, 96, 120][detail];
  const turn = arc(0, 360, n);
  const steps = detail ? 3 : 1;
  for (let j = 0; j < steps; j++)
    sheet(
      out,
      'shell',
      (a) => shell(a, j / steps),
      (a) => shell(a, (j + 1) / steps),
      turn,
      C.silver,
      'out',
    );
  // Cream batten strips that divide the shell into fields.
  const ribs = [0, 20, 40, 40][detail];
  for (let i = 0; i < ribs; i++) {
    const a = ((i + 0.5) * 360) / ribs;
    if (Math.abs(a - 180) < 8) continue;
    for (let j = 0; j < steps; j++) {
      const w = (0.42 / deg) * 1;
      const strip = (t, s) => shell(a + (s * w) / (EAVE_R * (1 - 0.3 * t)), t, 0.14);
      const p = [
        strip(j / steps, -1),
        strip(j / steps, 1),
        strip((j + 1) / steps, 1),
        strip((j + 1) / steps, -1),
      ];
      face(out, 'trim', p, C.rib);
    }
  }
  // Rolled bronze-grey eave.
  const sides = [3, 4, 6, 8][detail];
  const r = 1.15;
  const lip = (k) => (a) => {
    const t = 0.35 * Math.PI - (k / sides) * 1.35 * Math.PI;
    return eave(a, r * Math.cos(t) - 0.2, r * Math.sin(t) - 0.75);
  };
  for (let k = 0; k < sides; k++)
    for (let i = 0; i < n; i++) {
      const p = [lip(k + 1)(turn[i]), lip(k + 1)(turn[i + 1]), lip(k)(turn[i + 1]), lip(k)(turn[i])];
      face(out, 'trim', p, C.lip);
    }
  // Slatted soffit back to the hall wall.
  sheet(
    out,
    'trim',
    (a) => eave(a, -0.6, -1.7),
    (a) => eave(a, HALL(a) - eaveR(a), -1.5),
    turn,
    C.soffit,
    'down',
  );
  // Pale membrane inside the rim, with its frame lines.
  const m = Math.min(n, 48);
  const inner = arc(0, 360, m);
  sheet(out, 'membrane', rim, (a) => roof(a, 0.5), inner, C.membrane, 'up');
  for (let i = 0; i < m; i++) {
    const p = [roof(inner[i], 0.5), roof(inner[i + 1], 0.5), CROWN];
    out.addTriangle(
      'membrane',
      REF,
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      C.membrane,
    );
  }
  if (detail > 1) {
    for (let i = 0; i < 16; i++) {
      const a = i * 22.5;
      beam(out, 'trim', roof(a, 0.01, 0.1), roof(a, 0.5, 0.1), 0.3, 0.16, C.seam);
      beam(out, 'trim', roof(a, 0.5, 0.1), roof(a, 0.94, 0.1), 0.3, 0.16, C.seam);
      beam(out, 'trim', roof(a, 0.5, 0.1), roof(a + 22.5, 0.5, 0.1), 0.3, 0.16, C.seam);
    }
    const rail = arc(0, 360, detail > 2 ? 72 : 36);
    sheet(
      out,
      'trim',
      (a) => mix(rim(a), eave(a), 0.02),
      (a) => mix(rim(a), eave(a), 0.02).map((v, i) => (i === 1 ? v + 0.5 : v)),
      rail,
      C.joint,
      'out',
    );
  }
}

function mast(out, detail) {
  // [z, upper y, lower y, half width]
  const s = [
    [-13.4, 36.6, 30.8, 2.5],
    [-17.6, 36.6, 28.6, 2.6],
    [-26, 28.6, 20.8, 3],
    [-37, 18.4, 11.2, 3.6],
    [-47, 10.7, 3.4, 4.2],
    [-55.4, 5.9, 0.2, 4.6],
    [-59.4, 3.2, 0.1, 4.8],
    [-59.5, 3.1, FOOT, 4.8],
  ];
  for (let i = 0; i + 1 < s.length; i++) {
    const [z0, u0, l0, w0] = s[i];
    const [z1, u1, l1, w1] = s[i + 1];
    for (const k of [-1, 1])
      if (z0 - z1 > 0.5)
        face(
          out,
          'trim',
          [
            [k * w0, l0, z0],
            [k * w1, l1, z1],
            [k * w1, u1, z1],
            [k * w0, u0, z0],
          ],
          C.mast,
          [k, 0, 0],
        );
    quad(
      out,
      'trim',
      [
        [-w0, u0, z0],
        [w0, u0, z0],
        [w1, u1, z1],
        [-w1, u1, z1],
      ],
      i === s.length - 2 ? [0, 0, -1] : [0, 1, -0.4],
      i ? C.mastTop : C.mast,
    );
    if (i < s.length - 2)
      quad(
        out,
        'trim',
        [
          [-w0, l0, z0],
          [w0, l0, z0],
          [w1, l1, z1],
          [-w1, l1, z1],
        ],
        [0, -1, 0.4],
        C.joint,
      );
  }
  quad(
    out,
    'trim',
    [
      [-2.5, 30.8, -13.4],
      [2.5, 30.8, -13.4],
      [2.5, 36.6, -13.4],
      [-2.5, 36.6, -13.4],
    ],
    [0, 0, 1],
    C.mast,
  );
  // The heel closes against the ground.
  quad(
    out,
    'trim',
    [
      [-4.8, 0.1, -59.5],
      [4.8, 0.1, -59.5],
      [4.8, 3.1, -59.5],
      [-4.8, 3.1, -59.5],
    ],
    [0, 0, -1],
    C.mast,
  );
  box(out, 'base', [-4.9, FOOT, -59.45], [4.9, 0.3, -47], C.plinth);
  if (detail > 1) {
    const at = (z) => {
      let i = 0;
      while (i < s.length - 3 && z < s[i + 1][0]) i++;
      const t = (z - s[i][0]) / (s[i + 1][0] - s[i][0]);
      return s[i].map((v, k) => v + (s[i + 1][k] - v) * t);
    };
    for (const k of [-1, 1]) {
      for (let z = -20; z > -57; z -= 3) {
        const [, u, l, w] = at(z);
        const [, u1, l1] = at(z - 0.12);
        const x = k * (w + 0.03);
        face(
          out,
          'trim',
          [
            [x, l, z],
            [x, l1, z - 0.12],
            [x, u1, z - 0.12],
            [x, u, z],
          ],
          C.joint,
          [k, 0, 0],
        );
      }
      for (const f of [0.33, 0.67])
        for (let i = 1; i < s.length - 2; i++) {
          const [z0, u0, l0, w0] = s[i];
          const [z1, u1, l1, w1] = s[i + 1];
          const y0 = l0 + (u0 - l0) * f;
          const y1 = l1 + (u1 - l1) * f;
          face(
            out,
            'trim',
            [
              [k * (w0 + 0.03), y0, z0],
              [k * (w1 + 0.03), y1, z1],
              [k * (w1 + 0.03), y1 + 0.14, z1],
              [k * (w0 + 0.03), y0 + 0.14, z0],
            ],
            C.joint,
            [k, 0, 0],
          );
        }
    }
  }
  box(out, 'trim', [-0.7, 36.5, -15.6], [0.7, 39, -14.2], C.mast);
  loft(
    out,
    'trim',
    [
      [0.3, 38.9],
      [0.12, 43],
    ].map(([w, y]) => [
      [w, y, -14.9 + w],
      [w, y, -14.9 - w],
      [-w, y, -14.9 - w],
      [-w, y, -14.9 + w],
    ]),
    C.joint,
  );
}

/** Ground floor, terrace and the recessed glass hall behind the terrace. */
function podium(out, detail) {
  const n = [20, 36, 72, 96][detail];
  const turn = arc(0, 360, n);
  const R = 49.2;
  sheet(out, 'base', ring(R - 1.5, FOOT), ring(R - 1.5, 0.35), turn, C.plinth, 'out');
  sheet(out, 'wall', ring(R - 1.5, 0.35), ring(R - 1.5, 4.1), turn, C.plaster, 'out');
  sheet(out, 'wall', ring(R - 1.5, 4.1), ring(R, 4.1), turn, C.plaster, 'down');
  // The rear block interrupts the curved parapet.
  const edge = arc(-160.4, 155.6, n);
  sheet(out, 'wall', ring(R, 4.1), ring(R, 6), edge, C.parapet, 'out');
  sheet(out, 'wall', ring(R, 6), ring(R - 0.35, 6), edge, C.parapet, 'up');
  sheet(out, 'base', ring(R - 0.35, TERRACE), ring(35, TERRACE), turn, C.paving, 'up');
  if (detail)
    for (let i = 0; i < n; i++) {
      const q = [ring(R - 0.35, TERRACE)(edge[i]), ring(R - 0.35, TERRACE)(edge[i + 1])];
      const p = [...q, [q[1][0], 6, q[1][2]], [q[0][0], 6, q[0][2]]];
      const m = ((edge[i] + edge[i + 1]) / 2) * deg;
      quad(out, 'wall', p, [-Math.sin(m), 0, -Math.cos(m)], C.parapet);
    }
  // Glass hall, only where the eave stands clear of the terrace.
  for (const s of [-1, 1])
    for (const [from, to] of [
      [0, 66],
      [112, 180],
    ]) {
      const k = [4, 7, 14, 22][detail];
      const angles = arc(from, to, k).map((a) => a * s);
      const wall = (y, d = 0) => (a) => ring(HALL(a) + d, y)(a);
      const top = (a) => wall(eaveY(a) - 1.4)(a);
      sheet(out, 'glass', wall(TERRACE), top, angles, C.glass, 'out');
      if (detail > 1)
        for (const a of angles) {
          const q = wall(TERRACE, 0.12)(a);
          beam(out, 'trim', q, [q[0], eaveY(a) - 1.5, q[2]], 0.18, 0.22, C.joint);
        }
      if (detail > 1)
        sheet(
          out,
          'wall',
          wall(9.4, 0.2),
          wall(10.1, 0.2),
          angles.filter((a) => eaveY(a) > 12),
          C.plaster,
          'out',
        );
    }
  // Ground-floor windows and round columns under the terrace edge.
  if (detail) {
    const bay = detail > 1 ? 7.5 : 15;
    for (let a = 15; a < 360; a += bay) {
      const m = Math.abs(((a + 180) % 360) - 180);
      if ((m > 62 && m < 113) || m > 155) continue;
      const w = bay * 0.34;
      sheet(out, 'glass', ring(R - 1.42, 0.9), ring(R - 1.42, 3.6), [a - w, a, a + w], C.dark, 'out');
      if (detail > 1) {
        const c = ring(R - 0.55, 0)(a + bay / 2);
        beam(out, 'wall', [c[0], FOOT / 4, c[2]], [c[0], 4.2, c[2]], 0.5, 0.5, C.parapet);
        beam(
          out,
          'trim',
          ring(R - 1.36, 0.9)(a),
          ring(R - 1.36, 3.6)(a),
          0.12,
          0.1,
          C.white,
        );
      }
    }
  }
  // Rear block that the mast lands in.
  box(out, 'base', [-16.4, FOOT, -55.1], [20.3, 0.35, -43], C.plinth);
  box(out, 'wall', [-16.4, 0.35, -55.1], [20.3, 4.1, -43], C.plaster);
  box(out, 'base', [-16.6, 4.1, -55.3], [20.5, TERRACE, -40], C.paving);
  for (const [x0, z0, x1, z1] of [
    [-16.8, -55.5, -4.6, -55.1],
    [4.6, -55.5, 20.7, -55.1],
    [-16.8, -55.1, -16.4, -46],
    [20.3, -55.1, 20.7, -44.4],
  ])
    box(out, 'wall', [x0, 4.1, z0], [x1, 6, z1], C.parapet);
  if (detail)
    for (const [x0, x1] of [
      [-15, -10.4],
      [-9.4, -5.6],
      [6, 10.6],
      [11.6, 18.8],
    ])
      box(out, 'glass', [x0, 1.1, -55.16], [x1, 3.5, -55], C.dark);
}

function approach(out, detail) {
  const W = 10.4;
  const run = 62.6;
  const top = 48;
  const steps = [3, 6, 14, 26][detail];
  for (let i = 0; i < steps; i++) {
    const z0 = top + ((run - top) * i) / steps;
    const z1 = top + ((run - top) * (i + 1)) / steps;
    const y = TERRACE * (1 - i / steps);
    face(
      out,
      'base',
      [
        [-W, y, z0],
        [-W, y, z1],
        [W, y, z1],
        [W, y, z0],
      ],
      C.stair,
      [0, 1, 0],
    );
    face(
      out,
      'base',
      [
        [-W, y - TERRACE / steps, z1],
        [W, y - TERRACE / steps, z1],
        [W, y, z1],
        [-W, y, z1],
      ],
      C.plinth,
      [0, 0, 1],
    );
  }
  for (const k of [-1, 1]) {
    // White flank walls follow the flight.
    const x0 = k * W;
    const x1 = k * (W + 0.45);
    const sec = (x) => [
      [x, FOOT / 2, top],
      [x, FOOT / 2, run - 0.6],
      [x, 0.9, run - 0.6],
      [x, 6.1, top],
    ];
    for (const [x, n] of [
      [x1, k],
      [x0, -k],
    ])
      out.addConvexPolygon('wall', REF, sec(x), [n, 0, 0], (p) => [p[2], p[1]], C.parapet);
    quad(
      out,
      'wall',
      [
        [x0, 0.9, run - 0.6],
        [x1, 0.9, run - 0.6],
        [x1, 6.1, top],
        [x0, 6.1, top],
      ],
      [0, 1, 0.3],
      C.parapet,
    );
    box(
      out,
      'wall',
      [Math.min(x0, x1), FOOT / 2, run - 0.6],
      [Math.max(x0, x1), 0.9, run + 0.6],
      C.parapet,
    );
    if (detail > 1) {
      const x = k * 3.6;
      beam(out, 'trim', [x, 6, top + 0.4], [x, 1, run - 0.2], 0.1, 0.1, C.white);
      for (let i = 0; i <= 5; i++) {
        const z = top + 0.4 + ((run - 0.6 - top) * i) / 5;
        beam(out, 'trim', [x, 4.9 - i, z], [x, 6 - i, z], 0.09, 0.09, C.white);
      }
    }
  }
  box(out, 'base', [-W, FOOT / 2, run - 0.4], [W, 0.02, run], C.plinth);
  if (!detail) return;
  // Two-flight ramp on the right of the stair.
  const k = detail > 1 ? 10 : 5;
  for (const [r, a0, a1, y0, y1] of [
    [51.2, 16, 47, 5.2, 2.7],
    [54, 47, 20, 2.7, 0.2],
  ]) {
    const line = arc(a0, a1, k);
    const y = (a) => y0 + ((y1 - y0) * (a - a0)) / (a1 - a0);
    const at = (q, d) => (a) => [q * Math.sin(a * deg), y(a) + d, q * Math.cos(a * deg)];
    sheet(out, 'base', at(r + 2.4, 0), at(r, 0), line, C.stair, 'up');
    sheet(out, 'wall', at(r + 2.4, -0.7), at(r, -0.7), line, C.plaster, 'down');
    sheet(out, 'wall', at(r + 2.45, -0.7), at(r + 2.45, 0.9), line, C.parapet, 'out');
    sheet(out, 'wall', at(r + 2.45, 0.9), at(r + 2.2, 0.9), line, C.parapet, 'up');
    sheet(out, 'wall', at(r + 2.2, 0), at(r + 2.2, 0.9), line, C.parapet, 'in');
    sheet(out, 'wall', at(r, -0.7), at(r, 0), line, C.plaster, 'in');
    // Both ends of the flight.
    for (const [a, s] of [
      [a0, -1],
      [a1, 1],
    ]) {
      const t = s * Math.sign(a1 - a0);
      const n = [t * Math.cos(a * deg), 0, -t * Math.sin(a * deg)];
      const end = (q0, d0, q1, d1) => [at(q0, d0)(a), at(q1, d0)(a), at(q1, d1)(a), at(q0, d1)(a)];
      quad(out, 'wall', end(r, -0.7, r + 2.45, 0), n, C.plaster);
      quad(out, 'wall', end(r + 2.2, 0, r + 2.45, 0.9), n, C.parapet);
    }
    if (detail > 1)
      for (const a of line.filter((_, i) => i % 3 === 1)) {
        const q = at(r + 1.2, -0.7)(a);
        if (q[1] > 0.5) beam(out, 'wall', [q[0], -1.5, q[2]], q, 0.45, 0.45, C.parapet);
      }
  }
}

function build(out, detail) {
  podium(out, detail);
  shellRoof(out, detail);
  mast(out, detail);
  approach(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
