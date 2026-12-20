/** Khalifa International Stadium's four browser levels, from the curves and sizes of its master recipe. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  count,
  inner,
  innerFilm,
  lower,
  mix,
  net,
  tierPoint,
  trackPoint,
  upper,
} from '../../../../../../../../packages/worldgen/scripts/khalifa-stadium-model.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  beam,
  box,
  chairRows,
  cloth,
  ellipse,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  seats,
  slab,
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
    name: 'dark-glazing',
    roughness: 0.24,
    metallic: 0.14,
  },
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
};

const TAU = Math.PI * 2,
  SECTORS = 58;
const white = [0.86, 0.87, 0.83],
  lining = [0.74, 0.75, 0.7],
  steel = [0.56, 0.61, 0.61],
  concrete = [0.61, 0.58, 0.52],
  claret = [0.31, 0.025, 0.07],
  seatRed = [0.39, 0.045, 0.095],
  cream = [0.78, 0.75, 0.69],
  dark = [0.025, 0.045, 0.05],
  glazing = [0.075, 0.17, 0.18],
  brick = [0.35, 0.19, 0.12],
  track = [0.048, 0.24, 0.405];
const at = (curve) => (s) => curve(s * TAU);
const rise = (p, h) => [p[0], p[1] + h, p[2]];
const round = (r, y) => ellipse(r, r, y);

const details = [
  { roof: 28, rows: 1, wall: 18, arch: 12, bowl: 12, oval: 3, tower: 6, drum: 8 },
  { roof: 58, rows: 1, wall: 40, arch: 18, bowl: 24, oval: 6, tower: 7, drum: 10, parts: 1 },
  { roof: 116, rows: 3, wall: 116, arch: 28, oval: 10, tower: 12, drum: 20, parts: 2, step: 4.5 },
  { roof: 232, rows: 7, wall: 232, arch: 44, oval: 14, tower: 24, drum: 48, parts: 6, step: 1.8 },
];

/** The two bows of the saddle: paired tubes 94 m (east) and 66 m (west) high over a lower ring. */
function arches(out, level) {
  const { arch } = details[level];
  const every = level ? 1 : 3;
  const sides = level === 3 ? 8 : 3;
  for (const side of [1, -1]) {
    const gap = side === 1 ? 2.4 : 3.8,
      wide = side === 1 ? 0.8 : 1.1;
    const chord = (t, d) => {
      const p = upper(side * t * Math.PI);
      return [p[0] + d, p[1], p[2]];
    };
    // From afar the two tubes of a bow read as one.
    for (const d of level ? [-gap / 2, gap / 2] : [0])
      pipe(
        out,
        'metal',
        steps(arch).map((t) => chord(t, d)),
        level ? wide : 2.2,
        white,
        sides,
      );
    if (level > 1)
      pipe(
        out,
        'metal',
        steps(arch).map((t) => lower(side * t * Math.PI)),
        wide,
        white,
        sides,
      );
    const rungs = [0, 15, 29, 58][level];
    for (let i = 1; level && i < rungs; i++) {
      const rung = [chord(i / rungs, -gap / 2), chord(i / rungs, gap / 2)];
      if (level === 1) ribbon(out, 'metal', ...rung, 0.8, white, [0, 1, 0]);
      else rod(out, 'metal', ...rung, side === 1 ? 0.6 : 0.8, white);
      if (level < 3 || (i > 13 && i < 45)) continue;
      for (const d of [-gap / 2, gap / 2])
        rod(out, 'metal', chord(i / rungs, d), chord((i + 1) / rungs, -d), 0.3, white);
    }
    for (let i = every; i < 27; i += every) bowStrut(out, level, side, i);
  }
  buttresses(out, level);
}

