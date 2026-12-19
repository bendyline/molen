import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { east, south, outline, grade } = JSON.parse(
  readFileSync(new URL('../gloriette-layout.json', import.meta.url)),
);
const stone = rgb('d3cfbd'),
  ashlar = rgb('e0d4b4'),
  trim = rgb('e0dacf'),
  footing = rgb('a6a193');
const deck = rgb('b5b1a5'),
  glazing = rgb('747d76'),
  sash = rgb('8c907e'),
  bronze = rgb('8c7652');
const material = 'palette:#ffffff';
export const surfaces = {
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91 },
  body: { slot: 'wall', graph: 'stone_limestone', roughness: 0.93 },
  paving: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.4 },
  metal: { slot: 'door', graph: 'metal_painted', roughness: 0.62, metallic: 0.2 },
};

const rotate = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
function frame(out) {
  const wrap = (method) => (slot, mat, points, normal, uv, color) =>
    out[method](slot, mat, points.map(rotate), rotate(normal), uv, color);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const solid = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
function face(out, slot, points, color) {
  const method = points.length === 3 ? 'addTriangle' : 'addQuad';
  out[method](slot, material, points, normalFor(...points), [], color);
}
const cornice = (out, l, r, front, back, height) => {
  solid(
    out,
    'stone',
    l - 0.16,
    r + 0.16,
    height - 0.22,
    height + 0.02,
    front - 0.16,
    back + 0.16,
    trim,
  );
  solid(
    out,
    'body',
    l - 0.29,
    r + 0.29,
    height + 0.02,
    height + 0.24,
    front - 0.26,
    back + 0.26,
    ashlar,
  );
  solid(
    out,
    'stone',
    l - 0.41,
    r + 0.41,
    height + 0.24,
    height + 0.41,
    front - 0.33,
    back + 0.33,
    stone,
  );
};
function arch(out, c, y0, spring, radius, left, right, top, z0, z1, divisions, filled, tier) {
  const archPoint = (i) => {
    const t = (Math.PI * i) / divisions;
    return [c + radius * Math.cos(t), spring + radius * Math.sin(t)];
  };
  const [[xr], [xl]] = [archPoint(0), archPoint(divisions)];
  for (const [a, b] of [
    [left, xl],
    [xr, right],
  ])
    solid(out, 'body', a, b, y0, top, z0, z1, ashlar);
  const depth = radius * 0.19;
  for (let i = 0; i < divisions; i++) {
    const [x, y] = archPoint(i),
      [u, v] = archPoint(i + 1);
    for (const [z, dir] of [
      [z0, -1],
      [z1, 1],
    ]) {
      const quad = (points) => face(out, 'body', dir < 0 ? points : points.reverse(), ashlar);
      quad([
        [x, y, z],
        [u, v, z],
        [u, top, z],
        [x, top, z],
      ]);
      if (tier < 2) continue;
      const t = (Math.PI * i) / divisions,
        b = (Math.PI * (i + 1)) / divisions;
      const xx = x + depth * Math.cos(t),
        yy = y + depth * Math.sin(t),
        uu = u + depth * Math.cos(b),
        vv = v + depth * Math.sin(b),
        relief = z + dir * 0.025;
      const ring = [
        [x, y, relief],
        [u, v, relief],
        [uu, vv, relief],
        [xx, yy, relief],
      ];
      face(out, 'stone', dir < 0 ? ring : ring.reverse(), trim);
    }
    face(
      out,
      'stone',
      [
        [u, v, z0],
        [x, y, z0],
        [x, y, z1],
        [u, v, z1],
      ],
      stone,
    );
  }
  if (!filled) return;
  const middle = (z0 + z1) / 2;
  for (const [z, dir] of [
    [middle - 0.022, -1],
    [middle + 0.022, 1],
  ]) {
    const edges = Array.from({ length: divisions + 1 }, (_, i) => {
      const [x, y] = archPoint(i);
      return [x, y, z];
    });
    const pane = [[xl, y0 + 0.08, z], [xr, y0 + 0.08, z], ...edges];
    if (dir < 0) pane.reverse();
    out.addConvexPolygon('window', material, pane, [0, 0, dir], () => [0, 0], glazing);
    if (!tier) continue;
    const frameZ = z + dir * 0.04;
    for (const f of tier === 1 ? [0] : [-0.64, 0, 0.64]) {
      const x = c + radius * f,
        v = spring + radius * Math.sqrt(1 - f * f);
      beam(out, 'metal', [x, y0 + 0.05, frameZ], [x, v, frameZ], 0.12, 0.08, sash);
    }
    for (const y of tier === 1
      ? [spring]
      : [y0 + (spring - y0) * 0.31, y0 + (spring - y0) * 0.63, spring, spring + radius * 0.46]) {
      const x = Math.sqrt(radius * radius - Math.max(0, y - spring) ** 2);
      beam(out, 'metal', [c - x, y, frameZ], [c + x, y, frameZ], 0.13, 0.08, sash);
    }
  }
}

function urn(out, x, y, z, width, tier, color = trim) {
  const profile = [
      [0, 0.38],
      [0.18, 0.36],
      [0.3, 0.54],
      [0.53, 0.47],
      [0.72, 0.29],
      [0.83, 0.38],
    ],
    sides = tier >= 2 ? 8 : 4;
  loft(
    out,
    'stone',
    profile.map(([h, r]) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (2 * Math.PI * i) / sides;
        return [x + Math.cos(a) * r * width, y + h * width, z + Math.sin(a) * r * width];
      }),
    ),
    color,
  );
}
function balustrade(out, left, right, z, y, tier, urns = true) {
  if (!tier) {
    solid(out, 'stone', left, right, y, y + 0.61, z - 0.19, z + 0.19, trim);
    return;
  }
  solid(out, 'stone', left, right, y, y + 0.15, z - 0.21, z + 0.21, stone);
  solid(out, 'stone', left, right, y + 0.92, y + 1.08, z - 0.23, z + 0.23, trim);
  const groups = Math.ceil((right - left) / 5.7);
  for (let i = 0; i <= groups; i++) {
    const x = left + (i * (right - left)) / groups;
    solid(out, 'stone', x - 0.21, x + 0.21, y + 0.12, y + 0.96, z - 0.19, z + 0.19, stone);
    if (tier >= 2 && urns) urn(out, x, y + 1.08, z, 0.67, tier);
  }
  if (tier >= 2) {
    const count = Math.ceil((right - left) / (tier === 3 ? 0.62 : 1.22));
    for (let i = 0; i < count; i++) {
      const x = left + ((i + 0.5) * (right - left)) / count;
      solid(out, 'stone', x - 0.055, x + 0.055, y + 0.14, y + 0.94, z - 0.055, z + 0.055, trim);
    }
  }
}

