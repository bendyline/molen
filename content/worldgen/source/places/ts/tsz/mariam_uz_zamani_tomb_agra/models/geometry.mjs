import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.89 },
  slab: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.9 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.86 },
  dome: { localRef: 'palette:#ffffff', name: 'dome plaster', slot: 'roof', roughness: 0.86 },
};
const wall = rgb('a85b45');
const stone = rgb('8f4636');
const accent = rgb('c0875c');
const panel = rgb('a34c3b');
const limestone = rgb('cdb48e');
const plaster = rgb('d6c4a3');
const white = rgb('ddd3c4');
const dark = rgb('4a3a33');
const shade = rgb('7a4c3e');

// Heights over the approach, measured in a front view that the mapped width scales.
const FLOOR = 1.04;
const EAVE = 7.35;
const ROOF = 7.6;
const PORTAL_TOP = 9.75;
const PLATFORM = 8.4;
// Wall line, portal and corner pavilions inside the mapped 44.5 m square.
const WALL = 21.6;
const PORTAL = { half: 3.1, out: 0.75, back: -3.1 };
const CORNER = 19.6;
// One façade, the same on all four sides, from the portal outwards.
const ARCHES = [
  { at: 5.05, span: [3.12, 6.75], half: 0.95, spring: 3.75, rise: 1.25 },
  { at: 10.5, span: [8.45, 12.55], half: 1.55, spring: 3.7, rise: 1.9 },
  { at: 15.95, span: [14.25, 17.6], half: 1.25, spring: 3.6, rise: 1.55 },
];
const DOUBLE = { at: 19.95, span: [18.85, 21.6], half: 0.9, depth: 0.7 };
const PIERS = [
  [6.75, 8.45],
  [12.55, 14.25],
  [17.6, 18.85],
];

const sides = [
  facade([0, WALL], [1, 0]),
  facade([WALL, 0], [0, -1]),
  facade([0, -WALL], [-1, 0]),
  facade([-WALL, 0], [0, 1]),
];

/** Rectangular wall panel with one pointed arch: face, reveal and the dark back of the recess. */
function archedBay(out, F, bay, detail) {
  const { u0, u1, center, y0, y1, half, base, spring, rise, front = 0, depth = 1.6 } = bay;
  const steps = detail > 1 ? 7 : detail === 1 ? 3 : 1;
  const head = pointedArch(half, rise, steps).map(([u, y]) => [center + u, spring + y]);
  const p = (u, y, d = front) => F.P(u, y, d);
  if (detail === 0) {
    const contour = [[center - half, base], [center + half, base], ...head.slice().reverse()];
    fan(
      out,
      'wall',
      contour.map(([u, y]) => p(u, y, front + 0.05)),
      dark,
    );
    return;
  }
  const back = front - depth;
  quad4(out, 'wall', p(u0, y0), p(center - half, y0), p(center - half, y1), p(u0, y1), wall);
  quad4(out, 'wall', p(center + half, y0), p(u1, y0), p(u1, y1), p(center + half, y1), wall);
  if (base > y0 + 0.01)
    quad4(
      out,
      'wall',
      p(center - half, y0),
      p(center + half, y0),
      p(center + half, base),
      p(center - half, base),
      wall,
    );
  for (let i = 0; i + 1 < head.length; i++) {
    const [a, b] = [head[i], head[i + 1]];
    quad4(out, 'wall', p(...a), p(...b), p(b[0], y1), p(a[0], y1), wall);
    quad4(out, 'wall', p(...a, back), p(...b, back), p(...b), p(...a), shade);
  }
  const jamb = (u, side) => {
    const [a, b] = side < 0 ? [back, front] : [front, back];
    quad4(out, 'wall', p(u, base, a), p(u, base, b), p(u, spring, b), p(u, spring, a), shade);
  };
  jamb(center - half, -1);
  jamb(center + half, 1);
  // The terrace slab already is the floor of the lower arches.
  if (base > FLOOR)
    quad4(
      out,
      'slab',
      p(center - half, base, front),
      p(center + half, base, front),
      p(center + half, base, back),
      p(center - half, base, back),
      stone,
    );
  const outline = [[center - half, base], [center + half, base], ...head.slice().reverse()];
  fan(
    out,
    'wall',
    outline.map(([u, y]) => p(u, y, back)),
    dark,
  );
  if (detail < 2) return;
  // Raised nook shafts and arch moulding.
  const band = 0.13;
  for (const s of [-1, 1]) {
    const u = center + s * (half + 0.1);
    fbox(out, 'wall', F, u - band / 2, u + band / 2, base, spring, front, front + 0.09, accent);
  }
  const moulding = pointedArch(half + 0.17, rise + 0.19, steps).map(([u, y]) => [
    center + u,
    spring + y,
  ]);
  for (let i = 0; i + 1 < head.length; i++) {
    const d = front + 0.06;
    quad4(
      out,
      'wall',
      p(...head[i], d),
      p(...head[i + 1], d),
      p(...moulding[i + 1], d),
      p(...moulding[i], d),
      accent,
    );
    quad4(
      out,
      'wall',
      p(...moulding[i], d),
      p(...moulding[i + 1], d),
      p(...moulding[i + 1], front),
      p(...moulding[i], front),
      accent,
    );
  }
}

