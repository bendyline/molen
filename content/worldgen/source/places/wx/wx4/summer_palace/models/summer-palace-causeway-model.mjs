import {
  beam,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  courtBay,
  courtRoof,
  surfaces as courtSurfaces,
  face,
  frame,
  granite,
  hall,
  levels,
  marble,
  rectangle,
  red,
  roofs,
  solid,
  turquoise,
  up,
} from './summer-palace-model.mjs';

export const forms = new Set(['dike', 'jingming', 'residence']);
export const surfaces = { ...courtSurfaces, brick: { slot: 'wall', graph: 'brick_stack' } };
const limestone = [0.67, 0.65, 0.59];
const leadGrey = [0.34, 0.365, 0.338];
const bronze = [0.22, 0.268, 0.179];

function gradeAt(deck, x) {
  const i = deck.findIndex(([u]) => u >= x);
  if (i === 0) return deck[0][1];
  if (i < 0) return deck.at(-1)[1];
  const [a, y] = deck[i - 1];
  const [b, h] = deck[i];
  return y + ((x - a) / (b - a)) * (h - y);
}

/** Side of the walls: the block under the pavilion stands out from the stair walls. */
function wallAt({ width, block }, x) {
  return width / 2 + (block && Math.abs(x) < block.half ? block.out : 0);
}

/** Under side of an opening at the fraction t of its width; `ring` gives the back of the arch stones. */
function archPoint(opening, water, t, ring = 0) {
  const theta = Math.PI * (1 - t);
  const half = opening.width / 2;
  const spring = water + (opening.spring ?? 0);
  const rise = opening.top - spring;
  // The tall arch of the Jade Belt Bridge has a slight point at its crown.
  const point = opening.type === 'moon' ? 1 - 0.05 * Math.abs(Math.cos(theta)) : 1;
  return {
    x: opening.center + Math.cos(theta) * (half + ring),
    y: spring + (rise + ring) * Math.sin(theta) * point,
    spring,
  };
}

