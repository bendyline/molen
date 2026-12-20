/** The Allianz Arena's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  at,
  boundary,
  loop,
  outerPlan,
  skinPoint,
} from '../../../../../../../../packages/worldgen/scripts/allianz-arena-model.mjs';
import {
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  between,
  box,
  face,
  pitch,
  ribbon,
  rod,
  sheet,
  slab,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  etfe: { graph: 'etfe_film', slot: 'wall', roughness: 0.25, metallic: 0 },
  etfeClear: {
    slot: 'window',
    localRef: 'palette:#fffefc',
    name: 'transparent-etfe-roof-film',
    roughness: 0.2,
    metallic: 0,
    baseColorFactor: [1, 1, 1, 0.14],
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
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2;
const white = [0.91, 0.93, 0.91],
  concrete = [0.66, 0.68, 0.65],
  red = [0.7, 0.035, 0.04],
  gray = [0.63, 0.65, 0.65],
  dark = [0.045, 0.065, 0.075],
  fascia = [0.12, 0.18, 0.21],
  seam = [0.36, 0.4, 0.41],
  blue = [0.04, 0.12, 0.32];

const details = [
  { round: 30, bowl: 24, rows: [1, 1, 1] },
  { round: 58, bowl: 40, deck: 46, rows: [2, 2, 2], rings: [17.2, 20.5, 24] },
  { round: 58, deck: 60, rows: [7, 5, 7], rings: [17.2, 20.5, 24], chord: 2, web: 2, bar: 0.24 },
  {
    round: 116,
    deck: 120,
    rows: [11, 10, 12],
    rings: [12, 15, 17, 18.5, 20, 21.5, 23, 24],
    chord: 4,
    web: 12,
    bar: 0.18,
  },
];

/** The mapped outline, scaled about the middle of the pitch. */
const plan = (scale, y) => (s) => {
  const [x, z] = boundary(outerPlan, s * TAU);
  return [x * scale, y, z * scale];
};

/** The inflated skin: t 0 at the promenade, 12 at the edge of the roof, 24 at the opening. */
const skin =
  (t, inset = 0, drop = 0) =>
  (s) => {
    const [x, y, z] = skinPoint(s * TAU, t);
    const scale = 1 - inset / Math.hypot(x, z);
    return [x * scale, y - drop, z * scale];
  };

/** Film without print at the foot (rows 0 and 1) and over the stands (from row 17). */
const foot = 2,
  eaves = 17;
/** A point of the cushions' diagonal net, 116 round and 24 from the promenade to the opening. */
const net = (column, row, lift = 0) => {
  const p = skinPoint(((column + row * 0.56) * TAU) / 116, row);
  const way = away(p);
  return p.map((value, i) => value + way[i] * lift);
};
const away = ([x, y, z]) => {
  const reach = Math.hypot(x, z);
  return normalize([x / reach, Math.max(-0.6, (y - 27) / 10), z / reach]);
};

/** The net as flat diagonal cells, `width` columns wide between the given rows. */
function cells(out, slot, rows, width, color, { lift = 0, checker = 0 } = {}) {
  for (let j = 1; j < rows.length; j++)
    for (let a = 0; a < 116; a += width) {
      const b = a + width;
      const points = [
        net(a, rows[j - 1], lift),
        net(b, rows[j - 1], lift),
        net(b, rows[j], lift),
        net(a, rows[j], lift),
      ];
      const shade = 1 - checker * ((j + a / width) % 2);
      const tint = color.map((value) => value * shade);
      face(out, slot, points, tint, away(points[0]));
    }
}

