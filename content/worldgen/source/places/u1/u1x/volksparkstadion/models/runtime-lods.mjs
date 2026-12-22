/** The Volksparkstadion's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  between,
  chairRows,
  cloth,
  face,
  openBox,
  pitch,
  ribbon,
  rod,
  shaft,
  sheet,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import { volksparkPlan } from '../../../../../../../../packages/worldgen/scripts/volkspark-plan.mjs';
import {
  anchors,
  inner,
  letters,
  outer,
  roofPoint,
  seat,
  tiers,
} from '../../../../../../../../packages/worldgen/scripts/volkspark-stadium-model.mjs';

export const surfaces = {
  membrane: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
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
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2;
const white = [0.91, 0.93, 0.91],
  steel = [0.36, 0.41, 0.42],
  concrete = [0.59, 0.61, 0.59],
  shade = [0.42, 0.45, 0.44],
  blue = [0.012, 0.055, 0.32],
  black = [0.023, 0.03, 0.037],
  glass = [0.12, 0.2, 0.23];

/** The mapped outline has eighty corners: a mast at every other one, a roof scallop between two. */
const corners = volksparkPlan.outer
  .slice(0, -1)
  .map(([x, z]) => (Math.atan2(x, z) / TAU + 1) % 1)
  .sort((a, b) => a - b);
const closed = (list) => [...list, list[0] + 1];
const mastAt = ([x, , z]) => (Math.atan2(x, z) / TAU + 1) % 1;
const eighty = closed(corners),
  forty = closed(anchors.map(mastAt).sort((a, b) => a - b));

const twenty = forty.filter((_, i) => i % 2 === 0);

const details = [
  { ring: twenty, rows: [1, 1, 1], arch: 2, along: 1 },
  { ring: forty, rows: [2, 1, 3], arch: 3, along: 1 },
  { ring: eighty, rows: [5, 2, 7], arch: 6, lining: 6, along: 1, bows: 2 },
  { ring: eighty, rows: [24, 12, 27], arch: 12, lining: 8, along: 4, bows: 8 },
];

const radial = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
/** A ring `inset` meters inside the mapped outline. */
const plan = (inset, y) => (s) => radial(s * TAU, outer(s * TAU) - inset, y);
const drop = ([x, y, z], by) => [x, y - by, z];

/** Forty barrels of membrane between the cable trusses, with steel bows under them. */
function roof(out, level) {
  const { arch, lining = arch, along, bows } = details[level];
  for (let bay = 0; bay < 40; bay++) {
    const curve =
      (t, by = 0) =>
      (u) =>
        drop(roofPoint(bay, u, t), by);
    const top = steps(along).map((t) => curve(t)),
      ceiling = steps(level === 3 ? 2 : 1).map((t) => curve(t, 0.05));
    cloth(out, 'membrane', arch, top, white);
    cloth(out, 'membrane', lining, ceiling, white, 'down');
    if (!bows) continue;
    for (const t of steps(bows, 0.004, 0.996)) {
      const wide = level === 3 ? 0.0012 : 0.002;
      band(
        out,
        'metal',
        level === 3 ? 8 : 4,
        curve(t - wide, 0.16),
        curve(t + wide, 0.16),
        steel,
        'down',
      );
    }
  }
}