function cutStoneBridge(out, layout, detail) {
  const { type, ends, width, water, deck, openings, block, level } = layout;
  const first = ends[0][0];
  const last = ends[1][0];
  const bed = layout.bed ?? water - 0.9;
  const xiuyi = type === 'xiuyi';
  const pale = xiuyi || type === 'moon';
  const stone = pale ? limestone : granite;
  const cuts = [first, last];
  for (const v of [block?.half, level]) if (v) cuts.push(-v, v);
  for (const { center, width: w } of openings) cuts.push(center - w / 2, center + w / 2);
  const edges = [...new Set(cuts)].sort((a, b) => a - b);
  for (let k = 1; k < edges.length; k++) {
    const from = edges[k - 1];
    const to = edges[k];
    const middle = (from + to) / 2;
    const opening = openings.find((o) => Math.abs(middle - o.center) < o.width / 2);
    const half = wallAt(layout, middle);
    const curved = opening && opening.type !== 'beam';
    const count = curved
      ? [9, 14, 22, 33, 52][detail]
      : Math.max(1, Math.ceil((to - from) / (detail < 2 ? 3 : 1.3)));
    const row = (i) => {
      const t = i / count;
      if (curved) {
        const { x, y } = archPoint(opening, water, t);
        const top = gradeAt(deck, x);
        return { x, top, bottom: Math.min(top - 0.35, y) };
      }
      const x = from + (to - from) * t;
      return { x, top: gradeAt(deck, x), bottom: opening ? opening.top : bed };
    };
    for (let i = 0; i < count; i++) {
      const a = row(i);
      const b = row(i + 1);
      for (const side of [-1, 1]) {
        const z = side * half;
        face(
          out,
          'stone',
          [
            [a.x, a.bottom, z],
            [b.x, b.bottom, z],
            [b.x, b.top, z],
            [a.x, a.top, z],
          ],
          stone,
          [0, 0, side],
        );
      }
      face(
        out,
        'stone',
        [
          [a.x, a.top, -half],
          [a.x, a.top, half],
          [b.x, b.top, half],
          [b.x, b.top, -half],
        ],
        limestone,
        up,
      );
      if (opening || detail >= 2) {
        face(
          out,
          'stone',
          [
            [a.x, a.bottom, half],
            [a.x, a.bottom, -half],
            [b.x, b.bottom, -half],
            [b.x, b.bottom, half],
          ],
          granite,
          [0, -1, 0],
        );
      }
    }
    if (!opening) continue;
    if (detail >= 2) archStones(out, layout, opening, half, bed, count);
    for (const [i, s] of [
      [0, 1],
      [count, -1],
    ]) {
      const { x, bottom } = row(i);
      face(
        out,
        'stone',
        [
          [x, bed, -half],
          [x, bed, half],
          [x, bottom, half],
          [x, bottom, -half],
        ],
        stone,
        [s, 0, 0],
      );
    }
  }
  if (block) {
    const inner = width / 2;
    const outer = inner + block.out;
    for (const end of [-1, 1])
      for (const side of [-1, 1]) {
        const x = end * block.half;
        const top = gradeAt(deck, x);
        face(
          out,
          'stone',
          [
            [x, bed, side * inner],
            [x, bed, side * outer],
            [x, top, side * outer],
            [x, top, side * inner],
          ],
          stone,
          [end, 0, 0],
        );
      }
  }
  if (xiuyi) {
    const opening = openings[0];
    const half = width / 2;
    for (const side of [-1, 1]) {
      const x = opening.center + side * (opening.width / 2 + 0.91);
      box(
        out,
        'stone',
        [x - 1.08, bed, -half - 0.43],
        [x + 1.08, water + 0.47, half + 0.43],
        limestone,
      );
      box(
        out,
        'marble',
        [x - 1.21, water + 0.35, -half - 0.5],
        [x + 1.21, water + 0.56, half + 0.5],
        marble,
      );
    }
  }
  for (const [x, sign] of [
    [first, -1],
    [last, 1],
  ]) {
    const top = gradeAt(deck, x);
    const half = width / 2;
    face(
      out,
      'stone',
      [
        [x, bed, -half],
        [x, bed, half],
        [x, top, half],
        [x, top, -half],
      ],
      stone,
      [sign, 0, 0],
    );
  }
  balustrades(out, layout, detail);
  if (detail >= 2) treadEdges(out, layout, detail);
  if (layout.landing) stoneLanding(out, layout, bed);
  if (['binfeng', 'mirror', 'lian', 'willow'].includes(type)) coveredBay(out, layout, detail);
}

/** Pale stones round an opening, a little in front of the wall. */
function archStones(out, { type, deck, water }, opening, half, bed, count) {
  const wide = type === 'moon' || type === 'xiuyi' ? 0.46 : 0.3;
  const curved = opening.type !== 'beam';
  const framed = curved || opening.width < 2;
  for (const side of [-1, 1]) {
    const z = side * (half + 0.045);
    const strip = (points) => face(out, 'marble', points, marble, [0, 0, side]);
    if (curved) {
      const place = (i, ring) => {
        const { x, y } = archPoint(opening, water, i / count, ring);
        return [x, Math.min(y, gradeAt(deck, x) - 0.3), z];
      };
      for (let i = 0; i < count; i++)
        strip([place(i, 0), place(i + 1, 0), place(i + 1, wide), place(i, wide)]);
    }
    const { spring } = archPoint(opening, water, 0);
    const top = curved ? spring : opening.top;
    for (const end of [-1, 1]) {
      const x = opening.center + end * (opening.width / 2);
      const outer = x + end * wide;
      if (framed && top > bed)
        strip([
          [x, bed, z],
          [outer, bed, z],
          [outer, top, z],
          [x, top, z],
        ]);
    }
    if (!curved) {
      const reach = opening.width / 2 + (framed ? wide : 0);
      strip([
        [opening.center - reach, opening.top, z],
        [opening.center + reach, opening.top, z],
        [opening.center + reach, opening.top + 0.27, z],
        [opening.center - reach, opening.top + 0.27, z],
      ]);
    }
  }
}

