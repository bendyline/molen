import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  mix,
  palette,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outwardRing } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../shelter-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  granite: surface('wall', 'stone_granite', 0.96),
  dressing: surface('trim', 'stone_granite', 0.91),
  paving: surface('roof', 'stone_limestone_weathered', 0.98),
  clay: surface('roof', 'tile_ceramic', 0.96),
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.64,
    metallic: 0,
    name: 'Muted historic glazing',
  },
  amber: surface('window', 'window_grid_gold', 0.86),
  wood: surface('door', 'wood_vertical', 0.95),
  metal: surface('trim', 'metal_bronze_cast', 0.86, 0.39),
};

// The stone, roof paving and tile are what the photographs show, divided by the mean of the shared
// material each is drawn in (material-means.ts): undivided, the graph's own tone darkened them again
// and the cathedral stood dark brown over the white town.
const c = palette({
  granite: 'b8aa91',
  warm: 'cdb48c',
  weather: 'a0937d',
  cut: 'd7c4a4',
  streak: 'a4a29a',
  paving: 'caad9a',
  clay: 'c58861',
  slate: '7d817b',
  glass: '4c4e46',
  amber: '8b7755',
  bark: '47382d',
  bronze: '5b5f4e',
  inner: '8b795e',
});

const [U, V] = plan.axis;
const [L0, L1, Lfront] = plan.front.left;
const [R0, R1, Rfront] = plan.front.right;
const [GL, GR, Gz] = plan.front.gateway;
const C = (GL + GR) / 2;
const base = plan.front.threshold;
const P = (x, y, z) => [U[0] * x + V[0] * z, base + y, U[1] * x + V[1] * z];
const projected = (x, z) => [U[0] * x + V[0] * z, U[1] * x + V[1] * z];
const normal = (x, y, z) => [U[0] * x + V[0] * z, y, U[1] * x + V[1] * z];
const blend = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const grain = (i, j, k) =>
  ((43 * (i + 17) ** 2 + 57 * (j + 17) ** 2 + 101 * (k + 7) ** 2 + 31 * i) % 701) / 700;
const sq = (a, b, v, w) => [
  [a, v],
  [b, v],
  [b, w],
  [a, w],
];
const poly = (out, slot, rim, n, color) =>
  face(
    out,
    slot,
    rim.map((p) => P(...p)),
    n,
    color,
  );
const stroke = (out, slot, a, b, w, color) => beam(out, slot, P(...a), P(...b), w, w, color);

function prism(out, slot, ring, y0, y1, color) {
  if (y1 - y0 < 0.008) return;
  const pts = outwardRing(ring.map(([x, z]) => projected(x, z)));
  loft(
    out,
    slot,
    [y0, y1].map((y) => pts.map(([a, b]) => [a, base + y, b])),
    color,
    { cap: false },
  );
  const caps = earcut(ring.flat());
  for (let i = 0; i < caps.length; i += 3) {
    const v = caps.slice(i, i + 3);
    for (const [y, n] of [
      [y0, [0, -1, 0]],
      [y1, up],
    ]) {
      poly(
        out,
        slot,
        v.map((k) => [ring[k][0], y, ring[k][1]]),
        n,
        color,
      );
    }
  }
}
function box(out, slot, a, b, yl, yh, v, w, color) {
  if (b - a > 0.008 && w - v > 0.008) prism(out, slot, sq(a, b, v, w), yl, yh, color);
}
function sectionRoof(out, slot, ring, edgeY, head, color) {
  // A low roof follows the exact irregular choir outline.
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    poly(out, slot, [[x, edgeY, z], [a, edgeY, b], head], up, color);
  }
}
function desk(out, slot, x0, x1, y, z0, z1, color) {
  poly(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    up,
    color,
  );
}

function wallFrame(origin, along, outward) {
  const [x, z] = origin,
    [u, v] = along,
    [a, b] = outward;
  return {
    p: (t, y, inset = 0) => [x + t * u - inset * a, y, z + t * v - inset * b],
    n: normal(a, 0, b),
    tangent: normal(u, 0, v),
  };
}
function panel(out, f, slot, a, b, l, h, tint, inset = 0) {
  if (b - a < 0.006 || h - l < 0.006) return;
  const p = f.p;
  poly(out, slot, [p(a, l, inset), p(b, l, inset), p(b, h, inset), p(a, h, inset)], f.n, tint);
}
function archPath(cx, r, s, h, n, pointed) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = -1 + (2 * i) / n,
      d = pointed ? (Math.abs(u) + 0.53) / 1.53 : u;
    return [cx + r * u, s + (h * Math.sqrt(Math.max(0, 1 - d * d))) / (pointed ? 0.93806 : 1)];
  });
}

