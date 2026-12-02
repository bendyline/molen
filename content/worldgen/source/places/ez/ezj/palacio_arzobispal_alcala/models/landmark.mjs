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
  ashlar: surface('wall', 'stone_limestone', 0.95),
  rubble: surface('wall', 'stone_drywall', 0.95),
  stone: surface('trim', 'stone_limestone_raw', 0.92),
  brick: surface('wall', 'brick_longformat', 0.94),
  clay: surface('roof', 'tile_ceramic', 0.95),
  wood: surface('door', 'wood_vertical', 0.88),
  metal: surface('trim', 'metal_bronze_cast', 0.85, 0.17),
  glass: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    roughness: 0.52,
    metallic: 0,
    name: 'Deep blue-gray glazing',
  },
};
const tone = palette({
  ashlar: 'ddd4c4',
  edge: 'dfd4bf',
  rear: 'c6b8a0',
  shade: 'a3927b',
  carving: 'd5c2a2',
  carvingDark: 'ac9580',
  bronze: '66514b',
  iron: '403e39',
  wood: '754932',
  blackWood: '463a33',
  brick: 'aa785e',
  clay: 'aa775b',
  clayDark: '956448',
  glass: '3c4a50',
  glassLite: '52636c',
  crest: 'ab765b',
  crestLight: 'bb8b6f',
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
const roofEdges = plan.roof.flatMap((facet) =>
  facet.rings.flatMap((ring) => {
    const sign = areaSign(ring);
    return sign ? pairs(closed(ring)).map(([a, b]) => ({ a, b, facet, sign })) : [];
  }),
);

function spans(a, b, f) {
  const distance = ([x, z]) => (x - a[0]) * f.normal[0] + (z - a[1]) * f.normal[2];
  const along = ([x, z]) => ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / f.length;
  return roofEdges.flatMap(({ a: c, b: d, facet }) => {
    if (Math.abs(distance(c)) > 0.0001 || Math.abs(distance(d)) > 0.0001) return [];
    const [p, q] = [along(c), along(d)].sort((x, y) => x - y);
    const lo = Math.max(0, p),
      hi = Math.min(f.length, q);
    return hi - lo > 0.0001 ? [{ lo, hi, facet }] : [];
  });
}

function eave(f, u, facet) {
  const [x, , z] = f.p(u, 0);
  return roofY(facet, x, z);
}

function roofs(out) {
  for (const [index, facet] of plan.roof.entries()) {
    const vertices = facet.rings.flat();
    const holes = facet.rings
      .slice(1)
      .map((_, i) => facet.rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
    const tris = earcut(vertices.flat(), holes);
    const material = facet.name === 'Tenorio' ? 'stone' : 'clay';
    const color =
      material === 'stone' ? tone.rear : shade(tone.clay, tone.clayDark, 0.1 * (index % 4));
    for (let i = 0; i < tris.length; i += 3) {
      const triangle = tris.slice(i, i + 3).map((k) => vertices[k]);
      const [[x, z], [a, b], [u, v]] = triangle;
      if (Math.abs((a - x) * (v - z) - (b - z) * (u - x)) < 0.000012) continue;
      draw(
        out,
        material,
        triangle.map(([x, z]) => [x, roofY(facet, x, z), z]),
        up,
        color,
      );
    }
  }
  for (const { a, b, facet, sign } of roofEdges) {
    const f = edge(a, b, sign);
    for (const { lo, hi, facet: other } of spans(a, b, f)) {
      if (facet === other) continue;
      const d0 = eave(f, lo, facet) - eave(f, lo, other),
        d1 = eave(f, hi, facet) - eave(f, hi, other);
      if (Math.max(d0, d1) < 0.004) continue;
      const cross = d0 * d1 < 0 ? mix(lo, hi, d0 / (d0 - d1)) : lo;
      const x = d0 < 0 ? cross : lo,
        z = d1 < 0 ? cross : hi;
      const sides = [f.p(x, eave(f, x, other)), f.p(z, eave(f, z, other))];
      if (d1 > 0.004) sides.push(f.p(z, eave(f, z, facet)));
      if (d0 > 0.004) sides.push(f.p(x, eave(f, x, facet)));
      draw(out, 'brick', sides, f.normal, tone.brick);
    }
  }
}

function wallQuad(out, material, f, a, b, loA, loB, hiA, hiB, color, offset = 0) {
  if (b - a < 0.0008) return;
  draw(
    out,
    material,
    [f.p(a, loA, offset), f.p(b, loB, offset), f.p(b, hiB, offset), f.p(a, hiA, offset)],
    f.normal,
    color,
  );
}

function wallBlock(out, material, f, a, b, lo, hi, d, back, color) {
  wallQuad(out, material, f, a, b, lo, lo, hi, hi, color, d);
  const p = f.p;
  draw(out, material, [p(a, hi, back), p(b, hi, back), p(b, hi, d), p(a, hi, d)], up, color);
  draw(
    out,
    material,
    [p(a, lo, back), p(a, lo, d), p(b, lo, d), p(b, lo, back)],
    [0, -1, 0],
    color,
  );
  const direction = p(b, hi).map((v, i) => v - p(a, hi)[i]);
  draw(
    out,
    material,
    [p(a, lo, back), p(a, hi, back), p(a, hi, d), p(a, lo, d)],
    direction.map((v) => -v),
    color,
  );
  draw(out, material, [p(b, lo, back), p(b, hi, back), p(b, hi, d), p(b, lo, d)], direction, color);
}

function archOnWall(out, f, x, y, w, h, d, color, count) {
  const profile = [[x - w, y], [x + w, y], ...arch(x, w, y + h * 0.63, h * 0.37, count).reverse()];
  draw(
    out,
    'glass',
    profile.map(([a, b]) => f.p(a, b, d)),
    f.normal,
    color,
  );
}

function towerFinish(out, f, lo, hi, level, showWindows, oriel) {
  const width = hi - lo;
  const bands = level === 0 ? [19.0] : [13.69, 18.95, 20.18];
  for (const y of bands)
    wallBlock(out, 'stone', f, lo, hi, y, y + 0.19, 0.14, -0.045, tone.carving);
  const count = Math.max(1, Math.round(width / 1.64));
  for (let i = 0; i < count; i++) {
    const u = lo + ((i + 0.5) * width) / count,
      w = Math.min(0.39, (width / count) * 0.29);
    if (level === 0)
      wallQuad(out, 'brick', f, u - w, u + w, 20.17, 20.17, 21.29, 21.29, tone.brick, 0.15);
    else wallBlock(out, 'brick', f, u - w, u + w, 20.17, 21.29, 0.15, -0.5, tone.brick);
    if (level >= 2)
      wallBlock(
        out,
        'clay',
        f,
        u - w - 0.035,
        u + w + 0.035,
        21.27,
        21.37,
        0.19,
        -0.53,
        tone.clayDark,
      );
  }
  if (!showWindows || width < 3.9) return;
  const center = (lo + hi) * 0.5;
  if (oriel && level >= 1) {
    wallBlock(out, 'stone', f, center - 1.55, center + 1.55, 6.12, 10.19, 0.71, -0.01, tone.edge);
    wallBlock(out, 'stone', f, center - 1.67, center + 1.67, 9.86, 10.13, 0.81, 0.32, tone.carving);
    for (const d of [-1, 1])
      wallBlock(
        out,
        'stone',
        f,
        center + d * 0.99 - 0.17,
        center + d * 0.99 + 0.17,
        5.75,
        6.13,
        0.47,
        0,
        tone.carving,
      );
    for (const d of [-1.03, -0.34, 0.34, 1.03])
      archOnWall(out, f, center + d, 6.84, 0.212, 2.27, 0.72, tone.glass, level >= 2 ? 9 : 5);
  } else
    for (const d of [-1, 1]) {
      const u = center + d * 0.42;
      archOnWall(out, f, u, 6.35, 0.29, 2.55, 0.023, tone.glass, level === 3 ? 12 : 6);
      if (level >= 1)
        wallBlock(out, 'stone', f, u - 0.34, u + 0.34, 6.22, 6.37, 0.15, 0, tone.carving);
    }
  if (level >= 2 && oriel)
    for (const d of [-0.83, 0, 0.83])
      archOnWall(out, f, center + d, 16.53, 0.21, 1.46, 0.023, tone.blackWood, 8);
  if (level >= 1)
    for (const ratio of [0.17, 0.47, 0.78]) {
      const u = mix(lo, hi, ratio),
        w = 0.53;
      wallBlock(out, 'ashlar', f, u - w, u + w, 12.17, 14.72, 0.48, -0.004, tone.rear);
      wallBlock(
        out,
        'stone',
        f,
        u - w - 0.045,
        u + w + 0.045,
        12.17,
        12.35,
        0.62,
        0.01,
        tone.carvingDark,
      );
    }
}

function shell(out, level) {
  const sign = areaSign(plan.ring);
  for (const [i, [a, b]] of pairs(closed(plan.ring)).entries()) {
    const f = edge(a, b, sign),
      samples = plan.ground[i];
    if (i === plan.facadeEdge) {
      for (const { lo, hi, facet } of spans(a, b, f)) {
        const y0 = eave(f, lo, facet),
          y1 = eave(f, hi, facet);
        if (Math.max(y0, y1) > plan.mainEave + 0.008)
          wallQuad(
            out,
            'ashlar',
            f,
            lo,
            hi,
            plan.mainEave - 0.01,
            plan.mainEave - 0.01,
            y0,
            y1,
            tone.ashlar,
          );
      }
      continue;
    }
    const grade = (u) => {
      const sample = Math.min(samples.length - 1, (u * (samples.length - 1)) / f.length);
      return mix(samples[Math.floor(sample)], samples[Math.ceil(sample)], sample % 1) - 0.24;
    };
    for (const { lo, hi, facet } of spans(a, b, f)) {
      const y0 = eave(f, lo, facet),
        y1 = eave(f, hi, facet);
      if (facet.name === 'Tenorio') {
        wallQuad(out, 'rubble', f, lo, hi, grade(lo), grade(hi), 13.81, 13.81, tone.rear);
        wallQuad(out, 'brick', f, lo, hi, 13.81, 13.81, y0, y1, tone.brick);
        towerFinish(out, f, lo, hi, level, i === 11 || i === 12, i === 12);
      } else {
        const plinth = Math.max(grade(lo), grade(hi)) + 1.02;
        wallQuad(out, 'ashlar', f, lo, hi, grade(lo), grade(hi), plinth, plinth, tone.rear);
        const color = i === 6 ? tone.rear : tone.brick;
        const material = i === 6 ? 'ashlar' : 'brick';
        wallQuad(out, material, f, lo, hi, plinth, plinth, y0, y1, color);
      }
    }
    if (i === 8) {
      const n = 7;
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n) * f.length;
        archOnWall(out, f, x, 1.22, 0.67, 2.99, 0.025, tone.glass, level === 3 ? 10 : 6);
        if (level >= 1) {
          wallBlock(out, 'stone', f, x - 0.84, x + 0.84, 1.05, 1.23, 0.11, 0.011, tone.carving);
          archOnWall(out, f, x, 9.24, 0.48, 2.4, 0.025, tone.glass, level === 3 ? 10 : 6);
        }
      }
      if (level >= 1)
        for (const y of [4.8, 7.24, 12.08])
          wallBlock(
            out,
            'stone',
            f,
            0.06,
            f.length - 0.06,
            y,
            y + 0.15,
            0.13,
            0.017,
            tone.carvingDark,
          );
    } else if (level >= 1 && (i === 2 || i === 3 || i === 16 || i === 22)) {
      const n = Math.max(1, Math.round(f.length / 5));
      for (let j = 0; j < n; j++) {
        const u = (f.length * (j + 0.5)) / n;
        wallQuad(out, 'glass', f, u - 0.54, u + 0.54, 4.92, 4.92, 6.08, 6.08, tone.glass, 0.016);
      }
    }
  }
}

function frontWindow(out, x, y, width, h, curved, level, count) {
  const z = facadeZ,
    r = width / 2;
  const convex = curved
    ? [[x - r, y], [x + r, y], ...arch(x, r, y + h * 0.72, h * 0.28, count).reverse()]
    : [
        [x - r, y],
        [x + r, y],
        [x + r, y + h],
        [x - r, y + h],
      ];
  shape(out, 'glass', convex, z - 0.012, z - 0.012, tone.glass);
  if (level === 0) return;
  box(
    out,
    'stone',
    x - r - 0.18,
    x + r + 0.18,
    y - 0.12,
    y + 0.02,
    z - 0.16,
    z - 0.019,
    tone.carving,
  );
  for (const d of [-1, 1])
    box(
      out,
      'stone',
      x + d * (r + 0.07) - 0.065,
      x + d * (r + 0.07) + 0.065,
      y,
      y + h * (curved ? 0.74 : 1),
      z - 0.1,
      z - 0.019,
      tone.carving,
    );
  if (curved)
    archBand(out, 'stone', x, r, y + h * 0.72, h * 0.28, 0.105, z - 0.095, count, tone.carving);
  box(
    out,
    'stone',
    x - r - 0.22,
    x + r + 0.22,
    y + h + 0.06,
    y + h + 0.183,
    z - 0.185,
    z + 0.002,
    tone.carving,
  );
  if (level >= 2) {
    panel(out, 'wood', x - 0.032, x + 0.032, y + 0.05, y + h * 0.86, z - 0.032, tone.blackWood);
    panel(
      out,
      'wood',
      x - r + 0.06,
      x + r - 0.06,
      y + h * 0.58,
      y + h * 0.615,
      z - 0.034,
      tone.blackWood,
    );
    shape(
      out,
      'stone',
      [
        [x - r * 0.7, y + h + 0.18],
        [x - 0.28, y + h + 0.29],
        [x, y + h + 0.61],
        [x + 0.29, y + h + 0.29],
        [x + r * 0.7, y + h + 0.18],
      ],
      z - 0.078,
      z - 0.05,
      tone.carving,
    );
  }
}

function shield(out, x, y, w, h, z, level) {
  const P = ([a, b]) => [x + w * a, y + h * b];
  const root = [
    [-0.42, 0.8],
    [-0.25, 0.92],
    [-0.19, 0.97],
    [0.19, 0.97],
    [0.25, 0.92],
    [0.42, 0.8],
    [0.4, 0.4],
    [0.28, 0.19],
    [0, 0.07],
    [-0.28, 0.19],
    [-0.4, 0.4],
  ].map(P);
  shape(out, 'stone', root, z - 0.34, z - 0.1, tone.crest);
  const field = [
    [-0.27, 0.7],
    [0.25, 0.7],
    [0.23, 0.46],
    [0.15, 0.32],
    [0, 0.24],
    [-0.16, 0.32],
    [-0.24, 0.46],
  ].map(P);
  shape(out, 'stone', field, z - 0.389, z - 0.33, tone.crestLight);
  for (const d of [-1, 1]) {
    const cloak = [
      [0.25, 0.62],
      [0.39, 0.72],
      [0.49, 0.63],
      [0.62, 0.4],
      [0.55, 0.2],
      [0.33, 0.34],
    ].map(([a, b]) => P([d * a, b]));
    shape(out, 'stone', cloak, z - 0.28, z - 0.045, tone.crest);
    if (level < 2) continue;
    for (let i = 0; i < (level === 3 ? 10 : 5); i++) {
      const t = i / (level === 3 ? 10 : 5),
        angle = (0.31 + t) * Math.PI * 1.14;
      const sx = 0.36 + 0.14 * Math.sin(angle),
        sy = 0.42 + 0.26 * Math.cos(angle);
      const leaf = [
        [sx - 0.04, sy - 0.005],
        [sx + 0.05, sy + 0.06],
        [sx + 0.088, sy + 0.018],
        [sx + 0.008, sy - 0.037],
      ].map(([a, b]) => P([d * a, b]));
      shape(out, 'stone', leaf, z - 0.31 - 0.008 * i, z - 0.26, tone.crestLight);
    }
    line(
      out,
      'stone',
      [...P([d * 0.32, 0.83]), z - 0.35],
      [...P([d * 0.23, 0.21]), z - 0.41],
      0.052,
      tone.carvingDark,
    );
  }
  const [cx, cy] = P([0, 1.01]);
  spindle(
    out,
    'stone',
    cx,
    z - 0.22,
    [
      [cy - 0.14, 0.12],
      [cy - 0.045, 0.4],
      [cy + 0.075, 0.41],
      [cy + 0.15, 0.2],
    ],
    level === 3 ? 11 : 5,
    tone.crest,
  );
  if (level >= 2) {
    box(
      out,
      'stone',
      x - 0.26,
      x + 0.26,
      y + h * 0.48,
      y + h * 0.51,
      z - 0.432,
      z - 0.382,
      tone.carvingDark,
    );
    box(
      out,
      'stone',
      x - 0.025,
      x + 0.025,
      y + h * 0.36,
      y + h * 0.62,
      z - 0.438,
      z - 0.382,
      tone.carvingDark,
    );
  }
}

function facade(out, level) {
  const z = facadeZ,
    count = [5, 7, 11, 16][level];
  const top = plan.mainEave,
    belt = 11.28;
  const ground = plan.ground[plan.facadeEdge];
  draw(
    out,
    'ashlar',
    [
      [edgeLeft, ground.at(-1) - 0.245, z],
      [edgeRight, ground[0] - 0.245, z],
      [edgeRight, belt, z],
      [edgeLeft, belt, z],
    ],
    front,
    tone.ashlar,
  );
  const x0 = edgeLeft + 0.14,
    x1 = edgeRight - 4.0,
    n = 18,
    step = (x1 - x0) / n;
  if (level === 0) panel(out, 'stone', edgeLeft, edgeRight, belt, top, z, tone.edge);
  else {
    panel(out, 'ashlar', edgeLeft, x0, belt, top, z, tone.ashlar);
    panel(out, 'ashlar', x1, edgeRight, belt, top, z, tone.ashlar);
  }
  for (let i = 0; i < n; i++) {
    const a = x0 + i * step,
      x = a + step * (i % 2 === 0 ? 0.59 : 0.41),
      r = step * 0.375,
      y = 11.95;
    const archY = 13.23,
      h = 0.78;
    const opening = [[x - r, y], ...arch(x, r, archY, h, count), [x + r, y]];
    if (level === 0) {
      shape(out, 'glass', [...opening, [x, y]], z - 0.015, z - 0.015, tone.glass);
      continue;
    }
    cutArch(out, 'stone', a, a + step, belt, top, x, r, y, archY, h, z, front, count, tone.edge);
    reveal(out, 'stone', opening, z, z + 0.48, tone.shade);
    shape(
      out,
      'glass',
      [...opening, [x, y]],
      z + 0.479,
      z + 0.479,
      i % 3 === 0 ? tone.glassLite : tone.glass,
    );
    if (level >= 1) {
      archBand(out, 'stone', x, r, archY, h, 0.115, z - 0.044, count, tone.carving);
      box(out, 'stone', a + 0.02, a + step - 0.02, 11.58, 11.72, z - 0.134, z + 0.08, tone.edge);
      box(out, 'stone', a + 0.11, a + step - 0.11, 12.1, 12.18, z - 0.112, z + 0.047, tone.edge);
      const bars = level === 3 ? 8 : level === 2 ? 4 : 2;
      for (let j = 0; j < bars; j++) {
        const px = x + (((j + 0.5) / bars) * 2 - 1) * r;
        panel(out, 'stone', px - 0.031, px + 0.031, 11.71, 12.12, z - 0.095, tone.edge);
      }
      panel(
        out,
        'wood',
        x - 0.037,
        x + 0.037,
        y + 0.02,
        archY + h - 0.06,
        z + 0.465,
        tone.blackWood,
      );
      panel(
        out,
        'wood',
        x - r + 0.02,
        x + r - 0.02,
        archY - 0.015,
        archY + 0.036,
        z + 0.464,
        tone.blackWood,
      );
    }
    if (level >= 2 && i % 2 === 1)
      box(
        out,
        'stone',
        a + step - 0.1,
        a + step + 0.1,
        11.66,
        14.44,
        z - 0.125,
        z - 0.005,
        tone.carving,
      );
  }
  box(
    out,
    'stone',
    edgeLeft - 0.05,
    edgeRight + 0.04,
    belt - 0.13,
    belt + 0.06,
    z - 0.26,
    z + 0.09,
    tone.carving,
  );
  box(
    out,
    'stone',
    edgeLeft - 0.04,
    edgeRight + 0.04,
    top - 0.25,
    top - 0.03,
    z - 0.34,
    z + 0.14,
    tone.carvingDark,
  );
  if (level >= 2) {
    const count = level === 3 ? 56 : 27;
    for (let i = 0; i < count; i++) {
      const x = mix(edgeLeft, edgeRight, (i + 0.5) / count);
      box(
        out,
        'wood',
        x - 0.072,
        x + 0.072,
        top - 0.31,
        top - 0.12,
        z - 0.269,
        z + 0.012,
        tone.wood,
      );
    }
  }
  for (const x of [-15.62, -10.44, -5.16, 5.16, 10.44, 15.62])
    frontWindow(out, x, 1.09, 1.45, 1.8, false, level, count);
  for (const x of [-15.62, -10.44, -5.16, 0, 5.16, 10.44, 15.62])
    frontWindow(out, x, 6.66, 1.45, 2.18, true, level, count);
  const entrance = [[-0.78, 0.18], [0.78, 0.18], ...arch(0, 0.78, 2.15, 0.75, count).reverse()];
  shape(out, 'wood', entrance, z - 0.013, z - 0.013, tone.wood);
  archBand(out, 'stone', 0, 0.78, 2.15, 0.75, 0.16, z - 0.105, count, tone.carving);
  for (const d of [-1, 1])
    box(
      out,
      'stone',
      d * 0.92 - 0.11,
      d * 0.92 + 0.11,
      0.14,
      3.2,
      z - 0.21,
      z + 0.009,
      tone.carving,
    );
  box(out, 'stone', -1.16, 1.16, 3.12, 3.34, z - 0.28, z + 0.009, tone.carving);
  box(out, 'stone', -1.33, 1.33, 0.03, 0.18, z - 0.57, z + 0.025, tone.rear);
  shield(out, 0, 8.96, 2.84, 2.6, z, level);
  box(out, 'stone', -1.12, 1.12, 6.44, 6.64, z - 0.82, z + 0.01, tone.crest);
  panel(out, 'metal', -1.07, 1.07, 7.33, 7.43, z - 0.81, tone.iron);
  if (level >= 1)
    for (let i = 0; i < (level === 3 ? 18 : 8); i++) {
      const x = mix(-1.06, 1.06, (i + 0.5) / (level === 3 ? 18 : 8));
      panel(out, 'metal', x - 0.013, x + 0.013, 6.65, 7.35, z - 0.81, tone.iron);
    }
  if (level >= 2)
    for (const x of [-7.52, 7.52]) {
      const ring = Array.from({ length: level === 3 ? 18 : 10 }, (_, i) => {
        const t = (i / (level === 3 ? 18 : 10)) * Math.PI * 2;
        return [x + Math.sin(t) * 0.52, 9.72 + Math.cos(t) * 0.52];
      });
      shape(out, 'stone', ring, z - 0.067, z - 0.005, tone.carving);
    }
}

function cupola(out, level) {
  const [x, z] = plan.octagonalRoof;
  const count = level === 0 ? 6 : 8;
  spindle(
    out,
    'brick',
    x,
    z,
    [
      [15.4, 3.25],
      [17.84, 3.25],
    ],
    count,
    tone.brick,
  );
  spindle(
    out,
    'stone',
    x,
    z,
    [
      [17.75, 3.27],
      [17.92, 3.37],
      [18.02, 3.34],
    ],
    count,
    tone.carving,
  );
  spindle(
    out,
    'clay',
    x,
    z,
    [
      [18.02, 3.28],
      [19.27, 1.67],
      [20.16, 0.15],
    ],
    count,
    tone.clayDark,
  );
}

function build(out, level) {
  roofs(out);
  shell(out, level);
  facade(out, level);
  cupola(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