/** An inflated cushion: four facets to its middle, or up close four round a flat crown. */
function cushion(out, level, column, row, width, height) {
  const gap = level === 3 ? 0.015 : 0;
  const corner = (u, v, lift) => net(column + u * width, row + v * height, lift);
  const square = (inset, lift) => [
    corner(inset, inset, lift),
    corner(1 - inset, inset, lift),
    corner(1 - inset, 1 - inset, lift),
    corner(inset, 1 - inset, lift),
  ];
  const rim = square(gap, 0);
  const way = away(corner(0.5, 0.5, 0));
  // A facet is lit between its own slope and the skin's, as a round cushion would be.
  const round = level === 3 ? 0.7 : 0.3;
  const light = (points) => {
    const own = normalFor(...points);
    const side = own.reduce((sum, value, i) => sum + value * way[i], 0) < 0 ? -1 : 1;
    return normalize(own.map((value, i) => value * side + way[i] * round));
  };
  if (level < 3) {
    const middle = rim[0].map((_, i) => rim.reduce((sum, p) => sum + p[i] / 4, way[i] * 0.5));
    for (let i = 0; i < 4; i++) {
      const facet = [rim[i], rim[(i + 1) % 4], middle];
      // The shaded foot of every cushion keeps the quilting readable from afar.
      const shade = i ? 1 : [0, 0.8, 0.9][level];
      const tint = white.map((value) => value * shade);
      out.addTriangle('etfe', 'palette:#ffffff', facet, light(facet), [], tint);
    }
    return;
  }
  const crown = square(0.25, 0.4);
  for (let i = 0; i < 4; i++) {
    const k = (i + 1) % 4;
    const facet = [rim[i], rim[k], crown[k], crown[i]];
    out.addQuad('etfe', 'palette:#ffffff', facet, light(facet), [], white);
  }
  out.addQuad('etfe', 'palette:#ffffff', crown, way, [], white);
}

function envelope(out, level) {
  const { round } = details[level];
  if (level === 0) {
    sheet(out, 'etfe', round, [2, 5, 8.5, 12].map(skinAt), white, 'out');
    band(out, 'etfe', round, skin(12), skin(eaves), white, 'up');
  }
  if (level === 1) {
    for (let row = foot; row < 12; row += 2)
      for (let column = 0; column < 116; column += 2) cushion(out, level, column, row, 2, 2);
    cells(out, 'etfe', [12, 14.5, eaves], 2, white, { checker: 0.06 });
  }
  if (level === 2) {
    for (let row = foot; row < 12; row++)
      for (let column = 0; column < 116; column++) cushion(out, level, column, row, 1, 1);
    cells(out, 'etfe', [12, 13, 15, eaves], 2, white, { checker: 0.06 });
  }
  if (level === 3) {
    for (let row = foot; row < eaves; row++)
      for (let column = 0; column < 116; column++) cushion(out, level, column, row, 1, 1);
    // The clamps show as gray lines between the cushions.
    cells(out, 'metal', steps(15, foot, eaves), 1, seam, { lift: -0.08 });
    for (const row of [0, 1])
      for (let column = 0; column < 116; column++) {
        const [a, b] = [net(column, row, 0.04), net(column, row + 1, 0.04)];
        ribbon(out, 'metal', a, b, 0.08, seam, away(a));
      }
    const line = (t) => skin(t, -0.04);
    for (const t of [0.02, 1, 1.98])
      band(out, 'metal', round, line(t - 0.012), line(t + 0.012), seam, 'out');
  }
  // The inside of the cushions, seen from the stands and through the opening.
  const around = [24, 44, 40, 58][level];
  const bend = skin(12, 0.5, 0.3);
  const wall = level < 2 ? [tiers[2].line(27), bend] : [skin(foot, 0.4), skin(7, 0.5), bend];
  sheet(out, 'etfe', around, wall, white, 'in');
  band(out, 'etfe', around, bend, skin(eaves, 0, level < 2 ? 0.5 : 0.15), white, 'down');
  const over = [
    [eaves, 24],
    [eaves, 24],
    [eaves, 20.5, 24],
    [eaves, 19.3, 21.6, 24],
  ][level];
  sheet(out, 'etfeClear', level === 2 ? 48 : round, over.map(skinAt), white, 'up');
  if (!level) return;
  const low = level === 3 ? [-0.1, 1, foot] : [-0.1, foot];
  sheet(out, 'etfeClear', round, low.map(skinAt), white, 'out');
}
const skinAt = (t) => skin(t);

