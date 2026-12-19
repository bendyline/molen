import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  slate: { slot: 'wall', graph: 'stone_drywall', roughness: 0.968 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.923 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.851 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.941 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.943 },
  ink: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.882 },
};
const {
  axis,
  front,
  shape: { church, annex },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const faces = (r) => r.map((a, i) => F(a, r[(i + 1) % r.length]));
const shell = (out, slot, ring, lo, hi, c, opts) =>
  extrude(out, slot, outwardRing(ring.map(X)), lo, hi, c, opts);
const fa = (out, slot, f, pts, c) => quad4(out, slot, ...pts.map((a) => f.P(...a)), c);
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const stone = rgb('8e8371'),
  slate = rgb('706e66'),
  rust = rgb('9d8068'),
  shale = rgb('63645e');
const plaster = rgb('c7ba9c'),
  fres = rgb('a49375'),
  trim = rgb('aa9c83'),
  ash = rgb('928b74');
const roof = rgb('4b4b48'),
  tin = rgb('585752'),
  wood = rgb('48392f'),
  dark = rgb('312b26');
const l = -5.116,
  r = 5.114,
  b = -2.646,
  f = 2.65,
  j = church.join,
  y0 = church.footing;
const main = rect(j, r, b, f),
  entry = rect(l, j + 0.024, b, f);
const panel = (out, slot, f, l, r, y0, y1, d, c) => {
  if (r - l > 0.001 && y1 - y0 > 0.001)
    fa(
      out,
      slot,
      f,
      [
        [l, y0, d],
        [r, y0, d],
        [r, y1, d],
        [l, y1, d],
      ],
      c,
    );
};
function apertures(out, f, walls, lo, hi, tier, color) {
  const band = (l, r, b, h) => panel(out, 'slate', f, l, r, b, h, 0, color);
  let previous = 0;
  for (const { x, width, y, spring, rise, depth, isDoor } of walls) {
    const radius = width * 0.5,
      L = x - radius,
      R = x + radius;
    band(previous, L, lo, hi);
    band(L, R, lo, y);
    panel(
      out,
      isDoor ? 'wood' : 'slate',
      f,
      L,
      R,
      y,
      hi,
      -depth,
      isDoor ? dark : tint(color, -0.101),
    );
    fa(
      out,
      'trim',
      f,
      [
        [L, y, -depth],
        [L, spring, -depth],
        [L, spring, 0],
        [L, y, 0],
      ],
      trim,
    );
    fa(
      out,
      'trim',
      f,
      [
        [R, y, 0],
        [R, spring, 0],
        [R, spring, -depth],
        [R, y, -depth],
      ],
      trim,
    );
    const n = tier === 0 ? 4 : tier === 1 ? 6 : 10;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 - i / n),
        b = Math.PI * (1 - (i + 1) / n),
        u = x + radius * Math.cos(a),
        v = x + radius * Math.cos(b);
      const H = spring + rise * Math.sin(a),
        K = spring + rise * Math.sin(b);
      fa(
        out,
        'slate',
        f,
        [
          [u, H, 0],
          [v, K, 0],
          [v, hi, 0],
          [u, hi, 0],
        ],
        color,
      );
      fa(
        out,
        'slate',
        f,
        [
          [v, K, 0],
          [u, H, 0],
          [u, H, -depth],
          [v, K, -depth],
        ],
        tint(color, -0.035),
      );
    }
    if (isDoor && tier > 0) {
      const edges = [L - 0.069, R - 0.004];
      for (const q of edges)
        fbox(
          out,
          'trim',
          f,
          q,
          q + 0.071,
          y - 0.002,
          spring + 0.098,
          -0.082,
          0.048,
          tint(trim, 0.038),
        );
      if (tier > 1) {
        for (let k = 1; k <= 5; k++) {
          const u = L + (width * k) / 6;
          fbox(
            out,
            'wood',
            f,
            u - 0.012,
            u + 0.016,
            y + 0.022,
            spring + 0.026,
            -depth + 0.004,
            -depth + 0.021,
            tint(wood, 0.026 * (k % 3)),
          );
        }
        fbox(
          out,
          'ink',
          f,
          x + 0.22,
          x + 0.304,
          y + 0.754,
          y + 0.792,
          -depth + 0.02,
          -depth + 0.041,
          tint(dark, 0.069),
        );
      }
    }
    previous = R;
  }
  band(previous, f.length, lo, hi);
}
function stones(out, f, y0, y1, tier, phase, plasterFace = false) {
  const rows = tier > 1 ? 9 : 4,
    count = tier > 1 ? 15 : 7;
  for (let row = 0; row < rows; row++)
    for (let k = 0; k < count; k++) {
      const u = f.length * ((k + 0.122 + ((k * 19 + row * 7 + phase) % 23) * 0.011) / count);
      const v = lerp(y0, y1, (row + 0.131 + ((k * 11 + row * 7 + phase) % 17) * 0.019) / rows);
      const w = Math.min(f.length - 0.027 - u, 0.101 + (0.507 * ((k * 7 + row * 23) % 43)) / 43);
      const h = 0.065 + (0.122 * ((k * 7 + row * 3) % 29)) / 29;
      const c = [rust, stone, slate, shale, trim][(k * 11 + row * 7 + phase) % 5];
      if (plasterFace && row > rows * 0.42 && (k + row) % 3 !== 2) continue;
      if (w > 0.018)
        fa(
          out,
          'slate',
          f,
          [
            [u, v, 0.011],
            [u + w, v + 0.018, 0.011],
            [u + w * 0.872, v + h, 0.011],
            [u + w * 0.109, v + h * 0.804, 0.011],
          ],
          tint(
            c.map((v, i) => lerp(v, stone[i], 0.278)),
            (((k * 13 + row * 11) % 29) - 14) * 0.003,
          ),
        );
    }
}
function weatheredPlaster(out, wall, side, tier) {
  const lo =
    side === 0
      ? [3.669, 3.86, 3.557, 3.931, 3.488, 3.859]
      : [2.85, 2.237, 2.768, 2.411, 2.768, 2.992];
  const n = lo.length - 1;
  for (let i = 0; i < n; i++) {
    const left = (wall.length * i) / n,
      right = (wall.length * (i + 1)) / n;
    fa(
      out,
      'plaster',
      wall,
      [
        [left, lo[i], 0.014],
        [right, lo[i + 1], 0.014],
        [right, church.eave - 0.061, 0.014],
        [left, church.eave - 0.061, 0.014],
      ],
      tint(plaster, ((i % 3) - 1) * 0.024),
    );
  }
  if (tier > 0 && side !== 0) {
    // Hand-colored local flecks suggest surviving lime and pigment on the north wall.
    for (const [u, y, w, h, d] of [
      [0.119, 4.92, 0.263, 0.228, -0.037],
      [0.195, 4.79, 0.23, 0.197, -0.048],
      [0.257, 4.69, 0.119, 0.13, -0.019],
      [0.317, 4.83, 0.263, 0.174, 0.011],
      [0.417, 4.731, 0.296, 0.204, 0.043],
    ]) {
      const center = wall.length * u,
        ct = tint(fres, d + 0.023);
      const local = Math.max(0, tier - 1),
        count = 7 + local * 2;
      fan(
        out,
        'plaster',
        Array.from({ length: count }, (_, i) => {
          const t = (2 * Math.PI * i) / count,
            shape = 0.76 + (0.21 * ((i * 7) % 11)) / 11;
          return wall.P(center + w * Math.cos(t) * shape, y + h * Math.sin(t) * shape, 0.022);
        }),
        ct,
      );
      if (tier > 1)
        for (let i = 0; i < 4; i++) {
          const a = center + (i - 1.5) * w * 0.326;
          fa(
            out,
            'plaster',
            wall,
            [
              [a - 0.022, y - h * 0.52, 0.025],
              [a + 0.028, y - h * 0.52, 0.025],
              [a + 0.019, y + h * 0.62, 0.025],
              [a - 0.018, y + h * 0.432, 0.025],
            ],
            tint(plaster, -0.112 + d * 0.37),
          );
        }
    }
    for (let k = 1; k < 28; k++) {
      const x = wall.length * (0.027 + ((k * 17) % 41) / 46),
        y = 1.71 + (1.68 * ((k * 21) % 37)) / 37;
      const w = 0.139 + (0.261 * ((k * 19) % 31)) / 31,
        h = 0.087 + (0.219 * ((k * 13) % 31)) / 31;
      fa(
        out,
        k % 4 === 0 ? 'slate' : 'plaster',
        wall,
        [
          [x, y, 0.02],
          [x + w, y + 0.03, 0.02],
          [x + w * 0.89, y + h, 0.02],
          [x + w * 0.149, y + h * 0.85, 0.02],
        ],
        k % 4 === 0 ? tint(shale, -0.008) : tint(plaster, ((k % 5) - 2) * 0.031),
      );
    }
  }
}
function sheets(out, l, r, eave, ridge, tier, color) {
  const half = (f - b) * 0.5,
    center = (f + b) * 0.5,
    over = 0.378;
  const roofline = (v) => ridge - ((ridge - eave) * Math.abs(v - center)) / half;
  gableRoof(out, 'metal', X([l, center]), X([r, center]), 2 * half, eave, ridge, color, {
    overhang: over,
    endSlot: 'slate',
    endColor: tint(stone, -0.028),
  });
  for (const side of [-1, 1]) {
    const outer = center + side * (half + over);
    const panel = [
      P(l - over, roofline(outer) - 0.041, outer),
      P(r + over, roofline(outer) - 0.041, outer),
      P(r + over, ridge - 0.041, center),
      P(l - over, ridge - 0.041, center),
    ];
    if (side < 0) panel.reverse();
    quad4(out, 'metal', ...panel, tint(color, -0.061));
  }
  if (tier > 0) {
    const n = Math.max(2, Math.ceil((r - l) / (tier > 1 ? 0.624 : 1.269)));
    for (const side of [-1, 1]) {
      const outer = center + side * (half + over - 0.032);
      for (let i = 0; i <= n; i++) {
        const x = l - 0.27 + ((r - l + 0.54) * i) / n;
        beam(
          out,
          'metal',
          P(x, roofline(center + side * 0.032) + 0.026, center + side * 0.032),
          P(x, roofline(outer) + 0.024, outer),
          0.043,
          0.034,
          tint(color, (i % 3) * 0.019 + 0.017),
        );
      }
      beam(
        out,
        'metal',
        P(l - 0.341, roofline(outer) - 0.013, outer),
        P(r + 0.342, roofline(outer) - 0.013, outer),
        0.091,
        0.057,
        tint(color, -0.048),
      );
    }
    beam(
      out,
      'metal',
      P(l - 0.368, ridge + 0.029, center),
      P(r + 0.37, ridge + 0.029, center),
      0.123,
      0.051,
      tint(color, 0.093),
    );
  }
}
function sanctuary(out, tier) {
  const fs = faces(main),
    wallTop = church.eave;
  const S = fs[0];
  const south = [S.length * 0.303, S.length * 0.578].map((x, i) => ({
    x,
    width: 0.641 + i * 0.035,
    y: i ? 0.064 + 0.37 : 0.608,
    spring: i ? 2.771 : 2.665,
    rise: 0.561,
    depth: 0.119 + i * 0.017,
  }));
  apertures(out, S, south, y0, wallTop, tier, stone);
  if (tier > 0)
    for (const a of south) {
      const x = a.x,
        w = a.width * 0.5;
      fbox(
        out,
        'trim',
        S,
        x - w - 0.105,
        x - w - 0.025,
        a.y - 0.022,
        a.spring + 0.055,
        -0.054,
        0.035,
        ash,
      );
      fbox(
        out,
        'trim',
        S,
        x + w + 0.022,
        x + w + 0.109,
        a.y - 0.028,
        a.spring + 0.061,
        -0.052,
        0.038,
        rust,
      );
    }
  for (const i of [1, 2, 3])
    panel(
      out,
      'slate',
      fs[i],
      0,
      fs[i].length,
      y0,
      wallTop,
      0,
      tint(stone, i === 1 ? -0.057 : 0.009),
    );
  weatheredPlaster(out, S, 0, tier);
  weatheredPlaster(out, fs[2], 2, tier);
  if (tier > 0) {
    stones(out, fs[2], -0.2, 2.59, tier, 3, true);
    // Only mark the sides of the pair of real south niches, leaving the recessed volumes intact.
    const left = F(main[0], [j + 1.546, b]),
      right = F([r - 2.13, b], main[1]);
    const middle = F([j + 2.654, b], [j + 3.828, b]);
    stones(out, left, -0.809, 4.54, tier, 15);
    stones(out, middle, 0.296, 3.84, tier, 26);
    stones(out, right, 0.744, 4.292, tier, 19);
    stones(out, fs[1], 1.43, 5.217, tier, 24);
    stones(out, fs[3], 3.379, 5.201, tier, 21);
  }
  const East = fs[1];
  opening(out, East, East.length * 0.492, 3.062, 0.173, 1.256, {
    head: 'round',
    d: 0.017,
    glassSlot: 'ink',
    glass: dark,
    frameSlot: 'trim',
    frame: ash,
    frameWidth: tier > 1 ? 0.061 : 0,
    sill: false,
  });
  const West = fs[3];
  opening(out, West, West.length * 0.547, 4.114, 0.385, 0.707, {
    head: 'round',
    d: 0.022,
    glassSlot: 'ink',
    glass: dark,
    frameSlot: 'slate',
    frame: trim,
    frameWidth: tier > 1 ? 0.078 : 0,
    sill: false,
  });
  sheets(out, j, r, church.eave, church.ridge, tier, roof);
}
function annexBuilding(out, tier) {
  const fs = faces(entry),
    S = fs[0],
    x = annex.southDoorU - l;
  const y = annex.threshold,
    jamb = y + annex.doorHeight - 0.287;
  apertures(
    out,
    S,
    [{ x, width: annex.doorWidth, y, spring: jamb, rise: 0.287, depth: 0.281, isDoor: true }],
    y0,
    annex.eave,
    tier,
    tint(stone, 0.016),
  );
  for (const i of [1, 2, 3])
    panel(
      out,
      'slate',
      fs[i],
      0,
      fs[i].length,
      y0,
      annex.eave,
      0,
      tint(stone, ((i % 3) - 1) * 0.034),
    );
  if (tier > 1) {
    stones(out, fs[2], -0.9, 1.623, tier, 20);
    stones(out, fs[3], -1.36, 1.623, tier, 16);
  }
  sheets(out, l, j + 0.052, annex.eave, annex.ridge, tier, tin);
  shell(
    out,
    'trim',
    rect(annex.southDoorU - 0.621, annex.southDoorU + 0.629, b - 0.351, b + 0.052),
    y - 0.358,
    y,
    trim,
  );
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  sanctuary(out, tier);
  annexBuilding(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
