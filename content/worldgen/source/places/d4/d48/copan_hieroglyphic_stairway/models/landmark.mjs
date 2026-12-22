import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  support: surface('foundation', 'stone_drywall', 0.98),
  steps: surface('wall', 'stone_limestone_raw', 0.96),
  relief: surface('trim', 'stone_limestone_weathered', 0.94),
  fabric: surface('roof', 'fabric_canvas', 0.93),
  steel: surface('trim', 'metal_painted', 0.81, 0.12),
};

const {
  axis: [U, V],
  stairFoot,
  stairHead,
  stairHalf,
  rise,
  treads,
  base,
  baseline,
  sideGrade,
} = JSON.parse(readFileSync(new URL('../stair-plan.json', import.meta.url), 'utf8'));
const C = palette({
  buff: 'c8b7a0',
  oat: 'cfbda7',
  clay: 'ab987f',
  faded: 'cbbc9d',
  moss: '959181',
  cream: 'cec3ab',
  shade: 'a59a88',
  stone: 'b5aa94',
  rough: 'a69780',
  dry: '8e806e',
  cloth: 'd6c5a0',
  hem: 'b9a986',
  rope: '877963',
  steel: '746e64',
});
const UP = [0, 1, 0],
  FRONT = [-1, 0, 0],
  BACK = [1, 0, 0];
const local = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const along = (step) => mix(stairFoot, stairHead, step / treads);
const level = (step) => baseline + (rise * step) / treads;
const progress = (x) => Math.max(0, Math.min(1, (x - stairFoot) / (stairHead - stairFoot)));
const random = (a, b, c = 0) =>
  (((Math.imul(a + 87, 181469) ^ Math.imul(b + 709, 950161) ^ Math.imul(c + 22, 2883187)) >>> 0) %
    10097) /
  10097;
const run = along(1) - stairFoot,
  riser = rise / treads;
const west = stairFoot,
  upper = stairHead + 0.44;
const lowerWidth = 5.22;

function rotated(out) {
  const map = (method) => (slot, ref, points, normal, uv, color) =>
    out[method](slot, ref, points.map(local), local(normal), uv, color);
  return {
    addTriangle: map('addTriangle'),
    addQuad: map('addQuad'),
    addConvexPolygon: map('addConvexPolygon'),
  };
}

function strip(out, slot, x, y, h, z0, z1, tone) {
  face(
    out,
    slot,
    [
      [x, y, z0],
      [x, y, z1],
      [x, h, z1],
      [x, h, z0],
    ],
    FRONT,
    tone,
  );
}

function below(x, side) {
  const f = Math.max(0, Math.min(23.99, ((x + 11.25) * 24) / 22.5));
  const i = Math.floor(f),
    q = sideGrade[side];
  return mix(q[i], q[i + 1], f - i) - 0.47;
}

