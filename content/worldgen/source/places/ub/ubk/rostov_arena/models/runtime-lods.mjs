/** The Rostov Arena's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  cross,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  angleAt,
  outer,
  roofPoint,
  rounded,
  seatPoint,
} from '../../../../../../../../packages/worldgen/scripts/rostov-arena-model.mjs';
import { rostovPlan } from '../../../../../../../../packages/worldgen/scripts/rostov-plan.mjs';
import {
  band,
  between,
  chairRows,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  sheet,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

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
const white = [0.92, 0.935, 0.92],
  // The seams, ladders and facade lights that are not drawn from afar gray the white a little.
  farWhite = [0.885, 0.9, 0.885],
  pale = [0.74, 0.76, 0.73],
  concrete = [0.53, 0.55, 0.53],
  steel = [0.61, 0.65, 0.65],
  dark = [0.03, 0.04, 0.055],
  glazing = [0.14, 0.19, 0.22],
  seam = [0.57, 0.6, 0.6],
  blue = [0.025, 0.22, 0.48],
  yellow = [0.97, 0.73, 0.025],
  stair = [0.63, 0.65, 0.63];

/**
 * Per level: cuts of one roof vault across and along, the same for its underside, cuts of the body
 * for one of the 46 roof bays, and the seats as [first row, last row, bands, open at the screens].
 */
const details = [
  {
    vault: 2,
    reach: [0, 1],
    bay: 1,
    tiers: [
      [0, 28, 1],
      [34, 61, 1],
    ],
  },
  {
    vault: 2,
    reach: [0, 0.5, 1],
    under: [2, [0, 1]],
    bay: 1,
    tiers: [
      [0, 28, 1],
      [34, 40, 1],
      [40, 58, 1, true],
      [58, 61, 1, true],
    ],
  },
  {
    vault: 4,
    reach: steps(4),
    under: [2, [0, 0.5, 1]],
    bay: 2,
    tiers: [
      [0, 28, 8],
      [34, 40, 2],
      [40, 58, 6, true],
      [58, 61, 1, true],
    ],
  },
  {
    vault: 6,
    reach: steps(8),
    under: [4, steps(4)],
    bay: 3,
    tiers: [
      [0, 9, 4],
      [9, 27, 9],
      [27, 28, 1],
      [32, 33, 1],
      [33, 34, 1],
      [34, 40, 3],
      [40, 58, 9, true],
      [58, 61, 2, true],
    ],
  },
];
const bays = 46;

const radial = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const upright = (x0, x1, y0, y1, z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
];

/** The outline of the white shell moved out by `d`, at a place `u` along the roof's 46 bays. */
const body = (d, y) => (u) => {
  const a = angleAt(u);
  return radial(a, outer(a) - 0.6 + d, y);
};
/** Cuts round the body: whole bays from afar, with every second one left out on the straights. */
const around = details.map(({ bay }, level) => {
  const all = steps(bays * bay);
  if (level) return all;
  const isCorner = (u) => Math.abs(Math.sin(2 * angleAt(u))) > 0.96;
  return all.filter((u, i) => i % 2 === 0 || isCorner(u));
});

/** Forty-six vaults of membrane between steel consoles that are stayed from a ring of masts. */
function roof(out, level) {
  const { vault, reach, under } = details[level];
  const at = (t, drop) => (u) => {
    const [x, y, z] = roofPoint(u, t);
    return [x, y - drop, z];
  };
  const top = reach.map((t) => at(t, 0));
  sheet(out, 'membrane', steps(bays * vault), top, level ? white : farWhite, 'up');
  for (let i = 0; i < bays; i++) console(out, level, i / bays);
  if (!level) return;
  catwalk(out, level);
  const [cells, along] = under;
  const lining = along.map((t) => at(t, [0, 0.3, 0.15, 0.08][level]));
  sheet(out, 'membrane', steps(bays * cells), lining, white, 'down');
  if (level < 2) return;
  // Tubes along the straight lower line of both edges.
  for (const t of [0, 1]) {
    const line = steps(level === 3 ? 92 + 46 * t : 46).map((u) => roofPoint(u, t, false));
    for (let i = 1; i < line.length; i++) rod(out, 'metal', line[i - 1], line[i], 0.36, steel);
  }
  if (level < 3) return;
  for (let i = 0; i < bays; i++)
    for (const t of steps(8)) {
      // Arched tubes under the cloth, seen from the stands only.
      const arch = steps(cells).map((k) => at(t, 0.16)((i + k) / bays));
      for (let k = 1; k < arch.length; k++)
        ribbon(out, 'metal', arch[k - 1], arch[k], 0.16, steel, [0, -1, 0]);
    }
}

