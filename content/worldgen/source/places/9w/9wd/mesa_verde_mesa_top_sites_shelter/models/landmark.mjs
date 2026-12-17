import { readFileSync } from 'node:fs';
import {
  areaSign,
  edge,
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  roof: surface('roof', 'metal_standing_seam', 0.64, 0.22),
  siding: surface('wall', 'metal_corrugated', 0.87, 0.13),
  steel: surface('trim', 'metal_painted', 0.67, 0.21),
  wood: surface('trim', 'wood_plain', 0.93),
  paving: surface('foundation', 'concrete_plain', 0.97),
  earth: surface('foundation', 'plaster_lime', 0.99),
  sandstone: surface('foundation', 'stone_sandstone_raw', 0.98),
  glazing: {
    slot: 'window',
    localRef: 'palette:#e6e5d8',
    name: 'mesa-top-sites-polycarbonate',
    baseColorFactor: [0.69, 0.71, 0.65, 0.44],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.51,
    metallic: 0,
  },
};

const {
  axis: [across, along],
  roof: survey,
  rails: archaeologicalRings,
} = JSON.parse(readFileSync(new URL('../shelter-plan.json', import.meta.url), 'utf8'));
const world = ([x, y, z]) => [x * across[0] + z * along[0], y, x * across[1] + z * along[1]];
const target = (out) => ({
  addConvexPolygon: (slot, ref, points, normal, uv, color) =>
    out.addConvexPolygon(slot, ref, points.map(world), world(normal), uv, color),
});
const tones = palette({
  roof: 'eae7d7',
  fascias: 'c3beaa',
  wall: 'c3c2ae',
  ribs: 'b1ad9b',
  lightMetal: 'c3c7c0',
  steel: '656967',
  lightPanel: 'ece8d2',
  glass: 'b1bdb3',
  wood: '8b6850',
  woodDark: '5c4740',
  paving: '7b776d',
  edging: 'ad9d8b',
  earth: 'ad9176',
  darkEarth: '7f5e49',
  silt: 'cbaa8e',
  wallStone: 'c6af91',
  darkStone: 'a39078',
  board: '464d45',
  recess: '443328',
  ash: 'aca69a',
});
const roof = survey.map(([x, z]) => [x, z]);
const to = ([x, z], y) => [x, y, z];
const cyclic = (loop) => loop.map((a, i) => [a, loop[(i + 1) % loop.length]]);
const rect = (l, r, n, s) => [
  [l, n],
  [r, n],
  [r, s],
  [l, s],
];
const deck = 0.27;
const soil = 0.04;
const roofHeight = ([x, z]) => 3.43 + 0.012 * x - 0.046 * z;
function noise(a, b, c) {
  let bits = Math.imul(a + 129, 8191) ^ Math.imul(b + 912, 32887) ^ Math.imul(c + 133, 54907);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
}
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// Generic skylight grid: five evenly spaced columns along the mapped roof length and two rows at
// the quarter points of its width; 1.2 by 0.8 m panels.
const lights = [-11.96, -5.98, 0, 5.98, 11.96].flatMap((x) =>
  [-3.81, 3.81].map((z) => rect(x - 0.6, x + 0.6, z - 0.4, z + 0.4)),
);
function cap(out, slot, loops, height, tone, normal = up) {
  const points = loops.flat(),
    offsets = [];
  let count = 0;
  for (const loop of loops.slice(0, -1)) {
    count += loop.length;
    offsets.push(count);
  }
  const polygons = earcut(points.flat(), offsets);
  for (let i = 0; i < polygons.length; i += 3) {
    const vertices = polygons
      .slice(i, i + 3)
      .map((index) => to(points[index], height(points[index])));
    face(out, slot, vertices, normal, tone);
  }
}

const vectorProduct = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v) => {
  const length = Math.hypot(...v);
  return v.map((x) => x / length);
};
function beam(out, slot, a, b, width, tone, depth = width) {
  const direction = unit(b.map((x, i) => x - a[i]));
  const across = unit(vectorProduct(direction, Math.abs(direction[1]) > 0.97 ? [1, 0, 0] : up));
  const perpendicular = vectorProduct(across, direction);
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const location = (p, [x, y]) =>
    p.map((v, i) => v + x * across[i] * width * 0.5 + y * perpendicular[i] * depth * 0.5);
  for (const [i, [k, j]] of cyclic(corners).entries()) {
    const normal = [perpendicular.map((x) => -x), across, perpendicular, across.map((x) => -x)][i];
    face(out, slot, [location(a, k), location(b, k), location(b, j), location(a, j)], normal, tone);
  }
  face(
    out,
    slot,
    corners.map((c) => location(a, c)),
    direction.map((x) => -x),
    tone,
  );
  face(
    out,
    slot,
    corners.map((c) => location(b, c)),
    direction,
    tone,
  );
}

