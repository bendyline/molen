import {
  areaSign,
  cap,
  edge,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  sillar: surface('wall', 'stone_limestone_weathered', 0.94),
  cut: surface('foundation', 'stone_limestone_raw', 0.91),
  molding: surface('trim', 'stone_ashlar', 0.86),
  roof: surface('roof', 'concrete_plain', 0.94),
  wood: surface('door', 'wood_plain', 0.89),
  metal: surface('trim', 'metal_painted', 0.79, 0.18),
  shade: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Unlit exterior recess',
    roughness: 0.96,
  },
};
const c = palette({
  shell: 'd1c8b9',
  plate: 'dcd2c2',
  pink: 'd6c5b9',
  weather: 'b6a99c',
  ridge: 'e1d8c9',
  stone: 'c9bca9',
  step: '7c7971',
  roof: 'c8beaf',
  patina: '82756b',
  timber: '604832',
  doorPanel: '775637',
  iron: '373530',
  bronze: '60503b',
  blueGray: '4f5c61',
  glass: '313a3b',
  shadow: '544a42',
  clock: 'c6b389',
});
const [U, V] = plan.axis;
const global = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const map = (o) => ({
  addTriangle: (s, r, p, n, u, cl) => o.addTriangle(s, r, p.map(global), global(n), u, cl),
  addQuad: (s, r, p, n, u, cl) => o.addQuad(s, r, p.map(global), global(n), u, cl),
  addConvexPolygon: (s, r, p, n, u, cl) =>
    o.addConvexPolygon(s, r, p.map(global), global(n), u, cl),
});
const [L, R] = plan.plazaFront;
const southZ = (x) => mix(L[1], R[1], (x - L[0]) / (R[0] - L[0]));
const bodyLow = -3.2,
  mainTop = 13.86;
const pairs = (a) => a.map((p, i) => [p, a[(i + 1) % a.length]]);
const rect = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];
const tone = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const shade = (p, t) => p.map((x) => x * t);
const rand = (x, y) => ((x * x * 61 + y * y * 79 + 17 * x + 31 * y + 783) % 2053) / 2052;
const front = { p: (x, y, inset = 0) => [x, y, southZ(x) + inset], normal: [0, 0, 1] };
const flip = (w) => ({ p: w.p, normal: w.normal.map((x) => -x) });
const polyArea = (o) => pairs(o).reduce((a, [p, q]) => a + p[0] * q[1] - p[1] * q[0], 0);

function plane(o, s, w, l, r, b, t, d, p) {
  face(o, s, [w.p(l, b, d), w.p(r, b, d), w.p(r, t, d), w.p(l, t, d)], w.normal, p);
}
function sheet(o, s, w, polygon, d, p, holes = []) {
  const points = [polygon, ...holes].flat();
  let cursor = polygon.length;
  const x = earcut(
    points.flat(),
    holes.map((h) => {
      const start = cursor;
      cursor += h.length;
      return start;
    }),
  );
  for (let i = 0; i < x.length; i += 3)
    face(
      o,
      s,
      x.slice(i, i + 3).map((j) => w.p(...points[j], d)),
      w.normal,
      p,
    );
}
function reveal(o, s, w, polygon, a, b, p, inner = true) {
  const hh = polygon.reduce((v, q) => v.map((x, i) => x + q[i] / polygon.length), [0, 0]);
  for (const [x, y] of pairs(polygon)) {
    const q = w.p(...x, a),
      r = w.p(...y, a);
    const middle = w.p(mix(x[0], y[0], 0.5), mix(x[1], y[1], 0.5), a);
    const toward = w.p(...hh, a).map((v, i) => (v - middle[i]) * (inner ? 1 : -1));
    face(o, s, [q, r, w.p(...y, b), w.p(...x, b)], toward, p);
  }
}
function surround(o, s, w, a, b, d, p) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const patch = [a[i], a[j], b[j], b[i]];
    if (Math.abs(polyArea(patch)) < 1e-8) continue;
    face(
      o,
      s,
      patch.map((q) => w.p(...q, d)),
      w.normal,
      p,
    );
  }
}
const arched = (x, r, y, sy, h, steps) => [
  [x - r, y],
  [x + r, y],
  ...Array.from({ length: steps + 1 }, (_, i) => [
    x + r * Math.cos((Math.PI * i) / steps),
    sy + h * Math.sin((Math.PI * i) / steps),
  ]),
];
const oval = (x, y, rx, ry, n) =>
  Array.from({ length: n }, (_, i) => [
    x + rx * Math.cos((i * 2 * Math.PI) / n),
    y + ry * Math.sin((i * 2 * Math.PI) / n),
  ]);
