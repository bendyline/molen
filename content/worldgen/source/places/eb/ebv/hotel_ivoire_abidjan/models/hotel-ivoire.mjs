/** Hôtel Ivoire’s mapped hotel wings, podium and entrance roofs. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.76, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.87, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.47, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.8, metallic: 0.05 },
  windows: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.18 },
};
const white = [0.849, 0.836, 0.791],
  cream = [0.746, 0.727, 0.664],
  gray = [0.492, 0.513, 0.492];
const glass = [0.166, 0.302, 0.348],
  pale = [0.601, 0.586, 0.518];
const tint = (rgb, m) => rgb.map((x) => x * m);
const wall = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

function cap(out, part, points, color, up = true) {
  const index = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let i = 0; i < index.length; i += 3) {
    const p = index.slice(i, i + 3).map((n) => points[n]);
    out.addTriangle(
      part,
      'palette:#ffffff',
      p,
      [0, up ? 1 : -1, 0],
      [
        [0, 0],
        [1, 0],
        [0, 1],
      ],
      color,
    );
  }
}

function wing(out, data, tier, tower) {
  const { ring: points, bottom: low, roof: top, stories: story, center } = data;
  const high = top - (tower ? 4.4 : 1.35);
  const loop = (y) => points.map(([x, z]) => [x, y, z]);
  cap(out, 'roof', loop(high + 0.63), tint(gray, 0.94));
  for (const [i, [x, z]] of points.entries()) {
    const [u, v] = points[(i + 1) % points.length];
    wall(
      out,
      'white',
      [
        [x, high - 0.08, z],
        [u, high - 0.08, v],
        [u, high + 0.63, v],
        [x, high + 0.63, z],
      ],
      white,
    );
  }
  const [x, z] = center;
  const bulkhead = tower ? [6.7, 6.25] : [15.25, 4.55];
  box(
    out,
    'white',
    [x - bulkhead[0], high + 0.63, z - bulkhead[1]],
    [x + bulkhead[0], top, z + bulkhead[1]],
    cream,
  );
  const rows =
    tier === 'master' ? story : tier === 'district' ? Math.ceil(story / 2) : Math.ceil(story / 4);
  for (let side = 0; side < points.length; side++) {
    const a = points[side],
      b = points[(side + 1) % points.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const front = tower || length > 30;
    const grid = tier === 'master' ? 2.89 : tier === 'district' ? 5.75 : 9.8;
    const bays = Math.max(1, Math.round(length / grid));
    const p = (t, y, shift = 0) => [
      a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * shift) / length,
      y,
      a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * shift) / length,
    ];
    const pane = (u, v, y0, y1, slot, c, off = 0) =>
      wall(out, slot, [p(u, y0, off), p(v, y0, off), p(v, y1, off), p(u, y1, off)], c);
    pane(0, 1, low, high, 'white', tint(white, front ? 1 : 0.94), -0.14);
    for (let i = 0; i < bays; i++) {
      const u = i / bays,
        v = (i + 1) / bays;
      const spine = front ? 0.22 / bays : 0.35 / bays;
      if (tower) {
        pane(u, u + spine, low, high, 'white', tint(white, 0.98 + (i % 3) * 0.018), 0.35);
        if (tier !== 'skyline') {
          const [g1, g2] = [p(u + spine, low, 0), p(u + spine, high, 0)];
          wall(out, 'white', [p(u + spine, low, 0.35), g1, g2, p(u + spine, high, 0.35)], cream);
        }
      }
      if (!front && bays > 2 && (i === 0 || i === bays - 1)) continue;
      for (let row = 0; row < rows; row++) {
        const lo = low + ((high - low) * row) / rows,
          hi = low + ((high - low) * (row + 1)) / rows;
        const offset = i % 4 === 0 && tower ? 0.42 : 0.28;
        const lift = tower ? offset : 0.47;
        const nearTop = hi - (tower ? 0.54 : 0.83);
        const color = tint(glass, 0.79 + ((i * 3 + row * 11 + side) % 12) * 0.043);
        pane(u + spine, v - 0.12 / bays, lo + lift, nearTop, 'windows', color, 0.036);
        if (tier === 'skyline') continue;
        const loRail = lo + (tower ? 0.32 : 0.21);
        const pr = tower ? 0.2 : 0.32;
        pane(u + spine, v - 0.05 / bays, loRail, loRail + 0.12, 'trim', tint(gray, 0.8), pr);
        if (tier === 'master') {
          const mid = (u + v) * 0.5;
          pane(mid, mid + 0.015 / bays, lo + lift, nearTop, 'trim', tint(gray, 0.6), 0.045);
        }
      }
    }
    if (tier === 'skyline') continue;
    for (let r = 1; r < rows; r++) {
      const y = low + ((high - low) * r) / rows;
      pane(0, 1, y - 0.11, y + 0.12, 'white', tint(cream, 0.93), tower ? 0.25 : 0.39);
    }
  }
}

function podium(out, tier) {
  const profile = site.podiumOutline;
  cap(out, 'roof', profile, cream);
  cap(
    out,
    'white',
    profile.map(([x, y, z]) => [x, y - 0.23, z]),
    white,
    false,
  );
  const walls = tier === 'skyline' ? site.coarseWalls : site.walls;
  for (const { a, b, door } of walls) {
    const frame = (p, y) => [p[0], y, p[2]];
    const point = (t, gap, offset) => {
      const dx = b[0] - a[0],
        dz = b[2] - a[2],
        len = Math.hypot(dx, dz);
      return [
        a[0] + dx * t + (dz * offset) / len,
        a[3] + (b[3] - a[3]) * t - gap,
        a[2] + dz * t - (dx * offset) / len,
      ];
    };
    wall(
      out,
      door ? 'white' : 'base',
      [a.slice(0, 3), frame(a, a[3]), frame(b, b[3]), b.slice(0, 3)],
      tint(pale, 1.06),
    );
    if (door || tier === 'skyline' || Math.hypot(b[0] - a[0], b[2] - a[2]) < 1.3) continue;
    const depth = Math.min(4.5, a[3] - a[1] - 0.45, b[3] - b[1] - 0.45);
    if (depth > 1.05)
      wall(
        out,
        'windows',
        [
          point(0.09, depth, 0.024),
          point(0.09, 0.56, 0.024),
          point(0.91, 0.56, 0.024),
          point(0.91, depth, 0.024),
        ],
        glass,
      );
  }
  for (const part of site.lowParts) {
    const roof = part.ring.map(([x, z]) => [x, part.top, z]);
    cap(out, 'roof', roof, cream);
    if (part.roof)
      cap(
        out,
        'white',
        roof.map(([x, y, z]) => [x, y - 0.35, z]),
        white,
        false,
      );
    for (const [i, a] of part.feet.entries()) {
      const b = part.feet[(i + 1) % part.feet.length];
      if (part.roof) {
        box(
          out,
          'white',
          [a[0] - 0.24, a[1], a[2] - 0.24],
          [a[0] + 0.24, part.top, a[2] + 0.24],
          white,
        );
        wall(
          out,
          'white',
          [
            [a[0], part.top - 0.35, a[2]],
            roof[i],
            roof[(i + 1) % roof.length],
            [b[0], part.top - 0.35, b[2]],
          ],
          white,
        );
      } else wall(out, 'white', [a, roof[i], roof[(i + 1) % roof.length], b], cream);
    }
  }
}

function ivoire(out, tier) {
  podium(out, tier);
  wing(out, site.westWing, tier, true);
  wing(out, site.eastWing, tier, false);
}
export const buildMaster = outward((out) => ivoire(out, 'master'), { grade: -7 });
export const buildDistrict = outward((out) => ivoire(out, 'district'), { grade: -7, maxTriangles: 4000 });
export const buildSkyline = outward((out) => ivoire(out, 'skyline'), { grade: -7, maxTriangles: 1000 });