function roofing(out, tier) {
  cap(out, 'roof', [roof, ...lights], roofHeight, tones.roof);
  if (tier > 0)
    cap(out, 'roof', [roof, ...lights], (p) => roofHeight(p) - 0.095, tones.fascias, [0, -1, 0]);
  for (const [i, loop] of lights.entries()) {
    cap(out, 'glazing', [loop], (p) => roofHeight(p) + 0.024, tones.lightPanel);
    if (tier < 2) continue;
    for (const [a, b] of cyclic(loop)) {
      beam(
        out,
        'roof',
        to(a, roofHeight(a) + 0.042),
        to(b, roofHeight(b) + 0.042),
        0.055,
        i % 2 ? tones.fascias : tones.lightMetal,
      );
    }
  }
  for (const [a, b] of cyclic(roof)) {
    const w = edge(a, b, areaSign(roof));
    face(
      out,
      'siding',
      [
        to(a, roofHeight(a) - 0.18),
        to(b, roofHeight(b) - 0.18),
        to(b, roofHeight(b)),
        to(a, roofHeight(a)),
      ],
      w.normal,
      tones.fascias,
    );
  }
}

function wallPatch(out, w, a, b, low, high, color, tier, index) {
  face(
    out,
    'siding',
    [w.p(a, low(a)), w.p(b, low(b)), w.p(b, high(b)), w.p(a, high(a))],
    w.normal,
    color,
  );
  if (tier > 0)
    face(
      out,
      'siding',
      [
        w.p(a, low(a), -0.075),
        w.p(b, low(b), -0.075),
        w.p(b, high(b), -0.075),
        w.p(a, high(a), -0.075),
      ],
      w.normal.map((x) => -x),
      tones.wall,
    );
  if (tier !== 3) return;
  const ribs = Math.ceil((b - a) / 0.22);
  for (let j = 1; j < ribs; j++) {
    const x = mix(a, b, j / ribs);
    const col = blend(tones.ribs, tones.wall, noise(index, j, 12) * 0.39);
    face(
      out,
      'siding',
      [
        w.p(x - 0.015, low(x), 0.003),
        w.p(x + 0.015, low(x), 0.003),
        w.p(x + 0.015, high(x), 0.003),
        w.p(x - 0.015, high(x), 0.003),
      ],
      w.normal,
      col,
    );
  }
}

function shell(out, tier) {
  for (const [i, [a, b]] of cyclic(roof).entries()) {
    const w = edge(a, b, areaSign(roof));
    const point = (x) => [mix(a[0], b[0], x / w.length), mix(a[1], b[1], x / w.length)];
    const upper = (x) => roofHeight(point(x)) - 0.1;
    const lower = (x) => mix(survey[i][2], survey[(i + 1) % survey.length][2], x / w.length) - 0.24;
    const portal =
      i === 1 ? [[0.19, w.length - 0.19, true]] : i === 9 ? [[0.255, w.length - 0.255, true]] : [];
    const frames = portal;
    let cursor = 0;
    for (const [x, y, door] of [...frames, [w.length, w.length, false]]) {
      if (x - cursor > 0.005) wallPatch(out, w, cursor, x, lower, upper, tones.wall, tier, i);
      cursor = y;
      if (y - x < 0.005) continue;
      const sill = door ? deck : 0.82,
        head = door ? 2.48 : 2.62;
      wallPatch(out, w, x, y, () => head, upper, tones.wall, tier, i);
      if (door) {
        const grade = lower((x + y) * 0.5) + 0.24;
        face(
          out,
          'paving',
          [
            w.p(x + 0.03, deck),
            w.p(y - 0.03, deck),
            w.p(y - 0.03, grade, 0.6),
            w.p(x + 0.03, grade, 0.6),
          ],
          up,
          tones.edging,
        );
      } else {
        wallPatch(out, w, x, y, lower, () => sill, tones.wall, tier, i);
        face(
          out,
          'glazing',
          [w.p(x, sill, -0.044), w.p(y, sill, -0.044), w.p(y, head, -0.044), w.p(x, head, -0.044)],
          w.normal,
          tones.glass,
        );
      }
      if (tier > 1) {
        beam(out, 'steel', w.p(x, sill), w.p(x, head), 0.066, tones.ribs);
        beam(out, 'steel', w.p(y, sill), w.p(y, head), 0.066, tones.ribs);
        beam(out, 'steel', w.p(x, head), w.p(y, head), 0.065, tones.ribs);
        if (!door) beam(out, 'steel', w.p(x, sill), w.p(y, sill), 0.077, tones.ribs);
      }
    }
    if (tier > 1)
      beam(
        out,
        'steel',
        to(a, roofHeight(a) - 0.21),
        to(b, roofHeight(b) - 0.21),
        0.1,
        tones.fascias,
      );
  }
}