const radialOuter = (shape, xc, yc, t) => shape.map(([x, y]) => [mix(xc, x, t), mix(yc, y, t)]);
function blockAt(o, s, w, a, b, lo, hi, out, back, col) {
  const p = [
    [a, out],
    [b, out],
    [b, back],
    [a, back],
  ].map(([x, d]) => {
    const [u, , v] = w.p(x, 0, d);
    return [u, v];
  });
  const aSign = areaSign(p);
  for (const [u, v] of pairs(p)) {
    const wall = edge(u, v, aSign);
    plane(o, s, wall, 0, wall.length, lo, hi, 0, col);
  }
  cap(o, s, p, hi, col);
}

function stack(o, x, z, low, high, r, level, stone = c.ridge) {
  const h = high - low;
  const n = [4, 5, 8, 13][level];
  const rows = [
    [low, 0.88 * r],
    [low + h * 0.033, r],
    [low + h * 0.067, 0.86 * r],
    [low + h * 0.82, 0.7 * r],
    [low + h * 0.87, 0.81 * r],
    [low + h * 0.923, r],
    [high, 1.038 * r],
  ];
  const keep = [
    [0, 6],
    [0, 3, 6],
    [0, 1, 3, 6],
    [0, 1, 2, 3, 4, 5, 6],
  ][level];
  lathe(
    o,
    'cut',
    [x, z],
    keep.map((i) => [...rows[i], rows[i][1]]),
    n,
    stone,
  );
  if (level < 3) return;
  for (let i = 0; i < (level === 3 ? 8 : 5); i++) {
    const a = (i * 2 * Math.PI) / (level === 3 ? 8 : 5);
    const start = [x + 0.64 * r * Math.cos(a), high - 0.13 * h, z + 0.64 * r * Math.sin(a)];
    const end = [x + 0.99 * r * Math.cos(a), high - 0.04 * h, z + 0.99 * r * Math.sin(a)];
    tube(o, 'molding', start, end, 0.115 * r, c.plate, 4);
  }
}
function cornice(o, w, a, b, y, d, level, scale = 1) {
  const bands =
    level <= 1
      ? [[0, 0.29, 0.11]]
      : [
          [0, 0.28, 0.125],
          [0.28, 0.13, 0.21],
          [0.41, 0.087, 0.27],
          [0.497, 0.177, 0.35],
        ];
  for (const [v, h, o0] of bands)
    blockAt(
      o,
      'molding',
      w,
      a,
      b,
      y + scale * v,
      y + scale * (v + h),
      d + o0 * scale,
      d - 0.12,
      c.ridge,
    );
  if (level !== 3) return;
  const steps = Math.max(1, Math.round((b - a) / 0.342));
  for (let i = 0; i < steps; i++) {
    const m = mix(a, b, (i + 0.52) / steps);
    blockAt(
      o,
      'cut',
      w,
      m - 0.057,
      m + 0.057,
      y + 0.308 * scale,
      y + 0.388 * scale,
      d + 0.278 * scale,
      d + 0.1,
      c.plate,
    );
  }
}
function door(o, w, x, r, b, sy, rise, d, level, wood = true) {
  const count = [6, 9, 16, 23][level];
  const opening = arched(x, r, b, sy, rise, count);
  const outer = arched(x, r + 0.23, b - 0.1, sy, rise + 0.24, count);
  surround(o, 'cut', w, opening, outer, d + 0.082, c.plate);
  reveal(o, 'cut', w, outer, d + 0.082, d, c.weather);
  reveal(o, 'molding', w, opening, d + 0.082, d - 0.43, c.patina);
  if (!wood) return opening;
  sheet(o, 'wood', w, opening, d - 0.43, c.timber);
  if (level < 2) return opening;
  for (let row = 0; row < (level === 3 ? 7 : 5); row++) {
    const h = ((sy - b) * 0.91) / (level === 3 ? 7 : 5);
    for (let i = 0; i < 4; i++) {
      const left = x - r + 0.085 + ((2 * r - 0.17) * i) / 4;
      const right = x - r + 0.085 + ((2 * r - 0.17) * (i + 1)) / 4 - 0.043;
      const y = b + h * row + 0.055;
      plane(
        o,
        'wood',
        w,
        left,
        right,
        y,
        y + h - 0.071,
        d - 0.414,
        tone(c.timber, c.doorPanel, 0.45 + 0.48 * rand(i, row)),
      );
    }
  }
  if (level > 1)
    for (const dx of [-0.15, 0.15])
      blockAt(
        o,
        'metal',
        w,
        x + dx - 0.036,
        x + dx + 0.036,
        b + 1.15,
        b + 1.36,
        d - 0.358,
        d - 0.43,
        c.iron,
      );
  return opening;
}

