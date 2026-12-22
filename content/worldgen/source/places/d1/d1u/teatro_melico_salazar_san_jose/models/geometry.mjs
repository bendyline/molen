/** Garnier's corner theatre with the giant Corinthian order and fitted south entries. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  facade: { slot: 'wall', graph: 'plaster_lime', roughness: 0.82, metallic: 0 },
  limestone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.86, metallic: 0 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.73, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.56, metallic: 0.28 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.84, metallic: 0 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.15 },
};
const tone = {
  ivory: rgb('ebe4d1'),
  wall: rgb('ded1b8'),
  plaster: rgb('d4c3a2'),
  recess: rgb('99896c'),
  base: rgb('8e897e'),
  stone: rgb('b9b0a0'),
  dark: rgb('4c4c48'),
  wood: rgb('554231'),
  glass: rgb('52686d'),
  metal: rgb('4b4d48'),
  gold: rgb('8c7346'),
  roof: rgb('747871'),
};
const lerp = (a, b, t) => a + (b - a) * t;
const ref = 'palette:#ffffff';

function face(out, slot, points, outward, color) {
  const normal = normalFor(...points);
  const p =
    normal.reduce((sum, n, i) => sum + n * outward[i], 0) > 0 ? points : [...points].reverse();
  const n = normalFor(...p);
  if (p.length === 3)
    out.addTriangle(
      slot,
      ref,
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, n, color);
}

const edges = site.body.map(([x, z], i) => {
  const [u, v] = site.body[(i + 1) % 4];
  const length = Math.hypot(u - x, v - z);
  const dx = (u - x) / length,
    dz = (v - z) / length;
  const n = [dz, 0, -dx];
  return {
    id: i,
    length,
    n,
    point: (t, y, depth = 0) => [lerp(x, u, t) + n[0] * depth, y, lerp(z, v, t) + n[2] * depth],
  };
});

function facePanel(out, slot, edge, a, b, lo, hi, depth, color) {
  const p = edge.point;
  face(
    out,
    slot,
    [p(a, lo, depth), p(b, lo, depth), p(b, hi, depth), p(a, hi, depth)],
    edge.n,
    color,
  );
}

function mould(out, slot, edge, a, b, lo, hi, front, back, color) {
  const p = edge.point,
    n = edge.n;
  const a0 = p(a, lo, front),
    a1 = p(a, hi, front),
    b0 = p(b, lo, front),
    b1 = p(b, hi, front);
  const a2 = p(a, lo, back),
    a3 = p(a, hi, back),
    b2 = p(b, lo, back),
    b3 = p(b, hi, back);
  const d = (f, g) => f.map((v, i) => v - g[i]);
  for (const [q, dir] of [
    [[a0, b0, b1, a1], n],
    [[a0, a1, a3, a2], d(a0, b0)],
    [[b0, b2, b3, b1], d(b0, a0)],
    [
      [a1, b1, b3, a3],
      [0, 1, 0],
    ],
    [
      [a0, a2, b2, b0],
      [0, -1, 0],
    ],
  ])
    face(out, slot, q, dir, color);
}

function sill(edge, t) {
  const row = site.bands[edge.id],
    s = t * 12,
    n = Math.min(11, Math.floor(s));
  return lerp(row[n], row[n + 1], s - n);
}

function walls(out, detail) {
  for (const edge of edges) {
    const { point: p, n, id } = edge;
    facePanel(out, 'facade', edge, 0, 1, site.footing, 13.58, 0, tone.wall);
    const street = id > 1;
    const steps = detail < 0 ? 4 : 12;
    for (let i = 0; street && i < steps; i++) {
      const a = i / steps,
        b = (i + 1) / steps,
        offset = street ? 0.036 : 0;
      face(
        out,
        'limestone',
        [
          p(a, site.footing, offset),
          p(b, site.footing, offset),
          p(b, sill(edge, b), offset),
          p(a, sill(edge, a), offset),
        ],
        n,
        tone.base,
      );
    }
    if (street) {
      mould(out, 'facade', edge, 0.002, 0.998, 4.33, 4.68, 0.28, 0, tone.ivory);
      mould(out, 'facade', edge, 0.002, 0.998, 4.15, 4.3, 0.14, 0, tone.plaster);
      mould(out, 'facade', edge, 0.002, 0.998, 12.23, 12.7, 0.28, 0, tone.ivory);
      mould(out, 'facade', edge, 0.002, 0.998, 12.92, 13.42, 0.31, 0, tone.ivory);
    }
    facePanel(out, 'facade', edge, 0, 1, 13.41, 14, 0, tone.ivory);
  }
  face(
    out,
    'roof',
    site.body.map(([x, z]) => [x, 13.5, z]),
    [0, 1, 0],
    tone.roof,
  );
  face(
    out,
    'limestone',
    site.body.map(([x, z]) => [x, site.footing, z]),
    [0, -1, 0],
    tone.base,
  );
  if (detail >= 0) {
    box(out, 'roof', [-19.14, 13.48, -13.87], [19.47, 13.82, -6.04], tone.roof);
    box(out, 'roof', [-17.57, 13.49, -2.08], [17.53, 13.76, 8.66], tone.roof);
  }
}

function arch(out, edge, x, b, base, crown, slot, color, detail) {
  const p = edge.point,
    at = (u, y, d = 0.052) => p(u, y, d);
  const r = b * edge.length;
  const y = crown - r;
  face(out, slot, [at(x - b, base), at(x + b, base), at(x + b, y), at(x - b, y)], edge.n, color);
  const n = detail < 0 ? 4 : detail === 0 ? 8 : 12;
  const from = (a, s = 1, d = 0.052) => at(x + b * Math.cos(a) * s, y + r * Math.sin(a) * s, d);
  for (let i = 0; i < n; i++) {
    const l = (i * Math.PI) / n,
      h = ((i + 1) * Math.PI) / n;
    face(out, slot, [at(x, y), from(l), from(h)], edge.n, color);
    face(
      out,
      'facade',
      [from(l, 1, 0.086), from(h, 1, 0.086), from(h, 1.15, 0.078), from(l, 1.15, 0.078)],
      edge.n,
      tone.ivory,
    );
  }
  if (detail < 0) return;
  for (const s of [-1, 1]) {
    const a = x + s * b,
      b2 = x + s * b * 1.15;
    mould(out, 'facade', edge, Math.min(a, b2), Math.max(a, b2), base, y, 0.092, 0.03, tone.ivory);
  }
  mould(
    out,
    'facade',
    edge,
    x - b * 1.23,
    x + b * 1.23,
    base - 0.14,
    base + 0.035,
    0.154,
    0.002,
    tone.ivory,
  );
  if (detail < 1) return;
  for (const s of [-0.46, 0, 0.46]) {
    const u = x + s * b;
    facePanel(out, 'metal', edge, u - 0.0008, u + 0.0008, base + 0.05, y, 0.089, tone.metal);
  }
  for (const yy of [base + (y - base) * 0.49, y])
    facePanel(
      out,
      'metal',
      edge,
      x - b + 0.002,
      x + b - 0.002,
      yy - 0.026,
      yy + 0.026,
      0.09,
      tone.metal,
    );
}

function giantPilaster(out, edge, t, detail) {
  const half = 0.34 / edge.length;
  if (detail < 0) {
    mould(out, 'facade', edge, t - half, t + half, 4.92, 11.58, 0.21, 0.012, tone.ivory);
    mould(
      out,
      'facade',
      edge,
      t - half * 1.47,
      t + half * 1.47,
      11.58,
      12.12,
      0.28,
      0.008,
      tone.ivory,
    );
    return;
  }
  mould(out, 'facade', edge, t - half * 1.25, t + half * 1.25, 4.69, 4.93, 0.25, 0.003, tone.ivory);
  mould(out, 'facade', edge, t - half, t + half, 4.92, 11.54, 0.204, 0.015, tone.ivory);
  mould(
    out,
    'facade',
    edge,
    t - half * 1.34,
    t + half * 1.34,
    11.52,
    11.71,
    0.247,
    0.006,
    tone.ivory,
  );
  mould(
    out,
    'facade',
    edge,
    t - half * 1.54,
    t + half * 1.54,
    11.81,
    12.14,
    0.312,
    0.008,
    tone.ivory,
  );
  if (detail < 1) return;
  const p = edge.point;
  for (const x of [-0.84, 0, 0.84]) {
    const u = t + x * half;
    face(
      out,
      'facade',
      [
        p(u - half * 0.57, 11.71, 0.254),
        p(u + half * 0.57, 11.71, 0.254),
        p(u + half * 0.31, 11.991, 0.344),
      ],
      edge.n,
      tone.ivory,
    );
  }
  if (detail > 1)
    for (const x of [-0.68, -0.34, 0, 0.34, 0.68]) {
      const u = t + half * x;
      facePanel(
        out,
        'facade',
        edge,
        u - half * 0.06,
        u + half * 0.06,
        5.07,
        11.35,
        0.21,
        tone.plaster,
      );
    }
}

function publicElevation(out, edge, count, detail) {
  const south = edge.id === 3;
  for (let i = 0; i <= count; i++) giantPilaster(out, edge, lerp(0.022, 0.978, i / count), detail);
  const between = (a, b, c) => lerp(a, b, c);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const rich = south && i >= 2 && i <= 4;
    const center = edge.point(t, 0)[0];
    const nearest = rich
      ? site.steps.reduce((a, b) => (Math.abs(a.x - center) < Math.abs(b.x - center) ? a : b))
      : undefined;
    const low = rich ? nearest.y[1] + 0.21 : Math.min(2.38, sill(edge, t) + 0.6);
    const base = rich ? low - 0.05 : low;
    const head = rich ? 3.83 : 4.01;
    arch(
      out,
      edge,
      t,
      Math.min(1.5, (edge.length / count) * 0.28) / edge.length,
      base,
      head,
      rich ? 'wood' : 'glazing',
      rich ? tone.wood : tone.glass,
      detail,
    );
    if (rich && detail >= 1) {
      const q = edge.point(t, 0, 0.122);
      for (const dx of [-0.19, 0.19])
        box(
          out,
          'metal',
          [q[0] + dx - 0.026, low + 1.09, q[2] - 0.016],
          [q[0] + dx + 0.026, low + 1.27, q[2] + 0.007],
          tone.metal,
        );
    }
    const half = (south && i === 3 ? 1.61 : south ? 1.39 : 1.24) / edge.length;
    arch(out, edge, t, half, 6.12, south && i === 3 ? 10.91 : 10.55, 'glazing', tone.glass, detail);
    if (detail < 0) continue;
    const a = between(i / count, (i + 1) / count, 0.23),
      b = between(i / count, (i + 1) / count, 0.77);
    mould(out, 'facade', edge, a, b, 5.86, 6.08, 0.44, 0.007, tone.ivory);
    mould(out, 'metal', edge, a, b, 6.08, 6.76, 0.43, 0.402, tone.metal);
    if (detail > 0)
      for (let j = 0; j < 7; j++) {
        const x = lerp(a, b, j / 6);
        mould(out, 'facade', edge, x - 0.0006, x + 0.0006, 6.11, 6.67, 0.468, 0.423, tone.ivory);
      }
    if (detail > 1)
      for (const z of [-1, 1]) {
        const x = t + z * 0.64 * half;
        facePanel(out, 'facade', edge, x - 0.0009, x + 0.0009, 10.84, 11.49, 0.126, tone.plaster);
      }
  }
}

function stairs(out) {
  for (const { x, width, toe, z, y } of site.steps) {
    const at = (i, step, inner) => [
      x + (i - 1) * width,
      y[i] + step * 0.073,
      lerp(toe, z - 0.07, (step + Number(inner)) / 3),
    ];
    for (let step = 0; step < 3; step++) {
      for (let j = 0; j < 2; j++) {
        face(
          out,
          'limestone',
          [at(j, step, false), at(j + 1, step, false), at(j + 1, step, true), at(j, step, true)],
          [0, 1, 0],
          tone.stone,
        );
        face(
          out,
          'limestone',
          [
            at(j, step, true),
            at(j + 1, step, true),
            at(j + 1, step + 1, false),
            at(j, step + 1, false),
          ],
          [0, 0, 1],
          tone.base,
        );
      }
      for (const [i, s] of [
        [0, -1],
        [2, 1],
      ]) {
        const a = at(i, step, false),
          b = at(i, step, true);
        face(
          out,
          'limestone',
          [a, b, [b[0], b[1] - 0.26, b[2]], [a[0], a[1] - 0.26, a[2]]],
          [s, 0, 0],
          tone.base,
        );
      }
    }
  }
}

const glyphs = {
  T: [
    [0, 1, 1, 1],
    [0.5, 1, 0.5, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.75, 0.5],
    [0, 0, 1, 0],
  ],
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.24, 0.44, 0.76, 0.44],
  ],
  R: [
    [0, 0, 0, 1],
    [0, 1, 0.87, 1],
    [0.87, 1, 0.87, 0.5],
    [0.87, 0.5, 0, 0.5],
    [0.4, 0.5, 1, 0],
  ],
  O: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0],
    [1, 0, 0, 0],
  ],
  M: [
    [0, 0, 0, 1],
    [0, 1, 0.5, 0.43],
    [0.5, 0.43, 1, 1],
    [1, 1, 1, 0],
  ],
  L: [
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  I: [[0.48, 1, 0.48, 0]],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  S: [
    [1, 1, 0, 1],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
    [1, 0.5, 1, 0],
    [1, 0, 0, 0],
  ],
  Z: [
    [0, 1, 1, 1],
    [1, 1, 0, 0],
    [0, 0, 1, 0],
  ],
};
function sign(out, detail) {
  const edge = edges[3];
  mould(out, 'facade', edge, 0.303, 0.697, 3.954, 4.249, 0.173, 0.024, tone.plaster);
  if (detail < 1) return;
  const word = 'TEATRO MELICO SALAZAR';
  const width = 12.45 / word.length;
  for (let i = 0; i < word.length; i++) {
    const x = (i - word.length / 2) * width - 0.245;
    for (const [a, b, c, d] of glyphs[word[i]] ?? [])
      beam(
        out,
        'metal',
        [x + a * 0.75 * width, 4.009 + b * 0.211, site.front + 0.197],
        [x + c * 0.75 * width, 4.009 + d * 0.211, site.front + 0.197],
        0.031,
        0.03,
        tone.gold,
      );
  }
}

function build(out, detail) {
  walls(out, detail);
  publicElevation(out, edges[2], 5, detail);
  publicElevation(out, edges[3], 7, detail);
  stairs(out);
  sign(out, detail);
}
export const buildSkyline = outward((out) => build(out, -1), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 0), { grade: -2 });
export const buildStreet = outward((out) => build(out, 1), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 2), { grade: -2 });