function arch(
  out,
  f,
  slot,
  cx,
  r,
  baseY,
  s,
  h,
  weight,
  level,
  { inset = 0, reveal = 0, pointed = true, tone = c.cut } = {},
) {
  const count = [6, 8, 12, 20][level];
  const path = archPath(cx, r, s, h, count, pointed);
  const rim = archPath(cx, r + weight, s, h + weight, count, pointed);
  const p = f.p;
  for (let i = 0; i < count; i++) {
    poly(
      out,
      slot,
      [
        p(...path[i], inset),
        p(...path[i + 1], inset),
        p(...rim[i + 1], inset),
        p(...rim[i], inset),
      ],
      f.n,
      level < 2 ? tone : blend(tone, c.warm, 0.17 * grain(i, count, 1)),
    );
    if (reveal > 0) {
      const dx = path[i + 1][0] - path[i][0];
      const dy = path[i + 1][1] - path[i][1];
      poly(
        out,
        slot,
        [
          p(...path[i], inset),
          p(...path[i + 1], inset),
          p(...path[i + 1], inset + reveal),
          p(...path[i], inset + reveal),
        ],
        [dy * f.tangent[0], -dx, dy * f.tangent[2]],
        c.inner,
      );
    }
  }
  for (const side of [-1, 1]) {
    const a = cx + side * r,
      b = cx + side * (r + weight);
    panel(out, f, slot, Math.min(a, b), Math.max(a, b), baseY, s, tone, inset);
    if (reveal > 0) {
      poly(
        out,
        slot,
        [p(a, baseY, inset), p(a, s, inset), p(a, s, inset + reveal), p(a, baseY, inset + reveal)],
        f.tangent.map((axis) => -side * axis),
        c.inner,
      );
    }
  }
}
function window(
  out,
  f,
  cx,
  width,
  y,
  s,
  h,
  level,
  { pointed = true, tint = c.glass, mullion = false } = {},
) {
  const path = archPath(cx, width, s, h, [6, 8, 12, 18][level], pointed);
  const p = f.p;
  const material = tint === c.amber ? 'amber' : 'glazing';
  panel(out, f, material, cx - width, cx + width, y, s, tint, -0.027);
  for (let i = 0; i < path.length - 1; i++) {
    poly(
      out,
      material,
      [p(cx, s, -0.028), p(...path[i], -0.028), p(...path[i + 1], -0.028)],
      f.n,
      tint,
    );
  }
  arch(out, f, 'dressing', cx, width, y, s, h, 0.13, level, { inset: -0.073, pointed });
  if (level >= 2) {
    arch(out, f, 'dressing', cx, width + 0.23, y - 0.08, s, h + 0.23, 0.09, level, {
      inset: -0.095,
      pointed,
      tone: c.weather,
    });
    if (mullion)
      panel(out, f, 'dressing', cx - 0.065, cx + 0.065, y + 0.02, s + 0.45, c.cut, -0.104);
    panel(
      out,
      f,
      'dressing',
      cx - width - 0.14,
      cx + width + 0.14,
      y - 0.1,
      y + 0.007,
      c.cut,
      -0.14,
    );
  }
}

function openWall(out, f, a, b, low, high, holes, level, depth = 0.9) {
  let at = a;
  const p = f.p;
  for (const { cx, r, baseY, s, h, pointed } of holes) {
    const rim = archPath(cx, r, s, h, [6, 8, 12, 20][level], pointed);
    panel(out, f, 'granite', at, cx - r, low, high, c.granite);
    panel(out, f, 'granite', cx - r, cx + r, low, baseY, c.granite);
    for (let i = 0; i < rim.length - 1; i++) {
      const [x, y] = rim[i],
        [u, v] = rim[i + 1];
      poly(out, 'granite', [p(x, y), p(u, v), p(u, high), p(x, high)], f.n, c.granite);
    }
    arch(out, f, 'dressing', cx, r, baseY, s, h, 0.16, level, {
      inset: -0.06,
      reveal: depth,
      pointed,
      tone: c.cut,
    });
    at = cx + r;
  }
  panel(out, f, 'granite', at, b, low, high, c.granite);
}

function lineWall(out, slot, p, q, l, h, tint) {
  const [x, z] = p,
    [a, b] = q;
  const n = normal(b - z, 0, x - a);
  poly(
    out,
    slot,
    [
      [x, l, z],
      [a, l, b],
      [a, h, b],
      [x, h, z],
    ],
    n,
    tint,
  );
}

function footing(out, level) {
  for (const [k, runs] of plan.stockFoundation.entries()) {
    for (const [j, points] of runs.entries()) {
      if (k === 0 && [42, 43, 44, 45].includes(j)) continue;
      const stride = level === 0 ? 7 : level === 1 ? 4 : 2;
      for (let i = 0; i < points.length - 1; i += stride) {
        const a = points[i],
          b = points[Math.min(i + stride, points.length - 1)];
        const [x, z] = a.p,
          [t, w] = b.p;
        const n = normal(w - z, 0, x - t);
        const tint = blend(c.granite, c.weather, 0.24 + 0.23 * grain(i, j, k));
        poly(
          out,
          'granite',
          [
            [x, a.ground - base - 0.22, z],
            [t, b.ground - base - 0.22, w],
            [t, 1.29, w],
            [x, 1.29, z],
          ],
          n,
          tint,
        );
      }
    }
  }
}

