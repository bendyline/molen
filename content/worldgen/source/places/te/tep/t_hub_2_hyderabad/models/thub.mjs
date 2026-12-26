/** Exterior of the completed Phase II incubator and its attached approaches. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  metal: { slot: 'trim', graph: 'metal_painted', metallic: 0.22, roughness: 0.57 },
  matrix: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Silver-gray perforated aluminum',
    metallic: 0.19,
    roughness: 0.49,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Deep blue-green architectural glazing',
    metallic: 0.24,
    roughness: 0.29,
  },
  pavement: { slot: 'foundation', graph: 'stone_granite', roughness: 0.87 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84 },
  steel: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Satin steel and sign accents',
    metallic: 0.16,
    roughness: 0.49,
  },
  foliage: {
    slot: 'trim',
    localRef: 'palette:#fefffe',
    name: 'Court and terrace planting',
    roughness: 0.9,
    doubleSided: true,
  },
};
// Silver-gray sheets with darker openings scattered over them in a staggered checker, as photographed.
const sheetTints = ['a1a5a8', '9ca0a3', 'a5a9ab'].map(rgb);
const openingTints = ['82878b', '888d91'].map(rgb);
const midSilver = rgb('989ca0'),
  mullion = rgb('49575d'),
  recess = rgb('283c49'),
  dark = rgb('313b41');
const steelGray = rgb('5c6367'),
  steel = rgb('b5bac0'),
  highGlass = rgb('486276'),
  glass = rgb('486d83'),
  glazingShade = rgb('537a90');
const soffit = rgb('656a71');
const courtStone = rgb('8b9397'),
  apron = rgb('878686'),
  plinth = rgb('4f5257'),
  soil = rgb('6c6657');
const grayRoof = rgb('777d7f'),
  plant = rgb('506534'),
  rootLeaf = rgb('68774e');
const reception = { x: 13.2, floor: 0.47 };

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}
function faceAt(out, slot, frame, from, to, bottom, top, offset, color) {
  const [end, positive, center, plane] = frame;
  const sign = positive ? 1 : -1;
  const p = (u, y) =>
    end ? [center + u, y, plane + sign * offset] : [plane + sign * offset, y, center + u];
  const loop = [p(from, bottom), p(to, bottom), p(to, top), p(from, top)];
  face(out, slot, end === positive ? loop : loop.reverse(), color);
}
function wrap([x0, x1, z0, z1]) {
  return [
    { frame: [true, true, (x0 + x1) / 2, z1], span: x1 - x0 },
    { frame: [true, false, (x0 + x1) / 2, z0], span: x1 - x0 },
    { frame: [false, true, (z0 + z1) / 2, x1], span: z1 - z0 },
    { frame: [false, false, (z0 + z1) / 2, x0], span: z1 - z0 },
  ];
}
function block(out, slot, [x0, x1, z0, z1], y0, y1, color) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
}
/** Two courses to a storey: the odd ones carry an opening every third sheet, the even ones every second or third. */
function sheetTint(column, course, phase) {
  const step = column + phase + (course % 4) * 2 + (course % 2);
  const open = course % 2 ? step % 5 < 2 : step % 3 === 0;
  return open ? openingTints[(column + course) % 2] : sheetTints[(column * 2 + course) % 3];
}
function skin(out, tier, plan, lo, hi, rows, phase) {
  for (const { frame, span } of wrap(plan)) {
    const far = tier === 'skyline';
    const columns = Math.max(1, Math.round(span / (far ? 120 : tier === 'district' ? 6.2 : 1.95)));
    const courses = far ? 1 : rows * 2;
    for (let i = 0; i < columns; i++) {
      const u0 = span * (i / columns - 0.5),
        u1 = span * ((i + 1) / columns - 0.5);
      for (let j = 0; j < courses; j++) {
        const y0 = lo + ((hi - lo) * j) / courses,
          y1 = lo + ((hi - lo) * (j + 1)) / courses;
        const tint = far
          ? midSilver
          : sheetTint(i, j, phase);
        faceAt(out, 'matrix', frame, u0, u1, y0, y1, 0, tint);
      }
    }
    if (!far)
      for (let j = 1; j < rows; j++) {
        const y = lo + ((hi - lo) * j) / rows;
        faceAt(out, 'metal', frame, -span / 2, span / 2, y - 0.05, y + 0.05, 0.04, mullion);
      }
  }
}
function glazedVolume(out, tier, plan, lo, hi, band = false) {
  for (const { frame, span } of wrap(plan)) {
    const cutReception = !band && !frame[0] && frame[1];
    const cutCourt = !band && frame[0] && !frame[1];
    const gap = cutReception ? [-5.25, 5.4] : cutCourt ? [-1.31, 1.29] : null;
    const portions = gap
      ? [
          [-span / 2, gap[0]],
          [gap[1], span / 2],
        ]
      : [[-span / 2, span / 2]];
    for (const [a, b] of portions) {
      const cols =
        tier === 'skyline'
          ? 1
          : Math.max(1, Math.round((b - a) / (tier === 'district' ? 4.5 : 1.94)));
      const courses = band || tier === 'skyline' ? 1 : 3;
      for (let i = 0; i < cols; i++) {
        const u0 = a + ((b - a) * i) / cols,
          u1 = a + ((b - a) * (i + 1)) / cols;
        for (let j = 0; j < courses; j++) {
          const y0 = lo + ((hi - lo) * j) / courses,
            y1 = lo + ((hi - lo) * (j + 1)) / courses;
          const tint = band
            ? highGlass
            : j === 0 && i % 3 === 0
              ? highGlass
              : (i + j) % 4 === 2 || j === 2
                ? glazingShade
                : glass;
          faceAt(out, 'glass', frame, u0, u1, y0, y1, 0, tint);
        }
        if (tier !== 'skyline' && i > 0)
          faceAt(out, 'metal', frame, u0 - 0.05, u0 + 0.05, lo, hi, 0.04, recess);
      }
    }
    if (gap) {
      faceAt(out, 'glass', frame, gap[0], gap[1], 3.2, hi, 0, glass);
      faceAt(out, 'glass', frame, gap[0], gap[1], lo, 3.16, -0.13, highGlass);
    }
    if (tier !== 'skyline' && !band)
      for (const y of [3.18, 6.2, 8.93])
        faceAt(out, 'metal', frame, -span / 2, span / 2, y - 0.05, y + 0.05, 0.075, recess);
  }
}
const inset = ([a, b, c, d], by) => [a + by, b - by, c + by, d - by];
/** A deck between the skins: its edge stays behind them. */
function roofDeck(out, plan, y) {
  block(out, 'roof', inset(plan, 0.08), y - 0.24, y, grayRoof);
}
/** The open steel frame that stands around the plant on the roof, with the sky between its posts. */
function roofFrame(out, tier, [x0, x1, z0, z1], lo, hi) {
  const half = tier === 'skyline' ? 0.3 : 0.13;
  const pitch = { skyline: 18, district: 7 }[tier] ?? 2.2;
  const rails = tier === 'skyline' ? [hi - half] : [lo + 0.5, (lo + hi) / 2, hi - half];
  for (const [along, from, to, across] of [
    [0, x0, x1, z0],
    [0, x0, x1, z1],
    [2, z0, z1, x0],
    [2, z0, z1, x1],
  ]) {
    const at = (u, y, v) => (along ? [v, y, u] : [u, y, v]);
    const count = Math.round((to - from) / pitch);
    for (let i = along ? 1 : 0; i <= (along ? count - 1 : count); i++) {
      const u = from + ((to - from) * i) / count;
      box(out, 'metal', at(u - half, lo, across - half), at(u + half, hi, across + half), steelGray);
    }
    for (const y of rails)
      box(
        out,
        'metal',
        at(from + half, y - half * 0.8, across - half * 0.7),
        at(to - half, y + half * 0.8, across + half * 0.7),
        steelGray,
      );
  }
}
function planter(out, plan, base, height = 0.42) {
  block(out, 'pavement', plan, base, base + height, plinth);
  const [a, b, c, d] = plan;
  block(
    out,
    'foliage',
    [a + 0.12, b - 0.12, c + 0.12, d - 0.12],
    base + height,
    base + height + 0.12,
    plant,
  );
}
function plantedRim(out, tier) {
  const heights = [18.0, 18.48],
    x = 16.55;
  const sidePlan = [
    [-18.95, -17.9],
    [17.55, 18.65],
  ];
  for (const [a, b] of sidePlan) {
    for (const [z0, z1] of [
      [-40, -19],
      [-15, 7],
      [11, 30],
      [33, 42.2],
    ])
      planter(out, [a, b, z0, z1], heights[0], 0.24);
    if (tier !== 'skyline')
      beam(
        out,
        'steel',
        [(a + b) * 0.5, heights[1] + 0.53, -44.0],
        [(a + b) * 0.5, heights[1] + 0.53, 44.0],
        0.09,
        0.09,
        steel,
      );
  }
  for (const z of [-42.8, 42.8]) {
    planter(out, [-15.8, 16.6, z - 0.5, z + 0.5], heights[0], 0.25);
    if (tier !== 'skyline') beam(out, 'steel', [-x, 19.0, z], [x, 19.0, z], 0.084, 0.086, steel);
  }
}
function floorSurface(out, slot, plan, height, color) {
  const [x0, x1, z0, z1] = plan;
  const p = (x, z) => [x, height(x, z), z];
  face(out, slot, [p(x0, z0), p(x0, z1), p(x1, z1), p(x1, z0)], color);
}
function recessedSoffit(out, tier) {
  const recessPlan = [-10.15, 10.35, -36.0, -13.15],
    [a, b, c, d] = recessPlan;
  const pieces = [
    [-20.75, a, -45.2, 45.3],
    [b, 20.75, -45.2, 45.3],
    [a, b, -45.2, c],
    [a, b, d, 45.3],
  ];
  for (const [x0, x1, z0, z1] of pieces)
    block(
      out,
      'metal',
      [Math.max(x0, -20.67), Math.min(x1, 20.67), Math.max(z0, -45.12), Math.min(z1, 45.22)],
      9.66,
      9.93,
      soffit,
    );
  for (const { frame, span } of wrap(recessPlan)) {
    const loop = [...frame];
    loop[1] = !frame[1];
    const segments =
      tier === 'skyline' ? 1 : Math.round(span / (tier === 'district' ? 4.25 : 1.76));
    for (let i = 0; i < segments; i++) {
      const u0 = span * (i / segments - 0.5),
        u1 = span * ((i + 1) / segments - 0.5);
      faceAt(out, 'glass', loop, u0, u1, 9.59, 14.08, 0, i % 3 === 2 ? glass : recess);
      if (tier !== 'skyline')
        faceAt(out, 'metal', loop, u0 + 0.02, u0 + 0.1, 9.59, 14.08, 0.04, mullion);
    }
  }
  block(out, 'glass', recessPlan, 14.06, 14.15, recess);
  if (tier === 'skyline' || tier === 'district') return;
  for (const [x0, x1, z0, z1] of pieces) {
    const interval = 2.65;
    for (let x = x0 + interval * 0.45; x < x1 - 0.2; x += interval)
      beam(out, 'metal', [x, 9.585, z0], [x, 9.585, z1], 0.019, 0.027, mullion);
    for (let z = z0 + interval * 0.45; z < z1 - 0.2; z += interval)
      beam(out, 'metal', [x0, 9.585, z], [x1, 9.585, z], 0.019, 0.027, mullion);
  }
}
function wrappedCantilevers(out, tier) {
  const lower = [-20.75, 20.75, -45.2, 45.3],
    upper = [-21.25, 22.15, -46.6, 46.45],
    penthouse = [-17.3, 18.1, -39.5, 39.2];
  recessedSoffit(out, tier);
  skin(out, tier, lower, 9.67, 18.05, 2, 0);
  roofDeck(out, lower, 18.05);
  glazedVolume(out, tier, [-14.9, 15.3, -38.65, 38.3], 18.07, 21.7, true);
  plantedRim(out, tier);
  block(out, 'metal', inset(upper, 0.08), 21.76, 21.95, dark);
  skin(out, tier, upper, 21.73, 37.65, 4, 2);
  roofDeck(out, upper, 37.55);
  roofFrame(out, tier, penthouse, 37.5, 42.92);
  // Lift and plant housings over the four cores, low enough to stay behind the frame.
  for (const x of [-9, 9.2])
    for (const z of [-9, 18]) {
      const lift = x > 0 && z < 0;
      block(
        out,
        'concrete',
        [x - 3.6, x + 3.6, z - 4.6, z + 4.6],
        37.5,
        lift ? 45.6 : 41.4,
        lift ? midSilver : grayRoof,
      );
    }
}
function disk(out, tier, isEnd, center, edge, radius, accent) {
  const centerPoint = isEnd ? [center[0], center[1], edge] : [edge, center[1], center[0]];
  const axis = isEnd ? 2 : 0,
    sign = Math.sign(edge);
  const backPoint = centerPoint.map((p, i) => p - (i === axis ? 0.19 * sign : 0));
  const segments = tier === 'skyline' ? 10 : 20;
  tube(out, 'steel', backPoint, centerPoint, radius, accent, segments);
  const front = centerPoint.map((p, i) => p + (i === axis ? 0.025 * sign : 0));
  tube(out, 'steel', centerPoint, front, radius * 0.88, rgb('d8dbd3'), segments);
}
function lobby(out, tier) {
  const plan = [-12.55, reception.x, -12.75, 20.9];
  block(out, 'pavement', plan, 0, reception.floor, plinth);
  glazedVolume(out, tier, plan, reception.floor, 9.8);
  for (const x of [-8.95, 9.14])
    for (const z of [-8.95, 17.95])
      block(out, 'concrete', [x - 2.1, x + 2.1, z - 2.8, z + 2.8], reception.floor, 21.93, dark);
  if (tier === 'skyline') return;
  const frames = [
    [
      [false, true, (plan[2] + plan[3]) / 2, reception.x],
      [-5.28, -3.4, -1.54, 0, 1.53, 3.4, 5.38],
    ],
    [
      [true, false, (plan[0] + plan[1]) * 0.5, plan[2]],
      [-1.31, 0, 1.29],
    ],
  ];
  for (const [frame, doors] of frames) {
    for (const u of doors)
      faceAt(out, 'steel', frame, u - 0.063, u + 0.063, reception.floor, 3.19, 0.025, steel);
    faceAt(out, 'steel', frame, doors[0], doors.at(-1), 3.1, 3.21, 0.016, steel);
  }
  tube(
    out,
    'glass',
    [12.64, reception.floor, 4.09],
    [12.64, 3.07, 4.09],
    1.22,
    highGlass,
    tier === 'district' ? 8 : 16,
  );
}
function gradientAt(z) {
  return (z - 3) * 0.005;
}
function entryFloor(out, tier) {
  const ground = (x, z) => gradientAt(z);
  const { x, floor } = reception;
  const stairFront = 18.08;
  const land = [x, stairFront, -2.65, 10.8];
  block(out, 'pavement', land, 0, floor, plinth);
  for (let i = 0; i < 3; i++)
    block(
      out,
      'pavement',
      [stairFront + 0.29 * i, stairFront + 0.29 * (i + 1), land[2], land[3]],
      0,
      floor - 0.138 * (i + 1),
      plinth,
    );
  for (const [outside, inside] of [
    [-10.75, land[2]],
    [19.05, land[3]],
  ]) {
    const a = Math.min(outside, inside),
      b = Math.max(outside, inside);
    const near = 16.27,
      far = 18.13;
    const ramp = (x, z) =>
      ground(x, outside) + ((floor - ground(x, outside)) * (z - outside)) / (inside - outside);
    floorSurface(out, 'pavement', [near, far, a, b], ramp, plinth);
    if (tier === 'skyline') continue;
    for (const x of [near + 0.11, far - 0.11]) {
      face(
        out,
        'pavement',
        [
          [x, ground(x, a) - 0.02, a],
          [x, ramp(x, a), a],
          [x, ramp(x, b), b],
          [x, ground(x, b) - 0.02, b],
        ],
        plinth,
      );
      for (const h of [0.52, 0.95])
        beam(out, 'steel', [x, ramp(x, a) + h, a], [x, ramp(x, b) + h, b], 0.027, 0.033, steel);
      for (const t of [0, 0.28, 0.55, 0.82, 1]) {
        const z = a + (b - a) * t;
        beam(out, 'steel', [x, ramp(x, z), z], [x, ramp(x, z) + 0.95, z], 0.037, 0.037, steel);
      }
    }
  }
}
function palm(out, x, z, y, scale) {
  const top = [x + 0.16, y + 3.88 * scale, z + 0.18];
  tube(out, 'pavement', [x, y, z], top, 0.145 * scale, soil, 6);
  for (let i = 0; i < 7; i++) {
    const a = i * ((2 * Math.PI) / 7) + 0.25,
      c = Math.cos(a),
      s = Math.sin(a);
    const u = [top[0] + c * 0.79 * scale, top[1] + 0.48 * scale, top[2] + s * 0.79 * scale];
    const v = [top[0] + c * 1.78 * scale, top[1] - 0.4 * scale, top[2] + s * 1.78 * scale];
    const p = [u[0] - s * 0.25 * scale, u[1] - 0.04, u[2] + c * 0.25 * scale];
    const q = [u[0] + s * 0.25 * scale, u[1] - 0.04, u[2] - c * 0.25 * scale];
    const tint = i % 2 ? plant : rootLeaf;
    for (const triangle of [
      [top, p, v],
      [top, v, q],
    ])
      out.addTriangle(
        'foliage',
        'palette:#ffffff',
        triangle,
        normalFor(...triangle),
        [
          [0, 0],
          [0, 1],
          [1, 1],
        ],
        tint,
      );
  }
}
/** Paving with an edge that goes into the ground, where the graded terrain lies a little lower. */
function paved(out, tier, plan, height, color) {
  floorSurface(out, 'pavement', plan, height, color);
  if (tier === 'skyline' || tier === 'district') return;
  const [x0, x1, z0, z1] = plan;
  const drop = 0.5;
  for (const [a, b] of [
    [[x0, z0], [x0, z1]],
    [[x0, z1], [x1, z1]],
    [[x1, z1], [x1, z0]],
    [[x1, z0], [x0, z0]],
  ]) {
    const p = ([x, z], by) => [x, height(x, z) - by, z];
    face(out, 'pavement', [p(a, drop), p(b, drop), p(b, 0), p(a, 0)], color);
  }
}
function outerGround(out, tier) {
  const near = (x, z) => gradientAt(z);
  const court = (x, z) => 0.18 + 0.01 * (z + 13);
  const lane = [19.03, 35.4, -45.9, 53.95];
  const driveway = (x, z) =>
    near(x, z) + 0.069 * Math.min(1, (z - lane[2]) / 1.65, (lane[3] - z) / 1.65);
  const seams = [lane[2], lane[2] + 1.65, lane[3] - 1.65, lane[3]];
  for (let i = 1; i < seams.length; i++)
    floorSurface(out, 'pavement', [lane[0], lane[1], seams[i - 1], seams[i]], driveway, apron);
  paved(out, tier, [-20.7, 19.02, -47.4, -12.75], court, courtStone);
  paved(out, tier, [-22.4, 19.02, 20.9, 47.6], near, courtStone);
  paved(out, tier, [-22.4, -12.55, -12.75, 20.9], near, courtStone);
  floorSurface(out, 'pavement', [13.2, 19.03, -12.75, 20.9], near, courtStone);
  floorSurface(
    out,
    'pavement',
    [-1.84, 2.5, -17.25, -12.75],
    (x, z) => court(x, -17.25) + ((reception.floor - court(x, -17.25)) * (z + 17.25)) / 4.5,
    plinth,
  );
  entryFloor(out, tier);
  if (tier === 'skyline') return;
  for (let z = lane[2] + 2; z < lane[3] - 3.5; z += 6.65)
    floorSurface(
      out,
      'pavement',
      [lane[0], lane[1], z, z + 1.82],
      (x, z) => driveway(x, z) + 0.013,
      plinth,
    );
  for (const x of [-15.75, 14.35])
    for (const [a, b] of [
      [-39, -30.2],
      [-27.3, -19.1],
    ]) {
      const y = court(x, (a + b) / 2);
      planter(out, [x - 1.48, x + 1.48, a, b], y);
      if (tier !== 'district') palm(out, x + 0.21, (a + b) / 2, y + 0.44, 1.02);
    }
  for (const [a, b] of [
    [-30.4, -19.1],
    [17.5, 27.5],
    [31.1, 37.1],
  ]) {
    planter(out, [33.2, 35.15, a, b], near(33.2, (a + b) * 0.5));
    if (tier !== 'district') palm(out, 34.15, (a + b) / 2, near(33.2, (a + b) * 0.5) + 0.45, 1.06);
  }
}
function model(out, tier) {
  lobby(out, tier);
  wrappedCantilevers(out, tier);
  disk(out, tier, false, [42.4, 33.1], -21.29, 2.3, rgb('b5372f'));
  disk(out, tier, true, [-18.1, 33.1], 46.49, 2.3, rgb('7f978d'));
  outerGround(out, tier);
}
const LAYERS = {
  over: ['pavement', 'roof', 'concrete', 'matrix', 'glass', 'metal', 'steel', 'foliage'],
};
const level = (tier) =>
  layered(outward((out) => model(out, tier), { open: ['foliage'] }), LAYERS);
export const buildSkyline = level('skyline');
export const buildDistrict = level('district');
export const buildStreet = level('street');
export const buildCloseup = level('closeup');
