import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

const plan = JSON.parse(readFileSync(new URL('../toledo-layout.json', import.meta.url)));
const { outline, cloister, east, south, parts } = plan;
const limestone = rgb('d9d3c7'),
  warm = rgb('c4b8a7'),
  sill = rgb('e5ded1'),
  shaft = rgb('bfb6aa'),
  base = rgb('b7ada0');
const roof = rgb('959487'),
  roofSecond = rgb('a49f92'),
  slate = rgb('50564f'),
  zinc = rgb('a3a8a2'),
  blue = rgb('687d80');
const glass = rgb('434f50'),
  frameTint = rgb('a99f8d'),
  shadedPlaster = rgb('7e7770');
const ref = 'palette:#ffffff';
export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  footing: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.88 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.76, metallic: 0.12 },
  glazing: { slot: 'window', graph: 'window_punched', roughness: 0.54 },
  ceramic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.84 },
};
const orient = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
function frame(out) {
  const wrap = (method) => (slot, material, points, normal, uv, color) =>
    out[method](slot, material, points.map(orient), orient(normal), uv, color);
  return {
    addTriangle: wrap('addTriangle'),
    addQuad: wrap('addQuad'),
    addConvexPolygon: wrap('addConvexPolygon'),
  };
}
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);
const oriented = (r, positive) => (area(r) > 0 === positive ? r : [...r].reverse());
const rect = (out, slot, x0, x1, y0, y1, z0, z1, color) =>
  box(out, slot, [x0, y0, z0], [x1, y1, z1], color);
const midpoint = (a, b) => (a + b) * 0.5;
function face(out, slot, p, color) {
  out[p.length === 3 ? 'addTriangle' : 'addQuad'](slot, ref, p, normalFor(...p), [], color);
}
function top(out, slot, points, color) {
  if (normalFor(...points)[1] < 0) points.reverse();
  face(out, slot, points, color);
}
function localWall(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    dx = (b[0] - a[0]) / length,
    dz = (b[1] - a[1]) / length;
  return { length, at: (u, y, d = 0) => [a[0] + u * dx + d * dz, y, a[1] + u * dz - d * dx] };
}
function panel(out, slot, at, l, r, b, t, d, color) {
  face(out, slot, [at(l, b, d), at(l, t, d), at(r, t, d), at(r, b, d)], color);
}
function pointed(
  out,
  at,
  c,
  half,
  baseY,
  spring,
  crest,
  ceiling,
  depth,
  segments,
  { infill, edge = false } = {},
) {
  const shoulder = (i) => {
    const u = half * ((2 * i) / segments - 1),
      t = 1 - Math.abs(u / half);
    return [c + u, spring + (crest - spring) * t * (1 + 0.61 * (1 - t))];
  };
  for (let i = 0; i < segments; i++) {
    const [l, a] = shoulder(i),
      [r, b] = shoulder(i + 1);
    if (ceiling !== null)
      face(out, 'wall', [at(l, a), at(l, ceiling), at(r, ceiling), at(r, b)], limestone);
    if (depth) face(out, 'trim', [at(l, a), at(r, b), at(r, b, -depth), at(l, a, -depth)], shaft);
    if (edge)
      face(
        out,
        'trim',
        [at(l, a, 0.046), at(l, a + 0.28, 0.046), at(r, b + 0.28, 0.046), at(r, b, 0.046)],
        sill,
      );
  }
  if (infill) {
    const d = ceiling === null ? 0.032 : -depth - 0.03;
    const p = [
      at(c - half, baseY, d),
      ...Array.from({ length: segments + 1 }, (_, i) => {
        const [u, y] = shoulder(i);
        return at(u, y, d);
      }),
      at(c + half, baseY, d),
    ];
    out.addConvexPolygon(
      infill,
      ref,
      p,
      normalFor(...p),
      () => [0, 0],
      infill === 'glazing' ? glass : shadedPlaster,
    );
  }
  if (depth)
    for (const sign of [-1, 1]) {
      const u = c + sign * half,
        p = [at(u, baseY), at(u, spring), at(u, spring, -depth), at(u, baseY, -depth)];
      face(out, 'trim', sign < 0 ? p : p.reverse(), shaft);
    }
}