function console(out, level, u) {
  const a = angleAt(u);
  const on = (t, drop = 0) => {
    const [x, y, z] = roofPoint(u, t, false);
    return [x, y - drop, z];
  };
  const [x, , z] = on(0.91);
  const tip = [x, 51.48, z];
  if (level < 2) {
    const foot = [x, 38.5, z];
    if (level) rod(out, 'metal', foot, tip, 0.6, white);
    else
      for (const side of [1, -1])
        ribbon(out, 'metal', foot, tip, 0.7, white, [Math.sin(a) * side, 0, Math.cos(a) * side]);
  } else pipe(out, 'metal', [radial(a, outer(a) - 5, 30), tip], 0.5, white, level === 3 ? 8 : 5);
  if (level < 2) return;
  // Two stays down to the console and a pair back to the edge of the roof.
  const stay = level === 2 ? 0.09 : 0.06;
  for (const t of [0.11, 0.48]) rod(out, 'metal', tip, on(t), stay, steel);
  for (const side of [-0.012, 0.012])
    rod(out, 'metal', tip, roofPoint(u + side, 0.98, false), stay, steel);
  const along = steps(level === 3 ? 8 : 3);
  for (let k = 1; k < along.length; k++) {
    const [p, q] = [along[k - 1], along[k]];
    strut(out, 'metal', on(p, 0.85), on(q, 0.85), 0.38, 0.95, white);
    if (level === 3) rod(out, 'metal', on(p, 0.4), on(q, 0.4), 0.48, white);
  }
  if (level < 3) return;
  const beside = (t, side) => {
    const [px, y, pz] = on(t);
    return [px + side * 0.43 * Math.cos(a), y + 0.12, pz - side * 0.43 * Math.sin(a)];
  };
  // The maintenance ladder in the valley between two vaults.
  for (const side of [-1, 1]) {
    ribbon(out, 'metal', beside(0.55, side), beside(0.76, side), 0.09, steel, [0, 1, 0]);
    ribbon(out, 'metal', beside(0.76, side), beside(0.97, side), 0.09, steel, [0, 1, 0]);
  }
  for (const t of steps(21, 0.55, 0.97))
    ribbon(out, 'metal', beside(t, -1), beside(t, 1), 0.07, steel, [0, 1, 0]);
}

/** A service walk with the floodlights hangs round the opening. */
function catwalk(out, level) {
  const lip = (d, y) => (u) => {
    const [x, , z] = roofPoint(u, 0, false);
    const scale = 1 + d / Math.hypot(x, z);
    return [x * scale, y, z * scale];
  };
  const cuts = steps(level === 3 ? 92 : bays);
  slab(
    out,
    'metal',
    cuts,
    lip(-0.7, 31.4),
    lip(0.9, 31.4),
    0.35,
    steel,
    level === 1 ? ['down', 'out'] : [],
  );
  if (level < 2) return;
  for (let i = 0; i < bays; i++) {
    const u = i / bays;
    for (const d of level === 3 ? [-0.65, 0.85] : [-0.65])
      rod(out, 'metal', lip(d, 31.4)(u), lip(d, 33.9)(u), [0, 0, 0.14, 0.09][level], steel);
    const o = transformed(out, angleAt(u), lip(0, 31.8)(u));
    openBox(o, 'metal', [-1.55, -0.32, -0.26], [1.55, 0.3, 0.1], dark, level === 2 ? '+y +z' : '');
    const lamps = level === 3 ? [-1.2, -0.4, 0.4, 1.2] : [0];
    const half = level === 3 ? 0.25 : 1.3;
    for (const x of lamps) {
      const lamp = upright(x - half, x + half, -0.26, 0.24, -0.32);
      face(o, 'plastic', lamp, [0.92, 0.96, 0.94], [0, 0, -1]);
    }
  }
  if (level < 3) return;
  for (let i = 1; i < cuts.length; i++)
    rod(out, 'metal', lip(-0.7, 32.5)(cuts[i - 1]), lip(-0.7, 32.5)(cuts[i]), 0.07, steel);
}

