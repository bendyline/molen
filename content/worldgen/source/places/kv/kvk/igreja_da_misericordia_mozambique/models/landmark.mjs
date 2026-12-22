import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  paving: { slot: 'trim', graph: 'stone_granite', roughness: 0.92 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.92 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const plaster = [0.801, 0.795, 0.757],
  chalk = [0.773, 0.754, 0.698];
const ivory = [0.861, 0.839, 0.775],
  worn = [0.605, 0.602, 0.569];
const rock = [0.346, 0.359, 0.351],
  clay = [0.62, 0.323, 0.19];
const dark = [0.042, 0.042, 0.038],
  timber = [0.116, 0.112, 0.08],
  iron = [0.18, 0.19, 0.17];
const tone = (t, f) => t.map((x) => x * f);
const rnd = (i) => ((i * 53 + (i % 17) * 89 + 9) % 141) / 140;
const mix = (a, b, t) => a + (b - a) * t;
const { offset, across, into } = site.frame;
const { footprintUV, width, floor } = site;
const eave = 8.92,
  bay = 10.44,
  gallery = 4.12;
const xz = (u, v) => [0, 1].map((i) => offset[i] + across[i] * u + into[i] * v);
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const F = facade(offset, across);
const fp = (u, y, d) => F.P(u, floor + y, d);
const outlines = (ring) => ring.map((a, i) => [a, ring[(i + 1) % ring.length]]);
const shell = (out, mat, a, b, c, d, col) =>
  quad4(out, mat, ...[a, b, c, d].map((p) => P(...p)), col);
const box = (out, mat, frame, u0, u1, y0, y1, d0, d1, col) =>
  fbox(out, mat, frame, u0, u1, floor + y0, floor + y1, d0, d1, col);
const sideAt = (v) => mix(width, footprintUV[5][0], v / footprintUV[5][1]);
const right = facade(xz(width, 0), [into[0] - across[0] * 0.014, into[1] - across[1] * 0.014]);
const sideDoorRect = [1.55, 2.0, 0.26, 2.07, 0.51];

function slab(out, ring, low, high, shellMat, roofMat, tint, skip = []) {
  for (const [i, [[a, c], [b, d]]] of outlines(ring).entries()) {
    if (!skip.includes(i))
      shell(
        out,
        shellMat,
        [a, low, c],
        [b, low, d],
        [b, high, d],
        [a, high, c],
        tone(tint, 0.95 + rnd(i + 12) * 0.09),
      );
  }
  const triangles = earcut(ring.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((j) => P(ring[j][0], high, ring[j][1]));
    tri(out, roofMat, a, b, c, tint);
  }
}

function arch(x, w, low, spring, rise, n) {
  return [
    [x - w / 2, low],
    [x + w / 2, low],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const a = (i * Math.PI) / n;
      return [x + (w / 2) * Math.cos(a), spring + rise * Math.sin(a)];
    }),
  ];
}

function plate(out, frame, face, holes, depth, color = plaster) {
  const rings = [face, ...holes],
    points = rings.flat(),
    starts = [];
  let offset = face.length;
  for (const hole of holes) {
    starts.push(offset);
    offset += hole.length;
  }
  const at = ([x, y], d) => frame.P(x, floor + y, d);
  const triangles = earcut(points.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3) {
    const [a, b, c] = triangles.slice(i, i + 3).map((k) => points[k]);
    tri(out, 'lime', at(a, 0), at(b, 0), at(c, 0), color);
    tri(out, 'lime', at(c, -depth), at(b, -depth), at(a, -depth), tone(color, 0.93));
  }
  for (const [i, ring] of rings.entries())
    for (const [a, b] of outlines(ring)) {
      const q = [at(a, 0), at(a, -depth), at(b, -depth), at(b, 0)];
      if (i > 0) q.reverse();
      quad4(out, 'carved', ...q, shadeStone(i));
    }
}