function openings(out, a, b, baseY, spring, crest, above, n, tiers, style) {
  const { length, at } = localWall(a, b),
    step = length / n;
  const half = step * (style === 'lantern' ? 0.205 : style === 'belfry' ? 0.255 : 0.376),
    rings = [4, 4, 10, 12][tiers];
  for (let i = 0; i < n; i++) {
    const start = i * step,
      mid = start + step * 0.5;
    panel(out, 'wall', at, start, mid - half, baseY, above, 0, limestone);
    panel(out, 'wall', at, mid + half, start + step, baseY, above, 0, limestone);
    pointed(out, at, mid, half, baseY, spring, crest, above, tiers >= 2 ? 0.48 : 0, rings, {
      edge: tiers >= 2,
    });
    if (tiers >= 2 && style === 'cloister') {
      panel(out, 'trim', at, mid - 0.072, mid + 0.072, baseY + 0.37, crest - 0.15, 0.15, sill);
      panel(out, 'trim', at, mid - half, mid + half, baseY, baseY + 0.37, 0.16, sill);
    }
  }
}

function hip(out, slot, x0, x1, z0, z1, y, ridge, dx, dz, color) {
  const lower = [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    upper = [
      [x0 + dx, ridge, z0 + dz],
      [x1 - dx, ridge, z0 + dz],
      [x1 - dx, ridge, z1 - dz],
      [x0 + dx, ridge, z1 - dz],
    ];
  for (let i = 0; i < 4; i++)
    top(out, slot, [lower[i], lower[(i + 1) % 4], upper[(i + 1) % 4], upper[i]], color);
  top(out, slot, upper, color);
}
function radial(x, z, rings, sides) {
  return rings.map(([y, rx, rz = rx]) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (-Math.PI * (2 * i + 0.5)) / sides;
      return [x + rx * Math.cos(a), y, z + rz * Math.sin(a)];
    }),
  );
}
function finial(out, x, y, z, r, tier) {
  loft(
    out,
    'trim',
    radial(
      x,
      z,
      [
        [y, r],
        [y + 0.31, r],
        [y + r * 3.5, 0.062],
      ],
      tier >= 2 ? 6 : 4,
    ),
    sill,
  );
}

function simplify(ring, tolerance) {
  const points = ring.slice(0, -1);
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1],
      dx = c[0] - a[0],
      dz = c[1] - a[1];
    const cross = Math.abs((b[0] - a[0]) * dz - (b[1] - a[1]) * dx);
    if (cross / Math.max(0.01, Math.hypot(dx, dz)) <= tolerance) {
      points.splice(i, 1);
      i--;
    }
  }
  return points;
}
function lowerComplex(out, tier) {
  const loop = tier > 1 ? outline.slice(0, -1) : simplify(outline, tier === 1 ? 0.67 : 1.48);
  const hole = tier > 1 ? cloister.slice(0, -1) : simplify(cloister, 0.36);
  const capPoints = [...loop, ...hole],
    cap = earcut(capPoints.flat(), [loop.length]);
  const perimeter = oriented(loop, true);
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i],
      b = perimeter[(i + 1) % perimeter.length];
    const { length, at } = localWall(a, b);
    if (length < 0.045) continue;
    // The triple-entry facade owns these west-wall spans.
    if (a[0] < -36 && b[0] < -36 && Math.min(a[1], b[1]) > -14.95 && Math.max(a[1], b[1]) < 17.85)
      continue;
    panel(out, 'wall', at, 0, length, -6.91, 14.3, 0, warm);
    if (!tier || length < 1.66) continue;
    panel(out, 'footing', at, 0, length, -5.6, 1.18, 0.035, base);
    panel(out, 'trim', at, 0, length, 13.89, 14.3, 0.075, sill);
    if (length > 3.1) {
      const count = Math.max(1, Math.round(length / (tier === 1 ? 12.1 : 6.25)));
      for (let j = 0; j < count; j++) {
        const x = (length * (j + 0.5)) / count,
          w = Math.min(0.8, (length / count) * 0.25);
        panel(out, 'glazing', at, x - w, x + w, 7.16, 10.58, 0.031, glass);
        if (tier >= 2) {
          panel(out, 'trim', at, x - w - 0.13, x + w + 0.13, 6.92, 7.16, 0.083, sill);
          panel(out, 'trim', at, x - 0.061, x + 0.061, 7.17, 10.55, 0.083, frameTint);
        }
      }
    }
  }
  for (let i = 0; i < cap.length; i += 3)
    top(
      out,
      'tile',
      cap.slice(i, i + 3).map((j) => [capPoints[j][0], 14.3, capPoints[j][1]]),
      roof,
    );
  const [l, n, r, s] = plan.cloisterBounds;
  const courts = oriented(
    [
      [l + 0.76, n + 0.8],
      [r - 0.71, n + 0.43],
      [r - 0.03, s - 0.77],
      [l + 0.71, s - 0.42],
    ],
    false,
  );
  for (let i = 0; i < 4; i++) {
    const a = courts[i],
      b = courts[(i + 1) % 4];
    if (tier) openings(out, a, b, 1.7, 7.1, 11.65, 14.3, 5, tier, 'cloister');
    else {
      const { length, at } = localWall(a, b);
      panel(out, 'wall', at, 0, length, 1.35, 14.3, 0, warm);
    }
  }
  // Simple hipped galleries retain a real view into the mapped courtyard.
  hip(out, 'tile', -47.8, l - 0.16, n - 6.8, s + 6.2, 14.35, 19.4, 3.7, 5.2, roofSecond);
  hip(out, 'tile', r + 0.17, 19.1, n - 7.8, s + 4.1, 14.35, 20.0, 5.2, 5.9, roofSecond);
  hip(out, 'tile', l - 0.3, r + 0.5, n - 10.6, n - 0.18, 14.35, 18.9, 4.2, 4.4, roof);
  hip(out, 'tile', l - 0.1, r + 0.68, s + 0.2, s + 7.46, 14.35, 17.7, 3.1, 3.5, roofSecond);
}

