/**
 * Shinde Chhatri, Pune, from open photographs of 1989 to 2022: the two-storey sandstone hall with its
 * arched bays and seated figures on the parapet, and behind it, on the same axis, the older dark Shiva
 * temple with ribbed domes, small spires and a tall curved tower.
 *
 * Meters. +Z faces the front stairs (east), +X runs north. The origin is the middle of the two mapped
 * buildings at courtyard level.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  yellow: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  dark: { slot: 'foundation', graph: 'stone_basalt', metallic: 0, roughness: 0.9 },
  temple: { slot: 'roof', graph: 'stone_sandstone', metallic: 0, roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.05, roughness: 0.5 },
  door: { slot: 'door', graph: 'wood_plain', metallic: 0, roughness: 0.89 },
  gold: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.42 },
};

const sand = rgb('d3bf90'),
  light = rgb('dfcda2'),
  carved = rgb('c0a97a'),
  plinth = rgb('ab9d80'),
  step = rgb('5d5850'),
  old = rgb('948770'),
  oldLight = rgb('a59880'),
  dome = rgb('807464'),
  terrace = rgb('a59c89'),
  pane = rgb('3f4d4d'),
  blue = rgb('3c5a86'),
  lights = ['a9bda6', 'c9c8b4', '7f9fa8'].map(rgb),
  frame = rgb('8d3f28'),
  hole = rgb('2b2622'),
  gilt = rgb('d0a03a'),
  iron = rgb('6d3528');

const FOOT = -1.2; // foundations end below the courtyard paving
const PLINTH = 1.45,
  FLOOR = 6.15,
  CORNICE = 11.45;
const FRONT = 13.6,
  REAR = 0.6,
  HALF = 5.6;

/** One arched bay: tympanum with its roundel, one or two framed windows, sunk panel below. */
function bay(out, F, u, base, wide, detail, kind = 'window') {
  const half = wide ? 0.95 : 0.72,
    sill = base + 1.02,
    head = base + 2.62,
    top = base + 4.02;
  const door = kind === 'door';
  if (detail === 0) {
    fan(
      out,
      'glass',
      [
        F.P(u - half * 0.72, door ? base : sill, 0.06),
        F.P(u + half * 0.72, door ? base : sill, 0.06),
        F.P(u + half * 0.72, head, 0.06),
        F.P(u - half * 0.72, head, 0.06),
      ],
      pane,
    );
    return;
  }
  // The arch with its carved field reaches down to the window heads.
  opening(out, F, u, head + 0.12, half * 1.82, top - head - 0.12, {
    head: detail > 2 ? 'pointed' : 'tudor',
    rise: half * 0.94,
    glassSlot: 'trim',
    glass: carved,
    frameSlot: 'trim',
    frame: light,
    frameWidth: detail > 1 ? 0.13 : 0,
    frameDepth: 0.13,
    sill: false,
    d: 0.05,
  });
  const ring = (r, d, color, slot) =>
    fan(
      out,
      slot,
      Array.from({ length: detail > 1 ? 8 : 6 }, (_, i) => {
        const a = (i * 2 * Math.PI) / (detail > 1 ? 8 : 6) + Math.PI / 8;
        return F.P(u + r * Math.cos(a), head + 0.72 + r * Math.sin(a), d);
      }),
      color,
    );
  if (detail > 1) ring(0.36, 0.1, light, 'trim');
  ring(0.22, 0.15, blue, 'glass');
  const low = door ? base : sill;
  const lightsAt = wide ? [-0.42, 0.42] : [0];
  const w = wide ? 0.29 : door ? 0.55 : 0.36;
  for (const du of lightsAt) {
    fbox(out, 'door', F, u + du - w - 0.09, u + du + w + 0.09, low, head + 0.02, 0, 0.09, frame);
    fan(
      out,
      'glass',
      [
        F.P(u + du - w, low + 0.08, 0.13),
        F.P(u + du + w, low + 0.08, 0.13),
        F.P(u + du + w, head - 0.07, 0.13),
        F.P(u + du - w, head - 0.07, 0.13),
      ],
      door ? hole : pane,
    );
    if (door || detail < 2) continue;
    for (let i = 0; i < 3; i++) {
      const y = low + 0.08 + ((head - low - 0.15) * (i + 0.5)) / 3,
        r = (head - low - 0.15) / 6.4;
      fan(
        out,
        'glass',
        [
          F.P(u + du - w * 0.82, y, 0.165),
          F.P(u + du, y - r, 0.165),
          F.P(u + du + w * 0.82, y, 0.165),
          F.P(u + du, y + r, 0.165),
        ],
        lights[(i + Math.round(u * 3) + 30) % 3],
      );
    }
  }
  if (detail > 2 && !door)
    fbox(out, 'trim', F, u - half * 0.8, u + half * 0.8, base + 0.24, base + 0.82, 0, 0.08, light);
}

