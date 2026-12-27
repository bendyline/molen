/** The Stade de France's four browser levels, modeled from the plans and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  at,
  boundary,
  glassOuterPlan,
  mastsPlan,
  openingPlan,
  outerPlan,
  pathLoop,
  rounded,
} from '../../../../../../../../packages/worldgen/scripts/stade-france-model.mjs';
import {
  aisles,
  band,
  between,
  box,
  chairRows,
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

export const surfaces = {
  seam: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.5, metallic: 0.5 },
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
  brick: { graph: 'brick', slot: 'wall', roughness: 0.92, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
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
};

const TAU = Math.PI * 2;
const white = [0.84, 0.86, 0.83],
  gray = [0.43, 0.48, 0.49],
  concrete = [0.62, 0.64, 0.6],
  dark = [0.055, 0.075, 0.085],
  seat = [0.53, 0.59, 0.58],
  glazing = [0.23, 0.29, 0.3],
  floor = [0.47, 0.5, 0.48];

const details = [
  { roof: 28, body: 24, bowl: 20, rows: [1, 1, 1] },
  { roof: 52, body: 42, bowl: 36, rows: [2, 2, 2] },
  { roof: 96, body: 72, rows: [7, 7, 7] },
  { roof: 144, body: 144, rows: [13, 24, 23] },
];

/** A mapped outline at height y, scaled about the middle of the pitch. */
const plan =
  (poly, y, scale = 1) =>
  (s) => {
    const [x, z] = boundary(poly, s * TAU);
    return [x * scale, y, z * scale];
  };
/** The suspended disc: t 0 at the glass halo, 1 at the rim, 4 m deep inside and 2.3 m at the rim. */
const disc = (t, from, to) => (s) => {
  const [a, b] = [boundary(glassOuterPlan, s * TAU), boundary(outerPlan, s * TAU)];
  return [a[0] + (b[0] - a[0]) * t, from + (to - from) * t, a[1] + (b[1] - a[1]) * t];
};
const top = (t) => disc(t, 35, 34.1),
  soffit = (t, drop = 0) => disc(t, 31 - drop, 31.8 - drop);

function roof(out, level) {
  const { roof: cuts } = details[level];
  band(out, 'seam', cuts, top(0), top(1), [0.74, 0.77, 0.75], 'up');
  band(out, 'metal', cuts, soffit(0), soffit(1), [0.63, 0.67, 0.65], 'down');
  band(out, 'metal', cuts, soffit(1), top(1), white, 'out');
  band(out, 'metal', cuts, soffit(0), top(0), white, 'in');
  const halo = plan(openingPlan, 34.5);
  band(out, 'glassClear', cuts, halo, top(0), [0.87, 0.95, 0.95], 'up');
  if (level < 2) return;
  // Dark joints run round the soffit; beams carry the glass.
  const joint = [0.28, 0.33, 0.34];
  const wide = level === 3 ? 0.0009 : 0.0016;
  for (const t of steps(level === 3 ? 10 : 4, 0.004, 0.996))
    band(out, 'metal', cuts, soffit(t - wide, 0.04), soffit(t + wide, 0.04), joint, 'down');
  const beams = level === 3 ? 120 : 60;
  const under = (p, drop) => [p[0], p[1] - drop, p[2]];
  for (let i = 0; i < beams; i++) {
    const s = i / beams;
    rod(out, 'metal', under(halo(s), 0.1), under(top(0)(s), 0.1), level === 3 ? 0.15 : 0.22, gray);
    if (level < 3) continue;
    for (const t of [0.25, 0.5, 0.75]) {
      const purlin = (u) => under(between(halo(u), top(0)(u), t), 0.2);
      rod(out, 'metal', purlin(s), purlin(s + 1 / 360), 0.12, gray);
    }
  }
  for (let i = 0; i < 108; i++) {
    const o = transformed(out, (i * TAU) / 108, plan(openingPlan, 32.4)(i / 108));
    if (level === 3) openBox(o, 'metal', [-0.65, -0.25, -0.12], [0.65, 0.3, 0.35], gray, '-z');
    const lamp = [0.93, 0.94, 0.85];
    ribbon(o, 'plastic', [-0.6, 0.025, -0.13], [0.6, 0.025, -0.13], 0.45, lamp, [0, 0, -1]);
    const hidden = level === 3 ? '' : '+y -y';
    if (i % 3 === 0) openBox(o, 'glass', [-0.45, -2.6, 0.1], [0.45, -0.5, 0.6], dark, hidden);
  }
}