function rubble(out, [x, z], y, r, seed) {
  const pt = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3,
      s = r * (0.78 + 0.32 * noise(seed, i, 3));
    return [x + Math.cos(a) * s, z + Math.sin(a) * s * 0.66];
  });
  const tone = blend(tones.darkStone, tones.wallStone, noise(seed, 17, 36) * 0.8);
  const crown = [x + r * 0.04, y + r * 0.42, z + r * 0.12];
  for (const [a, b] of cyclic(pt)) face(out, 'sandstone', [to(a, y), to(b, y), crown], up, tone);
}

const centerOf = (ring) =>
  ring.reduce(([x, z], p) => [x + p[0] / ring.length, z + p[1] / ring.length], [0, 0]);
const trace = (r, c, k) => r.map(([x, z]) => [mix(c[0], x, k), mix(c[1], z, k)]);

function groundBanks(out, outer, inner, high, low, shade) {
  const center = centerOf(inner);
  for (const [i, [a, b]] of cyclic(outer).entries()) {
    const c = inner[i],
      d = inner[(i + 1) % inner.length];
    const normal = [center[0] - (a[0] + b[0]) * 0.5, 0.1, center[1] - (a[1] + b[1]) * 0.5];
    const tint = blend(shade, tones.silt, noise(i, 89, 36) * 0.24);
    face(out, 'earth', [to(a, high), to(b, high), to(d, low)], normal, tint);
    face(out, 'earth', [to(a, high), to(d, low), to(c, low)], normal, tint);
  }
}

function sector(out, slot, center, inner, outer, from, toAngle, y0, y1, color) {
  const p = (r, a, y) => [center[0] + Math.cos(a) * r, y, center[1] + Math.sin(a) * r];
  const a = p(inner, from, y0),
    b = p(inner, toAngle, y0),
    c = p(inner, toAngle, y1),
    d = p(inner, from, y1);
  const A = p(outer, from, y0),
    B = p(outer, toAngle, y0),
    C = p(outer, toAngle, y1),
    D = p(outer, from, y1);
  const mid = (from + toAngle) * 0.5;
  const normal = [Math.cos(mid), 0, Math.sin(mid)];
  face(
    out,
    slot,
    [a, b, c, d],
    normal.map((v) => -v),
    color,
  );
  face(out, slot, [A, B, C, D], normal, color);
  face(out, slot, [d, c, C, D], up, color);
  face(out, slot, [a, A, D, d], [Math.sin(from), 0, -Math.cos(from)], color);
  face(out, slot, [b, B, C, c], [-Math.sin(toAngle), 0, Math.cos(toAngle)], color);
}

