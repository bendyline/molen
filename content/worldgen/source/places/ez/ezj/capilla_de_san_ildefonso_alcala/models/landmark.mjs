import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };

export const surfaces = {
  ashlar: surface('wall', 'stone_limestone', 0.94),
  stone: surface('trim', 'stone_limestone_raw', 0.91),
  brick: surface('wall', 'brick_longformat', 0.94),
  clay: surface('roof', 'tile_ceramic', 0.94),
  wood: surface('door', 'wood_vertical', 0.9),
  metal: surface('trim', 'metal_bronze_cast', 0.82, 0.19),
};
const tone = palette({
  ashlar: 'c4c5bf',
  edge: 'd5d3c9',
  rear: 'cac6b9',
  shade: 'a09e92',
  carving: 'd0b396',
  carvingDark: 'ac8d6e',
  bronze: '605342',
  iron: '3a3d38',
  wood: '513a2b',
  blackWood: '4c3e37',
  brick: 'a6826f',
  clay: 'a67256',
  clayDark: '986447',
});
const [U, V] = plan.axis;
const point = (x, y, z) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const front = [0, 0, -1];
const rear = [0, 0, 1];
const half = plan.width / 2;
const facadeZ = plan.ring[plan.facadeEdge][1];
const [edgeLeft, edgeRight] = [-half + 0.001, half + 0.001];
const shade = (a, b, f) => a.map((v, i) => mix(v, b[i], f));
const draw = (out, slot, vertices, normal, color) =>
  face(
    out,
    slot,
    vertices.map((p) => point(...p)),
    point(...normal),
    color,
  );
const line = (out, slot, a, b, size, color) =>
  beam(out, slot, point(...a), point(...b), size, size, color);

function panel(out, slot, a, b, lo, hi, z, color, normal = front) {
  if (b - a < 0.001 || hi - lo < 0.001) return;
  draw(
    out,
    slot,
    [
      [a, lo, z],
      [b, lo, z],
      [b, hi, z],
      [a, hi, z],
    ],
    normal,
    color,
  );
}

function box(out, slot, a, b, lo, hi, z0, z1, color) {
  panel(out, slot, a, b, lo, hi, z0, color);
  panel(out, slot, a, b, lo, hi, z1, color, rear);
  for (const [x, sign] of [
    [a, -1],
    [b, 1],
  ])
    draw(
      out,
      slot,
      [
        [x, lo, z0],
        [x, lo, z1],
        [x, hi, z1],
        [x, hi, z0],
      ],
      [sign, 0, 0],
      color,
    );
  for (const [y, sign] of [
    [lo, -1],
    [hi, 1],
  ])
    draw(
      out,
      slot,
      [
        [a, y, z0],
        [b, y, z0],
        [b, y, z1],
        [a, y, z1],
      ],
      [0, sign, 0],
      color,
    );
}

function cutArch(
  out,
  slot,
  a,
  b,
  low,
  top,
  cx,
  radius,
  bottom,
  spring,
  rise,
  z,
  normal,
  count,
  color,
) {
  panel(out, slot, a, cx - radius, low, top, z, color, normal);
  panel(out, slot, cx + radius, b, low, top, z, color, normal);
  panel(out, slot, cx - radius, cx + radius, low, bottom, z, color, normal);
  for (const [[x, y], [p, q]] of pairs(arch(cx, radius, spring, rise, count)))
    draw(
      out,
      slot,
      [
        [x, y, z],
        [p, q, z],
        [p, top, z],
        [x, top, z],
      ],
      normal,
      color,
    );
}

function arch(cx, radius, spring, rise, count) {
  return Array.from({ length: count + 1 }, (_, i) => {
    const angle = (Math.PI * i) / count;
    return [cx - radius * Math.cos(angle), spring + rise * Math.sin(angle)];
  });
}