const shadeStone = (i) => tone(chalk, 0.93 + rnd(i + 33) * 0.08);
const rect = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
function line(out, mat, line, d, t, color) {
  for (let i = 0; i < line.length - 1; i++) {
    const [[x, y], [u, v]] = [line[i], line[i + 1]];
    const l = Math.hypot(u - x, v - y),
      a = ((-(v - y) / l) * t) / 2,
      b = (((u - x) / l) * t) / 2;
    quad4(
      out,
      mat,
      fp(x + a, y + b, d),
      fp(x - a, y - b, d),
      fp(u - a, v - b, d),
      fp(u + a, v + b, d),
      color,
    );
  }
}

function openings(out, detail) {
  const windows = [
    [2.3, 1.18, 0.71, 2.21, 0.48],
    [5.22, 2.06, 0.04, 2.55, 0.7],
    [8.14, 1.27, 0.8, 2.27, 0.48],
    [2.61, 0.93, 5.63, 6.8, 0.24],
    [5.29, 1.55, 5.23, 7.12, 0.36],
    [8.09, 0.97, 5.62, 6.84, 0.25],
  ];
  const steps = [4, 7, 10, 14][detail];
  const arcs = windows.map((p) => arch(...p, steps));
  const towerArc = arch(12.09, 1.52, 6.75, 7.74, 0.44, steps);
  plate(out, F, rect(0, width, -0.03, eave), detail ? [...arcs, towerArc] : [towerArc], 0.45);
  for (const [i, [x, w, low, spring, rise]] of windows.entries()) {
    if (!detail) {
      const ring = arcs[i].map(([u, y]) => fp(u, y, 0.012));
      for (let j = 1; j < ring.length - 1; j++)
        tri(out, 'wood', ring[0], ring[j], ring[j + 1], timber);
      continue;
    }
    box(
      out,
      'wood',
      F,
      x - w / 2,
      x + w / 2,
      low,
      spring + rise,
      -0.52,
      -0.49,
      i === 1 ? timber : dark,
    );
    if (detail > 0) {
      const border = arch(x, w + 0.19, low - 0.02, spring, rise + 0.1, steps);
      line(out, 'carved', [...border, border[0]], 0.021, i === 1 ? 0.17 : 0.11, ivory);
      box(
        out,
        'carved',
        F,
        x - w / 2 - 0.14,
        x + w / 2 + 0.14,
        low - 0.05,
        low + 0.03,
        0,
        0.16,
        ivory,
      );
    }
    if (detail >= 2) {
      for (let j = 1; j <= 3; j++) {
        const u = x - w / 2 + (w * j) / 4;
        box(
          out,
          i === 1 ? 'wood' : 'metal',
          F,
          u - 0.019,
          u + 0.019,
          low,
          spring,
          -0.48,
          -0.425,
          i === 1 ? tone(timber, 1.35) : iron,
        );
      }
      if (i !== 1)
        box(out, 'metal', F, x - w / 2, x + w / 2, low + 0.32, low + 0.365, -0.475, -0.42, iron);
    }
  }
  const depth = 3.25;
  const sideHoles = [arch(1.74, 1.25, 6.72, 7.73, 0.42, steps)];
  if (detail) sideHoles.push(arch(...sideDoorRect, steps));
  plate(out, right, rect(0, depth, -0.03, eave), sideHoles, 0.36);
  if (detail) {
    box(out, 'wood', right, 0.55, 2.55, 0.26, 2.58, -0.48, -0.385, timber);
    box(out, 'wood', F, -1.33, -0.18, 0.02, 2.18, 0, 0.033, dark);
    box(out, 'carved', F, -1.4, -0.11, 2.18, 2.29, 0, 0.081, ivory);
    const annexStart = xz(...footprintUV[0]),
      annexEnd = xz(...footprintUV[1]);
    const annex = facade(
      annexStart,
      annexEnd.map((p, i) => p - annexStart[i]),
    );
    for (const x of [2.1, 4.9]) {
      box(out, 'carved', annex, x - 0.58, x + 0.58, 1.32, 2.97, 0.0, 0.15, ivory);
      box(out, 'wood', annex, x - 0.45, x + 0.45, 1.47, 2.84, 0.14, 0.17, timber);
      box(out, 'wood', annex, x - 0.022, x + 0.022, 1.47, 2.84, 0.16, 0.19, chalk);
    }
  }
  box(out, 'carved', F, bay, width, eave - 0.15, eave + 0.1, -depth, 0.15, ivory);
  box(out, 'lime', F, bay, width, gallery, eave - 0.05, -depth, -depth + 0.35, plaster);
}