/** Eighteen pointed masts, 61 m high, with their stays, and the thin hangers of the rim. */
function masts(out, level) {
  for (const [x, z] of mastsPlan) {
    const angle = Math.atan2(x, z) / TAU;
    const sides = [3, 3, 8, 14][level];
    const spire = [
      [51, 0.8],
      [53, 0.68],
      [56, 0.46],
      [59, 0.2],
      [61, 0.025],
    ];
    if (level === 0) {
      // Somewhat thicker than the mast, so that it still draws against the sky.
      shaft(
        out,
        'metal',
        [x, z],
        sides,
        [
          [34, 1.3],
          [61, 0.1],
        ],
        white,
      );
      continue;
    }
    const tip =
      level === 1
        ? [spire[0], spire.at(-1)]
        : level === 2
          ? spire.filter((_, i) => i % 2 === 0)
          : spire;
    shaft(out, 'metal', [x, z], sides, [[0, 0.8], ...tip], white);
    if (level === 3)
      for (const y of [1, 20.5, 31, 35, 49.2])
        shaft(
          out,
          'metal',
          [x, z],
          sides,
          [
            [y, 0.8],
            [y, 0.94],
            [y + 0.24, 0.94],
            [y + 0.24, 0.8],
          ].filter((_, i) => i % 3),
          gray,
        );
    const cable = [0, 0.3, 0.2, 0.15][level];
    for (const turn of [-0.065, 0.065]) {
      rod(out, 'metal', [x, 50.8, z], plan(glassOuterPlan, 35)(angle + turn / TAU), cable, gray);
      rod(out, 'metal', [x, 50.8, z], plan(outerPlan, 34.1)(angle + turn / TAU), cable, gray);
    }
    if (level > 1)
      for (const turn of [-0.13, 0.13])
        rod(
          out,
          'metal',
          [x, 49.4, z],
          plan(outerPlan, 34.2, 0.93)(angle + turn / TAU),
          cable,
          gray,
        );
  }
  if (level > 1)
    for (let i = 0; i < 54; i++) {
      const s = i / 54;
      rod(out, 'metal', plan(outerPlan, 0)(s), plan(outerPlan, 31.8)(s), 0.15, gray);
    }
}