/** Places round the bowl are counted in its forty wedges of seats: a stair at every whole one. */
const seat = (row) => (s) => seatPoint((s * TAU) / 40, row);
/** The upper tier stays open this far on both sides of the two corners with a screen. */
const gap = 0.732;
const around40 = (marks) => {
  const list = [...new Set(marks.map((s) => +(((s % 40) + 40) % 40).toFixed(4)))];
  list.sort((a, b) => a - b);
  return [...list, list[0] + 40];
};
const corners = [5, 15, 25, 35];
/** Cuts of the seats: both sides of the stairs, up close of the yellow chairs beside them too. */
const wedges = details.map((_, level) => {
  // From afar only the corners need cuts, as the stands are straight along the pitch.
  if (level === 0)
    return around40(
      corners.flatMap((corner) => {
        const way = corner % 20 === 5 ? 1 : -1;
        return [-5, -2.6, -1.7, -1, -0.2].map((d) => corner + way * d);
      }),
    );
  const wedge = level < 3 ? [-0.13, 0.13] : [-0.065, 0.065, 0.13, 0.87];
  const bends = level < 3 ? [-gap, gap] : [-2.5, -1.5, -gap, -0.5, 0.5, gap, 1.5, 2.5];
  return around40([
    ...steps(39, 0, 39).flatMap((k) => wedge.map((s) => k + s)),
    ...corners.flatMap((corner) => bends.map((s) => corner + s)),
  ]);
});
/** Cuts of the walls and floors between the seats. */
const plain = details.map((_, level) =>
  level === 1 ? around40([...steps(39, 0, 39), 3.5, 16.5, 23.5, 36.5]) : wedges[level],
);

function bowl(out, level) {
  const cuts = wedges[level];
  const arc = (from, to) =>
    [...cuts, ...cuts.slice(1).map((s) => s + 40)].filter((s) => s > from - 1e-3 && s < to + 1e-3);
  const open = [arc(5 + gap, 25 - gap), arc(25 + gap, 45 - gap)];
  for (const [from, to, count, isOpen] of details[level].tiers)
    for (const places of isOpen ? open : [cuts]) rows(out, level, from, to, count, places);
  // Up the 2 m wall between the tiers, the glazed boxes over it, and the rows behind them.
  const foot = (row) => (s) => {
    const [x, , z] = seat(row)(s);
    return [x, seat(row - 1e-6)(s)[1], z];
  };
  const pane = (s) => seat(28)(s).map((value, axis) => value + (axis === 1 ? 2.5 : 0));
  const tint = [0.14, 0.2, 0.23];
  const walls = plain[level];
  if (level === 0)
    band(out, 'glass', cuts, seat(28 - 1e-6), seat(34), between(tint, pale, 0.12), 'up');
  else {
    for (const row of level === 1 ? [28] : [28, 34]) {
      band(out, 'concrete', walls, seat(row - 1e-6), foot(row), pale, 'up');
      band(out, 'concrete', walls, foot(row), seat(row), concrete, 'in');
    }
    band(out, 'glass', walls, seat(28), pane, tint, 'in');
    band(out, 'concrete', walls, seat(28), seat([0, 34, 34 - 1e-6, 32][level]), pale, 'up');
  }
  if (level === 3)
    for (const s of steps(160, 0, 39.75)) {
      const [p, q] = [seat(28)(s), pane(s)].map(([x, y, z]) => [x * 0.9985, y, z * 0.9985]);
      ribbon(out, 'metal', p, q, 0.1, white, [-p[0], 0, -p[2]]);
    }
  field(out, level, walls);
  for (const corner of [5, 25]) screen(out, level, corner);
  if (!level) return;
  for (let k = 0; k < 40; k++) for (const row of [17, 43]) mouth(out, level, k, row);
}