/** A shallow raised frame, the carved sandstone panels of piers and towers. */
function carvedPanel(out, F, u0, u1, y0, y1, front, detail) {
  const w = 0.09;
  for (const [a, b, c, d] of [
    [u0, u1, y0, y0 + w],
    [u0, u1, y1 - w, y1],
    [u0, u0 + w, y0 + w, y1 - w],
    [u1 - w, u1, y0 + w, y1 - w],
  ])
    if (detail > 2) fbox(out, 'wall', F, a, b, c, d, front, front + 0.06, accent);
    else {
      const z = front + 0.05;
      quad4(out, 'wall', F.P(a, c, z), F.P(b, c, z), F.P(b, d, z), F.P(a, d, z), accent);
    }
  if (detail < 3) return;
  // The niche inside the frame, a plain stand-in for the carved vases and geometric fields.
  const center = (u0 + u1) / 2;
  const half = (u1 - u0) / 2 - 0.17;
  if (half < 0.12) return;
  const spring = y1 - 0.2 - half * 1.2;
  const head = pointedArch(half, half * 1.1, 3).map(([u, y]) => [center + u, spring + y]);
  fan(
    out,
    'wall',
    [[center - half, y0 + 0.17], [center + half, y0 + 0.17], ...head.slice().reverse()].map(
      ([u, y]) => F.P(u, y, front + 0.035),
    ),
    panel,
  );
}

/** Sloping stone eave carried on brackets; its outer edge grows with the reach so that corners are mitred. */
function eave(out, F, u0, u1, y, front, reach, grow, detail) {
  const p = (u, h, d) => F.P(u, h, d);
  const [a, b] = [front, front + reach];
  const [v0, v1] = [u0 - grow[0], u1 + grow[1]];
  const fall = 0.32;
  const thick = 0.12;
  quad4(out, 'slab', p(v0, y - fall, b), p(v1, y - fall, b), p(u1, y, a), p(u0, y, a), wall);
  quad4(
    out,
    'slab',
    p(u0, y - thick, a),
    p(u1, y - thick, a),
    p(v1, y - fall - thick, b),
    p(v0, y - fall - thick, b),
    stone,
  );
  quad4(
    out,
    'slab',
    p(v0, y - fall - thick, b),
    p(v1, y - fall - thick, b),
    p(v1, y - fall, b),
    p(v0, y - fall, b),
    wall,
  );
  for (const [u, s, g] of [
    [u0, -1, grow[0]],
    [u1, 1, grow[1]],
  ]) {
    if (g > 0) continue;
    const ring = [p(u, y - thick, a), p(u, y - fall - thick, b), p(u, y - fall, b), p(u, y, a)];
    fan(out, 'slab', s < 0 ? ring : ring.reverse(), stone);
  }
  if (detail < 2) return;
  const count = Math.max(2, Math.round((u1 - u0) / (detail > 2 ? 1.15 : 2.3)));
  for (let i = 0; i < count; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / count;
    const side = (s) => [
      p(u + s, y - thick - 0.62, a),
      p(u + s, y - thick - 0.17, a + reach * 0.62),
      p(u + s, y - thick - 0.05, a),
    ];
    const [left, right] = [side(-0.09), side(0.09)];
    tri(out, 'slab', ...left, stone);
    tri(out, 'slab', right[0], right[2], right[1], stone);
    quad4(out, 'slab', left[0], right[0], right[1], left[1], stone);
  }
}