function stoneLanding(out, { landing, width }, bed) {
  const { start, end, endWidth } = landing;
  const [x, y, z] = start;
  const [u, v, w] = end;
  const half = width / 2;
  const edge = endWidth / 2;
  face(
    out,
    'stone',
    [
      [x, y, z - half],
      [x, y, z + half],
      [u, v, w + edge],
      [u, v, w - edge],
    ],
    limestone,
    up,
  );
  for (const side of [-1, 1]) {
    const a = z + side * half;
    const b = w + side * edge;
    face(
      out,
      'stone',
      [
        [x, bed, a],
        [u, v - 0.6, b],
        [u, v, b],
        [x, y, a],
      ],
      marble,
      [0, 0, side],
    );
  }
  face(
    out,
    'stone',
    [
      [u, v - 0.6, w - edge],
      [u, v - 0.6, w + edge],
      [u, v, w + edge],
      [u, v, w - edge],
    ],
    marble,
    [1, 0, 0],
  );
}

function balustrades(out, layout, detail) {
  const { ends, deck, type, block } = layout;
  const [first, last] = ends.map((p) => p[0]);
  const pitch = type === 'moon' ? 1.75 : 1.52;
  const railY = type === 'moon' || type === 'xiuyi' ? 0.96 : 0.78;
  const runs = block
    ? [
        [first, -block.half],
        [-block.half, block.half],
        [block.half, last],
      ]
    : [[first, last]];
  const railing = (a, b, facing) => {
    beam(
      out,
      'marble',
      [a[0], a[1] + railY, a[2]],
      [b[0], b[1] + railY, b[2]],
      0.145,
      0.18,
      marble,
    );
    if (detail < 2) return;
    beam(out, 'stone', [a[0], a[1] + 0.2, a[2]], [b[0], b[1] + 0.2, b[2]], 0.174, 0.19, limestone);
    // The panel is a thin slab: one face to the water and one to the deck.
    const along = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const [u, w] = [(b[0] - a[0]) / along, (b[2] - a[2]) / along];
    const at = (p, end, h, n) => [
      p[0] + end * u * 0.14 + n[0] * 0.031,
      p[1] + h,
      p[2] + end * w * 0.14 + n[2] * 0.031,
    ];
    for (const sign of [1, -1]) {
      const n = facing.map((v) => v * sign);
      face(
        out,
        'marble',
        [at(a, 1, 0.32, n), at(b, -1, 0.32, n), at(b, -1, railY - 0.15, n), at(a, 1, railY - 0.15, n)],
        marble,
        n,
      );
    }
  };
  for (const side of [-1, 1]) {
    for (const [a, b] of runs) {
      const half = wallAt(layout, (a + b) / 2);
      const z = side * (half - 0.14);
      const count =
        detail === 0
          ? Math.max(1, Math.round((6 * (b - a)) / (last - first)))
          : Math.max(2, Math.round((b - a) / pitch));
      for (let i = 0; i <= count; i++) {
        const x = a + ((b - a) * i) / count;
        const y = gradeAt(deck, x);
        if (detail >= 1 || i % 2 === 0) {
          beam(out, 'stone', [x, y, z], [x, y + railY + 0.085, z], 0.22, 0.25, marble);
          if (detail >= 3) {
            const points = [
              [railY + 0.04, 0.15],
              [railY + 0.16, 0.17],
              [railY + 0.28, 0.105],
              [railY + 0.38, 0.056],
            ];
            loft(
              out,
              'marble',
              points.map(([h, r]) => radialRing(y + h, r, r, detail === 4 ? 8 : 5, [x, z])),
              marble,
            );
          }
        }
        if (i === count) continue;
        const u = a + ((b - a) * (i + 1)) / count;
        const v = gradeAt(deck, u);
        railing([x, y, z], [u, v, z], [0, 0, side]);
        if (detail >= 2) {
          const lip = side * (half + 0.03);
          beam(out, 'marble', [x, y - 0.12, lip], [u, v - 0.12, lip], 0.16, 0.24, marble);
        }
      }
    }
    if (!block) continue;
    for (const end of [-1, 1]) {
      const x = end * (block.half - 0.12);
      const y = gradeAt(deck, x);
      const inner = side * (layout.width / 2 - 0.02);
      const outer = side * (layout.width / 2 + block.out - 0.14);
      if (block.out > 0.5) railing([x, y, inner], [x, y, outer], [end, 0, 0]);
    }
  }
}