/** A pair of cigar-shaped struts on one axis: ground to lower ring, lower ring to bow. */
function bowStrut(out, level, side, i) {
  const a = (side * i * Math.PI) / 27,
    low = lower(a),
    high = upper(a),
    ground = [low[0] * 0.92, 0, low[2] * 0.97];
  const away = [low[0], 0, low[2]],
    inwards = [-low[0], 0, -low[2]];
  if (level < 2) {
    if (level) rod(out, 'metal', low, high, 0.85, white);
    else for (const way of [away, inwards]) ribbon(out, 'metal', low, high, 1.3, white, way);
    ribbon(out, 'metal', ground, low, level ? 0.85 : 1.3, white, away);
    return;
  }
  const taper = (p, q) => {
    const waist = level === 3 ? [0, 0.17, 0.5, 0.83, 1] : [0, 0.5, 1];
    pipe(
      out,
      'metal',
      waist.map((t) => mix(p, q, t)),
      waist.map((t) => 0.4 + 0.66 * Math.sin(t * Math.PI)),
      white,
      level === 3 ? 5 : 3,
    );
  };
  taper(ground, low);
  taper(low, high);
  openBox(transformed(out, a, ground), 'concrete', [-1.4, -0.3, -1.25], [1.4, 0.6, 1.25], concrete, '-y');
  if (i === 26) return;
  const b = (side * (i + 1) * Math.PI) / 27;
  const ties = [
    [low, upper(b)],
    [lower(b), high],
  ];
  for (const [p, q] of ties) {
    if (level === 3) rod(out, 'metal', p, q, 0.11, steel);
    else ribbon(out, 'metal', p, q, 0.16, steel, away);
  }
}

/** Concrete abutments at the goal ends, where both bows and the ring come down. */
function buttresses(out, level) {
  for (const z of [-135, 135]) {
    const o = transformed(out, z > 0 ? 0 : Math.PI, [0, 0, z]);
    openBox(o, 'concrete', [-7, -0.5, -5.5], [7, 3.3, level ? 7 : 10.5], concrete, level ? '-y' : '-y -z');
    if (level === 0) continue;
    openBox(o, 'metal', [-3, 3.3, -1.8], [3, 4.8, 1.8], steel, '-y');
    for (const s of [-1, 1]) {
      beam(o, 'concrete', [s * 1.8, 3.28, 0], [s * 8.5, 0, 9.5], 3.2, 2.1, concrete);
      if (level === 1) continue;
      openBox(o, 'metal', [s * 2.4 - 0.5, 3.3, -2.1], [s * 2.4 + 0.5, 4, 2.5], steel, '-y');
      if (level === 3)
        for (const y of [-2.5, 2.5]) rod(o, 'metal', [s * 4.8, 3.3, y], [s * 4.8, 3.65, y], 0.24, steel);
    }
  }
}

/** The saddle of fabric between the lower ring and the cable ring: 58 arched panels. */
function canopy(out, level) {
  const { roof, rows } = details[level];
  const panel = (t) => (s) => {
    const p = net(s * TAU, t);
    const u = s * SECTORS - 0.5;
    return rise(p, 0.65 * Math.abs(Math.sin(Math.PI * u)) * Math.sin(Math.PI * t));
  };
  cloth(out, 'membrane', roof, steps(rows).map(panel), white, 'up');
  const sink = level === 3 ? 0.6 : 1.2,
    edge0 = level === 1 ? 0.9 : 0;
  const hang = (t) => (s) => rise(net(s * TAU, t), -sink * Math.sin(Math.PI * t) - edge0 * (1 - t));
  cloth(out, 'membrane', Math.min(roof, 58), steps([1, 1, 2, 4][level]).map(hang), lining, 'down');
  if (level === 0) return;
  if (level === 1) {
    const edge = (h) => at((a) => rise(lower(a), h));
    band(out, 'metal', roof, edge(-0.9), edge(0.05), white, 'out');
  }
  cables(out, level);
  rim(out, level);
}

/** Radial cables from the bows over the fabric to the cable ring, with hangers down to the net. */
function cables(out, level) {
  const { parts } = details[level];
  for (let i = 0; i < SECTORS; i++) {
    const a = ((i + 0.5) * TAU) / SECTORS,
      high = upper(a),
      ring = inner(a);
    const over = (t) => rise(mix(high, ring, t), -2 * Math.sin(t * Math.PI));
    if (level === 1) {
      ribbon(out, 'metal', high, ring, 0.2, steel, [0, 1, 0]);
      continue;
    }
    for (let j = 0; j < parts; j++)
      rod(out, 'metal', over(j / parts), over((j + 1) / parts), level === 3 ? 0.11 : 0.15, steel);
    // The seam between two panels, where the lower cable lies.
    const seam = steps(level === 3 ? 8 : 3).map((t) => rise(net(a, t), 0.06));
    for (let j = 1; j < seam.length; j++)
      ribbon(out, 'metal', seam[j - 1], seam[j], level === 3 ? 0.09 : 0.14, steel, [0, 1, 0]);
    if (level < 3) continue;
    rod(out, 'metal', lower(a), mix(lower(a), ring, 0.04), 0.24, white);
    for (let j = 1; j < 10; j += 2)
      for (const way of [1, -1])
        ribbon(out, 'metal', rise(net(a, j / 10), -0.2), over(j / 10), 0.05, steel, [
          way * Math.cos(a),
          0,
          -way * Math.sin(a),
        ]);
  }
}

