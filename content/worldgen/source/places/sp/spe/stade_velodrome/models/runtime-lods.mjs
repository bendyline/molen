/** The Stade Vélodrome's four browser levels, modeled from the plan and sections of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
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
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import {
  bowlPoint,
  namePixels,
  outer,
  roofPoint,
} from '../../../../../../../../packages/worldgen/scripts/velodrome-model.mjs';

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
const white = [0.96, 0.965, 0.945],
  pale = [0.75, 0.75, 0.7],
  concrete = [0.55, 0.56, 0.53],
  steel = [0.37, 0.42, 0.42],
  dark = [0.025, 0.035, 0.045],
  blue = [0.035, 0.19, 0.38],
  glazing = [0.11, 0.18, 0.2],
  seat = white.map((value) => value * 0.9);

const details = [
  { round: 36, wall: 36, bowl: 36, rows: [1, 1] },
  { round: 40, wall: 96, bowl: 48, rows: [2, 3] },
  { round: 80, wall: 80, rows: [5, 6] },
  { round: 160, wall: 160, rows: [12, 24] },
];

const radial = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
const outwards = (a) => [Math.sin(a), 0, Math.cos(a)];
/** The roof at t (0 at the opening, 1 at the skirt), `drop` meters below the membrane's ridges. */
const roof =
  (t, drop = 0) =>
  (s) => {
    const [x, y, z] = roofPoint(s * TAU, t);
    return [x, y - drop, z];
  };
/** The glazed wall 9 m inside the roof's edge, 25 m high. */
const WALL_TOP = 25;
const wall =
  (y, reach = 0) =>
  (s) =>
    radial(s * TAU, outer(s * TAU) - 9 + reach, y);
/** Where the wavy skirt ends; what stands higher behind it is not seen. */
const skirtEnd = (a) => roofPoint(a, 1)[1] - 25;

/** Eighty by eight membrane bays, each blown up by almost a meter. */
function membrane(out, level) {
  const { round } = details[level];
  if (level === 0) {
    sheet(
      out,
      'membrane',
      round,
      [0, 0.3, 0.65, 1].map((t) => roof(t, t % 1 ? -0.3 : 0)),
      white,
      'up',
    );
    return;
  }
  const merge = level === 1 ? 2 : 1;
  const cells = level === 3 ? 3 : 1;
  for (let i = 0; i < 80; i += merge)
    for (let j = 0; j < 8; j += merge) {
      const point = (u, v) => {
        const p = roofPoint(((i + u * merge) * TAU) / 80, (j + v * merge) / 8);
        p[1] += 0.95 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        return p;
      };
      const corners = [point(0, 0), point(1, 0), point(1, 1), point(0, 1)];
      const bay = upwards(corners);
      // Lit between its own slope and the bay's, as the curved membrane would be.
      const light = (points) => normalize(upwards(points).map((value, k) => value + bay[k] * 0.5));
      if (cells === 1) {
        const middle = point(0.5, 0.5);
        for (let k = 0; k < 4; k++) {
          const facet = [corners[k], corners[(k + 1) % 4], middle];
          out.addTriangle('membrane', 'palette:#ffffff', facet, light(facet), [], white);
        }
        continue;
      }
      for (let k = 0; k < cells; k++)
        for (let l = 0; l < cells; l++) {
          const facet = [
            [k, l],
            [k + 1, l],
            [k + 1, l + 1],
            [k, l + 1],
          ].map(([u, v]) => point(u / cells, v / cells));
          out.addQuad('membrane', 'palette:#ffffff', facet, light(facet), [], white);
        }
    }
}
function upwards(points) {
  const normal = normalFor(...points);
  return normal[1] < 0 ? normal.map((value) => -value) : normal;
}