function parapet(out, x0, x1, z0, z1, y, level, skipFront = false) {
  const h = 0.74;
  box(out, 'dressing', x0, x1, y, y + h, z1 - 0.28, z1, c.weather);
  if (!skipFront) box(out, 'dressing', x0, x1, y, y + h, z0, z0 + 0.28, c.weather);
  for (const x of [x0, x1 - 0.28]) box(out, 'dressing', x, x + 0.28, y, y + h, z0, z1, c.weather);
  const along = (x0, x1, z0, z1, dir) => {
    const d = dir ? z1 - z0 : x1 - x0;
    const N = Math.floor(d / (level === 0 ? 3.3 : level === 1 ? 2.28 : 1.43));
    for (let i = 0; i < N; i++) {
      const q = (i + 0.13) / N,
        t = (i + 0.66) / N;
      const color = blend(c.cut, c.weather, 0.28 + 0.29 * grain(i, N, dir));
      if (dir)
        box(
          out,
          'dressing',
          x0,
          x1,
          y + h - 0.04,
          y + h + 0.61,
          mix(z0, z1, q),
          mix(z0, z1, t),
          color,
        );
      else
        box(
          out,
          'dressing',
          mix(x0, x1, q),
          mix(x0, x1, t),
          y + h - 0.04,
          y + h + 0.61,
          z0,
          z1,
          color,
        );
    }
  };
  along(x0, x1, z1 - 0.32, z1, false);
  if (!skipFront) along(x0, x1, z0, z0 + 0.32, false);
  for (const x of [x0, x1 - 0.32]) along(x, x + 0.32, z0, z1, true);
}

function buttress(out, x, z, y, projection, level, side = 1) {
  const w = 0.92;
  const sections = [
    [0, projection],
    [4.25, projection],
    [4.62, projection * 0.81],
    [y * 0.67, projection * 0.81],
    [y * 0.72, projection * 0.49],
    [y, projection * 0.35],
  ];
  const along = (w, d) => P(x + side * d, 0, z + w);
  const rings = sections.map(([h, d]) =>
    [along(-w, 0.0), along(-w, d), along(w, d), along(w, 0.0)].map(([xx, , zz]) => [
      xx,
      base + h,
      zz,
    ]),
  );
  if (side === -1)
    rings.forEach((r) => {
      r.reverse();
    });
  loft(out, 'dressing', rings, c.granite, { cap: true });
  if (level >= 2) {
    for (const h of [4.24, y * 0.67]) {
      const dx = h < 5 ? projection : projection * 0.81;
      box(
        out,
        'dressing',
        x + Math.min(0, side * dx) - 0.074,
        x + Math.max(0, side * dx) + 0.074,
        h - 0.23,
        h + 0.038,
        z - w - 0.06,
        z + w + 0.06,
        c.cut,
      );
    }
  }
}

function roofSeams(out, a, b, z0, z1, y, level) {
  if (level < 2) return;
  const step = level === 2 ? 3.17 : 1.67;
  for (let z = z0 + 0.65; z < z1 - 0.2; z += step) {
    const tint = blend(c.paving, c.weather, 0.3 * grain(Math.abs(Math.floor(z)), 3, 4));
    desk(out, 'paving', a, b, y + 0.007, z, z + 0.024, tint);
  }
  for (const x of [(a + b) / 2, a + (b - a) * 0.251, a + (b - a) * 0.74]) {
    desk(out, 'paving', x, x + 0.028, y + 0.011, z0, z1, c.weather);
  }
}