function terrace(out, lod) {
  const n = [7, 14, 23, 34][lod];
  for (const [side, sign] of [
    [0, -1],
    [1, 1],
  ]) {
    const z = lowerWidth * sign;
    for (let i = 0; i < n; i++) {
      const x = mix(west - 0.16, upper, i / n),
        end = mix(west - 0.16, upper, (i + 1) / n);
      const low = below(x, side),
        bottom = below(end, side);
      const top = level(progress(x) * treads) - 0.062;
      const crest = level(progress(end) * treads) - 0.062;
      const faceTone = tint(C.rough, C.dry, random(i, side, 1) * 0.61);
      const bands = [1, 1, 6, 10][lod];
      for (let k = 0; k < bands; k++) {
        const a = k / bands;
        const b = (k + 1) / bands;
        const retreat = k < bands * 0.26 ? 0.02 : k < bands * 0.64 ? 0.14 : 0.26;
        const ledge = z - sign * retreat;
        const faceA = mix(low, top, a),
          faceB = mix(bottom, crest, a);
        const highA = mix(low, top, b),
          highB = mix(bottom, crest, b);
        const mottled = tint(faceTone, C.moss, random(i, k, side) * 0.45);
        face(
          out,
          'support',
          [
            [x, faceA, ledge],
            [end, faceB, ledge],
            [end, highB, ledge],
            [x, highA, ledge],
          ],
          [0, 0, sign],
          mottled,
        );
        if (lod > 1 && (k === Math.ceil(bands * 0.26) - 1 || k === Math.ceil(bands * 0.64) - 1)) {
          const next = ledge - sign * 0.12;
          face(
            out,
            'support',
            [
              [x, highA, ledge],
              [end, highB, ledge],
              [end, highB, next],
              [x, highA, next],
            ],
            UP,
            tint(mottled, C.faded, 0.13),
          );
        }
        if (lod === 3 && k > 0 && random(i, k, 5 + side) > 0.24) {
          const span = (end - x) * (0.38 + 0.55 * random(i, k, 9));
          const x0 = x + (end - x - span) * random(i, k, 4);
          const y0 = mix(faceA, highA, 0.14 + 0.12 * random(k, i, 2));
          const y1 = mix(faceB, highB, 0.64 + 0.24 * random(k, i, 22));
          const p = ledge + sign * 0.032;
          face(
            out,
            'support',
            [
              [x0, y0, p],
              [x0 + span, y0 + (faceB - faceA) * 0.2, p],
              [x0 + span * 0.95, y1, p],
              [x0 + span * 0.13, mix(y0, y1, 0.88), p],
            ],
            [0, 0, sign],
            tint(mottled, C.stone, 0.33 + random(k, i, 1) * 0.25),
          );
        }
      }
      face(
        out,
        'support',
        [
          [x, top, z - sign * (lod < 2 ? 0.02 : 0.26)],
          [end, crest, z - sign * (lod < 2 ? 0.02 : 0.26)],
          [end, crest, (stairHalf - 0.12) * sign],
          [x, top, (stairHalf - 0.12) * sign],
        ],
        UP,
        faceTone,
      );
    }
  }
  // Footing follows the crossfall. The mapped plaza remains in the stock terrain.
  const plinthWest = west - 0.21;
  face(
    out,
    'support',
    [
      [plinthWest, below(west, 0), -lowerWidth],
      [plinthWest, below(west, 1), lowerWidth],
      [plinthWest, baseline, lowerWidth],
      [plinthWest, baseline, -lowerWidth],
    ],
    FRONT,
    C.rough,
  );
  face(
    out,
    'support',
    [
      [plinthWest, baseline, -lowerWidth],
      [west + 0.037, baseline, -lowerWidth],
      [west + 0.037, baseline, lowerWidth],
      [plinthWest, baseline, lowerWidth],
    ],
    UP,
    C.stone,
  );
  face(
    out,
    'support',
    [
      [upper, base - 0.13, -lowerWidth],
      [upper, baseline + rise, -lowerWidth],
      [upper, baseline + rise, lowerWidth],
      [upper, base - 0.13, lowerWidth],
    ],
    BACK,
    C.rough,
  );
  face(
    out,
    'steps',
    [
      [stairHead, baseline + rise, -lowerWidth],
      [upper, baseline + rise, -lowerWidth],
      [upper, baseline + rise, lowerWidth],
      [stairHead, baseline + rise, lowerWidth],
    ],
    UP,
    C.buff,
  );
}