/** Forty-eight lattice trusses with ring purlins carry the film; the opening has no edge beam. */
function roof(out, level) {
  if (!level) return;
  const { rings, chord, web, bar } = details[level];
  const below = (drop, t) => skin(t, 0, drop);
  if (level === 1) {
    // Seen from above only.
    for (let i = 0; i < 48; i++)
      ribbon(
        out,
        'metal',
        below(0.2, eaves)(i / 48),
        below(0.2, 24)(i / 48),
        0.35,
        white,
        [0, 1, 0],
      );
    for (const t of rings)
      band(out, 'metal', 48, below(0.2, t - 0.03), below(0.2, t + 0.03), white, 'up');
    return;
  }
  const upper = (s, t) => below(0.12, t)(s);
  const lower = (s, t) => below(3.6 - (2.2 * (t - 12)) / 12, t)(s);
  for (let i = 0; i < 48; i++) {
    const s = i / 48;
    const along = steps(chord, 12, 24);
    for (let k = 1; k < along.length; k++)
      for (const line of [upper, lower])
        rod(out, 'metal', line(s, along[k - 1]), line(s, along[k]), bar, white);
    const ties = steps(web, 12, 24);
    for (let k = 1; k < ties.length; k++) {
      const [a, b] = k % 2 ? [upper, lower] : [lower, upper];
      rod(out, 'metal', a(s, ties[k - 1]), b(s, ties[k]), bar, white);
    }
    rod(out, 'metal', plan(0.9, 36)(s), lower(s, 12), 0.36, white);
  }
  const around = level === 3 ? 96 : 48;
  const bars = (from, to, drop, size) => {
    for (let i = 0; i < around; i++) {
      const [a, b] = [below(drop, from)(i / around), below(drop, to)((i + 1) / around)];
      rod(out, 'metal', a, b, size, white);
    }
  };
  for (const t of rings) bars(t, t, 0.35, bar);
  if (level < 3) return;
  for (const t of [17, 19, 21]) bars(t, t + 2, 0.5, 0.09);
  for (let i = 0; i < 96; i++) {
    const lamp = transformed(out, (i * TAU) / 96, skin(23.6)(i / 96));
    box(lamp, 'metal', [-0.85, -1.7, -0.3], [0.85, -1, 0.2], gray);
  }
}

/** Three tiers on rounded rectangles: 24, 30 and 34 degrees steep, the middle one red. */
const tiers = [
  { hx: 41.5, hz: 60, r: 11, rows: 24, run: 0.81, y: 1.3, angle: 24, stairs: 32 },
  { hx: 62, hz: 79, r: 26, rows: 19, run: 0.84, y: 12.2, angle: 30, stairs: 40 },
  { hx: 80.2, hz: 97.2, r: 41, rows: 27, run: 0.78, y: 25.5, angle: 34, stairs: 40 },
].map((tier) => {
  const rise = tier.run * Math.tan((tier.angle * Math.PI) / 180);
  const height = (row) => tier.y + row * rise;
  const line = (row, y = height(row), shift = 0) => {
    const out = row * tier.run;
    const path = loop(tier.hx + out, tier.hz + out, tier.r + out * 0.69);
    return (s) => {
      const [x, z] = at(path, s - shift);
      return [x, y, z];
    };
  };
  return { ...tier, height, line };
});