/** Round the opening: six-cable ring, catwalk with floodlights, and the clear film at the south. */
function rim(out, level) {
  const lamp = (a) => {
    const p = rise(inner(a), -0.5);
    return transformed(out, a, [p[0] * 1.025, p[1], p[2] * 1.017]);
  };
  const groups = level === 3 ? 58 : 29;
  for (let i = 0; i < groups; i++) {
    const o = lamp((i * TAU) / groups);
    if (level === 1) {
      openBox(o, 'metal', [-1.5, -0.55, -0.4], [1.5, 0.8, 0.6], dark, '-x +x -y +z');
      continue;
    }
    for (const x of level === 3 ? [-0.8, 0, 0.8] : [0]) {
      const half = level === 3 ? 0.29 : 1.1;
      openBox(o, 'metal', [x - half, -0.55, -0.4], [x + half, 0.3, 0.4], dark, '-y');
      const z = -0.43;
      face(
        o,
        'plastic',
        [
          [x - half + 0.04, -0.5, z],
          [x + half - 0.04, -0.5, z],
          [x + half - 0.04, 0.13, z],
          [x - half + 0.04, 0.13, z],
        ],
        white,
        [0, 0, -1],
      );
    }
  }
  if (level === 1) return;
  const cuts = level === 3 ? 116 : 58;
  const path = (h, reach = 0) => (s) => {
    const [x, y, z] = inner(s * TAU);
    return [x * (1 + 0.025 * reach), y + h, z * (1 + 0.017 * reach)];
  };
  if (level === 3) pipe(out, 'metal', steps(cuts).map(path(0.05)), 0.3, steel, 4);
  else band(out, 'metal', cuts, path(-0.5), path(0.12), steel, 'in');
  band(out, 'metal', cuts, path(-0.5), path(-0.5, 1), steel, 'up');
  band(out, 'metal', cuts, path(-0.56), path(-0.56, 1), steel, 'down');
  if (level === 3) {
    pipe(out, 'metal', steps(cuts).map(path(0.42)), 0.05, steel, 3);
    for (let i = 0; i < cuts; i += 2)
      rod(out, 'metal', path(-0.5)(i / cuts), path(0.42)(i / cuts), 0.05, steel);
  }
  const south = steps(cuts / 2, 0.251, 0.749),
    film = at(innerFilm);
  band(out, 'etfeClear', south, at(inner), film, [0.85, 0.9, 0.89], 'up');
  if (level === 2) return;
  pipe(out, 'metal', south.map(film), 0.12, steel, 3);
  for (const s of south.filter((_, i) => i % 2 === 0)) rod(out, 'metal', at(inner)(s), film(s), 0.05, steel);
}

/** Blue running track round the pitch, with nine lanes and the benches beside it. */
function athletics(out, level) {
  pitch(out, level);
  const quarter = details[level].oval;
  // The straights are the two cells where the half circles part.
  const cuts = [
    ...steps(quarter, 0, 0.25),
    ...steps(quarter * 2, 0.250001, 0.75),
    ...steps(quarter, 0.750001, 1),
  ];
  const ring = (r, h) => (s) => trackPoint(s * TAU, r, 0.28 + h);
  const deck = [0.12, 0.09, 0.05, 0.03][level];
  const lanes = level === 3 ? 9 : 1;
  for (let lane = 0; lane < lanes; lane++) {
    const r = 36.5 + lane * 1.22;
    const blue = lanes === 1 ? track : lane % 2 ? [0.055, 0.26, 0.43] : [0.04, 0.22, 0.38];
    band(out, 'plastic', cuts, ring(r, deck), ring(r + 10.98 / lanes, deck), blue, 'up');
  }
  const lines = [0, 0, 3, 10][level];
  for (let i = 0; i < lines; i++) {
    const r = 36.5 + (i * 10.9) / (lines - 1),
      wide = level === 3 ? 0.07 : 0.12;
    band(out, 'plastic', cuts, ring(r, deck + 0.025), ring(r + wide, deck + 0.025), white, 'up');
  }
  if (level < 2) return;
  for (const s of [-1, 1])
    for (let j = 0; j < 10; j++)
      openBox(
        out,
        'metal',
        [s * 48.4 - 1, 0.2, -42 + j * 8.5],
        [s * 48.4 + 1, 0.9, -37 + j * 8.5],
        dark,
        '-y',
      );
}

