import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  abox,
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  mass: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.73 },
  door: { slot: 'door', graph: 'metal_painted', roughness: 0.85 },
};
const c = {
  pale: rgb('c1b8a5'),
  edge: rgb('a99d87'),
  grey: rgb('b1a58e'),
  dark: rgb('938575'),
  roof: rgb('bdb7a8'),
  beam: rgb('b9af9e'),
  bottom: rgb('a69c8a'),
  glass: rgb('50636c'),
  glass2: rgb('5d6f75'),
  glassShade: rgb('4b5960'),
  ochre: rgb('ad7850'),
  door: rgb('893e32'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];

const rotate = (out) => ({
  addQuad(s, r, p, n, uv, col) {
    out.addQuad(s, r, p.map(W), W(n), uv, col);
  },
  addTriangle(s, r, p, n, uv, col) {
    out.addTriangle(s, r, p.map(W), W(n), uv, col);
  },
  addCap(s, _ref, ring, holes, y, n, _uv, col) {
    const rings = [ring, ...holes];
    const contour = rings.flat();
    const holesAt = holes.map((_, i) =>
      rings.slice(0, i + 1).reduce((sum, b) => sum + b.length, 0),
    );
    const indices = earcut(contour.flat(), holesAt);
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((k) => contour[k]);
      const [a, b, c] = points;
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const [p, q, t] = (area * n[1] < 0 ? points : points.toReversed()).map((h) =>
        W([h[0], y(h), h[1]]),
      );
      tri(out, s, p, q, t, col);
    }
    return indices.length > 0;
  },
});
const left = -127.0,
  right = 127.31,
  north = -10.34,
  south = 10.57,
  parapet = 40.36;
const breaks = [left, -86.0, -44.02, -2.62, 39.36, 81.97, right];
const vents = [-80.1, -62.8, -39.0, -19.9, 14.9, 51.9, 76.2, 100.4];
const faceSouth = 10.58,
  faceNorth = -10.45;
