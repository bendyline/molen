import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  at,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  plane,
  surface,
  trimBlock,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import triangulate from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: surface('wall', 'brick', 0.91),
  lime: surface('wall', 'plaster_lime', 0.91),
  base: surface('foundation', 'stone_limestone_weathered', 0.93),
  tile: surface('roof', 'tile_ceramic', 0.86),
  iron: surface('trim', 'metal_standing_seam', 0.81, 0.26),
  recess: surface('trim', 'concrete_plain', 0.96),
};
const color = palette({
  brick: '75534d',
  darkBrick: '59433f',
  warmBrick: '82554b',
  spalled: '8e6259',
  header: '9c6657',
  lichen: '998b7d',
  lime: 'b6b8b0',
  limeGray: 'a1a49d',
  plasterEdge: '969b94',
  dash: '828782',
  foot: '77756e',
  clay: '925447',
  clayLight: 'a46250',
  steel: '667f96',
  blueSteel: '536975',
  rust: '8d655b',
  iron: '343d40',
  void: '151b1d',
  glass: '3c474e',
  fadedSash: '7b8482',
  letters: '45382f',
});
const { plan, east, south, floor, foundationBottom } = site;
const northZ = plan[0][1],
  cx = (plan[0][0] + plan[1][0]) * 0.5;
const nw = plane(northZ, -1);
const lerp = (a, b, t) => a.map((value, i) => mix(value, b[i], t));
const xc = (x) => cx + x;
function rotate(x, z) {
  return east.map((value, i) => x * value + z * south[i]);
}
function oriented(out) {
  const point = ([x, y, z]) => {
    const [u, v] = rotate(x, z);
    return [u, y + floor, v];
  };
  const normal = ([x, y, z]) => {
    const [u, v] = rotate(x, z);
    return [u, y, v];
  };
  return Object.fromEntries(
    ['addConvexPolygon', 'addQuad', 'addTriangle'].map((method) => [
      method,
      (slot, ref, points, n, uv, tint) =>
        out[method](slot, ref, points.map(point), normal(n), uv, tint),
    ]),
  );
}
function rand(a, b) {
  let i = Math.imul(a + 157, 374761393) ^ Math.imul(b + 293, 668265263);
  i = Math.imul(i ^ (i >>> 13), 1274126177);
  return ((i ^ (i >>> 16)) >>> 0) / 4294967296;
}
function shape(out, slot, w, outer, holes, offset, tint) {
  const vertices = outer.concat(...holes),
    starts = holes.map(
      (_, i) => outer.length + holes.slice(0, i).reduce((n, r) => n + r.length, 0),
    );
  const indices = triangulate(vertices.flat(), starts);
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((j) => w.p(...vertices[j], offset));
    face(out, slot, triangle, w.normal, tint);
  }
}
const rect = (l, b, r, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];
const circle = (x, y, r, n) =>
  Array.from({ length: n }, (_, i) => [
    x + Math.cos((i * 2 * Math.PI) / n) * r,
    y + Math.sin((i * 2 * Math.PI) / n) * r,
  ]);
function lancet(x, b, w, h, steps) {
  const r = w * 0.5,
    spring = b + h * 0.64,
    height = h * 0.36;
  const cap = Array.from({ length: steps * 2 + 1 }, (_, i) => {
    const u = 1 - i / steps;
    return [x + r * u, spring + height * Math.sqrt(1 - Math.abs(u))];
  });
  return [[x - r, b], [x + r, b], ...cap];
}
function steppedGable(left, right, base, levels) {
  const upper = levels.map(([a, b]) => [xc(a), b]);
  return [[left, base], [right, base], ...upper];
}
function jointedRing(out, w, inner, outer, innerDepth, outerDepth, slot, tint, tier) {
  const sides = inner.length;
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const surfaceColor = lerp(tint, color.spalled, rand(i, i + 23) * 0.34);
    if (tier >= 2)
      face(
        out,
        slot,
        [
          w.p(...inner[i], innerDepth),
          w.p(...inner[k], innerDepth),
          w.p(...inner[k], outerDepth),
          w.p(...inner[i], outerDepth),
        ],
        w.normal,
        color.darkBrick,
      );
    face(
      out,
      slot,
      [
        w.p(...outer[i], outerDepth),
        w.p(...outer[k], outerDepth),
        w.p(...inner[k], outerDepth),
        w.p(...inner[i], outerDepth),
      ],
      w.normal,
      surfaceColor,
    );
  }
}