/** Masts, cable trusses and the triangular brackets that hold the outer compression ring. */
function trusses(out, level) {
  const thin = [0, 0.14, 0.12, 0.09][level];
  for (const [bay, mast] of anchors.entries()) {
    const a = Math.atan2(mast[0], mast[2]),
      reach = Math.hypot(mast[0], mast[2]);
    const head = radial(a, reach, 59.5),
      back = radial(a, reach + 10, 41),
      front = radial(a, inner(a), 42);
    const next = anchors[(bay + 1) % 40];
    const along = Math.atan2(next[0], next[2]);
    const nextBack = radial(along, Math.hypot(next[0], next[2]) + 10, 41);
    if (level === 0) {
      rod(out, 'metal', [mast[0], 24, mast[2]], head, 0.7, steel);
      continue;
    }
    const column = [[0, 0.39], level === 1 ? [59.5, 0.26] : [41, 0.39]];
    shaft(out, 'metal', [mast[0], mast[2]], [0, 3, 6, 10][level], column, steel);
    if (level > 1) rod(out, 'metal', mast, head, 0.42, steel);
    rod(out, 'metal', back, nextBack, 0.56, steel);
    rod(out, 'metal', radial(a, reach, 35.3), back, 0.34, steel);
    const upper = (t) => {
      const p = between(front, head, t);
      return drop(p, 5.2 * Math.sin(Math.PI * t));
    };
    const pieces = steps([0, 2, 4, 8][level]);
    for (let j = 1; j < pieces.length; j++)
      rod(out, 'metal', upper(pieces[j - 1]), upper(pieces[j]), thin, steel);
    if (level === 1) continue;
    rod(out, 'metal', mast, back, 0.4, steel);
    rod(out, 'metal', head, back, 0.09, steel);
    // The maintenance bridge hangs under the lower cable.
    const lower = (t) => between(front, mast, t);
    strut(out, 'metal', drop(front, 0.6), drop(mast, 0.6), 0.95, 0.16, steel);
    const ties = level === 3 ? 8 : 4;
    for (let j = 1; j < ties; j++) {
      rod(out, 'metal', upper(j / ties), lower(j / ties), thin * 0.8, steel);
      if (level === 3) rod(out, 'metal', upper(j / ties), lower((j + 1) / ties), 0.05, steel);
    }
    if (level < 3) continue;
    const side = [Math.cos(a), 0, -Math.sin(a)];
    for (const edge of [-0.45, 0.45]) {
      const rail = (t) => lower(t).map((v, k) => v + side[k] * edge + (k === 1 ? 0.25 : 0));
      rod(out, 'metal', rail(0), rail(1), 0.06, steel);
    }
  }
  if (level) {
    tensionRing(out, level);
    return;
  }
  // Of the outer compression ring a flat band is left.
  band(out, 'metal', twenty, plan(-10.4, 40.85), plan(-10.4, 41.2), steel, 'out');
}

/** The inner ring with its walkway, 300 floodlights and thirty loudspeaker arrays. */
function tensionRing(out, level) {
  const cuts = [0, 40, 40, 100][level];
  const ring = (offset, y) => (s) => radial(s * TAU, inner(s * TAU) + offset, y);
  if (level === 1) {
    band(out, 'metal', cuts, ring(0.5, 39.8), ring(0.5, 40.6), steel, 'in');
    return;
  }
  slab(out, 'metal', cuts, ring(0, 40.02), ring(1.1, 40.02), 0.16, steel);
  band(out, 'metal', cuts, ring(1.15, 40.1), ring(1.15, 40.5), black, 'in');
  band(out, 'metal', cuts, ring(1.65, 40.1), ring(1.65, 40.5), black, 'out');
  const lamps = level === 3 ? 300 : 60;
  for (let i = 0; i < lamps; i++) {
    const s = i / lamps,
      way = radial(s * TAU, -1, 0);
    ribbon(
      out,
      'plastic',
      ring(1.08, 40.14)(s),
      ring(1.08, 40.46)(s),
      level === 3 ? 0.55 : 1.3,
      white,
      way,
    );
  }
  for (let i = 0; i < 30; i++) {
    const b = (i * 40) / 30;
    const p = roofPoint(Math.floor(b), b % 1, 0.38);
    const o = transformed(out, Math.atan2(p[0], p[2]), p);
    openBox(o, 'metal', [-0.48, -3.8, 0], [0.48, -1.1, 0.5], black, '+y');
    if (level === 3) rod(o, 'metal', [0, 0, 0], [0, -1.1, 0.16], 0.07, steel);
  }
  if (level < 3) return;
  for (const offset of [0, 1.1])
    for (let i = 0; i < cuts; i++) {
      const rail = ring(offset, 41.1);
      rod(out, 'metal', rail(i / cuts), rail((i + 1) / cuts), 0.07, steel);
    }
}

