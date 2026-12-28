/** The Munich Olympic Stadium's four browser levels, modeled from the plan of its master. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { munichPlan } from '../../../../../../../../packages/worldgen/scripts/munich-plan.mjs';
import {
  inner,
  mastData,
  outer,
  portalAngles,
  roofPoint,
  rowPoint,
  topY,
} from '../../../../../../../../packages/worldgen/scripts/munich-stadium-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  between,
  box,
  chairRows,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  acrylic: {
    slot: 'window',
    localRef: 'palette:#eef5f2',
    name: 'clear-acrylic-roof-sheets',
    roughness: 0.18,
    metallic: 0,
    // The master's panes are 24% opaque; the 75 cm cable net under them covers the rest.
    baseColorFactor: [1, 1, 1, 0.35],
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
  ground: { graph: 'gravel', slot: 'foundation', roughness: 1, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.92, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.24, metallic: 0.14 },
};

const TAU = Math.PI * 2,
  DEGREE = Math.PI / 180;
const concrete = [0.59, 0.58, 0.53],
  pale = [0.8, 0.79, 0.73],
  steel = [0.66, 0.69, 0.67],
  net = [0.12, 0.135, 0.13],
  pane = [0.77, 0.82, 0.79],
  seal = [0.11, 0.14, 0.13],
  dark = [0.027, 0.038, 0.04],
  green = [0.42, 0.56, 0.075],
  orange = [0.84, 0.39, 0.16],
  red = [0.43, 0.065, 0.042],
  lawn = [0.23, 0.37, 0.11],
  lamp = [0.88, 0.9, 0.84];
const fieldY = -18;

/**
 * Per level: the largest step round the bowl in degrees, the steps of a half circle of the track,
 * rows of seats, cuts of the tent beside each mast and across it, its seals (lines along, lines
 * across, width, distance from the sheet) and the sides of a mast.
 */
const details = [
  { step: 15, bend: 5, rows: 1, near: [0.022], v: [0, 0.55, 0.76, 0.87, 1], mast: 3 },
  {
    step: 18,
    bend: 9,
    rows: 3,
    near: [0.02],
    v: [0, 0.45, 0.74, 0.87, 1],
    seals: [28, 5, 0.3, 0.18],
    mast: 4,
  },
  {
    step: 11,
    bend: 22,
    rows: 24,
    near: [0.01, 0.027],
    v: [0, 0.2, 0.4, 0.58, 0.72, 0.81, 0.87, 0.93, 1],
    seals: [66, 16, 0.14, 0.1],
    mast: 8,
  },
  {
    step: 9,
    bend: 36,
    rows: 72,
    near: [0.006, 0.015, 0.03],
    v: [0, 0.14, 0.28, 0.42, 0.54, 0.64, 0.72, 0.78, 0.82, 0.85, 0.87, 0.89, 0.92, 0.96, 1],
    seals: [160, 32, 0.085, 0.06],
    mast: 14,
  },
];

const radial = (a, r, y) => [r * Math.sin(a), y, r * Math.cos(a)];

/** Between these angles the rim is raised on the main building; the rest lies in the ground. */
const west = [Math.asin(0.38), Math.PI - Math.asin(0.38)];

/**
 * Where the stands are cut round the bowl: an angle and a way along the row in meters, which keeps
 * the stairs 1.7 m wide from the track to the rim.
 */
function cutsFor(level) {
  const marks = west.map((a) => ({ a, off: 0 }));
  if (level) {
    for (const a of portalAngles.map((value) => (value + TAU) % TAU))
      marks.push({ a, off: -0.85, stair: true }, { a, off: 0.85 });
    // The sides of the honorary seats.
    marks.push({ a: TAU / 4, off: -8.5 }, { a: TAU / 4, off: 15.7 });
  }
  const place = (mark) => mark.a + mark.off / 85;
  marks.sort((p, q) => place(p) - place(q));
  const all = [];
  for (const [i, mark] of marks.entries()) {
    const from = place(mark),
      to = i + 1 < marks.length ? place(marks[i + 1]) : place(marks[0]) + TAU;
    const count = Math.max(1, Math.ceil((to - from) / (details[level].step * DEGREE) - 0.2));
    all.push(
      mark,
      ...steps(count, from, to)
        .slice(1, -1)
        .map((a) => ({ a, off: 0 })),
    );
  }
  return [...all, { ...all[0], a: all[0].a + TAU }];
}
const plans = details.map((_, level) => cutsFor(level));