/** The round body under the disc: glazed floors behind open galleries, 5 m wide. */
function body(out, level) {
  const { body: cuts } = details[level];
  const wall = (y, reach = 1) => plan(outerPlan, y, 0.815 * reach);
  const edge = (y) => plan(outerPlan, y, 0.85);
  const upper = tiers[2];
  // The inside face below the forecourt follows the same outline as
  // the master and returns down to the sunken field.
  if (level===3) band(out,'concrete',cuts,wall(-11),wall(0),concrete,'in');
  // The rim of the cut in the ground lies under the lowest floor.
  const floors = [0.12, 4.5, 9.5, 15, 20.5];
  if (level === 0) {
    // Dark glass and pale galleries as stripes, then the back of the upper tier.
    const tone = (_, j) => (j % 2 ? concrete : between(glazing, concrete, 0.12));
    sheet(out, 'concrete', cuts, [-0.4, 9.2, 10.4, 19.4, 21].map(edge), tone, 'out');
    const back = between(concrete, dark, 0.25);
    band(out, 'concrete', cuts, edge(21), upper.ring(23, 28), back, 'out');
    return;
  }
  if (level === 1) {
    const bay = (cell) => between(glazing, concrete, cell % 2 ? 0.28 : 0.05);
    band(out, 'glass', 72, wall(0), wall(20.4), bay, 'out');
  } else {
    band(out, 'glass', cuts, wall(0), wall(4.9), [0.14, 0.21, 0.23], 'out');
    band(out, 'glass', cuts, wall(4.9), wall(20.4), glazing, 'out');
  }
  // At the corners the upper tier reaches out over the top floor and leaves no room there.
  const radius = ([x, , z]) => Math.hypot(x, z);
  const clear = (curve, s) => radius(upper.ring(13, 0)(s)) < radius(curve(s));
  const rim = (s) => {
    const [mapped, under] = [edge(20.55)(s), upper.ring(11.4, 20.55)(s)];
    return radius(mapped) > radius(under) ? mapped : under;
  };
  for (const [k, y] of floors.entries()) {
    const inner = k === 4 ? upper.ring(11, y + 0.05) : wall(y + 0.05, k ? 0.995 : 0.9);
    const hidden = k && level > 1 ? ['in'] : ['in', 'down'];
    slab(
      out,
      'concrete',
      cuts,
      inner,
      k === 4 ? rim : edge(y + 0.05),
      k ? 0.33 : 0.7,
      concrete,
      hidden,
    );
  }
  // The raking underside of the upper tier closes the top floor; light falls in under the disc.
  band(out, 'concrete', cuts, upper.ring(9, 19.4), upper.ring(23, 27.5), concrete, 'down');
  band(out, 'concrete', cuts, upper.ring(23, 27.5), upper.ring(23, 28.15), concrete, 'out');
  if (level === 1) return;
  for (let i = 0; i < 144; i++) {
    const s = i / 144;
    const height = clear(wall(0), s) ? 21.7 : 20.4;
    if (level === 3) strut(out, 'concrete', wall(0)(s), wall(height)(s), 0.54, 0.65, concrete);
    else
      ribbon(
        out,
        'concrete',
        wall(0, 1.003)(s),
        wall(height, 1.003)(s),
        0.6,
        concrete,
        away(wall(0)(s)),
      );
  }
  for (const y of [5.1, 10.2, 15.3, 20.4])
    band(out, 'metal', cuts, wall(y - 0.3, 1.0045), wall(y + 0.3, 1.0045), gray, 'out');
  if (level < 3) return;
  const rail = edge(22.02);
  for (let i = 0; i < 120; i++) {
    if (!clear(rail, i / 120) || !clear(rail, (i + 1) / 120)) continue;
    rod(out, 'metal', rail(i / 120), rail((i + 1) / 120), 0.09, gray);
    rod(out, 'metal', edge(20.5)(i / 120), rail(i / 120), 0.07, gray);
  }
}
const away = ([x, , z]) => [x, 0, z];

/** Eighteen monumental flights between the masts, each with its gate, and the low bridges. */
function stairs(out, level) {
  const angles = mastsPlan.map(([x, z]) => Math.atan2(x, z) + TAU / 36);
  for (const a of angles) {
    const [head, foot] = [plan(outerPlan, 19.8, 0.835), plan(outerPlan, 0, 1.055)].map((f) =>
      f(a / TAU),
    );
    const [dx, dz] = [foot[0] - head[0], foot[2] - head[2]];
    const length = Math.hypot(dx, dz);
    const o = transformed(out, Math.atan2(dx, dz), [head[0], 0, head[2]]);
    flight(o, length, level);
    if (level === 0) continue;
    const gate = transformed(out, a, plan(outerPlan, 0, 1.045)(a / TAU));
    const brick = [0.48, 0.34, 0.24];
    const unseen = level === 1 ? '-y +y -z' : '-y';
    for (const x of [-7, 7])
      openBox(gate, 'brick', [x - 0.75, 0, -1.1], [x + 0.75, 5.3, 1.1], brick, unseen);
    openBox(
      gate,
      'metal',
      [-7.8, 5.1, -0.15],
      [7.8, 5.6, 0.15],
      gray,
      level < 2 ? '-x +x -y -z' : '',
    );
    if (level < 3) continue;
    for (let j = 0; j < 7; j++) {
      const x = -5.8 + j * 1.9;
      openBox(gate, 'metal', [x - 0.08, 0, 1.2], [x + 0.08, 2.5, 1.35], gray, '-y');
      openBox(gate, 'metal', [x - 0.6, 0.9, 1.24], [x + 0.6, 1.02, 1.34], gray, '-y');
    }
  }
  if (level === 0) return;
  for (let i = 0; i < 22; i++) {
    const a = ((i + 0.42) * TAU) / 22;
    const o = transformed(out, a, plan(outerPlan, 4.65, 0.86)(a / TAU));
    openBox(o, 'concrete', [-2.2, -0.4, -7], [2.2, 0, 7], concrete, level < 2 ? '-y -z' : '-z');
    if (level < 3) continue;
    for (const x of [-2.25, 2.25]) {
      rod(o, 'metal', [x, 1.04, -7], [x, 1.04, 7], 0.08, gray);
      for (const z of steps(5, -7, 7)) rod(o, 'metal', [x, 0, z], [x, 1.05, z], 0.06, gray);
    }
  }
}

