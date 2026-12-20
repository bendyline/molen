/** The Mineirão's four browser levels, from the mapped oval and the sizes of its master recipe. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import {
  inner,
  outer,
  radial,
  roofPoint,
  rounded,
  sectors,
} from '../../../../../../../../packages/worldgen/scripts/mineirao-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  aisles,
  band,
  beam,
  between,
  box,
  chairRows,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  seats,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  plastic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'molded-seat-and-paint',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#fefefe',
    name: 'pitch-grass',
    roughness: 1,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'solar-modules-and-glazing',
    roughness: 0.24,
    metallic: 0.14,
  },
};

const TAU = Math.PI * 2,
  BAYS = 88,
  FIELD = -8.8,
  // The esplanade stands a hand over the ground, so that the World's land cover stays under it.
  PLAZA = 0.12;
const concrete = [0.59, 0.57, 0.51],
  pale = [0.79, 0.78, 0.72],
  steel = [0.39, 0.44, 0.44],
  white = [0.92, 0.93, 0.87],
  dark = [0.038, 0.045, 0.05],
  glass = [0.14, 0.22, 0.25],
  solar = [0.035, 0.072, 0.17];

const details = [
  { roof: 32, wall: 24, bowl: 16, rows: [1, 1] },
  { roof: 88, wall: 44, bowl: 36, rows: [2, 3] },
  { roof: 88, wall: 88, rows: [4, 4], block: 1 },
  { roof: 176, wall: 88, rows: [17, 22], block: 2 },
];

/** A curve at `dr` from the heritage oval, at height y. */
const oval = (dr, y) => (s) => radial(s * TAU, outer(s * TAU) + dr, y);
/** A curve on the roof, `t` from the opening (0) to the outer edge (1), or `dr` in from that edge. */
const roofAt = (t, lift = 0) => (s) => {
  const [x, y, z] = roofPoint(s * TAU, t);
  return [x, y + lift, z];
};
const roofFrom = (dr, lift = 0) => (s) => {
  const a = s * TAU;
  return roofAt(1 - dr / (outer(a) - inner(a)), lift)(s);
};

/** One of the 88 concrete blades: a convex profile in z (out) and y, `sides` names the edges drawn. */
function blade(out, profile, edges) {
  const half = 0.41;
  const middle = [0, 1].map((k) => profile.reduce((sum, p) => sum + p[k] / profile.length, 0));
  for (const side of [-1, 1])
    face(
      out,
      'concrete',
      profile.map(([z, y]) => [side * half, y, z]),
      concrete,
      [side, 0, 0],
    );
  for (const i of edges) {
    const p = profile[i],
      q = profile[(i + 1) % profile.length];
    face(
      out,
      'concrete',
      [
        [-half, p[1], p[0]],
        [half, p[1], p[0]],
        [half, q[1], q[0]],
        [-half, q[1], q[0]],
      ],
      concrete,
      [0, (p[1] + q[1]) / 2 - middle[1], (p[0] + q[0]) / 2 - middle[0]],
    );
  }
}

/** The 1965 frame: leaning piers that fold into blades over the roof, with brackets in the galleries. */
function porticos(out, level) {
  if (level === 0) return;
  for (let i = 0; i < BAYS; i++) {
    const a = (i * TAU) / BAYS,
      R = outer(a),
      o = transformed(out, a);
    const pier = [
      [R - 7, 0],
      [R - 5, 0],
      [R, 18.25],
      [R - 1.3, 18.2],
    ];
    const shoulder = [
      [R - 31, 17.7],
      [R - 2, 14.75],
      [R, 18.25],
      [R - 31, 20.1],
    ];
    blade(o, pier, level === 3 ? [1, 3] : [1]);
    blade(o, shoulder, level === 1 ? [2] : [0, 1, 2, 3]);
    if (level < 3) continue;
    openBox(o, 'metal', [-0.62, 15.6, R - 9.6], [0.62, 16.55, R - 8.8], steel, '-y');
    for (const y of [0.5, 4.1, 7.7]) {
      openBox(o, 'concrete', [-0.6, y, R - 14], [0.6, y + 0.45, R - 5.5], concrete, '-y -z +z');
      if (y + 2.7 < headroom(i / BAYS))
        rod(o, 'concrete', [0, y, R - 16], [0, y + 2.4, R - 22], 0.75, concrete);
    }
  }
}