/** Curves round the bowl at a level's cuts: `row` along the seats, `rim` round the outline. */
function ring(level) {
  const marks = plans[level];
  const angle = (i, r) => marks[i].a + marks[i].off / r;
  const reach = (a, t) => inner(a) + (outer(a) - inner(a)) * t;
  return {
    cuts: marks.map((_, i) => i),
    row: (t) => (i) => rowPoint(angle(i, reach(marks[i].a, t)), t),
    rim: (d, y) => (i) => {
      const a = angle(i, 125);
      return radial(a, outer(a) + d, y ?? topY(a));
    },
    middle: (cell) => (angle(cell, 100) + angle(cell + 1, 100)) / 2,
    isStair: (cell) => marks[cell].stair,
  };
}

/** Green seats between pale stairs, and the orange honorary seats under the press gallery. */
function seating(out, level) {
  const { rows } = details[level];
  const { cuts, row, middle, isStair } = ring(level);
  const isBox = (cell) => level > 0 && Math.abs(middle(cell) - TAU / 4 - 0.036) < 0.12;
  const seat = (cell, line, t) => {
    const honorary = isBox(cell) && t < 0.38;
    if (isStair(cell) || (honorary && t > 0.33)) return pale;
    // Where the rows are not drawn one by one their shadows and steps show as stripes.
    const bare = [0.06, 0.06, line % 2 ? 0.13 : 0, 0][level];
    const shade = [0.8, 0.8, 0.8, 0.77][level] + ((cell * 37 + line * 61) % 13) * 0.011;
    const color = honorary ? between(orange, pale, 0.2) : green;
    return between(color, pale, bare).map((value) => value * shade);
  };
  if (level < 3) {
    const lines = level === 1 ? [0, 0.35, 0.68, 1] : steps(rows);
    for (let j = 1; j < lines.length; j++) {
      const [from, to] = [lines[j - 1], lines[j]];
      const tint = (cell) => seat(cell, j, (from + to) / 2);
      band(out, 'plastic', cuts, row(from), row(to), tint, 'up');
    }
    return;
  }
  const block = (part, from, to, floor) =>
    chairRows(out, {
      cuts: part,
      rows: to - from,
      rake: (t) => row((from + (to - from) * t) / rows),
      color: (cell, line) => seat(part[cell], from + line, (from + line) / rows),
      aisle: (cell) => (isStair(part[cell]) ? pale : undefined),
      floor,
    });
  // The gangway takes some green from the backs of the chairs in front of it.
  const gangway = between(concrete, green, 0.62);
  const first = cuts.findIndex((i) => isBox(i)),
    last = cuts.findLastIndex((i) => i < cuts.at(-1) && isBox(i)) + 1;
  block(cuts.slice(0, first + 1), 0, rows, gangway);
  block(cuts.slice(first, last + 1), 0, 27, pale);
  block(cuts.slice(first, last + 1), 27, rows, gangway);
  block(cuts.slice(last), 0, rows, gangway);
  // The backs of the last row stand over the rim.
  const top = (i) =>
    row(1 - 0.43 / rows)(i).map((v, axis) => (axis === 1 ? row(1)(i)[1] + 0.38 : v));
  band(out, 'plastic', cuts, row(1), top, green, 'out');
}