function body(out, ring, height, slot, color, withWindows, tier) {
  const points = oriented(ring.slice(0, -1), true);
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      { length, at } = localWall(a, b);
    if (length < 0.04) continue;
    panel(out, slot, at, 0, length, 13.85, height, 0, color);
    if (!withWindows || !tier || length < 3.1) continue;
    panel(out, 'trim', at, 0, length, height - 0.5, height, 0.06, sill);
    const count = Math.max(1, Math.round(length / (tier === 1 ? 11.2 : 6.1)));
    for (let j = 0; j < count; j++) {
      const c = (length * (j + 0.5)) / count,
        w = Math.min(1.22, (length / count) * 0.27);
      pointed(
        out,
        at,
        c,
        w,
        height - 11.65,
        height - 6.18,
        height - 2.12,
        null,
        0,
        tier >= 2 ? 8 : 4,
        { infill: 'glazing', edge: true },
      );
      if (tier >= 2) {
        panel(
          out,
          'trim',
          at,
          c - 0.055,
          c + 0.055,
          height - 11.63,
          height - 2.84,
          0.063,
          frameTint,
        );
        panel(
          out,
          'trim',
          at,
          c - w - 0.13,
          c + w + 0.13,
          height - 11.88,
          height - 11.67,
          0.09,
          sill,
        );
      }
    }
  }
  const faces = earcut(points.flat());
  for (let i = 0; i < faces.length; i += 3)
    top(
      out,
      'tile',
      faces.slice(i, i + 3).map((k) => [points[k][0], height, points[k][1]]),
      roofSecond,
    );
}

function core(out, tier) {
  const cross = parts['35185924252983'];
  body(out, cross.outline, 36.65, 'wall', limestone, true, tier);
  hip(out, 'tile', -34.6, 47.1, -9.4, 8.2, 36.72, 43.2, 3.4, 8.3, roof);
  hip(out, 'tile', 20.0, 34.7, -28.0, 27.8, 36.72, 42.7, 6.7, 4.7, roofSecond);
  hip(out, 'tile', -35.7, 67.4, 9.65, 25.78, 18.2, 25.98, 5, 7.4, roofSecond);
  hip(out, 'tile', -35.5, 63.1, -27.58, -9.9, 18.2, 25.35, 6.18, 8.18, roof);
  const aisles = [
    [-35.8, 68.8, 8.25, 24.4],
    [-35.8, 72.0, -26.2, -8.5],
  ];
  for (const [l, r, n, s] of aisles) {
    rect(out, 'wall', l, r, 13.5, 18.25, n, s, limestone);
    if (tier >= 1) {
      const sign = n > 0 ? 1 : -1,
        z = n > 0 ? s : n;
      for (let i = 0; i < 8; i++) {
        const x = -27.8 + i * 11.05;
        rect(out, 'trim', x - 0.55, x + 0.55, 17.8, 25.95, z - 0.59, z + 0.52, limestone);
        const a = [x, 24.2, z],
          b = [x, 31.15, z * 0.35];
        beam(out, 'trim', a, b, 0.77, 1.24, limestone);
        if (tier >= 2) finial(out, x, 25.94, z, 0.47, tier);
      }
    }
  }
  for (const [id, h, tint] of [
    ['35185924252974', 33.2, limestone],
    ['35185924252976', 36, limestone],
    ['35185924252979', 21.8, warm],
    ['35185924252978', 21.8, warm],
  ]) {
    const piece = parts[id];
    if (!piece) continue;
    body(out, piece.outline, h, 'wall', tint, tier >= 2, tier);
    const [l, n, r, s] = piece.bounds;
    hip(
      out,
      'metal',
      l + 0.55,
      r - 0.55,
      n + 0.55,
      s - 0.55,
      h,
      h + (h > 30 ? 5.35 : 3.03),
      Math.min(5.1, (r - l) * 0.4),
      Math.min(4.4, (s - n) * 0.41),
      zinc,
    );
  }
  hip(out, 'tile', 46.0, 88.9, -63.3, -33.8, 14.35, 20.1, 4.5, 8.7, roofSecond);
  hip(out, 'tile', 74.1, 92.3, -29.5, 12.9, 14.35, 23.1, 4.4, 6.7, roof);
}

