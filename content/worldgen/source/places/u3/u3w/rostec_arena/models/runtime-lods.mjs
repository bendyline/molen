/** The Rostec Arena's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  outer,
  roofPoint,
  rounded,
  seat,
} from '../../../../../../../../packages/worldgen/scripts/rostec-arena-model.mjs';
import { rostecPlan } from '../../../../../../../../packages/worldgen/scripts/rostec-plan.mjs';
import {
  aisles,
  band,
  between,
  cloth,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  sheet,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  perforatedRound: { graph: 'metal_perforated_round', slot: 'wall', roughness: 0.5, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  translucentRoof: {
    slot: 'roof',
    localRef: 'palette:#f6f9f7',
    name: 'milky-translucent-roof-cladding',
    roughness: 0.48,
    metallic: 0,
    baseColorFactor: [1, 1, 1, 0.82],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  glassClear: {
    slot: 'window',
    localRef: 'palette:#efffff',
    name: 'clear-lantern-glass',
    roughness: 0.16,
    metallic: 0.04,
    baseColorFactor: [1, 1, 1, 0.22],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  plastic: {
    slot: 'trim',
    name: 'molded-seat-and-paint',
    localRef: 'palette:#ffffff',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    name: 'pitch-grass',
    localRef: 'palette:#fefefe',
    roughness: 1,
    metallic: 0,
  },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2;
const white = [0.88, 0.91, 0.92],
  blue = [0.018, 0.17, 0.36],
  paleBlue = [0.06, 0.33, 0.56],
  concrete = [0.59, 0.62, 0.61],
  paving = [0.72, 0.72, 0.68],
  dark = [0.035, 0.055, 0.07],
  steel = [0.73, 0.77, 0.78],
  tin = [0.69, 0.74, 0.75];

/** Shares of the perimeter at the corners of the mapped outline and of the opening in the roof. */
const points = rostecPlan.outer;
const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]));
const perimeter = lengths.reduce((sum, value) => sum + value, 0);
const bends = steps(lengths.length).map(
  (_, i) => lengths.slice(0, i).reduce((sum, value) => sum + value, 0) / perimeter,
);
const angleAt = (t) => {
  const [x, , z] = outer(t);
  return Math.atan2(x, z);
};
/** Where the outline passes the opening's corners, `turn` radians to either side. */
const openingCorners = (turn) => {
  const corner = Math.atan2(44.7, 63.45);
  const wanted = [corner, -corner, Math.PI - corner, corner - Math.PI];
  return wanted.flatMap((angle) =>
    (turn ? [angle - turn, angle + turn] : [angle]).map((a) => {
      let best = 0;
      let step = 1 / 360;
      const off = (t) => Math.abs(Math.sin((angleAt(t) - a) / 2));
      for (const t of steps(360)) if (off(t) < off(best)) best = t;
      for (; step > 1e-6; step /= 2)
        for (const t of [best - step, best + step]) if (off(t) < off(best)) best = t;
      return (best + 1) % 1;
    }),
  );
};
/** Cuts round the outline at every bend, with sides no longer than a `count`th of it. */
const around = (count, turn = 0) => {
  const marks = [...bends, ...openingCorners(turn)].sort((a, b) => a - b);
  const cuts = [0];
  for (const mark of marks) {
    const from = cuts.at(-1);
    if (mark - from < 1e-4) continue;
    const parts = Math.ceil((mark - from) * count - 1e-6);
    for (let i = 1; i <= parts; i++) cuts.push(from + ((mark - from) * i) / parts);
  }
  return cuts;
};

const details = [
  { ring: around(1), bowl: 20, rows: [1, 1], stripes: 3 },
  { ring: around(24), bowl: 38, rows: [3, 3], stripes: 6 },
  { ring: around(44, 0.02), rows: [8, 8], stripes: 6, chord: 3, web: 6, rings: [4] },
  { ring: around(84, 0.02), rows: [24, 25], stripes: 6, chord: 5, web: 14, rings: [0, 2, 4, 6, 8] },
];

