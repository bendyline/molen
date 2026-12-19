import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.99 },
  blocks: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.98 },
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.95 },
};
const C = {
  rubble: rgb('b6ab92'),
  blocks: rgb('afa58f'),
  floor: rgb('b8ac91'),
  dirt: rgb('a79e80'),
  darkStone: rgb('988e77'),
  wood: rgb('785a45'),
  woodEdge: rgb('90705a'),
  shadow: rgb('4f4439'),
};
const mix = (a, b, t) => a + (b - a) * t;
const box = (out, slot, f, [a, b, c, d], g, G, color) =>
  fbox(out, slot, f, a, b, g, G, c, d, color);

function standingRuin(out, part, level) {
  const ring = outwardRing(part.ring);
  const sample = new Map(part.ring.map((p, i) => [p.join(','), part.grades[i]]));
  const top = (p) =>
    sample.get(p.join(',')) +
    part.height -
    (level >= 2 ? Math.abs(Math.sin(p[0] * 0.841 + p[1] * 0.73)) * 0.22 : 0);
  const base = (p) => sample.get(p.join(',')) - 0.52;
  const surface = part.skyline ? 'blocks' : 'rubble';
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    if (F.length < 0.048) continue;
    quad4(
      out,
      surface,
      F.P(0, base(a)),
      F.P(F.length, base(b)),
      F.P(F.length, top(b)),
      F.P(0, top(a)),
      i % 6 === 2 ? C.blocks : C.rubble,
    );
    if (level >= 2 && part.height > 2.2 && F.length > 1.2) {
      const cells = Math.round(F.length / 0.68);
      const band = part.height * (level === 3 ? 0.33 : 0.22);
      for (let j = 0; j < cells; j++) {
        const c = (F.length * j) / cells,
          d = (F.length * (j + 1)) / cells;
        const y = mix(top(a), top(b), (j + 0.5) / cells) - band * (0.48 + (j % 3) * 0.073);
        fbox(
          out,
          'blocks',
          F,
          c + 0.02,
          d - 0.017,
          y,
          y + 0.23,
          -0.008,
          0.057 + (j % 4) * 0.032,
          C.blocks,
        );
      }
    }
  }
  withFootprintCaps(out).addCap(
    'base',
    'palette:#ffffff',
    ring,
    [],
    top,
    [0, 1, 0],
    () => [0, 0],
    C.floor,
  );
}

function dryWall(out, part, level) {
  const half = part.width * 0.5;
  for (let i = 1; i < part.points.length; i++) {
    const [a, b, g] = part.points[i - 1],
      [c, d, G] = part.points[i],
      F = wallFace([a, b], [c, d]);
    if (F.length < 0.048) continue;
    const h = g + part.height + (i % 4) * 0.075,
      H = G + part.height + ((i + 1) % 4) * 0.075;
    quad4(
      out,
      'rubble',
      F.P(0, g - 0.28, half),
      F.P(F.length, G - 0.28, half),
      F.P(F.length, H, half),
      F.P(0, h, half),
      C.rubble,
    );
    quad4(
      out,
      'rubble',
      F.P(F.length, G - 0.28, -half),
      F.P(0, g - 0.28, -half),
      F.P(0, h, -half),
      F.P(F.length, H, -half),
      C.blocks,
    );
    quad4(
      out,
      'base',
      F.P(0, h, half),
      F.P(F.length, H, half),
      F.P(F.length, H, -half),
      F.P(0, h, -half),
      C.floor,
    );
    if (level >= 1) {
      quad4(
        out,
        'rubble',
        F.P(0, g - 0.28, -half),
        F.P(0, g - 0.28, half),
        F.P(0, h, half),
        F.P(0, h, -half),
        C.darkStone,
      );
      quad4(
        out,
        'rubble',
        F.P(F.length, G - 0.28, half),
        F.P(F.length, G - 0.28, -half),
        F.P(F.length, H, -half),
        F.P(F.length, H, half),
        C.darkStone,
      );
    }
  }
}