function bowl(out, level) {
  for (const [k, tier] of tiers.entries()) {
    const { rows, height, line, stairs } = tier;
    const count = details[level].rows[k];
    const share = 0.15;
    const shift = level < 2 ? 0 : share / 2 / stairs;
    const { cuts, isAisle } =
      level < 2
        ? { cuts: details[level].bowl }
        : aisles(stairs, level === 3 && k === 0 ? 2 : 1, share);
    const seat = k === 1 ? red : gray;
    for (let j = 0; j < count; j++) {
      const from = (rows * j) / count,
        to = (rows * (j + 1)) / count;
      if (level < 2) {
        const tint = between(seat, concrete, 0.22);
        band(out, 'plastic', cuts, line(from, j + k ? height(from) : 0), line(to), tint, 'up');
        continue;
      }
      if (level === 2) {
        // Alternating light and dark stripes stand for the rows; the stairs are marked in red.
        const tint = between(seat, concrete, j % 2 ? 0.32 : 0.1);
        const stripe = (cell) => {
          if (!isAisle(cell)) return tint;
          return k === 1 ? concrete : between(red, concrete, 0.55);
        };
        const [low, high] = [line(from, height(from), shift), line(to, height(to), shift)];
        band(out, 'plastic', cuts, low, high, stripe, 'up');
        continue;
      }
      // Backs of the chairs towards the pitch, then the gangway behind them; red treads on stairs.
      const knee = line(from + (to - from) * 0.44, height(to), shift);
      const tone = j % 2 ? 1.06 : 0.94;
      const backs = (cell) => (isAisle(cell) ? concrete : seat.map((value) => value * tone));
      const gangway = (cell) => (isAisle(cell) ? between(red, concrete, 0.3) : concrete);
      band(out, 'plastic', cuts, line(from, height(from), shift), knee, backs, 'up');
      band(out, 'concrete', cuts, knee, line(to, height(to), shift), gangway, 'up');
    }
    const front = [cuts, cuts, stairs, 2 * stairs][level];
    if (k) {
      const below = tiers[k - 1];
      const back = below.line(below.rows);
      band(out, 'glass', front, back, line(0), fascia, 'in');
      if (level === 3)
        for (const s of steps(89, 0, 89 / 90)) {
          const [a, b] = [inwards(back(s)), inwards(line(0)(s))];
          ribbon(out, 'metal', a, b, 0.12, white, [-a[0], 0, -a[2]]);
        }
    } else if (level > 1) band(out, 'concrete', front, line(0, 0), line(0), concrete, 'in');
    if (level < 2) continue;
    const rail = (y) => line(0, tier.y + y);
    band(out, 'metal', front, rail(0.06), rail(0.24), white, 'in');
    if (level === 3)
      for (let i = 0; i < front; i++)
        rod(out, 'metal', rail(1.05)(i / front), rail(1.05)((i + 1) / front), 0.12, white);
    mouths(out, level, k);
  }
  for (const side of [-1, 1]) {
    const o = transformed(out, side > 0 ? Math.PI : 0, [0, 0, side * 68.2]);
    box(o, 'metal', [-10.9, 32.8, -0.4], [10.9, 42.2, 0.2], gray);
    const front = [
      [-10.8, 32.9],
      [10.8, 32.9],
      [10.8, 42.1],
      [-10.8, 42.1],
    ].map(([x, y]) => [x, y, 0.28]);
    face(o, 'glass', front, [0.035, 0.045, 0.07], [0, 0, 1]);
    if (level < 2) continue;
    for (const x of [-8, 8]) strut(o, 'metal', [x, 42, 0], [x, 47, 0], 0.18, 0.18, white);
    // Team shelters and the boards along the touchlines.
    box(
      out,
      'glass',
      [-40.8, 0.22, side * 12 - 5],
      [-39.5, 2.2, side * 12 + 5],
      [0.16, 0.21, 0.22],
    );
    const board = [0.1, 0.12, 0.14];
    box(out, 'glass', [side * 40 - 0.15, 0.2, -50], [side * 40 + 0.15, 0.95, 50], board);
  }
}

/** A hand in front of a glass wall, towards the pitch. */
const inwards = ([x, y, z]) => [x * 0.999, y, z * 0.999];

