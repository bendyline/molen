/** Two ribbons that climb a cone clockwise, half a turn apart, and join in a slotted spire. */
import {
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.92, metallic: 0 },
  guard: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.1 },
  paving: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const belly = tint('8b7f70');
const strip = tint('b3a797');
const coping = tint('938d83');
const panel = tint('74776d');
const inner = tint('92877a');
const soffit = tint('6f665b');
const skin = tint('a4988a');
const columnTint = tint('b39c7c');
const pierTint = tint('b7a88f');
const podiumTint = tint('a3937c');
const ribTint = tint('8f826e');
const stone = tint('d3c6ac');
const riser = tint('b9ab92');
const dark = tint('3d372f');
const bronze = tint('97765a');

const RAD = Math.PI / 180;
const PLATFORM = 1.5;
const START = 157; // degrees: here the ribbon's floor lies on the platform
const END = -630; // here the ribbon is swallowed by the skin of the spire
const PER_DEGREE = 3.2 / 180;
const centerY = (angle) => 2.8 + (90 - angle) * PER_DEGREE;
const outerRadius = (h) => 7.25 - 0.447 * (h - 3.2);
const ribbonWidth = (h) => 1.75 - 0.062 * (h - 3.2);
/** The last stretch turns inward, so that the ribbon runs under the skin along a clean line. */
const dive = (angle) => {
  const t = Math.min(1, Math.max(0, (END + 62 - angle) / 44));
  return 0.24 * t * t * (3 - 2 * t);
};
const at = (r, y, angle) => [r * Math.sin(angle * RAD), y, r * Math.cos(angle * RAD)];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** One face turned toward `hint`; a twisted one becomes two flat triangles. */
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const off = points[3] ? Math.abs(dot(n, sub(points[3], points[0]))) : 0;
  if (points[3] && !(off < 1e-4)) {
    face(out, slot, [points[0], points[1], points[2]], color, hint);
    face(out, slot, [points[0], points[2], points[3]], color, hint);
    return;
  }
  const size = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  if (Math.hypot(...size) < 1e-5) return;
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  const facing = normalFor(p[0], p[1], p[2]);
  if (p.length === 4) quad(out, slot, p, facing, color);
  else out.addConvexPolygon(slot, 'palette:#ffffff', p, facing, (w) => [w[0] + w[2], w[1]], color);
}
/** A closed block from its four lower and four upper corners, both in the same order. */
function block(out, slot, low, high, color, topColor = color) {
  const all = [...low, ...high];
  const mid = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / 8);
  const sides = [low, high];
  for (let i = 0; i < 4; i++) sides.push([low[i], low[(i + 1) % 4], high[(i + 1) % 4], high[i]]);
  sides.forEach((points, i) => {
    const c = [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / 4 - mid[k]);
    face(out, slot, points, i === 1 ? topColor : color, c);
  });
}
function cuboid(out, slot, [x0, y0, z0], [x1, y1, z1], color, topColor) {
  const ring = (y) => [
    [x0, y, z0],
    [x1, y, z0],
    [x1, y, z1],
    [x0, y, z1],
  ];
  block(out, slot, ring(y0), ring(y1), color, topColor);
}
/** A round or fluted shaft between two points on one vertical axis, or a slanting limb. */
function limb(out, slot, a, b, ra, rb, color, sides) {
  const axis = b.map((v, i) => v - a[i]);
  const length = Math.hypot(...axis);
  const n = axis.map((v) => v / length);
  const help = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = normalize(cross(n, help));
  const v = cross(n, u);
  const ring = (c, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * 2 * Math.PI;
      return c.map((w, k) => w + r * (Math.cos(t) * u[k] + Math.sin(t) * v[k]));
    });
  const p = ring(a, ra);
  const q = ring(b, rb);
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const c = p[i].map((w, k) => (w + p[j][k]) / 2 - a[k]);
    face(out, slot, [p[i], p[j], q[j], q[i]], color, c);
  }
  out.addConvexPolygon(slot, 'palette:#ffffff', q, n, (w) => [w[0], w[2]], color);
  const back = n.map((w) => -w);
  out.addConvexPolygon(slot, 'palette:#ffffff', p.toReversed(), back, (w) => [w[0], w[2]], color);
}
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v) => v.map((w) => w / (Math.hypot(...v) || 1));