/** Blue seats, with yellow chairs on both sides of the stairs and along the edges of the tiers. */
function rows(out, level, from, to, count, places) {
  const isYellow = from >= 57 || from === 27 || from === 33;
  const color = (cell, row) => {
    const s = (places[cell] + places[cell + 1]) / 2;
    const way = Math.abs(s - Math.round(s));
    if (level === 0) return [0.075, 0.2, 0.34];
    if (level < 3) {
      if (way < 0.13) return between(yellow, stair, 0.5);
      const bare = level === 1 ? 0.04 : [0.02, 0.06][row % 2];
      return isYellow ? yellow : between(blue, pale, bare);
    }
    // The lowest rows of the corners have no chairs.
    if (way < 0.065 || (to <= 9 && Math.abs(Math.sin((s * TAU) / 20)) > 0.985)) return stair;
    const shade = [0.86, 0.98][row % 2] + ((row * 5 + cell * 3) % 7) * 0.01;
    return (way < 0.13 || isYellow ? yellow : blue).map((value) => value * shade);
  };
  const rake = (t) => seat(from + (to - 1e-6 - from) * t);
  if (level === 3) {
    const floor = between(between(concrete, pale, 0.5), blue, 0.3);
    chairRows(out, { cuts: places, rows: count, rake, color, floor });
    return;
  }
  for (let k = 0; k < count; k++)
    band(
      out,
      'plastic',
      places,
      rake(k / count),
      rake((k + 1) / count),
      (cell) => color(cell, k),
      'up',
    );
}

/** The marked field, the pale floor round it and the wall under the first row. */
function field(out, level, cuts) {
  const y = 0.28,
    half = [39, 57.5];
  pitch(out, level, { y, apron: half });
  const corner = (Math.atan2(...half) * 40) / TAU;
  const places = [...cuts, corner, 20 - corner, 20 + corner, 40 - corner].sort((a, b) => a - b);
  const edge = (s) => rounded((s * TAU) / 40, ...half, 0.001, y);
  const wall = (s) => [seat(0)(s)[0], level ? y : 1.1, seat(0)(s)[2]];
  band(out, 'concrete', places, edge, wall, pale, 'up');
  if (level) band(out, 'concrete', cuts, wall, seat(0), concrete, 'in');
  if (level < 3) return;
  for (let i = 1; i < cuts.length; i++) {
    const [p, q] = [cuts[i - 1], cuts[i]].map((s) =>
      seat(0)(s).map((value, axis) => value + (axis === 1 ? 1.1 : 0)),
    );
    rod(out, 'metal', p, q, 0.07, steel);
    if (i % 2) rod(out, 'metal', seat(0)(cuts[i]), q, 0.06, steel);
  }
}

/** The mouth of a stair: a pale box with yellow edges. */
function mouth(out, level, k, row) {
  if (row > 40 && (k === 5 || k === 25)) return;
  const o = transformed(out, (k * TAU) / 40, seat(row)(k));
  const front = (x0, x1, z) => upright(x0, x1, 0.1, 2.5, z);
  face(o, 'glass', front(-1.15, 1.15, -0.2), dark, [0, 0, -1]);
  if (level === 1) return;
  const hidden = level === 2 ? '-y +z -x +x' : '-y +z';
  openBox(o, 'concrete', [-1.35, 0, -0.13], [1.35, 2.6, 4], pale, hidden);
  if (level === 3)
    for (const x of [-1.32, 1.32])
      face(o, 'plastic', front(x - 0.12, x + 0.12, -0.2), yellow, [0, 0, -1]);
}