/** Entrances half way up each tier. */
function mouths(out, level, k) {
  const { hx, hz, r, rows, run, height } = tiers[k];
  const row = rows * 0.55,
    count = k ? 20 : 16;
  const path = loop(hx + row * run, hz + row * run, r + row * run * 0.69);
  for (let i = 0; i < count; i++) {
    const angle = ((i + 0.5) * TAU) / count;
    const [x, z] = path.ps[Math.round((angle / TAU) * 720)];
    const o = transformed(out, angle, [x, height(row), z]);
    if (level === 3) {
      box(o, 'glass', [-1.3, -0.5, -0.55], [1.3, 1.6, 0.3], dark);
      box(o, 'concrete', [-1.45, 1.6, -1], [1.45, 1.82, 0.4], white);
      continue;
    }
    const front = [
      [-1.3, 0, -0.8],
      [1.3, 0, -0.8],
      [1.3, 1.7, -0.8],
      [-1.3, 1.7, -0.8],
    ];
    face(o, 'glass', front, dark, [0, 0, -1]);
    const lintel = [
      [-1.45, 1.7, -1],
      [1.45, 1.7, -1],
      [1.45, 1.7, 1],
      [-1.45, 1.7, 1],
    ];
    face(o, 'concrete', lintel, white, [0, 1, 0]);
  }
}

/** Open floors behind the film: raking columns, a glazed gallery and the cascade stairs. */
function concourses(out, level) {
  const { deck: cuts } = details[level];
  const gallery = [0.15, 0.21, 0.23];
  if (level < 2) {
    const shade = between(gallery, concrete, 0.3);
    if (level === 0) {
      band(out, 'glass', 30, plan(0.78, 10.05), skin(foot), shade, 'out');
      return;
    }
    band(out, 'glass', cuts, plan(0.76, 10.05), plan(0.81, 17.2), shade, 'out');
    band(out, 'concrete', cuts, plan(0.81, 17.2), skin(foot), concrete, 'down');
    return;
  }
  const around = level === 3 ? 60 : 48;
  const scale = (floor) => 0.77 + floor * 0.023;
  for (const floor of [2, 3])
    slab(
      out,
      'concrete',
      around,
      plan(scale(floor) - 0.07, floor * 5.8 + 0.3),
      plan(scale(floor), floor * 5.8 + 0.3),
      0.3,
      concrete,
      ['in'],
    );
  band(out, 'glass', around, plan(0.746, 10.05), plan(0.746, 17.4), gallery, 'out');
  // What shows over the third floor's edge to someone looking up from the promenade.
  const inner = tiers[2];
  band(out, 'glass', around, inner.line(3, 17.7), inner.line(3, 23.2), gallery, 'out');
  band(out, 'concrete', around, inner.line(3, 23.2), plan(0.862, 23.2), concrete, 'down');
  // The top floor behind the upper tier, seen from above through the clear film.
  band(out, 'concrete', around, inner.line(22, 35.1), skin(7.2, 0.6), concrete, 'up');
  for (let i = 0; i < 50; i++)
    for (const floor of level === 3 ? [1, 2] : [2]) {
      const foot = plan(scale(floor) - 0.01, floor * 5.8 + 0.3)(i / 50),
        head = plan(scale(floor) + 0.015, (floor + 1) * 5.8)(i / 50);
      const start = floor === 1 ? between(foot, head, 0.7) : foot;
      strut(out, 'concrete', start, head, 0.65, 0.65, concrete);
    }
  for (let i = 0; i < 15; i++)
    for (const floor of [1, 2]) {
      const point = (u, lift = 0) =>
        plan(0.79 + floor * 0.023, (floor + u) * 5.8 + lift)((i + (u * 0.13 * 15) / TAU) / 15);
      const from = floor === 1 ? 0.72 : 0;
      const count = level === 3 ? (floor === 1 ? 4 : 12) : 1;
      const flight = steps(count, from, 1);
      for (let k = 0; k < count; k++) {
        if (level === 2) {
          strut(out, 'concrete', point(from), point(1), 2.2, 0.35, concrete);
          break;
        }
        const u = (flight[k] + flight[k + 1]) / 2;
        const o = transformed(out, ((i + (u * 0.13 * 15) / TAU) * TAU) / 15, point(u));
        box(o, 'concrete', [-0.55, -0.2, -1.1], [0.55, 0.12, 1.1], concrete);
      }
      const rail = (u, lift) => point(u, lift).map((v, axis) => (axis === 1 ? v : v * 1.0115));
      rod(out, 'metal', rail(from, 1.06), rail(1, 1.06), 0.1, red);
      if (level === 3)
        for (const u of steps(floor === 1 ? 2 : 8, from, 1))
          rod(out, 'metal', rail(u, 0), rail(u, 1.06), 0.06, red);
    }
}

