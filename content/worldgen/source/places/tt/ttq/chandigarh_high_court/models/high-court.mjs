import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
  coated: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.75 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
};
const colors = {
  edge: rgb('bbb29e'),
  body: rgb('a99d86'),
  fascia: rgb('b8ac95'),
  steel: rgb('635d53'),
  screen: rgb('b5a993'),
  slab: rgb('b7b1a4'),
  roof: rgb('aca79b'),
  dark: rgb('7b6b57'),
  glass: rgb('4b6573'),
  deepglass: rgb('333e46'),
  green: rgb('366f66'),
  yellow: rgb('d9ad57'),
  red: rgb('aa5449'),
  redDark: rgb('7b453d'),
  gutter: rgb('958c7a'),
};
const { u, v } = site.axes;
const transform = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const orient = (sink) => ({
  addQuad(slot, ref, points, n, uv, color) {
    sink.addQuad(slot, ref, points.map(transform), transform(n), uv, color);
  },
  addTriangle(slot, ref, points, n, uv, color) {
    sink.addTriangle(slot, ref, points.map(transform), transform(n), uv, color);
  },
});
const left = -58.22,
  right = 50.07,
  front = -19.465,
  back = 14.43;
const annexStart = 19.5,
  annexBack = 28.48;
const bodyRoof = 15.05,
  crest = 23.36;