function roof(out, detail) {
  const nave = [
    [0, 0.41],
    [bay, 0.41],
    [bay, 22.7],
    [0, 22.7],
  ];
  slab(out, nave, gallery - 0.02, 7.05, 'lime', 'stone', plaster, [0]);
  function pitch(left, right, near, far, low, high, roofMat, tint) {
    const mid = (left + right) / 2;
    shell(
      out,
      roofMat,
      [left, low, near],
      [mid, high, near],
      [mid, high, far],
      [left, low, far],
      tone(tint, 0.92),
    );
    shell(
      out,
      roofMat,
      [mid, high, near],
      [right, low, near],
      [right, low, far],
      [mid, high, far],
      tint,
    );
    for (const v of [near, far])
      tri(out, 'lime', P(left, low, v), P(right, low, v), P(mid, high, v), plaster);
    if (detail >= 2) {
      for (const side of [
        [left, low, mid, high],
        [mid, high, right, low],
      ]) {
        const [a, y, b, z] = side;
        for (let i = 1; i <= 5; i++) {
          const u = mix(a, b, i / 6),
            f = mix(y, z, i / 6) + 0.014;
          shell(
            out,
            roofMat,
            [u - 0.023, f, near],
            [u + 0.029, f, near],
            [u + 0.029, f, far],
            [u - 0.023, f, far],
            tone(tint, 0.74 + 0.28 * rnd(i)),
          );
        }
      }
    }
  }
  pitch(-0.14, bay + 0.14, 0, 23.06, 7.05, 8.58, 'tile', tone(clay, 0.82));
  pitch(10.54, sideAt(34.3) - 0.055, 7.78, 34.3, gallery, 5.44, 'tile', clay);
  pitch(-8.0, -0.04, 1.37, 10.6, gallery, gallery + 1.23, 'tile', tone(clay, 0.95));
  for (const v of [9.0, 12.6, 16.3, 23.7, 27.3, 31.7]) {
    box(out, 'wood', right, v - 0.23, v + 0.23, 1.65, 3.05, 0.005, 0.026, dark);
    if (detail) box(out, 'carved', right, v - 0.29, v + 0.29, 1.57, 1.69, 0, 0.092, ivory);
  }
}

function baluster(out, u, v, y, h, size, sides) {
  const profile = [
    [0, 0.081],
    [0.14, 0.079],
    [0.38, 0.094],
    [0.53, 0.051],
    [0.75, 0.045],
    [0.87, 0.068],
    [1, 0.075],
  ];
  const p = ([p, r], i) =>
    P(
      u + r * size * Math.cos((i * 2 * Math.PI) / sides),
      y + p * h,
      v + r * size * Math.sin((i * 2 * Math.PI) / sides),
    );
  for (let j = 0; j < profile.length - 1; j++)
    for (let i = 0; i < sides; i++) {
      quad4(
        out,
        'carved',
        p(profile[j], i),
        p(profile[j], i + 1),
        p(profile[j + 1], i + 1),
        p(profile[j + 1], i),
        tone(ivory, 0.91 + 0.09 * rnd(j + i)),
      );
    }
}

function rail(out, frame, u0, u1, y, projection, count, detail) {
  box(out, 'carved', frame, u0, u1, y, y + 0.13, projection - 0.13, projection + 0.12, ivory);
  box(
    out,
    'carved',
    frame,
    u0,
    u1,
    y + 0.68,
    y + 0.81,
    projection - 0.13,
    projection + 0.12,
    ivory,
  );
  for (let i = 0; i <= count; i++) {
    const u = mix(u0 + 0.07, u1 - 0.07, i / count),
      end = i === 0 || i === count;
    if (!detail || end) {
      const w = end ? 0.13 : 0.051;
      box(
        out,
        'carved',
        frame,
        u - w,
        u + w,
        y + 0.12,
        y + (end ? 0.89 : 0.7),
        projection - w,
        projection + w,
        ivory,
      );
    } else {
      const [x, , z] = frame.P(u, 0, projection);
      const q = [x - offset[0], z - offset[1]];
      const [s, t] = [across, into].map((a) => q[0] * a[0] + q[1] * a[1]);
      baluster(out, s, t, y + 0.12, 0.58, 1.15, detail === 1 ? 4 : 6);
    }
  }
}