/** Round shaft with foot and bracket capital between two bays. */
function column(out, F, u, base, detail) {
  if (detail < 1) return;
  if (detail > 2) {
    const [x, , z] = F.P(u, 0, 0.1);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [base + 0.02, 0.21, 0.21],
        [base + 0.85, 0.19, 0.19],
        [base + 0.95, 0.15, 0.15],
        [base + 2.5, 0.14, 0.14],
        [base + 2.62, 0.21, 0.21],
      ],
      6,
      light,
    );
  } else fbox(out, 'trim', F, u - 0.14, u + 0.14, base + 0.02, base + 2.62, 0, 0.2, light);
  fbox(out, 'trim', F, u - 0.2, u + 0.2, base + 2.6, base + 3.05, 0, 0.32, light);
  if (detail > 1) {
    fbox(out, 'trim', F, u - 0.14, u + 0.14, base + 3.05, base + 3.65, 0, 0.3, light);
    fbox(out, 'trim', F, u - 0.08, u + 0.08, base + 3.65, base + 3.9, 0, 0.2, light);
  }
}

function storey(out, F, base, bays, columns, detail) {
  for (const [u, wide, kind] of bays) bay(out, F, u, base, wide, detail, kind);
  for (const u of columns) column(out, F, u, base, detail);
}

/** A seated figure on its pedestal. */
function figure(out, x, z, detail, tall = 0) {
  abox(out, 'trim', [x - 0.34, CORNICE - 0.1, z - 0.34], [x + 0.34, 12.5 + tall, z + 0.34], light, {
    bottom: false,
  });
  const y = 12.5 + tall,
    n = detail > 1 ? 6 : 4;
  if (detail > 1)
    lathe(
      out,
      'yellow',
      [x, z],
      [
        [y, 0.4, 0.4],
        [y + 0.22, 0.38, 0.38],
        [y + 0.34, 0.22, 0.22],
        [y + 0.62, 0.24, 0.24],
        [y + 0.72, 0.1, 0.1],
        [y + 0.86, 0.14, 0.14],
        [y + 1.05, 0.03, 0.03],
      ],
      n,
      carved,
    );
  else
    lathe(
      out,
      'yellow',
      [x, z],
      [
        [y, 0.38, 0.38],
        [y + 1.05, 0.05, 0.05],
      ],
      n,
      carved,
    );
}