/** Nine chairs in thirteen are claret, the others cream; a cell only leans towards one of them. */
function chairColor(level) {
  const lean = [0, 0.12, 0.3, 0.45][level];
  // Rows drawn as rows keep the shade between the chairs, so they are darker and redder.
  const [cream0, shade] = level > 1 ? [0.2, 0.87] : [0.31, 1];
  return (cell, row) => {
    const other = (cell * 5 + row * 7 + ((cell * row) % 5)) % 13 < 9 ? 0 : 1;
    const share = cream0 + (other - cream0) * lean;
    return seatRed.map((value, i) => (value + (cream[i] - value) * share) * shade);
  };
}

function bowl(out, level) {
  const lift = level > 1 ? 0.34 : 0;
  const row = (tier, n) => at((a) => rise(tierPoint(a, n, tier), lift));
  const flat = (curve, y) => (s) => [curve(s)[0], y, curve(s)[2]];
  const color = chairColor(level);
  let cuts = details[level].bowl;
  if (level < 2) {
    const tier = (upTo, high, rows) => {
      const rake = (t) => at((a) => tierPoint(a, t * upTo(a), high));
      seats(out, { cuts, rows, rake, color });
    };
    tier(() => 27, false, level ? 2 : 1);
    tier((a) => count(a, true), true, level ? 3 : 1);
  } else {
    const { step } = details[level];
    const blocks = aisles(29, level === 3 ? 3 : 1, 1 / 12);
    cuts = blocks.cuts;
    const aisle = (cell) => (blocks.isAisle(cell) ? concrete : undefined);
    chairRows(out, {
      cuts,
      rows: 27 / step,
      rake: (t) => at((a) => tierPoint(a, t * 27, false)),
      color,
      aisle,
    });
    upperTier(out, blocks, step, color, aisle);
  }
  const front = row(false, 0),
    above = row(true, 0),
    wall = (y) => ellipse(80, 114, y);
  if (level) band(out, 'concrete', cuts, flat(front, 0), front, concrete, 'in');
  // Walkway and white wall between the tiers, set back under the upper one.
  if (level === 0) {
    band(out, 'concrete', cuts, row(false, 27), above, white, 'in');
  } else {
    band(out, 'concrete', cuts, row(false, 27), wall(11.6), concrete, 'up');
    band(out, 'concrete', cuts, wall(11.6), wall(15.5), white, 'in');
    band(out, 'concrete', cuts, flat(above, 15.4), above, white, 'in');
    if (level > 1) band(out, 'concrete', cuts, wall(15.5), flat(above, 15.4), white, 'down');
  }
  // The stands' back, seen from outside over the glazing: underside of the lower tier and the wall.
  const behind = (y) => ellipse(81.2, 115.2, y),
    round0 = level > 1 ? 29 : cuts;
  band(out, 'concrete', round0, level > 1 ? ellipse(54, 94, 0) : behind(0), behind(level ? 11.2 : 17.3), concrete, 'out');
  if (level) band(out, 'concrete', round0, behind(11.2), behind(17.3), concrete, 'out');
  if (level < 2) {
    // Raking underside of the upper tier, seen from outside below the canopy, up to its last row.
    const top = at((a) => rise(tierPoint(a, count(a, true), true), level ? -0.05 : -0.2));
    band(out, 'concrete', cuts, flat(above, 15.4), top, concrete, 'out');
  } else stairHeads(out, level);
  for (const s of [-1, 1]) screen(out, level, s);
}

/** The upper tier is deepest on the long sides; its rows end in steps towards the goals. */
function upperTier(out, { cuts }, step, color, aisle) {
  const rowsIn = cuts
    .slice(1)
    .map((b, i) => Math.floor(Math.min(...[cuts[i], b].map((s) => count(s * TAU, true))) / step));
  for (let k = 0; k < Math.max(...rowsIn); k++)
    for (let from = 0; from < rowsIn.length; from++) {
      if (rowsIn[from] <= k) continue;
      let to = from;
      while (to < rowsIn.length && rowsIn[to] > k) to++;
      const first = from;
      chairRows(out, {
        cuts: cuts.slice(from, to + 1),
        rows: 1,
        rake: (t) => at((a) => tierPoint(a, (k + t) * step, true)),
        color: (cell) => color(cell + first, k),
        aisle: (cell) => aisle(cell + first),
      });
      from = to;
    }
  rowsIn.forEach((rows, i) => {
    const cell = [cuts[i], cuts[i + 1]];
    const point = (n, h) => at((a) => rise(tierPoint(a, n, true), h));
    band(out, 'concrete', cell, point(0, -0.6), point(rows * step, -0.6), concrete, 'out');
    band(out, 'concrete', cell, point(rows * step, -0.6), point(rows * step, 0.36), concrete, 'out');
  });
}

