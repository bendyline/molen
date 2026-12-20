/**
 * The Roman Bridge of Córdoba's four browser levels, from its master's own dimensions
 * (cordoba-roman-bridge-model.mjs). The master lays every block on a darker mortar core; here a
 * wall is one surface in the blocks' color, with its masonry as tints of it close up.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { cordobaParts } from '../../../../../../../../packages/worldgen/scripts/cordoba-roman-bridge-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, face } from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_travertine', roughness: 0.92, metallic: 0 },
  paving: { slot: 'wall', graph: 'stone_granite', roughness: 0.8, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.35 },
  marking: {
    slot: 'trim',
    localRef: 'palette:#fffeff',
    name: 'lamp-and-shrine-panels',
    roughness: 0.87,
    metallic: 0,
  },
};

const { arches, archPoint, center, clip, colors, deck, floorAt } = cordobaParts;
const [xmin, xmax] = cordobaParts.ends;
const { stone, pale } = colors;
const granite = [0.72, 0.694, 0.625],
  ivory = [0.82, 0.804, 0.731];
/** Half the width between the faces, and the parapets' inner face. */
const WALL = 4.6,
  INNER = 4.03;
const SHRINE = [3.8, 10.5];
const pierHeights = [4.25, 4.45, 4.8, 5, 5.1, 5.1, 5.2, 4.6, 4.65, 4.5, 4.4, 4.35, 4.15, 4, 3.85];
const details = [
  { arch: 4, deck: 36 },
  { arch: 8, deck: 8, lamps: 24 },
  { arch: 14, deck: 4, lamps: 12, lanes: 3, rings: true, blocks: [4.5, 1.9] },
  { arch: 26, deck: 1.5, lamps: 12, lanes: 6, rings: true, blocks: [1.14, 0.76] },
];
const tint = (color, a, b, share = 0.006) =>
  color.map((value) => value + (((((a * 11 + b * 7) % 17) + 17) % 17) - 8) * share);
/** A point of the bridge: along it, up, and across from its gently bent center line. */
const at = (x, y, z) => [x, y, z + center(x)];
const span = (from, to, step) => {
  const count = Math.max(1, Math.round((to - from) / step));
  return Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
};

/** The spandrel walls: between the arches down to the foot, over them down to the vault. */
function walls(out, level) {
  const { arch: count, blocks } = details[level];
  const stops = [xmin];
  for (const a of arches) {
    const r = a.span / 2 + 0.7;
    for (let i = 0; i <= count; i++) {
      const x = a.x - r * Math.cos((Math.PI * i) / count);
      if (x > stops.at(-1) + 0.01 && x < xmax) stops.push(x);
    }
  }
  stops.push(xmax);
  for (const side of [-1, 1])
    for (let i = 1; i < stops.length; i++) {
      const a = stops[i - 1],
        b = stops[i],
        z = side * WALL;
      const [low, high] = [floorAt(a + 1e-6), floorAt(b - 1e-6)];
      const top = level ? -0.12 : 1.04;
      const wall = [
        [a, low],
        [b, high],
        [b, deck(b) + top],
        [a, deck(a) + top],
      ];
      if (!blocks) {
        face(
          out,
          'stone',
          wall.map(([x, y]) => at(x, y, z)),
          stone,
          [0, 0, side],
        );
        continue;
      }
      const [length, course] = blocks;
      for (let row = Math.floor(Math.min(low, high) / course); row * course < deck(b); row++) {
        const strip = clip(clip(wall, row * course, true), (row + 1) * course, false);
        for (let x = a - ((a + row * 0.5 * length) % length) - length; x < b; x += length) {
          const from = Math.max(a, x),
            to = Math.min(b, x + length);
          if (to - from < 1e-3) continue;
          const cut = clipAcross(clipAcross(strip, from, true), to, false);
          if (cut.length < 3) continue;
          const points = cut.map(([u, y]) => at(u, y, z));
          out.addConvexPolygon(
            'stone',
            'palette:#ffffff',
            side > 0 ? points : points.reverse(),
            [0, 0, side],
            (p) => [p[0], p[1]],
            tint(stone, row, Math.round((x + 200) * 5), 0.01),
          );
        }
      }
    }
  for (const [x, side] of [
    [xmin, -1],
    [xmax, 1],
  ])
    face(
      out,
      'stone',
      [at(x, 0, -WALL), at(x, 0, WALL), at(x, deck(x), WALL), at(x, deck(x), -WALL)],
      stone,
      [side, 0, 0],
    );
}
const clipAcross = (polygon, x, above) =>
  clip(
    polygon.map(([u, v]) => [v, u]),
    x,
    above,
  ).map(([v, u]) => [u, v]);