const gradeAt = (x, z) =>
  grade.reduce((nearest, row) =>
    Math.hypot(row.point[0] - x, row.point[1] - z) <
    Math.hypot(nearest.point[0] - x, nearest.point[1] - z)
      ? row
      : nearest,
  ).relative;
function stairs(out, start, end, near, far, low, top, count) {
  const first = Math.min(gradeAt(start, near), gradeAt(start, far), low) - 0.63;
  const last = Math.min(gradeAt(end, near), gradeAt(end, far), top) - 0.63;
  for (let i = 0; i < count; i++) {
    const t = i / count,
      next = (i + 1) / count;
    const x = start + (end - start) * t,
      u = start + (end - start) * next;
    const y = low + (top - low) * t,
      h = low + (top - low) * next;
    const lo = first + (last - first) * t,
      hi = first + (last - first) * next;
    const step = [
      [x, h, near],
      [x, h, far],
      [u, h, far],
      [u, h, near],
    ];
    const riser = [
      [x, y, near],
      [x, y, far],
      [x, h, far],
      [x, h, near],
    ];
    const front = [
      [x, lo, near],
      [x, h, near],
      [u, h, near],
      [u, hi, near],
    ];
    const rear = [
      [x, lo, far],
      [u, hi, far],
      [u, h, far],
      [x, h, far],
    ];
    for (const [points, tint] of [
      [step, deck],
      [riser, stone],
      [front, footing],
      [rear, footing],
    ]) {
      face(out, 'paving', end > start ? points : points.reverse(), tint);
    }
  }
}
function platform(out, l, r, front, back, top, tier) {
  const bottom =
    Math.min(
      top - 0.15,
      ...[l, (l + r) / 2, r].flatMap((x) => [gradeAt(x, front), gradeAt(x, back)]),
    ) - 0.48;
  solid(out, 'paving', l, r, bottom, top, front, back, footing);
  if (tier)
    solid(
      out,
      'stone',
      l - 0.09,
      r + 0.09,
      top - 0.26,
      top + 0.07,
      front - 0.08,
      back + 0.08,
      stone,
    );
}