/** A 15 by 9 m screen hangs in each of two open corners of the upper tier. */
function screen(out, level, corner) {
  const [x, y, z] = seat(47)(corner);
  const o = transformed(out, (corner * TAU) / 40, [x, y + 0.5, z]);
  openBox(o, 'metal', [-7.7, 0, -0.55], [7.7, 9.4, 0.55], steel, level ? '' : '-y +z');
  face(o, 'glass', upright(-7.5, 7.5, 0.2, 9.2, level < 2 ? -0.7 : -0.6), dark, [0, 0, -1]);
  if (!level) return;
  for (const side of level > 1 ? [-6, 6] : [])
    rod(o, 'metal', [side, 9.4, 0], [side, 12, 0], 0.26, white);
  // The stands end at a floor in front of the outer wall.
  const places = [corner - gap, corner, corner + gap];
  const back = (s) => [seat(61)(s)[0], seat(40)(s)[1], seat(61)(s)[2]];
  band(out, 'concrete', places, seat(40), back, pale, 'up');
  for (const [s, way] of [
    [places[0], 1],
    [places[2], -1],
  ]) {
    const a = (s * TAU) / 40;
    const away = [way * Math.cos(a), 0, -way * Math.sin(a)];
    triangle(out, [seat(40)(s), back(s), seat(61)(s)], pale, away);
  }
}

/** The white metal shell over two open floors, a raised terrace and the entrances under it. */
function envelope(out, level) {
  const cuts = around[level];
  const eaves = [40.3, 40, 39.5, 39.5][level];
  band(out, 'metal', cuts, body(0, 19.8), body(0, eaves), level ? white : farWhite, 'out');
  const floor = (inside, y, edge) => [body(inside, y), body(edge, y)];
  band(out, 'concrete', cuts, ...floor(-3, 6, 6.5), pale, 'up');
  if (level)
    band(out, 'concrete', cuts, body(6.5, 5.55), body(6.5, 6), between(pale, concrete, 0.4), 'out');
  const back = level ? -4.15 : -3;
  band(out, 'concrete', cuts, body(back, 0), body(back, level ? 5.6 : 6), pale, 'out');
  if (level === 0) {
    // Each floor is one sloping strip that shows from the street and from the air.
    band(out, 'glass', cuts, body(-3, 6), body(0, 19.8), [0.085, 0.11, 0.13], 'out');
    for (const y of [12, 18])
      band(out, 'concrete', cuts, body(1.7, y - 0.6), body(-3, y + 0.3), pale, 'up');
    westScreen(out, level);
    return;
  }
  band(out, 'metal', cuts, body(-0.25, level === 1 ? 30 : 19.8), body(-0.25, eaves), white, 'in');
  // From afar the glass takes the shade of the floors that stand out over it.
  const tint = level === 1 ? between(glazing, dark, 0.6) : glazing;
  band(out, 'glass', cuts, body(-3, 6), body(-3, 23), tint, 'out');
  for (const y of [12, 18])
    slab(
      out,
      'concrete',
      cuts,
      ...floor(-3, y, 1.7),
      0.5,
      pale,
      level === 1 ? ['in', 'down'] : ['in'],
    );
  const wide = level === 3 ? 92 : 46 * level;
  for (let i = 0; i < wide; i++) {
    const a = (i * TAU) / wide;
    for (const y of level === 1 ? [6] : [6, 12]) {
      const head = level === 1 ? 18 : y + 5.4;
      const [p, q] = [radial(a, outer(a) - 2.6, y), radial(a, outer(a) - 2.6, head)];
      if (level === 3) strut(out, 'concrete', p, q, 0.7, 0.7, pale);
      else ribbon(out, 'concrete', p, q, 0.8, pale, [p[0], 0, p[2]]);
    }
  }
  westScreen(out, level);
  // Round columns carry the terrace; dark doors stand behind them.
  for (let i = 0; i < 460; i += level === 1 ? 16 : 8) {
    const a = (i * TAU) / 460,
      R = outer(a) - 0.6;
    const [p, q] = [radial(a, R + 3, 0), radial(a, R + 3, 5.6)];
    if (level === 3) pipe(out, 'concrete', [p, q], 0.9, pale, 8);
    else rod(out, 'concrete', p, q, level === 1 ? 1.2 : 0.9, pale);
    if (level === 1) continue;
    const o = transformed(out, a, radial(a, R - 4.15, 0));
    face(o, 'glass', upright(-1.2, 1.2, 0, 2.8, 0.12), dark, [0, 0, 1]);
  }
  if (level === 1) return;
  band(out, 'concrete', cuts, body(-4.15, 5.55), body(6.5, 5.55), concrete, 'down');
  // The back of the stands and the floor behind them, under the slit between shell and roof.
  band(out, 'concrete', cuts, body(-15.4, 18), body(-15.4, 32.6), concrete, 'out');
  band(out, 'concrete', cuts, body(-15.4, 18.1), body(-0.3, 18.1), concrete, 'up');
  const count = level === 3 ? 230 : 115;
  for (let i = 0; i < count; i++) {
    const foot = onBody(cuts, (i * TAU) / count, 0.04);
    ribbon(
      out,
      'metal',
      [foot[0], 19.8, foot[2]],
      [foot[0], eaves, foot[2]],
      level === 3 ? 0.05 : 0.09,
      seam,
      [foot[0], 0, foot[2]],
    );
  }
}