/** Three open galleries behind concrete spandrels that step out with the leaning piers. */
function galleries(out, level) {
  const { wall } = details[level];
  const spandrels = [
    [0, 1.25, -5.4],
    [4.1, 5.25, -4.3],
    [7.7, 8.8, -3.3],
    [10.4, 15.35, -2.1],
  ];
  if (level === 1) band(out, 'concrete', wall, oval(-2.3, 11), oval(-2.3, 15.3), concrete, 'in');
  if (level < 2) {
    // From afar a shaded band between two spandrels stands for the gallery.
    const shade = [0.4, 0.39, 0.37];
    const light = concrete.map((value) => value * (level ? 1 : 0.9));
    if (level === 0) spandrels.shift();
    if (level === 0) band(out, 'concrete', wall, oval(-5.4, 0), oval(-4.3, 4.1), shade, 'out');
    for (const [k, [low, high, dr]] of spandrels.entries()) {
      band(out, 'concrete', wall, oval(dr, low), oval(dr, high), light, 'out');
      const next = spandrels[k + 1];
      if (next) band(out, 'concrete', wall, oval(dr, high), oval(next[2], next[0]), shade, 'out');
    }
    return;
  }
  for (const [y, high, dr] of spandrels) {
    // The two upper galleries' floors run out to their spandrels.
    const floor = y > 1 && y < 9;
    const low = floor ? y - 0.26 : y;
    band(out, 'concrete', wall, oval(dr, low), oval(dr, high), concrete, 'out');
    band(out, 'concrete', wall, oval(dr, low), oval(dr, high), concrete, 'in');
    if (!floor) continue;
    band(out, 'concrete', 88, oval(-14, y), oval(dr, y), concrete, 'up');
    band(out, 'concrete', 88, oval(-14, low), oval(dr, low), concrete, 'down');
  }
  band(out, 'concrete', 88, oval(-14, 0), (s) => oval(-14, headroom(s))(s), pale, 'out');
  band(out, 'concrete', 88, oval(-14, PLAZA + 0.03), oval(-5.4, PLAZA + 0.03), concrete, 'up');
  for (const y of [PLAZA, 4.1, 7.7]) {
    if (level === 3) {
      const rail = oval(-5.7, y + 1.05);
      for (let i = 0; i < BAYS; i++) rod(out, 'metal', rail(i / BAYS), rail((i + 1) / BAYS), 0.06, steel);
    }
  }
  for (let i = 0; i < BAYS; i++) {
    const a = ((i + 0.5) * TAU) / BAYS,
      rear = transformed(out, a, radial(a, outer(a) - 13.8, 0));
    const pane = (slot, x0, x1, y0, y1, color) =>
      face(
        rear,
        slot,
        [
          [x0, y0, 0],
          [x1, y0, 0],
          [x1, y1, 0],
          [x0, y1, 0],
        ],
        color,
        [0, 0, 1],
      );
    // A door and a panel in the color of the sector on every floor.
    for (const y of [0.15, 4.1, 7.7]) {
      if (y + 2.3 > headroom((i + 0.5) / BAYS)) continue;
      pane('glass', -0.65, 0.65, y + 0.05, y + 2.25, dark);
      pane('metal', 1.35, 2.8, y + 0.25, y + 1.05, sectors[Math.floor(i / 22)]);
    }
    if (level < 3) continue;
    const joints = transformed(out, a, radial(a, outer(a) - 2.04, 0));
    for (const y of [12.3, 13.8])
      ribbon(joints, 'metal', [-1.7, y, 0.03], [1.7, y, 0.03], 0.03, [0.42, 0.41, 0.37], [0, 0, 1]);
  }
}