/** A ring at height y, `inset` meters inside the mapped outline. */
const plan = (inset, y) => (t) => outer(t, y, inset);
const under = (curve, by) => (t) => {
  const [x, y, z] = curve(t);
  return [x, y - by, z];
};
const roof = (f) => (t) => roofPoint(t, f);
const away = ([x, , z]) => [x, 0, z];

/** Six flaring courses of perforated sheet, white with a blue band whose width swells and thins. */
function skin(out, level) {
  const { ring, stripes } = details[level];
  const cuts = level ? ring : bends;
  const merged = 6 / stripes;
  const slot = level < 2 ? 'metal' : 'perforatedRound';
  // Holes let the shade behind through; the far levels carry that in their color.
  const pale = level < 2 ? between(white, dark, 0.1) : white,
    strong = level < 2 ? between(blue, dark, 0.1) : blue;
  const line = (height) => (t) => {
    const y = height(t);
    return outer(t, y, Math.max(0, (32 - y) * 0.25));
  };
  const seam = (k) => (t) =>
    10 + k * 3.55 + 0.5 * Math.sin(t * TAU * 2 + 0.2) * Math.sin((Math.PI * k) / 6);
  for (let course = 0; course < 6; course += merged) {
    const foot = seam(course),
      head = seam(course + merged);
    const swell = (t) => 0.55 + 0.9 * (0.5 + 0.5 * Math.cos(t * TAU * 2 + course * 0.22));
    const edge = (t) => head(t) - swell(t) * merged;
    band(out, slot, cuts, line(foot), line(edge), pale, 'out');
    band(out, slot, cuts, line(edge), line(head), strong, 'out');
  }
  if (level === 0) return;
  const back = (height) => (t) => {
    const [x, y, z] = line(height)(t);
    return [x * 0.997, y, z * 0.997];
  };
  band(out, 'metal', cuts, back(seam(0)), back(seam(6)), between(white, dark, 0.15), 'in');
  if (level < 3) return;
  for (const k of [0, 6])
    for (let i = 1; i < cuts.length; i++)
      rod(out, 'metal', line(seam(k))(cuts[i - 1]), line(seam(k))(cuts[i]), 0.14, white);
  // Joints between the sheets.
  for (let i = 0; i < 194; i++) {
    const t = i / 194;
    const on = (k) => line(seam(k))(t).map((v, axis) => (axis === 1 ? v : v * 1.0004));
    ribbon(out, 'metal', on(0), on(6), 0.05, [0.7, 0.76, 0.8], away(on(3)));
  }
}

/** Opaque sheet outside, a clear strip along the opening, and 32 stayed box trusses. */
function cover(out, level) {
  const { ring: cuts } = details[level];
  const clear = 0.25;
  // `cloth` folds sheet and lining along one diagonal.
  cloth(out, 'metal', cuts, [roof(clear), roof(1)], tin);
  band(out, 'translucentRoof', cuts, roof(0), roof(clear), [0.8, 0.9, 0.92], 'up');
  cloth(out, 'metal', cuts, [under(roof(clear), 0.04), under(roof(1), 0.04)], tin, 'down');
  if (level === 0) {
    // The open lattice between sheets and roof and the rim over it as one middle tone.
    band(out, 'metal', cuts, plan(0.2, 31.2), roof(1), between(white, dark, 0.3), 'out');
  } else {
    for (const facing of ['out', 'in'])
      band(out, 'metal', cuts, roof(1), under(roof(1), -0.7), white, facing);
  }
  for (let i = 0; i < 32; i++) truss(out, i / 32, level);
  if (level < 2) return;
  ringTrusses(out, level);
  if (level < 3) return;
  for (let i = 0; i < 192; i++) {
    const on = (f) => under(roof(f), -0.1)(i / 192);
    ribbon(out, 'metal', on(0.01), on(1), 0.06, steel, [0, 1, 0]);
  }
  for (let i = 0; i < 96; i++) {
    const [x, y, z] = roofPoint(i / 96, 0.025);
    openBox(out, 'metal', [x - 0.38, y - 1.25, z - 0.36], [x + 0.38, y - 0.9, z + 0.36], steel, '');
    const lamp = [x, y - 1.28, z];
    ribbon(
      out,
      'glass',
      [x - 0.32, lamp[1], z],
      [x + 0.32, lamp[1], z],
      0.58,
      [0.87, 0.95, 0.97],
      [0, -1, 0],
    );
  }
}