/** A curve along a row of seats, at the height of another row if given. */
const row =
  (tier, depth, height = depth, shift = 0) =>
  (s) => {
    const a = (s - shift) * TAU;
    const [x, , z] = seat(a, tier, depth);
    return [x, seat(a, tier, height)[1], z];
  };
/** The part of a row's depth the chairs take. */
const CHAIR = 0.75;
/** The standing terrace in the north has no chairs. */
const terrace = ([x, , z]) => z > 65 && Math.abs(x) < 37;

function bowl(out, level) {
  const share = 0.09,
    shift = level < 2 ? 0 : share / 56;
  const blocks = level < 2 ? undefined : aisles(28, level === 3 ? 3 : 2, share);
  // From afar stand and underside share their corners, so that neither comes through the other.
  const cuts = blocks?.cuts ?? details[level].ring;
  const even = blocks ? steps(level === 3 ? 84 : 44) : cuts;
  const stair = (cell) => (blocks?.isAisle(cell) ? concrete : undefined);
  for (const [tier, { rows: real }] of tiers.entries()) {
    const rows = details[level].rows[tier];
    // The skyline draws the two lower tiers as one.
    if (level === 0 && tier === 1) continue;
    const rake = (t) => row(tier, t * real, undefined, shift);
    const chairs = (j, s) =>
      tier === 0 && terrace(seat(s * TAU, 0, ((j + 0.5) * real) / rows)) ? concrete : undefined;
    if (level === 3)
      chairRows(out, {
        cuts,
        rows,
        rake,
        lift: 0.1,
        share: CHAIR,
        floor: concrete,
        aisle: stair,
        color: (_, j, s) => chairs(j, s) ?? blue.map((value) => value * (j % 2 ? 1.1 : 0.95)),
      });
    else if (level < 2 && tier === 2)
      cloth(out, 'plastic', cuts, steps(rows).map(rake), between(blue, concrete, 0.05));
    else
      for (let j = 0; j < rows; j++) {
        const tint = between(blue, concrete, level === 2 ? 0.03 + 0.07 * (j % 2) : 0.05);
        const color = (cell, s) => stair(cell) ?? chairs(j, s) ?? tint;
        const top = level === 0 && tier === 0 ? row(1, 12) : rake((j + 1) / rows);
        band(out, 'plastic', cuts, rake(j / rows), top, color, 'up');
      }
    if (tier === 0) {
      if (level)
        band(out, 'concrete', even, (s) => drop(row(0, 0)(s), 1), row(0, 0), concrete, 'in');
      continue;
    }
    // The passage behind the tier below, dark under the blue ribbon of this one.
    const below = row(tier - 1, tiers[tier - 1].rows);
    const front = row(tier, 0);
    const foot = (s) => [front(s)[0], below(s)[1], front(s)[2]];
    const ribbonFoot = (s) => drop(front(s), 0.9);
    if (level < 2) {
      band(out, 'plastic', even, below, front, between(blue, black, 0.6), 'in');
      continue;
    }
    band(out, 'concrete', even, below, foot, concrete, 'up');
    band(out, 'glass', even, foot, ribbonFoot, glass, 'in');
    band(out, 'plastic', even, ribbonFoot, front, blue, 'in');
  }
  pattern(out, level, cuts, shift);
  if (level) mouths(out, level);
  for (const a of [-Math.PI / 4, (3 * Math.PI) / 4]) {
    const o = transformed(out, a, radial(a, outer(a) - 18, 29));
    openBox(o, 'metal', [-5.35, 0, -0.3], [5.35, 6.4, 0.2], steel, level ? '' : '-x +x -y +y -z');
    ribbon(o, 'glass', [0, 0.16, -0.36], [0, 6.24, -0.36], 10.2, black, [0, 0, -1]);
    if (level > 1) for (const x of [-4, 4]) rod(o, 'metal', [x, 6.4, 0], [x, 12, 0], 0.2, steel);
  }
  if (level < 3) return;
  // Crush barriers on the standing terrace.
  for (let depth = 3; depth < 24; depth += 4)
    for (let x = -32; x < 33; x += 8) {
      const [px, y, z] = seat(Math.atan2(x, 75), 0, depth);
      rod(out, 'metal', [px - 2, y + 1.1, z], [px + 2, y + 1.1, z], 0.09, steel);
      for (const dx of [-2, 2])
        rod(out, 'metal', [px + dx, y, z], [px + dx, y + 1.1, z], 0.08, steel);
    }
}