function tower(out, tier) {
  const [l, n, r, s] = parts['35185032164639'].bounds;
  const x = midpoint(l, r),
    z = midpoint(n, s),
    w = (r - l) * 0.5,
    d = (s - n) * 0.5;
  const stoneBands = [
    [0, 15.7, 1],
    [15.7, 24.1, 0.96],
    [24.1, 34.8, 0.93],
    [34.8, 44.4, 0.9],
  ];
  for (const [low, high, scale] of stoneBands) {
    rect(
      out,
      'wall',
      x - w * scale,
      x + w * scale,
      low - 2,
      high,
      z - d * scale,
      z + d * scale,
      low === 0 ? base : shaft,
    );
    if (tier)
      rect(
        out,
        'trim',
        x - w * scale - 0.21,
        x + w * scale + 0.21,
        high - 0.43,
        high,
        z - d * scale - 0.23,
        z + d * scale + 0.23,
        sill,
      );
  }
  if (tier) {
    rect(
      out,
      'slate',
      x - w * 0.96 - 0.055,
      x + w * 0.96 + 0.055,
      16.1,
      16.8,
      z - d * 0.96 - 0.055,
      z + d * 0.96 + 0.055,
      slate,
    );
    rect(
      out,
      'ceramic',
      x - w * 0.93 - 0.046,
      x + w * 0.93 + 0.046,
      25.86,
      26.53,
      z - d * 0.93 - 0.046,
      z + d * 0.93 + 0.046,
      blue,
    );
  }
  if (tier >= 2) {
    for (const [y, h, scale] of [
      [17.42, 23.84, 0.96],
      [26.7, 34.45, 0.93],
      [35.22, 43.84, 0.9],
    ]) {
      const stoneLoop = [
        [x - w * scale, z - d * scale],
        [x + w * scale, z - d * scale],
        [x + w * scale, z + d * scale],
        [x - w * scale, z + d * scale],
      ];
      for (let i = 0; i < 4; i++) {
        const { at, length } = localWall(stoneLoop[i], stoneLoop[(i + 1) % 4]);
        for (let k = 0; k < 5; k++) {
          const c = (length * (k + 0.5)) / 5,
            w = length * 0.078;
          pointed(out, at, c, w, y, y + (h - y) * 0.72, h - 0.28, null, 0, 4, {
            infill: 'wall',
            edge: true,
          });
          panel(out, 'trim', at, c - w - 0.095, c - w + 0.095, y, h - 0.83, 0.055, sill);
          panel(out, 'trim', at, c + w - 0.095, c + w + 0.095, y, h - 0.83, 0.055, sill);
        }
      }
    }
  }
  const bellRing = oriented(
    [
      [x - w * 0.86, z - d * 0.86],
      [x + w * 0.86, z - d * 0.86],
      [x + w * 0.86, z + d * 0.86],
      [x - w * 0.86, z + d * 0.86],
    ],
    true,
  );
  for (let i = 0; i < 4; i++)
    openings(
      out,
      bellRing[i],
      bellRing[(i + 1) % 4],
      44.3,
      51.85,
      55.28,
      56.85,
      tier ? 2 : 1,
      tier,
      'belfry',
    );
  if (tier) {
    const bronze = rgb('54483f');
    loft(
      out,
      'metal',
      radial(
        x,
        z,
        [
          [46.72, 1.81],
          [47.13, 1.52],
          [49.4, 1.14],
          [50.62, 0.71],
          [51.0, 0.61],
        ],
        tier >= 2 ? 12 : 6,
      ),
      bronze,
    );
    rect(out, 'wall', x - 0.52, x + 0.52, 43.84, 57.8, z - d * 0.77, z - d * 0.53, shaft);
    beam(out, 'trim', [x - w * 0.77, 51.1, z], [x + w * 0.77, 51.1, z], 0.22, 0.32, shaft);
  }
  rect(out, 'trim', x - w * 0.9, x + w * 0.9, 56.85, 58.4, z - d * 0.88, z + d * 0.88, sill);
  const oct = radial(x, z, [[58.4, w * 0.75, d * 0.67]], 8)[0].map(([x, y, z]) => [x, z]);
  const octWall = oriented(oct, true);
  for (let i = 0; i < 8; i++) {
    if (tier >= 1)
      openings(
        out,
        octWall[i],
        octWall[(i + 1) % 8],
        58.36,
        66.42,
        70.12,
        71.46,
        1,
        tier,
        'lantern',
      );
    else {
      const { length, at } = localWall(octWall[i], octWall[(i + 1) % 8]);
      panel(out, 'wall', at, 0, length, 58.36, 71.46, 0, shaft);
    }
  }
  const spire = [
    [71.43, 4.25, 4.61],
    [72.4, 4.38, 4.67],
    [77.6, 3.31, 3.52],
    [77.8, 3.66, 3.83],
    [82.7, 2.23, 2.45],
    [82.9, 2.65, 2.78],
    [87.4, 1.23, 1.36],
    [87.58, 1.53, 1.59],
    [91.66, 0.19, 0.19],
  ];
  loft(
    out,
    'metal',
    radial(x, z, tier ? spire : spire.filter((_, i) => ![2, 4, 6].includes(i)), tier ? 8 : 6),
    slate,
  );
  tube(out, 'metal', [x, 91.51, z], [x, 93.71, z], 0.11, slate, 4);
  if (tier) {
    beam(out, 'metal', [x - 0.78, 92.85, z], [x + 0.78, 92.85, z], 0.095, 0.095, slate);
    for (const sign of [-1, 1])
      for (const side of [-1, 1]) {
        const px = x + sign * w * 0.86,
          pz = z + side * d * 0.83;
        rect(out, 'trim', px - 0.45, px + 0.45, 26.2, 57.15, pz - 0.46, pz + 0.46, limestone);
        finial(out, px, 57.14, pz, 0.81, tier);
        finial(out, x + sign * w * 0.59, 69.9, z + side * d * 0.51, 0.59, tier);
      }
  }
  if (tier >= 2)
    for (const y of [77.8, 82.9, 87.58]) {
      const rx = spire.find((p) => p[0] === y)[1];
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * i) / 6;
        beam(
          out,
          'metal',
          [x + Math.cos(a) * rx, y, z + Math.sin(a) * rx],
          [x + Math.cos(a) * (rx + 0.31), y + 0.61, z + Math.sin(a) * (rx + 0.31)],
          0.066,
          0.05,
          slate,
        );
      }
    }
}