function terrace(out, detail) {
  const r = site.stairs;
  const n = detail === 0 ? 3 : 7;
  for (let i = 0; i < n; i++) {
    const v = mix(r.near, -0.12, i / n),
      y = mix(r.bottom, 0, (i + 1) / n);
    box(
      out,
      'paving',
      F,
      r.left,
      r.right,
      r.bottom - 0.2,
      y,
      0.0,
      -v,
      tone(rock, 0.96 + rnd(i) * 0.09),
    );
  }
  box(out, 'paving', F, r.left, r.right, -0.4, 0.015, 0, 0.42, tone(rock, 1.12));
  const side = facade(xz(r.right, 0), [into[0], into[1]]);
  rail(out, side, -1.05, 3.2, -0.12, 0.03, detail ? 10 : 3, detail);
  box(out, 'carved', F, 3.31, 7.18, 4.94, 5.14, 0, 1.21, ivory);
  box(out, 'carved', F, 3.43, 7.06, 4.79, 4.96, 0, 1.07, ivory);
  rail(out, F, 3.33, 7.17, 5.09, 1.1, detail ? 10 : 3, detail);
  rail(out, F, bay + 0.04, width - 0.09, 6.66, 0.23, detail ? 7 : 3, detail);
  rail(out, F, bay + 0.04, width - 0.09, eave + 0.08, 0.01, detail ? 7 : 3, detail);
  rail(out, right, 0.08, 3.13, eave + 0.08, 0.01, detail ? 6 : 3, detail);
  box(out, 'carved', F, bay, width, 6.56, 6.73, 0, 0.41, ivory);
}

function steppedTrim(out, detail) {
  box(out, 'carved', F, 0, bay, eave - 0.16, eave + 0.02, -0.22, 0.24, ivory);
  for (const u of [0.2, 10.33]) {
    box(out, 'carved', F, u - 0.18, u + 0.18, 0.03, eave - 0.19, 0, 0.115, ivory);
    box(out, 'carved', F, u - 0.22, u + 0.22, eave - 0.39, eave - 0.13, 0, 0.19, ivory);
  }
  if (!detail) return;
  for (const u of [3.89, 6.53]) {
    for (const [a, b, w, d] of [
      [0, 0.15, 0.23, 0.33],
      [0.15, 1.91, 0.145, 0.25],
      [1.91, 2.05, 0.22, 0.33],
      [2.05, 3.82, 0.125, 0.19],
      [3.82, 4.04, 0.2, 0.29],
    ]) {
      box(out, 'carved', F, u - w, u + w, a, b, 0, d, ivory);
    }
  }
  box(out, 'carved', F, 3.61, 6.82, 3.91, 4.15, 0, 0.33, ivory);
  if (detail >= 2) {
    box(out, 'carved', F, 3.67, 6.77, 4.11, 4.77, 0, 0.087, ivory);
    for (const [i, u] of [4.42, 5.22, 6.02].entries()) {
      const spiral = Array.from({ length: 13 }, (_, j) => {
        const t = j / 12,
          a = t * Math.PI * 2.23,
          r = 0.21 * (1 - t) + 0.022;
        return [u + r * Math.cos(a), 4.47 + r * Math.sin(a) * (i === 1 ? 1.4 : 0.65)];
      });
      line(out, 'carved', spiral, 0.101, 0.05, tone(chalk, 1.05));
    }
  }
}