/** White HSV in the upper west stand and the club's diamond in the lower one, row by row. */
function pattern(out, level, cuts, shift) {
  const western = cuts.filter((s) => s > 0.1 && s < 0.4);
  const close = level === 3;
  // Painted on the drawn cells themselves: a strip of one row between two values of z.
  const paint = (tier, from, to, z0, z1, color) => {
    const front = western.map(row(tier, from, from, shift)),
      back = western.map(row(tier, close ? from + CHAIR : to, to, shift));
    for (let i = 1; i < western.length; i++) {
      const [a, b] = [front[i - 1], front[i]];
      const [u, v] = [Math.min(z1, a[2]), Math.max(z0, b[2])].map(
        (z) => (a[2] - z) / (a[2] - b[2]),
      );
      if (v - u < 0.02) continue;
      const spots = [
        between(a, b, u),
        between(a, b, v),
        between(back[i - 1], back[i], v),
        between(back[i - 1], back[i], u),
      ];
      const lift = (k) => (close ? 0.14 + (k > 1 ? 0.04 : 0) : level ? 0.12 : 0.5);
      const points = spots.map(([x, y, z], k) => [x - 0.03, y + lift(k), z]);
      face(out, 'plastic', points, color, [-0.5, 1, 0]);
    }
  };
  if (level === 0) {
    // The three letters as one lighter field.
    paint(2, 7, 23, -41, 49, between(blue, white, 0.3));
    return;
  }
  for (const [index, name] of [...'HSV'].entries())
    for (const [line, pixels] of letters[name].entries()) {
      const low = 7 + (6 - line) * 2.3;
      for (const run of pixels.matchAll(/1+/g)) {
        const [z0, z1] = [run.index, run.index + run[0].length].map(
          (c) => -41 + (index * 6 + c) * 5,
        );
        if (!close) paint(2, low, low + 2.3, z0, z1, white);
        else for (let j = Math.ceil(low); j < low + 2.3; j++) paint(2, j, j + 1, z0, z1, white);
      }
    }
  const pair = close ? 1 : 2;
  for (let j = 3; j < 21; j += pair) {
    const y = Math.abs((j + pair / 2 - 12.5) / 9);
    const [rim, hole, core] = [1, 0.76, 0.67].map((d) => Math.max(0, (d - y) * 14));
    if (rim > 0.3 && hole <= 0.3) paint(0, j, j + pair, -rim, rim, white);
    if (hole > 0.3) {
      paint(0, j, j + pair, -rim, -hole, white);
      paint(0, j, j + pair, hole, rim, white);
    }
    if (core > 0.3) paint(0, j, j + pair, -core, core, black);
  }
}

function mouths(out, level) {
  for (const [tier, { rows: real }] of tiers.entries())
    for (let i = 0; i < 28; i++) {
      if (level === 1 && tier > 0) continue;
      const a = (i * TAU) / 28;
      const o = transformed(out, a, seat(a, tier, Math.floor(real / 2)));
      if (level === 3) {
        openBox(o, 'concrete', [-1.2, -0.3, -0.1], [1.2, 2.55, 1.6], concrete, '-y');
        ribbon(o, 'glass', [0, 0.08, -0.14], [0, 2.33, -0.14], 2.08, black, [0, 0, -1]);
        continue;
      }
      ribbon(o, 'glass', [0, -0.3, -0.5], [0, 2.4, -0.5], 2.1, black, [0, 0, -1]);
      if (level === 2)
        ribbon(o, 'concrete', [0, 2.45, -0.55], [0, 2.45, 2.2], 2.4, concrete, [0, 1, 0]);
    }
}