function side(out, F, detail) {
  const p = F.P;
  for (const s of [-1, 1]) {
    const span = ([a, b]) => (s > 0 ? { u0: a, u1: b } : { u0: -b, u1: -a });
    // Three arches of different size, then two small ones over each other at the corner.
    for (const arch of ARCHES)
      archedBay(out, F, { ...arch, ...span(arch.span), center: s * arch.at, y0: 0.8, y1: EAVE, base: FLOOR }, detail);
    const corner = { ...DOUBLE, ...span(DOUBLE.span), center: s * DOUBLE.at };
    archedBay(out, F, { ...corner, y0: 0.8, y1: 3.75, base: FLOOR, spring: 2.45, rise: 0.95 }, detail);
    archedBay(out, F, { ...corner, y0: 3.75, y1: EAVE, base: 3.95, spring: 5.3, rise: 1.05 }, detail);
    const { u0, u1 } = span([PORTAL.half, WALL]);
    if (detail === 0) {
      // Far level: one plain wall behind the arches, the eave as a wedge.
      quad4(out, 'wall', p(u0, 0.8), p(u1, 0.8), p(u1, EAVE), p(u0, EAVE), wall);
      const [a, b] = s > 0 ? [u0, u1 + 0.95] : [u0 - 0.95, u1];
      quad4(out, 'slab', p(a, 7.05, 0.95), p(b, 7.05, 0.95), p(u1, ROOF, 0), p(u0, ROOF, 0), stone);
      quad4(out, 'slab', p(u0, 6.7, 0), p(u1, 6.7, 0), p(b, 7.05, 0.95), p(a, 7.05, 0.95), stone);
      continue;
    }
    for (const pier of PIERS) {
      const { u0: a, u1: b } = span(pier);
      quad4(out, 'wall', p(a, 0.8), p(b, 0.8), p(b, EAVE), p(a, EAVE), wall);
      if (detail < 2) continue;
      // Carved fields: three on the wide piers, one tall strip beside the corner bay.
      const rows =
        b - a > 1.5
          ? [
              [1.3, 2.85],
              [2.98, 4.2],
              [4.33, 6.2],
            ]
          : [[1.3, 6.2]];
      for (const [y0, y1] of rows) carvedPanel(out, F, a + 0.32, b - 0.32, y0, y1, 0, detail);
    }
    if (detail > 1) {
      // Buff frames round the bays and the white-edged fields over the small and the outer arch.
      for (const arch of [...ARCHES, DOUBLE]) {
        const { u0: a, u1: b } = span(arch.span);
        for (const u of [a, b]) {
          if (Math.abs(Math.abs(u) - WALL) < 0.1) continue;
          quad4(out, 'wall', p(u - 0.11, FLOOR, 0.04), p(u + 0.11, FLOOR, 0.04), p(u + 0.11, 6.5, 0.04), p(u - 0.11, 6.5, 0.04), accent);
        }
      }
      for (const arch of [ARCHES[0], ARCHES[2]]) {
        const [a, b] = [s * arch.at - 1.1, s * arch.at + 1.1];
        quad4(out, 'trim', p(a, 5.62, 0.04), p(b, 5.62, 0.04), p(b, 6.18, 0.04), p(a, 6.18, 0.04), white);
        quad4(out, 'wall', p(a + 0.07, 5.69, 0.07), p(b - 0.07, 5.69, 0.07), p(b - 0.07, 6.11, 0.07), p(a + 0.07, 6.11, 0.07), panel);
      }
      fbox(out, 'wall', F, u0, u1, 6.5, 6.68, 0, 0.05, accent);
      fbox(out, 'slab', F, corner.u0 + 0.14, corner.u1 - 0.14, 3.68, 3.86, 0, 0.05, accent);
    }
    // The stone eave runs to the corner, where the two sides meet.
    const [a, b] = s > 0 ? [PORTAL.half + 0.02, WALL] : [-WALL, -PORTAL.half - 0.02];
    eave(out, F, a, b, EAVE + 0.2, 0, 0.95, s > 0 ? [0, 0.95] : [0.95, 0], detail);
    fbox(out, 'slab', F, s > 0 ? a : -WALL, s > 0 ? WALL : b, EAVE, ROOF, -0.6, 0.05, stone);
  }
  // The portal stands forward of the wall and above the roof, with one pointed arch.
  const { half, out: reach, back } = PORTAL;
  archedBay(
    out,
    F,
    {
      u0: -half,
      u1: half,
      center: 0,
      y0: 0.8,
      y1: PORTAL_TOP,
      half: 1.85,
      base: FLOOR,
      spring: 3.75,
      rise: 2.1,
      front: reach,
      depth: 3,
    },
    detail,
  );
  if (detail === 0)
    quad4(out, 'wall', p(-half, 0.8, reach), p(half, 0.8, reach), p(half, PORTAL_TOP, reach), p(-half, PORTAL_TOP, reach), wall);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [back, reach] : [reach, back];
    quad4(out, 'wall', p(s * half, 0.8, a), p(s * half, 0.8, b), p(s * half, PORTAL_TOP, b), p(s * half, PORTAL_TOP, a), wall);
  }
  quad4(out, 'wall', p(half, ROOF - 0.1, back), p(-half, ROOF - 0.1, back), p(-half, PORTAL_TOP, back), p(half, PORTAL_TOP, back), wall);
  if (detail === 0) {
    quad4(out, 'slab', p(-half, PORTAL_TOP, reach), p(half, PORTAL_TOP, reach), p(half, PORTAL_TOP, back), p(-half, PORTAL_TOP, back), stone);
    return;
  }
  fbox(out, 'slab', F, -half - 0.14, half + 0.14, PORTAL_TOP - 0.16, PORTAL_TOP + 0.02, back - 0.14, reach + 0.14, stone, { bottom: true });
  // Doorway at the back of the portal recess.
  const wallAt = reach - 3 + 0.05;
  const door = pointedArch(0.8, 0.6, detail > 1 ? 4 : 2).map(([u, y]) => [u, 3.0 + y]);
  fan(
    out,
    'wall',
    [[-0.8, FLOOR + 0.02], [0.8, FLOOR + 0.02], ...door.slice().reverse()].map(([u, y]) => p(u, y, wallAt)),
    rgb('241c1a'),
  );
  if (detail < 2) return;
  carvedPanel(out, F, -2.2, 2.2, 7.35, 8.95, reach, 2);
  quad4(out, 'wall', p(-2.05, 7.5, reach + 0.03), p(2.05, 7.5, reach + 0.03), p(2.05, 8.8, reach + 0.03), p(-2.05, 8.8, reach + 0.03), panel);
  for (const s of [-1, 1]) {
    quad4(out, 'wall', p(s * 2.55 - 0.16, FLOOR, reach + 0.05), p(s * 2.55 + 0.16, FLOOR, reach + 0.05), p(s * 2.55 + 0.16, 9.3, reach + 0.05), p(s * 2.55 - 0.16, 9.3, reach + 0.05), accent);
    const [x, , z] = p(s * (half - 0.02), 0, reach - 0.02);
    lathe(out, 'wall', [x, z], [[FLOOR, 0.2, 0.2], [1.6, 0.14, 0.14], [EAVE - 0.4, 0.12, 0.12], [EAVE - 0.2, 0.17, 0.17]], 8, stone);
  }
}