function pinnacle(out, u, y, v, size, detail) {
  const base = 0.18 * size;
  box(out, 'carved', F, u - base, u + base, y, y + 0.14 * size, -v - base, -v + base, ivory);
  const sides = detail >= 2 ? 6 : 4;
  for (let i = 0; i < sides; i++) {
    const t = (i * Math.PI * 2) / sides,
      n = ((i + 1) * Math.PI * 2) / sides;
    tri(
      out,
      'carved',
      P(u + base * Math.cos(t), y + 0.14 * size, v + base * Math.sin(t)),
      P(u + base * Math.cos(n), y + 0.14 * size, v + base * Math.sin(n)),
      P(u, y + 0.94 * size, v),
      tone(ivory, 0.87 + 0.17 * rnd(i + 8)),
    );
  }
}

function crest(out, detail) {
  const s = [
    [0.27, eave],
    [0.61, 9.12],
    [1.0, 9.04],
    [1.72, 9.29],
    [2.25, 9.72],
    [2.65, 9.87],
    [2.82, 9.61],
    [2.63, 9.43],
    [3.01, 9.56],
    [3.35, 10.22],
    [3.72, 10.71],
    [4.09, 10.82],
    [4.16, 11.02],
    [4.6, 11.06],
    [5.22, 11.62],
    [5.85, 11.06],
    [6.29, 11.02],
    [6.35, 10.82],
    [6.72, 10.71],
    [7.09, 10.22],
    [7.43, 9.56],
    [7.81, 9.43],
    [7.62, 9.61],
    [7.79, 9.87],
    [8.19, 9.72],
    [8.72, 9.29],
    [9.44, 9.04],
    [9.82, 9.12],
    [10.17, eave],
  ];
  plate(out, F, [[0.2, eave - 0.02], [10.25, eave - 0.02], ...s.slice().reverse()], [], 0.44);
  for (const [u, y, size] of [
    [0.21, 8.93, 1.47],
    [4.13, 10.88, 0.99],
    [6.32, 10.88, 0.99],
    [10.25, 8.95, 1.48],
  ])
    pinnacle(out, u, y, 0.18, size, detail);
  box(out, 'carved', F, 5.1, 5.35, 11.55, 11.9, -0.26, 0.12, chalk);
  box(out, 'carved', F, 5.16, 5.3, 11.88, 12.49, -0.17, 0.08, ivory);
  box(out, 'carved', F, 4.96, 5.51, 12.22, 12.36, -0.17, 0.08, ivory);
  if (!detail) return;
  line(out, 'carved', s, 0.025, 0.075, tone(ivory, 0.92));
  for (const u of [4.09, 6.36])
    box(out, 'carved', F, u - 0.05, u + 0.05, eave, 11.03, 0, 0.115, ivory);
  for (const sign of [-1, 1])
    for (const [u, y, r] of [
      [2.56, 9.58, 0.22],
      [3.86, 10.55, 0.15],
      [0.77, 9.15, 0.11],
    ]) {
      const segments = detail === 1 ? 8 : 16;
      const path = Array.from({ length: segments + 1 }, (_, i) => {
        const t = i / segments,
          p = t * Math.PI * 2.38,
          radius = r * (1 - t) + 0.017;
        const x = u + radius * Math.cos(p);
        return [5.22 + sign * (5.22 - x), y + radius * Math.sin(p)];
      });
      line(out, 'carved', path, 0.04, 0.053, tone(chalk, 0.75));
    }
  if (detail >= 2) {
    for (const sign of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const j = 0.135 * i,
          wing = [
            [2.04 + j, 9.07],
            [2.67 + j, 9.22],
            [3.4 + j, 9.51 + i * 0.073],
            [3.81 + j * 0.23, 10.12 + i * 0.093],
          ];
        line(
          out,
          'carved',
          wing.map(([u, y]) => [5.22 + sign * (5.22 - u), y]),
          0.038,
          0.042,
          tone(chalk, 0.79 + 0.09 * rnd(i)),
        );
      }
    for (let col = 0; col < 4; col++)
      for (let row = 0; row < 5; row++) {
        const x = 4.43 + col * 0.52,
          y = 9.13 + row * 0.34;
        line(
          out,
          'carved',
          [
            [x - 0.16, y + 0.22],
            [x + 0.16, y + 0.22],
            [x + 0.15, y + 0.04],
            [x + 0.08, y],
            [x - 0.09, y],
            [x - 0.155, y + 0.05],
            [x - 0.16, y + 0.22],
          ],
          0.033,
          0.04,
          tone(ivory, 0.69 + 0.12 * rnd(col * 5 + row)),
        );
      }
  }
}