function flight(o, length, level) {
  const half = 4.6;
  const on = (x, t, lift = 0) => [x, 19.8 * (1 - t) + lift, length * t];
  if (level === 0) {
    ribbon(o, 'concrete', on(0, 0), on(0, 1), 2 * half, white, [0, 1, 1]);
    return;
  }
  const across = (a, b, way) =>
    face(
      o,
      'concrete',
      [
        [-half, ...a],
        [half, ...a],
        [half, ...b],
        [-half, ...b],
      ],
      white,
      way,
    );
  const count = [0, 1, 18, 36][level];
  const line = (t) => [19.8 * (1 - t), length * t];
  for (let i = 0; i < count; i++) {
    const [high, low] = [line(i / count), line((i + 1) / count)];
    if (count === 1) {
      across(high, low, [0, 1, 1]);
      break;
    }
    across(high, [high[0], low[1]], [0, 1, 0]);
    across([high[0], low[1]], low, [0, 0, 1]);
  }
  across([19.3, 0], [0, length * 0.975], [0, -1, -1]);
  if (level === 1) {
    for (const x of [-half, half])
      ribbon(o, 'concrete', on(x, 0, -0.5), on(x, 1, -0.2), 1.1, concrete, [x, 0, 0]);
    return;
  }
  for (const x of [-4.4, 4.4])
    strut(o, 'concrete', on(x, 0, -0.45), on(x, 1, 0.02), 0.55, 1.05, concrete);
  openBox(o, 'concrete', [-4.65, 19.35, -4], [4.65, 19.8, 0], white, '+z -z');
  for (const x of [-4.65, 0, 4.65]) {
    rod(o, 'metal', on(x, 0, 1.05), on(x, 1, 1.05), level === 3 ? 0.1 : 0.16, gray);
    if (level === 3)
      for (const t of steps(8)) rod(o, 'metal', on(x, t), on(x, t, 1.05), 0.07, gray);
  }
}

/** Three pale tiers on rounded rectangles; the lowest starts 10.3 m under the forecourt. */
const tiers = [
  { hx: 46, hz: 66, r: 18, rows: 26, run: 0.82, rise: 0.35, y: -10.3, stairs: 36 },
  { hx: 69, hz: 89, r: 34, rows: 24, run: 0.82, rise: 0.49, y: 2.3, stairs: 42 },
  { hx: 91, hz: 112, r: 49, rows: 23, run: 0.79, rise: 0.55, y: 15.5, stairs: 42 },
].map((tier) => {
  const spot = (row) => {
    const depth = row * tier.run;
    return (a) => rounded(a, tier.hx + depth, tier.hz + depth, tier.r + depth * 0.65);
  };
  const line = (row, y = tier.y + row * tier.rise, shift = 0) => {
    const path = pathLoop(spot(row));
    return (s) => {
      const [x, z] = at(path, s - shift);
      return [x, y, z];
    };
  };
  /** The same curve by angle, as the mapped outlines run. */
  const ring = (row, y) => (s) => {
    const [x, z] = spot(row)(s * TAU);
    return [x, y, z];
  };
  return { ...tier, spot, line, ring };
});