function facadeOpening(o, w, x, y, r, ry, d, level) {
  const hole = oval(x, y, r, ry, [8, 12, 21, 27][level]);
  const outer = radialOuter(hole, x, y, 1.23);
  surround(o, 'cut', w, hole, outer, d + 0.082, c.ridge);
  reveal(o, 'cut', w, hole, d + 0.082, d - 0.215, c.patina);
  sheet(o, 'shade', w, hole, d - 0.21, c.glass);
  if (level > 0) {
    plane(o, 'metal', w, x - 0.032, x + 0.032, y - 0.73 * ry, y + 0.73 * ry, d - 0.15, c.iron);
    for (const yy of [-0.26, 0.26])
      plane(
        o,
        'metal',
        w,
        x - r * 0.78,
        x + r * 0.78,
        y + yy * ry - 0.019,
        y + yy * ry + 0.019,
        d - 0.148,
        c.iron,
      );
  }
}
function shallowWindow(o, w, x, y, r, h, d, level) {
  const pane = rect(x - r, y, x + r, y + h);
  const trim = rect(x - r - 0.16, y - 0.08, x + r + 0.16, y + h + 0.16);
  surround(o, 'molding', w, pane, trim, d + 0.078, c.ridge);
  reveal(o, 'cut', w, pane, d + 0.078, d - 0.15, c.patina);
  sheet(o, 'shade', w, pane, d + 0.013, c.glass);
  if (level >= 2) {
    const p = rect(x - r * 0.64, y + 0.12, x + r * 0.64, y + h - 0.13);
    sheet(o, 'shade', w, p, d + 0.021, c.glass);
    plane(o, 'metal', w, x - 0.023, x + 0.023, y, y + h, d + 0.045, c.iron);
  }
  const rooflet = [
    [x - r - 0.24, y + h + 0.21],
    [x + r + 0.24, y + h + 0.21],
    [x, y + h + 0.84],
  ];
  sheet(o, 'molding', w, rooflet, d + 0.19, c.ridge);
  reveal(o, 'molding', w, rooflet, d + 0.21, d + 0.1, c.stone, false);
}
function closedWall(o, pts, y0, y1, slot = 'sillar', p = c.shell, level = 0) {
  const sign = areaSign(pts);
  for (const [a, b] of pairs(pts)) {
    const w = edge(a, b, sign);
    plane(o, slot, w, 0, w.length, y0, y1, 0, p);
  }
  if (level > 0) cap(o, 'roof', pts, y1, c.roof);
}
function baseFabric(o, level) {
  const ring = plan.body;
  const aa = areaSign(ring);
  for (const [[a, b], i] of pairs(ring).map((v, i) => [v, i])) {
    if (i === ring.length - 1) continue;
    const w = edge(a, b, aa);
    plane(o, 'sillar', w, 0, w.length, bodyLow, mainTop, 0, i % 2 ? c.shell : c.pink);
    if (level > 0 && w.length > 3)
      cornice(o, w, 0, w.length, mainTop - 0.44, 0.045, level <= 2 ? 1 : 2, 0.65);
  }
  cap(o, 'roof', ring, mainTop - 0.075, c.roof);
  const block = [
    [L[0] + 0.8, -13.9],
    [40.8, -13.9],
    [43.5, 11.9],
    [L[0] + 0.8, 12.2],
  ];
  cap(o, 'roof', block, mainTop + 0.31, c.roof);
  const roofCentres = plan.roofStrips.map((poly) =>
    poly.reduce((s, k) => s.map((t, i) => t + k[i] / poly.length), [0, 0]),
  );
  for (const [i, poly] of plan.roofStrips.entries()) {
    const [x, z] = roofCentres[i];
    closedWall(o, poly, mainTop - 0.12, mainTop + 0.51, 'cut', c.stone, 1);
    const low = Math.min(...poly.map((a) => a[0])),
      high = Math.max(...poly.map((a) => a[0]));
    const deep = Math.max(...poly.map((a) => Math.abs(a[1] - z)));
    const flap = (left) => [
      [low, mainTop + 0.51, z + left * deep],
      [high, mainTop + 0.51, z + left * deep],
      [high, mainTop + 1.55, z],
      [low, mainTop + 1.55, z],
    ];
    for (const side of [-1, 1]) face(o, 'roof', flap(side), [0, 1, 0], c.roof);
    if (level > 1) {
      tube(o, 'molding', [low, mainTop + 1.55, z], [high, mainTop + 1.55, z], 0.074, c.stone, 5);
    }
  }
  const yards = [
    [-53.9, -25.4, -34.3, -14.44, 5.9],
    [-31.7, -26.7, -17.2, -14.21, 8.2],
    [-9.8, -25.9, -2.5, -14.41, 6.4],
    [3.4, -25.5, 11.53, -14.24, 8.35],
    [15.9, -24.8, 24.0, -14.36, 5.91],
    [26.03, -29.1, 39.3, -14.4, 9.83],
    [41.1, -29.5, 50.95, -6.9, 8.51],
  ];
  for (const [i, [a, z, b, w, h]] of yards.entries()) {
    const q = rect(a, z, b, w);
    closedWall(o, q, bodyLow, h, 'sillar', i % 2 ? c.pink : c.shell, 1);
    if (level < 2) continue;
    for (const [p, r] of [pairs(q)[0], pairs(q)[1]]) {
      const wall = edge(p, r, areaSign(q));
      cornice(o, wall, 0, wall.length, h - 0.36, 0.01, Math.min(2, level), 0.51);
      for (let j = 0; j < Math.round(wall.length / 3.6); j++) {
        const q = (j + 0.6) * 3.2;
        if (q + 0.57 < wall.length - 0.2) {
          const lw = 0.51 + 0.06 * rand(i, j);
          const t = rect(q - lw, h - 3.6, q + lw, h - 1.78);
          sheet(o, 'shade', wall, t, 0.012, c.glass);
          surround(o, 'cut', wall, t, radialOuter(t, q, h - 2.69, 1.15), 0.052, c.ridge);
        }
      }
    }
  }
}