/** Slim octagonal shaft that rounds each corner of the building. */
function cornerShaft(out, x, z) {
  const at = [Math.sign(x) * (WALL - 0.12), Math.sign(z) * (WALL - 0.12)];
  lathe(out, 'wall', at, [[FLOOR, 0.42, 0.42], [1.7, 0.36, 0.36], [EAVE, 0.36, 0.36]], 8, wall, { rotation: Math.PI / 8 });
}

const pillar = (out, x, z, y0, y1, half, detail) => {
  if (detail < 2) {
    // Shaft only: its ends stand in the plinth and the lintel.
    const c = [
      [x - half, z + half],
      [x + half, z + half],
      [x + half, z - half],
      [x - half, z - half],
    ];
    for (let i = 0; i < 4; i++) {
      const [a, b] = [c[i], c[(i + 1) % 4]];
      quad4(out, 'wall', [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], wall);
    }
    return;
  }
  abox(out, 'wall', [x - half, y0, z - half], [x + half, y1, z + half], wall, { bottom: false });
  if (detail > 2) {
    abox(out, 'wall', [x - half - 0.07, y0, z - half - 0.07], [x + half + 0.07, y0 + 0.34, z + half + 0.07], stone, { bottom: false });
    abox(out, 'wall', [x - half - 0.08, y1 - 0.3, z - half - 0.08], [x + half + 0.08, y1, z + half + 0.08], accent);
  }
};