function hall(out, detail) {
  // Plinth, two storeys, the rear projection with its doorway.
  abox(
    out,
    'dark',
    [-HALF - 0.12, FOOT, REAR - 0.1],
    [HALF + 0.12, PLINTH - 0.16, FRONT + 0.12],
    plinth,
  );
  abox(out, 'yellow', [-HALF + 0.1, PLINTH - 0.2, REAR], [HALF - 0.1, CORNICE, FRONT - 0.1], sand);
  abox(out, 'yellow', [-2.45, PLINTH - 0.2, -1.2], [2.45, CORNICE, REAR + 0.3], sand);
  const course = (y0, y1, d, color, slot = 'trim', rear = d) => {
    abox(
      out,
      slot,
      [-HALF + 0.1 - d, y0, REAR - rear],
      [HALF - 0.1 + d, y1, FRONT - 0.1 + d],
      color,
    );
    if (y0 > 5) abox(out, slot, [-2.45 - d, y0, -1.2 - d], [2.45 + d, y1, REAR], color);
  };
  course(PLINTH - 0.16, PLINTH + 0.02, 0.32, light);
  if (detail) {
    course(FLOOR - 0.42, FLOOR - 0.2, 0.2, carved);
    course(CORNICE - 0.62, CORNICE - 0.34, 0.2, carved);
  }
  course(FLOOR - 0.2, FLOOR + 0.02, 0.5, light);
  course(CORNICE - 0.34, CORNICE, 0.58, light);
  const front = facade([0, FRONT - 0.1], [1, 0]),
    rear = facade([0, REAR], [-1, 0]),
    north = facade([HALF - 0.1, 7.1], [0, -1]),
    south = facade([-HALF + 0.1, 7.1], [0, 1]);
  const face = [
    [-3.86, true],
    [-1.8, false],
    [0, false],
    [1.8, false],
    [3.86, true],
  ];
  const shafts = [-5.0, -2.68, -0.9, 0.9, 2.68, 5.0];
  const flank = Array.from({ length: 6 }, (_, i) => [(i - 2.5) * 1.93, false]);
  const flankShafts = Array.from({ length: 7 }, (_, i) => (i - 3) * 1.93);
  for (const base of [PLINTH, FLOOR + 0.1]) {
    const lower = base === PLINTH;
    storey(
      out,
      front,
      base,
      lower ? face.with(2, [0, false, 'door']) : face,
      detail > 1 ? shafts : shafts.slice(1, -1),
      detail,
    );
    for (const F of [north, south])
      storey(out, F, base, flank, detail > 1 ? flankShafts : flankShafts.slice(1, -1), detail);
    if (!lower || detail > 1)
      storey(
        out,
        rear,
        base,
        [
          [-3.95, !lower, lower ? 'door' : 'window'],
          [3.95, !lower, lower ? 'door' : 'window'],
        ],
        [],
        detail,
      );
  }
  if (detail) bay(out, facade([0, -1.2], [-1, 0]), 0, FLOOR + 0.1, false, detail, 'door');
  // Roof floor, parapet and figures.
  abox(out, 'dark', [-5.2, CORNICE - 0.1, REAR], [5.2, CORNICE + 0.05, FRONT - 0.3], terrace);
  const parapet = (a, b) => {
    const lo = [Math.min(a[0], b[0]) - 0.14, CORNICE - 0.1, Math.min(a[1], b[1]) - 0.14],
      hi = [Math.max(a[0], b[0]) + 0.14, 12.3, Math.max(a[1], b[1]) + 0.14];
    abox(out, 'trim', lo, hi, light, { bottom: false });
    if (detail < 3) return;
    const along = b[0] === a[0] ? 2 : 0,
      n = Math.max(1, Math.round((hi[along] - lo[along]) / 0.62));
    for (let i = 0; i < n; i++) {
      const p0 = lo[along] + ((hi[along] - lo[along]) * (i + 0.18)) / n,
        p1 = lo[along] + ((hi[along] - lo[along]) * (i + 0.82)) / n;
      const box0 = [lo[0] - 0.04, CORNICE + 0.22, lo[2] - 0.04],
        box1 = [hi[0] + 0.04, CORNICE + 0.6, hi[2] + 0.04];
      box0[along] = p0;
      box1[along] = p1;
      abox(out, 'yellow', box0, box1, carved);
    }
  };
  const X = 5.3,
    Z0 = REAR + 0.2,
    Z1 = FRONT - 0.3;
  parapet([-X, Z1], [X, Z1]);
  parapet([-X, Z0], [-X, Z1]);
  parapet([X, Z0], [X, Z1]);
  for (const s of [-1, 1]) parapet([s * 2.2, Z0], [s * X, Z0]);
  for (const s of [-1, 1]) parapet([s * 2.2, -0.95], [s * 2.2, Z0]);
  parapet([-2.2, -0.95], [2.2, -0.95]);
  if (!detail) {
    for (const x of [-X, X]) for (const z of [Z0, Z1]) figure(out, x, z, 0, 0.1);
    return;
  }
  for (const x of [-X, -3, -1.02, 1.02, 3, X])
    figure(out, x, Z1, detail, Math.abs(x) === X ? 0.12 : 0);
  for (let i = 0; i < 6; i++)
    for (const x of [-X, X]) figure(out, x, Z0 + ((Z1 - Z0) * i) / 6, detail, i === 0 ? 0.12 : 0);
  for (const x of [-2.2, 2.2]) figure(out, x, -0.95, detail);
}