const towerPositions = [-23.65, 23.25];
const portals = [
  [-34.4, 1.42, 4.86, 1.42],
  [0.1, 2.06, 5.66, 1.9],
  [35.6, 1.48, 5.1, 1.48],
];
function mainside(o, level) {
  if (level === 0) {
    plane(o, 'sillar', front, L[0], R[0], bodyLow, mainTop, 0, c.shell);
    for (const [x, r, sy, hi] of portals)
      sheet(o, 'shade', front, arched(x, r, 0.41, sy, hi, 5), 0.011, c.timber);
    for (const x of [-39.7, -28.9, -18.18, -13.25, -5.25, 5.53, 13.15, 18.6, 28.8, 40.4]) {
      plane(o, 'cut', front, x - 0.28, x + 0.28, 0.44, 13.25, 0.024, c.ridge);
    }
    plane(o, 'molding', front, L[0], R[0], 13.44, 13.72, 0.041, c.ridge);
    sheet(
      o,
      'cut',
      front,
      [
        [-5.85, 13.91],
        [6.07, 13.91],
        [0.12, 16.64],
      ],
      0.07,
      c.plate,
    );
    return;
  }
  const low = 0.47,
    sp = mainTop;
  const mouths = portals.map(([x, r, sy, hi]) => arched(x, r, low, sy, hi, [6, 9, 16, 23][level]));
  const circular = towerPositions.map((x) => oval(x, 4.33, 0.56, 1.06, [8, 12, 21, 27][level]));
  sheet(o, 'sillar', front, rect(L[0], bodyLow, R[0], sp), 0, c.shell, [...mouths, ...circular]);
  for (const [x, r, sy, hi] of portals) door(o, front, x, r, low, sy, hi, 0, level);
  for (const x of towerPositions) facadeOpening(o, front, x, 4.33, 0.56, 1.06, 0, level);
  cornice(o, front, L[0], R[0], 7.57, 0.02, Math.min(level, 2), 0.68);
  cornice(o, front, L[0], R[0], 13.29, 0.1, level, 0.97);
  const layout = [
    -42, -39.7, -30.04, -28.9, -18.18, -16.05, -13.25, -8.16, -5.25, -3.3, 3.5, 5.53, 8.19, 13.15,
    16.31, 18.6, 28.8, 30.5, 40.4, 42.66, 46.01,
  ];
  const columns = level === 1 ? layout.filter((_, i) => i % 2 === 0) : layout;
  for (const [i, x] of columns.entries()) {
    const [, , z] = front.p(x, 0, 0.24);
    stack(o, x, z, 0.82, 7.75, i % 3 === 0 ? 0.37 : 0.305, level);
    stack(o, x, z, 8.17, 13.22, i % 3 === 0 ? 0.42 : 0.325, level, c.plate);
    if (level > 1) blockAt(o, 'cut', front, x - 0.52, x + 0.52, 0.41, 0.89, 0.61, -0.06, c.plate);
  }
  for (const x of [-37.1, -12.43, -8.79, -0.02, 9.1, 13.08, 34.8, 39.58])
    if (level === 1) {
      plane(o, 'shade', front, x - 0.52, x + 0.52, 9.15, 11.58, 0.012, c.glass);
    } else {
      shallowWindow(o, front, x, 9.15, x === -0.02 ? 0.72 : 0.49, 2.43, 0, level);
    }
  const gable = [
    [-5.85, 13.91],
    [6.07, 13.91],
    [0.12, 16.64],
  ];
  sheet(o, 'cut', front, gable, 0.07, c.plate);
  reveal(o, 'cut', front, gable, 0.07, -1.19, c.stone, false);
  const border = radialOuter(gable, 0.12, 14.77, 1.103);
  surround(o, 'molding', front, gable, border, 0.278, c.ridge);
  reveal(o, 'molding', front, border, 0.278, 0.104, c.plate, false);
  if (level >= 2) {
    for (let i = 0; i < 19; i++) {
      const x = mix(-5.55, 5.76, (i + 0.5) / 19);
      plane(o, 'molding', front, x - 0.096, x + 0.096, 13.96, 14.145, 0.306, c.plate);
    }
  }
  for (const [i, x] of towerPositions.entries()) {
    const dd = i === 1 ? 1.1 : 0.94;
    cornice(o, front, x - 3.28, x + 3.28, 13.45, 0.41, Math.min(2, level), 0.79);
    if (i === 1) clock(o, front, x, 10.9, dd, level);
    else {
      const q = rect(x - 1.12, 9.7, x + 1.12, 11.96);
      sheet(o, 'cut', front, q, 0.092, c.weather);
      surround(o, 'molding', front, q, radialOuter(q, x, 10.83, 1.135), 0.16, c.ridge);
    }
  }
}
function clock(o, w, x, y, r, level) {
  const n = [10, 16, 24, 32][level];
  const q = oval(x, y, r, r, n);
  sheet(o, 'metal', w, q, 0.105, c.blueGray);
  surround(o, 'molding', w, q, radialOuter(q, x, y, 1.18), 0.135, c.ridge);
  if (level === 0) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      angle = [
        [0.73, -0.014],
        [0.82, -0.013],
        [0.82, 0.013],
        [0.73, 0.014],
      ];
    const p = angle.map(([t, s]) => [
      x + (Math.cos(a) * t - Math.sin(a) * s) * r,
      y + (Math.sin(a) * t + Math.cos(a) * s) * r,
    ]);
    sheet(o, 'metal', w, p, 0.157, c.clock);
  }
  const draw = (minute, len) => {
    const a = minute * Math.PI * 2;
    const end = w.p(x + len * Math.sin(a), y + len * Math.cos(a), 0.181);
    tube(o, 'metal', w.p(x, y, 0.18), end, 0.024, c.clock, 4);
  };
  draw(0.092, r * 0.62);
  draw(0.3, r * 0.75);
}