function reveal(out, slot, path, z, back, color, invert = false) {
  for (const [[x, y], [a, b]] of pairs(path)) {
    const sign = invert ? -1 : 1;
    draw(
      out,
      slot,
      [
        [x, y, z],
        [a, b, z],
        [a, b, back],
        [x, y, back],
      ],
      [(b - y) * sign, (x - a) * sign, 0],
      color,
    );
  }
}

function archBand(out, slot, cx, radius, spring, rise, width, z, count, color) {
  const inner = arch(cx, radius, spring, rise, count),
    outer = arch(cx, radius + width, spring, rise + width, count);
  for (let i = 0; i < count; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]];
    draw(
      out,
      slot,
      [a, b, c, d].map(([x, y]) => [x, y, z]),
      front,
      i % 4 === 2 ? shade(color, tone.shade, 0.12) : color,
    );
  }
}

function shape(out, slot, xy, z, back, color) {
  const tris = earcut(xy.flat());
  for (let i = 0; i < tris.length; i += 3) {
    const tri = tris.slice(i, i + 3).map((i) => xy[i]);
    draw(
      out,
      slot,
      tri.map(([x, y]) => [x, y, z]),
      front,
      color,
    );
    if (back !== z)
      draw(
        out,
        slot,
        tri.map(([x, y]) => [x, y, back]),
        rear,
        color,
      );
  }
  if (back !== z) reveal(out, slot, closed(xy), z, back, color, areaSign(xy) > 0);
}

function spindle(out, slot, x, z, profile, count, color) {
  loft(
    out,
    slot,
    profile.map(([y, r]) =>
      Array.from({ length: count }, (_, i) => {
        const angle = (2 * Math.PI * i) / count;
        return point(x + Math.cos(angle) * r, y, z - Math.sin(angle) * r);
      }),
    ),
    color,
    { cap: true },
  );
}

const roofY = (facet, x, z) => facet.height[0] + facet.height[1] * x + facet.height[2] * z;
const panes = plan.roof.flatMap((facet) =>
  facet.rings.flatMap((ring) =>
    pairs(closed(ring))
      .map(([a, b]) => ({ a, b, facet, sign: areaSign(ring) }))
      .filter((part) => part.sign !== 0),
  ),
);

function spans(a, b, f) {
  const distance = ([x, z]) => (x - a[0]) * f.normal[0] + (z - a[1]) * f.normal[2];
  const along = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / f.length;
  return panes.flatMap(({ a: p, b: q, facet }) => {
    if (Math.abs(distance(p)) > 1e-5 || Math.abs(distance(q)) > 1e-5) return [];
    const [u, v] = [along(p), along(q)].sort((x, y) => x - y);
    const lo = Math.max(0, u),
      hi = Math.min(f.length, v);
    return hi - lo > 1e-5 ? [{ lo, hi, facet }] : [];
  });
}

function eave(f, u, facet) {
  const [x, , z] = f.p(u, 0);
  return roofY(facet, x, z);
}

function roof(out) {
  for (const [index, facet] of plan.roof.entries()) {
    const vertices = facet.rings.flat(),
      tris = earcut(vertices.flat());
    const color = shade(tone.clay, tone.clayDark, (index % 3) * 0.16);
    for (let i = 0; i < tris.length; i += 3)
      draw(
        out,
        'clay',
        tris.slice(i, i + 3).map((k) => {
          const [x, z] = vertices[k];
          return [x, roofY(facet, x, z), z];
        }),
        up,
        color,
      );
  }
  // Close the vertical face between tile slopes where one roof range steps down to the next.
  for (const { a, b, facet, sign } of panes) {
    const f = edge(a, b, sign);
    for (const { lo, hi, facet: other } of spans(a, b, f)) {
      if (facet === other) continue;
      const y0 = eave(f, lo, facet),
        y1 = eave(f, hi, facet);
      const o0 = eave(f, lo, other),
        o1 = eave(f, hi, other);
      const d0 = y0 - o0,
        d1 = y1 - o1;
      if (Math.max(d0, d1) < 0.001) continue;
      const crossing = d0 * d1 < 0 ? mix(lo, hi, d0 / (d0 - d1)) : lo;
      const x = d0 < 0 ? crossing : lo,
        z = d1 < 0 ? crossing : hi;
      const polygon = [f.p(x, eave(f, x, other)), f.p(z, eave(f, z, other))];
      if (d1 > 0.001) polygon.push(f.p(z, y1));
      if (d0 > 0.001) polygon.push(f.p(x, y0));
      draw(out, 'brick', polygon, f.normal, tone.brick);
    }
  }
}