/** The bowl round the seats: pitch wall, rim, and the main building or the grass bank behind it. */
function bowl(out, level) {
  seating(out, level);
  const { cuts, row, rim, middle } = ring(level);
  const foot = (i) => [row(0)(i)[0], fieldY - 0.035, row(0)(i)[2]];
  band(out, 'concrete', cuts, foot, row(0), concrete, 'in');
  // The walk round the top, then the wall of the main building or the grass bank.
  band(out, 'concrete', cuts, rim(0), rim(4.5), pale, 'up');
  const isWest = (cell) => middle(cell) > west[0] && middle(cell) < west[1];
  const start = cuts.findIndex((i) => isWest(i)),
    end = cuts.findLastIndex((i) => i < cuts.at(-1) && isWest(i)) + 1;
  const main = cuts.slice(start, end + 1);
  band(out, 'concrete', main, rim(4.5, 0), rim(4.5), level ? concrete : [0.5, 0.5, 0.46], 'out');
  for (const part of [cuts.slice(0, start + 1), cuts.slice(end)]) {
    band(out, 'turf', part, rim(4.5), rim(8, 0), lawn, 'up');
    // In the north the park lies up to 1.7 m lower: the bank goes on down to it.
    const north = part.filter((i) => Math.cos(middle(Math.min(i, cuts.length - 2))) > 0.8);
    band(out, 'turf', north, rim(8, -2.5), rim(8, 0), lawn, 'out');
  }
  // The ground is cut open 7.7 m round the bowl: the lawn closes that gap along the building too.
  band(out, 'turf', main, rim(4.5, 0), rim(8, 0), lawn, 'up');
  if (!level) return;
  for (const a of portalAngles) portal(out, level, a);
  windows(out, level, rim(4.5), main);
  if (level < 3) return;
  rail(out, cuts, row(0), 1.05);
  rail(out, cuts, rim(1), 1.05);
  for (const a of portalAngles) rail(out, steps(5), (t) => rowPoint(a, t), 0.85);
}

function rail(out, cuts, curve, height) {
  const up = (i) => curve(cuts[i]).map((value, axis) => value + (axis === 1 ? height : 0));
  for (let i = 0; i < cuts.length; i++) {
    rod(out, 'metal', curve(cuts[i]), up(i), 0.05, steel);
    if (i) rod(out, 'metal', up(i - 1), up(i), 0.06, steel);
  }
}

/** The mouth of a stair half way up the stands: a concrete hood that the steps run into. */
function portal(out, level, a) {
  const o = transformed(out, a, rowPoint(a, 38 / 72));
  if (level < 3) {
    const sides = level === 1 ? '-y +z -z -x +x' : '-y +z -z';
    openBox(o, 'concrete', [-1.6, -0.15, -0.12], [1.6, 2.45, 4.8], pale, sides);
    const shade = between(dark, concrete, level === 1 ? 0.6 : 0.55);
    face(o, 'concrete', upright(-1.6, 1.6, -0.15, 2.45, -0.12), shade, [0, 0, -1]);
    return;
  }
  for (const x of [-1.5, 1.5])
    openBox(o, 'concrete', [x - 0.1, -0.15, -0.12], [x + 0.1, 2.2, 4], pale, '-y +y +z');
  openBox(o, 'concrete', [-1.6, 2.2, -0.12], [1.6, 2.45, 4.8], pale, '+z');
}
const upright = (x0, x1, y0, y1, z) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
];