/** Broad flight in front of the door, each step running round three sides. */
function stairs(out, detail) {
  const n = detail > 1 ? 8 : detail ? 5 : 2;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    abox(
      out,
      'dark',
      [-2.85 + 1.75 * t, i ? (PLINTH * i) / n : FOOT, FRONT - 0.2],
      [2.85 - 1.75 * t, (PLINTH * (i + 1)) / n, FRONT + 3.05 - 2.55 * t],
      i % 2 ? step : rgb('6b655b'),
      { bottom: false },
    );
  }
}

/** Iron spiral stair to the upper rear doorway. */
function spiral(out, detail) {
  if (detail < 1) return;
  const cx = -4.75,
    cz = -0.75,
    y0 = PLINTH,
    y1 = FLOOR + 0.1,
    r = 0.95;
  lathe(
    out,
    'gold',
    [cx, cz],
    [
      [y0, 0.07, 0.07],
      [y1 + 1, 0.07, 0.07],
    ],
    5,
    iron,
  );
  const n = detail > 1 ? 18 : 9,
    turn = -2.6 * Math.PI;
  for (let i = 0; i < n; i++) {
    const a = turn * (i / n),
      b = turn * ((i + 1.1) / n),
      y = y0 + ((y1 - y0) * (i + 1)) / n;
    const p = (t, q, h) => [cx + q * Math.cos(t), h, cz + q * Math.sin(t)];
    for (const [h, up] of [
      [y, true],
      [y - 0.09, false],
    ]) {
      const ring = [p(a, 0.05, h), p(a, r, h), p(b, r, h)];
      if (up) ring.reverse();
      tri(out, 'gold', ...(turn < 0 ? ring.reverse() : ring), iron);
    }
    // The curved balustrade, seen from both sides.
    const wall = [p(a, r, y - 0.12), p(b, r, y - 0.12), p(b, r, y + 0.95), p(a, r, y + 0.95)];
    if (detail > 1) {
      quad4(out, 'gold', ...wall.map((q) => [q[0], Math.min(q[1], y + 0.02), q[2]]), iron);
      quad4(
        out,
        'gold',
        ...wall.map((q) => [q[0], Math.min(q[1], y + 0.02), q[2]]).reverse(),
        iron,
      );
      const rail = [p(a, r, y + 0.8), p(b, r, y + 0.8), p(b, r, y + 0.92), p(a, r, y + 0.92)];
      quad4(out, 'gold', ...rail, iron);
      quad4(out, 'gold', ...rail.toReversed(), iron);
      const post = p(a, r, 0);
      abox(
        out,
        'gold',
        [post[0] - 0.03, y - 0.05, post[2] - 0.03],
        [post[0] + 0.03, y + 0.86, post[2] + 0.03],
        iron,
      );
    } else {
      quad4(out, 'gold', ...wall, iron);
      quad4(out, 'gold', ...wall.toReversed(), iron);
    }
  }
  abox(out, 'gold', [-4.75, y1 - 0.12, -1.7], [-2.4, y1, -0.3], iron);
  if (detail > 1)
    for (const y of [y1 + 0.4, y1 + 0.85])
      abox(out, 'gold', [-4.75, y, -1.7], [-2.5, y + 0.06, -1.64], iron);
}

const CZ = -8.7; // middle of the sanctum
/** Outline of the temple with porches on three sides, grown by g. */
const plan = (g, porch = 4.7, half = 2.15) => {
  const a = [
    [half + g, porch + g],
    [3.0 + g, porch - 0.5 + g],
    [3.7 + g, 3.7 + g],
    [porch - 0.5 + g, 3.0 + g],
    [porch + g, half + g],
  ];
  // Right angles between the steps.
  const q = [];
  for (let i = 0; i < a.length; i++) {
    q.push(a[i]);
    if (i + 1 < a.length) q.push(i < 2 ? [a[i][0], a[i + 1][1]] : [a[i][0], a[i + 1][1]]);
  }
  const quarter = q;
  const all = [
    ...quarter,
    ...quarter.toReversed().map(([x, z]) => [x, -z]),
    ...quarter.map(([x, z]) => [-x, -z]),
    ...quarter.toReversed().map(([x, z]) => [-x, z]),
  ];
  return all.map(([x, z]) => [x, CZ + z]);
};
const simple = (g) => {
  const p = 4.7 + g,
    h = 2.15 + g,
    c = 3.7 + g;
  return [
    [h, p],
    [h, c],
    [c, c],
    [c, h],
    [p, h],
    [p, -h],
    [c, -h],
    [c, -c],
    [h, -c],
    [h, -p],
    [-h, -p],
    [-h, -c],
    [-c, -c],
    [-c, -h],
    [-p, -h],
    [-p, h],
    [-c, h],
    [-c, c],
    [-h, c],
    [-h, p],
  ].map(([x, z]) => [x, CZ + z]);
};