/** Octagonal chhatri: square platform, eight slender pillars, wide eave, carved band and dome. */
function chhatri(out, x, z, detail) {
  abox(out, 'slab', [x - 2.3, ROOF - 0.2, z - 2.3], [x + 2.3, PLATFORM - 0.1, z + 2.3], wall, { bottom: false });
  abox(out, 'slab', [x - 2.42, PLATFORM - 0.14, z - 2.42], [x + 2.42, PLATFORM, z + 2.42], stone, { bottom: detail > 0 });
  if (detail > 1)
    for (const F of [
      facade([x, z + 2.3], [1, 0]),
      facade([x + 2.3, z], [0, -1]),
      facade([x, z - 2.3], [-1, 0]),
      facade([x - 2.3, z], [0, 1]),
    ])
      for (let i = -1; i <= 1; i++)
        quad4(out, 'slab', F.P(i * 1.5 - 0.66, 7.78, 0.04), F.P(i * 1.5 + 0.66, 7.78, 0.04), F.P(i * 1.5 + 0.66, 8.18, 0.04), F.P(i * 1.5 - 0.66, 8.18, 0.04), accent);
  const [y0, y1] = [PLATFORM, 11.35];
  const rotation = Math.PI / 8;
  const count = detail === 0 ? 4 : 8;
  for (let i = 0; i < count; i++) {
    const angle = rotation + (i * 2 * Math.PI) / count;
    pillar(out, x + 1.9 * Math.cos(angle), z + 1.9 * Math.sin(angle), y0, y1, detail === 0 ? 0.2 : 0.13, detail);
  }
  if (detail === 0) {
    lathe(out, 'slab', [x, z], [[y1, 2.0, 2.0], [y1 + 0.35, 2.85, 2.85], [12.95, 2.2, 2.2]], 6, stone, { capTop: false });
    lathe(out, 'dome', [x, z], [[12.95, 2.2, 2.2], [14.3, 1.95, 1.95], [16.1, 0, 0]], 6, plaster);
    return;
  }
  // Brackets fan out from the pillars to the eave.
  if (detail > 1)
    for (let i = 0; i < 8; i++) {
      const angle = rotation + (i * Math.PI) / 4;
      const F = facade([x + 1.9 * Math.cos(angle), z + 1.9 * Math.sin(angle)], [Math.sin(angle), -Math.cos(angle)]);
      const [a, b] = [F.P(-0.09, 10.45, 0), F.P(0.09, 10.45, 0)];
      const [c, d] = [F.P(-0.09, y1 + 0.02, 0.75), F.P(0.09, y1 + 0.02, 0.75)];
      const [e, f] = [F.P(-0.09, y1 + 0.02, 0), F.P(0.09, y1 + 0.02, 0)];
      quad4(out, 'wall', a, b, d, c, stone);
      tri(out, 'wall', a, c, e, stone);
      tri(out, 'wall', b, f, d, stone);
    }
  lathe(out, 'slab', [x, z], [[y1 - 0.25, 1.78, 1.78], [y1 - 0.24, 2.06, 2.06], [y1 + 0.2, 2.06, 2.06]], 8, stone, { capBottom: true, rotation });
  lathe(out, 'slab', [x, z], [[y1 + 0.08, 2.88, 2.88], [y1 + 0.2, 2.88, 2.88], [y1 + 0.5, 2.2, 2.2]], 8, stone, { capBottom: true, capTop: false, rotation });
  lathe(out, 'wall', [x, z], [[y1 + 0.45, 2.24, 2.24], [12.4, 2.24, 2.24]], 8, wall, { rotation });
  lathe(out, 'wall', [x, z], [[12.4, 2.46, 2.46], [12.5, 2.46, 2.46]], 8, stone, { rotation, capBottom: true });
  const round = detail > 1 ? 24 : 8;
  lathe(out, 'wall', [x, z], [[12.5, 2.2, 2.2], [12.95, 2.2, 2.2]], round, panel, { rotation });
  if (detail > 1) lathe(out, 'trim', [x, z], [[12.62, 2.235, 2.235], [12.82, 2.235, 2.235]], round, white, { rotation, capTop: false });
  lathe(
    out,
    'dome',
    [x, z],
    [
      [12.93, 2.12, 2.12],
      [13.5, 2.17, 2.17],
      [14.0, 2.06, 2.06],
      [14.5, 1.72, 1.72],
      [14.9, 1.2, 1.2],
      [15.15, 0.72, 0.72],
    ],
    round,
    plaster,
    { rotation },
  );
  // Inverted lotus and finial.
  if (detail === 1) lathe(out, 'dome', [x, z], [[15.05, 0.85, 0.85], [16.1, 0, 0]], 4, limestone);
  else
    lathe(out, 'dome', [x, z], [[15.02, 0.98, 0.98], [15.14, 0.9, 0.9], [15.45, 0.42, 0.42], [15.75, 0.16, 0.16], [16.1, 0, 0]], 12, limestone, { rotation });
}