/** Up to four floors of office windows every three degrees, each under a small metal hood. */
function windows(out, level, curve, cuts) {
  const lift = [0, 0.1, 0.06, 0.05][level];
  for (let degrees = 24; degrees <= 156; degrees += 3) {
    const a = degrees * DEGREE,
      [dx, dz] = [Math.sin(a), Math.cos(a)];
    // On the drawn wall, which runs straight from cut to cut.
    const side = ([x, , z]) => x * dz - z * dx;
    const k = cuts.findIndex((i, at) => at > 0 && side(curve(i)) >= 0);
    const [p, q] = [curve(cuts[k - 1]), curve(cuts[k])];
    const point = between(p, q, side(p) / (side(p) - side(q)));
    const o = transformed(out, Math.atan2(p[2] - q[2], q[0] - p[0]), [point[0], 0, point[2]]);
    for (let y = 1; y < topY(a) - 1; y += 3.5) {
      face(o, 'glass', upright(-1, 1, y, y + 2, lift), [0.17, 0.24, 0.24], [0, 0, 1]);
      if (level === 3)
        openBox(o, 'metal', [-1.1, y + 2.05, 0], [1.1, y + 2.18, 0.32], steel, '-z -x +x');
    }
  }
}

/** The glazed press gallery over the upper rows of the west stand. */
function gallery(out, level) {
  if (level) openBox(out, 'concrete', [106, 10, -27], [116, 13, 27], concrete, '+y');
  openBox(out, 'metal', [104.7, 12.9, -28], [117, 13.3, 28], steel, level ? '' : '-y');
  if (!level) return;
  const front = (z0, z1, x) => [
    [x, 10.45, z0],
    [x, 10.45, z1],
    [x, 12.6, z1],
    [x, 12.6, z0],
  ];
  face(out, 'glass', front(-26.5, 26.5, 105.92), [0.17, 0.25, 0.25], [-1, 0, 0]);
  if (level > 1)
    for (let z = -26; z <= 26; z += 2.6)
      ribbon(out, 'metal', [105.88, 10.4, z], [105.88, 12.8, z], 0.09, steel, [-1, 0, 0]);
}

/** Track and field, 18 m down: the red 400 m oval round a football pitch, on a pale apron. */
function field(out, level) {
  const { cuts, row, rim } = ring(level);
  const { bend } = details[level];
  const half = 42.195,
    around = 2 * bend + 2;
  /** Two half circles joined by the straights. */
  const oval = (r, y) => (i) => {
    const k = i % around,
      far = k > bend ? 1 : 0;
    const a = (far - 0.5) * Math.PI + ((k - far * (bend + 1)) * Math.PI) / bend;
    return [r * Math.sin(a), fieldY + y, (far ? -half : half) + r * Math.cos(a)];
  };
  /** Distance from the middle to the oval, in the direction of a cut through the stands. */
  const reach = (i, r) => {
    const [x, , z] = rim(0, 0)(i).map(Math.abs);
    const [dx, dz] = [x / Math.hypot(x, z), z / Math.hypot(x, z)];
    return r * dz <= half * dx ? r / dx : half * dz + Math.sqrt(r * r - (half * dx) ** 2);
  };
  const low = [-0.1, -0.08, -0.04, -0.035][level];
  const under = (i) => {
    const [x, , z] = rim(0, 0)(i);
    const scale = reach(i, 43) / Math.hypot(x, z);
    return [x * scale, fieldY + low, z * scale];
  };
  const foot = (i) => [row(0)(i)[0], fieldY + low, row(0)(i)[2]];
  band(out, 'concrete', cuts, under, foot, pale, 'up');
  band(out, 'plastic', steps(around, 0, around), oval(36.5, 0), oval(46.35, 0), red, 'up');
  for (let i = 0; i < around; i++) {
    const triangle = [[0, fieldY + low, 0], oval(36.6, low)(i), oval(36.6, low)(i + 1)];
    const uv = [
      [0, 0],
      [1, 0],
      [0, 1],
    ];
    out.addTriangle('turf', 'palette:#ffffff', triangle, [0, 1, 0], uv, [0.18, 0.34, 0.09]);
  }
  const lift = [0.08, 0.06, 0.04, 0.03][level];
  pitch(out, level, {
    y: fieldY + lift,
    apron: [34.4, 53],
    surround: [0.18, 0.34, 0.09],
    depth: lift - low,
  });
  for (let lane = 0; level > 1 && lane <= 8; lane += level === 3 ? 1 : 2) {
    const line = oval(36.5 + lane * 1.22, 0.02);
    for (let i = 0; i < around; i++)
      ribbon(out, 'plastic', line(i), line(i + 1), level === 3 ? 0.07 : 0.14, pale, [0, 1, 0]);
  }
  // Long-jump runways with their sand pits.
  if (!level) return;
  const strip = (x, width, z0, z1, slot, color) =>
    ribbon(out, slot, [x, fieldY + lift, z0], [x, fieldY + lift, z1], width, color, [0, 1, 0]);
  for (const x of [-52, 52]) {
    strip(x, 3.2, -34, 29, 'plastic', red);
    strip(x, 2.9, 29, 37, 'ground', [0.73, 0.65, 0.44]);
  }
}