const floors = [4.8, 9.6, 14.4, 19.2, 23.8];
/** Four glazed floors behind columns and braces; the raked upper tier stands free above them. */
function facade(out, level) {
  const { ring: cuts } = details[level];
  const under =
    (depth, by = 0.65) =>
    (s) =>
      drop(seat(s * TAU, 2, depth), by);
  const low = (y, depth) => (s) => [under(depth)(s)[0], y, under(depth)(s)[2]];
  // `cloth` folds both sides of the stand along one diagonal.
  cloth(out, 'concrete', cuts, [under(0), under(27, level < 2 ? 0.1 : 0.65)], shade, 'down');
  if (level > 1) band(out, 'concrete', cuts, under(27), under(27, 0), concrete, 'out');
  if (level < 2) {
    const dim = between(glass, concrete, 0.12);
    if (level === 0) {
      const tone = between(glass, concrete, 0.3);
      band(out, 'concrete', cuts, plan(5, 0), plan(5, 19.8), tone, 'out');
    } else {
      const heights = [0, ...floors.slice(1, 4).flatMap((y) => [y - 0.7, y + 0.1])];
      const stripe = (_, j) => (j % 2 ? concrete : dim);
      sheet(
        out,
        'concrete',
        cuts,
        heights.map((y) => plan(5, y)),
        stripe,
        'out',
      );
      slab(out, 'concrete', cuts, low(23.8, 13.5), plan(5, 23.8), 0.5, concrete, ['in', 'down']);
    }
    band(out, 'concrete', cuts, low(19.2, 6), plan(5, level ? 19.3 : 19.8), concrete, 'up');
  } else {
    band(out, 'glass', cuts, plan(6, 0), plan(6, 19), glass, 'out');
    for (const [k, y] of floors.entries()) {
      const inside = k < 3 ? plan(6.2, y) : k === 3 ? low(y, 6) : plan(12, y);
      const hidden = k < 3 && level === 2 ? ['in', 'down'] : ['in'];
      slab(out, 'concrete', cuts, inside, plan(5, y), 0.4, concrete, hidden);
    }
    // Over the top floor the raked stand closes the view.
    band(out, 'concrete', cuts, low(23.75, 13.5), plan(12, 23.75), shade, 'up');
  }
  if (level) frames(out, level);
  cores(out, level);
  entrance(out, level);
}

function frames(out, level) {
  const bays = level === 1 ? 40 : 80;
  for (let k = 0; k < bays; k++) {
    const s = k / bays,
      next = (k + 1) / bays;
    const way = radial(s * TAU, 1, 0);
    if (level === 1) {
      ribbon(out, 'concrete', plan(4.9, 0)(s), plan(4.9, 32.5)(s), 0.9, concrete, way);
      continue;
    }
    strut(out, 'concrete', plan(5, 0)(s), plan(5, 32.5)(s), 0.64, 0.7, concrete);
    for (const y of [...floors, 30.2])
      ribbon(
        out,
        'metal',
        plan(5.1, y - 4.6)(s),
        plan(5.1, y)(next),
        level === 3 ? 0.14 : 0.2,
        steel,
        way,
      );
    const [foot, head] = [0, 27].map((depth) => drop(seat(s * TAU, 2, depth), 1));
    if (level === 3) strut(out, 'concrete', foot, head, 0.65, 0.8, concrete);
    else ribbon(out, 'concrete', foot, head, 0.7, concrete, [0, -1, 0]);
  }
  if (level < 2) return;
  // Glazing bars.
  const bars = level === 3 ? 200 : 60;
  for (let i = 0; i < bars; i++) {
    const s = (i + 0.5) / bars;
    ribbon(
      out,
      'metal',
      plan(5.9, 0.3)(s),
      plan(5.9, 19)(s),
      level === 3 ? 0.09 : 0.14,
      white,
      radial(s * TAU, 1, 0),
    );
  }
  if (level < 3) return;
  for (const y of [1.3, 6.1, 10.9, 15.7])
    band(out, 'metal', eighty, plan(5.9, y - 0.05), plan(5.9, y + 0.05), white, 'out');
}

