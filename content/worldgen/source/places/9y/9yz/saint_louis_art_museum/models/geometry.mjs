import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { footing, outline, stair } from './plan.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.64 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.89 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.84 },
};
const palette = Object.fromEntries(
  Object.entries({
    stone: 'c4c1af',
    light: 'd6d0bc',
    sanded: 'c3baaa',
    warm: 'c3b6a3',
    foundation: 'acaa9e',
    shadow: 'b3a997',
    eave: 'd6cdb9',
    darkTrim: '90867a',
    roof: '697a77',
    roofEdge: '748784',
    glass: '516874',
    glassLight: '72888b',
    gate: '51473c',
    band: 'a19a84',
    bronze: '756d52',
    step: 'bdbdb4',
    risers: 'a6a59a',
  }).map(([k, v]) => [k, rgb(v)]),
);
const up = [0, 1, 0],
  front = [0, 0, 1];
const pt = ([x, z], y) => [x, y, z];
const lerp = (a, b, t) => a + (b - a) * t;
function face(out, slot, points, toward, tint) {
  const n = normalFor(points[0], points[1], points[2]);
  const dot = n.reduce((sum, v, i) => sum + v * toward[i], 0);
  quad(out, slot, points, dot < 0 ? n.map((v) => -v) : n, tint);
}
function triangle(out, slot, points, toward, tint) {
  const n = normalFor(...points);
  const p =
    n.reduce((s, v, i) => s + v * toward[i], 0) < 0 ? [points[0], points[2], points[1]] : points;
  out.addTriangle(
    slot,
    'palette:#ffffff',
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}
const ccw =
  outline.reduce((sum, [x, z], i) => {
    const [p, q] = outline[(i + 1) % outline.length];
    return sum + x * q - z * p;
  }, 0) >= 0;
function wallBand(out, a, b, y0, y1, color, slot = 'limestone') {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz);
  if (len < 0.002) return;
  const n = [dz / len, 0, -dx / len];
  const p = [pt(a, y0), pt(b, y0), pt(b, y1), pt(a, y1)];
  const outward = ccw ? n : n.map((v) => -v);
  out.addQuad(
    slot,
    'metric:uv',
    p,
    outward,
    [
      [0, y0],
      [len, y0],
      [len, y1],
      [0, y1],
    ],
    color,
  );
}
function lowGalleries(out, tier) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const main = a[1] > 28.99 && b[1] > 28.99 && Math.abs(a[0] - b[0]) > 20;
    wallBand(out, a, b, footing, 1.34, palette.foundation);
    if (tier === 0) {
      wallBand(out, a, b, main ? 11.74 : 1.34, 13.0, palette.stone);
      continue;
    }
    if (!main) wallBand(out, a, b, 1.34, 11.74, i % 3 === 1 ? palette.sanded : palette.stone);
    wallBand(out, a, b, 11.74, 12.17, palette.eave, 'carved');
    wallBand(out, a, b, 12.17, 12.53, palette.light);
    wallBand(out, a, b, 12.53, 13.0, palette.stone);
    if (tier > 0 && !main) {
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const d = Math.hypot(dx, dz);
      if (d > 2) {
        const n = ccw ? 1 : -1;
        const bump = (p) => [p[0] + (0.018 * n * dz) / d, p[1] - (0.018 * n * dx) / d];
        wallBand(out, bump(a), bump(b), 1.61, 1.84, palette.eave, 'carved');
        wallBand(out, bump(a), bump(b), 10.69, 10.87, palette.shadow);
      }
    }
  }
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3)
    triangle(
      out,
      'roof',
      indices.slice(i, i + 3).map((j) => pt(outline[j], 12.965)),
      up,
      palette.roof,
    );
}
function pier(out, x, z, base, top, r, tier, ionic = false) {
  if (tier === 0) {
    box(out, 'limestone', [x - r, base, z - r], [x + r, top, z + r], palette.light);
    return;
  }
  const tone = ionic ? palette.stone : palette.light;
  box(
    out,
    'limestone',
    [x - r * 1.38, base, z - r * 1.38],
    [x + r * 1.38, base + 0.35, z + r * 1.38],
    palette.eave,
  );
  box(
    out,
    'carved',
    [x - r * 1.12, base + 0.36, z - r * 1.12],
    [x + r * 1.12, base + 0.61, z + r * 1.12],
    tone,
  );
  tube(out, 'carved', [x, base + 0.61, z], [x, top - 0.81, z], r, tone, [6, 8, 12, 16][tier]);
  const crown = ionic ? r * 1.32 : r * 1.44;
  tube(out, 'carved', [x, top - 0.98, z], [x, top - 0.69, z], r * 0.91, tone, [6, 8, 12, 16][tier]);
  box(
    out,
    'limestone',
    [x - crown, top - 0.68, z - crown],
    [x + crown, top - 0.24, z + crown],
    palette.light,
  );
  box(
    out,
    'carved',
    [x - crown * 1.12, top - 0.24, z - crown * 1.12],
    [x + crown * 1.12, top, z + crown * 1.12],
    palette.eave,
  );
  if (tier >= 2) {
    const ribs = ionic ? 8 : 12;
    for (let i = 0; i < ribs; i++) {
      const a = (2 * Math.PI * i) / ribs;
      const vx = x + Math.cos(a) * (r - 0.024),
        vz = z + Math.sin(a) * (r - 0.024);
      tube(out, 'carved', [vx, base + 0.66, vz], [vx, top - 0.98, vz], 0.045, palette.stone, 4);
    }
  }
}
function arch(out, { x, z, base, spring, rx, ry, trim }, tier, tinted = palette.glass) {
  const count = [4, 8, 16, 22][tier];
  const p = (i, outer) => {
    const a = (i * Math.PI) / count;
    return [
      x + Math.cos(a) * (rx + (outer ? trim : 0)),
      spring + Math.sin(a) * (ry + (outer ? trim : 0)),
      z + (outer ? 0.06 : 0),
    ];
  };
  if (base < spring) {
    face(
      out,
      'glass',
      [
        [x - rx, base, z],
        [x + rx, base, z],
        [x + rx, spring, z],
        [x - rx, spring, z],
      ],
      front,
      tinted,
    );
    for (const side of [-1, 1]) {
      const e = x + side * rx;
      box(
        out,
        'limestone',
        [Math.min(e, e + side * trim), base, z],
        [Math.max(e, e + side * trim), spring, z + 0.09],
        palette.eave,
      );
    }
    box(
      out,
      'carved',
      [x - rx - trim, base - 0.17, z],
      [x + rx + trim, base + 0.02, z + 0.12],
      palette.light,
    );
  }
  for (let i = 0; i < count; i++) {
    triangle(out, 'glass', [[x, spring, z], p(i, false), p(i + 1, false)], front, tinted);
    face(
      out,
      'limestone',
      [p(i, false), p(i + 1, false), p(i + 1, true), p(i, true)],
      front,
      i % 3 === 1 ? palette.stone : palette.eave,
    );
  }
  if (tier >= 1) {
    for (const k of tier === 1 ? [0] : [-0.66, -0.33, 0, 0.33, 0.66]) {
      const xx = x + k * rx;
      const top = spring + ry * Math.sqrt(1 - k * k);
      const y0 = Math.max(base, spring - ry * 0.18);
      box(
        out,
        'steel',
        [xx - 0.028, y0, z + 0.016],
        [xx + 0.028, top, z + 0.052],
        palette.darkTrim,
      );
    }
    box(
      out,
      'bronze',
      [x - rx, spring - 0.034, z + 0.013],
      [x + rx, spring + 0.034, z + 0.05],
      palette.bronze,
    );
  }
}
function sillPiers(out, tier) {
  for (const side of [-1, 1]) {
    for (const x0 of tier === 0 ? [27.5] : [20.7, 28.1, 34.75]) {
      const x = x0 * side;
      arch(out, { x, z: 25.73, base: 2.15, spring: 6.41, rx: 1.54, ry: 1.79, trim: 0.25 }, tier);
      if (tier > 0) tube(out, 'carved', [x, 9.35, 25.79], [x, 9.35, 25.94], 0.335, palette.eave, 8);
    }
    const c = side * 41.7;
    const p = (u, y, z) => [c + u, y, z];
    const z = 26.88;
    box(out, 'limestone', p(-4.12, 1.73, z - 0.3), p(4.12, 10.5, z - 0.16), palette.stone);
    arch(
      out,
      { x: c, z: z - 0.11, base: 2.76, spring: 6.45, rx: 1.48, ry: 1.56, trim: 0.27 },
      tier,
      palette.glassLight,
    );
    for (const offset of [-3.45, 3.45])
      pier(out, c + offset, z + 0.11, 2.13, 9.95, 0.41, tier, true);
    box(out, 'carved', p(-4.55, 9.93, z - 0.22), p(4.55, 10.47, z + 0.74), palette.eave);
    triangle(
      out,
      'limestone',
      [p(-4.55, 10.47, z + 0.49), p(4.55, 10.47, z + 0.49), p(0, 12.27, z + 0.49)],
      front,
      palette.sanded,
    );
    for (const sign of [-1, 1]) {
      const [a, b] = [p(0, 12.24, z + 0.51), p(sign * 4.54, 10.45, z + 0.51)];
      tube(out, 'carved', a, b, 0.105, palette.eave, 4);
    }
  }
}
function sculptureHall(out, tier) {
  const z0 = -24.4,
    z1 = 26.42;
  const wallY = 20.56,
    der = 15.34;
  box(out, 'limestone', [-der, 12.93, z0], [der, wallY, z1], palette.stone);
  for (const side of [-1, 1]) {
    const x = side * der;
    box(out, 'carved', [x - 0.114, 19.87, z0], [x + 0.114, 20.06, z1], palette.eave);
    for (const z of [-16, -8, 0, 8, 16]) {
      const normal = [side, 0, 0];
      const plane = x + side * 0.014;
      const spring = 18.17;
      const width = 1.87;
      face(
        out,
        'glass',
        [
          [plane, 16.17, z - width],
          [plane, 16.17, z + width],
          [plane, tier === 0 ? 19.18 : spring, z + width],
          [plane, tier === 0 ? 19.18 : spring, z - width],
        ],
        normal,
        palette.glass,
      );
      if (tier === 0) continue;
      const divisions = [0, 5, 7, 9][tier];
      const arch = (i, extra) => {
        const angle = (Math.PI * i) / divisions;
        return [
          plane + side * extra * 0.3,
          spring + Math.sin(angle) * (1.42 + extra),
          z + Math.cos(angle) * (width + extra),
        ];
      };
      for (let i = 0; i < divisions; i++) {
        triangle(
          out,
          'glass',
          [[plane, spring, z], arch(i, 0), arch(i + 1, 0)],
          normal,
          palette.glass,
        );
        face(
          out,
          'limestone',
          [arch(i, 0), arch(i + 1, 0), arch(i + 1, 0.17), arch(i, 0.17)],
          normal,
          palette.eave,
        );
      }
    }

    face(
      out,
      'roof',
      [
        [0, 27.1, z0 - 0.25],
        [side * 15.6, 20.46, z0 - 0.25],
        [side * 15.6, 20.46, z1 + 0.17],
        [0, 27.1, z1 + 0.17],
      ],
      up,
      palette.roof,
    );
    if (tier >= 2) {
      for (const z of [-18.2, -9.1, 0, 9.1, 18.2]) {
        const a = [0, 27.078, z],
          b = [side * 15.48, 20.51, z];
        tube(out, 'roof', a, b, 0.047, palette.roofEdge, 4);
      }
    }
  }
  for (const [z, faceDirection] of [
    [z0, -1],
    [z1, 1],
  ]) {
    triangle(
      out,
      'limestone',
      [
        [-15.34, 20.5, z],
        [15.34, 20.5, z],
        [0, 27.05, z],
      ],
      [0, 0, faceDirection],
      palette.stone,
    );
  }
}
function portico(out, tier) {
  const floor = stair.deck;
  box(out, 'carved', [-15.37, footing, 25.67], [15.37, floor, 29.3], palette.step);
  box(out, 'limestone', [-15.35, 1.35, 25.68], [15.35, 13.28, 25.86], palette.stone);
  box(out, 'limestone', [-15.34, 13.08, 26.39], [15.34, 20.67, 28.14], palette.stone);
  box(out, 'carved', [-15.26, 20.52, 27.58], [15.26, 21.29, 28.82], palette.eave);
  arch(
    out,
    { x: 0, z: 28.19, base: 13.22, spring: 16.22, rx: 8.94, ry: 4.21, trim: 0.48 },
    tier,
    palette.glassLight,
  );
  for (const x of [-7.65, 0, 7.65]) {
    if (tier === 0) {
      box(out, 'glass', [x - 2.15, floor, 25.9], [x + 2.15, 8.4, 26.02], palette.gate);
      continue;
    }
    arch(
      out,
      { x, z: 25.94, base: floor, spring: 6.92, rx: 2.08, ry: 2.06, trim: 0.46 },
      tier,
      palette.gate,
    );
    if (tier >= 2) {
      for (const v of [-1.34, -0.68, 0, 0.68, 1.34]) {
        box(
          out,
          'bronze',
          [x + v - 0.037, floor, 25.977],
          [x + v + 0.037, 6.92, 26.045],
          palette.bronze,
        );
      }
      box(out, 'carved', [x - 2.38, 9.36, 26.09], [x + 2.38, 9.66, 26.44], palette.shadow);
    }
  }
  for (const x of [-12.2, -7.33, -2.44, 2.44, 7.33, 12.2])
    pier(out, x, 28.02, floor, 12.17, 0.67, tier);
  box(out, 'limestone', [-15.49, 11.99, 26.0], [15.49, 12.45, 29.14], palette.light);
  box(out, 'carved', [-15.38, 12.45, 26.15], [15.38, 13.28, 29.05], palette.eave);
  box(out, 'limestone', [-15.56, 13.25, 26.15], [15.56, 13.61, 29.27], palette.light);
  for (const x of [-13.3, 13.3]) {
    box(out, 'limestone', [x - 0.74, 13.5, 28.01], [x + 0.74, 19.84, 28.42], palette.sanded);
  }
  if (tier >= 1) {
    for (let x = -14.45; x < 14.7; x += 0.96) {
      box(out, 'carved', [x - 0.12, 13.19, 29.04], [x + 0.12, 13.4, 29.32], palette.shadow);
    }
  }
}
function steps(out, tier) {
  const count = [2, 7, 11, 13][tier];
  const { x, toes, deck, outerZ, deckZ } = stair;
  const min = x[0],
    max = x.at(-1);
  box(out, 'carved', [min, footing, 29.3], [max, deck, deckZ], palette.step);
  const y = (i, j) => lerp(toes[i], deck, j / count);
  for (let i = 0; i < x.length - 1; i++) {
    const a = x[i],
      b = x[i + 1];
    face(
      out,
      'limestone',
      [
        [a, footing, outerZ],
        [b, footing, outerZ],
        [b, y(i + 1, 0), outerZ],
        [a, y(i, 0), outerZ],
      ],
      front,
      palette.risers,
    );
    for (let j = 0; j < count; j++) {
      const z0 = lerp(outerZ, deckZ, j / count),
        z1 = lerp(outerZ, deckZ, (j + 1) / count);
      const aY = y(i, j),
        bY = y(i + 1, j),
        cY = y(i + 1, j + 1),
        dY = y(i, j + 1);
      face(
        out,
        'carved',
        [
          [a, aY, z0],
          [b, bY, z0],
          [b, bY, z1],
          [a, aY, z1],
        ],
        up,
        palette.step,
      );
      face(
        out,
        'limestone',
        [
          [a, aY, z1],
          [b, bY, z1],
          [b, cY, z1],
          [a, dY, z1],
        ],
        front,
        palette.risers,
      );
      if (i === 0)
        face(
          out,
          'limestone',
          [
            [a, footing, z0],
            [a, aY, z0],
            [a, aY, z1],
            [a, footing, z1],
          ],
          [-1, 0, 0],
          palette.foundation,
        );
      if (i === x.length - 2)
        face(
          out,
          'limestone',
          [
            [b, footing, z0],
            [b, bY, z0],
            [b, bY, z1],
            [b, footing, z1],
          ],
          [1, 0, 0],
          palette.foundation,
        );
    }
  }
  if (tier >= 2) {
    for (const xx of [-8.4, 0, 8.4]) {
      const y0 = lerp(toes[1], toes[4], (xx + 9) / 18) + 0.34;
      tube(
        out,
        'steel',
        [xx, y0 + 0.76, 39.75],
        [xx, deck + 0.89, 31.3],
        0.029,
        palette.darkTrim,
        5,
      );
      for (const k of [0, 0.35, 0.67, 1]) {
        const y = lerp(y0, deck, k);
        const z = lerp(39.75, 31.3, k);
        tube(out, 'steel', [xx, y - 0.25, z], [xx, y + 0.82, z], 0.024, palette.darkTrim, 5);
      }
    }
  }
}
function draw(out, tier) {
  lowGalleries(out, tier);
  sculptureHall(out, tier);
  portico(out, tier);
  sillPiers(out, tier);
  steps(out, tier);
}
export const buildSkyline = layered((out) => draw(out, 0));
export const buildDistrict = layered((out) => draw(out, 1));
export const buildStreet = layered((out) => draw(out, 2));
export const buildCloseup = layered((out) => draw(out, 3));