const glyphs = {
  F: [
    [
      [0, 0],
      [0, 1],
      [0.75, 1],
    ],
    [
      [0, 0.56],
      [0.65, 0.56],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.55, 1],
      [0.76, 0.83],
      [0.76, 0.65],
      [0.56, 0.54],
      [0, 0.54],
    ],
    [
      [0.48, 0.54],
      [0.8, 0],
    ],
  ],
  A: [
    [
      [0, 0],
      [0.38, 1],
      [0.78, 0],
    ],
    [
      [0.15, 0.4],
      [0.62, 0.4],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [0.76, 0],
      [0.76, 1],
    ],
  ],
  Z: [
    [
      [0, 1],
      [0.77, 1],
      [0, 0],
      [0.77, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.4, 0.48],
      [0.77, 1],
      [0.77, 0],
    ],
  ],
  I: [
    [
      [0.11, 0],
      [0.66, 0],
    ],
    [
      [0.385, 0],
      [0.385, 1],
    ],
    [
      [0.11, 1],
      [0.66, 1],
    ],
  ],
  H: [
    [
      [0, 0],
      [0, 1],
    ],
    [
      [0, 0.52],
      [0.77, 0.52],
    ],
    [
      [0.77, 0],
      [0.77, 1],
    ],
  ],
  S: [
    [
      [0.76, 0.88],
      [0.56, 1],
      [0.18, 1],
      [0, 0.85],
      [0.04, 0.66],
      [0.68, 0.46],
      [0.78, 0.25],
      [0.66, 0.08],
      [0.48, 0],
      [0.1, 0.03],
      [0, 0.15],
    ],
  ],
  '-': [
    [
      [0.12, 0.53],
      [0.66, 0.53],
    ],
  ],
  1: [
    [
      [0.16, 0.75],
      [0.42, 1],
      [0.42, 0],
    ],
    [
      [0.13, 0],
      [0.7, 0],
    ],
  ],
  9: [
    [
      [0.08, 0],
      [0.51, 0.1],
      [0.73, 0.38],
      [0.73, 0.84],
      [0.56, 1],
      [0.2, 0.98],
      [0.07, 0.8],
      [0.11, 0.58],
      [0.28, 0.51],
      [0.55, 0.54],
      [0.73, 0.75],
    ],
  ],
  0: [
    [
      [0.22, 0],
      [0.05, 0.18],
      [0.05, 0.83],
      [0.22, 1],
      [0.56, 1],
      [0.75, 0.83],
      [0.75, 0.18],
      [0.56, 0],
      [0.22, 0],
    ],
  ],
  8: [
    [
      [0.18, 0.98],
      [0.58, 0.98],
      [0.73, 0.8],
      [0.68, 0.62],
      [0.12, 0.39],
      [0.04, 0.19],
      [0.2, 0],
      [0.58, 0],
      [0.76, 0.17],
      [0.71, 0.37],
      [0.12, 0.64],
      [0.04, 0.81],
      [0.18, 0.98],
    ],
  ],
};
function inscription(out, text, y, height, span) {
  const pitch = span / text.length,
    width = height * 0.095;
  for (const [i, c] of [...text].entries())
    for (const path of glyphs[c])
      for (let j = 1; j < path.length; j++) {
        const place = ([u, v]) => [xc(span * 0.5 - (i + 0.11 + u) * pitch), y + v * height];
        const a = place(path[j - 1]),
          b = place(path[j]),
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          r = (width * 0.5) / Math.hypot(dx, dy);
        const p = [
          [-dy * r, dx * r],
          [dy * r, -dx * r],
        ];
        face(
          out,
          'iron',
          [
            ...p.map(([x, y]) => nw.p(a[0] + x, a[1] + y, 0.092)),
            ...p.toReversed().map(([x, y]) => nw.p(b[0] + x, b[1] + y, 0.092)),
          ],
          nw.normal,
          color.letters,
        );
      }
}