function treadEdges(out, { deck, ends, width }, detail) {
  const span = ends[1][0] - ends[0][0];
  const stride = 0.42;
  const count = Math.floor(span / stride);
  for (let i = 1; i < count; i++) {
    const x = ends[0][0] + (span * i) / count;
    const y = gradeAt(deck, x);
    const next = gradeAt(deck, x + stride);
    if (Math.abs(y - next) < 0.062) continue;
    beam(
      out,
      'stone',
      [x, y + 0.044, -width * 0.46],
      [x, y + 0.044, width * 0.46],
      detail >= 3 ? 0.115 : 0.072,
      0.07,
      limestone,
    );
  }
}

function pyramidalRoof(out, { xRadius, zRadius, base, rise, sides, tint, detail }) {
  const phase = Math.PI / sides;
  const make = (y, r) => radialRing(y, xRadius * r, zRadius * r, sides, [0, 0], phase);
  const points =
    detail === 0
      ? [
          [0, 1],
          [1, 0.08],
        ]
      : [
          [0, 1],
          [0.29, 0.77],
          [0.67, 0.42],
          [1, 0.08],
        ];
  const rings = points.map(([t, r]) => make(base + rise * t, r));
  loft(out, 'tile', rings, tint);
  if (detail >= 2)
    for (const [i, a] of rings[0].entries()) {
      const tip = [a[0] * 1.022, a[1] + 0.34, a[2] * 1.022];
      beam(out, 'tile', a, tip, 0.16, 0.195, tint);
      for (let j = 1; j < rings.length; j++)
        beam(out, 'tile', rings[j - 1][i], rings[j][i], 0.125, 0.15, tint);
    }
}

/** Roof with hipped eaves and a small gable under a rounded ridge. */
function rolledRoof(out, w, d, y, rise, tint, detail) {
  const steps =
    detail === 0
      ? [
          [1, 1, 0],
          [0.72, 0.08, 1],
        ]
      : [
          [1, 1, 0],
          [0.85, 0.71, 0.2],
          [0.74, 0.5, 0.42],
          [0.73, 0.26, 0.83],
          [0.725, 0.1, 0.98],
          [0.72, 0.03, 1],
        ];
  const rings = steps.map(([u, v, h]) =>
    rectangle(w * u, d * v)
      .toReversed()
      .map(([x, z]) => [x, y + rise * h, z]),
  );
  loft(out, 'tile', rings, tint);
  if (detail < 2) return;
  for (const [i, a] of rings[0].entries()) {
    beam(out, 'tile', a, rings[0][(i + 1) % 4], 0.18, 0.18, tint);
    beam(out, 'tile', a, [a[0] * 1.02, a[1] + 0.32, a[2] * 1.02], 0.15, 0.18, tint);
    for (let j = 1; j < 4; j++) beam(out, 'tile', rings[j - 1][i], rings[j][i], 0.15, 0.18, tint);
  }
}

// Heights above the deck and sizes read from the frontal photographs of each bridge.
const pavilions = {
  binfeng: {
    columns: [9.5, 6.3],
    height: 3.1,
    lower: { size: [11.4, 8.1], base: 3.5, rise: 1.75 },
    upper: { size: [9.3, 5.9], base: 5.55, rise: 1.45 },
    lantern: [6.3, 3.5],
  },
  willow: {
    columns: [9.0, 6.3],
    height: 3.25,
    lower: { size: [10.9, 7.9], base: 3.65, rise: 1.75 },
    upper: { size: [8.7, 5.7], base: 5.75, rise: 1.75 },
    lantern: [5.8, 3.4],
  },
  mirror: {
    sides: 8,
    poles: 2.95,
    height: 3.05,
    lower: { radius: 4.4, base: 3.45, rise: 2.05 },
    upper: { radius: 3.3, base: 5.6, rise: 1.75 },
    lantern: 2.05,
  },
  lian: {
    sides: 4,
    columns: [6.3, 6.9],
    height: 3.25,
    lower: { radius: 5.9, base: 3.65, rise: 1.95 },
    upper: { radius: 4.4, base: 5.65, rise: 1.75 },
    lantern: 3.05,
  },
};