/** The ceiling, the 25 m skirt and the edges of the shell. */
function skirt(out, level) {
  const { round } = details[level];
  const ceiling = [[0, 1], [0, 0.5, 1], steps(3), steps(4)][level];
  const cuts = [36, 40, 80, 80][level];
  const inside = (s) => {
    const [x, y, z] = roof(1, 0.02)(s);
    return [x * 0.998, y, z * 0.998];
  };
  // Ceiling, skirt and membrane meet at the edges, so that nothing shows between them.
  const under = ceiling.map((t) => (t === 1 ? inside : roof(t, t ? 0.12 : 0)));
  sheet(out, 'membrane', cuts, under, white, 'down');
  band(out, 'membrane', round, roof(1, 25), roof(1), white, 'out');
  band(out, 'membrane', round, roof(1, 25), inside, white, 'in');
  if (level === 0) return;
  // The frame's edge tubes show as two gray lines on the skirt.
  for (const drop of [0.55, 3.75]) {
    const line = (y) => (s) => {
      const [x, , z] = roof(1)(s);
      const reach = 1 + 0.14 / Math.hypot(x, z);
      return [x * reach, roof(1, drop + y)(s)[1], z * reach];
    };
    if (level < 3) band(out, 'metal', round, line(0.26), line(-0.26), steel, 'out');
    else tube(out, 80, roof(1, drop), 0.5);
  }
  const seams = [0, 0, 96, 384][level];
  for (let i = 0; i < seams; i++) {
    const s = i / seams;
    const way = outwards(s * TAU);
    const on = (p) => p.map((value, k) => value + way[k] * 0.05);
    ribbon(out, 'metal', on(roof(1, 25)(s)), on(roof(1)(s)), level === 3 ? 0.08 : 0.16, tint, way);
  }
  if (level < 3) return;
  for (const t of [0, 1]) {
    const count = t ? 160 : 80;
    tube(out, count, roof(t, -1.05), 0.07);
    for (let i = 0; i < 96; i++)
      rod(out, 'metal', roof(t)(i / 96), roof(t, -1.05)(i / 96), 0.06, steel);
  }
}
const tint = [0.72, 0.75, 0.73];

function tube(out, count, curve, diameter) {
  for (let i = 0; i < count; i++)
    rod(out, 'metal', curve(i / count), curve((i + 1) / count), diameter, steel);
}

/** The double-layer steel frame under the membrane, and the four columns it stands on. */
function frame(out, level) {
  if (level > 1) {
    const size = level === 3 ? 0.26 : 0.34;
    const upper = (t) => roof(t, 0.55),
      lower = (t) => roof(t, 3.75);
    for (const t of level === 3 ? steps(8) : [0, 0.5]) tube(out, 80, lower(t), t ? size : 0.5);
    for (const t of level === 3 ? [0, 0.25, 0.5, 0.75] : [0])
      tube(out, 80, upper(t), t ? size : 0.5);
    const bays = level === 3 ? 8 : 3;
    for (let i = 0; i < 80; i++) {
      const s = i / 80;
      const chords = steps(level === 3 ? 4 : 2);
      for (let k = 1; k < chords.length; k++)
        rod(out, 'metal', lower(chords[k - 1])(s), lower(chords[k])(s), size, steel);
      for (let j = 0; j < bays; j++) {
        rod(out, 'metal', upper(j / bays)(s), lower((j + 1) / bays)(s), size * 0.8, steel);
        if (level === 3 && (i + j) % 2 === 0)
          rod(out, 'metal', upper(j / bays)(s), lower((j + 1) / bays)((i + 1) / 80), 0.2, steel);
      }
    }
  }
  if (level === 0) return;
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    const foot = radial(a, outer(a) - 7, 0),
      head = roofPoint(a, 0.91);
    const o = transformed(out, a, foot);
    box(o, 'concrete', [-2.4, -0.1, -2.4], [2.4, 0.95, 2.4], concrete);
    const sides = [0, 4, 8, 16][level];
    const ring =
      ([x, y, z]) =>
      (s) => [x + 1.05 * Math.sin(s * TAU), y, z + 1.05 * Math.cos(s * TAU)];
    const [low, high] = [ring([foot[0], 0.95, foot[2]]), ring([head[0], head[1] - 3.6, head[2]])];
    for (let i = 0; i < sides; i++) {
      const [s, t] = [i / sides, (i + 1) / sides];
      face(out, 'metal', [low(s), low(t), high(t), high(s)], steel, outwards(((s + t) / 2) * TAU));
    }
    if (level < 3) continue;
    box(o, 'metal', [-1.7, 0.95, -1.7], [1.7, 1.12, 1.7], steel);
    for (const x of [-0.95, 0.95])
      strut(o, 'metal', [x, 1.1, -1.6], [x, 3.4, -0.5], 0.12, 0.5, steel);
  }
}