/** Twenty-one white stair cores, six floors of paired windows over a blue door. */
function cores(out, level) {
  for (let k = 0; k < 21; k++) {
    const a = ((k + 0.35) * TAU) / 21;
    const o = transformed(out, a, radial(a, outer(a) - 2, 0));
    const hidden = ['-x +x -y +y -z', '-y -z', '-y', '-y'][level];
    openBox(o, 'concrete', [-3.15, 0, -6], [3.15, 26.5, 0.15], white, hidden);
    if (level === 0) continue;
    const pane = (x, y0, y1, width, color) =>
      ribbon(o, 'glass', [x, y0, 0.2], [x, y1, 0.2], width, color, [0, 0, 1]);
    if (level === 1) {
      pane(0, 2.4, 23.4, 3, between(glass, white, 0.45));
      continue;
    }
    for (let j = 0; j < 6; j++)
      for (const x of [-1.1, 1.1]) {
        const y = 2 + j * 3.9;
        if (level === 2) pane(x, y, y + 1.7, 1.7, glass);
        else for (const dx of [-0.44, 0.44]) pane(x + dx, y, y + 1.7, 0.82, glass);
      }
    ribbon(o, 'glass', [0, 0, 0.24], [0, 2.4, 0.24], 2, blue, [0, 0, 1]);
  }
}

/** The east entrance: a broad flight and the club's diamond on a blue board under the roof. */
function entrance(out, level) {
  const a = -Math.PI / 2;
  const o = transformed(out, a, radial(a, outer(a) - 1, 0));
  openBox(o, 'plastic', [-3.4, 31, -0.3], [3.4, 36, 0], blue, level < 2 ? '-x +x -y +y -z' : '');
  const diamond = (w, h, z, color) =>
    face(
      o,
      'plastic',
      [
        [0, 33.5 - h, z],
        [w, 33.5, z],
        [0, 33.5 + h, z],
        [-w, 33.5, z],
      ],
      color,
      [0, 0, 1],
    );
  const layer = level < 2 ? 0.1 : 0.04;
  diamond(2.4, 2, layer, white);
  if (level) diamond(1.5, 1.25, 2 * layer, black);
  if (level === 0) return;
  const count = [0, 1, 10, 30][level];
  for (let i = 0; i < count; i++) {
    const [z0, z1] = [i, i + 1].map((k) => 1 + (9 * k) / count);
    const top = 4.8 - (4.8 * i) / count;
    if (count === 1) {
      openBox(o, 'concrete', [-8, 0, -3], [8, 4.8, 1], concrete, '-y -z +z');
      const ramp = [
        [-8, 4.8, 1],
        [8, 4.8, 1],
        [8, 0, 10],
        [-8, 0, 10],
      ];
      face(o, 'concrete', ramp, concrete, [0, 1, 1]);
      continue;
    }
    openBox(o, 'concrete', [-8, 0, i ? z0 : -3], [8, top, z1], concrete, '-y -z');
  }
}

function build(out, level) {
  pitch(out, level);
  bowl(out, level);
  facade(out, level);
  roof(out, level);
  trusses(out, level);
}

// The far levels are closed as drawn; nearer, steel is closed bars or strips on a wall.
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), {
    maxTriangles,
    open: number < 2 ? Object.keys(surfaces) : ['metal'],
  });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