/** Oblong chhaparkhat over a portal: eight pillars under a curved, hipped roof. */
function chhaparkhat(out, F, detail) {
  const [y0, y1] = [PORTAL_TOP, 12.05];
  const middle = (PORTAL.out + PORTAL.back) / 2;
  const [halfU, halfD] = [2.1, 1.15];
  for (const u of detail === 0 ? [-halfU, halfU] : [-halfU, -halfU / 3, halfU / 3, halfU])
    for (const d of [-halfD, halfD]) {
      const [x, , z] = F.P(u, 0, middle + d);
      pillar(out, x, z, y0, y1, detail === 0 ? 0.2 : 0.12, detail);
    }
  const hip = (slot, color, lower, upper) => {
    const ring = ([y, u, d]) => [F.P(-u, y, middle + d), F.P(u, y, middle + d), F.P(u, y, middle - d), F.P(-u, y, middle - d)];
    const [a, b] = [ring(lower), ring(upper)];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad4(out, slot, a[i], a[j], b[j], b[i], color);
    }
  };
  const flat = (y, u, d, color) => quad4(out, 'dome', F.P(-u, y, middle + d), F.P(u, y, middle + d), F.P(u, y, middle - d), F.P(-u, y, middle - d), color);
  const box = (slot, color, u, d, a, b) => fbox(out, slot, F, -u, u, a, b, middle - d, middle + d, color, { bottom: true });
  const rim = [halfU + 0.95, halfD + 0.95];
  if (detail === 0) {
    box('slab', stone, ...rim, y1 + 0.05, y1 + 0.2);
    hip('wall', wall, [y1 + 0.2, 2.35, 1.4], [13.3, 2.35, 1.4]);
    hip('dome', plaster, [13.3, 2.35, 1.4], [14.4, 1.35, 0.4]);
    flat(14.4, 1.35, 0.4, plaster);
    return;
  }
  box('slab', stone, halfU + 0.16, halfD + 0.16, y1 - 0.2, y1 + 0.2);
  box('slab', stone, ...rim, y1 + 0.02, y1 + 0.13);
  hip('slab', stone, [y1 + 0.13, ...rim], [y1 + 0.42, halfU + 0.25, halfD + 0.25]);
  box('wall', wall, halfU + 0.27, halfD + 0.27, y1 + 0.35, 12.85);
  box('wall', panel, halfU + 0.22, halfD + 0.22, 12.85, 13.3);
  if (detail > 1) {
    box('slab', stone, halfU + 0.33, halfD + 0.33, 12.82, 12.92);
    hip('trim', white, [13.0, halfU + 0.255, halfD + 0.255], [13.18, halfU + 0.255, halfD + 0.255]);
  }
  const courses = [
    [13.3, halfU + 0.17, halfD + 0.17],
    [13.72, halfU + 0.05, halfD + 0.05],
    [14.08, halfU - 0.3, halfD - 0.3],
    [14.32, halfU - 0.85, halfD - 0.72],
    [14.42, halfU - 1.2, 0.12],
  ].filter((_, i) => detail > 1 || i !== 1);
  for (let i = 0; i + 1 < courses.length; i++) hip('dome', plaster, courses[i], courses[i + 1]);
  flat(...courses.at(-1), plaster);
}

