/** Extant Hestiatorion gate: restored east corner, two Doric columns and the northern ramp. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  mix,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;
const { block, course, point, sample } = fitRuinMasonry(site);
const paint = palette({
  restored: 'cdc8b8',
  marble: 'd7d3c4',
  cream: 'c9c5b7',
  old: 'c2b9a7',
  originalColumn: 'b1ad9f',
  inset: 'b9ad9b',
  shadow: 'a6a296',
});
const floor = 0.75;
const front = -2.19;
const columns = [
  [2.03, 0.43],
  [4.18, 0.43],
];

function rect(x0, z0, x1, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
}

function solid(out, role, coords, bottom, top, color) {
  const ring = (y) => coords.map(([x, z]) => point(x, typeof y === 'number' ? y : y(x, z), z));
  loft(out, role, [ring(bottom), ring(top)], color);
}

function podium(out, tier) {
  for (const [i, [half, z0, z1, bottom, top]] of [
    [5.72, -3.11, 4.14, -0.24, 0.29],
    [5.48, -2.91, 3.97, 0.29, 0.52],
    [5.23, -2.74, 3.76, 0.52, 0.68],
  ].entries()) {
    const box = rect(-half, z0, half, z1);
    // Only the lowest course reaches through the, slightly sloping, local grade.
    const base = i === 0 ? (x, z) => Math.min(bottom, sample(x, z) - 0.16) : bottom;
    const tread = i === 0 ? (x, z) => Math.max(top, sample(x, z) + 0.075) : top;
    solid(
      out,
      i === 0 ? 'exposed' : 'dressed',
      box,
      base,
      tread,
      i === 0 ? paint.old : paint.restored,
    );
  }
  const n = [2, 3, 5, 5][tier];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const pad = 0.018;
      const x0 = mix(-5.22, 5.22, i / n) + pad,
        x1 = mix(-5.22, 5.22, (i + 1) / n) - pad;
      const z0 = mix(-2.73, 3.74, j / n) + pad,
        z1 = mix(-2.73, 3.74, (j + 1) / n) - pad;
      solid(
        out,
        'dressed',
        rect(x0, z0, x1, z1),
        0.672,
        floor + (j % 2) * 0.006,
        (i + j * 2) % 3 === 0 ? paint.cream : paint.marble,
      );
    }
  const from = -5.14,
    to = -2.57;
  const y = (x, z) =>
    mix(Math.max(-0.12, sample(x, from) + 0.035), floor, (z - from) / (to - from));
  const pieces = [1, 3, 5, 7][tier];
  for (let i = 0; i < pieces; i++) {
    const z0 = mix(from, to, i / pieces),
      z1 = mix(from, to, (i + 1) / pieces) - 0.021;
    solid(out, 'dressed', rect(-1.12, z0, 1.13, z1), (x, z) => y(x, z) - 0.16, y, paint.restored);
  }
}

function column(out, tier, x, radius, seed) {
  const n = [10, 22, 48, 80][tier];
  const flutes = n === 80 ? [1, 0.956, 0.884, 0.956] : n === 48 ? [1, 0.9, 1, 0.9] : [1];
  const ring = (y, f) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-2 * Math.PI * i) / n;
      const r = radius * f * flutes[i % flutes.length];
      return point(x + Math.cos(a) * r, y, front + Math.sin(a) * r);
    });
  const levels = [
    [0.75, 1.02],
    [1.35, 1],
    [1.92, 0.99],
    [2.52, 0.977],
    [3.15, 0.958],
    [3.84, 0.94],
    [4.44, 0.914],
    [4.91, 0.89],
    [5.04, 0.92],
  ];
  const oldSections = seed === 0 ? new Set([3, 4, 6]) : new Set([2, 7]);
  for (let i = 1; i < levels.length; i++) {
    const then = ring(...levels[i - 1]),
      now = ring(...levels[i]);
    for (let j = 0; j < n; j++) {
      const next = (j + 1) % n;
      const old =
        oldSections.has(i) &&
        Math.cos(((j + 0.5) * Math.PI * 2) / n + i * 1.71 + seed * 0.66) < 0.51;
      const panel = [then[j], then[next], now[next], now[j]];
      out.addQuad(
        'dressed',
        'palette:#ffffff',
        panel,
        normalFor(...panel),
        undefined,
        old ? paint.originalColumn : paint.restored,
      );
    }
  }
  loft(out, 'dressed', [ring(5.035, 0.91), ring(5.145, 1.13), ring(5.2, 1.22)], paint.marble, {
    cap: false,
  });
  solid(
    out,
    'dressed',
    rect(x - 0.55, front - 0.55, x + 0.55, front + 0.55),
    5.17,
    5.32,
    paint.marble,
  );
}

function returnWall(out, tier) {
  const outer = 4.83,
    inner = 4.1;
  const rows = [
    [0.74, 1.22, 2.62],
    [1.22, 1.78, 2.21],
    [1.78, 2.35, 1.63],
    [2.35, 2.93, 1.11],
    [2.93, 3.48, 0.78],
    [3.48, 4.04, 0.28],
    [4.04, 4.63, -0.17],
    [4.63, 5.32, -0.66],
  ];
  for (const [i, [low, high, end]] of rows.entries()) {
    const start = front + 0.48;
    solid(
      out,
      'dressed',
      rect(inner + 0.15, start, outer - 0.11, end - 0.035),
      low - 0.017,
      high - 0.003,
      paint.inset,
    );
    const n = tier === 0 ? 1 : Math.ceil((end - start) / [3, 1.72, 1.24, 0.97][tier]);
    for (let j = 0; j < n; j++) {
      const z0 = mix(start, end, j / n) + (j === 0 ? 0 : 0.02),
        z1 = mix(start, end, (j + 1) / n);
      const exposed = (i + 2 * j) % 5 === 1;
      solid(
        out,
        'dressed',
        rect(inner - (j % 2) * 0.041, z0, outer + (i % 2) * 0.025, z1),
        low,
        high - 0.012,
        exposed ? paint.inset : paint.cream,
      );
    }
    if (tier > 1 && (i === 1 || i === 4 || i === 6))
      solid(
        out,
        'dressed',
        rect(outer - 0.06, end - 0.29, outer + 0.025, end - 0.047),
        low + 0.085,
        Math.min(high - 0.02, low + 0.29),
        paint.inset,
      );
  }
}

function entablature(out, tier) {
  const [old, dressed] = ['exposed', 'dressed'];
  const [x0, x1, z0, z1] = [1.4, 4.88, front - 0.56, front + 0.51];
  solid(out, dressed, rect(x0, z0, x1, z1), 5.28, 5.59, paint.restored);
  solid(
    out,
    dressed,
    rect(x0 - 0.05, z0 - 0.075, x1 + 0.065, z1 + 0.08),
    5.589,
    5.72,
    paint.marble,
  );
  solid(out, dressed, rect(x0 + 0.015, z0, x1 - 0.028, z1), 5.719, 6.14, paint.inset);
  if (tier > 0)
    for (let i = 0; i < 5; i++) {
      const at = mix(x0 + 0.21, x1 - 0.19, i / 4),
        grooves = tier === 1 ? 1 : 3;
      for (let j = 0; j < grooves; j++) {
        const x = at + (j - (grooves - 1) / 2) * 0.063;
        solid(
          out,
          dressed,
          rect(x - 0.023, z0 - 0.027, x + 0.024, z0 + 0.026),
          5.745,
          6.1,
          paint.shadow,
        );
      }
    }
  solid(out, dressed, rect(x0 - 0.16, z0 - 0.18, x1 + 0.13, z1 + 0.095), 6.14, 6.28, paint.marble);
  solid(
    out,
    old,
    rect(x0 + 0.15, z0 + 0.1, x1 - 0.21, z1 - 0.07),
    6.28,
    (x) => mix(6.34, 6.63, (x - x0) / (x1 - x0)),
    paint.old,
  );
}

function build(out, tier) {
  podium(out, tier);
  columns.forEach(([x, r], i) => {
    column(out, tier, x, r, i);
  });
  returnWall(out, tier);
  entablature(out, tier);
  for (const [i, [x, z, w, d, h]] of [
    [-4.77, -2.3, 0.8, 0.91, 0.84],
    [-1.66, -2.06, 0.94, 0.74, 0.64],
    [1.28, -2.08, 0.72, 0.77, 0.59],
    [-4.25, 3.5, 1.08, 0.74, 0.28],
    [-2.61, 3.61, 0.91, 0.68, 0.25],
  ].entries()) {
    const base = Math.max(floor, sample(x, z) + 0.025);
    solid(
      out,
      i % 2 === 0 ? 'dressed' : 'exposed',
      rect(x - w / 2, z - d / 2, x + w / 2, z + d / 2),
      base,
      base + h * 0.66,
      i % 2 === 0 ? paint.marble : paint.old,
    );
  }
  course(out, tier, {
    from: -5.77,
    to: 5.92,
    at: 4.82,
    width: 0.63,
    high: 0.25,
    seed: 28,
    gaps: [[-1.46, 0.63]],
  });
  if (tier >= 2)
    block(
      out,
      tier,
      'exposed',
      { x: -5.45, z: -3.69, w: 0.55, d: 0.44, high: 0.21, angle: 0.17 },
      52,
    );
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