/** Outline of one ribbon: [distance inward from the outer edge, height from the middle, slot, tint]. */
function outline(width, level) {
  if (level === 'skyline')
    return [
      [0.35, -1.02, 'concrete', belly],
      [0, -0.2, 'concrete', coping],
      [0.2, 1.04, 'concrete', inner],
      [width, 0.95, 'concrete', soffit],
    ];
  const loop = [
    [0.42, -1.05, 'concrete', belly],
    [0, -0.42, 'concrete', strip],
    [0.1, 0.14, 'guard', panel],
    [0.2, 0.84, 'concrete', coping],
    [0.13, 0.9, 'concrete', coping],
    [0.15, 1.07, 'concrete', coping],
    [0.42, 1.05, 'concrete', inner],
    [0.42, -0.1, 'paving', riser],
    [width - 0.28, -0.1, 'concrete', inner],
    [width - 0.28, 0.93, 'concrete', coping],
    [width, 0.95, 'concrete', inner],
    [width - 0.12, -1.05, 'concrete', soffit],
  ];
  return level === 'district' ? loop.filter((_, i) => ![3, 4].includes(i)) : loop;
}
function ribbon(out, turn, level) {
  const step = { skyline: 28, district: 16, street: 9, master: 6 }[level];
  const count = Math.round((START - END) / step);
  const sections = Array.from({ length: count + 1 }, (_, i) => {
    const angle = START + ((END - START) * i) / count;
    const h = centerY(angle);
    const loop = outline(ribbonWidth(h) - dive(angle), level);
    return {
      angle,
      h,
      loop,
      points: loop.map(([d, y]) => at(outerRadius(h) - dive(angle) - d, h + y, angle + turn)),
    };
  });
  for (let i = 0; i < count; i++) {
    const a = sections[i];
    const b = sections[i + 1];
    const n = a.points.length;
    for (let k = 0; k < n; k++) {
      const next = (k + 1) % n;
      const [d0, y0, slot, color] = a.loop[k];
      const [d1, y1] = a.loop[next];
      // the loop runs up the outer side, so its left-hand normal points out of the section
      const out2 = [-(y1 - y0), -(d1 - d0)];
      const dir = at(1, 0, (a.angle + b.angle) / 2 + turn);
      face(out, slot, [a.points[k], b.points[k], b.points[next], a.points[next]], color, [
        dir[0] * -out2[0],
        -out2[1],
        dir[2] * -out2[0],
      ]);
    }
  }
  // close the lower end piece by piece, because the section is hollow above the floor
  const first = sections[0].points;
  const ends = {
    skyline: [[0, 1, 2, 3]],
    district: [
      [0, 1, 2, 5],
      [2, 3, 4, 5],
      [0, 5, 6, 9],
      [6, 7, 8, 9],
    ],
  }[level] ?? [
    [0, 1, 2, 7],
    [2, 5, 6, 7],
    [0, 7, 8, 11],
    [8, 9, 10, 11],
  ];
  const last = sections.at(-1).points;
  for (const end of ends) {
    const corners = (points) => end.map((i) => points[i]);
    face(out, 'concrete', corners(first), coping, at(1, 0, START + 90 + turn));
    face(out, 'concrete', corners(last), soffit, at(1, 0, END - 90 + turn));
  }
}