/** The raised promenade on its glazed two-storey podium, and the broad south stair. */
function podium(out, level) {
  const { round, deck: cuts = round } = details[level];
  band(out, 'concrete', cuts, plan(0.74, 10.05), plan(1.055, 10.05), concrete, 'up');
  band(out, 'concrete', cuts, plan(1.055, 9.3), plan(1.055, 10.05), concrete, 'out');
  const glazing = [0.075, 0.1, 0.105];
  if (level === 0) {
    // Glass and columns as one tone; the wall leans out to the edge of the deck.
    const shade = between(glazing, concrete, 0.22);
    band(out, 'glass', cuts, plan(1.03, 0), plan(1.055, 9.3), shade, 'out');
  } else {
    band(out, 'concrete', cuts, plan(1.024, 9.3), plan(1.055, 9.3), concrete, 'down');
    band(out, 'glass', cuts, plan(1.024, 0), plan(1.024, 9.3), glazing, 'out');
    band(out, 'concrete', cuts, plan(1.0252, 4.65), plan(1.0252, 5), concrete, 'out');
    for (let i = 0; i < 72; i++) {
      const [foot, head] = [plan(1.039, 0)(i / 72), plan(1.039, 9.3)(i / 72)];
      if (level === 1) ribbon(out, 'concrete', foot, head, 1.1, concrete, [foot[0], 0, foot[2]]);
      else strut(out, 'concrete', foot, head, 0.7, 0.7, concrete);
    }
  }
  if (level > 1)
    for (let i = 0; i < 80; i++) {
      const [foot, head] = [plan(1.0255, 0)(i / 80), plan(1.0255, 9.3)(i / 80)];
      if (level === 3) strut(out, 'concrete', foot, head, 0.5, 0.5, concrete);
      else ribbon(out, 'concrete', foot, head, 0.5, concrete, [foot[0], 0, foot[2]]);
    }
  if (level === 3)
    for (let i = 0; i < 120; i++) {
      const rail = plan(1.054, 11.12);
      rod(out, 'metal', rail(i / 120), rail((i + 1) / 120), 0.1, gray);
      rod(out, 'metal', plan(1.054, 10.05)(i / 120), rail(i / 120), 0.06, gray);
    }
  stair(out, level);
}

/** A thin flight 48 m wide from the promenade's edge to the esplanade, 10 m down in 15. */
function stair(out, level) {
  const across = (points, normal) =>
    face(
      out,
      'concrete',
      [
        [-24, ...points[0]],
        [24, ...points[0]],
        [24, ...points[1]],
        [-24, ...points[1]],
      ],
      concrete,
      normal,
    );
  const [top, bottom] = [
    [9.98, 139],
    [0, 154],
  ];
  const count = [1, 1, 12, 50][level];
  for (let i = 0; i < count; i++) {
    const at = (k) => between(bottom, top, k / count);
    const [from, to] = [at(i), at(i + 1)];
    if (level < 2) {
      across([from, to], [0, 1, 1]);
      continue;
    }
    across([from, [to[0], from[1]]], [0, 0, 1]);
    across([[to[0], from[1]], to], [0, 1, 0]);
  }
  // The landing meets the rounded promenade.
  across([top, [9.98, 136]], [0, 1, 0]);
  if (!level) return;
  const under = [
    [9.5, 136],
    [9.5, 139],
    [0, 153.2],
  ];
  across([under[0], under[1]], [0, -1, 0]);
  across([under[1], under[2]], [0, -1, -1]);
  for (const x of [-24, 24])
    for (const edge of [
      [under[0], under[1], top, [9.98, 136]],
      [under[1], under[2], bottom, top],
    ])
      face(
        out,
        'concrete',
        edge.map((p) => [x, ...p]),
        concrete,
        [x, 0, 0],
      );
}