function platform(out, detail) {
  abox(out, 'slab', [-22, -4.5, -22], [22, 0.89, 22], stone);
  // The paved margin at the plinth's foot, on the west and north.
  abox(out, 'slab', [-25.2, -1.4, -25.2], [-21.94, -0.05, 22.04], limestone);
  abox(out, 'slab', [-21.95, -1.4, -25.2], [7.9, -0.05, -21.94], limestone);
  abox(out, 'slab', [-22.12, 0.87, -22.12], [22.12, FLOOR, 22.12], stone, { bottom: false });
  for (const F of sides) {
    // The plinth steps forward under each portal; pale fields line it.
    fbox(out, 'slab', F, -3.5, 3.5, -2.4, FLOOR + 0.01, 0.3, 1.15, stone);
    if (detail < 2) continue;
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const u = s * (4.75 + i * 2.02);
        const d = 22 - WALL + 0.03;
        quad4(out, 'trim', F.P(u - 0.85, 0.0, d), F.P(u + 0.85, 0.0, d), F.P(u + 0.85, 0.66, d), F.P(u - 0.85, 0.66, d), limestone);
      }
  }
  if (detail === 0) {
    abox(out, 'slab', [-2.45, -0.86, 21.9], [2.45, 0.44, 26.83], stone, { bottom: false });
    return;
  }
  // Four steps from the north walk to the portal.
  for (let k = 0; k < 4; k++)
    abox(out, 'slab', [-2.45, -0.2, -24.42 + k * 0.42], [2.45, 0.17 + k * 0.22, -22.6], stone, { bottom: false });
  // The southern steps come down to the garden path, which falls to the east.
  for (let index = 0; index < 6; index++) {
    const height = -0.4 + index * 0.237;
    const near = Math.max(22.6, 27.3 - (index + 1) * 0.93);
    const far = 27.3 - index * 0.93;
    const x = 2.45;
    const crossfall = 0.093 * (1 - index / 5);
    const left = height + crossfall * x;
    const right = height - crossfall * x;
    const low = -0.86;
    const [a, b, c, d] = [
      [-x, left, near],
      [x, right, near],
      [x, right, far],
      [-x, left, far],
    ];
    quad4(out, 'slab', d, c, b, a, stone);
    quad4(out, 'slab', [-x, low, far], [x, low, far], c, d, stone);
    quad4(out, 'slab', [-x, low, near], [-x, low, far], d, a, stone);
    quad4(out, 'slab', [x, low, far], [x, low, near], b, c, stone);
  }
}

function build(out, detail) {
  platform(out, detail);
  for (const F of sides) {
    side(out, F, detail);
    chhaparkhat(out, F, detail);
  }
  // Roof terrace, open to the sky, with the upper cenotaph on a low plinth.
  const edge = WALL - 0.4;
  quad4(out, 'slab', [-edge, ROOF - 0.04, edge], [edge, ROOF - 0.04, edge], [edge, ROOF - 0.04, -edge], [-edge, ROOF - 0.04, -edge], limestone);
  for (const x of [-CORNER, CORNER])
    for (const z of [-CORNER, CORNER]) {
      if (detail > 1) cornerShaft(out, x, z);
      chhatri(out, x, z, detail);
    }
  if (detail > 0) {
    abox(out, 'trim', [-2.3, ROOF - 0.02, -1.9], [2.3, ROOF + 0.28, 1.9], limestone, { bottom: false });
    abox(out, 'trim', [-0.55, ROOF + 0.26, -1.1], [0.55, ROOF + 0.86, 1.1], plaster, { bottom: false });
  }
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