const SLOT_LOW = 18.1;
const SLOT_HIGH = 19.95;
const TIP = 24.2;
const skinRadius = (y) => {
  const table = [
    [13.4, 2.58],
    [15.2, 1.78],
    [15.7, 1.62],
    [17, 1.38],
    [18.1, 1.1],
    [19.95, 0.62],
    [21.8, 0.35],
    [24.2, 0.07],
  ];
  const i = Math.max(
    1,
    table.findIndex(([h]) => h >= y),
  );
  const [[h0, r0], [h1, r1]] = [table[i - 1], table[i]];
  return r0 + ((r1 - r0) * (y - h0)) / (h1 - h0);
};
/** Lower edge of the spire's skin: it swallows one ribbon, then rises over the other as a doorway. */
function rim(angle) {
  const past = (((90 - angle) % 180) + 180) % 180; // degrees clockwise from the last joint
  const crest = 15.3 + 2.35 * Math.sin((Math.min(past, 108) / 108) * 90 * RAD);
  if (past <= 108) return crest;
  const lip = centerY(END + 180 - past) - 0.45;
  const t = Math.min(1, (past - 108) / 42);
  return crest + (lip - crest) * (0.5 - 0.5 * Math.cos(t * Math.PI));
}
function spire(out, level) {
  const coarse = level === 'skyline';
  const sectors = coarse ? 6 : 12;
  const span = 360 / sectors;
  const wall = 0.13;
  const cuts = [];
  for (let k = 0; k < sectors; k++)
    cuts.push(
      [k * span - span * 0.18, 'slot'],
      [k * span + span * 0.18, 'rib'],
      [(k + 0.5) * span, 'rib'],
    );
  const ring = (y, angle, inward = 0) => at(skinRadius(y) - inward, y, angle);
  for (let i = 0; i < cuts.length; i++) {
    const [a, kind] = cuts[i];
    const b = i + 1 < cuts.length ? cuts[i + 1][0] : cuts[0][0] + 360;
    const outside = at(1, 0.2, (a + b) / 2);
    const inside = outside.map((v) => -v);
    const lowA = rim(a);
    const lowB = rim(b);
    face(
      out,
      'concrete',
      [ring(lowA, a), ring(lowB, b), ring(SLOT_LOW, b), ring(SLOT_LOW, a)],
      skin,
      outside,
    );
    if (!coarse) {
      face(
        out,
        'concrete',
        [
          ring(lowA, a, wall),
          ring(lowB, b, wall),
          ring(SLOT_LOW, b, wall),
          ring(SLOT_LOW, a, wall),
        ],
        soffit,
        inside,
      );
      face(
        out,
        'concrete',
        [ring(lowA, a), ring(lowB, b), ring(lowB, b, wall), ring(lowA, a, wall)],
        belly,
        [0, -1, 0],
      );
    }
    // slots are wide at the foot and close to a point above
    const nearest = (angle) => {
      const c = Math.round(angle / span) * span;
      return Math.abs(angle - c) < span * 0.2 ? c + (angle - c) * 0.16 : angle;
    };
    const topA = nearest(a);
    const topB = nearest(b);
    if (kind === 'rib' || coarse) {
      face(
        out,
        'concrete',
        [ring(SLOT_LOW, a), ring(SLOT_LOW, b), ring(SLOT_HIGH, topB), ring(SLOT_HIGH, topA)],
        skin,
        outside,
      );
      if (!coarse) {
        face(
          out,
          'concrete',
          [
            ring(SLOT_LOW, a, wall),
            ring(SLOT_LOW, b, wall),
            ring(SLOT_HIGH, topB, wall),
            ring(SLOT_HIGH, topA, wall),
          ],
          soffit,
          inside,
        );
        for (const [low, high, sign] of [
          [a, topA, -1],
          [b, topB, 1],
        ])
          if (high !== low)
            face(
              out,
              'concrete',
              [
                ring(SLOT_LOW, low),
                ring(SLOT_HIGH, high),
                ring(SLOT_HIGH, high, wall),
                ring(SLOT_LOW, low, wall),
              ],
              belly,
              at(1, 0, low + 90 * sign),
            );
      }
    } else {
      face(
        out,
        'concrete',
        [ring(SLOT_LOW, a), ring(SLOT_LOW, b), ring(SLOT_LOW, b, wall), ring(SLOT_LOW, a, wall)],
        coping,
        [0, 1, 0],
      );
    }
    for (const [y0, y1] of coarse
      ? [[SLOT_HIGH, TIP]]
      : [
          [SLOT_HIGH, 21.8],
          [21.8, TIP],
        ])
      face(
        out,
        'concrete',
        [ring(y0, topA), ring(y0, topB), ring(y1, topB), ring(y1, topA)],
        skin,
        outside,
      );
  }
  if (!coarse) {
    const under = Array.from({ length: 12 }, (_, i) =>
      at(skinRadius(SLOT_HIGH) - 0.01, SLOT_HIGH, i * -30),
    );
    out.addConvexPolygon(
      'concrete',
      'palette:#ffffff',
      under,
      [0, -1, 0],
      (p) => [p[0], p[2]],
      soffit,
    );
  }
  limb(out, 'guard', [0, TIP - 0.1, 0], [0, 25.1, 0], 0.045, 0.025, panel, coarse ? 3 : 5);
  if (!coarse) sphere(out, 'guard', [0, 24.95, 0], [0.09, 0.09, 0.09], panel, 6, 4);
}