const norm = (sign) => [0, 0, sign];
function pane(out, x, X, y, Y, z, sign, color) {
  const p = [
    [x, y, z],
    [X, y, z],
    [X, Y, z],
    [x, Y, z],
  ];
  out.addQuad(
    'glass',
    'metric:uv',
    sign > 0 ? p : p.toReversed(),
    norm(sign),
    [
      [0.14, 0.18],
      [0.86, 0.18],
      [0.86, 0.82],
      [0.14, 0.82],
    ],
    color,
  );
}
function plane(out, slot, x, X, y, Y, z, sign, color) {
  const p = [
    [x, y, z],
    [X, y, z],
    [X, Y, z],
    [x, Y, z],
  ];
  quad4(out, slot, ...(sign > 0 ? p : p.toReversed()), color);
}
function footing(x, side) {
  const rows = site.bases;
  const k = rows.findIndex((row) => row.x >= x);
  const j = side > 0 ? 2 : 0;
  if (k < 0) return rows.at(-1).grade[j];
  if (k === 0) return rows[0].grade[j];
  const a = rows[k - 1],
    b = rows[k];
  return a.grade[j] + ((b.grade[j] - a.grade[j]) * (x - a.x)) / (b.x - a.x);
}
function shelf(out, x, X, y, h, z, inner, detail, color) {
  const low = Math.min(z, inner),
    high = Math.max(z, inner);
  if (detail >= 2) abox(out, 'mass', [x, y, low], [X, y + h, high], color);
  else {
    const s = z > 0 ? 1 : -1;
    plane(out, 'mass', x, X, y, y + h, z, s, color);
    const p = [
      [x, y, low],
      [X, y, low],
      [X, y, high],
      [x, y, high],
    ];
    quad4(out, 'mass', ...p, color);
  }
}
function officeScreens(out, detail, sign) {
  const z = sign > 0 ? faceSouth : faceNorth,
    g = z - sign * 2.22;
  const y = [10.9, 14.35, 17.86, 21.4, 25.01, 28.47, 31.97, 35.46, 38.83];
  const floors = detail === 0 ? [y[0], y[2], y[4], y[6], y[8]] : y;
  const seats = [4, 5, 7, 10][detail];
  for (let b = 1; b < breaks.length; b++) {
    const x = breaks[b - 1] + 0.28,
      X = breaks[b] - 0.28;
    const special = b === 3 || b === 4;
    for (let j = 1; j < floors.length; j++) {
      const h = floors[j - 1],
        hi = floors[j],
        opening = hi - h;
      const lens = j % 3 === 0 ? c.glass2 : c.glassShade;
      pane(out, x, X, h + 0.41, hi - 0.17, g, sign, lens);
      shelf(out, x, X, h - 0.23, j % 2 === 0 ? 0.42 : 0.61, z, g, detail, c.beam);
      if (detail >= 1) {
        const panel = opening * (j % 2 === 0 ? 0.36 : 0.22);
        plane(
          out,
          'trim',
          x + 0.29,
          X - 0.29,
          h + 0.36,
          h + 0.36 + panel,
          z - sign * 0.68,
          sign,
          j % 2 ? c.grey : c.pale,
        );
      }
      if (detail >= 2)
        for (let k = 0; k < seats; k++) {
          const r = x + (k * (X - x)) / seats + 0.97,
            R = x + ((k + 1) * (X - x)) / seats - 0.66;
          if ((k + j + b) % 5 === 0) {
            plane(
              out,
              'trim',
              r,
              R,
              h + 0.41,
              h + 0.46 + opening * 0.34,
              z - sign * 0.29,
              sign,
              c.edge,
            );
          }
          if (detail === 3) {
            const a = (r + R) * 0.5;
            plane(
              out,
              'trim',
              a - 0.032,
              a + 0.032,
              h + 0.37,
              hi - 0.18,
              g + sign * 0.012,
              sign,
              c.dark,
            );
          }
        }
    }
    for (let k = 0; k <= seats; k++) {
      const s = x + (k * (X - x)) / seats,
        l = Math.max(x, s - 0.147),
        r = Math.min(X, s + 0.147);
      const deep = special && k % 3 === 1 ? z + sign * 0.1 : z;
      if (detail === 0) plane(out, 'mass', l, r, y[0] - 0.14, y[8] + 0.02, deep, sign, c.edge);
      else
        abox(
          out,
          'mass',
          [l, y[0] - 0.14, Math.min(deep, g)],
          [r, y[8] + 0.02, Math.max(deep, g)],
          c.edge,
          { bottom: false },
        );
    }
    if (detail >= 1 && special) {
      // Central ministry floors project by different amounts above the entry level.
      for (const h of [15.92, 22.48, 29.41, 36.21]) {
        const after = (X - x) * 0.35;
        shelf(out, x + after, X - 0.34, h - 0.23, 0.43, z + sign * 0.27, g, detail, c.pale);
      }
    }
  }
  for (const x of breaks.slice(1, -1)) {
    abox(
      out,
      'mass',
      [x - 0.185, 10.5, Math.min(z, g)],
      [x + 0.185, 39.57, Math.max(z, g)],
      c.edge,
    );
  }
}
function pilotis(out, detail, sign) {
  const z = sign > 0 ? 10.42 : -10.26,
    back = z - sign * 4.26;
  const bays = [
    left,
    -114,
    -98,
    -85.8,
    -70.2,
    -63.9,
    -43.1,
    -29.82,
    -14.22,
    -5.25,
    8.41,
    19.4,
    35.7,
    51.34,
    69,
    83.1,
    98.9,
    114.6,
    right,
  ];
  for (let i = 1; i < bays.length; i++) {
    const x = bays[i - 1],
      X = bays[i],
      y = Math.min(footing(x, sign), footing(X, sign)) - 0.36;
    const sheltered = i !== 9 && i !== 10 && i !== 11 && i !== 5 && i !== 16 && i % 3 !== 0;
    if (sheltered) {
      abox(
        out,
        'mass',
        [x + 0.37, y - 0.29, Math.min(z - sign * 0.53, back)],
        [X - 0.37, 10.7, Math.max(z - sign * 0.53, back)],
        i % 2 ? c.bottom : c.dark,
      );
      if (detail > 0 && X - x > 9.7)
        pane(
          out,
          x + 1.17,
          X - 1.51,
          y + 2.3,
          Math.max(y + 2.62, 8.42),
          z - sign * 0.47,
          sign,
          c.glassShade,
        );
    } else {
      const { lo, hi } = {
        lo: Math.min(z - sign * 1.19, back),
        hi: Math.max(z - sign * 1.19, back),
      };
      abox(out, 'mass', [x + 0.07, footing(x, sign) - 0.9, lo], [x + 0.67, 10.86, hi], c.edge);
      if (detail > 0 && X - x > 12.0) {
        const q = (x + X) * 0.5;
        abox(
          out,
          'mass',
          [q - 0.32, footing(q, sign) - 0.6, lo + 0.09],
          [q + 0.32, 10.83, hi - 0.09],
          c.edge,
        );
      }
      if (detail > 0) {
        const backDepth = back - sign * 0.18;
        if (i !== 9 && i !== 10 && i !== 11) {
          const sill = Math.max(y + 1.84, 2.21),
            rim = backDepth - sign * 0.1;
          pane(out, x + 0.67, X - 0.54, sill, 10.49, backDepth, sign, c.glass);
          abox(
            out,
            'mass',
            [x + 0.58, y - 0.25, Math.min(backDepth, rim)],
            [X - 0.51, sill + 0.11, Math.max(backDepth, rim)],
            c.dark,
          );
        }
        shelf(out, x + 0.67, X - 0.53, 9.32, 0.39, z, back, detail, c.beam);
      }
    }
  }
}
function roofscape(out, detail) {
  abox(out, 'trim', [left, 39.04, north], [right, 39.52, south], c.roof);
  for (const [z, Z] of [
    [north, north + 0.27],
    [south - 0.32, south],
  ]) {
    abox(out, 'mass', [left, 39.52, z], [right, parapet, Z], c.pale);
  }
  for (const [x, X] of [
    [left, left + 0.31],
    [right - 0.29, right],
  ]) {
    abox(out, 'mass', [x, 39.51, north], [X, parapet, south], c.pale);
  }
  for (const [x, X, z, Z, h] of [
    [-56.4, -47.9, -4.62, 4.72, 47.92],
    [60.2, 68.9, -3.39, 6.7, 45.6],
    [-99.8, -93.9, -5.4, 0.4, 42.18],
    [1.7, 8.2, 3.7, 8.9, 44.31],
    [94.8, 102.73, -7.7, -2.8, 42.88],
  ]) {
    abox(out, 'mass', [x, 39.51, z], [X, h, Z], c.grey);
  }
  const cylinder = (x, z, r, facets) =>
    Array.from({ length: facets }, (_, i) => [
      x + r * Math.cos((i * 2 * Math.PI) / facets),
      z + r * Math.sin((i * 2 * Math.PI) / facets),
    ]);
  extrude(out, 'mass', cylinder(-39.8, 3.0, 3.9, [8, 12, 18, 24][detail]), 39.5, 43.71, c.edge, {
    topSlot: 'trim',
    topColor: c.roof,
  });
  abox(out, 'mass', [-33.0, 39.5, -5.37], [-13.7, 43.91, 2.49], c.grey);
  const N = [3, 5, 8, 11][detail];
  for (let i = 0; i < N; i++) {
    const X = -35.44 + (i * 23.2) / N,
      Y = -35.44 + ((i + 1) * 23.2) / N;
    const at = (x) => 43.13 + 0.62 * ((x + 33) / 20) + 2.74 * ((x + 35.44) / 23.2) ** 2;
    const depth = (x) => 0.51 + 1.22 * ((x + 35.44) / 23.2) ** 2;
    const a = [X, at(X), -6.42],
      b = [X, at(X), 3.19],
      d = [Y, at(Y), -6.42],
      e = [Y, at(Y), 3.19];
    const a0 = [X, a[1] - depth(X), -6.42],
      b0 = [X, b[1] - depth(X), 3.19],
      d0 = [Y, d[1] - depth(Y), -6.42],
      e0 = [Y, e[1] - depth(Y), 3.19];
    quad4(out, 'trim', a, b, e, d, c.roof);
    quad4(out, 'mass', a0, a, d, d0, c.grey);
    quad4(out, 'mass', b0, e0, e, b, c.pale);
    quad4(out, 'mass', a0, d0, e0, b0, c.dark);
    if (i === 0) quad4(out, 'mass', a0, b0, b, a, c.grey);
    if (i === N - 1) quad4(out, 'mass', e0, d0, d, e, c.pale);
  }
  if (detail >= 1)
    for (const x of vents) {
      abox(out, 'mass', [x, 39.5, -6.2], [x + 1.51, 40.64, -4.76], c.edge);
    }
}
function endBlock(out, detail, x, sign) {
  const dx = sign > 0 ? -0.36 : 0.36,
    a = Math.min(x, x + dx),
    b = Math.max(x, x + dx);
  abox(out, 'mass', [a, -0.6, north], [b, 39.52, south], c.grey);
  if (detail < 1) return;
  for (const z of [-6.7, -3.6, -0.24, 3.01, 6.61])
    for (const y of [9.7, 14.81, 19.95, 25.12, 30.38, 35.92]) {
      quad4(
        out,
        'trim',
        [x + sign * 0.011, y, z],
        [x + sign * 0.011, y + 0.45, z],
        [x + sign * 0.011, y + 0.45, z + 0.58],
        [x + sign * 0.011, y, z + 0.58],
        c.dark,
      );
    }
}
function circulation(out, detail) {
  // The two exterior ramp cores follow the mapped hooked appendages, including their ground-level return.
  const wraps = [site.plan.slice(1, 7), site.plan.slice(9, 15)];
  for (const [j, r] of wraps.entries()) {
    const y = 44.52 - (j === 0 ? 1.94 : 0);
    extrude(out, 'mass', r, -3.38, y, c.grey, { topSlot: 'trim', topColor: c.roof });
    if (detail >= 1) {
      const ring = outwardRing(r);
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i],
          b = ring[(i + 1) % ring.length],
          f = wallFace(a, b);
        if (Math.abs(a[1]) + Math.abs(b[1]) < 27 || f.length < 4.7) continue;
        const columns = Math.max(2, Math.round(f.length / 2.62));
        for (let k = 0; k < 7; k++) {
          const base = 7.4 + k * 4.76;
          for (let q = 0; q < columns; q++) {
            const center = ((q + 0.62 - (k % 2) * 0.23) * f.length) / columns;
            const x = center - 0.22,
              z = center + 0.22;
            quad4(
              out,
              'trim',
              f.P(x, base, 0.013),
              f.P(z, base, 0.013),
              f.P(z, base + 0.4, 0.013),
              f.P(x, base + 0.4, 0.013),
              c.dark,
            );
          }
        }
      }
    }
  }
}
function hood(out, detail) {
  const h = 14.39;
  extrude(out, 'mass', site.hoodPlan, h - 0.82, h, c.beam, {
    bottom: true,
    topSlot: 'trim',
    topColor: c.roof,
  });
  for (const [x, X] of [
    [-4.03, -3.28],
    [7.43, 8.04],
  ]) {
    abox(out, 'mass', [x, footing(x, 1) - 0.77, 6.62], [X, h, 11.38], c.grey);
  }
  if (detail > 0) {
    pane(out, -2.9, 7.08, 3.07, 12.49, 6.11, 1, c.glass);
    abox(out, 'mass', [-2.99, -1.12, 5.98], [7.16, 3.13, 6.03], c.dark);
    for (const y of [5.34, 8.3, 10.55]) shelf(out, -3.1, 7.22, y, 0.22, 6.35, 5.97, detail, c.beam);
    abox(out, 'door', [0.2, footing(0.2, 1) - 0.11, 6.12], [2.29, 6.33, 6.21], c.door);
  }
}
function build(sink, detail) {
  const out = rotate(sink);
  roofscape(out, detail);
  // The core ends inside the end blocks, whose outer faces are their own.
  abox(out, 'mass', [left + 0.18, 10.37, -7.41], [right - 0.18, 38.65, 7.43], c.dark);
  abox(out, 'mass', [left, 10.34, north], [right, 11.34, south], c.grey);
  abox(out, 'mass', [left, 38.68, north], [right, 39.47, south], c.grey);
  officeScreens(out, detail, 1);
  officeScreens(out, detail, -1);
  if (detail > 0) {
    pilotis(out, detail, 1);
    pilotis(out, detail, -1);
  } else abox(out, 'mass', [left, -4.8, north + 0.93], [right, 10.76, south - 0.86], c.grey);
  endBlock(out, detail, left, -1);
  endBlock(out, detail, right, 1);
  circulation(out, detail);
  hood(out, detail);
}
export const buildSkyline = layered(
  outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 }),
);
export const buildDistrict = layered(
  outward((out) => build(out, 1), { grade: -5, maxTriangles: 4000 }),
);
export const buildStreet = layered(
  outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 }),
);
export const buildCloseup = layered(
  outward((out) => build(out, 3), { grade: -5, maxTriangles: 64000 }),
);
export const buildMaster = buildCloseup;