function ringWithRadius(x, z, r, n, a = 0) {
  return Array.from({ length: n }, (_, i) => [
    x + r * Math.cos(a + (i * 2 * Math.PI) / n),
    z + r * Math.sin(a + (i * 2 * Math.PI) / n),
  ]);
}
function towerShape(o, x, z, level) {
  const square = (r) => rect(x - r, z - r, x + r, z + r);
  closedWall(o, square(3.27), 12.78, 14.99, 'cut', c.stone, 1);
  towerStage(o, square(3.02), 14.98, 22.49, 2.47, 19.38, level, false);
  lathe(
    o,
    'molding',
    [x, z],
    [
      [22.34, 4.53, 4.53],
      [22.71, 4.42, 4.42],
      [23.78, 3.36, 3.36],
      [24.76, 3.12, 3.12],
    ],
    4,
    c.plate,
    { rotation: Math.PI / 4 },
  );
  if (level >= 2) {
    const shoulder = square(2.76);
    for (const [a, b] of pairs(shoulder))
      facadeOpening(o, edge(a, b, areaSign(shoulder)), 2.76, 23.32, 0.43, 0.42, 0.058, level);
  }
  const high = ringWithRadius(x, z, 2.63, 8, Math.PI / 8);
  closedWall(o, high, 24.63, 25.51, 'cut', c.plate, 1);
  towerStage(o, high, 25.5, 31.58, 0.91, 28.84, level, true);
  lathe(
    o,
    'molding',
    [x, z],
    [
      [31.51, 2.77, 2.77],
      [31.94, 2.88, 2.88],
      [32.15, 2.59, 2.59],
    ],
    8,
    c.ridge,
    { rotation: Math.PI / 8 },
  );
  const layers = [
    [32.05, 2.01, 2.01],
    [32.84, 1.65, 1.65],
    [35.58, 0.58, 0.58],
    [36.88, 0.27, 0.27],
    [37.22, 0.115, 0.115],
  ];
  lathe(o, 'cut', [x, z], layers, 8, c.ridge, { rotation: Math.PI / 8 });
  if (level > 0) {
    for (const [u, v] of ringWithRadius(x, z, 2.53, 4, Math.PI / 4))
      lathe(
        o,
        'cut',
        [u, v],
        [
          [31.83, 0.41, 0.41],
          [32.44, 0.27, 0.27],
          [33.66, 0.029, 0.029],
        ],
        5,
        c.plate,
      );
  }
  lathe(
    o,
    'metal',
    [x, z],
    [
      [37.09, 0.128, 0.128],
      [37.39, 0.33, 0.33],
      [37.67, 0.115, 0.115],
    ],
    level === 0 ? 5 : 9,
    c.iron,
  );
  tube(o, 'metal', [x, 37.64, z], [x, 38.56, z], 0.034, c.iron, 5);
  tube(o, 'metal', [x - 0.343, 38.23, z], [x + 0.343, 38.23, z], 0.032, c.iron, 5);
}
function towerStage(o, p, lo, hi, width, sy, level, upper) {
  if (level === 0) {
    closedWall(o, p, lo, hi, 'cut', c.plate, 1);
    const w = edge(p[2], p[3], areaSign(p));
    const r = Math.min(w.length * 0.219, width * 0.5);
    sheet(
      o,
      'shade',
      w,
      arched(w.length * 0.5, r, lo + 0.4, sy, upper ? 0.89 : 1.25, 5),
      0.012,
      c.shadow,
    );
    return;
  }
  const sign = areaSign(p);
  for (const [[a, b], i] of pairs(p).map((e, i) => [e, i])) {
    const w = edge(a, b, sign);
    const r = Math.min(w.length * 0.222, width * 0.5);
    const mid = w.length * 0.5;
    if (level === 1 && upper && i % 2 === 0) {
      plane(o, 'cut', w, 0, w.length, lo, hi, 0, c.plate);
      continue;
    }
    const h = upper ? 0.93 : 1.36;
    const n = [4, 7, 13, 18][level];
    const arch = arched(mid, r, lo + 0.31, sy, h, n);
    const outline = rect(0, lo, w.length, hi);
    sheet(o, 'cut', w, outline, 0, c.plate, [arch]);
    sheet(o, 'cut', flip(w), outline, -0.47, c.stone, [arch]);
    reveal(o, 'cut', w, arch, 0, -0.47, c.weather);
    if (level > 1 || (!upper && i === 2)) {
      const frame = arched(mid, r + 0.138, lo + 0.24, sy, h + 0.14, n);
      surround(o, 'molding', w, arch, frame, 0.056, c.ridge);
    }
    if (level > 1 || (!upper && i % 2 === 0)) {
      for (const u of [mid - r - 0.3, mid + r + 0.3]) {
        const [x, , z] = w.p(u, 0, 0.043);
        stack(o, x, z, lo + 0.33, sy + 0.06, upper ? 0.169 : 0.262, level);
      }
      cornice(o, w, 0, w.length, hi - 0.6, 0, Math.min(2, level), 0.65);
    }
    if (!upper && i === 2 && level > 0) {
      const [x, , z] = w.p(mid, 0, -0.61);
      lathe(
        o,
        'metal',
        [x, z],
        [
          [sy - 1.4, 0.57, 0.57],
          [sy - 1.14, 0.44, 0.44],
          [sy - 0.55, 0.31, 0.31],
          [sy - 0.12, 0.12, 0.12],
        ],
        level > 2 ? 15 : 8,
        c.bronze,
      );
    }
  }
  cap(o, 'cut', p, lo, c.stone);
  cap(o, 'molding', p, hi, c.plate);
}