function stairHeads(out, level) {
  for (let i = 0; i < 29; i++)
    for (const high of [false, true]) {
      const a = ((i + 1 / 24) * TAU) / 29;
      const rows = Math.round(count(a, high));
      const o = transformed(out, a, tierPoint(a, Math.min(rows - 3, high ? 9 : 18), high));
      const hidden = level === 3 ? '-y +z' : '-y +z -x +x';
      openBox(o, 'concrete', [-1.2, 0, -0.2], [1.2, 2.4, 3], concrete, hidden);
      const z = -0.24;
      face(
        o,
        'plastic',
        [
          [-1, 0.35, z],
          [1, 0.35, z],
          [1, 2.2, z],
          [-1, 2.2, z],
        ],
        dark,
        [0, 0, -1],
      );
      if (level < 3) continue;
      const rail = (n, h) => rise(tierPoint(a, n, high), h);
      rod(out, 'metal', rail(0, 1.4), rail(rows, 1.4), 0.06, steel);
      for (const t of steps(3)) rod(out, 'metal', rail(t * rows, 0.3), rail(t * rows, 1.4), 0.06, steel);
    }
}

function screen(out, level, s) {
  const o = transformed(out, s > 0 ? 0 : Math.PI, [0, 22, s * 96]);
  openBox(o, 'metal', [-9, 0, -0.6], [9, 6, 0.2], dark, level ? '' : '-x +x -y +y');
  if (level < 2) return;
  const z = -0.64;
  face(
    o,
    'plastic',
    [
      [-8.65, 0.35, z],
      [8.65, 0.35, z],
      [8.65, 5.65, z],
      [-8.65, 5.65, z],
    ],
    [0.012, 0.018, 0.022],
    [0, 0, -1],
  );
  for (const x of [-7, 7]) strut(o, 'metal', [x, 0, 0], [x, -8, 0], 0.25, 0.32, steel);
}

/** The low stadium wall under the canopy: brick base, glazing that climbs to 26 m at the sides. */
function facade(out, level) {
  const { wall } = details[level];
  const top = (a) => 10 + 16 * Math.abs(Math.sin(a));
  const at0 = (reach, y) =>
    at((a) => [(118 + reach) * Math.sin(a), y ?? top(a), (125 + reach) * Math.cos(a)]);
  // The white posts 3 m apart lighten the glass from afar.
  const pane = level < 2 ? mix(glazing, white, 0.06) : glazing;
  band(out, 'metal', wall, at0(0, 0), at0(0, 5), level < 2 ? mix(brick, white, 0.05) : brick, 'out');
  band(out, 'glass', wall, at0(0, 5), at0(0), pane, 'out');
  // Its inner side shows under the canopy where the stands are low, at the goal ends.
  const back = [-2.4, -0.8, -0.3, -0.3][level];
  band(out, 'glass', [10, 20, 40, 40][level], at0(back, 0), at0(back), glazing, 'in');
  if (level === 0) return;
  for (let i = 0; i < 29; i++) {
    const a = (i * TAU) / 29,
      o = transformed(out, a, at0(0, 0)(i / 29));
    if (level > 1) openBox(o, 'metal', [-1.6, -0.2, -0.4], [1.6, 3, 0.22], white, '-y -z');
    const z = level > 1 ? 0.26 : 0.4;
    face(
      o,
      'glass',
      [
        [-1.4, 0.12, z],
        [1.4, 0.12, z],
        [1.4, 2.8, z],
        [-1.4, 2.8, z],
      ],
      glazing,
      [0, 0, 1],
    );
  }
  for (const a of [0.2, 0.8, 1.2, 1.8]) ramp(out, level, a * Math.PI);
  if (level === 1) return;
  const posts = level === 3 ? 232 : 116;
  for (let i = 0; i < posts; i++) {
    const s = i / posts,
      foot = at0(0.06, 0)(s),
      head = at0(0.06)(s);
    if (level === 3) rod(out, 'metal', foot, head, 0.13, white);
    else ribbon(out, 'metal', foot, head, 0.17, white, [foot[0], 0, foot[2]]);
    if (level < 3 || i % 4) continue;
    for (const y of [9, 15, 21])
      if (y < head[1]) {
        const [p, q] = [s, s + 1 / 232].map(at0(0.08, y));
        ribbon(out, 'metal', p, q, 0.14, white, [p[0], 0, p[2]]);
      }
  }
  // Upper concourse behind the glass, seen over its top edge.
  const inside = (s) => 9.2 + 16 * Math.abs(Math.sin(s * TAU)) > 21.5;
  for (const from of [0, 0.5]) {
    const cuts = steps(58, from, from + 0.5).filter(inside);
    slab(out, 'concrete', cuts, ellipse(108, 115, 21.5), ellipse(116, 123, 21.5), 0.4, concrete, [
      'in',
      'down',
    ]);
  }
}