function shell(out, level) {
  const sign = areaSign(plan.ring);
  for (const [i, [a, b]] of pairs(closed(plan.ring)).entries()) {
    if (i === plan.facadeEdge) continue;
    const f = edge(a, b, sign),
      samples = plan.ground[i];
    const g = (u) => {
      const index = Math.min((u * (samples.length - 1)) / f.length, samples.length - 1);
      return mix(samples[Math.floor(index)], samples[Math.ceil(index)], index % 1) - 0.18;
    };
    for (const { lo, hi, facet } of spans(a, b, f)) {
      const y0 = eave(f, lo, facet),
        y1 = eave(f, hi, facet);
      draw(
        out,
        'brick',
        [f.p(lo, g(lo)), f.p(hi, g(hi)), f.p(hi, y1), f.p(lo, y0)],
        f.normal,
        tone.brick,
      );
      if (level >= 1)
        draw(
          out,
          'stone',
          [
            f.p(lo, y0 - 0.24, 0.03),
            f.p(hi, y1 - 0.24, 0.03),
            f.p(hi, y1 - 0.13, 0.03),
            f.p(lo, y0 - 0.13, 0.03),
          ],
          f.normal,
          tone.carvingDark,
        );
    }
    if (level < 1 || i !== 3) continue;
    for (const t of [0.24, 0.57, 0.82]) {
      const u = t * f.length,
        y = 7.3,
        w = 0.37;
      const window = arch(u, w, y + 0.65, 0.33, level === 3 ? 10 : 6);
      const profile = [[u - w, y - 0.65], [u + w, y - 0.65], ...window.reverse()];
      draw(
        out,
        'wood',
        profile.map(([u, y]) => f.p(u, y, 0.014)),
        f.normal,
        tone.blackWood,
      );
      if (level >= 2)
        draw(
          out,
          'stone',
          [
            f.p(u - w - 0.1, y - 0.69, 0.017),
            f.p(u + w + 0.1, y - 0.69, 0.017),
            f.p(u + w + 0.1, y - 0.6, 0.017),
            f.p(u - w - 0.1, y - 0.6, 0.017),
          ],
          f.normal,
          tone.carvingDark,
        );
    }
  }
}

