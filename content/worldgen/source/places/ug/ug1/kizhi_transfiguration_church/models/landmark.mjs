import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  logs: { slot: 'wall', graph: 'wood_log', roughness: 0.93 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  shingle: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.89 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.95 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.68 },
};

const pine = rgb('977b5e');
const oldPine = rgb('856f59');
const endGrain = rgb('aa8d70');
const trim = rgb('bdad92');
const aspen = rgb('bcbdb5');
const lowerAspen = rgb('a8ada8');
const foundation = rgb('87847d');
const dark = rgb('3b3229');
const iron = rgb('716e60');
const axis = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
const center = [0.7, -0.06];

function rectangle(x0, x1, z0, z1) {
  return outwardRing([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
}

function frame(origin, direction) {
  const [dx, dz] = direction;
  return (distance, y, offset = 0) => [
    origin[0] + dx * distance - dz * offset,
    y,
    origin[1] + dz * distance + dx * offset,
  ];
}

function octagon(x, z, width, depth) {
  const half = Math.tan(Math.PI / 8);
  return outwardRing(
    [
      [-half, -1],
      [half, -1],
      [1, -half],
      [1, half],
      [half, 1],
      [-half, 1],
      [-1, half],
      [-1, -half],
    ].map(([u, v]) => [x + width * u, z + depth * v]),
  );
}

function wingPlan(direction, from, to, halfWidth) {
  const p = frame(center, direction);
  return outwardRing(
    [p(from, 0, -halfWidth), p(to, 0, -halfWidth), p(to, 0, halfWidth), p(from, 0, halfWidth)].map(
      ([x, , z]) => [x, z],
    ),
  );
}

function timberVolume(out, ring, bottom, top, tone, level, windows = []) {
  extrude(out, 'logs', ring, bottom, top, tone);
  if (level < 2) return;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    const endWidth = level === 3 ? 0.32 : 0.21;
    for (
      let y = bottom + 0.17, course = 0;
      y < top - 0.18;
      y += level === 3 ? 0.31 : 0.92, course++
    ) {
      if (course % 2 === 0)
        fbox(out, 'wood', F, -0.08, endWidth, y, y + 0.19, 0.026, 0.17, endGrain);
      else
        fbox(
          out,
          'wood',
          F,
          F.length - endWidth,
          F.length + 0.08,
          y,
          y + 0.19,
          0.026,
          0.17,
          endGrain,
        );
    }
    if (!windows.includes(i) || F.length < 2.1) continue;
    const u = F.length / 2;
    const h = bottom + 2.4;
    fbox(out, 'wood', F, u - 0.41, u + 0.41, h, h + 1.24, 0.01, 0.038, dark);
    for (const edge of [u - 0.45, u + 0.45])
      fbox(out, 'wood', F, edge - 0.085, edge + 0.085, h - 0.1, h + 1.34, 0.039, 0.16, trim);
    for (const y of [h - 0.04, h + 0.59, h + 1.26])
      fbox(out, 'wood', F, u - 0.55, u + 0.55, y - 0.045, y + 0.055, 0.04, 0.19, trim);
  }
}

// The aspen-covered bochka has a concave lower shoulder and a pointed ridge.
function bochka(out, p, a, b, base, width, height, level) {
  const sides =
    level === 0
      ? [
          [1, 0],
          [0, 1],
        ]
      : level === 1
        ? [
            [1, 0],
            [0.75, 0.32],
            [0.69, 0.63],
            [0, 1],
          ]
        : [
            [1, 0],
            [0.8, 0.11],
            [0.67, 0.28],
            [0.7, 0.46],
            [0.78, 0.59],
            [0.63, 0.75],
            [0.27, 0.91],
            [0, 1],
          ];
  const profile = [...sides.map(([u, y]) => [-u, y]), ...sides.slice(0, -1).reverse()];
  const point = (distance, i) => p(distance, base + height * profile[i][1], width * profile[i][0]);
  for (let i = 1; i < profile.length; i++) {
    quad4(out, 'shingle', point(a, i - 1), point(a, i), point(b, i), point(b, i - 1), aspen);
    if (level === 3)
      beam(out, 'wood', point(b + 0.032, i - 1), point(b + 0.032, i), 0.1, 0.13, trim);
    if (level === 2) {
      const a = point(b + 0.045, i - 1);
      const c = point(b + 0.045, i);
      quad4(out, 'wood', [a[0], a[1] - 0.135, a[2]], a, c, [c[0], c[1] - 0.135, c[2]], trim);
    }
  }
  for (let i = 1; i < sides.length; i++) {
    const low = sides[i - 1];
    const high = sides[i];
    const left = p(b - 0.035, base + height * low[1], -width * low[0]);
    const right = p(b - 0.035, base + height * low[1], width * low[0]);
    const crown = p(b - 0.035, base + height * high[1], -width * high[0]);
    if (high[0] === 0) tri(out, 'logs', left, crown, right, oldPine);
    else
      quad4(
        out,
        'logs',
        left,
        crown,
        p(b - 0.035, base + height * high[1], width * high[0]),
        right,
        oldPine,
      );
  }
}

function crossFinial(out, x, y, z, size, level) {
  const h = size;
  const w = size * 0.047;
  beam(out, 'iron', [x, y, z], [x, y + h, z], w, w, iron);
  beam(out, 'iron', [x - 0.24 * h, y + h * 0.68, z], [x + 0.24 * h, y + h * 0.68, z], w, w, iron);
  if (level < 2) return;
  beam(out, 'iron', [x - 0.12 * h, y + h * 0.85, z], [x + 0.12 * h, y + h * 0.85, z], w, w, iron);
  beam(out, 'iron', [x - 0.17 * h, y + h * 0.35, z], [x + 0.17 * h, y + h * 0.46, z], w, w, iron);
}

function cupola(out, x, z, y, radius, height, level, summit = false) {
  const sides = level === 0 ? (summit ? 6 : 4) : [0, 8, 14, 26][level];
  const profile =
    level === 0
      ? [
          [0, 0.37],
          [0.36, 1],
          [0.6, 0.87],
        ]
      : level === 1
        ? [
            [0, 0.39],
            [0.22, 0.59],
            [0.38, 1],
            [0.58, 0.86],
            [0.8, 0.33],
          ]
        : [
            [0, 0.4],
            [0.15, 0.42],
            [0.25, 0.67],
            [0.35, 0.96],
            [0.44, 1],
            [0.53, 0.92],
            [0.65, 0.64],
            [0.78, 0.32],
            [0.91, 0.12],
          ];
  const profileRing = ([h, r]) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = (-i * 2 * Math.PI) / sides - Math.PI / 4;
      return [x + Math.cos(angle) * r * radius, y + h * height, z + Math.sin(angle) * r * radius];
    });
  const rings = profile.map(profileRing);
  if (level > 0)
    loft(out, 'shingle', [profileRing([-0.37, summit ? 0.54 : 0.49]), rings[0]], aspen, {
      cap: false,
    });
  if (level < 2) loft(out, 'shingle', rings, aspen, { cap: false });
  else {
    let along = 0;
    for (let band = 1; band < rings.length; band++) {
      const a = rings[band - 1];
      const b = rings[band];
      const next = along + Math.hypot(b[0][0] - a[0][0], b[0][1] - a[0][1], b[0][2] - a[0][2]);
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        const points = [a[i], a[j], b[j], b[i]];
        const span = (2 * Math.PI * radius) / sides;
        out.addQuad(
          'shingle',
          'metric:uv',
          points,
          normalFor(points[0], points[1], points[2]),
          [
            [i * span, along],
            [(i + 1) * span, along],
            [(i + 1) * span, next],
            [i * span, next],
          ],
          band === 1 ? lowerAspen : aspen,
        );
      }
      along = next;
    }
  }
  const tip = [x, y + height, z];
  const crown = rings.at(-1);
  for (let i = 0; i < sides; i++) tri(out, 'shingle', crown[i], crown[(i + 1) % sides], tip, aspen);
  if (level > 0 || summit)
    crossFinial(out, x, y + height - 0.035, z, summit ? 1.45 : height * 0.26, level);
}