/** The name over the south entrance: strokes in a unit cell, 4 m high. */
const letters = {
  A: [3, '0,0 .5,1 1,0', '.22,.42 .78,.42'],
  l: [1.05, '.2,0 .2,1'],
  i: [1.05, '.2,0 .2,.66', '.2,.86 .2,.95'],
  a: [2.65, '.1,.5 .3,.68 .8,.68 .95,.52 .95,0', '.92,.4 .3,.4 .1,.25 .1,.1 .3,0 .9,.12'],
  n: [2.65, '.1,0 .1,.67', '.1,.48 .32,.66 .75,.66 .92,.48 .92,0'],
  z: [2.55, '.1,.65 .95,.65 .1,0 .95,0'],
  r: [2.3, '.1,0 .1,.66', '.1,.47 .35,.65 .85,.65'],
  e: [2.6, '.12,.35 .95,.35 .92,.52 .75,.68 .32,.68 .1,.48 .1,.2 .3,.02 .82,.02 .95,.15'],
};

function sign(out, level) {
  const on = (x, y) => {
    const t = ((y - 10.1) / 41.2) * 12;
    return [x, y, skinPoint(Math.atan2(x, 130), t)[2] + 0.72];
  };
  if (level === 0) {
    const ends = [
      on(-20, 34.8),
      on(0, 34.8),
      on(19, 34.8),
      on(19, 36.8),
      on(0, 36.8),
      on(-20, 36.8),
    ];
    const tint = between(white, blue, 0.6);
    for (const [a, b, c, d] of [
      [0, 1, 4, 5],
      [1, 2, 3, 4],
    ])
      face(out, 'metal', [ends[a], ends[b], ends[c], ends[d]], tint, [0, 0, 1]);
    return;
  }
  const stroke = (points) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [on(...points[i - 1]), on(...points[i])];
      if (level === 3) strut(out, 'metal', a, b, 0.25, 0.32, blue);
      else ribbon(out, 'metal', a, b, level === 1 ? 0.45 : 0.34, blue, [0, 0, 1]);
    }
  };
  let x = -20;
  for (const letter of 'Allianz@Arena') {
    if (letter === '@') {
      const middle = x + 2.2;
      const circle = steps([0, 8, 12, 24][level], 0, TAU);
      stroke(circle.map((a) => [middle + 1.83 * Math.cos(a), 35.9 + 1.83 * Math.sin(a)]));
      for (const [dx, height] of [
        [-0.9, 2.15],
        [0, 2.8],
        [0.9, 1.75],
      ])
        stroke([
          [middle + dx, 34.65],
          [middle + dx, 34.65 + height],
        ]);
      x += 4.65;
      continue;
    }
    const [width, ...paths] = letters[letter];
    for (const path of paths)
      stroke(
        path.split(' ').map((pair) => {
          const [u, v] = pair.split(',').map(Number);
          return [x + u * width, 34 + v * 4];
        }),
      );
    x += width + 0.46;
  }
}

function build(out, level) {
  pitch(out, level);
  bowl(out, level);
  envelope(out, level);
  roof(out, level);
  concourses(out, level);
  podium(out, level);
  sign(out, level);
}

// Every level is closed as drawn; the strips on walls and films need no backs.
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, open: Object.keys(surfaces) });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