function portal(out, level, count) {
  const z = facadeZ;
  const lo = -0.31,
    spring = 2.96,
    r = 1.12,
    rise = 1.14;
  cutArch(
    out,
    'ashlar',
    edgeLeft,
    edgeRight,
    lo,
    7.68,
    0,
    r,
    0.025,
    spring,
    rise,
    z,
    front,
    count,
    tone.ashlar,
  );
  const path = [[-r, 0.025], ...arch(0, r, spring, rise, count), [r, 0.025]];
  const door = [...path, [0, 0.025]];
  shape(out, 'wood', door, z + 0.32, z + 0.32, tone.wood);
  reveal(out, 'stone', path, z - 0.12, z + 0.32, tone.carvingDark);
  archBand(out, 'stone', 0, r, spring, rise, 0.26, z - 0.145, count, tone.carving);
  for (const d of [-1, 1]) {
    const x = 1.47 * d;
    box(out, 'stone', x - 0.22, x + 0.22, 0.035, 0.22, z - 0.52, z - 0.022, tone.carvingDark);
    box(out, 'stone', x - 0.197, x + 0.197, 0.22, 0.77, z - 0.46, z - 0.045, tone.carving);
    if (level === 0) panel(out, 'stone', x - 0.15, x + 0.15, 0.76, 4.31, z - 0.31, tone.carving);
    else {
      spindle(
        out,
        'stone',
        x,
        z - 0.29,
        [
          [0.76, 0.183],
          [0.86, 0.184],
          [0.96, 0.145],
          [3.85, 0.125],
          [4.19, 0.175],
          [4.32, 0.175],
        ],
        level === 3 ? 14 : 8,
        tone.carving,
      );
      if (level >= 2)
        for (const k of [-2, -1, 0, 1, 2])
          panel(
            out,
            'stone',
            x + k * 0.048 - 0.006,
            x + k * 0.048 + 0.006,
            1.0,
            3.76,
            z - 0.421,
            tone.carvingDark,
          );
    }
    box(out, 'stone', x - 0.24, x + 0.24, 4.31, 4.5, z - 0.52, z - 0.015, tone.carving);
    if (level >= 1) {
      box(
        out,
        'stone',
        x * 0.83 - 0.13,
        x * 0.83 + 0.13,
        4.68,
        5.58,
        z - 0.32,
        z - 0.02,
        tone.carving,
      );
      spindle(
        out,
        'stone',
        x * 0.89,
        z - 0.27,
        [
          [5.54, 0.084],
          [5.63, 0.126],
          [5.8, 0.087],
          [5.82, 0.016],
        ],
        level === 3 ? 9 : 5,
        tone.carving,
      );
    }
  }
  box(out, 'stone', -1.84, 1.84, 4.47, 4.72, z - 0.51, z + 0.008, tone.carving);
  box(out, 'stone', -1.41, 1.41, 4.72, 5.98, z - 0.185, z + 0.004, tone.carvingDark);
  const pediment = arch(0, 1.56, 5.92, 0.65, count);
  shape(out, 'stone', [[-1.56, 5.9], ...pediment, [1.56, 5.9]], z - 0.34, z - 0.055, tone.carving);
  if (level >= 1) {
    archBand(out, 'stone', 0, 1.52, 5.92, 0.62, 0.11, z - 0.39, count, tone.carving);
    panel(out, 'wood', -0.023, 0.023, 0.04, spring + 0.95, z + 0.306, tone.blackWood);
  }
  if (level >= 2) {
    const robes = [
      { x: -0.59, y: 4.87, w: 0.45, h: 0.7, lean: 0.05 },
      { x: 0.48, y: 4.87, w: 0.39, h: 0.72, lean: -0.06 },
      { x: 0.02, y: 4.83, w: 0.37, h: 0.43, lean: 0.075 },
    ];
    for (const { x, y, w, h, lean } of robes) {
      const profile = [
        [-0.52, 0],
        [-0.39, 0.4],
        [-0.33, 0.76],
        [-0.21, 0.93],
        [0.15, 1],
        [0.39, 0.67],
        [0.38, 0.39],
        [0.55, 0.04],
        [0.16, 0.1],
      ];
      shape(
        out,
        'stone',
        profile.map(([a, b]) => [x + w * a + lean * b, y + h * b]),
        z - 0.232,
        z - 0.182,
        tone.carving,
      );
      spindle(
        out,
        'stone',
        x + lean,
        z - 0.219,
        [
          [y + h - 0.035, 0.047],
          [y + h + 0.015, 0.071],
          [y + h + 0.102, 0.056],
          [y + h + 0.118, 0.018],
        ],
        level === 3 ? 9 : 5,
        tone.carving,
      );
    }
    shape(
      out,
      'stone',
      [
        [-0.63, 5.44],
        [-0.39, 5.48],
        [-0.11, 5.4],
        [0.2, 5.5],
        [0.38, 5.49],
        [0.17, 5.3],
        [-0.1, 5.27],
        [-0.35, 5.37],
      ],
      z - 0.246,
      z - 0.193,
      tone.carving,
    );
    for (const x of [-0.56, 0.56])
      for (const y of [0.61, 1.72, 2.78])
        panel(out, 'wood', x - 0.43, x + 0.43, y - 0.016, y + 0.016, z + 0.305, tone.blackWood);
  }
  panel(out, 'ashlar', edgeLeft, -0.46, 7.68, 10.25, z, tone.ashlar);
  panel(out, 'ashlar', 0.46, edgeRight, 7.68, 10.25, z, tone.ashlar);
  panel(out, 'ashlar', -0.46, 0.46, 9.32, 10.25, z, tone.ashlar);
  panel(out, 'wood', -0.46, 0.46, 7.68, 9.32, z + 0.035, tone.blackWood);
  if (level >= 1) {
    for (const side of [-1, 1]) {
      const x = side * 0.48;
      box(out, 'stone', x - 0.076, x + 0.076, 7.64, 9.35, z - 0.064, z + 0.03, tone.edge);
    }
    for (const i of [-1, 0, 1])
      panel(out, 'metal', i * 0.19 - 0.016, i * 0.19 + 0.016, 7.77, 9.23, z - 0.012, tone.iron);
    box(out, 'stone', -0.59, 0.59, 7.58, 7.71, z - 0.117, z + 0.025, tone.edge);
  }
}