/**
 * The tent: acrylic sheets on a cable net that hangs from eight masts. `at(u, v)` is a point of the
 * drawn sheet, u along the roof and v from the edge over the field to the one behind the stands;
 * every seal, seam and edge cable is laid on that sheet, so none of them stands off it.
 */
function sheetOf(level) {
  const { near, v: across } = details[level];
  const ends = [
    [0.002, 0.03, 0.075],
    [0.002, 0.018, 0.07],
    [0.002, 0.006, 0.02, 0.05, 0.1],
    [0.002, 0.005, 0.012, 0.025, 0.045, 0.075, 0.11],
  ][level];
  const along = new Set([...ends, ...ends.map((u) => 1 - u)]);
  for (const [i, { u }] of mastData.entries()) {
    for (const d of [0, ...near]) for (const side of [-1, 1]) along.add(u + side * d);
    // The saddle between two masts.
    const next = mastData[i + 1]?.u ?? 0.9;
    for (const t of [[0.5], [0.5], [0.4, 0.6], [0.3, 0.5, 0.7]][level])
      along.add(u + (next - u) * t);
  }
  const us = [...along].sort((a, b) => a - b);
  const grid = us.map((u) => across.map((v) => roofPoint(u, v)));
  const find = (list, value) => {
    const i = Math.max(
      1,
      list.findIndex((other) => other >= value - 1e-9),
    );
    return [i, (value - list[i - 1]) / (list[i] - list[i - 1])];
  };
  const at = (u, v) => {
    const [i, p] = find(us, u),
      [j, q] = find(across, v);
    return between(
      between(grid[i - 1][j - 1], grid[i][j - 1], p),
      between(grid[i - 1][j], grid[i][j], p),
      q,
    );
  };
  return { us, vs: across, grid, at };
}
const sheets = details.map((_, level) => sheetOf(level));

function tent(out, level) {
  const { us, vs, grid, at } = sheets[level];
  // Panes, the net in their shadow and, from afar, the seals as one tone.
  // The modeled seals already darken the clear panes. Only blend in the
  // unresolved net, retaining the much lighter acrylic of the master.
  const tone = between(pane, net, [0.24, 0.16, 0.11, 0.07][level]);
  for (let i = 1; i < us.length; i++)
    for (let j = 1; j < vs.length; j++) {
      const points = [grid[i - 1][j - 1], grid[i][j - 1], grid[i][j], grid[i - 1][j]];
      face(out, 'acrylic', points, tone, [0, 1, 0]);
    }
  seals(out, level);
  edges(out, level);
  for (const mast of mastData) mastOf(out, level, mast);
  if (!level) return;
  for (const u of [0.002, 0.998]) {
    // The great edge cable comes down to an anchor block at both ends.
    const p = at(u, 0);
    const r = Math.hypot(p[0], p[2]);
    const far = Math.max(r + 9, outer(Math.atan2(p[0], p[2])) + 8);
    const [x, z] = [(p[0] * far) / r, (p[2] * far) / r];
    strut(out, 'metal', p, [x, 0.55, z], 0.6, 0.6, steel);
    openBox(out, 'concrete', [x - 2.1, -0.08, z - 2.1], [x + 2.1, 1.2, z + 2.1], concrete, '-y');
  }
  for (let i = 0; i < 6; i++) battery(out, level, roofPoint(0.16 + i * 0.126, 0.08));
}