function gateway(o, x, axis, side, level) {
  const w = { p: (u, y, d = 0) => [axis + side * d, y, u], normal: [side, 0, 0] };
  const r = 2.39,
    floor = side < 0 ? -1.32 : 1.58,
    sy = 7.27,
    rise = 2.57,
    top = 11.88;
  const left = x - 4.24,
    right = x + 4.21;
  const open = arched(x, r, floor, sy, rise, [6, 10, 17, 25][level]);
  const body = rect(left, bodyLow, right, top);
  sheet(o, 'sillar', w, body, 0, c.pink, [open]);
  sheet(o, 'sillar', flip(w), body, -2.36, c.shell, [open]);
  reveal(o, 'cut', w, open, 0, -2.36, c.stone);
  reveal(o, 'cut', w, body, 0, -2.36, c.stone, false);
  surround(
    o,
    'molding',
    w,
    open,
    arched(x, r + 0.28, floor - 0.12, sy, rise + 0.28, [6, 10, 17, 25][level]),
    0.125,
    c.ridge,
  );
  cornice(o, w, left - 0.19, right + 0.19, top - 0.55, 0.14, level, 0.93);
  if (level > 0) {
    for (const dx of [-3.46, -2.89, 2.89, 3.46]) {
      const [e, , n] = w.p(x + dx, 0, 0.38);
      stack(o, e, n, floor + 0.05, top - 0.7, 0.34, level);
    }
  }
  if (level >= 2) {
    for (let i = 0; i < 16; i++) {
      const q = mix(x - r + 0.1, x + r - 0.1, i / 15);
      const wall =
        sy - 0.24 + rise * 0.76 * Math.sqrt(Math.max(0, 1 - ((q - x) / r) * ((q - x) / r)));
      tube(o, 'metal', w.p(q, floor, -1.45), w.p(q, Math.min(3.64, wall), -1.45), 0.027, c.iron, 4);
    }
    for (const y of [0.75, 2.12, 3.36])
      tube(o, 'metal', w.p(x - r, y, -1.45), w.p(x + r, y, -1.45), 0.03, c.iron, 4);
  }
}
function stairAndRail(o, level) {
  const widths = [
    [-43.1, -14.4],
    [-14.4, 16.2],
    [16.2, 48.2],
  ];
  const stairTops = [0.12, 0.62, 1.24];
  for (const [i, [a, b]] of widths.entries()) {
    const crest = stairTops[i];
    const land = [];
    for (let j = 0; j < 3; j++) land.push([crest - 0.19 * j, 1.2 + j * 0.4]);
    for (const [top, run] of level === 0 ? land.slice(0, 1) : land)
      blockAt(o, 'cut', front, a, b, bodyLow, top, run, -0.064, c.step);
  }
  if (level < 2) return;
  const boundaries = [-42.8, -34.4, -13.5, 0.1, 16.4, 35.6, 47.8];
  for (const [i, [l, r]] of boundaries
    .slice(1)
    .map((q, i) => [boundaries[i], q])
    .entries()) {
    const a = l + (i % 2 === 0 ? 0.36 : 1.92),
      b = r - (i % 2 === 0 ? 1.92 : 0.36);
    if (b - a < 1.0) continue;
    const base = a < -14.4 ? 0.16 : a < 16.2 ? 0.6 : 1.04;
    const far = 2.11;
    tube(o, 'metal', front.p(a, base + 0.98, far), front.p(b, base + 0.98, far), 0.045, c.iron, 4);
    tube(o, 'metal', front.p(a, base + 0.12, far), front.p(b, base + 0.12, far), 0.041, c.iron, 4);
    const n = Math.ceil((b - a) / (level === 3 ? 0.49 : 0.95));
    for (let j = 0; j <= n; j++) {
      const x = mix(a, b, j / n);
      tube(
        o,
        'metal',
        front.p(x, base + 0.035, far),
        front.p(x, base + 1.1, far),
        j % 6 === 0 ? 0.044 : 0.018,
        c.iron,
        4,
      );
    }
  }
}

function build(d, level) {
  const o = map(d);
  baseFabric(o, level);
  mainside(o, level);
  for (const x of towerPositions) towerShape(o, x, southZ(x) - 1.28, level);
  gateway(o, 19.85, -51.11, -1, level);
  gateway(o, 20.66, 52.47, 1, level);
  closedWall(
    o,
    rect(-50.92, 14.3, -43.53, 15.69),
    bodyLow,
    11.88,
    'sillar',
    c.shell,
    level > 0 ? 1 : 0,
  );
  closedWall(
    o,
    rect(47.3, 13.69, 52.05, 16.48),
    bodyLow,
    11.88,
    'sillar',
    c.shell,
    level > 0 ? 1 : 0,
  );
  stairAndRail(o, level);
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