function stains(out, detail) {
  if (detail < 2) return;
  const patches = [
    [
      [0.34, 7.98],
      [0.78, 8.32],
      [1.55, 8.55],
      [3.09, 8.39],
      [4.29, 8.57],
      [5.66, 8.56],
      [5.33, 8.42],
      [3.18, 8.21],
      [2.54, 8.24],
      [2.05, 8.15],
      [1.56, 8.26],
      [1.27, 7.76],
      [0.89, 8.04],
      [0.52, 7.89],
    ],
    [
      [7.37, 8.63],
      [8.48, 8.48],
      [9.32, 8.61],
      [10.2, 8.67],
      [10.05, 8.34],
      [9.71, 8.48],
      [9.44, 8.2],
      [8.91, 8.27],
      [8.6, 8.36],
      [8.13, 8.17],
      [7.68, 8.39],
    ],
    [
      [11.08, 6.45],
      [11.32, 6.49],
      [11.42, 6.2],
      [11.69, 6.15],
      [11.63, 5.84],
      [11.43, 5.66],
      [11.25, 5.04],
      [11.26, 5.78],
      [11.09, 5.93],
      [11.16, 6.14],
    ],
    [
      [10.17, 0.31],
      [10.36, 0.39],
      [10.69, 0.34],
      [10.76, 0.61],
      [10.65, 0.92],
      [10.49, 0.65],
      [10.34, 0.73],
      [10.24, 0.57],
    ],
    [
      [1.34, 0.16],
      [1.57, 0.26],
      [2.22, 0.19],
      [2.52, 0.47],
      [2.85, 0.31],
      [3.25, 0.21],
      [3.31, 0.05],
      [1.39, 0.05],
    ],
  ];
  for (const [i, shape] of patches.entries()) {
    const indices = earcut(shape.flat()),
      color = tone(worn, 0.96 + 0.12 * rnd(i));
    for (let j = 0; j < indices.length; j += 3) {
      const [a, b, c] = indices.slice(j, j + 3).map((k) => fp(...shape[k], 0.009));
      tri(out, 'stone', a, b, c, color);
    }
  }
  for (let i = 0; i < 56; i++) {
    const x = 0.21 + (width - 0.45) * rnd(i * 3 + 4),
      y = rnd(i * 29 + 2) * eave;
    if ((x > 1.3 && x < 9.2 && y < 7.62) || (x > bay && y > 6.38)) continue;
    const u = 0.04 + 0.12 * rnd(i * 3 + 2),
      v = 0.04 + 0.23 * rnd(i + 63);
    tri(
      out,
      'stone',
      fp(x - u, y, 0.008),
      fp(x + u, y - v, 0.008),
      fp(x + u * 0.56, y + v * 0.41, 0.008),
      tone(worn, 0.94 + 0.18 * rnd(i + 18)),
    );
  }
}

function build(out, detail) {
  slab(out, footprintUV, -2.15, -0.1, 'stone', 'stone', tone(rock, 1.54));
  slab(out, footprintUV, -0.12, gallery, 'lime', 'lime', plaster, [3, 4]);
  const rightWall = [[sideAt(3.25), 3.25], footprintUV[5]];
  shell(
    out,
    'lime',
    [rightWall[0][0], -0.12, 3.25],
    [rightWall[1][0], -0.12, rightWall[1][1]],
    [rightWall[1][0], gallery, rightWall[1][1]],
    [rightWall[0][0], gallery, 3.25],
    plaster,
  );
  openings(out, detail);
  roof(out, detail);
  terrace(out, detail);
  steppedTrim(out, detail);
  crest(out, detail);
  stains(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