function coveredBay(out, { type, deck }, detail) {
  const plan = pavilions[type];
  const { sides, columns, height, lower, upper, lantern } = plan;
  const body = frame(out, [0, 0], gradeAt(deck, 0) + 0.03, 0);
  const roofTint = type === 'binfeng' ? roofs.grey : leadGrey;
  if (plan.poles) {
    const poles = radialRing(0, plan.poles, plan.poles, 8, [0, 0], Math.PI / 8);
    for (const [i, [x, , z]] of poles.entries()) {
      beam(body, 'timber', [x, 0, z], [x, height + 0.4, z], 0.29, 0.29, red);
      if (detail > 0) {
        const [a, , b] = poles[(i + 1) % poles.length];
        beam(body, 'timber', [x, height - 0.17, z], [a, height - 0.17, b], 0.25, 0.3, turquoise);
        beam(body, 'timber', [x, height + 0.2, z], [a, height + 0.2, b], 0.25, 0.34, turquoise);
        beam(body, 'stone', [x, 0, z], [x, 0.16, z], 0.45, 0.42, granite);
      }
    }
  } else {
    courtBay(body, ...columns, 0, height, 3, detail, { plaque: detail >= 2 });
  }
  if (sides) {
    pyramidalRoof(body, {
      xRadius: lower.radius,
      zRadius: lower.radius,
      base: lower.base,
      rise: lower.rise,
      sides,
      tint: roofTint,
      detail,
    });
    const foot = lower.base + lower.rise * 0.5;
    const ring = radialRing(foot, lantern, lantern, sides, [0, 0], Math.PI / sides);
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % sides];
      const top = upper.base + 0.05;
      face(
        body,
        'timber',
        [a, b, [b[0], top, b[2]], [a[0], top, a[2]]],
        turquoise,
        [a[0] + b[0], 0, a[2] + b[2]],
      );
    }
    pyramidalRoof(body, {
      xRadius: upper.radius,
      zRadius: upper.radius,
      base: upper.base,
      rise: upper.rise,
      sides,
      tint: roofTint,
      detail,
    });
    const crown = upper.base + upper.rise;
    // The Mirror Bridge has a large pale ball, the White Silk Bridge a small flat cap.
    const cap =
      type === 'mirror'
        ? [
            [-0.12, 0.5],
            [0.06, 0.5],
            [0.12, 0.33],
            [0.42, 0.31],
            [0.62, 0.42],
            [0.88, 0.36],
            [1.05, 0.08],
          ]
        : [
            [-0.1, 0.26],
            [0.26, 0.2],
            [0.34, 0.37],
            [0.5, 0.34],
          ];
    const rings = (detail < 2 ? [cap[0], cap.at(-2)] : cap).map(([h, r]) =>
      radialRing(crown + h, r, r, detail < 3 ? 6 : 10),
    );
    loft(body, 'stone', rings, type === 'mirror' ? limestone : roofTint);
    return;
  }
  courtRoof(body, ...lower.size, lower.base, lower.rise, roofTint, detail, false, 0.24);
  const [w, d] = lantern;
  box(
    body,
    'timber',
    [-w / 2, lower.base + lower.rise * 0.42, -d / 2],
    [w / 2, upper.base + 0.05, d / 2],
    turquoise,
  );
  if (type === 'willow') {
    rolledRoof(body, ...upper.size, upper.base, upper.rise, roofTint, detail);
    return;
  }
  courtRoof(body, ...upper.size, upper.base, upper.rise, roofTint, detail, false, 0.24);
  // The square block of tiles in the middle of the ridge.
  const crown = upper.base + upper.rise;
  box(body, 'tile', [-0.42, crown - 0.15, -0.3], [0.42, crown + 0.85, 0.3], roofTint);
  if (detail >= 2)
    box(body, 'tile', [-0.58, crown + 0.7, -0.44], [0.58, crown + 1.05, 0.44], roofTint);
}