/** The point of the drawn shell in direction `a`, which runs straight from cut to cut. */
function onBody(cuts, a, d) {
  const [dx, dz] = [Math.sin(a), Math.cos(a)];
  const wall = body(d, 0);
  const side = ([x, , z]) => x * dz - z * dx;
  for (let i = 1; i < cuts.length; i++) {
    const [p, q] = [wall(cuts[i - 1]), wall(cuts[i])];
    const [from, to] = [side(p), side(q)];
    if (from <= 1e-9 && to > 1e-9 && p[0] * dx + p[2] * dz > 0)
      return between(p, q, from / (from - to));
  }
  return wall(0);
}

/** The 27 by 15 m media screen over the main entrance. */
function westScreen(out, level) {
  const o = transformed(out, TAU / 4, [116.65, 21.2, 0]);
  const far = level < 2 ? 0.25 : 0;
  openBox(o, 'metal', [-13.75, 0, -0.35], [13.75, 15.5, 0.35 + far], steel, '-z');
  face(o, 'glass', upright(-13.5, 13.5, 0.25, 15.25, 0.39 + far * 1.4), dark, [0, 0, 1]);
}

/** Leaves out the points of a line that lie within `error` meters of the simpler one. */
function thin(points, error) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dz);
  let worst = 0,
    at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, z] = [points[i][0] - a[0], points[i][1] - a[1]];
    const off = length > 0.01 ? Math.abs(x * dz - z * dx) / length : Math.hypot(x, z);
    if (off > worst) [worst, at] = [off, i];
  }
  if (worst <= error) return [a, b];
  return [...thin(points.slice(0, at + 1), error).slice(0, -1), ...thin(points.slice(at), error)];
}