/** Three inclined decks on posts outside the wall, one bank at each corner. */
function ramp(out, level, a) {
  const o = transformed(out, a, [117 * Math.sin(a), 0, 124 * Math.cos(a)]);
  for (let k = 0; k < 3; k++) {
    const y = 2.8 + k * 6.4;
    const line = (z, h) => [
      [-17, y + h, z],
      [17, y + 5.9 + h, z],
    ];
    if (level === 1) {
      strut(o, 'concrete', ...line(5, 0), 5, 0.5, concrete);
      continue;
    }
    beam(o, 'concrete', ...line(5, 0), 5, 0.45, concrete);
    for (const z of [2.6, 7.4]) {
      for (const h of level === 3 ? [0.5, 1.05] : [1.05])
        rod(o, 'metal', ...line(z, h), level === 3 ? 0.05 : 0.1, steel);
      for (let j = 0; level === 3 && j < 12; j++) {
        const foot = mix(...line(z, 0), (j + 0.5) / 12);
        rod(o, 'metal', foot, rise(foot, 1.05), 0.05, steel);
      }
    }
  }
  for (const x of [-16, 16]) {
    const head = [x, 18.6 + (x > 0 ? 5.7 : 0), 5];
    (level > 1 ? beam : strut)(o, 'concrete', [x, 0, 5], head, 0.7, 0.7, concrete);
  }
}

/** A round stair tower: glass behind stepped white discs and ribs, a claret band and a lantern. */
function tower(out, level, x, z, r, height) {
  const o = transformed(out, 0, [x, 0, z]);
  const { tower: n } = details[level];
  const ring = (slot, low, y, high, top, color, facing = 'out') =>
    band(o, slot, n, round(low, y), round(high, top), color, facing);
  const brim = r + 1.4,
    crown = height - 1.5,
    roof = height + 4.65;
  const pane = level ? glazing : mix(glazing, white, 0.07);
  ring('glass', r, 0, r, height - (level ? 4.9 : 4.6), pane);
  ring('metal', brim, height - 4.6, r * 0.76, crown, white, 'up');
  if (level === 0) {
    ring('metal', r * 0.76, crown, r * 0.73, roof, mix(claret, glazing, 0.25));
    disc(o, 'metal', n, r * 0.73, roof, white);
    return;
  }
  for (let y = 0.3; y < height - 4; y += 3.8) {
    const edge = r + 0.35;
    if (level === 1) ring('concrete', edge, y, edge, y + 0.5, white);
    else if (level === 2) {
      ring('concrete', r, y - 0.05, edge, y + 0.18, white);
      ring('concrete', edge, y + 0.18, r, y + 0.5, white, 'up');
    } else {
      ring('concrete', r, y, edge, y, white, 'down');
      ring('concrete', edge, y, edge, y + 0.35, white);
      ring('concrete', edge, y + 0.35, r, y + 0.37, white, 'up');
    }
  }
  ring('metal', r, height - 5, brim, height - (level === 1 ? 4.6 : 5), white, 'down');
  ring('metal', r * 0.76, crown, r * 0.76, height + 1.3, claret);
  ring('glass', r * 0.68, height + 1.3, r * 0.68, height + 4.4, glazing);
  disc(o, 'metal', n, r * 0.73, roof, white);
  if (level === 1) return;
  ring('metal', brim, height - 5, brim, height - 4.6, white);
  ring('metal', r * 0.76, height + 1.3, r * 0.6, height + 1.32, claret, 'up');
  ring('metal', r * 0.73, height + 4.35, r * 0.73, roof, white);
  const ribs = level === 3 ? 32 : 16;
  for (let i = 0; i < ribs; i++) {
    const foot = round(r + 0.1, 0.3)(i / ribs),
      head = round(r + 0.1, height - 5)(i / ribs);
    if (level === 3) rod(o, 'metal', foot, head, 0.14, white);
    else ribbon(o, 'metal', foot, head, 0.18, white, [foot[0], 0, foot[2]]);
  }
  for (let i = 0; level === 3 && i < 24; i++) {
    const p = round(r * 0.69, height + 1.3)(i / 24);
    rod(o, 'metal', p, rise(p, 3.1), 0.09, white);
  }
}