function screen(out, w, d, h, bays, detail, fill) {
  const width = (w * 0.82) / bays;
  const z = d * 0.295;
  for (let i = 0; i < bays; i++) {
    if (i === (bays - 1) / 2) continue;
    const x = (i - (bays - 1) / 2) * width;
    box(
      out,
      'timber',
      [x - width * 0.48, h * 0.24, z - 0.045],
      [x + width * 0.48, h * 0.84, z + 0.025],
      fill,
    );
    if (detail < 2) continue;
    const z1 = z + 0.043;
    for (const off of [-0.34, -0.17, 0, 0.17, 0.34])
      beam(
        out,
        'timber',
        [x + off * width, h * 0.3, z1],
        [x + off * width, h * 0.83, z1],
        0.075,
        0.083,
        turquoise,
      );
    for (const row of [0.3, 0.43, 0.56, 0.69, 0.82])
      beam(
        out,
        'timber',
        [x - width * 0.44, h * row, z1],
        [x + width * 0.44, h * row, z1],
        0.068,
        0.078,
        turquoise,
      );
  }
}

function stair(out, w, z, floor, detail) {
  const rows = detail < 2 ? 2 : Math.ceil(floor / 0.18);
  for (let i = 0; i < rows; i++) {
    const d = z + i * 0.36;
    box(
      out,
      'stone',
      [-w / 2, -floor - 0.35, d],
      [w / 2, 0.016 - (i * floor) / rows, d + 0.365],
      limestone,
    );
  }
}

function ceremonialVessel(out, y, x, z, detail) {
  const radius = 0.47;
  const base = [
    [0, 0.62],
    [0.3, 0.48],
    [0.56, 0.68],
    [0.86, 0.93],
    [1.22, 1],
    [1.4, 0.82],
    [1.51, 0.84],
  ];
  loft(
    out,
    'enamel',
    base.map(([v, r]) => radialRing(y + v, radius * r, radius * r, detail === 4 ? 12 : 8, [x, z])),
    bronze,
  );
  if (detail >= 3) {
    const top = [
      [1.43, 0.8],
      [1.59, 0.6],
      [1.76, 0.16],
      [1.99, 0.11],
    ];
    loft(
      out,
      'enamel',
      top.map(([v, r]) => radialRing(y + v, radius * r, radius * r, detail === 4 ? 12 : 8, [x, z])),
      bronze,
    );
  }
}

function principalResidence(out, site, detail) {
  const { width: w, depth: d, center, angle } = site.frame;
  const { role } = site;
  const leshou = role === 'leshou';
  const yulan = role === 'yulan';
  const gate = role === 'residence_gate';
  const grade = gate ? 0.63 : leshou ? 0.96 : 0.71;
  const h = gate ? 3.37 : leshou ? 5.38 : yulan ? 4.93 : 4.51;
  const bays = leshou ? 7 : gate ? 3 : 5;
  const body = frame(out, center, site.grade + grade, angle);
  solid(out, 'stone', site.outline, site.toe, site.grade + grade, granite);
  courtBay(body, w, d, 0, h, bays, detail, { wall: !gate, frontScreen: !gate, plaque: true });
  courtRoof(
    body,
    w * 1.067,
    d * 1.102,
    h + 0.29,
    Math.min(3.21, d * 0.28),
    roofs.grey,
    detail,
    true,
    0.24,
  );
  if (!gate) {
    screen(body, w, d, h, bays, detail, yulan ? [0.14, 0.22, 0.141] : [0.13, 0.19, 0.137]);
    stair(body, w * (leshou ? 0.64 : 0.46), d * 0.49, grade, detail);
  }
  if (leshou && detail >= 2)
    for (const x of [-w * 0.28, w * 0.28]) {
      box(
        body,
        'stone',
        [x - 0.58, -grade - 0.2, d * 0.65 - 0.6],
        [x + 0.58, -grade + 0.28, d * 0.65 + 0.6],
        marble,
      );
      ceremonialVessel(body, -grade + 0.28, x, d * 0.65, detail);
    }
}