/** Six mapped ramps climb 6 m to the terrace. */
function ramps(out, level) {
  for (const { outline } of rostovPlan.stands) {
    const plan = thin(outline, [3, 1, 0.25, 0.1][level]).slice(0, -1);
    const height = (p) => {
      const away = Math.hypot(...p) - outer(Math.atan2(p[0], p[1]));
      return 5.95 * (1 - Math.min(1, Math.max(0, away / 58)));
    };
    const ps = plan.map((p) => [p[0], height(p), p[1]]);
    const under = ([x, y, z]) => [x, y - 0.38, z];
    const ix = earcut(plan.flat());
    for (let i = 0; i < ix.length; i += 3) {
      const v = [ix[i], ix[i + 1], ix[i + 2]].map((k) => ps[k]);
      triangle(out, v, pale, [0, 1, 0]);
      if (level > 1) triangle(out, v.map(under), concrete, [0, -1, 0]);
    }
    if (!level) continue;
    const turn = plan.reduce((sum, p, i) => {
      const q = plan[(i + 1) % plan.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0);
    for (let i = 0; i < ps.length; i++) {
      const [p, q] = [ps[i], ps[(i + 1) % ps.length]];
      const length = Math.hypot(p[0] - q[0], p[2] - q[2]);
      if (length < 0.05 || (p[1] > 5.9 && q[1] > 5.9)) continue;
      const away = [(q[2] - p[2]) * Math.sign(turn), 0, (p[0] - q[0]) * Math.sign(turn)];
      face(out, 'concrete', [under(p), under(q), q, p], between(pale, concrete, 0.3), away);
      if (level > 1 && i % 3 === 0 && p[1] > 1)
        pipe(out, 'concrete', [[p[0], 0, p[2]], under(p)], 0.8, pale, level === 3 ? 8 : 3);
      if (level === 3 && length > 1) rail(out, p, q, length);
    }
  }
}

/** A single triangle that looks towards `facing`; corners on one line make none. */
function triangle(out, points, color, facing) {
  const [a, b, c] = points;
  const edge = (p) => p.map((value, i) => value - a[i]);
  if (Math.hypot(...cross(edge(b), edge(c))) < 0.02) return;
  let normal = normalFor(a, b, c);
  let ordered = points;
  if (normal.reduce((sum, value, i) => sum + value * facing[i], 0) < 0) {
    normal = normal.map((value) => -value);
    ordered = [a, c, b];
  }
  const uv = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  out.addTriangle('concrete', 'palette:#ffffff', ordered, normal, uv, color);
}

function rail(out, p, q, length) {
  const up = (point) => [point[0], point[1] + 1.1, point[2]];
  rod(out, 'metal', up(p), up(q), 0.07, steel);
  for (const t of steps(Math.ceil(length / 5)).slice(1)) {
    const foot = between(p, q, t);
    rod(out, 'metal', foot, up(foot), 0.06, steel);
  }
}

/** Broad flights in the middle of all four sides. */
function stairs(out, level) {
  for (const a of [0, 0.25, 0.5, 0.75].map((turn) => turn * TAU)) {
    const o = transformed(out, a, radial(a, outer(a) + 6.5, 0));
    const count = [1, 1, 11, 33][level];
    const at = (k) => [(k * 6) / count, 20.3 - (k * 19.8) / count];
    const across = (from, to, normal, color = pale) =>
      face(
        o,
        'concrete',
        [
          [-7, ...from],
          [7, ...from],
          [7, ...to],
          [-7, ...to],
        ],
        color,
        normal,
      );
    if (level < 2) across(at(0), at(1), [0, 1, 1]);
    for (let k = 0; level > 1 && k < count; k++) {
      const [from, to] = [at(k), at(k + 1)];
      across(from, [to[0], from[1]], [0, 0, 1]);
      across([to[0], from[1]], to, [0, 1, 0]);
    }
    if (!level) continue;
    across([-0.35, 20], [5.65, 0.2], [0, -1, -1], concrete);
    for (const x of [-7, 7]) {
      const side = [
        [x, -0.35, 20],
        [x, 5.65, 0.2],
        [x, 6, 0.5],
        [x, 0, 20.3],
      ];
      face(o, 'concrete', side, pale, [x, 0, 0]);
    }
    if (level === 3) for (const x of [-6.7, 0, 6.7]) rail(o, [x, 0, 20.3], [x, 6, 0.5], 20);
  }
}

function build(out, level) {
  bowl(out, level);
  roof(out, level);
  envelope(out, level);
  ramps(out, level);
  stairs(out, level);
}

// Sheets with a drawn side of their own for everywhere one can stand.
const ground = ['membrane', 'plastic', 'turf', 'concrete', 'metal'];
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, ground });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