/** White membrane round the opening, the old slab behind it under solar panels between the blades. */
function roof(out, level) {
  const { roof: cuts } = details[level];
  if (level === 0) {
    // The outer ring lies at the tops of the blades; a pale strip stands for every second one.
    const ridge = (dr, y) => (s) => {
      const [x, , z] = roofFrom(dr)(s);
      return [x, y, z];
    };
    const bays = aisles(44, 1, 0.14);
    const tone = (cell) => (bays.isAisle(cell) ? concrete : [0.085, 0.13, 0.225]);
    band(out, 'membrane', cuts, roofAt(0), ridge(28.5, 19.1), white, 'up');
    band(out, 'glass', bays.cuts, ridge(31, 19.4), oval(-0.6, 17.8), tone, 'up');
    const end = (cell) => (cell % 2 ? concrete : concrete.map((value) => value * 0.75));
    band(out, 'concrete', cuts, oval(-2.1, 15.3), oval(-0.6, 17.8), end, 'out');
    band(out, 'membrane', cuts, roofAt(0, -0.1), oval(-2.6, 15), concrete, 'down');
    return;
  }
  // The new membrane reaches 26 m in from the opening. Far levels draw the slab without its thin edge.
  const seam = (lift) => (s) => {
    const a = s * TAU;
    return roofAt(26 / (outer(a) - inner(a)), lift)(s);
  };
  const edge = level < 3 ? 0 : -0.17;
  const parts = [
    ['membrane', roofAt(0), seam(0), roofAt(0, edge), seam(-0.17), white],
    ['concrete', seam(0), roofAt(1), seam(-0.17), roofAt(1, edge), concrete],
  ];
  for (const [slot, from, to, low, lowTo, color] of parts) {
    band(out, slot, cuts, from, to, color, 'up');
    band(out, slot, 88, low, lowTo, color, 'down');
  }
  if (level === 3) {
    band(out, 'membrane', 88, roofAt(0, -0.17), roofAt(0), white, 'in');
    band(out, 'concrete', 88, roofAt(1, -0.17), roofAt(1), concrete, 'out');
  }
  panels(out, level);
  if (level > 1) trusses(out, level);
}

/** 5,910 solar modules: three columns in each bay, 22 rows deep. */
function panels(out, level) {
  const columns = level === 1 ? [[0.105, 0.87]] : [0, 1, 2].map((k) => [0.105 + k * 0.265, 0.34 + k * 0.265]);
  const lift = level === 1 ? 0.3 : 0.16;
  // The pale grid of frames and cells is thinner than a pixel; it lightens the panels.
  const blue = between(solar, [0.3, 0.42, 0.62], level === 3 ? 0.08 : 0.15);
  const up = [0, 1, 0];
  for (let bay = 0; bay < BAYS; bay++) {
    const at = (x, dr, rise) => roofFrom(dr, lift + rise)((bay + x) / BAYS);
    for (const [x0, x1] of columns)
      face(out, 'glass', [at(x0, 3.3, 0), at(x1, 3.3, 0), at(x1, 28.7, 0), at(x0, 28.7, 0)], blue, up);
    for (let row = 1; level === 3 && row < 22; row++) {
      const dr = 3.26 + row * 1.14;
      ribbon(out, 'metal', at(0.105, dr, 0.03), at(0.87, dr, 0.03), 0.1, pale, up);
    }
  }
}