/** The dark seals between the acrylic sheets, on both sides of the tent. */
function seals(out, level) {
  if (!details[level].seals) return;
  const { us, vs, at } = sheets[level];
  const [nu, nv, width, off] = details[level].seals;
  const line = (points, beside) => {
    for (let k = 1; k < points.length; k++) {
      const [a, b] = [points[k - 1], points[k]];
      const along = b.map((value, i) => value - a[i]);
      let normal = normalize(
        cross(
          along,
          beside[k].map((value, i) => value - b[i]),
        ),
      );
      if (normal[1] < 0) normal = normal.map((value) => -value);
      for (const side of [1, -1]) {
        const lift = (p) => p.map((value, i) => value + normal[i] * side * off);
        const way = normal.map((value) => value * side);
        ribbon(out, 'plastic', lift(a), lift(b), width, seal, way);
      }
    }
  };
  for (const u of steps(nu, us[0], us.at(-1))) {
    const next = u + (u > 0.5 ? -0.002 : 0.002);
    line(
      vs.map((v) => at(u, v)),
      vs.map((v) => at(next, v)),
    );
  }
  for (const v of steps(nv).slice(1, -1)) {
    const next = v > 0.5 ? v - 0.02 : v + 0.02;
    line(
      us.map((u) => at(u, v)),
      us.map((u) => at(u, next)),
    );
  }
}

/** Ten parallel cables hold the edge over the field, one the scalloped edge behind the stands. */
function edges(out, level) {
  const { us, at } = sheets[level];
  const line = (v, dx = 0, dy = 0, every = 1) =>
    us
      .filter((_, i) => i % every === 0 || i === us.length - 1)
      .map((u) => at(u, v))
      .map(([x, y, z]) => [x + dx, y + dy, z]);
  const each = (points, draw) => {
    for (let i = 1; i < points.length; i++) draw(points[i - 1], points[i]);
  };
  const round = (size) => (a, b) => rod(out, 'metal', a, b, size, steel);
  const flat = (size, color) => (a, b) => {
    for (const side of level ? [1, -1] : [1]) ribbon(out, 'metal', a, b, size, color, [0, side, 0]);
  };
  if (level === 3) {
    for (let k = 0; k < 10; k++)
      each(line(0, ((k % 5) - 2) * 0.16, -0.15 - Math.floor(k / 5) * 0.16, 2), round(0.13));
    each(line(1), round(0.17));
    return;
  }
  if (level === 2) each(line(0, 0, -0.23), round(0.6));
  else each(line(0, 0, 0.06), flat(0.6, between(steel, net, 0.25)));
  if (level) each(line(1), flat(0.3, steel));
}