function masonry(out, center, r, width, low, high, tier, seed, opening) {
  const courses =
    tier === 3 ? Math.ceil((high - low) / 0.131) : tier === 2 ? Math.ceil((high - low) / 0.212) : 2;
  const count =
    tier === 3
      ? Math.ceil((2 * Math.PI * r) / 0.26)
      : tier === 2
        ? Math.ceil((2 * Math.PI * r) / 0.43)
        : 24;
  const h = (high - low) / courses;
  for (let j = 0; j < courses; j++) {
    const y = low + h * j;
    for (let i = 0; i < count; i++) {
      const step = (2 * Math.PI) / count;
      const a = (i + (j % 2) * 0.5 + (noise(i, j, 17) - 0.5) * 0.26) * step;
      const n = noise(i, j, seed);
      const b = (i + 1 + (j % 2) * 0.5 + (noise((i + 1) % count, j, 17) - 0.5) * 0.26) * step;
      if (opening && j < Math.ceil(courses * 0.63) && (a + b) * 0.5 > 1.43 && (a + b) * 0.5 < 1.67)
        continue;
      sector(
        out,
        'sandstone',
        center,
        r + (n - 0.5) * 0.065,
        r + width,
        a + 0.0028,
        b - 0.0035,
        y + 0.0025,
        y + h - 0.0045 - (j === courses - 1 ? n * 0.032 : n * 0.003),
        blend(tones.darkStone, tones.wallStone, 0.22 + 0.7 * n),
      );
    }
  }
}

function apertureRail(out, rings, tier) {
  if (tier === 0) return;
  const n = tier === 3 ? 8 : 2;
  for (const [i, ring] of rings.entries()) {
    const sign = areaSign(ring);
    for (const [k, [a, b]] of cyclic(ring).entries()) {
      const w = edge(a, b, sign);
      const onFront = a[1] < -7.4 && b[1] < -7.4;
      if (onFront) continue;
      face(
        out,
        'paving',
        [to(a, soil), to(b, soil), to(b, deck), to(a, deck)],
        w.normal.map((v) => -v),
        tones.edging,
      );
      for (const h of [deck + 0.47, deck + 0.98])
        beam(out, 'steel', to(a, h), to(b, h), 0.038, tones.steel);
      const nPosts = Math.max(1, Math.round(w.length / 1.66));
      for (let j = 0; j < nPosts; j++) {
        const u = (w.length * j) / nPosts;
        beam(out, 'steel', w.p(u, deck), w.p(u, deck + 0.98), 0.039, tones.steel);
        if (tier > 1)
          for (let k = 1; k <= n; k++) {
            const p = (w.length * (j + k / (n + 1))) / nPosts;
            beam(out, 'steel', w.p(p, deck + 0.05), w.p(p, deck + 0.46), 0.0085, tones.steel);
          }
      }
      if (tier === 3)
        for (const h of [0.095, 0.17, 0.245, 0.32, 0.395])
          beam(out, 'steel', to(a, deck + h), to(b, deck + h), 0.009, tones.steel);
      if (i === 2 && k === 2)
        face(
          out,
          'steel',
          [
            w.p(0.1, deck + 0.49),
            w.p(0.65, deck + 0.49),
            w.p(0.65, deck + 0.84, 0.17),
            w.p(0.1, deck + 0.84, 0.17),
          ],
          up,
          tones.board,
        );
    }
  }
}