/** Steel trusses under every pier line, ring purlins and the floodlights at the edge. */
function trusses(out, level) {
  for (let i = 0; i < BAYS; i++) {
    const s = i / BAYS,
      a = s * TAU;
    const top = (t) => roofAt(t, -0.28)(s);
    const low = (t) => roofAt(t, -1.98 - 0.3 * Math.sin(t * Math.PI))(s);
    const thick = level === 3 ? 0.26 : 0.3;
    // They end just inside the top spandrel.
    if (level === 3) rod(out, 'metal', top(0), top(0.955), thick, steel);
    const chord = level === 3 ? [0, 0.3, 0.65, 0.955] : [0, 0.955];
    for (let j = 1; j < chord.length; j++)
      rod(out, 'metal', low(chord[j - 1]), low(chord[j]), thick, steel);
    const webs = level === 3 ? 14 : 3;
    for (let j = 0; j < webs - (level === 3 ? 1 : 0); j++) {
      const [p, q] = j % 2 ? [low(j / webs), top((j + 1) / webs)] : [top(j / webs), low((j + 1) / webs)];
      for (const side of [1, -1])
        ribbon(out, 'metal', p, q, level === 3 ? 0.15 : 0.22, steel, [
          side * Math.cos(a),
          0,
          -side * Math.sin(a),
        ]);
    }
    const p = roofPoint(a, 0.025),
      o = transformed(out, a, [p[0], p[1] - 0.6, p[2]]);
    if (level === 2 && i % 2) continue;
    openBox(o, 'metal', [-0.8, -0.3, -0.3], [0.8, 0.3, 0.3], dark, level === 3 ? '+y' : '+y +z');
    for (const x of level === 3 ? [-0.52, 0, 0.52] : [0]) {
      const half = level === 3 ? 0.2 : 0.65;
      face(
        o,
        'plastic',
        [
          [x - half, -0.2, -0.33],
          [x + half, -0.2, -0.33],
          [x + half, 0.18, -0.33],
          [x - half, 0.18, -0.33],
        ],
        white,
        [0, 0, -1],
      );
    }
    if (level < 3) continue;
    // Ties from the old shoulders to the truss.
    for (const off of [-0.6, 0.6]) {
      const root = roofPoint(a, 0.85);
      const foot = [root[0] + Math.cos(a) * off, 13.5, root[2] - Math.sin(a) * off];
      rod(out, 'metal', foot, top(12 / 14), 0.09, steel);
    }
  }
  for (const t of level === 3 ? [0.01, 0.18, 0.37, 0.56, 0.77] : [0.01, 0.4]) {
    const ring = roofAt(t, -0.4);
    for (let i = 0; i < BAYS; i++) {
      const [p, q] = [ring(i / BAYS), ring((i + 1) / BAYS)];
      if (level === 3) rod(out, 'metal', p, q, t < 0.1 ? 0.3 : 0.17, steel);
      else ribbon(out, 'metal', p, q, 0.24, steel, [0, -1, 0]);
    }
  }
}

const tiers = [
  { hx: 39, hz: 62, r: 17, y: FIELD + 0.25, rows: 27, run: 0.86, rise: 0.255 },
  { hx: 64, hz: 88, r: 43, y: 1, rows: 40, run: 0.84, rise: 0.3 },
];
/** A seat row; at the corners the upper tier's rows move together so that they end inside the wall. */
const seatRow = (tier, row, lift = 0) => {
  const { hx, hz, r, y, rows, run, rise } = tiers[tier];
  const at = (s, n, h) => {
    const d = n * run;
    return rounded(s * TAU, hx + d, hz + d, r + d * 0.64, h);
  };
  const reach = (s, n) => Math.hypot(at(s, n, 0)[0], at(s, n, 0)[2]);
  return (s) => {
    const front = reach(s, 0),
      room = (outer(s * TAU) - 4 - front) / (reach(s, rows) - front);
    return at(s, tier ? row * Math.min(1, room) : row, y + row * rise + lift);
  };
};

/** Height of the gallery's rear wall: 10.4 m, less where the upper tier passes lower over it. */
function headroom(s) {
  const reach = (row) => Math.hypot(seatRow(1, row)(s)[0], seatRow(1, row)(s)[2]);
  const wall = outer(s * TAU) - 14;
  let row = 40;
  while (row > 0 && reach(row) > wall) row -= 1;
  return Math.min(10.4, row === 40 ? 10.4 : 1 + row * 0.3 - 0.7);
}

/** Gray chairs in three shades, dark to nearly white. */
function chairColor(level) {
  const shades = [
    [0.29, 0.32, 0.32],
    [0.65, 0.66, 0.62],
    [0.89, 0.9, 0.84],
  ];
  const mean = [0.64, 0.66, 0.61],
    lean = [0, 0.15, 0.3, 0.45][level];
  return (cell, row) => {
    const choice = (cell * 17 + row * 31 + Math.floor(cell / 7) * 13) % 11;
    return between(mean, shades[choice < 3 ? 0 : choice < 7 ? 1 : 2], lean).map(
      (value) => value * [0.8, 0.8, 0.85, 0.85][level],
    );
  };
}