function bellOpening(out, level, opening, a, b, low, top, depth, count) {
  const { x, r, bottom, spring, rise } = opening,
    z = facadeZ;
  for (const [k, normal, color] of [
    [z, front, tone.edge],
    [z + depth, rear, tone.rear],
  ])
    cutArch(out, 'ashlar', a, b, low, top, x, r, bottom, spring, rise, k, normal, count, color);
  const path = [[x - r, bottom], ...arch(x, r, spring, rise, count), [x + r, bottom]];
  reveal(out, 'stone', path, z, z + depth, tone.shade);
  box(
    out,
    'stone',
    x - r + 0.006,
    x + r - 0.006,
    bottom - 0.065,
    bottom,
    z - 0.027,
    z + depth + 0.025,
    tone.edge,
  );
  if (level >= 1) archBand(out, 'stone', x, r, spring, rise, 0.145, z - 0.04, count, tone.edge);
  const y = spring + rise * 0.6,
    k = depth * 0.5,
    w = r * 0.44;
  line(out, 'metal', [x - r + 0.09, y, z + k], [x + r - 0.09, y, z + k], 0.085, tone.iron);
  const profile = [
    [y - w * 1.93, w],
    [y - w * 1.81, w * 0.97],
    [y - w * 1.21, w * 0.63],
    [y - w * 0.72, w * 0.58],
    [y - w * 0.53, w * 0.38],
    [y - w * 0.48, w * 0.25],
  ];
  spindle(
    out,
    'metal',
    x,
    z + k,
    level === 0 ? [profile[0], profile[2], profile[3], profile[5]] : profile,
    level === 3 ? 14 : level === 0 ? 5 : 9,
    tone.bronze,
  );
  if (level >= 2) line(out, 'metal', [x, y - w * 0.52, z + k], [x, y, z + k], 0.044, tone.iron);
}