function podium(out, level) {
  const sides = { skyline: 12, district: 20, street: 32, master: 40 }[level];
  const profile = [
    [-2.2, 9.75],
    [0, 9.75],
    [PLATFORM, 7.6],
  ];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * 360;
    const b = ((i + 1) / sides) * 360;
    for (let k = 0; k < 2; k++) {
      const [y0, r0] = profile[k];
      const [y1, r1] = profile[k + 1];
      face(
        out,
        'paving',
        [at(r0, y0, a), at(r0, y0, b), at(r1, y1, b), at(r1, y1, a)],
        podiumTint,
        at(1, 0.3, (a + b) / 2),
      );
    }
  }
  const top = Array.from({ length: sides }, (_, i) => at(7.6, PLATFORM, (i / sides) * 360));
  out.addConvexPolygon('paving', 'palette:#ffffff', top, [0, 1, 0], (p) => [p[0], p[2]], stone);
  if (level === 'skyline') return;
  // battered ribs between the four entrances
  for (let i = 0; i < 24; i++) {
    const a = 7.5 + i * 15;
    const off = Math.min(...[0, 90, 180, 270, 360].map((c) => Math.abs(a - c)));
    if (off < 20) continue;
    const half = 0.2;
    const side = at(half, 0, a + 90);
    const edge = (r, y) => [
      at(r, y, a).map((v, k) => v - side[k]),
      at(r, y, a).map((v, k) => v + side[k]),
    ];
    const [p, q] = edge(10.05, -0.6);
    const [s, t] = edge(7.45, PLATFORM + 0.22);
    const [u, v] = edge(7.45, PLATFORM - 0.4);
    const [m, n] = edge(9.0, -0.6);
    block(out, 'paving', [m, n, v, u], [p, q, t, s], ribTint);
  }
}
function stairs(out, sign, level) {
  const steps = level === 'skyline' ? 2 : level === 'district' ? 4 : 8;
  const z = (v) => sign * v;
  for (let i = 0; i < steps; i++) {
    const y1 = (PLATFORM * (steps - i)) / steps - (i ? 0 : 0.012);
    const t = (i + 1) / steps;
    const front = 7.35 + 3.0 * t;
    const half = 2.0 + 1.15 * t;
    const back = i ? front - 3.0 / steps - 0.02 : 6.9;
    const ring = (y) => [
      [-half, y, z(back)],
      [half, y, z(back)],
      [half, y, z(front - 0.28)],
      [-half, y, z(front - 0.28)],
    ];
    const nose = (y) => [
      [-half, y, z(front - 0.28)],
      [half, y, z(front - 0.28)],
      [half * 0.12, y, z(front + 0.12)],
      [-half * 0.12, y, z(front + 0.12)],
    ];
    block(out, 'paving', ring(-2), ring(y1), riser, stone);
    if (level !== 'skyline') block(out, 'paving', nose(-2), nose(y1), riser, stone);
  }
  for (const s of [-1, 1]) {
    const foot = (d, y0, y1) => [
      [s * (2.02 + d), y0, z(6.95)],
      [s * (2.62 + d), y0, z(6.95)],
      [s * (3.92 + d), y1, z(10.75)],
      [s * (3.2 + d), y1, z(10.75)],
    ];
    block(out, 'paving', foot(0, -2, -2), foot(0, PLATFORM + 0.32, 0.3), ribTint, podiumTint);
  }
}
/** The way down to the round hall under the platform: two long beams with a dark doorway between. */
function hallEntrance(out, sign, level) {
  const x = (v) => sign * v;
  for (const z of [-1.7, 1.7])
    cuboid(
      out,
      'paving',
      [Math.min(x(8), x(15.1)), 0.12, z - 0.42],
      [Math.max(x(8), x(15.1)), 0.92, z + 0.42],
      belly,
      strip,
    );
  if (level === 'skyline') return;
  for (const z of [-1.7, 1.7])
    for (const at0 of [10.6, 14.6])
      cuboid(out, 'paving', [x(at0) - 0.3, -2, z - 0.32], [x(at0) + 0.3, 0.2, z + 0.32], ribTint);
  cuboid(
    out,
    'paving',
    [Math.min(x(7.4), x(9.35)), -2, -1.3],
    [Math.max(x(7.4), x(9.35)), 1.36, 1.3],
    podiumTint,
  );
  cuboid(
    out,
    'paving',
    [Math.min(x(9.3), x(9.4)), -0.6, -0.95],
    [Math.max(x(9.3), x(9.4)), 1.08, 0.95],
    dark,
  );
  // the carved pale stele that stands at the foot of the podium
  const a = sign * 90 - 40;
  const side = at(0.43, 0, a + 90);
  const slab = (y) =>
    [
      [9.95, -1],
      [9.95, 1],
      [10.35, 1],
      [10.35, -1],
    ].map(([r, k]) => at(r, y, a).map((v, i) => v + side[i] * k));
  block(out, 'concrete', slab(-1.6), slab(2.3), stone);
}
function core(out, level) {
  const coarse = level === 'skyline';
  if (coarse) limb(out, 'concrete', [0, 1.4, 0], [0, 17.6, 0], 0.62, 0.42, columnTint, 5);
  else {
    const flutes = level === 'district' ? 6 : 12;
    const corners = flutes * 2;
    const r = (y, i) => (0.7 - 0.017 * (y - 1.5)) * (i % 2 ? 0.86 : 1);
    for (const [y0, y1] of [[1.4, 18.4]])
      for (let i = 0; i < corners; i++) {
        const a = (i / corners) * 360;
        const b = ((i + 1) / corners) * 360;
        const p = [
          at(r(y0, i), y0, a),
          at(r(y0, i + 1), y0, b),
          at(r(y1, i + 1), y1, b),
          at(r(y1, i), y1, a),
        ];
        face(out, 'concrete', p, columnTint, at(1, 0, (a + b) / 2));
      }
  }
  // four broad carved piers on the platform; two reach the first ribbon, two the second
  for (const [angle, r, top] of [
    [44, 4.65, 5.95],
    [-136, 4.65, 5.95],
    [-44, 5.35, 4.3],
    [136, 5.35, 4.3],
  ]) {
    const side = at(0.95, 0, angle + 90);
    const slab = (y) =>
      [
        [r - 0.27, -1],
        [r - 0.27, 1],
        [r + 0.27, 1],
        [r + 0.27, -1],
      ].map(([d, k]) => at(d, y, angle).map((v, i) => v + side[i] * k));
    block(out, 'concrete', slab(PLATFORM - 0.1), slab(top), pierTint);
  }
  if (coarse) return;
  // beams that tie the ribbons to the column
  for (const turn of [0, 180])
    for (const angle of [-150, -330, -500]) {
      const h = centerY(angle) - 1.3;
      const reach = outerRadius(h + 1.3) - 0.5;
      const side = at(0.17, 0, angle + turn + 90);
      const ends = (y) => [
        at(0.2, y, angle + turn).map((v, i) => v - side[i]),
        at(0.2, y, angle + turn).map((v, i) => v + side[i]),
        at(reach, y, angle + turn).map((v, i) => v + side[i]),
        at(reach, y, angle + turn).map((v, i) => v - side[i]),
      ];
      block(out, 'concrete', ends(h - 0.22), ends(h + 0.3), belly);
    }
}
/** The old man with the torch and the children, on the path before the main stairs. */
function statue(out, level) {
  const O = [0, 0, 33.6];
  const p = (x, y, z) => [O[0] + x, O[1] + y, O[2] + z];
  const n = { skyline: 4, district: 5, street: 7, master: 9 }[level];
  const blob = (x, y, z, rx, ry, rz) =>
    sphere(out, 'concrete', p(x, y, z), [rx, ry, rz], bronze, n, Math.max(3, n - 3));
  const arm = (a, b, ra, rb) =>
    limb(out, 'concrete', p(...a), p(...b), ra, rb, bronze, Math.max(4, n - 2));
  limb(out, 'paving', p(0, -0.9, 0), p(0, 0.5, 0), 2.1, 2.1, belly, level === 'skyline' ? 6 : 18);
  arm([0, 0.45, -0.25], [0, 2.1, -0.15], 0.85, 0.7);
  blob(0, 3.2, -0.02, 0.92, 1.35, 0.62);
  blob(0.05, 4.78, 0.12, 0.37, 0.5, 0.42);
  arm([-0.7, 3.95, 0], [-1.2, 5.75, 0.25], 0.34, 0.2);
  arm([-1.2, 5.5, 0.25], [-1.2, 6.25, 0.25], 0.13, 0.36);
  arm([-1.2, 6.25, 0.25], [-1.17, 6.75, 0.25], 0.34, 0.08);
  arm([-0.35, 2.2, 0.15], [-0.78, 2.0, 1.0], 0.44, 0.36);
  arm([-0.78, 2.15, 1.0], [-0.82, 0.45, 1.1], 0.36, 0.23);
  arm([0.35, 2.2, 0.15], [0.98, 2.0, 0.95], 0.44, 0.36);
  arm([0.98, 2.15, 0.95], [1.2, 0.45, 1.05], 0.36, 0.23);
  if (level === 'skyline') return;
  blob(0.05, 4.42, 0.36, 0.2, 0.27, 0.18);
  blob(-0.85, 0.62, 1.35, 0.24, 0.17, 0.42);
  blob(1.24, 0.62, 1.3, 0.24, 0.17, 0.42);
  arm([0.75, 3.95, 0], [1.2, 3.05, 0.4], 0.32, 0.23);
  arm([1.2, 3.05, 0.4], [0.3, 2.75, 0.95], 0.24, 0.18);
  // child on each knee, one held across, one looking over the shoulder
  blob(-1.12, 2.72, 0.72, 0.32, 0.58, 0.3);
  blob(-1.12, 3.5, 0.78, 0.25, 0.28, 0.25);
  arm([-1.12, 2.4, 0.9], [-1.2, 1.2, 1.25], 0.2, 0.13);
  blob(0.45, 2.72, 0.95, 0.66, 0.3, 0.32);
  blob(0.98, 3.3, 0.72, 0.25, 0.28, 0.25);
  arm([0.1, 2.6, 1.05], [0.15, 1.55, 1.35], 0.19, 0.12);
  blob(0.98, 3.65, -0.35, 0.28, 0.55, 0.27);
  blob(0.78, 4.4, -0.22, 0.24, 0.27, 0.24);
}
function monument(out, level) {
  podium(out, level);
  for (const sign of [1, -1]) {
    stairs(out, sign, level);
    hallEntrance(out, sign, level);
  }
  core(out, level);
  for (const turn of [0, 180]) ribbon(out, turn, level);
  spire(out, level);
  statue(out, level);
}
export const buildMaster = (out) => monument(out, 'master');
export const buildStreet = (out) => monument(out, 'street');
export const buildDistrict = (out) => monument(out, 'district');
export const buildSkyline = (out) => monument(out, 'skyline');