function courseBlock(out, x, next, y0, y1, z0, z1, tone, detailed) {
  if (detailed) {
    const gap = 0.019,
      bevel = 0.013;
    const lo = z0 + gap,
      hi = z1 - gap,
      bottom = y0 + gap,
      top = y1 - gap;
    const p = [x - bevel, bottom, lo + bevel],
      q = [x - bevel, bottom, hi - bevel];
    const r = [x - bevel, top, hi - bevel],
      s = [x - bevel, top, lo + bevel];
    strip(out, 'steps', x, y0, y1, z0, z1, tint(C.shade, tone, 0.37));
    face(out, 'steps', [p, q, r, s], FRONT, tone);
    face(out, 'steps', [[x, bottom, lo], p, s, [x, top, lo]], [0, 0, -1], tint(tone, C.buff, 0.32));
    face(out, 'steps', [q, [x, bottom, hi], [x, top, hi], r], [0, 0, 1], tint(tone, C.shade, 0.15));
    face(
      out,
      'steps',
      [s, r, [x + bevel, y1, hi], [x + bevel, y1, lo]],
      UP,
      tint(tone, C.cream, 0.42),
    );
  } else {
    strip(out, 'steps', x, y0, y1, z0, z1, tone);
  }
  face(
    out,
    'steps',
    [
      [x, y1, z0],
      [next, y1, z0],
      [next, y1, z1],
      [x, y1, z1],
    ],
    UP,
    tint(tone, C.cream, 0.37),
  );
}

function roundedPanel(out, x, y, z, riseScale, span, baseColor, wedges) {
  const outline = Array.from({ length: wedges }, (_, i) => {
    const a = (i / wedges) * 2 * Math.PI;
    const radius = 1 - 0.072 * random(i, wedges, 6);
    return [
      x + 0.012 * random(i, wedges, 2),
      y + Math.cos(a) * riseScale * radius,
      z + Math.sin(a) * span * radius,
    ];
  });
  face(out, 'relief', outline, FRONT, baseColor);
}

function wornRelief(out, x, y, z, w, row, index) {
  const k = random(row, index, 14);
  const h = riser * (0.14 + 0.19 * k),
    s = Math.min(w * 0.28, h * 1.48);
  const yy = y + h * (k - 0.52);
  const zz = z + w * (random(row, index, 7) - 0.5) * 0.34;
  const weather = tint(C.buff, C.moss, 0.25 + 0.36 * k);
  // Wear fragments and incomplete curls indicate surface relief without a transcription.
  face(
    out,
    'relief',
    [
      [x - 0.02, yy - h * 0.53, zz - s * 0.91],
      [x - 0.025, yy - h * 0.72, zz + s * 0.52],
      [x - 0.024, yy + h * 0.3, zz + s],
      [x - 0.019, yy + h * 0.54, zz - s * 0.54],
    ],
    FRONT,
    tint(weather, C.shade, 0.36),
  );
  const z1 = zz - s * 0.48;
  const z2 = zz + s * 0.52;
  face(
    out,
    'relief',
    [
      [x - 0.03, yy + h * 0.02, z1],
      [x - 0.031, yy - h * 0.25, zz + 0.08 * s],
      [x - 0.03, yy + h * 0.17, z2],
      [x - 0.028, yy + h * 0.41, z2 - s * 0.3],
      [x - 0.029, yy + h * 0.55, z1],
    ],
    FRONT,
    tint(weather, C.cream, 0.51),
  );
  if (k > 0.56) {
    face(
      out,
      'relief',
      [
        [x - 0.028, yy - h * 0.48, zz + s * 0.55],
        [x - 0.03, yy - h * 0.52, zz + s],
        [x - 0.031, yy - h * 0.08, zz + s * 0.88],
        [x - 0.029, yy - h * 0.02, zz + s * 0.54],
      ],
      FRONT,
      tint(weather, C.clay, 0.33),
    );
  }
}

function steps(out, lod) {
  const group = [9, 3, 1, 1][lod],
    columns = [1, 5, 13, 23][lod];
  for (let row = 0; row < treads; row += group) {
    const nextRow = Math.min(treads, row + group),
      x = along(row),
      next = along(nextRow);
    const y0 = level(row),
      y1 = level(nextRow);
    let start = -stairHalf;
    const weights = Array.from({ length: columns }, (_, i) => 0.55 + random(row, i, 3) * 1.11);
    const total = weights.reduce((sum, n) => sum + n, 0);
    let prefix = 0;
    for (let c = 0; c < columns; c++) {
      prefix += weights[c];
      const end = c === columns - 1 ? stairHalf : mix(-stairHalf, stairHalf, prefix / total);
      const tone = tint(
        tint(C.buff, C.moss, random(row, c) * 0.6),
        C.clay,
        0.1 + 0.26 * random(row, c, 1),
      );
      courseBlock(out, x, next, y0, y1, start, end, tone, lod === 3);
      if (lod === 3 && random(row, c, 8) < 0.62)
        wornRelief(out, x, (y0 + y1) * 0.5, (start + end) * 0.5, end - start, row, c);
      start = end;
    }
  }
}