function bowl(out, level) {
  const { rows, block, bowl: round } = details[level];
  const blocks = block ? aisles(44, block, 0.11) : undefined;
  const cuts = blocks?.cuts ?? round,
    lift = level > 1 ? 0.34 : 0;
  for (const tier of [0, 1]) {
    const shape = {
      cuts,
      rows: rows[tier],
      rake: (t) => seatRow(tier, t * tiers[tier].rows),
      color: chairColor(level),
    };
    if (level === 0 && tier) {
      // From afar the upper tier runs on to the wall, over the slot under the roof.
      band(out, 'plastic', cuts, seatRow(1, 0), oval(-2.4, 15.1), shape.color(0, 0), 'up');
    } else if (level < 2) seats(out, shape);
    else
      chairRows(out, { ...shape, floor: pale, aisle: (c) => (blocks.isAisle(c) ? pale : undefined) });
  }
  const front = seatRow(0, 0, lift);
  if (level > 1) band(out, 'concrete', cuts, seatRow(0, 0, -0.3), front, pale, 'in');

  // Glazed hospitality band between the tiers, set back under the edge of the upper one.
  const edge = (y, back = 1) => (s) => {
    const [x, , z] = seatRow(1, 0)(s);
    return [x * back, y, z * back];
  };
  if (level < 2) {
    band(out, 'glass', cuts, seatRow(0, 27), seatRow(1, 0), glass, 'in');
  } else {
    const foot = seatRow(0, 27, lift),
      head = edge(0.61, 1.012);
    band(out, 'glass', cuts, foot, head, glass, 'in');
    band(out, 'concrete', cuts, head, edge(0.61), pale, 'down');
    band(out, 'concrete', cuts, edge(0.61), seatRow(1, 0, lift), pale, 'in');
    const posts = level === 3 ? 176 : 44;
    for (let i = 0; i < posts; i++) {
      const [p, q] = [foot, head].map((curve) => between(curve(i / posts), [0, 0, 0], 0.002));
      ribbon(out, 'metal', p, q, level === 3 ? 0.09 : 0.14, pale, [-p[0], 0, -p[2]]);
    }
  }
  // Raking underside and back of the upper tier, over the galleries.
  if (level > 1) {
    band(out, 'concrete', 88, seatRow(1, 0, -0.6), seatRow(1, 40, -0.6), concrete, 'out');
    band(out, 'concrete', 88, seatRow(1, 40, -0.6), seatRow(1, 40, lift), concrete, 'out');
  }
  if (level > 0) portals(out, level);
  for (const side of [-1, 1]) screen(out, level, side);
  if (level < 3) return;
  for (const tier of [0, 1]) {
    const { hx, hz, r, y } = tiers[tier];
    const rail = (h) => (s) => rounded(s * TAU, hx - 0.4, hz - 0.4, r, y + h);
    for (let i = 0; i < BAYS; i++) {
      rod(out, 'metal', rail(1.4)(i / BAYS), rail(1.4)((i + 1) / BAYS), 0.06, steel);
      rod(out, 'metal', rail(0)(i / BAYS), rail(1.4)(i / BAYS), 0.06, steel);
    }
  }
}

/** Dark stair mouths framed in the four sector colors. */
function portals(out, level) {
  for (let i = 0; i < 44; i++)
    for (const [tier, row] of [
      [0, 14],
      [1, 20],
    ]) {
      const s = (i + 0.5) / 44,
        o = transformed(out, s * TAU, seatRow(tier, row)(s)),
        color = sectors[Math.floor(i / 11)];
      const half = level === 1 ? 1.5 : 1.25,
        z = level === 1 ? -1.2 : -0.5;
      face(
        o,
        'glass',
        [
          [-half, level === 1 ? 0 : 0.3, z],
          [half, level === 1 ? 0 : 0.3, z],
          [half, 2.2, z],
          [-half, 2.2, z],
        ],
        level === 1 ? between(dark, color, 0.3) : dark,
        [0, 0, -1],
      );
      if (level === 1) continue;
      if (level === 2) {
        openBox(o, 'metal', [-1.6, 0.1, -0.46], [1.6, 2.5, 0.8], color, '-y +z -x +x');
        continue;
      }
      const hidden = '-y +z';
      for (const x of [-1.4, 1.4])
        openBox(o, 'metal', [x - 0.15, 0.2, -0.6], [x + 0.15, 2.2, 0.5], color, `${hidden} +y`);
      openBox(o, 'metal', [-1.55, 2.2, -0.6], [1.55, 2.45, 0.9], color, hidden.replace('-y ', ''));
    }
}