function dome(out, tier) {
  const [l, n, r, s] = parts['35185924252986'].bounds,
    x = midpoint(l, r),
    z = midpoint(n, s);
  const w = (r - l) * 0.52,
    d = (s - n) * 0.52;
  loft(
    out,
    'wall',
    radial(
      x,
      z,
      [
        [0, w, d],
        [21.5, w, d],
        [22.06, w * 1.06, d * 1.06],
        [27.7, w * 0.96, d * 0.96],
      ],
      8,
    ),
    warm,
  );
  if (tier >= 1) {
    const wall = oriented(
      radial(x, z, [[0, w * 1.061, d * 1.061]], 8)[0].map(([x, y, z]) => [x, z]),
      true,
    );
    for (let i = 0; i < 8; i++) {
      const { length, at } = localWall(wall[i], wall[(i + 1) % 8]);
      panel(out, 'trim', at, 0, length, 27.5, 28.12, 0.071, sill);
      pointed(out, at, length * 0.5, length * 0.25, 23.1, 25.7, 26.83, null, 0, 6, {
        infill: 'glazing',
        edge: true,
      });
      if (tier >= 2) {
        panel(out, 'trim', at, length * 0.46, length * 0.54, 23.1, 26.17, 0.064, sill);
        panel(out, 'trim', at, length * 0.12, length * 0.24, 22.92, 27.22, 0.035, sill);
      }
    }
  }
  const sections = [
    [28, w * 0.96, d * 0.96],
    [29.07, w * 0.91, d * 0.93],
    [31.6, w * 0.75, d * 0.77],
    [34.44, w * 0.52, d * 0.54],
    [35.69, w * 0.23, d * 0.26],
  ];
  const shell = radial(x, z, sections, tier >= 2 ? 16 : 8);
  loft(out, 'metal', shell, zinc);
  if (tier >= 2)
    for (let i = 0; i < 16; i += 2) {
      const path = shell.map((r) => [r[i][0], r[i][1] + 0.065, r[i][2]]);
      for (let j = 0; j < path.length - 1; j++)
        beam(out, 'trim', path[j], path[j + 1], 0.21, 0.11, sill);
    }
  loft(
    out,
    'trim',
    radial(
      x,
      z,
      [
        [35.61, 0.98],
        [38.23, 0.82],
        [38.62, 1],
        [39.21, 0.51],
        [39.65, 0.13],
      ],
      8,
    ),
    limestone,
  );
  if (tier) beam(out, 'metal', [x, 39.31, z], [x, 40.52, z], 0.08, 0.08, slate);
}

