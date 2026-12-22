/** Samara Arena's four browser levels, from the mapped star outline and the sizes of its master recipe. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  corners,
  phase,
  rad,
  radiusAt,
  roof,
  round,
  seat,
  topY,
} from '../../../../../../../../packages/worldgen/scripts/samara-arena-model.mjs';
import { samaraPlan } from '../../../../../../../../packages/worldgen/scripts/samara-plan.mjs';
import {
  aisles,
  band,
  beam,
  between,
  box,
  chairRows,
  cloth,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  seats,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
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
    name: 'dark-glazing',
    roughness: 0.24,
    metallic: 0.14,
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
};

const TAU = Math.PI * 2,
  CONSOLES = 32;
const white = [0.87, 0.89, 0.88],
  steel = [0.76, 0.8, 0.79],
  concrete = [0.58, 0.61, 0.6],
  blue = [0.025, 0.28, 0.53],
  glass = [0.13, 0.26, 0.31],
  shell = [0.79, 0.82, 0.83],
  lining = [0.71, 0.75, 0.74],
  seam = [0.45, 0.5, 0.51],
  black = [0.025, 0.04, 0.047];

const details = [
  { wall: 24, bowl: 16, rows: [1, 1] },
  { split: 1, dome: 3, under: [1, 2], wall: 36, bowl: 40, rows: [2, 3] },
  { split: 2, dome: 4, under: [1, 2], wall: 64, rows: [4, 4], block: 1 },
  { split: 3, dome: 10, under: [2, 6], wall: 96, rows: [12, 10], block: 2 },
];
const rise = (p, h) => [p[0], p[1] + h, p[2]];
const at = (curve) => (s) => curve(s * TAU);
/** A level circle; the building's parts are counted from the consoles' phase. */
const circle = (r, y) => at((a) => rad(a + phase, r, y));

/** Cuts through every point and notch of the star, each edge in `split` parts. */
function starCuts(split) {
  const around = [...corners, corners[0] + TAU];
  return around.flatMap((a, i) =>
    i + 1 < around.length
      ? steps(split, a / TAU, around[i + 1] / TAU).slice(0, split)
      : [a / TAU],
  );
}

/** The shallow sphere that ends in a star: clear rim round the opening, white metal, its lining. */
function dome(out, level) {
  if (level === 0) {
    farDome(out);
    return;
  }
  const { split, dome: rows, under } = details[level];
  const cuts = starCuts(split);
  const curve = (t, lift = 0) => at((a) => roof(a, t, lift));
  const top = [...steps(rows, 3 / 32, 0.875), 1];
  // Far levels hint at the sheets between the seams by two nearly equal whites.
  const tint = (cell, row) => ((Math.floor(cell / split) + row) % 2 && level < 3 ? shell : lighter);
  const lighter = shell.map((value) => value * 1.02);
  cloth(out, 'metal', cuts, top.map((t) => curve(t)), tint, 'up');
  band(out, 'translucentRoof', cuts, curve(0), curve(3 / 32), [0.82, 0.9, 0.92], 'up');
  const below = [...steps(under[1], 3 / 32, 0.875), 1].map((t, i, all) =>
    curve(t, i === 0 || i === all.length - 1 ? -0.1 : -0.12 - 12 / under[1] ** 2 / 8),
  );
  cloth(out, 'metal', starCuts(under[0]), below, lining, 'down');
  if (level === 1) return;
  // Raised seams of the sheeting, along and across.
  const up = [0, 1, 0];
  const along = starCuts(1);
  for (const s of along.slice(1).filter((_, i) => level === 3 || i % 2))
    for (let j = 1; j < top.length; j++)
      ribbon(out, 'metal', curve(top[j - 1], 0.06)(s), curve(top[j], 0.06)(s), level === 3 ? 0.06 : 0.11, seam, up);
  const rings = level === 3 ? top.filter((_, j) => j % 2) : [top[1], top[3]];
  const fine = starCuts(level === 3 ? 2 : 1);
  for (const t of rings)
    for (let i = 1; i < fine.length; i++)
      ribbon(out, 'metal', curve(t, 0.07)(fine[i - 1]), curve(t, 0.07)(fine[i]), level === 3 ? 0.06 : 0.11, seam, up);
}