function front(out, tier) {
  const [left, right] = [plan[0][0], plan[1][0]],
    crown = 14.43;
  const boundary = steppedGable(left, right, -0.145, [
    [4.7, 10.54],
    [2.4, 11.96],
    [2.4, crown],
    [-2.4, crown],
    [-2.4, 11.96],
    [-4.7, 10.54],
  ]);
  const apertures = [4.77, 7.01, 8.98].flatMap((base, i) =>
    [-1.04, 1.18].map((x) => ({ x: xc(x), base, h: [1.56, 1.43, 1.25][i] })),
  );
  const n = [2, 3, 5, 8][tier];
  const windows = apertures.map(({ x, base, h }) => lancet(x, base, 0.61, h, n));
  const vent = circle(xc(0.05), 12.88, 0.4, [10, 16, 22, 32][tier]);
  const basement = [-2.99, -1.03, 1.11, 3.06].map((x) => lancet(xc(x), 0.04, 0.85, 0.68, n));
  shape(out, 'brick', nw, boundary, [...windows, vent, ...basement], 0.0, color.brick);

  // North face lime panels alternate with bands of dark exposed brick and pebbled infill.
  const pale = steppedGable(xc(-1.86), xc(1.87), 7.0, [
    [1.87, 12.68],
    [1.53, 12.87],
    [1.53, 13.03],
    [1.16, 13.01],
    [1.16, 13.28],
    [0.69, 13.27],
    [0.69, 13.49],
    [0.26, 13.46],
    [0.26, 13.78],
    [-0.23, 13.62],
    [-0.23, 13.43],
    [-0.67, 13.44],
    [-0.67, 13.27],
    [-1.16, 13.22],
    [-1.16, 13.0],
    [-1.52, 13.0],
    [-1.52, 12.7],
    [-1.86, 12.56],
  ]);
  shape(out, 'lime', nw, pale, [...windows.slice(2), vent], 0.027, color.lime);
  for (const [a, b] of [
    [-4.14, -2.41],
    [2.4, 4.13],
  ]) {
    const h = (x) => 10.24 + (4.15 - Math.abs(x)) * 0.58;
    shape(
      out,
      'lime',
      nw,
      [
        [xc(a), 6.98],
        [xc(b), 6.98],
        [xc(b), h(b)],
        [xc(a), h(a)],
      ],
      [],
      0.027,
      color.limeGray,
    );
  }
  [
    [-4.11, -2.42],
    [-1.86, -0.43],
    [0.45, 1.87],
    [2.43, 4.12],
  ].forEach(([a, b], i) => {
    const lo = xc(a),
      hi = xc(b),
      dark = i === 0 || i === 3;
    shape(out, 'lime', nw, rect(lo, 1.02, hi, 4.3), [], 0.032, color.plasterEdge);
    shape(out, 'base', nw, rect(lo + 0.14, 1.17, hi - 0.14, 4.13), [], 0.043, color.dash);
    const inset = dark ? [] : [windows[i - 1]];
    shape(out, 'lime', nw, rect(lo, 4.64, hi, 6.96), inset, 0.034, color.limeGray);
    if (dark) shape(out, 'base', nw, rect(lo + 0.14, 4.83, hi - 0.14, 6.81), [], 0.043, color.dash);
  });
  apertures.forEach(({ x, base, h }, i) => {
    const inner = windows[i],
      outer = lancet(x, base - 0.06, 0.94, h + 0.23, n);
    shape(out, 'recess', nw, inner, [], -0.205, i === 1 ? color.void : color.glass);
    jointedRing(out, nw, inner, outer, -0.197, 0.079, 'brick', color.darkBrick, tier);
    if (tier >= 1 && i !== 0) {
      const frame = lancet(x, base + 0.085, 0.47, h - 0.16, n);
      jointedRing(out, nw, frame, inner, -0.166, -0.128, 'iron', color.fadedSash, 1);
      panel(
        out,
        'iron',
        nw,
        x - 0.244,
        x + 0.244,
        base + h * 0.31,
        base + h * 0.31 + 0.035,
        -0.12,
        color.fadedSash,
      );
      if (tier >= 2)
        panel(
          out,
          'iron',
          nw,
          x - 0.244,
          x + 0.244,
          base + h * 0.56,
          base + h * 0.56 + 0.035,
          -0.12,
          color.fadedSash,
        );
    }
  });
  shape(out, 'iron', nw, vent, [], -0.207, color.void);
  jointedRing(
    out,
    nw,
    vent,
    circle(xc(0.05), 12.88, 0.55, vent.length),
    -0.197,
    0.086,
    'brick',
    color.darkBrick,
    tier,
  );
  for (const [i, opening] of basement.entries()) {
    shape(out, 'iron', nw, opening, [], -0.12, color.void);
    if (tier < 2) continue;
    const x = xc([-2.99, -1.03, 1.11, 3.06][i]);
    for (let s = -2; s <= 2; s++)
      tube(
        out,
        'iron',
        nw.p(x + 0.13 * s - 0.06, 0.1, 0.019),
        nw.p(x + 0.13 * s + 0.1, 0.61, 0.019),
        0.021,
        color.iron,
        4,
      );
  }

  for (const [y, width] of [
    [0.95, 9.35],
    [4.39, 9.26],
    [6.94, 9.29],
    [8.88, 9.19],
  ]) {
    trimBlock(
      out,
      'brick',
      nw,
      xc(-width * 0.5),
      xc(width * 0.5),
      y - 0.091,
      y + 0.067,
      0,
      0.108,
      color.darkBrick,
    );
    if (tier >= 2)
      for (let p = xc(-width * 0.5 + 0.13); p < xc(width * 0.5 - 0.08); p += 0.148)
        trimBlock(
          out,
          'brick',
          nw,
          p,
          p + 0.071,
          y - 0.18,
          y - 0.08,
          0.045,
          0.121,
          lerp(color.darkBrick, color.header, rand(Math.round(100 * p), 37) * 0.33),
        );
  }
  for (const x of [-4.42, -2.13, 2.16, 4.42]) {
    const tall = Math.abs(x) < 3,
      top = tall ? 14.47 : 10.67,
      l = xc(x) - 0.25,
      r = xc(x) + 0.25;
    trimBlock(out, 'brick', nw, l, r, 0, top, 0.001, 0.14, color.darkBrick);
    const pos = northZ + 0.18,
      y = top;
    box(
      out,
      'brick',
      [l - 0.075, y - 0.06, pos - 0.5],
      [r + 0.075, y + 0.16, pos + 0.48],
      color.darkBrick,
    );
    box(
      out,
      'brick',
      [l + 0.025, y + 0.14, pos - 0.39],
      [r - 0.025, y + 1.04, pos + 0.37],
      color.brick,
    );
    if (tier >= 1) {
      box(
        out,
        'brick',
        [l + 0.053, y + 0.38, pos - 0.43],
        [r - 0.054, y + 0.87, pos + 0.43],
        color.darkBrick,
      );
      box(
        out,
        'brick',
        [l - 0.095, y + 1.03, pos - 0.48],
        [r + 0.095, y + 1.19, pos + 0.47],
        color.darkBrick,
      );
    }
    if (tall)
      box(
        out,
        'brick',
        [l - 0.12, y + 1.16, pos - 0.49],
        [r + 0.12, y + 1.32, pos + 0.48],
        color.brick,
      );
    else
      hip(
        out,
        'tile',
        [xc(x), pos],
        [
          [y + 1.13, 0.4, 0.42],
          [y + 1.61, 0.055, 0.062],
        ],
        color.clay,
        tier,
      );
  }
  trimBlock(out, 'brick', nw, xc(-2.49), xc(2.51), 14.41, 14.59, 0, 0.22, color.darkBrick);
  if (tier >= 1) {
    inscription(out, 'FRANZ-MINA', 11.83, 0.53, 3.46);
    inscription(out, 'HASSMANN', 11.0, 0.55, 3.43);
    inscription(out, '1908', 13.49, 0.25, 0.66);
  }
}