/** Vaults, with the voussoirs and the thin pale arch over them standing out of the wall. */
function vaults(out, level) {
  const { arch: count, rings } = details[level];
  const lanes = level === 3 ? 5 : 1;
  const soffit = rings ? 0 : level ? 0.35 : 0.7;
  for (const a of arches) {
    // Under the springing the piers' sides go down to the foot, a hand behind the voussoirs.
    for (const side of [-1, 1]) {
      const x = a.x + side * (a.span / 2 + 0.7),
        lip = a.x + side * (a.span / 2 + soffit);
      const across = (u, v, y0, y1) => [
        at(u, y0, -WALL),
        at(v, y1, -WALL),
        at(v, y1, WALL),
        at(u, y0, WALL),
      ];
      face(out, 'stone', across(x, x, 0, a.spring), stone, [-side, 0, 0]);
      if (soffit < 0.7) face(out, 'stone', across(lip, x, a.spring, a.spring), stone, [0, -1, 0]);
    }
    for (let i = 0; i < count; i++) {
      const [t0, t1] = [i / count, (i + 1) / count];
      const point = (t, r, z) => at(...archPoint(a, t, r), z);
      const radial = Math.PI * ((t0 + t1) / 2);
      const inwards = [Math.cos(radial), -Math.sin(radial), 0];
      const reach = rings ? WALL + 0.05 : WALL;
      for (let lane = 0; lane < lanes; lane++) {
        const [z0, z1] = [lane, lane + 1].map((k) => -reach + (2 * reach * k) / lanes);
        face(
          out,
          'stone',
          [
            point(t0, soffit, z0),
            point(t1, soffit, z0),
            point(t1, soffit, z1),
            point(t0, soffit, z1),
          ],
          tint(stone, i, lane),
          inwards,
        );
      }
      for (const side of [-1, 1]) {
        const strip = (r0, r1, z, color) =>
          face(
            out,
            'stone',
            [
              point(t0, r0, side * z),
              point(t1, r0, side * z),
              point(t1, r1, side * z),
              point(t0, r1, side * z),
            ],
            color,
            [0, 0, side],
          );
        if (!rings) {
          // The wall ends over the vault's back; its face closes the ring below.
          if (level) strip(soffit, 0.7, WALL, stone);
          continue;
        }
        strip(0, 0.7, reach, tint(stone, i, side + 2, 0.009));
        strip(0.7, 0.9, WALL + 0.09, pale);
        for (const [r, way] of [
          [0.7, -1],
          [0.9, 1],
        ])
          face(
            out,
            'stone',
            [
              point(t0, r, side * WALL),
              point(t1, r, side * WALL),
              point(t1, r, side * (WALL + 0.09)),
              point(t0, r, side * (WALL + 0.09)),
            ],
            pale,
            inwards.map((value) => -way * value),
          );
      }
    }
  }
}

/** A triangle that looks up, whichever way round its corners are given. */
function triangle(out, [a, b, c], color) {
  const [u, v] = [b, c].map((p) => p.map((value, axis) => value - a[axis]));
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...normal);
  if (length < 1e-6) return;
  const way = normal[1] < 0 ? -1 : 1;
  const corners = way > 0 ? [a, b, c] : [a, c, b];
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    corners,
    normal.map((value) => (way * value) / length),
    corners.map((p) => [p[0], p[2]]),
    color,
  );
}