function truss(out, t, level) {
  const { chord, web } = details[level];
  const foot = outer(t, 0, 10.2),
    tip = [foot[0], 47, foot[2]];
  if (level === 0) {
    rod(out, 'metal', [foot[0], 33.5, foot[2]], tip, 0.8, white);
    return;
  }
  const stay = [0, 0.18, 0.15, 0.12][level];
  if (level === 1) rod(out, 'metal', [foot[0], 33.5, foot[2]], tip, 0.6, white);
  else strut(out, 'metal', [foot[0], 17, foot[2]], tip, 0.5, 0.5, white);
  for (const f of [0.22, 0.64]) rod(out, 'metal', tip, roofPoint(t, f), stay, steel);
  rod(out, 'metal', tip, outer(t, 24), stay, steel);
  if (level === 1) return;
  const low = (f) => under(roof(f), 2.7)(t),
    high = (f) => under(roof(f), 0.12)(t);
  const along = steps(chord);
  for (let k = 1; k < along.length; k++)
    for (const line of [low, high])
      rod(out, 'metal', line(along[k - 1]), line(along[k]), 0.3, white);
  const ties = steps(web);
  for (let k = 0; k < web; k++) {
    if (level === 3 || k % 2 === 0) rod(out, 'metal', low(ties[k]), high(ties[k + 1]), 0.17, white);
    if (level === 3) rod(out, 'metal', low(ties[k]), high(ties[k]), 0.17, white);
    else if (k % 2) rod(out, 'metal', high(ties[k]), low(ties[k + 1]), 0.17, white);
  }
  if (level < 3) return;
  openBox(
    out,
    'metal',
    [foot[0] - 0.5, 33, foot[2] - 0.5],
    [foot[0] + 0.5, 34.3, foot[2] + 0.5],
    steel,
    '-y',
  );
  // Walkways link every other pair of trusses.
  if (Math.round(t * 32) % 2) return;
  const [a, b] = [outer(t, 30.7, 13), outer(t + 1 / 32, 30.7, 13)];
  strut(out, 'metal', a, b, 1.15, 0.12, steel);
  rod(out, 'metal', [a[0], 31.77, a[2]], [b[0], 31.77, b[2]], 0.08, steel);
}

/** Purlin rings, and lattice rings at the opening, in the middle and over the facade. */
function ringTrusses(out, level) {
  const { ring: cuts, rings } = details[level];
  const ring = (curve, size) => {
    for (let i = 1; i < cuts.length; i++)
      rod(out, 'metal', curve(cuts[i - 1]), curve(cuts[i]), size, white);
  };
  for (const j of rings) ring(under(roof(j / 8), 0.14), 0.15);
  for (const j of [0, 4, 8]) {
    const low = under(roof(j / 8), 2.65),
      high = under(roof(j / 8), 0.14);
    ring(low, 0.19);
    if (level < 3 && j === 4) continue;
    const bays = level === 3 ? 96 : 48;
    for (let i = 0; i < bays; i++) {
      const [a, b] = i % 2 ? [high, low] : [low, high];
      rod(out, 'metal', a(i / bays), b((i + 1) / bays), 0.1, white);
    }
  }
}

/** Two tiers on rounded rectangles in a mosaic of white and two blues. */
const tiers = [24, 25];
const row =
  (tier, depth, drop = 0) =>
  (s) => {
    const [x, y, z] = seat(s * TAU, tier, depth);
    return [x, y - drop, z];
  };
const loop = (hx, hz, r, y) => (s) => rounded(s * TAU, hx, hz, r, y);
function mosaic(tier, j, cell, lean) {
  let h = Math.imul(j + 41, 2654435761) ^ Math.imul(cell + 97 + tier * 53, 1597334677);
  h ^= h >>> 16;
  const pick = ((h >>> 0) % 101) / 101;
  const share = tier ? [0.19, 0.35] : [0.4, 0.14];
  const seen = pick < share[0] ? white : pick < share[0] + share[1] ? paleBlue : blue;
  // A cell stands for many chairs, so it only leans towards one of the three colors.
  return blue.map((value, i) => {
    const mean = white[i] * share[0] + paleBlue[i] * share[1] + value * (1 - share[0] - share[1]);
    return mean + (seen[i] - mean) * lean;
  });
}