function gableRoof(out, northWest, northEast, southWest, southEast, eave, ridge, tier) {
  const n = lerp(northWest, northEast, 0.5),
    s = lerp(southWest, southEast, 0.5);
  for (const [a, b] of [
    [northWest, southWest],
    [northEast, southEast],
  ]) {
    const w = [at(a, eave), at(b, eave), at(s, ridge), at(n, ridge)];
    face(out, 'tile', w, [0, 1, 0], a === northWest ? color.clay : color.clayLight);
    if (tier >= 2) {
      tube(out, 'tile', at(a, eave + 0.055), at(b, eave + 0.055), 0.069, color.clay, 5);
      tube(out, 'tile', at(n, ridge + 0.018), at(s, ridge + 0.018), 0.057, color.clayLight, 5);
    }
  }
}

function body(out, tier) {
  const eave = 10.53,
    ridge = 13.98,
    roof = 0.22;
  const roofP = (point) => [point[0] + Math.sign(point[0] - cx) * roof, point[1]];
  const zShift = (p, d) => [p[0], p[1] + d];
  for (let i = 0; i < plan.length; i++) {
    const a = plan[i],
      b = plan[(i + 1) % plan.length],
      w = edge(a, b),
      d = w.length;
    const za = foundationBottom[i] - floor,
      zb = foundationBottom[(i + 1) % plan.length] - floor;
    const footingTop = i === 0 ? -0.145 : 0.08;
    face(
      out,
      'base',
      [at(a, za), at(b, zb), at(b, footingTop), at(a, footingTop)],
      w.normal,
      color.foot,
    );
    if (i === 0) continue;
    face(
      out,
      'brick',
      [at(a, 0.08), at(b, 0.08), at(b, eave), at(a, eave)],
      w.normal,
      i === 3 ? color.warmBrick : color.brick,
    );
    if (i !== 3 && i !== 5 && i !== 4) continue;
    trimBlock(out, 'brick', w, 0.08, d - 0.08, 0.9, 1.05, 0, 0.082, color.darkBrick);
    if (tier >= 1)
      trimBlock(
        out,
        'brick',
        w,
        0.08,
        d - 0.08,
        eave - 0.24,
        eave - 0.07,
        0,
        0.12,
        color.darkBrick,
      );
    for (const t of i === 4 ? [0.24, 0.52, 0.76] : [0.18, 0.44, 0.7, 0.87]) {
      const c = t * d;
      for (const y of i === 4 ? [3.4, 7.43] : [5.82, 8.54]) {
        if (tier === 0) {
          panel(out, 'recess', w, c - 0.26, c + 0.26, y, y + 1.06, 0.028, color.void);
          continue;
        }
        panel(out, 'brick', w, c - 0.42, c + 0.42, y - 0.14, y + 1.17, 0.017, color.darkBrick);
        const voidShape = lancet(c, y, 0.52, 1.06, [2, 3, 5, 6][tier]);
        shape(out, 'recess', w, voidShape, [], 0.028, color.void);
        if (tier >= 1)
          trimBlock(
            out,
            'base',
            w,
            c - 0.36,
            c + 0.36,
            y - 0.093,
            y + 0.058,
            0.005,
            0.096,
            color.foot,
          );
      }
    }
  }
  const rear = lerp(plan[4], plan[5], 0.5),
    mainFront = lerp(plan[3], plan[6], 0.5);
  face(
    out,
    'brick',
    [at(plan[4], eave), at(plan[5], eave), at(rear, ridge)],
    [0, 0, 1],
    color.warmBrick,
  );
  face(
    out,
    'brick',
    [at(plan[3], eave), at(plan[6], eave), at(mainFront, ridge)],
    [0, 0, -1],
    color.brick,
  );
  gableRoof(
    out,
    zShift(roofP(plan[6]), -0.1),
    zShift(roofP(plan[3]), -0.1),
    zShift(roofP(plan[5]), 0.18),
    zShift(roofP(plan[4]), 0.18),
    eave + 0.04,
    ridge + 0.055,
    tier,
  );
  gableRoof(out, roofP(plan[0]), roofP(plan[1]), roofP(plan[7]), roofP(plan[2]), 10.49, 13.0, tier);
  // The upper brick belfry-like rear mass wraps the taller northern wall below the exhaust.
  box(
    out,
    'brick',
    [xc(-2.395), 10.61, northZ + 0.237],
    [xc(2.395), 14.53, northZ + 3.78],
    color.brick,
  );
  box(
    out,
    'brick',
    [xc(-2.47), 14.52, northZ + 0.04],
    [xc(2.47), 14.69, northZ + 3.86],
    color.darkBrick,
  );
  cap(
    out,
    'iron',
    [
      [xc(-2.3), northZ + 0.33],
      [xc(2.32), northZ + 0.33],
      [xc(2.32), northZ + 3.74],
      [xc(-2.3), northZ + 3.74],
    ],
    14.711,
    color.iron,
  );
}