/** The dome for the skyline: a plain ring to the notches, and one triangle for every point. */
function farDome(out) {
  const notch = corners.filter((a) => radiusAt(a) < 160);
  const cuts = [...notch, notch[0] + TAU].map((a) => a / TAU);
  const ring = (r, lift = 0) => at((a) => rad(a, r, topY(r) + lift));
  const edge = (lift) => at((a) => rise(roof(a, 1), lift));
  cloth(out, 'metal', cuts, [ring(80), ring(115), edge(0)], shell, 'up');
  band(out, 'translucentRoof', cuts, ring(73.3), ring(80), [0.82, 0.9, 0.92], 'up');
  cloth(out, 'metal', cuts, [ring(80, -0.2), edge(-0.2)], lining, 'down');
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1] * TAU, cuts[i] * TAU];
    const tip = corners.map((c) => (c < a ? c + TAU : c)).find((c) => c > a && c < b && radiusAt(c) > 160);
    if (tip === undefined) continue;
    const points = [roof(a, 1), roof(b, 1), roof(tip, 1)];
    for (const side of [1, -1]) {
      let normal = normalFor(...points);
      if (normal[1] * side < 0) normal = normal.map((value) => -value);
      const plan = points.map((p) => [p[0], p[2]]);
      out.addTriangle('metal', 'palette:#ffffff', points, normal, plan, side > 0 ? shell : lining);
    }
  }
}

/** Thirty-two three-chord consoles under the dome, each on a tripod of round legs. */
function consoles(out, level) {
  for (let k = 0; k < CONSOLES; k++) {
    const a = phase + (k * TAU) / CONSOLES,
      inner = radiusAt(a, samaraPlan.roofOpening.slice(0, -1)),
      outer = radiusAt(a) - 1;
    const across = [-Math.cos(a), 0, Math.sin(a)];
    /** The chords at radius r: two under the sheeting and one below, deepest over the legs. */
    const chords = (r) => {
      const w = 2.4 + 2.8 * Math.sin((Math.PI * (r - inner)) / (outer - inner)),
        depth = 3.5 + 6.7 * Math.exp(-(((r - 135.2) / 32) ** 2)),
        p = rad(a, r, topY(r) - 0.65);
      return [
        p.map((value, i) => value + across[i] * w),
        p.map((value, i) => value - across[i] * w),
        rise(p, -depth),
      ];
    };
    const apex = chords(135.2)[2];
    const feet = [
      [145, -0.045],
      [145, 0.045],
      [124, 0],
    ].map(([r, turn]) => rad(a + turn, r, 0.3));
    if (level === 0) {
      for (const foot of feet.slice(0, 2)) ribbon(out, 'metal', foot, apex, 1.6, steel, [foot[0], 0, foot[2]]);
      continue;
    }
    for (const foot of level === 1 ? feet.slice(0, 2) : feet) {
      if (level === 1) {
        rod(out, 'metal', foot, apex, 1.2, steel);
        continue;
      }
      pipe(out, 'metal', [foot, apex], 1.08, steel, level === 3 ? 8 : 4);
      const [x, , z] = foot;
      openBox(out, 'concrete', [x - 1.6, -0.2, z - 1.6], [x + 1.6, 0.6, z + 1.6], concrete, '-y');
    }
    const reach = (n) => steps(n, inner + 0.5, outer);
    if (level === 1) {
      const [p, q, r] = [inner + 1, 135.2, outer].map((radius) => chords(radius)[2]);
      rod(out, 'metal', p, q, 1, steel);
      rod(out, 'metal', q, r, 0.8, steel);
      continue;
    }
    const line = level === 3 ? reach(6) : [inner + 0.5, 135.2, outer];
    for (const c of [0, 1, 2])
      pipe(
        out,
        'metal',
        line.map((r) => chords(r)[c]),
        c === 2 ? 0.74 : 0.52,
        steel,
        level === 3 ? 4 : 3,
      );
    const panels = reach(level === 3 ? 12 : 6);
    const brace = (p, q, size) => {
      for (const way of [1, -1])
        ribbon(out, 'metal', p, q, size * (level === 3 ? 1.1 : 1.5), steel, across.map((v) => v * way));
    };
    for (let j = 1; j < panels.length; j++) {
      const [p, q] = [chords(panels[j - 1]), chords(panels[j])];
      for (const c of [0, 1]) {
        if (level === 3 || j % 2) brace(p[2], q[c], 0.23);
        if (level === 3 || j % 2 === 0) brace(p[c], q[2], 0.2);
      }
      if (level === 3) rod(out, 'metal', p[0], q[1], 0.17, steel);
    }
    if (level < 3) continue;
    const tip = rad(a, outer, topY(outer) - 0.3);
    for (const side of [-1, 1]) rod(out, 'metal', rad(a + (side * TAU) / 64, 149.6, topY(149.6) - 0.3), tip, 0.38, steel);
    rod(out, 'metal', apex, tip, 0.48, steel);
  }
  if (level > 1) ties(out, level);
}
/** Lattice rings that tie the consoles together, and the light ring round the opening. */
function ties(out, level) {
  const parts = level === 3 ? 80 : 64;
  const ring = (r, drop) => circle(r, topY(r) - drop);
  const along = steps(parts);
  for (const r of level === 3 ? [88, 112, 140] : [100, 134]) {
    const [high, low] = [ring(r, 0.6), ring(r, 2.8)];
    if (level === 2) {
      for (let i = 1; i <= parts; i++) ribbon(out, 'metal', low(along[i - 1]), low(along[i]), 0.35, steel, [0, -1, 0]);
      continue;
    }
    pipe(out, 'metal', along.map(high), 0.23, steel, 3);
    pipe(out, 'metal', along.map(low), 0.17, steel, 3);
    for (let i = 1; i <= parts; i++)
      for (const way of [1, -1]) {
        const p = low(along[i - 1]);
        ribbon(out, 'metal', p, high(along[i]), 0.14, steel, [p[0] * way, 0, p[2] * way]);
      }
  }
  const lip = (lift) => at((a) => roof(a, 0, lift));
  if (level === 3) pipe(out, 'metal', along.map(lip(0)), 0.46, steel, 5);
  else band(out, 'metal', along, lip(-0.3), lip(0.1), steel, 'in');
  const lights = (reach, y) => circle(76.3 + reach, 56.4 + y);
  const grey = [0.38, 0.43, 0.43];
  band(out, 'metal', along, lights(-0.4, -0.06), lights(0.4, -0.06), grey, 'down');
  band(out, 'metal', along, lights(-0.4, -0.06), lights(0.4, 0.06), grey, 'up');
  const lamps = level === 3 ? 128 : 64;
  for (let i = 0; i < lamps; i++) {
    const a = phase + (i * TAU) / lamps,
      o = transformed(out, a, rad(a, 76.3, 56.4));
    const corner = (x, z) => [x, -0.1, z];
    face(
      o,
      'plastic',
      [corner(-0.36, -0.32), corner(0.36, -0.32), corner(0.36, 0.32), corner(-0.36, 0.32)],
      [0.94, 0.96, 0.84],
      [0, -1, 0],
    );
    if (level === 3) rod(out, 'metal', roof(a, 0), rad(a, 76.3, 56.4), 0.08, steel);
  }
}