/** Two screens on the diagonal and the floodlights round the opening. */
function equipment(out, level) {
  for (const a of [Math.PI / 4, Math.PI * 1.25]) {
    const [x, y, z] = roofPoint(a, 0);
    const o = transformed(out, a, [x, y - 11, z]);
    box(o, 'metal', [-6.3, 0, -0.4], [6.3, 7.3, 0.4], steel);
    const front = [
      [-6, 0.3, -0.48],
      [6, 0.3, -0.48],
      [6, 7, -0.48],
      [-6, 7, -0.48],
    ];
    face(o, 'glass', front, dark, [0, 0, -1]);
    if (level > 1)
      for (const side of [-4.5, 4.5]) rod(o, 'metal', [side, 7.3, 0], [side, 10.5, 0], 0.14, steel);
  }
  if (level < 3) return;
  for (let i = 0; i < 96; i++) {
    const a = (i * TAU) / 96,
      [x, y, z] = roofPoint(a, 0.015);
    const o = transformed(out, a, [x, y - 3.8, z]);
    box(o, 'metal', [-1, -0.35, -0.6], [1, 0.35, 0.2], steel);
    ribbon(o, 'plastic', [-0.95, 0, -0.63], [0.95, 0, -0.63], 0.44, [0.9, 0.93, 0.88], [0, 0, -1]);
  }
}

/** Rows 0 to 31 below the concourse, 32 to 77 above it; the sides rise higher than the ends. */
const seating = [
  [0, 32],
  [32, 78],
];
const line = (tier, row, heightRow = row, shift = 0) => {
  const at = (value) => (tier === 0 ? Math.min(value, 31.999) : value);
  return (s) => {
    const a = (s - shift) * TAU;
    const [x, , z] = stand(a, at(row));
    return [x, stand(a, at(heightRow))[1], z];
  };
};
/** The raked stand. Over the corners, where the roof is low, the upper rows rise a little less. */
function stand(a, row) {
  const [x, y, z] = bowlPoint(a, row);
  if (row < 32) return [x, y, z];
  const [foot, last] = [bowlPoint(a, 32), bowlPoint(a, 78)];
  const [inside, edge] = [0, 1].map((t) => roofPoint(a, t));
  const reach = ([px, , pz]) => Math.hypot(px, pz);
  const t = (reach(last) - reach(inside)) / (reach(edge) - reach(inside));
  const room = (roofPoint(a, t)[1] - 0.9 - foot[1]) / (last[1] - foot[1]);
  return [x, foot[1] + (y - foot[1]) * Math.min(1, room), z];
}

/** The rows behind the hospitality boxes have no chairs. */
const bare = (s, from, to) => Math.abs(Math.sin(s * TAU)) > 0.87 && from >= 28 && to <= 37;