function archaeologicalExhibits(out, tier) {
  const rings = archaeologicalRings.map((ring) => trace(ring, centerOf(ring), 0.984));
  cap(out, 'paving', [roof, ...rings], () => deck, tones.paving);
  for (const [index, ring] of rings.entries()) {
    const c = centerOf(ring);
    if (index === 2) {
      const main = [-8.22, -0.19];
      const n = tier === 3 ? 69 : tier === 2 ? 42 : 24;
      const circle = (r, variation) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i * 2 * Math.PI) / n,
            radius = r + variation * (noise(i, 23, 9) - 0.5);
          return [main[0] + radius * Math.cos(a), main[1] + radius * Math.sin(a)];
        });
      const original = circle(2.84, 0.11);
      const bench = circle(2.4, 0.05);
      const front = circle(1.928, 0);
      const lowerY = -1.77,
        ledgeY = -0.97;
      cap(out, 'earth', [ring, original], () => soil, tones.earth);
      groundBanks(out, original, bench, soil, ledgeY, tones.darkEarth);
      cap(out, 'paving', [bench, front], () => ledgeY, tones.edging);
      cap(out, 'earth', [circle(1.987, 0)], () => lowerY, tones.ash);
      const masonryBacking = circle(1.969, 0);
      groundBanks(out, masonryBacking, masonryBacking, ledgeY, lowerY, tones.darkEarth);
      const darkPocket = [main[0] - 0.025, main[1] + 2.13];
      const screen = rect(-0.14, 0.14, -0.04, 0.01).map(([x, z]) => [
        x + darkPocket[0],
        z + darkPocket[1],
      ]);
      face(
        out,
        'earth',
        [
          to(screen[0], lowerY - 0.02),
          to(screen[1], lowerY - 0.02),
          to(screen[1], ledgeY - 0.28),
          to(screen[0], ledgeY - 0.28),
        ],
        [0, 0, -1],
        tones.recess,
      );
      masonry(out, main, 1.91, 0.14, lowerY, ledgeY + 0.025, tier, 77, true);
      if (tier > 0)
        for (let i = 0; i < 8; i++) {
          const angle = (i * 2 * Math.PI) / 8 + 0.17;
          for (let k = 0; k < (tier === 3 ? 4 : 2); k++) {
            const h = tier === 3 ? 0.113 : 0.226;
            sector(
              out,
              'sandstone',
              main,
              2.13 + (k % 2) * 0.017,
              2.38,
              angle - 0.052,
              angle + 0.056,
              ledgeY + k * h,
              ledgeY + (k + 1) * h - 0.011,
              blend(tones.wallStone, tones.darkStone, 0.22 + noise(k, i, 4) * 0.34),
            );
          }
        }
      if (tier > 1) {
        const hearth = rect(main[0] - 0.25, main[0] + 0.25, main[1] - 0.15, main[1] + 0.35);
        cap(out, 'paving', [hearth], () => lowerY + 0.013, tones.edging);
      }
      continue;
    }
    const excavation =
      tier > 1
        ? ring.flatMap(([x, z], i) => {
            const [u, v] = ring[(i + 1) % ring.length];
            return [
              [x, z],
              [
                mix(x, u, 0.47) + (noise(i, index, 43) - 0.5) * 0.31,
                mix(z, v, 0.47) + (noise(i, index, 26) - 0.5) * 0.31,
              ],
            ];
          })
        : ring;
    const outer = trace(excavation, c, 0.91),
      base = trace(excavation, c, 0.75);
    const height = index === 0 ? -1.16 : -0.71;
    cap(out, 'earth', [ring, outer], () => soil, tones.earth);
    groundBanks(out, outer, base, soil, height, tones.earth);
    const masonryCenter = index === 1 ? [10.32, -0.2] : c;
    cap(out, 'earth', [base], () => height, tones.silt);
    if (index === 1) {
      masonry(out, masonryCenter, 1.67, 0.38, height, soil + 0.27, tier, 24, false);
      if (tier > 1)
        for (let j = 0; j < 9; j++) {
          const a = (j * 2 * Math.PI) / 9;
          rubble(
            out,
            [masonryCenter[0] + Math.cos(a) * 1.25, masonryCenter[1] + Math.sin(a) * 1.24],
            height,
            0.115 + 0.12 * noise(j, 23, 7),
            81 + j,
          );
        }
    } else if (tier > 1) {
      for (let j = 0; j < 10; j++) {
        const z = -5.4 + j * 0.45;
        rubble(out, [1.97 - 0.038 * j, z], height, 0.12 + 0.095 * noise(j, 7, 11), 129 + j);
      }
    }
  }
  apertureRail(out, rings, tier);
}

function timber(out, tier) {
  for (let i = 0; i < 13; i++) {
    const x = -13.55 + i * 2.26;
    const a = [x, -7.43],
      b = [x, 7.41];
    const high = (p) => roofHeight(p) - 0.185;
    beam(out, 'wood', to(a, high(a)), to(b, high(b)), 0.12, tones.woodDark, 0.265);
    if (tier === 3 && i % 2 === 0) {
      const floor = [x, high([x, 0]) - 0.61, 0];
      beam(out, 'steel', to(a, high(a) - 0.23), floor, 0.027, tones.lightMetal);
      beam(out, 'steel', floor, to(b, high(b) - 0.22), 0.026, tones.lightMetal);
      beam(out, 'steel', floor, [x, floor[1] + 0.51, 0], 0.063, tones.lightMetal);
    }
  }
}
function make(out, tier) {
  const g = target(out);
  roofing(g, tier);
  shell(g, tier);
  if (tier === 0) cap(g, 'paving', [roof], () => deck, tones.paving);
  else archaeologicalExhibits(g, tier);
  if (tier >= 2) timber(g, tier);
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildStreet = (out) => make(out, 2);
export const buildCloseup = (out) => make(out, 3);
export const buildMaster = buildCloseup;