function hip(out, slot, centre, slices, tint, tier) {
  const [x, z] = centre;
  const rings = slices.map(([y, a, b]) =>
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([u, v]) => [x + u, y, z + v]),
  );
  for (let i = 1; i < rings.length; i++) {
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      face(
        out,
        slot,
        [rings[i - 1][j], rings[i - 1][k], rings[i][k], rings[i][j]],
        [0, 1, 0],
        lerp(tint, color.blueSteel, 0.07 * j),
      );
      if (tier >= 2) tube(out, slot, rings[i - 1][j], rings[i][j], 0.029, tint, 5);
    }
  }
  face(out, slot, rings.at(-1), [0, 1, 0], tint);
}

function exhaust(out, tier) {
  const x = xc(0.055),
    z = northZ + 1.79;
  const spans = [
    [14.71, 15.22, 0.94, 0.81, color.blueSteel],
    [15.21, 16.47, 0.89, 0.78, color.steel],
    [16.45, 17.92, 0.91, 0.795, color.steel],
    [17.92, 18.63, 0.87, 0.75, color.steel],
    [19.01, 19.95, 0.58, 0.52, color.blueSteel],
  ];
  for (const [i, [low, high, a, b, tint]] of spans.entries()) {
    const n = tier === 0 ? 1 : tier === 1 ? 2 : 6;
    const panels = [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(([u, v]) => [x + u, z + v]);
    for (let j = 0; j < 4; j++) {
      const a0 = panels[j],
        a1 = panels[(j + 1) % 4],
        w = edge(a0, a1);
      for (let p = 0; p < n; p++)
        for (let m = 0; m < n; m++) {
          const v = rand(p + 17 * j + 31 * i, m),
            steel = lerp(tint, v > 0.83 ? color.rust : color.blueSteel, v > 0.83 ? 0.64 : 0.32 * v);
          const s = mix(low, high, m / n),
            t = mix(low, high, (m + 1) / n),
            p0 = lerp(a0, a1, p / n),
            p1 = lerp(a0, a1, (p + 1) / n);
          face(out, 'iron', [at(p0, s), at(p1, s), at(p1, t), at(p0, t)], w.normal, steel);
        }
    }
    if (i < 3)
      box(
        out,
        'iron',
        [x - a - 0.06, high - 0.055, z - b - 0.065],
        [x + a + 0.06, high + 0.035, z + b + 0.065],
        color.blueSteel,
      );
  }
  hip(
    out,
    'iron',
    [x, z],
    [
      [18.52, 1.21, 1.08],
      [18.74, 1.205, 1.07],
      [19.06, 0.61, 0.57],
    ],
    color.iron,
    tier,
  );
  hip(
    out,
    'iron',
    [x, z],
    [
      [19.83, 0.87, 0.81],
      [20.04, 0.86, 0.81],
      [20.48, 0.38, 0.39],
      [20.84, 0.094, 0.098],
    ],
    color.blueSteel,
    tier,
  );
  for (const [low, high, a, b, profile] of [
    [17.97, 18.43, 0.48, 0.765, 0.9],
    [19.14, 19.79, 0.43, 0.54, 0.57],
  ]) {
    const frontPlane = plane(z - b, -1),
      rearPlane = plane(z + b, 1);
    const side = edge([x + profile, z - 0.57], [x + profile, z + 0.57]);
    for (const [w, c] of [
      [frontPlane, x],
      [rearPlane, x],
      [side, 0.57],
    ]) {
      panel(
        out,
        'iron',
        w,
        c - a - 0.067,
        c + a + 0.067,
        low - 0.045,
        high + 0.045,
        0.026,
        color.fadedSash,
      );
      panel(out, 'iron', w, c - a, c + a, low, high, 0.035, color.void);
      for (let j = 1; j <= [2, 3, 5, 7][tier]; j++) {
        const y = mix(low, high, j / ([2, 3, 5, 7][tier] + 1));
        trimBlock(
          out,
          'iron',
          w,
          c - a,
          c + a,
          y - 0.019,
          y + 0.017,
          0.029,
          0.081,
          color.blueSteel,
        );
      }
    }
  }
  tube(out, 'iron', [x, 20.79, z], [x, 23.44, z], 0.04, color.iron, tier === 0 ? 4 : 8);
  if (tier >= 2) {
    tube(out, 'iron', [x, 23.43, z], [x, 24.34, z], 0.015, color.iron, 6);
    for (const y of [21.02, 23.38])
      hip(
        out,
        'iron',
        [x, z],
        [
          [y - 0.07, 0.05, 0.055],
          [y, 0.105, 0.105],
          [y + 0.105, 0.03, 0.03],
        ],
        color.iron,
        0,
      );
  }
}

function build(out, tier) {
  const world = oriented(out);
  body(world, tier);
  front(world, tier);
  exhaust(world, tier);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