function bowl(out, level) {
  const { rows, bowl: plain } = details[level];
  const share = 0.1,
    shift = level < 2 ? 0 : share / 80;
  const blocks = level < 2 ? undefined : aisles(40, level === 3 ? 2 : 1, share);
  const cuts = blocks?.cuts ?? plain;
  const stair = (cell) => blocks?.isAisle(cell);
  const under = (row, drop) => (s) => {
    const [x, y, z] = stand(s * TAU, row);
    return [x, y - drop, z];
  };
  for (const [tier, [first, last]] of seating.entries()) {
    // Up close a step is two rows, and above the concourse it starts with one, as the letters do.
    const ends =
      level === 3 && tier
        ? [32, ...Array.from({ length: 23 }, (_, i) => 33 + 2 * i), 78]
        : steps(rows[tier], first, last);
    for (let j = 1; j < ends.length; j++) {
      const [from, to] = [ends[j - 1], ends[j]];
      const back = line(tier, to, to, shift);
      const front = level || from ? line(tier, from, from, shift) : under(0, 1.1);
      if (level < 3) {
        const row = between(seat, concrete, level === 2 ? 0.16 + 0.2 * (j % 2) : 0.25);
        const chairs = (cell, s) => (stair(cell) || bare(s, from, to) ? concrete : row);
        band(out, 'plastic', cuts, front, back, chairs, 'up');
        continue;
      }
      // Backs of the chairs towards the pitch, then the gangway behind them.
      const knee = line(tier, from + (to - from) * 0.45, to, shift);
      const row = seat.map((value) => value * (j % 2 ? 1.03 : 0.95));
      const chairs = (cell, s) => (stair(cell) || bare(s, from, to) ? concrete : row);
      band(out, 'plastic', cuts, front, knee, chairs, 'up');
      band(out, 'concrete', cuts, knee, back, pale, 'up');
    }
  }
  const even = [36, 48, 80, 120][level];
  // The concourse half way up and the raking underside of the upper rows over the glazed wall.
  if (level === 0) {
    band(out, 'concrete', even, line(0, 32), line(1, 32), pale, 'up');
    band(out, 'concrete', even, wall(WALL_TOP), under(78, 0.05), concrete, 'out');
  } else {
    band(out, 'concrete', even, under(0, 1.1), line(0, 0), concrete, 'in');
    band(out, 'concrete', even, line(0, 32), line(1, 32, 31.999), pale, 'up');
    band(out, 'concrete', even, line(1, 32, 31.999), line(1, 32), concrete, 'in');
    const edge = level > 1 ? 1.2 : 0.05;
    band(out, 'concrete', even, under(40, 2), under(78, edge), concrete, 'down');
    if (level > 1) band(out, 'concrete', even, under(78, 1.2), under(78, 0), concrete, 'out');
    band(out, 'concrete', even, wall(WALL_TOP), under(40, 2), concrete, 'up');
  }
  if (level) {
    // The strip between the grass and the front row.
    const border = (s) => [0, 1, 2].map((i) => (i === 1 ? 0.2 : line(0, 0)(s)[i] * 0.88));
    const front = (s) => [0, 1, 2].map((i) => (i === 1 ? 0.2 : line(0, 0)(s)[i]));
    band(out, 'concrete', 40, border, front, pale, 'up');
  }
  hospitality(out, level);
  lettering(out, level);
  if (level > 0) mouths(out, level);
}

/** Glazed boxes along the two long sides at row 29. */
function hospitality(out, level) {
  const count = [2, 4, 8, 16][level];
  for (const side of [-1, 1]) {
    const cuts = steps(count, side / 4 - 0.46 / TAU, side / 4 + 0.46 / TAU);
    const at = (y) => (s) => {
      const p = bowlPoint(s * TAU, 29);
      return [p[0], p[1] + y, p[2]];
    };
    band(out, 'glass', cuts, at(-0.3), at(3.1), [0.15, 0.23, 0.24], 'in');
    band(out, 'concrete', cuts, at(3.1), line(1, 36), pale, 'up');
    if (level < 3) continue;
    for (const s of steps(48, cuts[0], cuts.at(-1))) {
      const way = outwards(s * TAU).map((value) => -value);
      const on = (y) => at(y)(s).map((value, k) => value + way[k] * 0.08);
      ribbon(out, 'metal', on(0), on(3.1), 0.1, steel, way);
    }
  }
}

/** MARSEILLE in blue chairs on the east stand: seven lines of two rows, a letter cell 1.75 m wide. */
function lettering(out, level) {
  const on = (z, row) => {
    // The angle at which this row passes z; the stand is on the side of negative x.
    let a = Math.PI * 1.5;
    for (let i = 0; i < 12; i++) {
      const p = stand(a, row);
      a = Math.PI * 1.5 + Math.atan2(z, -p[0]);
    }
    const [x, y, z2] = stand(a, row);
    return [x + 0.06, y, z2];
  };
  const ink = between(blue, seat, level === 3 ? 0 : 0.15);
  const up = [0.5, 1, 0];
  if (level === 0) {
    const [a, b] = [48, -46].map((z) => [on(z, 39), on(z, 49)]);
    face(
      out,
      'plastic',
      [a[0], b[0], b[1], a[1]].map(([x, y, z]) => [x, y + 0.3, z]),
      between(seat, blue, 0.25),
      up,
    );
    return;
  }
  for (const [line, pixels] of namePixels.entries()) {
    const row = 37 + 2 * (6 - line);
    for (const run of pixels.matchAll(/1+/g)) {
      const [z0, z1] = [run.index, run.index + run[0].length].map((cell) => 47 - cell / 0.57);
      const lift = level === 3 ? 0.04 : 0.2;
      const front = [on(z0, row), on(z1, row)],
        back = [on(z1, row + (level === 3 ? 0.9 : 2)), on(z0, row + (level === 3 ? 0.9 : 2))];
      if (level === 3) for (const p of back) p[1] = on(p[2], row + 2)[1];
      face(
        out,
        'plastic',
        [...front, ...back].map(([x, y, z]) => [x, y + lift, z]),
        ink,
        up,
      );
    }
  }
}