/** A level round plate as one flat polygon. */
function disc(out, slot, n, r, y, color) {
  const corners = steps(n).slice(0, n).map(round(r, y));
  out.addConvexPolygon(slot, 'palette:#ffffff', corners, [0, 1, 0], (p) => [p[0], p[2]], color);
}

/** The white half-round service hall on the west side, closed at its ends. */
function serviceHall(out, level) {
  const arcs = [4, 6, 10, 16][level];
  const p = (z, t) => [125 + Math.sin(t * Math.PI) * 23, 12 + Math.cos(t * Math.PI) * 10, z];
  const parts = level === 3 ? 6 : 1;
  for (let i = 0; i < parts; i++)
    for (let j = 0; j < arcs; j++) {
      const [z, Z] = [i, i + 1].map((k) => -58 + (k * 116) / parts);
      const [t, T] = [j / arcs, (j + 1) / arcs];
      const way = p(0, (t + T) / 2);
      face(out, 'metal', [p(z, t), p(Z, t), p(Z, T), p(z, T)], white, [way[0] - 125, way[1] - 12, 0]);
    }
  for (const z of [-58, 58]) {
    const arch = steps(arcs).map((t) => p(z, z > 0 ? 1 - t : t));
    out.addConvexPolygon('metal', 'palette:#ffffff', arch, [0, 0, z], (q) => [q[0], q[1]], white);
  }
  const back = [p(-58, 0), p(58, 0), p(58, 1), p(-58, 1)];
  face(out, 'metal', back, white, [-1, 0, 0]);
}

/** The 3-2-1 museum: a glass drum in five tilted rings, joined to a barrel-fronted pavilion. */
function museum(out, level) {
  const { drum } = details[level],
    r = 20.2;
  const o = transformed(out, 0, [-177, 0, 3.3]);
  band(o, 'glass', drum, round(r, 0), round(r, 34), glazing, 'out');
  if (level) band(o, 'metal', drum, round(r + 0.1, 34), round(r + 0.1, 34.7), white, 'out');
  disc(o, 'metal', drum, r + 0.1, level ? 34.7 : 34, white);
  for (let y = 4.25; level > 1 && y < 34; y += level === 3 ? 4.25 : 8.5)
    band(o, 'metal', drum, round(r + 0.14, y), round(r + 0.14, y + 0.25), steel, 'out');
  const ribs = [0, 0, 36, 72][level];
  for (let i = 0; i < ribs; i++) {
    const foot = round(r + 0.18, 0)(i / ribs);
    ribbon(o, 'metal', foot, rise(foot, 34), level === 3 ? 0.1 : 0.16, white, [foot[0], 0, foot[2]]);
  }
  for (let i = 0; i < 5; i++) {
    const tilt = (rad, h) => (s) => {
      const y = 4.5 + i * 6.6 + 3.3 * Math.sin(s * TAU + i * 1.3);
      return [rad * Math.sin(s * TAU), y + h, rad * Math.cos(s * TAU)];
    };
    const inside = r - (level === 3 ? 0.1 : 0.4);
    if (level === 0) {
      band(o, 'metal', drum, tilt(24.2, -0.6), tilt(r, 0.8), white, 'out');
      continue;
    }
    band(o, 'metal', drum, tilt(inside, 0), tilt(24.2, 0), white, 'up');
    band(o, 'metal', drum, tilt(inside, -0.28), tilt(24.2, -0.28), white, 'down');
    band(o, 'metal', drum, tilt(24.2, -0.28), tilt(24.2, 0.35), steel, 'out');
    for (let j = 0; level === 3 && j < 48; j++) {
      rod(o, 'metal', tilt(20.5, 0)(j / 48), tilt(24, 0.65)(j / 48), 0.07, white);
      rod(o, 'metal', tilt(24, 0)(j / 48), tilt(20.5, 0.65)(j / 48), 0.07, white);
    }
  }
  openBox(out, 'concrete', [-157.5, 0, -2.5], [-139, 8.5, 10], concrete, '-y -x +x');
  for (const z of level ? [-2.5, 10] : []) {
    const side = Math.sign(z),
      pane = z + side * 0.06;
    face(
      out,
      'glass',
      [
        [-157, 2, pane],
        [-147, 2, pane],
        [-147, 8.2, pane],
        [-157, 8.2, pane],
      ],
      glazing,
      [0, 0, side],
    );
    for (let x = -155; level > 1 && x < -147; x += 2.5)
      ribbon(out, 'metal', [x, 2, pane + side * 0.05], [x, 8.4, pane + side * 0.05], 0.1, white, [0, 0, side]);
  }
  pavilion(out, level);
}