function screen(out, level, side) {
  const o = transformed(out, side < 0 ? 0 : Math.PI, [0, 0, side * 96]);
  openBox(o, 'metal', [-6.5, 11.1, -0.5], [6.5, 19.1, 0.2], level ? steel : dark, level ? '' : '-x +x -y +y -z');
  if (level === 0) return;
  face(
    o,
    'glass',
    [
      [-6.25, 11.35, 0.25],
      [6.25, 11.35, 0.25],
      [6.25, 18.85, 0.25],
      [-6.25, 18.85, 0.25],
    ],
    [0.025, 0.032, 0.04],
    [0, 0, 1],
  );
  for (const x of level > 1 ? [-5.5, 5.5] : [])
    strut(o, 'metal', [x, 19.1, 0], [x, 20.3, 0], 0.18, 0.22, steel);
}

/** The esplanade ring with its 18 stair pavilions, light masts and rail. */
function esplanade(out, level) {
  const { wall } = details[level];
  const outside = oval(15, PLAZA),
    inside = oval(-5.5, PLAZA);
  // Its lip closes the cut edge of the ground, which lies up to 3.3 m lower on the east side.
  band(out, 'concrete', wall, oval(15, PLAZA - 3.5), outside, pale, 'out');
  const wells = Array.from({ length: 18 }, (_, i) => {
    const a = ((i + 0.22) * TAU) / 18;
    return transformed(out, a, radial(a, outer(a) + 5.4, PLAZA));
  });
  if (level < 2) band(out, 'concrete', wall, inside, outside, pale, 'up');
  else plaza(out, inside, outside);
  for (const [i, o] of wells.entries()) pavilion(o, level, sectors[Math.floor(i / 4.5)]);
  if (level === 0) return;
  for (let i = 0; i < 22; i++) {
    const a = ((i + 0.5) * TAU) / 22,
      o = transformed(out, a, radial(a, outer(a) + 12, 0));
    rod(o, 'metal', [0, 0.1, 0], [0, 10.5, 0], level === 1 ? 0.3 : 0.24, pale);
    if (level === 1) continue;
    if (level === 2) {
      box(o, 'metal', [-0.5, 10.15, -0.2], [0.5, 10.65, 0.2], steel);
      continue;
    }
    openBox(o, 'concrete', [-0.28, 0, -0.28], [0.28, 0.57, 0.28], concrete, '-y');
    for (const x of [-0.35, 0.35])
      box(o, 'metal', [x - 0.15, 10.15, -0.2], [x + 0.15, 10.65, 0.2], steel);
  }
  if (level === 1) return;
  const rail = (h) => oval(14.4, PLAZA + h);
  for (let i = 0; i < BAYS; i++) {
    if (level === 2) {
      const [p, q] = [i, i + 1].map((bay) => rail(1.02)(bay / BAYS));
      ribbon(out, 'metal', p, q, 0.1, steel, [p[0], 0, p[2]]);
      continue;
    }
    for (const h of [0.52, 1.05])
      rod(out, 'metal', rail(h)(i / BAYS), rail(h)((i + 1) / BAYS), 0.05, steel);
    rod(out, 'metal', rail(0)(i / BAYS), rail(1.05)(i / BAYS), 0.05, steel);
  }
}