/** Dark mouths in three rings where the stairs meet the passages. */
function mouths(out, level) {
  for (let i = 0; i < 40; i++)
    for (const row of [18, 45, 65]) {
      const a = (i * TAU) / 40;
      const o = transformed(out, a, stand(a, row));
      const opening = (z) => [
        [-1.2, level === 3 ? 0.03 : -0.4, z],
        [1.2, level === 3 ? 0.03 : -0.4, z],
        [1.2, 2.35, z],
        [-1.2, 2.35, z],
      ];
      if (level === 3) {
        box(o, 'concrete', [-1.5, -0.35, -0.12], [1.5, 2.6, 2.5], pale);
        face(o, 'glass', opening(-0.18), dark, [0, 0, -1]);
        continue;
      }
      face(o, 'glass', opening(-0.5), dark, [0, 0, -1]);
      if (level === 1) continue;
      const lid = [
        [-1.5, 2.4, -0.55],
        [1.5, 2.4, -0.55],
        [1.5, 2.4, 3.2],
        [-1.5, 2.4, 3.2],
      ];
      face(o, 'concrete', lid, pale, [0, 1, 0]);
    }
}

/** The glazed ring behind alternating white panels, floor over floor of 3.8 m. */
function facade(out, level) {
  const { wall: cuts } = details[level];
  const seen = (y) =>
    steps(cuts)
      .slice(1)
      .map((s) => [s - 1 / cuts, s])
      .filter((cell) => cell.some((s) => skirtEnd(s * TAU) + 1.5 > y));
  if (level === 0) {
    band(out, 'concrete', cuts, wall(0), wall(WALL_TOP), between(glazing, white, 0.34), 'out');
  } else if (level === 1) {
    // White panels over dark glass read as one middle tone.
    const tone = (share) => between(glazing, white, share);
    band(out, 'glass', cuts, wall(0), wall(3.8), between(glazing, pale, 0.1), 'out');
    const floors = [3.8, 11.4, 19, WALL_TOP];
    for (let j = 1; j < floors.length; j++)
      for (const cell of seen(floors[j - 1])) {
        const light = (Math.round(cell[0] * cuts) + j) % 2;
        const shade = tone(light ? 0.36 : 0.42);
        band(out, 'concrete', cell, wall(floors[j - 1]), wall(floors[j]), shade, 'out');
      }
  } else {
    band(out, 'glass', cuts, wall(0), wall(WALL_TOP), glazing, 'out');
    const cells = level === 3 ? 960 : 480;
    for (let floor = 1; floor < 7; floor++) {
      const h = floor * 3.8;
      for (const cell of seen(h))
        band(
          out,
          'metal',
          cell,
          wall(h - 0.12, 0.45),
          wall(h + 0.16, 0.45),
          between(dark, steel, 0.5),
          'out',
        );
      for (let i = floor % 2; i < cells; i += 2) {
        const a = ((i + 0.5) * TAU) / cells;
        if (skirtEnd(a) + 1 < h) continue;
        const reach = outer(a) - 9 + 0.3;
        const width = (reach * TAU * 0.94) / cells;
        const top = Math.min(h + 3.5, WALL_TOP);
        const [low, high] = [radial(a, reach, h + 0.16), radial(a, reach, top)];
        ribbon(out, 'metal', low, high, width, white, outwards(a));
      }
    }
  }
  if (level) columns(out, level);
  // The close apron, a hand above the ground so that the World's land cover stays under it.
  const edge = (y) => (s) => radial(s * TAU, outer(s * TAU) + 4.5, y);
  band(out, 'concrete', cuts, wall(0.2, -0.3), edge(0.2), pale, 'up');
  if (level > 1) band(out, 'concrete', cuts, edge(-0.5), edge(0.2), pale, 'out');
  approach(out, 0, level);
  approach(out, Math.PI, level);
}
function columns(out, level) {
  for (let i = 0; i < 48; i++) {
    const a = (i * TAU) / 48,
      reach = outer(a) - 8.5,
      top = Math.max(Math.min(skirtEnd(a), WALL_TOP), 8);
    const [foot, head] = [radial(a, reach, 0), radial(a, reach, top)];
    if (level === 1) ribbon(out, 'concrete', foot, head, 0.8, pale, outwards(a));
    else strut(out, 'concrete', foot, head, 0.7, 0.65, pale);
  }
  if (level === 1) return;
  for (let i = 0; i < 96; i++) {
    const a = (i * TAU) / 96;
    const o = transformed(out, a, radial(a, outer(a) - 8.82, 0.2));
    ribbon(o, 'glass', [0, 0, 0], [0, 2.7, 0], 2.6, [0.17, 0.23, 0.24], [0, 0, 1]);
    if (level === 3)
      for (const x of [-1.3, 0, 1.3])
        ribbon(o, 'metal', [x, 0, 0.05], [x, 2.7, 0.05], 0.09, steel, [0, 0, 1]);
  }
}