function stairPair(out, level) {
  extrude(out, 'stone', rectangle(-12.324, -7.21, -4.96, 4.99), -1.0, 1.7, foundation);
  const porch = rectangle(-12.27, -6.96, -4.81, 4.91);
  timberVolume(out, porch, 1.7, 6.55, pine, level, [1, 3]);
  if (level > 0) {
    for (const [i, a] of porch.entries()) {
      const F = wallFace(a, porch[(i + 1) % porch.length]);
      if (Math.abs(F.normal[1]) < 0.9) continue;
      const u = F.length / 2;
      fbox(out, 'wood', F, u - 0.59, u + 0.59, 1.72, 4.02, 0.028, 0.092, dark);
      fbox(out, 'wood', F, u - 0.73, u + 0.73, 3.99, 4.17, 0.036, 0.153, trim);
      if (level < 2) continue;
      for (const edge of [u - 0.64, u + 0.64])
        fbox(out, 'wood', F, edge - 0.077, edge + 0.077, 1.72, 4.16, 0.035, 0.151, trim);
    }
  }
  gableRoof(out, 'shingle', [-12.0, 0.03], [-6.6, 0.03], 9.65, 6.55, 9.42, lowerAspen, {
    overhang: 0.3,
    endSlot: 'logs',
    endColor: pine,
  });
  for (const side of [-1, 1]) {
    const count = [2, 5, 9, 13][level];
    const x0 = -12.25,
      x1 = -8.33;
    for (let i = 0; i < count; i++) {
      const z0 = side * (4.76 + (3.63 * i) / count);
      const z1 = side * (4.76 + (3.63 * (i + 1)) / count);
      extrude(
        out,
        'wood',
        rectangle(x0, x1, Math.min(z0, z1), Math.max(z0, z1)),
        -0.18,
        1.74 * (1 - i / count),
        i % 2 === 0 ? pine : oldPine,
      );
    }
    if (level < 2) continue;
    for (const x of [x0, x1]) {
      beam(out, 'wood', [x, 2.8, 4.82 * side], [x, 1.05, 8.35 * side], 0.16, 0.2, trim);
      for (const t of [0, 1 / 3, 2 / 3, 1]) {
        const z = side * (4.82 + 3.53 * t);
        const y = 1.78 * (1 - t);
        beam(out, 'wood', [x, y, z], [x, y + 1.02, z], 0.17, 0.17, oldPine);
      }
    }
  }
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  const lower = octagon(...center, 7.4, 7.32);
  const middle = octagon(...center, 5.38, 5.23);
  const upper = octagon(...center, 3.07, 3.08);
  extrude(out, 'stone', lower, -2.18, 0.43, foundation);
  timberVolume(out, lower, 0.42, 16.9, oldPine, level, [1, 3, 5, 7]);
  loft(
    out,
    'shingle',
    [lower.map(([x, z]) => [x * 1.015, 16.89, z * 1.015]), middle.map(([x, z]) => [x, 19.82, z])],
    aspen,
    { cap: false },
  );
  timberVolume(out, middle, 19.79, 23.75, pine, level, [0, 2, 4, 6]);
  loft(
    out,
    'shingle',
    [middle.map(([x, z]) => [x * 1.055, 23.74, z * 1.055]), upper.map(([x, z]) => [x, 26.52, z])],
    aspen,
    { cap: false },
  );
  timberVolume(out, upper, 26.5, 29.69, oldPine, level);
  for (const [i, direction] of axis.entries()) {
    const p = frame(center, direction);
    const outer = [10.9, 12.94, 8.64, 12.92][i];
    const w = [4.92, 4.43, 4.88, 4.55][i];
    if (i !== 2)
      extrude(out, 'stone', wingPlan(direction, 4.98, outer - 0.03, w), -2.05, 0.45, foundation);
    timberVolume(
      out,
      wingPlan(direction, 4.65, outer, w),
      i === 2 ? 1.6 : 0.39,
      8.4,
      pine,
      level,
      [0, 1, 3],
    );
    bochka(out, p, 4.63, outer + 0.1, 8.27, w + 0.22, 3.16, level);
    const lowDome = p(outer - 2.03, 11.04);
    cupola(out, lowDome[0], lowDome[2], lowDome[1], 1.73, 2.72, level);
    timberVolume(out, wingPlan(direction, 4.03, 8.13, 3.75), 8.44, 12.62, oldPine, level);
    bochka(out, p, 4.02, 8.95, 12.55, 4.02, 3.04, level);
    const stepDome = p(7.85, 15.34);
    cupola(out, stepDome[0], stepDome[2], stepDome[1], 1.79, 2.99, level);
    for (const offset of [-2.72, 2.72]) {
      const [ox, , oz] = p(0, 0, offset);
      const sub = frame([ox, oz], direction);
      bochka(out, sub, 4.65, 7.03, 17.25, 1.9, 2.15, level);
      const d = sub(6.13, 19.28);
      cupola(out, d[0], d[2], d[1], 1.68, 2.92, level);
    }
    const diag = Math.PI * (i / 2 + 0.25);
    const dx = Math.cos(diag),
      dz = Math.sin(diag);
    const top = frame(center, [dx, dz]);
    bochka(out, top, 6.02, 8.4, 10.82, 1.59, 2.75, level);
    bochka(out, top, 2.05, 5.02, 23.68, 1.79, 2.12, level);
    const d = top(4.31, 25.68);
    cupola(out, d[0], d[2], d[1], 1.57, 3.3, level);
  }
  const eastApse = outwardRing([
    [8.93, -4.8],
    [11.14, -4.8],
    [12.26, -3.1],
    [12.05, 2.99],
    [11.02, 4.99],
    [8.93, 4.99],
  ]);
  extrude(out, 'stone', eastApse, -2.06, 0.45, foundation);
  timberVolume(out, eastApse, 0.4, 6.45, pine, level, [1, 3, 4]);
  bochka(out, frame(center, [1, 0]), 8.3, 11.45, 6.32, 4.97, 2.8, level);
  cupola(out, 11.12, 0.02, 8.94, 0.86, 1.92, level);
  stairPair(out, level);
  cupola(out, center[0], center[1], 29.55, 3.35, 6.035, level, true);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