function entrance(out, tier) {
  const x = outline[54][0] - 0.35,
    r = 17.9,
    l = -15.02;
  const { at, length } = localWall([x, r], [x, l]);
  // Projected stone front, three recessed pointed portals, rose and gable.
  if (!tier) {
    panel(out, 'trim', at, 0, length, 0, 35.1, 0, limestone);
    return;
  }
  panel(out, 'wall', at, 0, length, 15.25, 35.1, 0, limestone);
  let previous = 0;
  for (const [c, w, h] of [
    [5.63, 2.95, 12.04],
    [16.04, 4.1, 17.04],
    [26.44, 2.99, 11.9],
  ]) {
    const ceiling = 18.18,
      spring = h * 0.58;
    panel(out, 'wall', at, previous, c - w, 0, ceiling, 0, limestone);
    pointed(out, at, c, w, 0, spring, h, ceiling, 0.96, tier >= 2 ? 12 : 6, {
      infill: 'wall',
      edge: true,
    });
    previous = c + w;
    if (tier >= 2) {
      for (const sign of [-1, 1]) {
        panel(out, 'trim', at, c + sign * w - 0.18, c + sign * w + 0.18, 1.1, spring, 0.11, sill);
        const a = at(c + sign * (w + 0.38), spring + 0.13, 0.19),
          b = at(c, h + 0.85, 0.19);
        beam(out, 'trim', a, b, 0.222, 0.27, sill);
      }
    }
  }
  panel(out, 'wall', at, previous, length, 0, 18.18, 0, limestone);
  panel(out, 'trim', at, 0, length, 19.73, 20.24, 0.12, sill);
  for (const [mid, w] of [
    [12.5, 2.86],
    [19.68, 2.86],
  ])
    pointed(out, at, mid, w, 21.05, 27.1, 30.68, null, -0.06, 10, {
      infill: 'glazing',
      edge: true,
    });
  face(out, 'trim', [at(6, 35.1), at(16.08, 39.44), at(25.5, 35.1)], sill);
  if (tier >= 2) {
    for (const z of [-13.9, -8.3, 8.9, 16.6]) finial(out, x + 0.08, 35.1, z, 0.57, tier);
    for (const c of [1.15, 10.05, 21.75, 31.65]) {
      panel(out, 'trim', at, c - 0.28, c + 0.28, 1.2, 34.5, 0.15, sill);
      panel(out, 'trim', at, c - 0.44, c + 0.44, 19.1, 20.23, 0.21, sill);
    }
    for (let i = 0; i < 11; i++) {
      const c = 2.15 + i * 2.81;
      pointed(out, at, c, 0.66, 17.28, 18.15, 19.13, null, 0, 4, { infill: 'wall', edge: true });
    }
  }
}

function build(target, tier) {
  const out = frame(target);
  lowerComplex(out, tier);
  core(out, tier);
  tower(out, tier);
  dome(out, tier);
  entrance(out, tier);
}
export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -7, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -7, maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -7 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -7 }));
export const buildMaster = buildCloseup;