/** A steel mast, its guys, and the cables from its head to the peak and the edge of the tent. */
function mastOf(out, level, mast) {
  const { vs, at } = sheets[level];
  const [x, z] = mast.point,
    r = Math.hypot(x, z),
    [dx, dz] = [x / r, z / r];
  const tip = [x + dx * 5, mast.height, z + dz * 5];
  const along = [
    [0, 0.25, 0.75, 1],
    [0, 0.12, 0.5, 0.88, 1],
    [0, 0.05, 0.2, 0.5, 0.8, 0.95, 1],
    [0, 0.02, 0.08, 0.2, 0.36, 0.5, 0.64, 0.8, 0.92, 0.98, 1],
  ][level];
  const girth = along.map((t) => 2 * (0.35 + 1.05 * Math.sin(Math.PI * t) ** 0.65));
  const center = along.map((t) => between([x, 0.8, z], tip, t));
  pipe(out, 'metal', center, girth, steel, details[level].mast);
  // Two guys 24 cm apart, one from afar.
  for (const side of level === 3 ? [-0.12, 0.12] : [0]) {
    const foot = [x + dx * 28 - dz * side, 0.1, z + dz * 28 + dx * side];
    rod(out, 'metal', tip, foot, [0.5, 0.42, 0.34, 0.21][level], steel);
  }
  if (!level) return;
  const size = (thin) => Math.max(thin, [0, 0.34, 0.2, 0][level]);
  const pairs = [0, 2, 4, 8][level];
  for (let k = 0; k < pairs; k++) {
    const a = ((k + 0.5 * (level < 3 ? 1 : 0)) * TAU) / pairs;
    const p = roofPoint(mast.u + Math.cos(a) * 0.003, 0.87 + Math.sin(a) * 0.017);
    rod(out, 'metal', tip, p, size(0.12), steel);
    if (level === 3)
      openBox(
        out,
        'metal',
        p.map((v) => v - 0.12),
        p.map((v) => v + 0.12),
        steel,
        '',
      );
  }
  // The tent's seam under the mast, and the post that lifts its edge over the field.
  for (let j = 1; level > 1 && j < vs.length; j++) {
    const [a, b] = [at(mast.u, vs[j - 1]), at(mast.u, vs[j])];
    rod(out, 'metal', a, b, size(0.18), steel);
  }
  const node = roofPoint(mast.u, 0.06),
    high = [node[0], node[1] + 7, node[2]];
  rod(out, 'metal', tip, high, size(0.23), steel);
  rod(out, 'metal', high, node, size(0.36), steel);
  for (const du of level > 1 ? [-0.014, 0.014] : [])
    rod(out, 'metal', high, at(mast.u + du, 0), size(0.16), steel);
  if (level < 2) return;
  const block = (px, pz, half, top) =>
    openBox(
      out,
      'concrete',
      [px - half, -0.08, pz - half],
      [px + half, top, pz + half],
      concrete,
      '-y',
    );
  block(x, z, 2, 0.72);
  block(x + dx * 28, z + dz * 28, 1.5, 0.65);
}

/** A battery of floodlights under the edge of the tent. */
function battery(out, level, p) {
  const o = transformed(out, Math.atan2(p[0], p[2]), [p[0], p[1] - 3.5, p[2]]);
  if (level < 3) {
    openBox(o, 'metal', [-1.6, 0, -0.25], [1.6, 2.34, 0.35], steel, level === 1 ? '-y +y' : '');
    if (level === 1) return;
  }
  for (const x of [-1.35, 1.35]) rod(o, 'metal', [x, 0, 0], [x, 3.5, 0], 0.12, steel);
  for (let j = 0; j < 4; j++) {
    const y = j * 0.62;
    if (level === 2) {
      face(o, 'plastic', upright(-1.4, 1.43, y + 0.06, y + 0.39, -0.29), lamp, [0, 0, -1]);
      continue;
    }
    box(o, 'metal', [-1.6, y, -0.25], [1.6, y + 0.48, 0.35], steel);
    for (let k = 0; k < 6; k++) {
      const x = -1.4 + k * 0.49;
      face(o, 'plastic', upright(x, x + 0.38, y + 0.06, y + 0.39, -0.28), lamp, [0, 0, -1]);
    }
  }
}

/** Two lattice towers 51 m high over the open eastern stands. */
function floodlights(out, level) {
  for (const { point } of munichPlan.floodlights) {
    const [x, z] = point;
    const o = transformed(out, Math.atan2(x, z), [x, 0, z]);
    const corner = (k, y) => {
      const reach = 1.8 * (1 - (y / 46.8) * 0.3);
      return [[-1, 1][((k + 1) >> 1) & 1] * reach, y, [-1, 1][(k >> 1) & 1] * reach];
    };
    if (level === 0) strut(o, 'metal', [0, 0, 0], [0, 45, 0], 1.3, 1.3, steel);
    const leg = [0, 0.5, 0.45, 0.4][level],
      tie = [0, 0.26, 0.17, 0.13][level];
    const bays = [0, 3, 7, 12][level];
    for (let k = 0; level && k < 4; k++) {
      rod(o, 'metal', corner(k, 0), corner(k, 47), leg, steel);
      for (let j = 0; j < bays; j++) {
        const [y, top] = [(j * 46.8) / bays, ((j + 1) * 46.8) / bays];
        rod(o, 'metal', corner(k, y), corner(k + 1, top), tie, steel);
        if (level > 1) rod(o, 'metal', corner(k, y), corner(k + 1, y), tie, steel);
      }
    }
    head(o, level);
  }
}