/** Small spire with a gilt tip. */
function spirelet(out, x, z, y, h, r, detail) {
  const n = detail > 1 ? 6 : 4;
  const at = (t, w) => [y + h * t, r * w, r * w];
  lathe(
    out,
    'temple',
    [x, z],
    detail > 1
      ? [
          at(0, 0.85),
          at(0.28, 0.85),
          at(0.3, 1.08),
          at(0.36, 1.08),
          at(0.62, 0.86),
          at(0.74, 0.42),
          at(0.78, 0.55),
          at(0.84, 0.2),
        ]
      : [at(0, 0.95), at(0.6, 0.9), at(0.84, 0.18)],
    n,
    oldLight,
    { rotation: Math.PI / n },
  );
  if (detail > 1) lathe(out, 'gold', [x, z], [at(0.83, 0.17), at(0.9, 0.24), at(1, 0.02)], 5, gilt);
}

/** Four-sided curved tower with a raised strip on each face. */
function tower(out, x, z, levels, detail, color) {
  const ring = ([y, r]) => {
    const s = r * 0.52,
      e = r * 1.1;
    const q = detail
      ? [
          [e, s],
          [e, -s],
          [r, -s],
          [r, -r],
          [s, -r],
          [s, -e],
          [-s, -e],
          [-s, -r],
          [-r, -r],
          [-r, -s],
          [-e, -s],
          [-e, s],
          [-r, s],
          [-r, r],
          [-s, r],
          [-s, e],
          [s, e],
          [s, r],
          [r, r],
          [r, s],
        ]
      : [
          [r, r],
          [r, -r],
          [-r, -r],
          [-r, r],
        ];
    return q.map(([a, b]) => [x + a, y, z + b]);
  };
  for (let i = 0; i + 1 < levels.length; i++) {
    const a = ring(levels[i]),
      b = ring(levels[i + 1]);
    for (let k = 0; k < a.length; k++) {
      const j = (k + 1) % a.length;
      quad4(out, 'temple', a[k], a[j], b[j], b[k], color);
    }
  }
}