/**
 * Rows of chairs as slanted faces, each cell between two stairs cut in three so that the mosaic stays
 * fine, and the floor behind them in whole cells. Both follow the same chords.
 */
function chairs(out, { tier, real, cuts, stair, color }) {
  const fine = [];
  for (let i = 1; i < cuts.length; i++) {
    const parts = stair(i - 1) ? 1 : 3;
    for (let k = 0; k < parts; k++) fine.push({ cell: i, share: [k / parts, (k + 1) / parts] });
  }
  for (let j = 0; j < real; j++) {
    const spot = (depth, height) => {
      const line = row(tier, depth);
      const level = row(tier, height);
      return cuts.map((s) => [line(s)[0], level(s)[1] + 0.1, line(s)[2]]);
    };
    const [front, knee, back] = [spot(j, j), spot(j + 0.7, j + 1), spot(j + 1, j + 1)];
    for (const [index, { cell, share }] of fine.entries()) {
      const on = (line, u) => between(line[cell - 1], line[cell], u);
      const seatFace = [
        on(front, share[0]),
        on(front, share[1]),
        on(knee, share[1]),
        on(knee, share[0]),
      ];
      face(out, 'plastic', seatFace, stair(cell - 1) ?? color(index, j), [0, 1, 0]);
    }
    for (let i = 1; i < cuts.length; i++)
      face(out, 'concrete', [knee[i - 1], knee[i], back[i], back[i - 1]], concrete, [0, 1, 0]);
  }
}

function bowl(out, level) {
  const share = 0.08;
  const blocks = level < 2 ? undefined : aisles(32, level === 3 ? 2 : 3, share);
  // The stairs lie round the thirty-two radii, half to either side.
  const cuts = blocks ? blocks.cuts.map((s) => s - share / 64) : steps(details[level].bowl);
  const stair = (cell) => (blocks?.isAisle(cell) ? concrete : undefined);
  const even = level < 2 ? cuts : steps(level === 3 ? 96 : 64);
  const lean = [0, 0.15, 0.25, 0.7][level];
  for (const [tier, real] of tiers.entries()) {
    const rows = details[level].rows[tier];
    const rake = (t) => row(tier, t * real);
    const color = (cell, j) => between(mosaic(tier, j, cell, lean), concrete, level < 3 ? 0.12 : 0);
    if (level === 3) chairs(out, { tier, real, cuts, stair, color });
    else
      sheet(
        out,
        'plastic',
        cuts,
        steps(rows).map(rake),
        (cell, j) => stair(cell) ?? color(cell, j),
        'up',
      );
    // The parapet before the first row, the raking underside and its outer edge.
    const foot = tier ? row(1, 0, 0.55) : (s) => [row(0, 0)(s)[0], 0.2, row(0, 0)(s)[2]];
    if (level) band(out, 'concrete', even, foot, row(tier, 0, -0.75), white, 'in');
    if (level === 0) continue;
    const edge = level < 2 ? 0.05 : 0.55;
    band(
      out,
      'concrete',
      even,
      row(tier, tier ? 0 : 9, 0.55),
      row(tier, real, edge),
      concrete,
      'down',
    );
    if (level > 1)
      band(out, 'concrete', even, row(tier, real, 0.55), row(tier, real), concrete, 'out');
  }
  const balcony = [57.8, 77.2, 25, 12.1],
    sill = [60, 79.4, 26, 14],
    lintel = [60, 79.4, 26, 17.3];
  const glazing = [0.12, 0.21, 0.28];
  if (level === 0) {
    band(out, 'glass', even, row(0, 24), row(1, 0), between(glazing, white, 0.25), 'in');
  } else {
    band(out, 'concrete', even, row(0, 24), loop(...sill), white, 'up');
    band(out, 'glass', even, loop(...sill), loop(...lintel), glazing, 'in');
    band(out, 'concrete', even, loop(...lintel), row(1, 0, 0.55), white, 'in');
  }
  if (level === 3) {
    for (let i = 0; i < 128; i++) {
      const p = rounded((i * TAU) / 128, 59.94, 79.34, 26, 14);
      ribbon(out, 'metal', p, [p[0], 17.3, p[2]], 0.1, white, [-p[0], 0, -p[2]]);
    }
    const rail = loop(...balcony.slice(0, 3), 13.2);
    for (let i = 0; i < 96; i++) rod(out, 'metal', rail(i / 96), rail((i + 1) / 96), 0.09, steel);
  }
  if (level) mouths(out, level);
  fittings(out, level);
}