function nave(out, level) {
  const z0 = Gz + 0.14,
    z1 = 14.23;
  box(out, 'granite', -23.17, 3.08, -0.76, 13.97, Gz + 3.28, z1, c.granite);
  box(out, 'granite', -23.17, GL, 0.02, 13.97, z0, Gz + 3.32, c.granite);
  box(out, 'granite', GR, 3.08, 0.02, 13.97, z0, Gz + 3.32, c.granite);
  box(out, 'granite', GL, GR, 7.57, 13.97, z0, Gz + 3.34, c.granite);
  desk(out, 'paving', -23.17, 3.08, 14.008, z0, z1, c.paving);
  box(out, 'granite', -16.31, -5.3, 13.92, 21.74, z0, 21.06, c.granite);
  desk(out, 'paving', -16.31, -5.3, 21.77, z0, 21.06, c.paving);
  roofSeams(out, -16.31, -5.3, z0, 21.06, 21.77, level);
  parapet(out, -16.53, -5.08, z0, 19.25, 21.77, level, true);
  const towerZone = level === 0 ? [-6.3, 8.25] : [-9.45, -2.35, 4.7, 12.3];
  for (const depth of towerZone) {
    buttress(out, -22.86, depth, 13.17, 0.46, level, -1);
    if (level < 1) continue;
    for (const [x, d] of [
      [-23.21, -1],
      [3.1, 1],
    ]) {
      const f = wallFrame([x, depth], [0, 1], [d, 0]);
      window(out, f, 0, 0.74, 6.11, 9.72, 1.22, level, { mullion: level >= 2 });
    }
    for (const [x, d] of [
      [-16.34, -1],
      [-5.25, 1],
    ]) {
      const f = wallFrame([x, depth], [0, 1], [d, 0]);
      window(out, f, 0, 0.86, 15.92, 18.76, 1.15, level);
    }
  }
}
const transeptOutline = [
  [-29.62, 14.27],
  [8.51, 14.27],
  [8.51, 19.98],
  [10.9, 19.98],
  [10.9, 26.02],
  [-29.85, 26.02],
];
function transept(out, level) {
  prism(out, 'granite', transeptOutline, -0.68, 17.58, c.granite);
  for (const [[a, b], y] of [
    [[-29.56, -16.23], 17.59],
    [[-5.55, 8.51], 17.59],
  ]) {
    desk(out, 'paving', a, b, y, 14.32, 26.04, c.paving);
    if (level >= 1) parapet(out, a, b, 14.35, 26.04, y, level);
  }
  desk(out, 'paving', 8.51, 10.95, 17.59, 19.98, 26.04, c.paving);
  for (const [x, side] of [
    [-29.86, -1],
    [10.9, 1],
  ]) {
    const frontButtress = side === 1 ? 8.06 : x + 0.38;
    buttress(out, frontButtress, 15.22, 17.06, 0.44, level, side);
    buttress(out, x - side * 0.38, 25.4, 17.06, 0.44, level, side);
    if (level >= 1) {
      window(
        out,
        wallFrame([x + side * 0.018, side === 1 ? 22.7 : 20.4], [0, 1], [side, 0]),
        0,
        1.24,
        7.7,
        13.36,
        1.49,
        level,
        { mullion: true },
      );
    }
  }
}
function choir(out, level) {
  const ring = [[10.9, 26.01], ...plan.outer.slice(11, 36), [-29.84, 26.02]];
  prism(out, 'granite', ring, -0.58, 15.1, c.granite);
  const core = [
    [-21.4, 27.65],
    [8.6, 27.65],
    [8.6, 41.82],
    [-5.9, 41.82],
    [-5.9, 48.65],
    ...plan.outer.slice(18, 27),
    [-17.94, 42.08],
    [-21.4, 42.08],
  ];
  prism(out, 'granite', core, 13.82, 19.87, c.weather);
  sectionRoof(out, 'clay', sq(-21.4, 8.6, 27.65, 41.83), 19.91, [-8.2, 22.24, 35.3], c.clay);
  const apseCorners = plan.outer.slice(20, 27);
  for (const [i, a] of apseCorners.entries()) {
    if (level === 0 || i % 2 || i === apseCorners.length - 1) continue;
    const b = apseCorners[Math.min(apseCorners.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      L = Math.hypot(dx, dz);
    const f = wallFrame(
      [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      [dx / L, dz / L],
      [dz / L, -dx / L],
    );
    window(out, f, 0, 0.47, 8.37, 11.75, 0.87, level);
    if (level === 3) {
      window(out, f, 0, 0.56, 15.98, 17.71, 0.85, level, { mullion: true });
      panel(out, f, 'dressing', -L * 0.5, L * 0.5, 14.73, 15.06, c.cut, -0.081);
    }
  }
}
function circular(out, slot, center, profile, n, color, phase = 0) {
  const [x, z] = center;
  const ring = ([y, r]) =>
    Array.from({ length: n }, (_, i) => {
      const t = phase - (i * 2 * Math.PI) / n;
      return P(x + Math.sin(t) * r, y, z + Math.cos(t) * r);
    });
  loft(out, slot, profile.map(ring), color, { cap: true });
}

function slabs(out, side, level) {
  const t = side > 0 ? Rfront : Lfront;
  const x0 = side > 0 ? R0 : L0,
    x1 = side > 0 ? R1 : L1;
  const cuts = level < 2 ? 2 : Math.ceil((x1 - x0) / 0.87);
  for (let j = 0; j < (level === 3 ? 46 : 37); j++) {
    if (level < 2) break;
    const y = j * 0.55 + 0.13,
      k = cuts;
    for (let i = 0; i < k; i++) {
      const shift = j % 2 ? 0.35 : 0;
      const x = mix(x0 + 0.065, x1 - 0.065, i === 0 ? 0 : (i + 0.035 + shift) / k);
      const p = mix(x0 + 0.065, x1 - 0.065, i === k - 1 ? 1 : (i + 0.979 + shift) / k);
      if (side > 0 && y > 20.15) continue;
      if (side < 0 && y > 23.2) continue;
      const tint = blend(
        c.granite,
        grain(i, j, 19) > 0.56 ? c.warm : c.streak,
        0.07 + 0.24 * grain(i, j, 7 + side),
      );
      const f = wallFrame([0, t - 0.005], [1, 0], [0, -1]);
      panel(out, f, 'granite', x, p, y, y + 0.51, tint);
    }
  }
}

function tower(out, side, level) {
  const [x0, x1, z0, z1] = side > 0 ? plan.front.right : plan.front.left;
  const xc = (x0 + x1) / 2,
    zc = (z0 + z1) / 2;
  const top = side > 0 ? 25.88 : 27.76;
  const baseBox = side > 0 ? 20.16 : top;
  box(out, 'granite', x0, x1, -0.48, baseBox, z0, z1, c.granite);
  const sides = [
    wallFrame([xc, z0 - 0.013], [1, 0], [0, -1]),
    wallFrame([xc, z1 + 0.009], [1, 0], [0, 1]),
    wallFrame([x0, zc], [0, 1], [-1, 0]),
    wallFrame([x1, zc], [0, 1], [1, 0]),
  ];
  if (side > 0) {
    for (const [i, f] of sides.entries()) {
      const w = i < 2 ? (x1 - x0) / 2 : (z1 - z0) / 2;
      const dx = i < 2 ? 2.72 : 2.13;
      openWall(
        out,
        f,
        -w,
        w,
        20.155,
        top,
        [-dx, 0, dx].map((x) => ({
          cx: x,
          r: 0.91,
          baseY: 20.37,
          s: 23.41,
          h: 1.14,
          pointed: false,
        })),
        level,
        0.9,
      );
    }
    box(out, 'dressing', x0 - 0.19, x1 + 0.17, 20.06, 20.31, z0 - 0.18, z1 + 0.2, c.weather);
    for (const d of [-2.71, 0, 2.71]) {
      circular(
        out,
        'metal',
        [xc + d, zc - 1.91],
        [
          [20.56, 0.76],
          [20.73, 0.76],
          [21.05, 0.58],
          [21.73, 0.42],
          [22.19, 0.37],
          [22.33, 0.26],
        ],
        level >= 2 ? 14 : 8,
        c.bronze,
      );
    }
    const f = sides[0];
    panel(out, f, 'dressing', -1.37, 1.37, 15.95, 18.49, c.weather, -0.083);
    panel(out, f, 'dressing', -1.27, 1.27, 16.03, 18.39, c.cut, -0.096);
    const p = f.p,
      cY = 17.23;
    if (level >= 1) {
      for (let i = 0; i < 12; i++) {
        const t = (i * Math.PI) / 6;
        const q = (r, d) =>
          p(Math.sin(t) * r + Math.cos(t) * d, cY + Math.cos(t) * r - Math.sin(t) * d, -0.107);
        poly(
          out,
          'metal',
          [q(0.94, -0.022), q(1.01, -0.022), q(1.01, 0.022), q(0.94, 0.022)],
          f.n,
          c.bronze,
        );
      }
      for (const t of [0.87, -1.64])
        stroke(
          out,
          'metal',
          p(0, cY, -0.123),
          p(Math.sin(t) * 0.75, cY + Math.cos(t) * 0.75, -0.123),
          0.065,
          c.bronze,
        );
    }
    for (const t of [x0 + 0.82, x1 - 0.81]) {
      const z = z0 - 0.44;
      prism(
        out,
        'dressing',
        [
          [t - 0.55, z],
          [t + 0.55, z],
          [t + 0.55, z0 + 0.01],
          [t - 0.55, z0 + 0.01],
        ],
        0,
        19.94,
        c.weather,
      );
      poly(
        out,
        'dressing',
        [
          [t - 0.55, 19.89, z],
          [t + 0.55, 19.89, z],
          [t + 0.55, 20.79, z0 + 0.022],
          [t - 0.55, 20.79, z0 + 0.022],
        ],
        up,
        c.cut,
      );
    }
  }
  slabs(out, side, level);
  const f = sides[0];
  if (level >= 1) {
    window(out, f, side > 0 ? -1.35 : 2.5, 0.88, 7.52, 9.65, 1.1, level, { mullion: true });
    if (side < 0) {
      for (const x of [-1.94, 0.61])
        window(out, f, x, 0.91, 12.44, 14.15, 0.87, level, {
          pointed: false,
          mullion: true,
          tint: c.amber,
        });
      window(out, f, 1.83, 0.93, 18.99, 21.37, 0.81, level);
    }
  }
  for (const y of [top - 0.32, top + 0.16]) {
    box(out, 'dressing', x0 - 0.16, x1 + 0.18, y - 0.15, y + 0.15, z0 - 0.14, z1 + 0.16, c.cut);
  }
  desk(out, 'paving', x0, x1, top + 0.34, z0, z1, c.paving);
  const count = level === 0 ? 3 : level === 1 ? 6 : 8;
  if (level >= 1)
    for (let i = 0; i < count; i++) {
      const p = mix(x0 + 0.44, x1 - 0.44, (i + 0.4) / count);
      box(
        out,
        'dressing',
        p - 0.11,
        p + 0.11,
        top - 0.72,
        top - 0.2,
        z0 - 0.09,
        z0 + 0.12,
        c.weather,
      );
    }
  if (side > 0) {
    circular(
      out,
      'dressing',
      [xc, zc],
      [
        [top + 0.27, 2.34],
        [top + 2.74, 1.7],
        [top + 5.33, 0.56],
        [top + 6.35, 0.088],
      ],
      level === 0 ? 6 : 8,
      c.cut,
      Math.PI / 8,
    );
    if (level >= 1)
      for (const x of [x0 + 0.85, x1 - 0.85])
        for (const z of [z0 + 0.85, z1 - 0.85]) {
          circular(
            out,
            'dressing',
            [x, z],
            [
              [top + 0.24, 0.61],
              [top + 2.7, 0.08],
            ],
            6,
            c.weather,
          );
        }
  } else {
    circular(
      out,
      'dressing',
      [xc, zc],
      [
        [top + 0.19, 1.9],
        [top + 1.32, 1.62],
        [top + 5.9, 0.09],
      ],
      level === 0 ? 6 : 8,
      c.slate,
    );
    if (level >= 1) parapet(out, x0 - 0.04, x1 + 0.06, z0 - 0.06, z1 + 0.06, top + 0.25, level);
  }
}

function apostle(out, x, z, index, side, level) {
  const y = 0.98,
    s = 0.78 - 0.08 * grain(index, side + 1, 6);
  const center = [x, z];
  box(out, 'dressing', x - 0.305, x + 0.305, 0.48, 0.87, z - 0.29, z + 0.24, c.warm);
  circular(
    out,
    'dressing',
    center,
    [
      [y, s * 0.23],
      [y + 0.64, s * 0.33],
      [y + 1.04, s * 0.28],
      [y + 1.25, s * 0.16],
    ],
    level === 3 ? 8 : 6,
    c.cut,
  );
  circular(
    out,
    'dressing',
    center,
    [
      [y + 1.15, s * 0.12],
      [y + 1.33, s * 0.15],
      [y + 1.52, s * 0.11],
      [y + 1.55, s * 0.065],
    ],
    level === 3 ? 8 : 6,
    c.warm,
  );
  if (level === 3) {
    stroke(
      out,
      'dressing',
      [x - 0.1, y + 0.25, z - 0.07],
      [x + 0.03, y + 1.17, z - 0.21],
      0.066,
      c.cut,
    );
    box(out, 'dressing', x - 0.085, x + 0.085, y + 0.82, y + 1.1, z - 0.3, z - 0.207, c.weather);
  }
}

function rose(out, f, cx, y, r, level) {
  const p = f.p;
  const n = [10, 14, 22, 32][level];
  const at = (t, r, d) => p(cx + Math.sin(t) * r, y + Math.cos(t) * r, d);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      b = ((i + 1) / n) * 2 * Math.PI;
    poly(out, 'glazing', [p(cx, y, -0.062), at(a, r, -0.062), at(b, r, -0.062)], f.n, c.glass);
    poly(
      out,
      'dressing',
      [at(a, r, -0.088), at(b, r, -0.088), at(b, r + 0.16, -0.088), at(a, r + 0.16, -0.088)],
      f.n,
      c.cut,
    );
  }
  if (level >= 1)
    for (let k = 0; k < 8; k++) {
      const t = (k * Math.PI) / 4;
      stroke(out, 'dressing', at(t, 0.25, -0.095), at(t, r - 0.08, -0.095), 0.056, c.cut);
    }
}

function portal(out, level) {
  const f = wallFrame([0, Gz], [1, 0], [0, -1]);
  const yTop = 12.25,
    r = 3.41;
  openWall(
    out,
    f,
    GL,
    GR,
    -0.09,
    yTop,
    [{ cx: C, r, baseY: 0.02, s: 4.3, h: 3.15, pointed: true }],
    level,
    2.54,
  );
  box(out, 'granite', GL, GR, yTop, 19.72, Gz + 0.01, Gz + 1.66, c.granite);
  rose(out, f, C, 16.08, 1.29, level);
  for (const dx of level === 0 ? [] : [-2.38, -0.77, 0.77, 2.38]) {
    window(out, f, C + dx, 0.51, 12.5, 14.48, 1.01, level, { tint: c.amber, mullion: true });
  }
  if (level > 0)
    arch(out, f, 'dressing', C, 3.04, 12.27, 16.28, 2.39, 0.17, level, { inset: -0.096 });
  const n = [1, 3, 5, 7][level];
  for (let j = 0; j < n; j++) {
    const q = j / n;
    arch(
      out,
      f,
      'dressing',
      C,
      r - 0.97 * q,
      0.018,
      4.29 - 0.72 * q,
      3.15 - 0.71 * q,
      0.126,
      level,
      { inset: 0.23 + q * 2.22, reveal: 0.08, tone: blend(c.cut, c.inner, q * 0.69) },
    );
  }
  const d = wallFrame([0, Gz + 2.92], [1, 0], [0, -1]);
  const path = archPath(C, 2.12, 3.2, 2.6, n * 2 + 4, true);
  panel(out, d, 'wood', C - 2.12, C + 2.12, 0, 3.22, c.bark);
  for (let i = 0; i < path.length - 1; i++) {
    const p = d.p;
    poly(out, 'wood', [p(C, 3.2), p(...path[i]), p(...path[i + 1])], d.n, c.bark);
  }
  const rise = base - plan.front.stepToe;
  const stairs = level === 0 ? 3 : 6;
  // The solid stone stair sits on the approach grade along both exposed sides.
  const stairBottom = -rise - 0.45;
  for (let i = 0; i < stairs; i++) {
    const start = mix(-21.47, Gz + 0.7, i / stairs),
      end = mix(-21.47, Gz + 0.7, (i + 1) / stairs);
    const y = -rise + (rise * (i + 1)) / stairs;
    box(out, 'dressing', C - r, C + r, stairBottom, y, start, end, c.weather);
  }
  if (level >= 2) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < (level === 3 ? 6 : 3); i++) {
        const t = (i + 0.2) / (level === 3 ? 6 : 3);
        apostle(out, C + side * (3.24 - 0.81 * t), Gz + 0.24 + 2.24 * t, i, side, level);
      }
    }
  }
}