/** Pointed cutwaters upstream, rounded ones downstream, each on its mapped plan. */
function piers(out, level) {
  const pier = (plan, height, cap) => {
    let outline = plan;
    const keep = [4, 6, 9, 99][level];
    if (outline.length > keep)
      outline = Array.from(
        { length: keep },
        (_, i) => plan[Math.round((i * (plan.length - 1)) / (keep - 1))],
      );
    const cx = plan.reduce((sum, p) => sum + p[0], 0) / plan.length,
      cz = plan.reduce((sum, p) => sum + p[1], 0) / plan.length;
    const ring = (y, k = 1) => outline.map(([x, z]) => [cx + (x - cx) * k, y, cz + (z - cz) * k]);
    const layer = (low, high, color) => {
      // From close by the side towards the bridge shows too, past the end of the arch.
      for (let i = level > 1 ? 0 : 1; i < outline.length; i++) {
        const points = [low.at(i - 1), low[i], high[i], high.at(i - 1)];
        const middle = [0, 2].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / 4);
        const away = [middle[0] - cx, 0.2, middle[1] - cz];
        face(out, 'stone', points, typeof color === 'function' ? color(i) : color, away);
      }
    };
    if (level > 1) {
      layer(ring(0, 1.04), ring(0.6, 1.04), stone);
      layer(ring(0.6, 1.04), ring(0.7), stone);
    }
    const courses = span(level > 1 ? 0.7 : 0, height, [99, 99, 1.5, 0.74][level]);
    for (let row = 1; row < courses.length; row++)
      layer(ring(courses[row - 1]), ring(courses[row]), (i) => tint(stone, row, i, 0.01));
    if (!cap) {
      const top = ring(height);
      for (let i = 2; i < top.length; i++) triangle(out, [top[0], top[i - 1], top[i]], pale);
      return;
    }
    if (level < 2) {
      const eaves = ring(height);
      for (let i = 1; i < eaves.length; i++)
        triangle(out, [eaves[i - 1], eaves[i], [cx, height + cap, cz]], pale);
      return;
    }
    const steps = level === 3 ? 3 : 1;
    for (let row = 0; row < steps; row++)
      layer(
        ring(height + (cap * row) / steps, 1 - (0.94 * row) / steps),
        ring(height + (cap * (row + 1)) / steps, 1 - (0.94 * (row + 1)) / steps),
        pale.map((value) => value - row * 0.012),
      );
  };
  pierHeights.forEach((height, i) => {
    const bastion = i === 7;
    pier(cordobaParts.planSlice(cordobaParts.upstream[i]), height, bastion ? 0 : 2.3);
    pier(
      cordobaParts.planSlice(cordobaParts.downstream[i]),
      bastion ? deck(7.3) : height + 0.15,
      bastion ? 0 : 1.75,
    );
  });
}