/** The building under the dome: four set-back glazed floors, and a wide terrace on the second. */
function building(out, level) {
  const { wall } = details[level];
  const cuts = wall;
  const cylinder = (slot, r, low, high, color, facing = 'out') =>
    band(out, slot, cuts, circle(r, low), circle(r, high), color, facing);
  if (level < 2) {
    cylinder('glass', 118, 0, 8, glass);
    cylinder('glass', 121.8, 8.4, 14.8, glass);
    cylinder('concrete', 121.8, 14.8, 16.8, level ? between(white, glass, 0.3) : between(white, glass, 0.5));
    cylinder('glass', 121.8, 16.8, 32, glass);
  } else {
    for (const y of [0, 8.4, 16.8, 25.2]) {
      const r = y ? 121.8 : 118;
      cylinder('glass', r, y, y + 6.1, glass);
      cylinder('concrete', r + 0.2, y + 6.1, y + 6.7, white);
      if (level === 3 || y < 9)
        band(out, 'concrete', cuts, circle(r - 0.6, y + 6.7), circle(r + 0.2, y + 6.7), white, 'up');
      if (level === 3) band(out, 'concrete', cuts, circle(r, y + 6.1), circle(r + 0.2, y + 6.1), white, 'down');
      if (level === 3 && y > 9)
        band(out, 'concrete', cuts, circle(113.8, y), circle(r, y), concrete, 'down');
    }
    const bars = level === 3 ? 192 : 64;
    for (let i = 0; i < bars; i++)
      for (const y of [0, 8.4, 16.8, 25.2]) {
        const foot = circle(y ? 121.95 : 118.15, y + 0.15)(i / bars);
        ribbon(out, 'metal', foot, rise(foot, 6), level === 3 ? 0.1 : 0.2, white, [foot[0], 0, foot[2]]);
      }
  }
  // The wall's inner side, seen over the stands and through the gaps between the floors.
  band(out, 'concrete', level < 2 ? 24 : 48, circle(120.8, 8.4), circle(120.8, 31.8), concrete, 'in');
  // Terrace and its posts.
  band(out, 'concrete', cuts, circle(121.8, 8.4), circle(142, 8.4), concrete, 'up');
  cylinder('concrete', 142, level ? 7.95 : 7.4, 8.4, white);
  if (level === 0) return;
  band(out, 'concrete', level === 1 ? 32 : 64, circle(118, 7.95), circle(142, 7.95), concrete, 'down');
  for (let i = 0; i < 64; i++) {
    const s = i / 64;
    if (level === 1) {
      if (i % 2) continue;
      const post = [circle(125.4, 0)(s), circle(125.4, 25)(s)];
      ribbon(out, 'concrete', ...post, 1.1, concrete, [post[0][0], 0, post[0][2]]);
      continue;
    }
    pipe(out, 'concrete', [circle(125, 0)(s), circle(125, 25.2)(s)], 0.88, concrete, level === 3 ? 8 : 3);
    if (level < 3) continue;
    strut(out, 'concrete', circle(116, 7.7)(s), circle(141.8, 7.7)(s), 0.5, 0.7, concrete);
  }
  if (level === 1) return;
  const rail = (h) => circle(141.8, 8.4 + h);
  const posts = level === 3 ? 96 : 64;
  for (let i = 0; i < posts; i++) {
    const [p, q] = [i, i + 1].map((n) => rail(1.06)(n / posts));
    if (level === 2) ribbon(out, 'metal', p, q, 0.12, steel, [p[0], 0, p[2]]);
    else {
      rod(out, 'metal', p, q, 0.06, steel);
      rod(out, 'metal', rail(0)(i / posts), p, 0.06, steel);
    }
  }
}