function balustrades(out, lod) {
  const pieces = [5, 12, 23, 37][lod];
  for (const sign of [-1, 1]) {
    const inside = sign * stairHalf,
      outside = sign * 5.27,
      center = (inside + outside) / 2;
    for (let i = 0; i < pieces; i++) {
      const x0 = mix(west + 0.03, stairHead, i / pieces),
        x1 = mix(west + 0.03, stairHead, (i + 1) / pieces);
      const lo = level(progress(x0) * treads),
        hi = level(progress(x1) * treads);
      const lip = 0.24 + 0.14 * random(i, sign, 12);
      const material = tint(C.faded, C.clay, random(i, sign) * 0.51);
      face(
        out,
        'relief',
        [
          [x0, lo - 0.09, inside],
          [x1, hi - 0.09, inside],
          [x1, hi + lip, inside],
          [x0, lo + lip, inside],
        ],
        [0, 0, -sign],
        material,
      );
      face(
        out,
        'relief',
        [
          [x0, lo + 0.06, outside],
          [x1, hi + 0.06, outside],
          [x1, hi + lip, inside],
          [x0, lo + lip, inside],
        ],
        UP,
        material,
      );
      if (lod > 1) {
        const mid = (x0 + x1) / 2,
          dz = 0.15 + 0.05 * random(i, sign);
        const y = (lo + hi) * 0.5 + lip * 0.53 + 0.027;
        face(
          out,
          'steps',
          [
            [mid - 0.13, y - 0.08, center],
            [mid - 0.01, y - 0.01, center - dz],
            [mid + 0.15, y + 0.085, center],
            [mid + 0.01, y + 0.02, center + dz],
          ],
          UP,
          tint(C.stone, C.clay, 0.41),
        );
      }
    }
  }
}

function rulers(out, lod) {
  const selected = lod === 0 ? [0, 24, 48] : [0, 12, 24, 36, 48, 60];
  for (const [i, row] of selected.entries()) {
    const x = along(row) - 0.048,
      y = level(row);
    const scale = row === 0 ? 1.35 : 1 - (row % 5) * 0.045;
    const z = (random(i, 70) - 0.5) * 0.1;
    const bodyColor = tint(C.clay, C.faded, 0.35 + random(i, 60) * 0.43);
    const w = scale * 0.72,
      leg = scale * 0.27;
    block(out, 'relief', x - 0.39, y - 0.058, z - w * 0.75, 0.56, scale * 0.18, w * 1.5, bodyColor);
    for (const direction of [-1, 1]) {
      block(
        out,
        'relief',
        x - 0.36,
        y + scale * 0.12,
        z + direction * 0.185 * scale - leg * 0.5,
        0.48,
        scale * 0.36,
        leg,
        bodyColor,
      );
    }
    block(
      out,
      'relief',
      x - 0.22,
      y + scale * 0.42,
      z - w * 0.44,
      0.57,
      scale * 0.43,
      w * 0.88,
      bodyColor,
    );
    if (lod < 2) {
      block(
        out,
        'relief',
        x - 0.23,
        y + scale * 0.75,
        z - w * 0.31,
        0.61,
        scale * 0.39,
        w * 0.62,
        bodyColor,
      );
      continue;
    }
    const headY = y + scale * 0.87;
    roundedPanel(
      out,
      x - 0.25,
      headY + 0.35 * scale,
      z,
      0.155 * scale,
      0.39 * scale,
      tint(C.cream, C.moss, 0.34),
      9,
    );
    roundedPanel(
      out,
      x - 0.31,
      headY + 0.12 * scale,
      z,
      0.19 * scale,
      0.237 * scale,
      bodyColor,
      10,
    );
    roundedPanel(
      out,
      x - 0.329,
      headY + 0.09 * scale,
      z,
      0.118 * scale,
      0.115 * scale,
      tint(bodyColor, C.cream, 0.27),
      9,
    );
    for (const sign of [-1, 1]) {
      roundedPanel(
        out,
        x - 0.316,
        headY + 0.092 * scale,
        z + sign * 0.207 * scale,
        0.103 * scale,
        0.083 * scale,
        tint(bodyColor, C.cream, 0.42),
        8,
      );
      roundedPanel(
        out,
        x - 0.337,
        headY + 0.142 * scale,
        z + sign * 0.076 * scale,
        0.027 * scale,
        0.037 * scale,
        tint(C.dry, bodyColor, 0.52),
        7,
      );
      roundedPanel(
        out,
        x - 0.294,
        y + 0.6 * scale,
        z + sign * 0.28 * scale,
        0.19 * scale,
        0.104 * scale,
        bodyColor,
        8,
      );
    }
  }
}