/** The broad steps at both ends and the five glazed doors they lead to. */
function approach(out, a, level) {
  const o = transformed(out, a, radial(a, outer(a) - 9.6, 0));
  const count = [1, 1, 10, 30][level];
  const across = (p, q, normal) =>
    face(
      o,
      'concrete',
      [
        [-27, ...p],
        [27, ...p],
        [27, ...q],
        [-27, ...q],
      ],
      pale,
      normal,
    );
  const low = [0, 17.56],
    high = [5.4, 0.76];
  for (let i = 0; i < count; i++) {
    const p = between(low, high, i / count),
      q = between(low, high, (i + 1) / count);
    if (level < 2) across(p, q, [0, 1, 1]);
    else {
      across(p, [q[0], p[1]], [0, 0, 1]);
      across([q[0], p[1]], q, [0, 1, 0]);
    }
  }
  across(high, [5.4, -4.5], [0, 1, 0]);
  for (const x of [-27, 27]) {
    const cheek = [
      [x, 0, 17.56],
      [x, 0, -4.5],
      [x, 5.4, -4.5],
      [x, 5.4, 0.76],
    ];
    face(o, 'concrete', cheek, pale, [x, 0, 0]);
  }
  if (level < 2) return;
  for (const x of [-18, -9, 0, 9, 18]) {
    const z = 0.72;
    ribbon(o, 'glass', [x, 5.4, z], [x, 8.7, z], 6.2, [0.13, 0.21, 0.24], [0, 0, 1]);
    box(o, 'metal', [x - 3.2, 8.65, z - 0.4], [x + 3.2, 8.82, z + 0.4], white);
    if (level === 3)
      for (const dx of [-3.1, -1.55, 0, 1.55, 3.1])
        ribbon(o, 'metal', [x + dx, 5.4, z + 0.05], [x + dx, 8.7, z + 0.05], 0.1, steel, [0, 0, 1]);
  }
  if (level < 3) return;
  for (const x of [-25, -12, 0, 12, 25]) {
    rod(o, 'metal', [x, 1.1, 17.6], [x, 6.5, 0.6], 0.08, steel);
    for (let i = 0; i < 15; i += 2)
      rod(
        o,
        'metal',
        [x, i * 0.36, 17 - i * 1.12],
        [x, i * 0.36 + 1.1, 17 - i * 1.12],
        0.06,
        steel,
      );
  }
}

function build(out, level) {
  pitch(out, level);
  bowl(out, level);
  membrane(out, level);
  skirt(out, level);
  frame(out, level);
  equipment(out, level);
  facade(out, level);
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