function mouths(out, level) {
  for (const tier of [0, 1])
    for (let k = 0; k < 32; k++) {
      const a = (k * TAU) / 32;
      const o = transformed(out, a, seat(a, tier, tier ? 10 : 14));
      if (level === 3) {
        openBox(o, 'concrete', [-1.25, 0.05, -0.12], [1.25, 2.4, 1.1], white, '-y');
        ribbon(o, 'glass', [0, 0.05, -0.16], [0, 2.2, -0.16], 2.2, dark, [0, 0, -1]);
        continue;
      }
      ribbon(o, 'glass', [0, -0.3, -0.5], [0, 2.3, -0.5], 2.2, dark, [0, 0, -1]);
      if (level === 2)
        ribbon(o, 'concrete', [0, 2.35, -0.55], [0, 2.35, 2.6], 2.5, white, [0, 1, 0]);
    }
}

/** The goal-end screens under the roof and the two curved dugouts. */
function fittings(out, level) {
  for (const side of [-1, 1]) {
    const o = transformed(out, side > 0 ? 0 : Math.PI, [0, 22, side * 89]);
    openBox(o, 'metal', [-7.1, 0, -0.3], [7.1, 8, 0.3], white, level ? '' : '-x +x -y +y -z');
    ribbon(o, 'glass', [0, 0.25, -0.36], [0, 7.75, -0.36], 13.6, dark, [0, 0, -1]);
    if (level > 1) for (const x of [-6, 6]) rod(o, 'metal', [x, 8, 0], [x, 10.8, 0], 0.2, steel);
    if (level < 2) continue;
    const bench = transformed(out, Math.PI / 2, [35.5, 0.4, side * 17]);
    const arc = (a) => [0.8 + 1.5 * Math.sin(a), 0.5 + 1.5 * Math.cos(a)];
    const bends = steps(4, 0, Math.PI / 2);
    for (let i = 1; i < bends.length; i++) {
      const [p, q] = [arc(bends[i - 1]), arc(bends[i])];
      const shell = [
        [-6, ...p],
        [6, ...p],
        [6, ...q],
        [-6, ...q],
      ];
      face(bench, 'glassClear', shell, [0.63, 0.85, 0.9], [0, 1, 1]);
    }
    openBox(bench, 'plastic', [-5.6, 0, -0.2], [5.6, 0.75, 0.25], paleBlue, '-y');
  }
}

/** Open floors behind the sheets, the raised ring deck on its arcade and eight banks of stairs. */
function base(out, level) {
  const { ring } = details[level];
  const cuts = level ? ring : bends;
  band(out, 'concrete', cuts, plan(level ? 22 : 8, 4.95), plan(-5, 4.95), paving, 'up');
  if (level === 0) {
    const shade = between(dark, paving, 0.35);
    band(out, 'concrete', cuts, plan(4, 0), plan(-5, 4.95), shade, 'out');
    band(out, 'concrete', cuts, plan(9, 4.95), plan(5.5, 10), between(dark, concrete, 0.75), 'out');
  } else {
    band(out, 'concrete', cuts, plan(-5, 4.45), plan(-5, 4.95), white, 'out');
    band(out, 'concrete', cuts, plan(12, 4.45), plan(-5, 4.45), concrete, 'down');
    band(out, 'glass', cuts, plan(12, 0), plan(12, 4.45), dark, 'out');
    // The deck runs on to the underside of the lower tier.
    const inner = (t) => {
      const [x, , z] = seat(angleAt(t), 0, 10);
      return [x, 4.9, z];
    };
    band(out, 'concrete', cuts, inner, plan(22, 4.95), concrete, 'up');
    floors(out, level);
  }
  for (let k = 0; k < 8; k++) stair(out, (k + 0.25) / 8, level);
}