/** Paving with a real opening for each flight of stairs. */
function plaza(out, inside, outside) {
  const ring = (curve) => steps(88).slice(0, 88).map((s) => curve(s));
  const rings = [ring(outside), ring(inside)];
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.22) * TAU) / 18,
      p = radial(a, outer(a) + 5.4, PLAZA);
    rings.push(
      [
        [-2.96, -3.5],
        [2.96, -3.5],
        [2.96, 3.55],
        [-2.96, 3.55],
      ].map(([x, z]) => [
        p[0] + x * Math.cos(a) + z * Math.sin(a),
        PLAZA,
        p[2] - x * Math.sin(a) + z * Math.cos(a),
      ]),
    );
  }
  const starts = rings.slice(1).map((_, k) => rings.slice(0, k + 1).flat().length);
  const points = rings.flat();
  const order = earcut(points.flatMap((p) => [p[0], p[2]]), starts, 2);
  for (let i = 0; i < order.length; i += 3) {
    const corners = order.slice(i, i + 3).map((k) => points[k]);
    const [a, b, c] = corners;
    if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) < 0) corners.reverse();
    const plan = corners.map((p) => [p[0], p[2]]);
    out.addTriangle('concrete', 'metric:uv', corners, [0, 1, 0], plan, pale);
  }
}

/** A glazed shelter over a flight of stairs that leads down under the esplanade. */
function pavilion(o, level, color) {
  if (level < 2) {
    const shade = between(steel, glass, 0.4);
    openBox(o, 'metal', [-3.3, 0, -3.9], [3.3, 3.12, 3.9], shade, level ? '-y' : '-y -z -x +x');
    return;
  }
  box(o, 'metal', [-3.3, 2.9, -3.9], [3.3, 3.12, 3.9], steel);
  const wall = (points, normal) => face(o, 'concrete', points, pale, normal);
  for (const x of [-2.96, 2.96]) {
    wall(
      [
        [x, -2.7, -3.5],
        [x, -2.7, 3.55],
        [x, 0, 3.55],
        [x, 0, -3.5],
      ],
      [-x, 0, 0],
    );
    for (const side of [-1, 1]) {
      const skin = Math.sign(x) * 3.1 + side * 0.02;
      const pane = [
        [skin, 0.03, -3.7],
        [skin, 0.03, 3.7],
        [skin, 2.9, 3.7],
        [skin, 2.9, -3.7],
      ];
      face(o, 'glass', pane, glass, [side, 0, 0]);
      for (let z = -2.4; level === 3 && z < 2.5; z += 1.2)
        ribbon(o, 'metal', [skin + side * 0.03, 0, z], [skin + side * 0.03, 2.9, z], 0.09, pale, [side, 0, 0]);
    }
    for (const z of level === 3 ? [-3.7, 3.7] : [])
      strut(o, 'metal', [Math.sign(x) * 2.9, 0, z], [Math.sign(x) * 2.9, 2.95, z], 0.12, 0.12, steel);
  }
  wall(
    [
      [-2.96, -2.7, -3.5],
      [2.96, -2.7, -3.5],
      [2.96, 0, -3.5],
      [-2.96, 0, -3.5],
    ],
    [0, 0, 1],
  );
  wall(
    [
      [-2.96, -2.7, -3.5],
      [2.96, -2.7, -3.5],
      [2.96, -2.7, 3.55],
      [-2.96, -2.7, 3.55],
    ],
    [0, 1, 0],
  );
  openBox(o, 'metal', [-2.9, 0, -3.68], [2.9, 1.8, -3.6], color, '-x +x -y');
  const flights = level === 3 ? 15 : 4;
  for (let j = 0; j < flights; j++) {
    const z = 3.5 - (j * 6) / flights,
      y = -(j * 2.55) / flights;
    const tread = [-2.7, y - 2.55 / flights, z - 6 / flights];
    openBox(o, 'concrete', tread, [2.7, y, z], pale, '-x +x -y +z');
  }
  for (const x of level === 3 ? [-2.8, 0, 2.8] : [0])
    rod(o, 'metal', [x, 1.1, 3.5], [x, -1.3, -2.5], 0.07, steel);
}

function build(out, level) {
  bowl(out, level);
  // A level grey margin surrounds the grass, up to and under the first row.
  const surround = [0.35, 0.36, 0.32];
  pitch(out, level, { y: FIELD + 0.28, apron: [39.4, 62.4], surround, depth: 0.4 });
  porticos(out, level);
  galleries(out, level);
  roof(out, level);
  esplanade(out, level);
}

const ground = ['membrane'];
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, ground });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, ground });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, ground });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, ground });