function lantern(out, level) {
  const x = -10.82,
    z = 21.38,
    e = 21.2;
  const core = 4.73;
  circular(
    out,
    'granite',
    [x, z],
    [
      [e, core],
      [22.1, core],
      [28.84, core],
    ],
    8,
    c.granite,
    Math.PI / 8,
  );
  circular(
    out,
    'dressing',
    [x, z],
    [
      [28.7, core + 0.07],
      [29.09, core + 0.19],
      [29.35, core - 0.04],
    ],
    8,
    c.cut,
    Math.PI / 8,
  );
  const profile = [
    [29.34, 4.69],
    [30.64, 4.41],
    [33.7, 3.78],
    [36.8, 2.92],
    [40.6, 1.77],
    [43.6, 0.71],
    [44.83, 0.13],
  ];
  circular(out, 'dressing', [x, z], profile, level >= 2 ? 12 : 8, c.cut, Math.PI / 8);
  if (level >= 2) {
    const layers = level === 2 ? 13 : 24,
      n = 12;
    for (let k = 0; k < layers; k++) {
      const t = (k + 0.33) / layers;
      const y = mix(29.46, 44.62, t);
      const idx = profile.findIndex(([e]) => e > y);
      const [a, b] = profile[idx - 1],
        [c1, d] = profile[idx];
      const r = mix(b, d, (y - a) / (c1 - a)) + 0.046;
      const r1 = r - 0.046;
      for (let j = 0; j < n; j++) {
        if (k % 2 === 0 && j % 4 === 1) continue;
        const t = Math.PI / 8 + (j * 2 * Math.PI) / n,
          a = t + (1.92 * Math.PI) / n;
        const p = (q, h, r) => [x + r * Math.sin(q), h, z + r * Math.cos(q)];
        poly(
          out,
          'dressing',
          [p(t, y, r), p(a, y, r), p(a, y + 0.119, r1), p(t, y + 0.119, r1)],
          up,
          blend(c.cut, c.weather, 0.08 + 0.32 * grain(j, k, 6)),
        );
      }
    }
  }
  for (const [k, d] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const a = x + k * 3.48,
      b = z + d * 3.56,
      e = level === 0 ? 6 : 8;
    circular(
      out,
      'dressing',
      [a, b],
      [
        [23.3, 1.05],
        [28.5, 1.0],
        [31.68, 0.96],
        [32.05, 1.04],
        [32.28, 0.69],
        [34.91, 0.55],
        [37.26, 0.102],
      ],
      e,
      c.granite,
      Math.PI / 8,
    );
    if (level >= 2) {
      for (let j = 0; j < 5; j++) {
        const q = (j * 2 * Math.PI) / 5;
        circular(
          out,
          'dressing',
          [a + 0.68 * Math.sin(q), b + 0.68 * Math.cos(q)],
          [
            [32.15, 0.21],
            [33.49, 0.065],
          ],
          5,
          c.cut,
        );
      }
    }
  }
  if (level >= 1) {
    for (let j = 0; j < 8; j++) {
      const q = (j * Math.PI) / 4;
      const u = Math.sin(q),
        v = Math.cos(q),
        s = core * Math.cos(Math.PI / 8) + 0.023;
      const f = wallFrame([x + s * u, z + s * v], [-v, u], [u, v]);
      window(out, f, 0, 0.87, 23.62, 26.43, 1.26, level, { mullion: true });
    }
    circular(
      out,
      'metal',
      [x, z],
      [
        [44.64, 0.138],
        [45.08, 0.27],
        [45.27, 0.28],
        [45.56, 0.085],
      ],
      level >= 2 ? 9 : 6,
      c.bronze,
    );
    stroke(out, 'metal', [x, 45.45, z], [x, 47.48, z], 0.089, c.bronze);
    stroke(out, 'metal', [x - 0.59, 46.54, z], [x + 0.59, 46.54, z], 0.064, c.bronze);
  }
}