/** The pavilion's glass barrel under a white diamond lattice, on a brick base. */
function pavilion(out, level) {
  const [long, high] = [
    [1, 3],
    [10, 4],
    [14, 5],
    [36, 10],
  ][level];
  const barrel = (u, v, lift = 0) => [
    -125 - (22 + lift) * Math.sin(Math.PI * v),
    8 + (27 + lift) * Math.sin((Math.PI * v) / 2),
    -59 + 118 * u,
  ];
  // The lattice is too fine to draw from afar: it lightens the glass instead, cell by cell.
  const tone = (i, j) => (level < 2 ? mix(glazing, white, (i + j) % 2 ? 0.1 : 0.2) : glazing);
  for (let i = 0; i < long; i++)
    for (let j = 0; j < high; j++) {
      const corner = (u, v, lift) => barrel((i + u) / long, (j + v) / high, lift);
      const way = [-Math.cos(((j + 0.5) / high - 0.5) * 2), (j + 0.5) / high - 0.4, 0];
      face(out, 'glass', [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)], tone(i, j), way);
      if (level < 2) continue;
      const wide = level === 3 ? 0.12 : 0.24;
      ribbon(out, 'metal', corner(0, 0, 0.1), corner(1, 1, 0.1), wide, white, way);
      ribbon(out, 'metal', corner(1, 0, 0.1), corner(0, 1, 0.1), wide, white, way);
    }
  for (const z of [-59, 59]) {
    const arch = steps(high, 0.5).map((v) => barrel(z > 0 ? 1 : 0, v));
    const gable = [[-125, 0, z], [-147, 0, z], ...arch];
    if (z > 0) gable.reverse();
    out.addConvexPolygon('metal', 'palette:#ffffff', gable, [0, 0, z], (p) => [p[0], p[1]], claret);
  }
  // From afar the gables' inner sides show only under the overhang of the barrel.
  for (const z of level ? [] : [-59, 59]) {
    const [high0, low] = [0.5, 1 / 3].map((v) => barrel(z > 0 ? 1 : 0, v));
    const foot = [-147, 8, z];
    for (const corners of [
      [[-125, 8, z], foot, low],
      [foot, high0, low],
    ]) {
      if (z < 0) corners.reverse();
      const plan = corners.map((p) => [p[0], p[1]]);
      out.addTriangle('metal', 'palette:#ffffff', corners, [0, 0, -Math.sign(z)], plan, claret);
    }
  }
  const back = [barrel(0, 0), barrel(1, 0), barrel(1, 1), barrel(0, 1)];
  face(out, 'glass', back, glazing, [1, 0, 0]);
  openBox(out, 'metal', [-147.2, 0, -58.9], [-124, 8, 58.9], brick, '-y');
}

function build(out, level) {
  facade(out, level);
  bowl(out, level);
  athletics(out, level);
  arches(out, level);
  canopy(out, level);
  for (const [x, z, r, height] of [
    [123.75, -72.53, 12, 22],
    [127.7, 71.42, 12, 22],
    [-140, -77.12, 12.1, 28],
    [-138.48, 80.51, 12.1, 28],
  ])
    tower(out, level, x, z, r, height);
  serviceHall(out, level);
  museum(out, level);
}

// The canopy's top and lining are both drawn; neither needs a back.
const sides = { open: ['etfeClear'], ground: ['membrane'] };
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, ...sides });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, ...sides });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, ...sides });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, ...sides });