function floors(out, level) {
  const { ring: cuts } = details[level];
  // Over the open deck the lowest floor is seen from below, the others dimly through the sheets.
  if (level === 1) band(out, 'concrete', cuts, plan(24, 10), plan(11, 10), concrete, 'down');
  for (const y of [[], [], [10, 20], [10, 20]][level]) {
    slab(
      out,
      'concrete',
      level === 2 ? details[1].ring : cuts,
      plan(24, y),
      plan(11, y),
      0.3,
      concrete,
      ['in'],
    );
  }
  const frames = level === 1 ? 39 : 78;
  for (let i = 0; i < frames; i++) {
    const t = i / frames;
    const [foot, head] = [
      outer(t, level === 1 ? 4.95 : 0, 12),
      outer(t, level === 1 ? 10.5 : 32, level === 1 ? 10.7 : 8),
    ];
    if (level === 1) {
      ribbon(out, 'concrete', foot, head, 1, concrete, away(foot));
      continue;
    }
    strut(out, 'concrete', foot, head, 0.64, 0.72, concrete);
    if (level === 3)
      for (const y of [5, 10])
        strut(out, 'concrete', outer(t, y, 11), outer(t, y, 26), 0.48, 0.8, concrete);
  }
  for (let i = 0; i < 32; i++) {
    const [x, , z] = outer(i / 32, 0, -2);
    if (level === 1) ribbon(out, 'concrete', [x, 0, z], [x, 4.5, z], 1, concrete, [x, 0, z]);
    else
      openBox(out, 'concrete', [x - 0.4, 0, z - 0.4], [x + 0.4, 4.5, z + 0.4], concrete, '-y +y');
  }
  if (level < 3) return;
  for (let i = 0; i < 129; i++) {
    const [x, , z] = outer(i / 129, 0, 11.9);
    ribbon(out, 'metal', [x, 0.2, z], [x, 4.4, z], 0.1, white, [x, 0, z]);
  }
}
function stair(out, t, level) {
  const top = outer(t, 4.9, -5);
  const o = transformed(out, Math.atan2(top[0], top[2]), top);
  const count = [1, 1, 10, 28][level];
  const across = (p, q, way) =>
    face(
      o,
      'concrete',
      [
        [-6, ...p],
        [6, ...p],
        [6, ...q],
        [-6, ...q],
      ],
      concrete,
      way,
    );
  const at = (k) => [-4.95 * k, 9.52 * k];
  for (let j = 0; j < count; j++) {
    const [p, q] = [at(j / count), at((j + 1) / count)];
    if (count === 1) across(p, q, [0, 1, 1]);
    else {
      across(p, [p[0], q[1]], [0, 1, 0]);
      across([p[0], q[1]], q, [0, 0, 1]);
    }
  }
  if (level === 0) return;
  across([-0.6, 0], [-4.95, 8.6], [0, -1, -1]);
  for (const x of [-6.1, 6.1])
    if (level === 1) ribbon(o, 'concrete', [x, -0.3, 0], [x, -4.95, 9.52], 0.6, white, [x, 0, 0]);
    else strut(o, 'concrete', [x, -0.3, 0], [x, -4.95, 9.52], 0.3, 0.6, white);
  if (level < 3) return;
  for (const x of [-5.8, 0, 5.8]) {
    rod(o, 'metal', [x, 1.07, 0], [x, -3.83, 9.52], 0.08, steel);
    for (const k of steps(4))
      rod(o, 'metal', [x, ...at(k)], [x, at(k)[0] + 1.07, at(k)[1]], 0.06, steel);
  }
}

function build(out, level) {
  pitch(out, level, { y: 0.4, apron: [39, 58.5] });
  bowl(out, level);
  skin(out, level);
  cover(out, level);
  base(out, level);
}

// Every level is closed as drawn; the strips on walls need no backs.
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, open: Object.keys(surfaces) });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