function cloister(out, level) {
  const [x0, x1, z0, z1] = [8.52, 30.02, -7.25, 19.97];
  const outerX = 35.7;
  const roof = 9.57;
  for (const [a, b, p, q] of [
    [3.1, x0, -14.5, 25.98],
    [x1, outerX, -14.5, 25.98],
    [x0, x1, -14.48, z0],
    [x0, x1, z1, 25.99],
  ]) {
    desk(out, 'paving', a, b, roof, p, q, c.paving);
    roofSeams(out, a, b, p, q, roof, level);
  }
  for (const [p, q] of [
    [
      [-0.04, -14.48],
      [34.7, -14.48],
    ],
    [
      [outerX, -14.46],
      [outerX, 26.035],
    ],
    [
      [35.7, 26.035],
      [10.95, 26.035],
    ],
  ]) {
    lineWall(out, 'granite', p, q, -0.4, roof, c.granite);
    if (level >= 1) {
      const a = q[0] - p[0],
        b = q[1] - p[1],
        m = Math.hypot(a, b);
      const f = wallFrame(p, [a / m, b / m], [b / m, -a / m]);
      for (let t = 3; t < m - 2; t += 5.2)
        window(out, f, t, 0.69, 2.63, 6.0, 0.95, level, { mullion: true });
    }
  }
  box(out, 'granite', 34.71, 38.46, -1.8, 7.58, -17.01, -12.89, c.granite);
  box(out, 'paving', 34.71, 38.46, 7.58, 7.69, -17.01, -12.89, c.paving);
  const arcs = [
    { f: wallFrame([x0, z0], [0, 1], [1, 0]), L: z1 - z0, count: 6 },
    { f: wallFrame([x1, z0], [0, 1], [-1, 0]), L: z1 - z0, count: 6 },
    { f: wallFrame([x0, z0], [1, 0], [0, 1]), L: x1 - x0, count: 5 },
    { f: wallFrame([x0, z1], [1, 0], [0, -1]), L: x1 - x0, count: 5 },
  ];
  for (const { f, L, count } of arcs) {
    if (level === 0) {
      panel(out, f, 'granite', 0, L, -0.43, roof, c.granite);
      continue;
    }
    const step = L / count;
    const holes = Array.from({ length: count }, (_, i) => ({
      cx: (i + 0.5) * step,
      r: step * 0.405,
      baseY: 0.39,
      s: 4.51,
      h: 1.76,
      pointed: true,
    }));
    openWall(out, f, 0, L, -0.34, roof, holes, level, 0.47);
    if (level === 3) {
      panel(out, f, 'dressing', 0, L, 8.11, 8.38, c.cut, -0.074);
      for (const { cx, r } of holes) {
        stroke(out, 'dressing', f.p(cx, 4.04, -0.07), f.p(cx, 5.68, -0.07), 0.11, c.cut);
        for (const dx of [-r * 0.5, r * 0.5]) {
          const t = cx + dx;
          arch(out, f, 'dressing', t, r * 0.43, 3.41, 4.53, 1.0, 0.063, level, { inset: -0.093 });
        }
      }
    }
  }
  for (const x of [3.16, 35.68])
    box(out, 'dressing', x - 0.18, x + 0.18, roof, roof + 0.48, -14.44, 25.99, c.weather);
  for (const z of [-14.47, 26.0])
    box(out, 'dressing', 3.12, 35.68, roof, roof + 0.48, z - 0.12, z + 0.12, c.weather);
}
function distant(out, level) {
  footing(out, 0);
  box(out, 'granite', -23.1, 3.06, -0.51, 13.92, -15.23, 14.22, c.granite);
  box(out, 'granite', -16.31, -5.3, 13.84, 21.75, -15.22, 21.04, c.granite);
  desk(out, 'paving', -16.31, -5.3, 21.81, -15.22, 21.04, c.paving);
  for (const x of [-16.42, -5.27])
    box(out, 'dressing', x - 0.17, x + 0.17, 21.7, 22.64, -15.1, 19.6, c.weather);
  for (const [side, [x0, x1, z0, z1]] of [
    [-1, plan.front.left],
    [1, plan.front.right],
  ]) {
    const top = side === 1 ? 25.89 : 27.76,
      x = (x0 + x1) / 2,
      z = (z0 + z1) / 2;
    box(out, 'granite', x0, x1, -0.36, top, z0, z1, c.granite);
    box(out, 'dressing', x0 - 0.15, x1 + 0.15, top - 0.13, top + 0.32, z0 - 0.14, z1 + 0.16, c.cut);
    circular(
      out,
      'dressing',
      [x, z],
      [
        [top + 0.24, side === 1 ? 2.04 : 1.9],
        [top + 6.11, 0.078],
      ],
      6,
      side === 1 ? c.cut : c.slate,
    );
    if (side === 1) {
      const f = wallFrame([x, z0 - 0.057], [1, 0], [0, -1]);
      for (const x of [-2.7, 0, 2.7])
        panel(out, f, 'glazing', x - 0.88, x + 0.88, 20.38, 24.18, c.glass);
      if (level === 1)
        for (const x of [x0 + 0.83, x1 - 0.86])
          for (const z of [z0 + 0.86, z1 - 0.85]) {
            circular(
              out,
              'dressing',
              [x, z],
              [
                [top + 0.23, 0.58],
                [top + 2.66, 0.081],
              ],
              5,
              c.weather,
            );
          }
    }
  }
  if (level === 0) {
    const f = wallFrame([0, Gz - 0.002], [1, 0], [0, -1]);
    box(out, 'granite', GL, GR, -0.055, 19.71, Gz + 0.006, Gz + 1.62, c.granite);
    panel(out, f, 'wood', C - 3.05, C + 3.05, 0.034, 4.56, c.bark, -0.04);
  } else {
    portal(out, 1);
  }
  prism(out, 'granite', transeptOutline, -0.42, 17.61, c.granite);
  const choirShape = [
    [10.9, 26.08],
    [11, 43.19],
    [-2.23, 43.2],
    [-2.5, 49.13],
    [-7.13, 52.17],
    [-8.5, 56.62],
    [-12.79, 58.27],
    [-17.62, 54.68],
    [-19.93, 52.2],
    [-18.48, 40.66],
    [-28.15, 40.5],
    [-29.79, 26.12],
  ];
  prism(out, 'granite', choirShape, -0.59, 15.13, c.granite);
  prism(out, 'granite', sq(-21.4, 8.6, 27.65, 41.83), 14.65, 19.9, c.granite);
  sectionRoof(out, 'clay', sq(-21.4, 8.6, 27.65, 41.83), 19.92, [-8.2, 22.24, 35.3], c.clay);
  cloister(out, level);
  lantern(out, level);
}
function build(out, level) {
  footing(out, level);
  nave(out, level);
  transept(out, level);
  choir(out, level);
  tower(out, -1, level);
  tower(out, 1, level);
  portal(out, level);
  lantern(out, level);
  cloister(out, level);
}
export const buildSkyline = outward((out) => distant(out, 0), { ground: ['paving'], grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => distant(out, 1), { ground: ['paving'], grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['paving'], grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['paving'], grade: -3 });
export const buildMaster = buildCloseup;