function temple(out, detail) {
  // Broad platform shared by the temple and its passage to the hall.
  abox(out, 'dark', [-6.05, FOOT, -14.0], [6.05, PLINTH - 0.14, REAR + 0.1], old);
  abox(out, 'temple', [-6.2, PLINTH - 0.14, -14.15], [6.2, PLINTH + 0.06, REAR + 0.2], oldLight);
  if (detail > 1) abox(out, 'dark', [-6.25, FOOT, -14.2], [6.25, 0.28, REAR + 0.2], old);
  const EAVE = 5.6,
    shape = detail ? plan : simple;
  extrude(out, 'temple', shape(0), PLINTH, EAVE, old);
  if (detail) {
    extrude(out, 'temple', shape(0.3), PLINTH, PLINTH + 0.95, old, { topColor: oldLight });
    extrude(out, 'temple', shape(0.14), 3.45, 3.75, oldLight, { bottom: true });
  }
  if (detail > 1) {
    extrude(out, 'temple', shape(0.4), PLINTH + 0.95, PLINTH + 1.1, oldLight, { bottom: true });
    extrude(out, 'temple', shape(0.14), 3.05, 3.25, oldLight, { bottom: true });
    extrude(out, 'temple', shape(0.12), 4.75, 4.95, oldLight, { bottom: true });
  }
  extrude(out, 'temple', shape(0.42), EAVE, EAVE + 0.22, oldLight, { bottom: true });
  // Passage between sanctum and hall, below the hall's middle cornice.
  abox(out, 'temple', [-3.5, PLINTH, -5.2], [3.5, 5.55, REAR + 0.1], old);
  abox(out, 'temple', [-3.8, 5.55, -5.0], [3.8, 5.78, REAR], oldLight);
  if (detail > 1) abox(out, 'temple', [-3.7, 3.45, -5.0], [3.7, 3.7, REAR], oldLight);
  // Cusped doorways of the north and south porches, the niche at the rear.
  for (const F of [facade([4.7, CZ], [0, -1]), facade([-4.7, CZ], [0, 1])])
    if (detail)
      opening(out, F, 0, PLINTH + 0.5, 1.5, 2.95, {
        head: detail > 1 ? 'pointed' : 'flat',
        rise: 0.7,
        glassSlot: 'glass',
        glass: hole,
        frameSlot: 'temple',
        frame: oldLight,
        frameWidth: 0.24,
        frameDepth: 0.36,
        sill: false,
        d: 0.32,
      });
  if (detail > 1) {
    const F = facade([0, CZ - 4.7], [-1, 0]);
    fbox(out, 'temple', F, -0.45, 0.45, 3.85, 4.75, 0, 0.3, oldLight, { bottom: true });
    fbox(out, 'glass', F, -0.2, 0.2, 4.0, 4.55, 0.3, 0.33, hole);
  }
  // Ribbed domes over the porches.
  const n = [6, 10, 10, 16][detail];
  for (const [x, z] of [
    [3.4, CZ],
    [-3.4, CZ],
    [0, CZ - 3.4],
  ]) {
    const tiers = detail > 1 ? 4 : 1;
    for (let i = 0; i < tiers; i++) {
      const h = 1.35 / tiers,
        w = 1.98 - (0.45 * i) / tiers;
      abox(
        out,
        'temple',
        [x - w, 5.8 + i * h, z - w],
        [x + w, 5.8 + (i + 1) * h, z + w],
        i % 2 ? oldLight : old,
        { bottom: false },
      );
    }
    const profile = detail
      ? [
          [7.1, 1.36, 1.36],
          [7.34, 1.48, 1.48],
          [7.8, 1.68, 1.68],
          [8.35, 1.62, 1.62],
          [8.85, 1.2, 1.2],
          [9.1, 0.5, 0.5],
        ]
      : [
          [7.1, 1.45, 1.45],
          [8.0, 1.65, 1.65],
          [9.1, 0.45, 0.45],
        ];
    if (detail > 1) {
      // Ribs: every second meridian lies a little deeper.
      const p = ([y, r], i) => {
        const a = (i * 2 * Math.PI) / (2 * n),
          q = r * (i % 2 ? 0.93 : 1);
        return [x + q * Math.cos(a), y, z + q * Math.sin(a)];
      };
      for (let j = 0; j + 1 < profile.length; j++)
        for (let i = 0; i < 2 * n; i++)
          quad4(
            out,
            'temple',
            p(profile[j], i),
            p(profile[j + 1], i),
            p(profile[j + 1], i + 1),
            p(profile[j], i + 1),
            j < 1 ? oldLight : dome,
          );
      lathe(
        out,
        'temple',
        [x, z],
        [
          [9.05, 0.54, 0.54],
          [9.28, 0.36, 0.36],
          [9.55, 0.2, 0.2],
        ],
        8,
        old,
      );
      lathe(
        out,
        'gold',
        [x, z],
        [
          [9.5, 0.14, 0.14],
          [9.72, 0.2, 0.2],
          [10.15, 0.02, 0.02],
        ],
        6,
        gilt,
      );
    } else lathe(out, 'temple', [x, z], profile, n, dome);
  }
  // The main tower, its attached half towers and the clusters of small spires.
  const main = [
    [5.8, 3.2],
    [9.2, 2.85],
    [12.2, 2.3],
    [14.8, 1.66],
    [16.8, 1.1],
    [18.0, 0.84],
  ];
  tower(
    out,
    0,
    CZ,
    detail ? main : [main[0], main[2], main[5]],
    detail,
    detail > 1 ? old : oldLight,
  );
  abox(out, 'temple', [-0.98, 18.0, CZ - 0.98], [0.98, 18.18, CZ + 0.98], oldLight);
  lathe(
    out,
    'temple',
    [0, CZ],
    detail > 1
      ? [
          [18.18, 0.72, 0.72],
          [18.5, 0.78, 0.78],
          [18.62, 0.5, 0.5],
          [18.9, 0.58, 0.58],
          [19.05, 0.34, 0.34],
          [19.4, 0.44, 0.44],
          [19.6, 0.2, 0.2],
        ]
      : [
          [18.18, 0.75, 0.75],
          [19.6, 0.25, 0.25],
        ],
    detail > 1 ? 10 : 5,
    dome,
  );
  lathe(
    out,
    'gold',
    [0, CZ],
    [
      [19.55, 0.22, 0.22],
      [19.95, 0.3, 0.3],
      [20.6, 0.02, 0.02],
    ],
    detail > 1 ? 8 : 4,
    gilt,
  );
  const sides = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [sx, sz] of sides) {
    for (const [d, top, r, y] of detail > 1
      ? [
          [1.95, 16.6, 0.98, 8.6],
          [2.6, 14.4, 0.72, 8.2],
          [3.0, 12.2, 0.52, 8.0],
        ]
      : detail
        ? [[2.05, 16.2, 0.98, 8]]
        : [[2.1, 15.6, 1.0, 8]]) {
      const x = sx * d,
        z = CZ + sz * d;
      tower(
        out,
        x,
        z,
        [
          [y, r * 1.12],
          [y + (top - y) * 0.45, r],
          [y + (top - y) * 0.78, r * 0.42],
        ].slice(detail ? 0 : 1),
        detail > 1 ? 1 : 0,
        oldLight,
      );
      if (!detail)
        tower(
          out,
          x,
          z,
          [
            [y, r * 1.1],
            [y + (top - y) * 0.45, r],
          ],
          0,
          oldLight,
        );
      const t = y + (top - y) * 0.78;
      lathe(
        out,
        'temple',
        [x, z],
        [
          [t - 0.05, r * 0.62, r * 0.62],
          [t + 0.3, r * 0.5, r * 0.5],
          [top - 0.7, 0.12, 0.12],
        ],
        detail > 1 ? 8 : 4,
        dome,
      );
      if (detail > 1)
        lathe(
          out,
          'gold',
          [x, z],
          [
            [top - 0.75, 0.13, 0.13],
            [top - 0.5, 0.19, 0.19],
            [top, 0.02, 0.02],
          ],
          5,
          gilt,
        );
    }
  }
  const cluster =
    detail > 1
      ? [
          [3.45, 3.45, 5.8, 3.3, 0.5],
          [2.65, 3.95, 5.8, 3.3, 0.46],
          [3.95, 2.65, 5.8, 3.3, 0.46],
          [3.0, 2.2, 8, 3.2, 0.42],
          [2.2, 3.0, 8, 3.2, 0.42],
          [2.75, 2.75, 7.6, 3.2, 0.42],
          [2.35, 1.5, 9.9, 2.8, 0.38],
          [1.5, 2.35, 9.9, 2.8, 0.38],
          [2.05, 2.05, 10.4, 2.9, 0.4],
        ]
      : detail
        ? [
            [3.45, 3.45, 5.8, 3.0, 0.55],
            [2.75, 2.75, 7.6, 3.0, 0.5],
            [2.05, 2.05, 10.2, 2.8, 0.45],
          ]
        : [[3.2, 3.2, 5.8, 3.4, 0.7]];
  if (detail > 1)
    for (const [x0, y0, y1] of [
      [3.35, 5.8, 7.6],
      [2.85, 7.6, 9.9],
    ])
      abox(out, 'temple', [-x0, y0, CZ - x0], [x0, y1, CZ + x0], old, { bottom: false });
  for (const [x, z, y, h, r] of cluster)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) spirelet(out, sx * x, CZ + sz * z, y, h, r, detail);
}

function build(out, detail) {
  hall(out, detail);
  stairs(out, detail);
  temple(out, detail);
  spiral(out, detail);
}
const over = { over: ['dark', 'yellow', 'temple', 'trim', 'door', 'glass'] };
export const buildSkyline = layered((out) => build(out, 0), over);
export const buildDistrict = layered((out) => build(out, 1), over);
export const buildStreet = layered((out) => build(out, 2), over);
export const buildCloseup = layered((out) => build(out, 3), over);