/** Thirty-two broad stairs between blue side beams climb to the terrace, each under a sign. */
function stairs(out, level) {
  for (let k = 0; k < CONSOLES; k++) {
    const a = phase + ((k + 0.5) * TAU) / CONSOLES,
      o = transformed(out, a, rad(a, 148, 0));
    const foot = [0, 0.1, 14.4],
      head = [0, 8.45, -5.8];
    const up = [0, 1, 0.4];
    if (level < 2) {
      ribbon(o, 'concrete', foot, head, 4.6, concrete, up);
      if (level === 0) continue;
      for (const side of [-1, 1]) {
        const beamOf = [foot, head].map((p) => [side * 2.5, p[1] + 0.5, p[2]]);
        ribbon(o, 'plastic', ...beamOf, 1, blue, [side, 0.8, 0.3]);
      }
      board(o, level);
      continue;
    }
    const treads = level === 3 ? 20 : 0;
    strut(o, 'concrete', rise(foot, -0.3), rise(head, -0.3), 4.6, 0.3, concrete);
    for (let j = 0; j < treads; j++) {
      const [p, q] = [j, j + 1].map((n) => between(foot, head, n / treads));
      face(
        o,
        'concrete',
        [
          [-2.3, p[1], p[2]],
          [2.3, p[1], p[2]],
          [2.3, q[1], p[2]],
          [-2.3, q[1], p[2]],
        ],
        concrete,
        [0, 0, 1],
      );
      face(
        o,
        'concrete',
        [
          [-2.3, q[1], p[2]],
          [2.3, q[1], p[2]],
          [2.3, q[1], q[2]],
          [-2.3, q[1], q[2]],
        ],
        concrete,
        [0, 1, 0],
      );
    }
    for (const x of [-2.5, 2.5])
      (level === 3 ? beam : strut)(o, 'plastic', [x, 0.6, 14.4], [x, 9, -5.8], 0.2, 0.95, blue);
    for (const x of level === 3 ? [-2.35, 0, 2.35] : []) {
      const rail = (t, h) => {
        const p = between(foot, head, t);
        return [x, p[1] + h, p[2]];
      };
      rod(o, 'metal', rail(0, 1.2), rail(1, 1.2), 0.06, steel);
      for (const t of [0.02, 0.5, 0.98])
        rod(o, 'metal', rail(t, 0), rail(t, 1.2), 0.06, steel);
    }
    board(o, level);
  }
}