/** Seven rows of fourteen lamps on a slightly curved frame. */
function head(o, level) {
  const cuts = steps([1, 2, 4, 7][level], -6.62, 6.58);
  const bow = (x) => 0.026 * x * x;
  const frame = (y0, y1, hidden, tone) => {
    for (let i = 1; i < cuts.length; i++) {
      const [a, b] = [cuts[i - 1], cuts[i]];
      const corner = (x, y, d) => [x, y, bow(x) + d];
      const plate = (y, top, d0, d1) => [
        corner(a, y, d0),
        corner(b, y, d0),
        corner(b, top, d1),
        corner(a, top, d1),
      ];
      face(o, 'metal', plate(y0, y1, 0, 0), tone, [0, 0, -1]);
      face(o, 'metal', plate(y0, y1, 0.65, 0.65), steel, [0, 0, 1]);
      if (hidden) continue;
      face(o, 'metal', plate(y0, y0, 0, 0.65), steel, [0, -1, 0]);
      face(o, 'metal', plate(y1, y1, 0, 0.65), steel, [0, 1, 0]);
    }
  };
  if (level < 2) {
    frame(45, 51, true, between(steel, lamp, 0.45));
    return;
  }
  for (let j = 0; j < 7; j++) {
    const y = 45 + j * 0.88;
    frame(y, y + 0.72, level === 2, steel);
    const lamps = (x0, x1) =>
      face(
        o,
        'plastic',
        [
          [x0, y + 0.1, bow(x0) - 0.07],
          [x1, y + 0.1, bow(x1) - 0.07],
          [x1, y + 0.62, bow(x1) - 0.07],
          [x0, y + 0.62, bow(x0) - 0.07],
        ],
        level === 3 ? lamp : between(steel, lamp, 0.65),
        [0, 0, -1],
      );
    for (let k = 1; level === 2 && k < cuts.length; k++) lamps(cuts[k - 1], cuts[k]);
    for (let x = -6.2; level === 3 && x < 6.3; x += 0.95) lamps(x - 0.31, x + 0.31);
  }
  for (const y of [44.8, 51]) strut(o, 'metal', [-6.7, y, 1.4], [6.7, y, 1.4], 0.2, 0.2, steel);
}

/** The two score boards stand on the rim behind the curves. */
function scoreboards(out, level) {
  for (const a of [0, Math.PI]) {
    const o = transformed(out, a, radial(a, outer(a) - 2, topY(a) + 1));
    openBox(o, 'metal', [-10, 0, -0.8], [10, 8.8, 0.5], steel, level ? '' : '-y');
    face(o, 'glass', upright(-9.6, 9.6, 0.4, 8.4, level > 1 ? -0.86 : -0.95), dark, [0, 0, -1]);
    for (const x of level > 1 ? [-7, 7] : [])
      strut(o, 'metal', [x, -2, 0], [x, 0, 0], 0.25, 0.25, steel);
  }
}

function build(out, level) {
  bowl(out, level);
  gallery(out, level);
  field(out, level);
  tent(out, level);
  floodlights(out, level);
  scoreboards(out, level);
}

// The stands lie in the earth: nobody sees them from below.
const ground = ['turf', 'plastic', 'concrete', 'metal'];
const level = (number, maxTriangles) =>
  outward((out) => build(out, number), { maxTriangles, open: ['acrylic'], ground });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