const clothStart = stairFoot - 0.17,
  clothEnd = stairHead + 0.3;
const panels = 8;
function canvasPoint(u, v, offset = 0) {
  const x = mix(clothStart, clothEnd, u),
    z = (v - 0.5) * 10.74;
  const seam = (u * panels) % 1,
    belly = Math.sin(seam * Math.PI) * 0.14;
  const catenary = (1 - (v * 2 - 1) ** 2) * (0.55 - 0.26 * u);
  const elevation = level(progress(x) * treads) + mix(3.12, 2.24, u) - catenary - belly;
  return [x, elevation + offset, z];
}

function canopy(out, lod) {
  const segments = [8, 16, 32, 56][lod],
    sides = [5, 8, 13, 18][lod];
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < sides; j++) {
      const u = i / segments,
        v = j / sides,
        a = (i + 1) / segments,
        b = (j + 1) / sides;
      const tone = tint(C.cloth, C.hem, random(Math.floor((i * panels) / segments), j, 22) * 0.18);
      const corners = [
        [u, v],
        [a, v],
        [a, b],
        [u, b],
      ];
      face(
        out,
        'fabric',
        corners.map(([u, v]) => canvasPoint(u, v, 0.012)),
        UP,
        tone,
      );
      face(
        out,
        'fabric',
        corners.map(([u, v]) => canvasPoint(u, v, -0.014)),
        [0, -1, 0],
        tint(tone, C.hem, 0.32),
      );
    }
  }
  const braces = lod === 0 ? [0, 4, 8] : [0, 2, 4, 6, 8];
  for (const i of braces) {
    const u = i / panels;
    for (const edge of [0, 1]) {
      const top = canvasPoint(u, edge),
        [x, , z] = top;
      const foot = [x + 0.33, level(progress(x) * treads) - 0.1, z * 0.966];
      beam(out, 'steel', foot, top, 0.043, 0.041, C.steel);
      if (lod > 0) {
        beam(
          out,
          'steel',
          [x + (i === 8 ? -0.78 : 0.78), foot[1] + 0.075, z * 0.958],
          top,
          0.019,
          0.017,
          C.rope,
        );
      }
    }
  }
  if (lod >= 2) {
    for (let i = 0; i <= panels; i++) {
      for (let v = 0; v < 10; v++) {
        const a = canvasPoint(i / panels, v / 10, 0.022);
        const b = canvasPoint(i / panels, (v + 1) / 10, 0.022);
        beam(out, 'fabric', a, b, 0.026, 0.017, C.hem);
      }
    }
  }
}

function build(out, lod) {
  const mesh = rotated(out);
  terrace(mesh, lod);
  steps(mesh, lod);
  balustrades(mesh, lod);
  rulers(mesh, lod);
  canopy(mesh, lod);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