function odeon(out, level) {
  const p = site.odeon,
    F = facade(p.origin, p.axis),
    g = p.grade;
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'base', p.outline, p.foundation, g - 0.07, C.dirt);
  const n = [9, 15, 26, 38][level],
    rows = level === 0 ? 4 : 7;
  const mark = (k, j, height) => {
    const angle = (Math.PI * j) / n,
      r = mix(0.4, 0.967, k / rows);
    return F.P(p.width * 0.5 * Math.cos(angle) * r, height, -p.depth * Math.sin(angle) * r + 0.06);
  };
  const crust = (k, t) => g + k * (level === 0 ? 0.59 : 0.33) + t;
  for (let k = 1; k <= rows; k++) {
    const floor = crust(k, 0),
      below = crust(k - 1, 0.013);
    for (let j = 0; j < n; j++) {
      const worn =
        level >= 2
          ? ((j * 13 + k * 11) % 11) * 0.008 + (k > 4 && j > n * 0.69 && j < n * 0.84 ? 0.12 : 0)
          : 0;
      const dip =
        level >= 2 && (j === Math.floor(n * 0.51) || j === Math.floor(n * 0.51) - 1) ? 0.174 : worn;
      quad4(
        out,
        'blocks',
        mark(k - 1, j + 1, below),
        mark(k - 1, j, below),
        mark(k - 1, j, floor - dip),
        mark(k - 1, j + 1, floor - dip),
        C.blocks,
      );
      quad4(
        out,
        'base',
        mark(k - 1, j, floor - dip),
        mark(k, j, floor - dip),
        mark(k, j + 1, floor - dip),
        mark(k - 1, j + 1, floor - dip),
        (j + k) % 7 === 0 ? C.floor : C.rubble,
      );
    }
  }
  const floor = crust(rows, 0);
  for (let j = 0; j < n; j++) {
    quad4(
      out,
      'rubble',
      mark(rows, j, g - 0.075),
      mark(rows, j + 1, g - 0.075),
      mark(rows, j + 1, floor),
      mark(rows, j, floor),
      C.darkStone,
    );
  }
  for (const side of [-1, 1]) {
    for (let k = 1; k <= rows; k++) {
      const a = p.width * 0.5 * mix(0.4, 0.967, (k - 1) / rows) * side,
        b = p.width * 0.5 * mix(0.4, 0.967, k / rows) * side;
      box(
        out,
        'blocks',
        F,
        [Math.min(a, b), Math.max(a, b), 0.012, 0.2],
        g - 0.08,
        crust(k, 0),
        C.rubble,
      );
    }
  }
  if (level >= 1) {
    box(
      out,
      'base',
      F,
      [-p.width * 0.384, p.width * 0.384, 0.025, 0.77],
      g - 0.069,
      g + 0.32,
      C.floor,
    );
    for (const u of [-p.width * 0.34, p.width * 0.339])
      box(out, 'blocks', F, [u - 0.46, u + 0.46, -0.21, 1.28], g - 0.08, g + 0.95, C.blocks);
  }
}

function timberForm(out, F, profile, depth, color) {
  const P = (p, d) => F.P(p[0], p[1], d);
  fan(
    out,
    'wood',
    profile.map((p) => P(p, depth)),
    color,
  );
  fan(
    out,
    'wood',
    [...profile].reverse().map((p) => P(p, -depth)),
    color,
  );
  for (const [i, a] of profile.entries()) {
    const b = profile[(i + 1) % profile.length];
    quad4(out, 'wood', P(b, depth), P(a, depth), P(a, -depth), P(b, -depth), color);
  }
}