function board(o, level) {
  openBox(o, 'plastic', [-2.9, 8.75, -6.25], [2.9, 10.2, -5.85], white, ['', '-x +x -y +y -z', '-x +x -y', ''][level]);
  // Five blue pictograms; one strip of blue stands for them further off.
  const marks = [0, 0, 1, 5][level],
    wide = level === 3 ? 0.45 : 4;
  for (let i = 0; i < marks; i++) {
    const x = (level === 3 ? -2.3 : -2) + i * 0.9;
    face(
      o,
      'plastic',
      [
        [x, 9.1, -5.8],
        [x + wide, 9.1, -5.8],
        [x + wide, 9.7, -5.8],
        [x, 9.7, -5.8],
      ],
      level === 3 ? blue : between(blue, white, 0.35),
      [0, 0, 1],
    );
  }
}

const seatRow =
  (tier, row, lift = 0) =>
  (s) =>
    rise(seat(s * TAU, tier, row), lift);
const tierRows = [29, 23];

/** The mosaic's waves: mostly white chairs high in the lower tier and across the upper, else blues. */
function chairColor(level) {
  const { rows } = details[level];
  const deep = [0.022, 0.167, 0.31];
  const lean = [0, 0.1, 0.2, 0.35][level];
  return (tier, cell, row, s) => {
    const real = ((row + 0.5) * tierRows[tier]) / rows[tier],
      a = s * TAU;
    const wave = level ? Math.sin(a * 7 + real * 0.08) * 3 + Math.sin(a * 13) * 1.5 : 0;
    const light = tier ? Math.abs(real - 10 - wave) < 3.5 : real > 14 + wave;
    const share = level ? (light ? 0.82 : 0.14) : tier ? 0.36 : 0.49;
    const dice = ((Math.imul(cell + 17, 73856093) ^ Math.imul(row + 3, 19349663)) >>> 0) % 100;
    const amount = share + ((dice < share * 100 ? 1 : 0) - share) * lean;
    return between(deep, white, amount).map((value) => value * [0.82, 0.85, 0.87, 0.87][level]);
  };
}

function bowl(out, level) {
  const { bowl: cells, rows, block } = details[level];
  const blocks = block ? aisles(CONSOLES, block, 0.13) : undefined;
  const cuts = blocks?.cuts ?? cells,
    lift = level > 1 ? 0.34 : 0;
  const color = chairColor(level);
  for (const tier of [0, 1]) {
    const real = tierRows[tier];
    const shape = {
      cuts,
      rows: rows[tier],
      rake: (t) => seatRow(tier, t * real),
      color: (cell, row, s) => color(tier, cell, row, s),
    };
    if (level < 2) seats(out, shape);
    else
      chairRows(out, { ...shape, floor: concrete, aisle: (c) => (blocks.isAisle(c) ? concrete : undefined) });
    if (level < 2) continue;
    // Soffit and back, seen past the glazing from outside.
    const under = level === 3 ? 96 : 48;
    band(out, 'concrete', under, seatRow(tier, 0, -0.7), seatRow(tier, real, -0.7), concrete, 'out');
    if (level === 3)
      band(out, 'concrete', under, seatRow(tier, real, -0.7), seatRow(tier, real, lift), concrete, 'out');
  }
  const flat = (tier, row, y) => (s) => {
    const [x, , z] = seatRow(tier, row)(s);
    return [x, y, z];
  };
  if (level) band(out, 'concrete', cuts, flat(0, 0, 0), seatRow(0, 0, lift), concrete, 'in');
  // Three hospitality storeys between the tiers: glazing behind white balconies.
  const wall = (y) => at((a) => round(a, 64.4, 87.4, 19, y));
  const ledge = (y) => at((a) => round(a, 62.7, 85.7, 19, y));
  const ring = [16, 40, 64, 96][level];
  if (level === 0) {
    band(out, 'glass', ring, seatRow(0, 29), seatRow(1, 0), between(glass, white, 0.35), 'in');
    return;
  }
  band(out, 'concrete', ring, seatRow(0, 29, lift), wall(12.35), concrete, 'up');
  for (const y of [12.7, 16.45, 20.2]) {
    band(out, 'glass', ring, wall(y), wall(y === 20.2 ? 24.3 : y + 3), glass, 'in');
    band(out, 'concrete', ring, ledge(y - 0.35), wall(y), white, 'up');
    if (level === 1) continue;
    band(out, 'concrete', ring, ledge(y - 0.7), ledge(y - 0.35), white, 'in');
    if (level === 2) continue;
    band(out, 'concrete', ring, ledge(y - 0.7), wall(y - 0.7), white, 'down');
    for (let i = 0; i < ring; i++) {
      const [p, q] = [i, i + 1].map((n) => ledge(y + 0.75)(n / ring));
      rod(out, 'metal', p, q, 0.09, white);
      const foot = round((i * TAU) / ring, 64.3, 87.3, 19, y);
      ribbon(out, 'metal', foot, rise(foot, 2.7), 0.09, white, [-foot[0], 0, -foot[2]]);
    }
  }
  stairHeads(out, level);
  for (const side of [-1, 1]) screen(out, level, side);
  if (level === 3) for (const side of [-1, 1]) for (const z of [-16, 16]) dugout(out, side, z);
}