function build(input, tier) {
  const out = frame(input),
    front = outline[21][1],
    back = outline[4][1];
  const l = outline[23][0],
    r = outline[24][0],
    leftEnd = outline[11][0],
    rightEnd = outline[0][0];
  const centralFront = outline[22][1],
    centralBack = outline[5][1];
  const base = 0.62,
    spring = 6.0,
    top = 10.65,
    divisions = [4, 7, 12, 16][tier];
  platform(out, leftEnd, rightEnd, front - 0.31, back + 0.09, base, tier);
  platform(out, l, r, centralFront, front - 0.31, base, 0);
  platform(out, l, r, back + 0.09, centralBack, base, tier);
  const approach = outline[23][1],
    approachEnd = centralFront - 0.12,
    centre = (l + r) / 2;
  platform(out, centre - 3.12, centre + 3.12, approach, centralFront, base, tier > 1 ? tier : 0);
  for (const sign of [-1, 1]) {
    const begin = centre + sign * 8.3,
      finish = centre + sign * 3.12;
    stairs(
      out,
      begin,
      finish,
      approach,
      approachEnd,
      gradeAt(begin, approach) + 0.08,
      base,
      [2, 5, 9, 12][tier],
    );
  }
  for (const [x0, x1, from, to] of [
    [outline[14][0], leftEnd, outline[15][1], outline[14][1]],
    [rightEnd, outline[31][0], outline[31][1], outline[32][1]],
  ]) {
    const side = x1 < 0 ? -1 : 1;
    // Side approaches descend away from the two arcade end pavilions.
    const sections = [2, 5, 13, 18][tier];
    const begin = side < 0 ? x0 : x1,
      finish = side < 0 ? x1 : x0,
      low = gradeAt(begin, 0) + 0.13;
    stairs(out, begin, finish, from, to, low, 0.6, sections);
    if (tier >= 2)
      beam(out, 'stone', [begin, low + 0.27, from], [finish, 0.87, from], 0.39, 0.31, stone);
  }
  for (const [start, end, edge, outer] of [
    [outline[9][0], l, leftEnd, outline[9][0]],
    [r, outline[2][0], rightEnd, outline[2][0]],
  ]) {
    const step = (end - start) / 4;
    for (let i = 0; i < 4; i++) {
      const x = start + step * i,
        c = x + step * 0.5,
        radius = step * 0.375;
      for (const [a, b] of tier > 0
        ? [
            [front, front + 0.7],
            [back - 0.72, back],
          ]
        : [[front, back]]) {
        arch(out, c, base, spring, radius, x, x + step, top, a, b, divisions, false, tier);
        if (tier >= 2)
          for (const xx of [c - radius - 0.21, c + radius + 0.21]) {
            tube(
              out,
              'stone',
              [xx, base + 0.31, (a + b) / 2],
              [xx, spring - 0.23, (a + b) / 2],
              0.3,
              stone,
              tier === 3 ? 10 : 6,
            );
            solid(out, 'stone', xx - 0.42, xx + 0.42, base, base + 0.31, a - 0.18, b + 0.18, trim);
            solid(
              out,
              'stone',
              xx - 0.42,
              xx + 0.42,
              spring - 0.32,
              spring + 0.02,
              a - 0.18,
              b + 0.18,
              trim,
            );
          }
      }
    }
    const a = Math.min(edge, outer),
      b = Math.max(edge, outer);
    solid(out, 'body', a, b, base, top, front - 1.06, back + 1.18, ashlar);
    const c = (a + b) / 2;
    if (tier >= 2) {
      for (const [z, sign] of [
        [front - 1.06, -1],
        [back + 1.18, 1],
      ]) {
        for (const h of [1.74, 2.72, 3.7, 4.68, 5.66, 6.76, 7.74, 8.72, 9.7]) {
          const [lo, hi] = [z + sign * 0.031, z + sign * 0.13].sort((u, v) => u - v);
          solid(out, 'stone', a + 0.08, b - 0.08, h, h + 0.075, lo, hi, stone);
        }
        urn(out, c, 2.22, z + sign * 0.23, 1.65, tier);
        const [lo, hi] = [z + sign * 0.047, z + sign * 0.2].sort((u, v) => u - v);
        solid(out, 'stone', c - 0.83, c + 0.83, 1.83, 2.17, lo, hi, trim);
        solid(out, 'stone', c - 0.6, c + 0.6, 8.19, 9.02, lo, hi, trim);
      }
    }
    solid(out, 'paving', start, end, top - 0.16, top, front, back, deck);
    const [far, near] = [Math.min(start, a), Math.max(end, b)];
    if (tier) cornice(out, far, near, front, back, top);
    for (const z of [front - 0.14, back + 0.14]) balustrade(out, far, near, z, top + 0.41, tier);
    if (tier >= 2) balustrade(out, start + 0.12, end - 0.12, front - 0.32, base, tier, false);
  }
  const half = 3.0,
    span = (r - l - 2 * half) / 3,
    first = l + half;
  for (const [z0, z1] of tier > 0
    ? [
        [centralFront, centralFront + 0.75],
        [centralBack - 0.75, centralBack],
      ]
    : [[centralFront, centralBack]]) {
    for (let i = 0; i < 3; i++) {
      const start = first + i * span;
      arch(
        out,
        start + span * 0.5,
        base + 0.14,
        6.82,
        span * 0.372,
        start,
        start + span,
        10.99,
        z0,
        z1,
        divisions,
        true,
        tier,
      );
    }
    for (const [a, b] of [
      [l, first],
      [r - half, r],
    ])
      solid(out, 'body', a, b, base, 10.99, z0, z1, ashlar);
    if (tier >= 2) {
      const sign = z0 < 0 ? -1 : 1,
        facade = sign < 0 ? z0 : z1;
      const [lo, hi] = [facade + sign * 0.04, facade + sign * 0.17].sort((u, v) => u - v);
      for (const [a, b] of [
        [l, first],
        [r - half, r],
      ]) {
        for (const h of [1.82, 2.91, 4.0, 5.09, 6.18, 7.27, 8.36, 9.45, 10.54]) {
          solid(out, 'stone', a + 0.045, b - 0.045, h, h + 0.075, lo, hi, stone);
        }
        urn(out, (a + b) / 2, 2.33, facade + sign * 0.23, 1.75, tier, trim);
      }
    }
  }
  for (const [a, b] of [
    [l, l + 0.71],
    [r - 0.71, r],
  ])
    solid(out, 'body', a, b, base, 11, centralFront, centralBack, ashlar);
  solid(out, 'paving', l, r, 10.57, 11.01, centralFront, centralBack, deck);
  if (tier) cornice(out, l, r, centralFront, centralBack, 11.01);
  solid(
    out,
    'body',
    l + 0.36,
    r - 0.36,
    11.42,
    14.66,
    centralFront + 0.18,
    centralBack - 0.18,
    ashlar,
  );
  for (const z of [centralFront + 0.17, centralBack - 0.17])
    solid(out, 'stone', l + 2.66, r - 2.66, 12.02, 14.08, z - 0.13, z + 0.13, stone);
  if (tier) cornice(out, l + 0.36, r - 0.36, centralFront, centralBack, 14.66);
  for (const direction of [-1, 1]) {
    const x = centre + direction * 9.9;
    solid(out, 'stone', x - 1.65, x + 1.65, 15.07, 15.58, -0.77, 1.27, stone);
    if (tier) urn(out, x, 15.58, 0.25, 1.94, tier);
  }
  sphere(
    out,
    'stone',
    [centre, 15.87, 0.19],
    [1.07, 0.86, 0.84],
    bronze,
    tier >= 2 ? 12 : 6,
    tier >= 2 ? 8 : 4,
  );
  sphere(
    out,
    'stone',
    [centre, 17.1, 0.14],
    [0.54, 1.0, 0.49],
    stone,
    tier >= 2 ? 12 : 6,
    tier >= 2 ? 8 : 4,
  );
  for (const sign of [-1, 1]) {
    const wing = [
      [centre, 17.4, 0.12],
      [centre + sign * 0.84, 18.24, 0.13],
      [centre + sign * 2.31, 18.92, 0.34],
      [centre + sign * 1.9, 18.04, 0.56],
      [centre + sign * 0.86, 17.24, 0.65],
    ];
    for (const [index, b] of wing.slice(1, -1).entries()) {
      const points = [wing[0], b, wing[index + 2]];
      face(out, 'stone', points, stone);
      face(
        out,
        'stone',
        [...points].reverse().map(([x, y, z]) => [x, y, z + 0.027]),
        trim,
      );
    }
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