function bellGable(out, level, count) {
  const z = facadeZ,
    { mainCorniceY, bellBaseY, bellCorniceY, crownY } = plan.composition;
  const thickness = 0.91,
    upperThickness = 0.81;
  const shoulder = 4.16;
  box(
    out,
    'stone',
    edgeLeft - 0.1,
    edgeRight + 0.1,
    mainCorniceY - 0.22,
    mainCorniceY + 0.05,
    z - 0.23,
    z + 0.37,
    tone.edge,
  );
  for (const d of [-1, 1]) {
    const nave = plan.roof[d < 0 ? 0 : 1];
    const outerTop = roofY(nave, d * half, z) + 0.025;
    const innerTop = Math.max(bellBaseY + 0.28, roofY(nave, d * shoulder, z) + 0.025);
    shape(
      out,
      'ashlar',
      [
        [d * half, mainCorniceY],
        [d * shoulder, mainCorniceY],
        [d * shoulder, innerTop],
        [d * half, outerTop],
      ],
      z,
      z + 0.38,
      tone.ashlar,
    );
  }
  box(out, 'ashlar', -shoulder, shoulder, mainCorniceY, bellBaseY, z, z + thickness, tone.ashlar);
  for (const d of [-1, 1]) {
    const x = d * 1.57;
    bellOpening(
      out,
      level,
      { x, r: 0.905, bottom: 13.19, spring: 15.46, rise: 1.13 },
      d < 0 ? -shoulder : 0,
      d < 0 ? 0 : shoulder,
      bellBaseY,
      bellCorniceY,
      thickness,
      count,
    );
  }
  for (const x of [-3.86, 0, 3.86]) {
    box(out, 'stone', x - 0.22, x + 0.22, 11.23, 17.54, z - 0.09, z + 0.055, tone.edge);
    if (level >= 1)
      for (const y of [11.26, 13.08, 17.31])
        box(out, 'stone', x - 0.29, x + 0.29, y, y + 0.16, z - 0.19, z + 0.064, tone.edge);
  }
  box(out, 'stone', -4.33, 4.33, 17.84, 18.06, z - 0.24, z + thickness + 0.13, tone.edge);
  box(out, 'stone', -4.42, 4.42, 18.06, 18.21, z - 0.32, z + thickness + 0.2, tone.edge);
  for (const d of [-1, 1]) {
    const a = [d * 4.19, 18.21],
      b = [d * 1.6, 19.07];
    shape(out, 'ashlar', [a, b, [d * 1.6, 18.21]], z + 0.02, z + thickness, tone.edge);
    line(out, 'stone', [...a, z - 0.08], [...b, z - 0.08], 0.15, tone.edge);
    const x = d * 3.94;
    box(out, 'stone', x - 0.27, x + 0.27, 18.26, 18.49, z - 0.03, z + 0.51, tone.edge);
    spindle(
      out,
      'stone',
      x,
      z + 0.24,
      [
        [18.48, 0.105],
        [18.55, 0.22],
        [18.72, 0.235],
        [18.89, 0.158],
        [18.96, 0.023],
      ],
      level === 3 ? 11 : level >= 1 ? 8 : 5,
      tone.edge,
    );
  }
  bellOpening(
    out,
    level,
    { x: 0, r: 0.68, bottom: 18.69, spring: 20.09, rise: 0.8 },
    -1.55,
    1.55,
    18.18,
    21.31,
    upperThickness,
    count,
  );
  box(out, 'stone', -1.68, 1.68, 21.26, 21.45, z - 0.2, z + 0.99, tone.edge);
  const crown = arch(0, 1.89, 21.43, 0.77, count);
  shape(out, 'stone', [[-1.89, 21.39], ...crown, [1.89, 21.39]], z - 0.18, z + 0.91, tone.edge);
  archBand(out, 'stone', 0, 1.76, 21.43, 0.64, 0.13, z - 0.194, count, tone.edge);
  spindle(
    out,
    'stone',
    0,
    z + 0.24,
    [
      [22.15, 0.12],
      [22.21, 0.114],
      [22.28, 0.067],
      [crownY, 0.015],
    ],
    level === 3 ? 9 : 5,
    tone.edge,
  );
  for (const [x, d] of [
    [-shoulder, -1],
    [shoulder, 1],
  ])
    draw(
      out,
      'ashlar',
      [
        [x, bellBaseY, z],
        [x, bellBaseY, z + thickness],
        [x, bellCorniceY, z + thickness],
        [x, bellCorniceY, z],
      ],
      [d, 0, 0],
      tone.edge,
    );
  for (const [x, d] of [
    [-1.55, -1],
    [1.55, 1],
  ])
    draw(
      out,
      'ashlar',
      [
        [x, 18.18, z],
        [x, 18.18, z + upperThickness],
        [x, 21.31, z + upperThickness],
        [x, 21.31, z],
      ],
      [d, 0, 0],
      tone.edge,
    );
}

function build(out, level) {
  const count = [6, 9, 13, 18][level];
  shell(out, level);
  roof(out);
  portal(out, level, count);
  bellGable(out, level, count);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