function sealedChamber(out, site, detail) {
  const { width: w, depth: d, center, angle } = site.frame;
  const body = frame(out, center, site.grade + 0.47, angle);
  solid(out, 'stone', site.outline, site.toe, site.grade + 0.47, granite);
  box(body, 'brick', [-w * 0.46, 0, -d * 0.44], [w * 0.46, 3.51, d * 0.43], leadGrey);
  courtRoof(
    body,
    w * 1.065,
    d * 1.085,
    3.59,
    Math.min(d * 0.27, 2.05),
    roofs.grey,
    detail,
    true,
    0.19,
  );
  if (detail >= 2)
    for (const x of [-w * 0.26, 0, w * 0.26])
      beam(body, 'timber', [x, 0.13, d * 0.44], [x, 3.62, d * 0.44], 0.19, 0.21, red);
}

function galleryRoof(out, width, depth, y, rise, detail, lift) {
  if (detail === 0) {
    const eave = rectangle(width, depth)
      .toReversed()
      .map(([x, z]) => [x, y, z]);
    const ridge = rectangle(width * 0.63, depth * 0.06)
      .toReversed()
      .map(([x, z]) => [x, y + rise, z]);
    loft(out, 'tile', [eave, ridge], roofs.green);
  } else {
    courtRoof(out, width, depth, y, rise, roofs.green, detail, false, lift);
  }
}

function residence(out, layout, detail) {
  for (const site of layout.sites) {
    if (site.role !== 'side') principalResidence(out, site, detail);
    else if (layout.id === 'summer_palace_jade_ripples') sealedChamber(out, site, detail);
    else hall(out, site, detail);
  }
}

function jingming(out, layout, detail) {
  for (const { role, center, width: w, depth: d, angle, grade } of layout.reconstructed) {
    const centerHall = role === 'central';
    const body = frame(out, center, grade, angle);
    const floor = centerHall ? 1.3 : 0.78;
    solid(body, 'stone', rectangle(w * 1.12, d * 1.22), -1.05, floor, marble);
    const h = centerHall ? 4.28 : 3.69;
    courtBay(body, w, d, floor, h, 5, detail, { wall: true, frontScreen: true, plaque: true });
    galleryRoof(body, w * 1.115, d * 1.16, floor + h + 0.22, centerHall ? 1.52 : 2.2, detail, 0.23);
    if (centerHall) {
      const upper = floor + h + 1.05;
      const uW = w * 0.79,
        uD = d * 0.72;
      box(
        body,
        'stone',
        [-uW * 0.47, upper - 0.22, -uD * 0.47],
        [uW * 0.47, upper, uD * 0.47],
        marble,
      );
      courtBay(body, uW, uD, upper, 3.33, 5, detail, {
        wall: true,
        frontScreen: true,
        rail: true,
        plaque: true,
      });
      galleryRoof(body, uW * 1.165, uD * 1.18, upper + 3.58, 2.05, detail, 0.29);
    }
    stair(frame(body, [0, 0], floor, 0), w * 0.54, d * 0.6, floor, detail);
    if (detail >= 2)
      for (const z of [-d * 0.59, d * 0.59])
        for (let j = 0; j < 8; j++) {
          const x = (j / 7 - 0.5) * w * 1.1;
          if (z > 0 && Math.abs(x) < w * 0.28) continue;
          beam(body, 'marble', [x, floor, z], [x, floor + 0.89, z], 0.2, 0.22, marble);
        }
  }
}

export function buildSummerPalaceMember(out, layout, level) {
  const detail = levels[level];
  switch (layout.form) {
    case 'dike':
      cutStoneBridge(out, layout.dike, detail);
      break;
    case 'residence':
      residence(out, layout, detail);
      break;
    case 'jingming':
      jingming(out, layout, detail);
      break;
  }
}