function bowl(out, level) {
  for (const [k, tier] of tiers.entries()) {
    const { rows: real, line, stairs: count, spot } = tier;
    const rows = details[level].rows[k];
    const share = 0.16,
      shift = level < 2 ? 0 : share / 2 / count;
    const blocks = level < 2 ? undefined : aisles(count, k === 0 ? 2 : 1, share);
    const cuts = blocks?.cuts ?? details[level].bowl;
    const rake = (t) => line(t * real, undefined, shift);
    const stair = (cell) => (blocks?.isAisle(cell) ? concrete : undefined);
    if (level === 3)
      chairRows(out, {
        cuts,
        rows,
        rake,
        lift: 0.1,
        share: 0.5,
        floor: concrete,
        aisle: stair,
        color: (_, row) => seat.map((value) => value * (row % 2 ? 1.04 : 0.96)),
      });
    else
      for (let j = 0; j < rows; j++) {
        const row = between(seat, concrete, level === 2 ? 0.15 + 0.3 * (j % 2) : 0.35);
        const tint = (cell) => stair(cell) ?? row;
        band(out, 'plastic', cuts, rake(j / rows), rake((j + 1) / rows), tint, 'up');
      }
    const even = [cuts, cuts, count, 2 * count][level];
    if (k === 0) {
      // The floor round the grass and the low wall in front of the first row.
      const grass = (s) => line(0, -10.95)(s).map((v, i) => (i === 1 ? v : v * 0.86));
      band(out, 'concrete', even, grass, line(0, level ? -10.95 : -10.3), floor, 'up');
      if (level) band(out, 'concrete', even, line(0, -10.95), line(0), concrete, 'in');
    } else {
      const below = tiers[k - 1];
      band(out, 'glass', even, below.line(below.rows), line(0), dark, 'in');
    }
    if (level === 3)
      for (const [row, lift] of [
        [0, 1.02],
        [real, 1.02],
      ]) {
        const rail = line(row, tier.y + row * tier.rise + lift);
        for (let i = 0; i < even; i++)
          rod(out, 'metal', rail(i / even), rail((i + 1) / even), 0.09, gray);
      }
    if (level === 0) continue;
    for (let i = 0; i < 24; i++) {
      const a = ((i + 0.5) * TAU) / 24,
        row = real * 0.57;
      const [x, z] = spot(row)(a);
      const o = transformed(out, a, [x, tier.y + row * tier.rise, z]);
      if (level === 3) {
        openBox(o, 'glass', [-1.6, -0.1, -0.9], [1.6, 1.5, 0.9], dark, '-y +z');
        openBox(o, 'concrete', [-1.7, 1.5, -1], [1.7, 1.76, 0.9], white, '+z');
        continue;
      }
      ribbon(o, 'glass', [0, -0.3, -0.9], [0, 1.6, -0.9], 3.2, dark, [0, 0, -1]);
      if (level === 2) ribbon(o, 'concrete', [0, 1.6, -0.95], [0, 1.6, 1.8], 3.4, white, [0, 1, 0]);
    }
  }
  arena(out, level);
}

/** The football pitch on the floor of the sunken bowl and the two giant screens. */
function arena(out, level) {
  pitch(out, level, { y: -10.72 });
  for (const side of [-1, 1]) {
    const o = transformed(out, side < 0 ? 0 : Math.PI, [0, 0, side * 131]);
    openBox(o, 'metal', [-10.4, 22, -0.55], [10.4, 31.35, 0.4], gray, '+y');
    const front = [
      [-10, 22.4, 0.5],
      [10, 22.4, 0.5],
      [10, 31.3, 0.5],
      [-10, 31.3, 0.5],
    ];
    face(o, 'glass', front, [0.025, 0.035, 0.04], [0, 0, 1]);
    if (level < 2) continue;
    for (const x of [-10.7, 10.7]) strut(o, 'metal', [x, 14, 0], [x, 31.4, 0], 0.3, 0.3, gray);
    box(
      out,
      'glass',
      [-43.4, -10.7, side * 14 - 5],
      [-42.2, -8.9, side * 14 + 5],
      [0.2, 0.28, 0.3],
    );
  }
}

function build(out, level) {
  roof(out, level);
  masts(out, level);
  body(out, level);
  stairs(out, level);
  bowl(out, level);
}

// The far levels are closed as drawn; nearer, steel is closed bars or strips on a wall.
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), {
    maxTriangles,
    open: number < 2 ? Object.keys(surfaces) : ['metal', 'glassClear'],
  });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
