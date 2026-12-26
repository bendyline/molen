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
    glassLight: '475961',
    gate: '333536',
    gilt: 'aa864c',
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
    const southPortico = tier > 0 && a[1] < -31.2 && b[1] < -31.2;
    wallBand(out, a, b, footing, 1.34, palette.foundation);
    if (tier === 0) {
      wallBand(out, a, b, main ? 11.74 : 1.34, 13.0, palette.stone);
      continue;
    }
    if (!main && !southPortico)
      wallBand(out, a, b, 1.34, 11.74, i % 3 === 1 ? palette.sanded : palette.stone);
    wallBand(out, a, b, 11.74, 12.17, palette.eave, 'carved');
    wallBand(out, a, b, 12.17, 12.53, palette.light);
    wallBand(out, a, b, 12.53, 13.0, palette.stone);
    if (tier > 0 && !main && !southPortico) {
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
function northWingReliefs(out, tier) {
  for (const side of [-1, 1]) {
    const z = side < 0 ? 25.62 : 25.74;
    const min = Math.min(side * 16.25, side * 36.63);
    const max = Math.max(side * 16.25, side * 36.63);
    box(out, 'carved', [min, 8.91, z - 0.12], [max, 10.72, z], palette.eave);
    if (tier === 0) continue;
    for (let i = 0; i < 8; i++) {
      const x = side * (17.53 + i * 2.51);
      box(out, 'carved', [x - 0.95, 9.03, z], [x + 0.95, 10.62, z + 0.068], palette.shadow);
      box(out, 'carved', [x - 0.75, 9.19, z + 0.03], [x + 0.75, 10.47, z + 0.092], palette.sanded);
      if (tier < 2) continue;
      if (i % 3 === 0) {
        tube(out, 'carved', [x, 9.83, z + 0.085], [x, 9.83, z + 0.155], 0.48, palette.light, 12);
      } else {
        for (const tilt of [-1, 1]) {
          tube(
            out,
            'carved',
            [x - 0.53, 9.83 - tilt * 0.49, z + 0.145],
            [x + 0.53, 9.83 + tilt * 0.49, z + 0.145],
            0.045,
            palette.shadow,
            4,
          );
        }
      }
    }
  }
}

function northPorticoDetails(out, tier, floor) {
  for (const x of [-4.885, 0, 4.885]) {
    box(out, 'carved', [x - 1.42, floor, 25.87], [x + 1.42, 6.02, 25.96], palette.gate);
    if (tier === 0) continue;
    for (const side of [-1, 1]) {
      const jamb = x + side * 1.48;
      box(
        out,
        'limestone',
        [jamb - 0.15, floor, 25.92],
        [jamb + 0.15, 6.01, 26.09],
        palette.sanded,
      );
    }
    box(out, 'carved', [x - 1.69, 6, 25.87], [x + 1.69, 6.38, 26.12], palette.eave);
    box(out, 'carved', [x - 1.73, 6.73, 25.9], [x + 1.73, 9.55, 26.055], palette.shadow);
    box(out, 'carved', [x - 1.51, 6.93, 26.007], [x + 1.51, 9.38, 26.13], palette.sanded);
    if (tier < 2) continue;
    for (const sign of [-1, 1]) {
      const xx = x + 0.46 * sign;
      box(out, 'carved', [xx - 0.27, 7.22, 26.1], [xx + 0.27, 9.08, 26.2], palette.eave);
    }
    box(out, 'steel', [x - 0.035, floor + 0.12, 25.97], [x + 0.035, 5.92, 26.02], palette.darkTrim);
  }

  for (const sign of [-1, 1]) {
    const mullion = sign * 3.09;
    box(
      out,
      'limestone',
      [mullion - 0.39, 13.38, 28.21],
      [mullion + 0.39, 20.165, 28.33],
      palette.light,
    );
    tube(out, 'carved', [sign * 15.07, 20.64, 26.53], [0, 27.03, 26.53], 0.17, palette.darkTrim, 4);
    if (tier === 0) continue;
    const x = sign * 14.27;
    box(out, 'carved', [x - 0.47, 20.79, 26.29], [x + 0.47, 21.09, 26.87], palette.stone);
    tube(
      out,
      'bronze',
      [x, 21.08, 26.58],
      [x - sign * 0.19, 21.99, 26.58],
      0.29,
      palette.gilt,
      [0, 6, 8, 10][tier],
    );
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
  northPorticoDetails(out, tier, floor);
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
// The rear opening remains inside the south projection of the mapped Main Building.
function southPortico(out, tier) {
  const min = -8.65;
  const max = 12.35;
  const corniceZ = -31.22;
  box(out, 'limestone', [min, 12.98, -29.3], [max, 18.29, -24.15], palette.stone);
  box(out, 'carved', [min, 11.72, corniceZ], [max, 12.17, -29.23], palette.light);
  if (tier === 0) return;

  box(out, 'limestone', [-10.41, 1.32, -29.34], [13.67, 11.79, -28.99], palette.warm);
  box(
    out,
    'carved',
    [min + 0.12, 10.94, corniceZ + 0.23],
    [max - 0.12, 11.74, -29.29],
    palette.eave,
  );
  const outerCorners = outline.filter(([, z]) => z < -31.2);
  const [west, east] = outerCorners;
  face(
    out,
    'limestone',
    [pt(west, 1.34), pt(east, 1.34), pt(east, 1.67), pt(west, 1.67)],
    [0, 0, -1],
    palette.foundation,
  );
  face(
    out,
    'carved',
    [pt(west, 1.67), pt(east, 1.67), [east[0], 1.67, -29.28], [west[0], 1.67, -29.28]],
    up,
    palette.step,
  );
  for (const x of [-6.6, -0.97, 4.67, 10.3]) {
    pier(out, x, -30.32, 1.7, 10.96, 0.56, tier === 1 ? 0 : tier);
  }

  const steps = tier === 1 ? 6 : 14;
  const toward = [0, 0, -1];
  const point = (i, band) => {
    const angle = (i * Math.PI) / steps;
    return [
      1.85 + (7.75 + band) * Math.cos(angle),
      13.37 + (4.35 + band) * Math.sin(angle),
      -29.33 - band * 0.12,
    ];
  };
  for (let i = 0; i < steps; i++) {
    face(
      out,
      'limestone',
      [point(i, 0), point(i + 1, 0), point(i + 1, 0.32), point(i, 0.32)],
      toward,
      palette.eave,
    );
  }
  if (tier < 2) return;
  for (let x = min + 0.49; x < max - 0.35; x += 0.83) {
    box(out, 'carved', [x - 0.105, 11.51, -31.19], [x + 0.105, 11.73, -31.03], palette.shadow);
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
  southPortico(out, tier);
  northWingReliefs(out, tier);
  steps(out, tier);
}
export const buildSkyline = layered((out) => draw(out, 0));
export const buildDistrict = layered((out) => draw(out, 1));
export const buildStreet = layered((out) => draw(out, 2));
export const buildCloseup = layered((out) => draw(out, 3));
