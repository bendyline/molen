import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { apron, footing, outline, ramp, stair } from './plan.mjs';
import { outward as outwardFaces } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.67 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const tint = Object.fromEntries(
  Object.entries({
    brick: 'ab5d49',
    red: 'a35847',
    darker: '8c4d42',
    trim: '6b8c84',
    roof: '698c82',
    roofBand: '698980',
    roofLight: '779a90',
    rise: '55816e',
    glass: '5e7682',
    mullion: 'a5aaa7',
    stone: 'd5d5cc',
    footing: '979d98',
    paving: 'b7b6a9',
    apron: 'c2c2b7',
    sill: 'a7aba6',
  }).map(([k, v]) => [k, rgb(v)]),
);
const up = [0, 1, 0];
const ceiling = 7.98;
const pt = ([x, z], y) => [x, y, z];
const lerp = (a, b, t) => a + (b - a) * t;
const tintBrick = [tint.brick, tint.red, tint.brick, tint.red, tint.darker];
function face(out, slot, points, toward, color) {
  const raw = normalFor(points[0], points[1], points[2]);
  const dot = raw.reduce((sum, n, i) => sum + n * toward[i], 0);
  quad(out, slot, points, dot < 0 ? raw.map((n) => -n) : raw, color);
}
function perimeter() {
  const frontZ = outline[0][1];
  const front = [outline[0], [2, frontZ], [-3, frontZ], [-27, frontZ], outline[1]];
  return [...front, ...outline.slice(2)];
}
function bands(out, tier) {
  const boundary = perimeter();
  const z = outline[0][1];
  for (const [i, a] of boundary.entries()) {
    const b = boundary[(i + 1) % boundary.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      outward = [dz, 0, -dx],
      length = Math.hypot(dx, dz);
    function wall(slot, y0, y1, color) {
      const points = [pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)];
      const normal = normalFor(points[0], points[1], points[2]);
      const n =
        normal[0] * outward[0] + normal[2] * outward[2] < 0 ? normal.map((v) => -v) : normal;
      out.addQuad(
        slot,
        'metric:uv',
        points,
        n,
        [
          [0, y0],
          [length, y0],
          [length, y1],
          [0, y1],
        ],
        color,
      );
    }
    if (i === 2) {
      wall('brick', 6.62, ceiling, tint.brick);
      continue;
    }
    wall('stone', footing, 1.03, tint.footing);
    const glazed = i < 2 && a[1] === z && b[1] === z;
    if (glazed) {
      wall('brick', 1.03, 2.64, tint.red);
      wall('glass', 2.64, 5.72, tint.glass);
      wall('brick', 5.72, ceiling, tint.brick);
    } else {
      wall('brick', 1.03, ceiling, tintBrick[i % tintBrick.length]);
    }
    wall('roof', ceiling, ceiling + 0.29, tint.trim);
    if (tier >= 1 && length > 15 && !glazed) {
      const a1 = [a[0] + (outward[0] * 0.019) / length, a[1] + (outward[2] * 0.019) / length];
      const b1 = [b[0] + (outward[0] * 0.019) / length, b[1] + (outward[2] * 0.019) / length];
      face(
        out,
        'brick',
        [
          pt(a1, ceiling - 0.62),
          pt(b1, ceiling - 0.62),
          pt(b1, ceiling - 0.45),
          pt(a1, ceiling - 0.45),
        ],
        outward,
        tint.darker,
      );
    }
  }
}
function cap(out) {
  const triangles = earcut(outline.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const points = triangles.slice(i, i + 3).map((index) => pt(outline[index], ceiling + 0.235));
    const p = normalFor(...points)[1] < 0 ? [points[0], points[2], points[1]] : points;
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      up,
      p.map(([x, , z]) => [x * 0.06, z * 0.06]),
      tint.roof,
    );
  }
}
function monitor(out, x0, x1, z0, z1, h, tier) {
  const middle = (z0 + z1) / 2;
  box(out, 'roof', [x0, 8.195, z0], [x1, 8.51, z1], tint.trim);
  for (const [a, b, color] of [
    [z0, middle, tint.roofLight],
    [middle, z1, tint.roofBand],
  ]) {
    const y0 = a === middle ? h : 8.51,
      y1 = b === middle ? h : 8.51;
    face(
      out,
      'roof',
      [
        [x0, y0, a],
        [x1, y0, a],
        [x1, y1, b],
        [x0, y1, b],
      ],
      up,
      color,
    );
  }
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    let p = [
      [x, 8.51, z0],
      [x, h, middle],
      [x, 8.51, z1],
    ];
    if (normalFor(...p)[0] * s < 0) p = [p[0], p[2], p[1]];
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      [s, 0, 0],
      [
        [0, 0],
        [0.5, 1],
        [1, 0],
      ],
      tint.rise,
    );
  }
  if (tier >= 2) {
    const pieces = [0, 0, 7, 10][tier];
    for (let i = 1; i < pieces; i++) {
      const x = lerp(x0, x1, i / pieces);
      const d = 0.065;
      face(
        out,
        'roof',
        [
          [x - d, 8.536, z0],
          [x + d, 8.536, z0],
          [x + d, h + 0.02, middle],
          [x - d, h + 0.02, middle],
        ],
        up,
        tint.trim,
      );
      face(
        out,
        'roof',
        [
          [x - d, h + 0.02, middle],
          [x + d, h + 0.02, middle],
          [x + d, 8.536, z1],
          [x - d, 8.536, z1],
        ],
        up,
        tint.trim,
      );
    }
  }
}
function porch(out, tier) {
  const x0 = stair.x[0],
    x1 = stair.x.at(-1),
    z0 = 23.9,
    z1 = 32.1;
  const floor = stair.deck;
  box(out, 'concrete', [x0, footing, z0], [x1, floor, 34.25], tint.paving);
  box(out, 'glass', [x0, floor, z0], [x1, 6.25, z0 + 0.15], tint.glass);
  box(out, 'concrete', [x0 - 0.65, 6.18, z0 - 0.04], [x1 + 0.65, 6.66, z1], tint.stone);
  box(out, 'roof', [x0 - 0.67, 6.658, z0 - 0.055], [x1 + 0.67, 6.775, z1 + 0.04], tint.trim);
  for (const x of [-26.15, -20.45, -14.75, -9.05, -3.85]) {
    box(out, 'concrete', [x - 0.39, floor, z1 - 1.58], [x + 0.39, 6.22, z1 - 0.74], tint.stone);
  }
  if (tier >= 1) {
    for (const x of [-23.3, -17.6, -11.9, -6.2]) {
      box(out, 'frame', [x - 0.055, floor, z0 + 0.16], [x + 0.055, 6.22, z0 + 0.23], tint.mullion);
    }
  }
}
function steps(out, tier) {
  const count = [4, 7, 9, stair.stairs][tier];
  const top = 34.25;
  const lower = stair.footZ;
  const y = (i, step) => lerp(stair.profile[i], stair.deck, step / count);
  for (let i = 0; i < stair.x.length - 1; i++) {
    const x0 = stair.x[i],
      x1 = stair.x[i + 1];
    face(
      out,
      'stone',
      [
        [x0, footing, lower],
        [x1, footing, lower],
        [x1, y(i + 1, 0), lower],
        [x0, y(i, 0), lower],
      ],
      [0, 0, 1],
      tint.sill,
    );
    for (let j = 0; j < count; j++) {
      const z0 = lerp(lower, top, j / count),
        z1 = lerp(lower, top, (j + 1) / count);
      const a = y(i, j),
        b = y(i + 1, j),
        c = y(i + 1, j + 1),
        d = y(i, j + 1);
      face(
        out,
        'concrete',
        [
          [x0, a, z0],
          [x1, b, z0],
          [x1, b, z1],
          [x0, a, z1],
        ],
        up,
        tint.apron,
      );
      face(
        out,
        'stone',
        [
          [x0, a, z1],
          [x1, b, z1],
          [x1, c, z1],
          [x0, d, z1],
        ],
        [0, 0, 1],
        tint.sill,
      );
      if (i === 0)
        face(
          out,
          'stone',
          [
            [x0, footing, z0],
            [x0, a, z0],
            [x0, a, z1],
            [x0, footing, z1],
          ],
          [-1, 0, 0],
          tint.sill,
        );
      if (i === stair.x.length - 2)
        face(
          out,
          'stone',
          [
            [x1, footing, z0],
            [x1, b, z0],
            [x1, b, z1],
            [x1, footing, z1],
          ],
          [1, 0, 0],
          tint.sill,
        );
    }
  }
}
function accessibilityRamp(out, tier) {
  const { x0, x1, z0, z1, deck, toes } = ramp;
  const p = [
    [x0, deck, z0],
    [x1, toes[0], z0],
    [x1, toes[1], z1],
    [x0, deck, z1],
  ];
  face(out, 'concrete', p, up, tint.paving);
  for (const [a, b, s] of [
    [p[0], p[1], -1],
    [p[3], p[2], 1],
  ]) {
    face(out, 'stone', [[a[0], footing, a[2]], [b[0], footing, b[2]], b, a], [0, 0, s], tint.sill);
    if (tier >= 2) {
      for (const t of [0.035, 0.26, 0.51, 0.76, 0.96]) {
        const x = lerp(a[0], b[0], t),
          y = lerp(a[1], b[1], t),
          z = a[2] + s * 0.038;
        box(out, 'frame', [x - 0.028, y, z - 0.03], [x + 0.028, y + 0.85, z + 0.03], tint.mullion);
      }
      for (const rise of [0.86, 0.64]) {
        tube(
          out,
          'frame',
          [a[0] + 0.4, a[1] + rise, a[2]],
          [b[0] - 0.5, b[1] + rise, b[2]],
          0.037,
          tint.mullion,
          5,
        );
      }
    }
  }
  face(out, 'stone', [[x1, footing, z0], [x1, footing, z1], p[2], p[1]], [1, 0, 0], tint.sill);
}
function landing(out) {
  for (let j = 0; j < apron.z.length - 1; j++) {
    const z0 = apron.z[j],
      z1 = apron.z[j + 1];
    const color = j % 2 === 0 ? tint.paving : tint.apron;
    for (let i = 0; i < stair.x.length - 1; i++) {
      const x0 = stair.x[i],
        x1 = stair.x[i + 1];
      const a = [x0, apron.profile[j][i], z0],
        b = [x1, apron.profile[j][i + 1], z0];
      const c = [x1, apron.profile[j + 1][i + 1], z1],
        d = [x0, apron.profile[j + 1][i], z1];
      face(out, 'concrete', [a, b, c, d], up, color);
      if (j === apron.z.length - 2)
        face(
          out,
          'stone',
          [[d[0], d[1] - 0.22, d[2]], [c[0], c[1] - 0.22, c[2]], c, d],
          [0, 0, 1],
          tint.sill,
        );
    }
  }
}
function draw(out, tier) {
  bands(out, tier);
  cap(out);
  monitor(out, -41.2, 57.4, -28.1, -16.7, 9.7, tier);
  monitor(out, -40.4, 54.2, -13.65, -2.12, 9.36, tier);
  monitor(out, -69.85, -44.65, 1.3, 24.1, 9.12, tier);
  porch(out, tier);
  steps(out, tier);
  accessibilityRamp(out, tier);
  landing(out);
}
export const buildSkyline = outwardFaces((out) => draw(out, 0), { grade: -2 });
export const buildDistrict = outwardFaces((out) => draw(out, 1), { grade: -2 });
export const buildStreet = outwardFaces((out) => draw(out, 2), { grade: -2 });
export const buildCloseup = outwardFaces((out) => draw(out, 3), { grade: -2 });