/** The granite walk between its parapets; a low string course marks its level outside. */
function walk(out, level) {
  const { deck: step, lanes = 1 } = details[level];
  const stops = [...new Set([...span(xmin, xmax, step), -70, 25, ...SHRINE])].sort((a, b) => a - b);
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1],
      b = stops[i];
    const strip = (slot, [y0, z0], [y1, z1], color, normal) =>
      face(
        out,
        slot,
        [
          at(a, deck(a) + y0, z0),
          at(b, deck(b) + y0, z0),
          at(b, deck(b) + y1, z1),
          at(a, deck(a) + y1, z1),
        ],
        color,
        normal,
      );
    const edge = level ? INNER : WALL - 0.6;
    for (let lane = 0; lane < lanes; lane++)
      strip(
        'paving',
        [0, -edge + (2 * edge * lane) / lanes],
        [0, -edge + (2 * edge * (lane + 1)) / lanes],
        level ? tint(granite, lane, i, 0.004) : granite,
        [0, 1, 0],
      );
    for (const side of [-1, 1]) {
      const out1 = [0, 0, side],
        in1 = [0, 0, -side],
        up = [0, 1, 0];
      const open = side > 0 && a >= SHRINE[0] && b <= SHRINE[1];
      if (!level) {
        strip('stone', [1.04, side * edge], [1.04, side * WALL], pale, up);
        strip('stone', [0, side * edge], [1.04, side * edge], pale, in1);
        continue;
      }
      const top = open ? 0 : level > 1 ? 0.86 : 1.04;
      strip('stone', [-0.12, side * WALL], [top, side * WALL], pale, out1);
      if (open) strip('stone', [0, side * INNER], [0, side * WALL], pale, up);
      else {
        strip('stone', [0, side * INNER], [top, side * INNER], pale, in1);
        if (level === 1) strip('stone', [top, side * INNER], [top, side * WALL], pale, up);
      }
      if (level < 2) continue;
      const bar = (y0, y1, z0, z1) => {
        strip('stone', [y0, side * z1], [y1, side * z1], pale, out1);
        strip('stone', [y1, side * z0], [y1, side * z1], pale, up);
        strip('stone', [y0, side * z0], [y0, side * z1], pale, [0, -1, 0]);
        if (z0 < WALL - 0.2) strip('stone', [y0, side * z0], [y1, side * z0], pale, in1);
      };
      bar(-0.28, -0.11, WALL, WALL + 0.14);
      if (!open) bar(0.86, 1.04, INNER - 0.04, WALL + 0.05);
    }
  }
}

function furniture(out, level) {
  const { lamps } = details[level];
  if (lamps)
    for (let x = -138; x < 141; x += lamps)
      for (const side of [-1, 1]) {
        const y = deck(x),
          z = center(x) + side * 3.82;
        box(
          out,
          'iron',
          [x - 0.1, y, z - 0.15],
          [x + 0.1, y + 0.76, z + 0.15],
          [0.27, 0.28, 0.255],
        );
        if (level < 3) continue;
        box(
          out,
          'marking',
          [x - 0.12, y + 0.1, z - 0.1],
          [x + 0.12, y + 0.68, z + 0.1],
          [0.68, 0.745, 0.69],
        );
      }
  if (level > 1) cordobaParts.shrine(out);
  else {
    const y = deck(7.3);
    box(out, 'stone', [4.22, y - 0.16, 6.57], [10.45, y, 10.24], pale);
    box(out, 'stone', [5.88, y, 7.45], [8.72, y + 3.7, 8.65], pale);
  }
  if (level === 3) {
    cordobaParts.statue(out);
    return;
  }
  // San Rafael on his pedestal, as a figure's outline.
  const x = 7.74,
    z = -2.51,
    y = deck(x);
  const block = (r, d, low, high) =>
    box(out, 'stone', [x - r, y + low, z - d], [x + r, y + high, z + d], ivory);
  if (level === 0) {
    block(0.7, 0.7, 0, 2.4);
    block(0.4, 0.3, 2.4, 5.1);
    return;
  }
  block(1.05, 1.05, 0, 0.24);
  block(0.66, 0.66, 0.24, 1.8);
  block(0.88, 0.88, 1.8, 2.1);
  block(0.5, 0.5, 2.1, 2.61);
  block(0.35, 0.26, 2.61, 4.7);
  block(0.15, 0.16, 4.7, 5.2);
  for (const side of [-1, 1])
    box(
      out,
      'stone',
      [x + side * 0.55 - 0.3, y + 4, z - 0.31],
      [x + side * 0.55 + 0.3, y + 5.2, z - 0.19],
      ivory,
    );
}

function build(out, level) {
  walls(out, level);
  vaults(out, level);
  piers(out, level);
  walk(out, level);
  furniture(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