function stairHeads(out, level) {
  for (let k = 0; k < CONSOLES; k++)
    for (const tier of [0, 1]) {
      const a = (k * TAU) / CONSOLES + 0.0128,
        o = transformed(out, a, seat(a, tier, tier ? 5 : 15));
      const z = level === 1 ? -1.6 : -1.04;
      face(
        o,
        'plastic',
        [
          [-1.12, 0.1, z],
          [1.12, 0.1, z],
          [1.12, 2.8, z],
          [-1.12, 2.8, z],
        ],
        black,
        [0, 0, -1],
      );
      if (level === 1) continue;
      openBox(o, 'concrete', [-1.35, 0, -1], [1.35, 3.1, 2.7], concrete, level === 3 ? '-y +z' : '-y +z -x +x');
      if (level === 3) openBox(o, 'plastic', [-1.32, 2.83, -1.1], [1.32, 3.12, -1], blue, '+z +y -x +x');
      if (level < 3) continue;
      const last = tierRows[tier];
      const rail = (row, h) => rise(seat(a + 0.02, tier, row), h);
      rod(out, 'metal', rail(0, 1.4), rail(last, 1.4), 0.06, steel);
      for (const t of steps(2)) rod(out, 'metal', rail(t * last, 0.3), rail(t * last, 1.4), 0.06, steel);
    }
}

function screen(out, level, side) {
  const o = transformed(out, side < 0 ? Math.PI : 0, [0, 44.4, side * 77]);
  openBox(o, 'metal', [-8.7, -0.2, -0.45], [8.7, 9.2, 0.15], steel, level === 1 ? '-x +x -y +y' : '');
  face(
    o,
    'plastic',
    [
      [-8.45, 0.05, -0.51],
      [8.45, 0.05, -0.51],
      [8.45, 8.9, -0.51],
      [-8.45, 8.9, -0.51],
    ],
    black,
    [0, 0, -1],
  );
  for (const x of level > 1 ? [-7, 7] : []) rod(o, 'metal', [x, 9, 0], [x, 14, 0], 0.24, steel);
}

/** A team shelter: a row of blue seats under a curved clear hood. */
function dugout(out, side, z) {
  const o = transformed(out, (side * Math.PI) / 2, [side * 36.3, 0.3, z]);
  box(o, 'plastic', [-5.3, 0.3, -0.2], [5.3, 0.8, 0.25], blue);
  const arc = (t, x) => [x, 0.9 + 1.4 * Math.sin(t), 0.6 + 1.4 * Math.cos(t)];
  for (let i = 0; i < 6; i++) {
    const [a, b] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12];
    face(o, 'glassClear', [arc(a, -5.5), arc(a, 5.5), arc(b, 5.5), arc(b, -5.5)], [0.7, 0.84, 0.87], [0, 1, 1]);
    if (i % 2 === 0) rod(o, 'metal', arc(a, -5.5), arc(a, 5.5), 0.06, steel);
  }
}

function build(out, level) {
  bowl(out, level);
  pitch(out, level);
  building(out, level);
  stairs(out, level);
  consoles(out, level);
  dome(out, level);
}

const open = ['translucentRoof', 'glassClear'];
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, open });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, open });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, open });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, open });