function sculpture(out, level) {
  const { origin, axis, grade: g } = site.horse,
    F = facade(origin, axis);
  box(out, 'base', F, [-5.9, 5.6, -2.85, 2.85], g - 0.29, g + 0.21, C.darkStone);
  for (const [low, high] of [
    [-2.92, -2.12],
    [3.12, 2.44],
  ]) {
    for (const d of [-1.43, 1.43]) {
      const a = F.P(low, g + 0.21, d),
        b = F.P(high, g + 5.62, d * 0.86);
      beam(out, 'wood', a, b, 0.86, 1.24, C.wood);
      box(
        out,
        'trim',
        F,
        [low - 0.57, low + 0.57, d - 0.49, d + 0.49],
        g + 0.19,
        g + 0.5,
        C.woodEdge,
      );
    }
  }
  const profile = (p) => p.map(([u, y]) => [u, g + y]);
  timberForm(
    out,
    F,
    profile([
      [-3.52, 5.03],
      [3.13, 4.85],
      [4.21, 5.78],
      [4.31, 7.06],
      [3.49, 7.36],
      [-3.31, 7.35],
      [-3.69, 6.42],
    ]),
    1.87,
    C.wood,
  );
  timberForm(
    out,
    F,
    profile([
      [-3.32, 6.96],
      [-1.61, 7.0],
      [-1.67, 9.35],
      [-2.96, 11.55],
      [-4.07, 11.49],
      [-4.77, 10.56],
      [-4.61, 8.5],
    ]),
    0.73,
    C.wood,
  );
  box(out, 'wood', F, [4.03, 4.61, -0.36, 0.36], g + 4.1, g + 6.71, C.wood);
  for (const u of [-0.58, 2.52])
    box(out, 'wood', F, [u - 0.057, u + 0.057, -1.55, 1.55], g + 7.31, g + 10.23, C.wood);
  for (const [d, e] of [
    [-1.56, -1.45],
    [1.45, 1.56],
  ]) {
    box(out, 'wood', F, [-0.6, 2.57, d, e], g + 7.28, g + 9.13, C.wood);
    box(out, 'trim', F, [-0.6, 2.57, d, e], g + 9.92, g + 10.24, C.woodEdge);
    for (const u of [-0.55, 0.94, 2.48])
      box(out, 'wood', F, [u - 0.071, u + 0.071, d, e], g + 9.12, g + 9.94, C.wood);
  }
  box(out, 'wood', F, [-0.68, 2.7, -1.67, 1.67], g + 10.18, g + 10.38, C.shadow);
  const n = level >= 2 ? 7 : 4;
  for (let i = 0; i < n; i++) {
    const u = mix(-3.81, -1.96, i / (n - 1)),
      ym = g + 11.91 - (i / (n - 1)) * 2.78;
    box(out, 'trim', F, [u - 0.091, u + 0.092, -0.8, 0.8], ym - 0.51, ym, C.woodEdge);
  }
  if (level >= 2) {
    for (const d of [-1.87, 1.87])
      for (const u of [-2.47, -0.93, 0.84, 2.69])
        box(
          out,
          'wood',
          F,
          [u - 0.225, u + 0.225, d - 0.018, d + 0.018],
          g + 6.52,
          g + 7.05,
          C.shadow,
        );
    for (const d of [-0.733, 0.733])
      box(out, 'wood', F, [-4.43, -4.23, d - 0.018, d + 0.018], g + 10.14, g + 10.35, C.shadow);
  }
  if (level >= 1) {
    const a = F.P(-2.1, g + 0.25, 2.48),
      b = F.P(2.91, g + 5.92, 2.48);
    for (const d of [-0.48, 0.48]) {
      beam(
        out,
        'wood',
        F.P(-2.1, g + 0.25, 2.48 + d),
        F.P(2.91, g + 5.92, 2.48 + d),
        0.117,
        0.168,
        C.wood,
      );
      if (level >= 2) {
        beam(
          out,
          'trim',
          F.P(-2.1, g + 1.19, 2.48 + d),
          F.P(2.91, g + 6.82, 2.48 + d),
          0.073,
          0.092,
          C.woodEdge,
        );
        const v = 2.48 + d;
        for (let i = 0; i <= 5; i++) {
          const t = i / 5,
            u = mix(-2.1, 2.91, t),
            h = mix(a[1], b[1], t);
          box(
            out,
            'trim',
            F,
            [u - 0.043, u + 0.043, v - 0.04, v + 0.04],
            h - 0.04,
            h + 0.921,
            C.woodEdge,
          );
        }
      }
    }
    const flight = wallFace([a[0], a[2]], [b[0], b[2]]);
    const count = level >= 2 ? 22 : 11;
    for (let i = 0; i < count; i++) {
      const t = i / count,
        y = mix(a[1], b[1], t);
      fbox(
        out,
        'trim',
        flight,
        t * flight.length,
        (t + 0.61 / count) * flight.length,
        y - 0.085,
        y,
        -0.51,
        0.51,
        C.woodEdge,
      );
    }
  }
}

function build(out, level) {
  odeon(out, level);
  sculpture(out, level);
  for (const p of site.ruins) if (level >= 1 || p.height >= 3.04) standingRuin(out, p, level);
  for (const [i, p] of site.walls.entries())
    if (level >= 2 || (level === 1 && i % 2 === 0)) dryWall(out, p, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -13, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -13, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -13, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -13 });
export const buildMaster = buildCloseup;