const bays = [
  left,
  -49.75,
  -41.27,
  -32.79,
  -24.31,
  -15.83,
  -7.35,
  1.13,
  9.65,
  20.68,
  31.72,
  40.85,
  right,
];
const piers = [
  [9.65, colors.red],
  [20.68, colors.yellow],
  [31.72, colors.green],
];
const app = site.frontGrade;
function gradeAt(x) {
  const k = app.findIndex((p) => p.x >= x);
  if (k < 0) return app.at(-1).grade;
  if (k === 0) return app[0].grade;
  const a = app[k - 1],
    b = app[k];
  return a.grade + ((b.grade - a.grade) * (x - a.x)) / (b.x - a.x);
}
function pane(out, x0, x1, y0, y1, z, color, rear = false) {
  const points = [
    [x1, y0, z],
    [x0, y0, z],
    [x0, y1, z],
    [x1, y1, z],
  ];
  out.addQuad(
    'glass',
    'metric:uv',
    rear ? points.toReversed() : points,
    [0, 0, rear ? 1 : -1],
    [
      [0.12, 0.18],
      [0.86, 0.18],
      [0.86, 0.83],
      [0.12, 0.83],
    ],
    color,
  );
}
function slab(out, xa, xb, za, zb, ya, yb, yc, yd, thickness, color) {
  const a = [xa, ya, za],
    b = [xa, yb, zb],
    c = [xb, yc, zb],
    d = [xb, yd, za];
  const a0 = [xa, ya - thickness, za],
    b0 = [xa, yb - thickness, zb];
  const c0 = [xb, yc - thickness, zb],
    d0 = [xb, yd - thickness, za];
  tri(out, 'paving', a, b, c, color);
  tri(out, 'paving', a, c, d, color);
  tri(out, 'paving', a0, d0, c0, color);
  tri(out, 'paving', a0, c0, b0, color);
  quad4(out, 'paving', a0, b0, b, a, color);
  quad4(out, 'paving', d0, a0, a, d, color);
  quad4(out, 'paving', b0, c0, c, b, color);
  quad4(out, 'paving', c0, d0, d, c, color);
}
const vaultAt = (t) => 18.34 + 4.33 * Math.sin(Math.PI * t);
function vaultHeight(x, detail) {
  const b = Math.max(
      1,
      bays.findIndex((point) => point >= x),
    ),
    a = bays[b - 1];
  const steps = [2, 4, 8, 13][detail],
    step = ((x - a) / (bays[b] - a)) * steps;
  const s = Math.floor(step),
    r = step - s;
  return (1 - r) * vaultAt(s / steps) + r * vaultAt((s + 1) / steps);
}
function vaultSurface(out, X, Z, row) {
  for (let i = 1; i < X.length; i++) {
    const x = X[i - 1],
      next = X[i];
    for (let j = 1; j < Z.length; j++) {
      const z = Z[j - 1],
        nextZ = Z[j];
      const a = [x, row(x, z), z],
        b = [x, row(x, nextZ), nextZ],
        c = [next, row(next, nextZ), nextZ],
        d = [next, row(next, z), z];
      const drop = ([a, b, c]) => [a, b - 0.35, c];
      tri(out, 'paving', a, b, c, colors.roof);
      tri(out, 'paving', a, c, d, colors.roof);
      tri(out, 'paving', drop(a), drop(c), drop(b), colors.roof);
      tri(out, 'paving', drop(a), drop(d), drop(c), colors.roof);
      if (j === Z.length - 1) quad4(out, 'paving', drop(b), drop(c), c, b, colors.edge);
    }
  }
}
function parasol(out, detail) {
  // Shallow shells meet a straight leading edge and leave a real gap above the court blocks.
  const steps = [2, 4, 8, 13][detail];
  const depths =
    detail === 1
      ? [front + 0.7, -13.1, -9.2, back - 0.48]
      : [front + 0.7, -16.7, -13.1, -9.2, -3.75, back - 0.48];
  for (let b = 1; b < bays.length; b++) {
    const x0 = bays[b - 1],
      span = bays[b] - x0;
    const X = Array.from({ length: steps + 1 }, (_, i) => x0 + (span * i) / steps);
    const row = (x, z) => {
      const yo = vaultAt((x - x0) / span),
        t = Math.max(0, (-9.2 - z) / 9.565);
      return yo + (crest - 0.36 - yo) * t * t;
    };
    vaultSurface(out, X, depths, row);
  }
  abox(
    out,
    'concrete',
    [left, crest - 1.17, front],
    [right, crest + 0.08, front + 0.99],
    colors.fascia,
  );
  abox(
    out,
    'concrete',
    [left, crest - 0.17, front - 0.001],
    [right, crest + 0.13, front + 0.145],
    colors.edge,
  );
  for (const [x, X] of [
    [left, left + 0.88],
    [right - 0.88, right],
  ]) {
    abox(out, 'concrete', [x, -2.95, front], [X, crest + 0.11, back], colors.body);
  }
  if (detail >= 1) {
    for (const x of bays.slice(1, -1)) {
      abox(
        out,
        'concrete',
        [x - 0.14, 17.91, -9.23],
        [x + 0.14, 18.57, back - 0.49],
        colors.gutter,
      );
    }
  }
}
function screen(out, x0, x1, z, detail, singleCourt) {
  const panels = singleCourt ? 1 : 8;
  const columns = [1, 2, 4, 5][detail];
  const courses = detail === 0 ? [1.24, 7.5, 12.8] : [-0.03, 3.05, 5.43, 8.2, 10.88, 13.11];
  const wall = z + 1.81,
    divide = (x1 - x0) / panels;
  abox(out, 'concrete', [x0, -3.3, z + 0.29], [x1, courses[0], wall + 0.62], colors.dark);
  abox(out, 'concrete', [x0, 13.45, z - 0.52], [x1, bodyRoof, wall + 0.29], colors.edge);
  for (let row = 0; row < courses.length - 1; row++) {
    const y = courses[row],
      Y = courses[row + 1];
    pane(out, x0, x1, y + 0.16, Y - 0.12, wall, row % 2 ? colors.glass : colors.deepglass);
    abox(out, 'concrete', [x0, y - 0.14, z], [x1, y + 0.14, wall + 0.09], colors.screen);
  }
  abox(out, 'concrete', [x0, 13.01, z + 0.08], [x1, 13.33, wall], colors.screen);
  for (let panel = 0; panel < panels; panel++) {
    const a = x0 + panel * divide,
      b = a + divide;
    abox(
      out,
      'concrete',
      [a, courses[0] - 0.1, z + 0.03],
      [a + 0.27, bodyRoof, wall + 0.09],
      colors.edge,
    );
    if (detail === 0) continue;
    for (let row = 0; row < courses.length - 1; row++) {
      const y = courses[row] + 0.1,
        Y = courses[row + 1] - 0.07;
      for (let k = 1; k <= columns; k++) {
        const remain = ((b - a - 0.83) * k) / (columns + 1);
        const shift = (row + k + panel) % 3 === 0 ? 0.23 : -0.19;
        const x = a + 0.4 + remain + shift;
        const tilt = row === courses.length - 2 ? -0.53 : 0;
        quad4(
          out,
          'concrete',
          [x, y, z + 0.13],
          [x, y, wall + 0.08],
          [x + tilt, Y, wall + 0.08],
          [x + tilt, Y, z + 0.13],
          colors.screen,
        );
        quad4(
          out,
          'concrete',
          [x + 0.17 + tilt, Y, z + 0.13],
          [x + 0.17 + tilt, Y, wall + 0.08],
          [x + 0.17, y, wall + 0.08],
          [x + 0.17, y, z + 0.13],
          colors.screen,
        );
        quad4(
          out,
          'concrete',
          [x + 0.17, y, z + 0.13],
          [x, y, z + 0.13],
          [x + tilt, Y, z + 0.13],
          [x + 0.17 + tilt, Y, z + 0.13],
          colors.screen,
        );
        if (detail >= 2 && (row + k + panel) % 3 === 1) {
          const w = (divide / (columns + 1)) * 0.54;
          abox(
            out,
            'concrete',
            [x + 0.11, y + 0.45, z + 0.65],
            [Math.min(x + w, b - 0.12), y + 0.89, wall + 0.04],
            colors.screen,
          );
        }
        if (detail >= 3) {
          const g = x + 0.58;
          abox(out, 'coated', [g, y, wall - 0.038], [g + 0.035, Y, wall + 0.014], colors.steel);
        }
      }
    }
  }
  abox(
    out,
    'concrete',
    [x1 - 0.3, courses[0] - 0.1, z + 0.03],
    [x1, bodyRoof, wall + 0.18],
    colors.edge,
  );
}
function rearBands(out, x0, x1, z, height, detail) {
  abox(out, 'concrete', [x0, -3.5, z - 0.78], [x1, 1.11, z + 0.01], colors.body);
  const bands = detail === 0 ? 2 : Math.round((height - 1.11) / 3.25);
  for (let row = 0; row < bands; row++) {
    const y = 1.11 + (row * (height - 1.11)) / bands,
      next = 1.11 + ((row + 1) * (height - 1.11)) / bands;
    pane(out, x0 + 0.05, x1 - 0.05, y + 0.62, next - 0.41, z - 0.71, colors.glass, true);
    abox(out, 'concrete', [x0, y - 0.096, z - 0.86], [x1, y + 0.6, z + 0.01], colors.edge);
    const n = detail === 0 ? 1 : Math.ceil((x1 - x0) / [1, 10.2, 4.8, 3.7][detail]);
    for (let i = 0; i <= n; i++) {
      const x = Math.max(x0 + 0.13, Math.min(x1 - 0.13, x0 + (i * (x1 - x0)) / n));
      abox(
        out,
        'concrete',
        [x - 0.12, y + 0.58, z - 0.76],
        [x + 0.12, next - 0.34, z + 0.01],
        colors.screen,
      );
    }
  }
  abox(out, 'concrete', [x0, height - 0.49, z - 0.91], [x1, height + 0.4, z + 0.01], colors.edge);
}
function courtBlocks(out, detail) {
  for (const [x0, x1, end, z] of [
    [left + 0.866, 8.53, back - 0.015, -12.92],
    [32.99, right - 0.866, back - 0.015, -12.17],
  ]) {
    screen(out, x0, x1, z, detail, x0 > 0);
    abox(out, 'concrete', [x0, -3.6, z + 0.7], [x0 + 0.52, bodyRoof, end], colors.body);
    abox(out, 'concrete', [x1 - 0.48, -3.6, z + 0.75], [x1, bodyRoof, end], colors.body);
    abox(out, 'paving', [x0, bodyRoof - 0.23, z + 0.09], [x1, bodyRoof + 0.22, end], colors.roof);
    rearBands(out, x0, x1, end, bodyRoof, detail);
    if (detail >= 1) {
      for (const x of [x0 + 0.82, x1 - 0.81])
        abox(out, 'concrete', [x - 0.22, 14.95, 4.8], [x + 0.22, 19.23, 5.3], colors.edge);
    }
  }
  rearBands(out, annexStart, right, annexBack - 0.02, 10.92, detail);
  abox(
    out,
    'concrete',
    [annexStart, -3.45, back - 0.1],
    [annexStart + 0.49, 10.94, annexBack],
    colors.body,
  );
  abox(out, 'concrete', [right - 0.54, -3.45, back - 0.14], [right, 10.94, annexBack], colors.body);
  abox(out, 'paving', [annexStart, 10.89, back - 0.16], [right, 11.3, annexBack], colors.roof);
}
function paintedPier(out, x, color, detail) {
  const y = gradeAt(x) - 0.58,
    z = -15.19,
    half = x === 9.65 ? 0.96 : 1.06;
  const nz = 11.95;
  const points = [
    [x - half, z + 0.64],
    [x - half * 0.7, z + 0.08],
    [x, z - 0.1],
    [x + half * 0.68, z + 0.06],
    [x + half, z + 0.54],
    [x + half, -10.2],
    [x + half, nz],
    [x - half, nz],
    [x - half, -10.2],
  ];
  const ring =
    detail === 0 ? [points[0], points[4], points[5], points[6], points[7], points[8]] : points;
  const topAt = (p) => {
    const h = vaultHeight(p[0], detail);
    const t = Math.max(0, (-9.2 - p[1]) / 9.565);
    return h + (crest - 0.36 - h) * t * t - 0.45;
  };
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length];
    quad4(
      out,
      'coated',
      [a[0], y, a[1]],
      [a[0], topAt(a), a[1]],
      [b[0], topAt(b), b[1]],
      [b[0], y, b[1]],
      color,
    );
  }
  if (detail > 0) {
    abox(out, 'concrete', [x - 0.24, 17.95, -9.65], [x + 0.24, 18.65, 11.97], colors.body);
  }
  if (detail > 0 && x === 9.65) {
    for (const [y, h] of [
      [2.15, 1.92],
      [6.5, 2.54],
    ]) {
      abox(
        out,
        'coated',
        [x + half - 0.05, y, -9.22],
        [x + half + 0.02, y + h, -8.28],
        colors.redDark,
      );
    }
  }
}
function loggia(out, detail) {
  for (const [x, color] of piers) paintedPier(out, x, color, detail);
  const { courtGround, courtGroundX, courtGroundZ } = site;
  for (let j = 1; j < courtGroundZ.length; j++) {
    const z = courtGroundZ[j - 1],
      Z = courtGroundZ[j];
    const offset = j === 1 ? 0.055 : 0.16;
    for (let i = 1; i < courtGroundX.length; i++) {
      const a = courtGroundX[i - 1],
        b = courtGroundX[i];
      const y = courtGround[j - 1][i - 1] + offset,
        Y = courtGround[j - 1][i] + offset;
      const next = courtGround[j][i - 1] + 0.16,
        NEXT = courtGround[j][i] + 0.16;
      const P = [a, y, z + 0.006],
        Q = [a, next, Z + 0.006],
        R = [b, NEXT, Z + 0.006],
        S = [b, Y, z + 0.006];
      tri(out, 'paving', P, Q, R, colors.slab);
      tri(out, 'paving', P, R, S, colors.slab);
    }
  }
  // Alternating shallow flights follow the sculptural circulation behind the piers.
  const start = -1.54,
    far = 14.3;
  const flights = [
    [13.0, 29.0, 8.04, 11.2, start, 1.1],
    [13.0, 29.0, 11.22, far, 4.06, 1.1],
    [13.0, 29.0, 8.04, 11.2, 4.06, 6.76],
    [13.0, 29.0, 11.22, far, 9.46, 6.76],
  ];
  for (const [i, [x, X, z, Z, y, Y]] of flights.entries()) {
    slab(out, x, X, z, Z, y, y, Y, Y, 0.41, colors.slab);
    for (const z0 of [z, Z - 0.115]) {
      quad4(
        out,
        'concrete',
        [x, y - 0.12, z0],
        [X, Y - 0.12, z0],
        [X, Y + 0.86, z0],
        [x, y + 0.86, z0],
        colors.edge,
      );
      quad4(
        out,
        'concrete',
        [X, Y - 0.12, z0 + 0.107],
        [x, y - 0.12, z0 + 0.107],
        [x, y + 0.86, z0 + 0.107],
        [X, Y + 0.86, z0 + 0.107],
        colors.edge,
      );
      quad4(
        out,
        'concrete',
        [x, y + 0.86, z0],
        [x, y + 0.86, z0 + 0.107],
        [X, Y + 0.86, z0 + 0.107],
        [X, Y + 0.86, z0],
        colors.screen,
      );
    }
    const end = i % 2 === 0 ? 29.0 : 11.4,
      h = i % 2 === 0 ? Y : y;
    abox(out, 'concrete', [end, h - 0.39, 8.03], [end + 1.63, h, far], colors.slab);
  }
  for (const x of [13.1, 28.82]) {
    abox(out, 'concrete', [x - 0.17, -3.05, 9.46], [x + 0.17, 4.05, 9.82], colors.body);
  }
}
function build(sink, detail) {
  const out = orient(sink);
  parasol(out, detail);
  courtBlocks(out, detail);
  loggia(out, detail);
}
export const buildSkyline = outward(function buildSkyline(sink) {
  const out = orient(sink);
  abox(
    out,
    'concrete',
    [left, crest - 1.17, front],
    [right, crest + 0.13, front + 1],
    colors.fascia,
  );
  for (const [x, X] of [
    [left, left + 0.88],
    [right - 0.88, right],
  ]) {
    abox(out, 'concrete', [x, -2.95, front], [X, crest + 0.13, back], colors.body);
  }
  for (let i = 1; i < bays.length; i++) {
    const a = bays[i - 1],
      b = bays[i],
      mid = 0.5 * (a + b);
    slab(
      out,
      a,
      b,
      front + 0.7,
      -10.2,
      crest - 0.36,
      18.34,
      18.34,
      crest - 0.36,
      0.37,
      colors.roof,
    );
    slab(out, a, mid, -10.2, back - 0.48, 18.34, 18.34, 22.67, 22.67, 0.37, colors.roof);
    slab(out, mid, b, -10.2, back - 0.48, 22.67, 22.67, 18.34, 18.34, 0.37, colors.roof);
  }
  for (const [x, X, z] of [
    [left + 0.85, 8.53, -12.92],
    [32.99, right - 0.85, -12.17],
  ]) {
    abox(out, 'concrete', [x, -3.35, z + 0.72], [X, bodyRoof, back], colors.body);
    pane(out, x + 0.12, X - 0.12, 1.04, 13.0, z + 0.68, colors.deepglass);
    for (const y of [1.1, 6.9, 12.9])
      abox(out, 'concrete', [x, y - 0.17, z], [X, y + 0.18, z + 0.82], colors.edge);
  }
  for (const x of bays.slice(1, 9)) {
    abox(out, 'concrete', [x - 0.125, 0.97, -12.97], [x + 0.125, 14.94, -12.21], colors.screen);
  }
  abox(out, 'concrete', [annexStart, -3.45, back - 0.08], [right, 11.3, annexBack], colors.body);
  for (const [x, color] of piers) paintedPier(out, x, color, 0);
  slab(
    out,
    8,
    33,
    front + 0.025,
    6.48,
    gradeAt(8) + 0.05,
    -0.96,
    -0.96,
    gradeAt(33) + 0.05,
    0.26,
    colors.slab,
  );
}, { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
