import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  structure: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.93 },
  paving: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.72 },
  enamel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
};
const c = {
  pale: rgb('c1b7a2'),
  plank: rgb('a89d8a'),
  shade: rgb('9d917e'),
  soffit: rgb('b0a592'),
  dark: rgb('7b756a'),
  edge: rgb('c5bcab'),
  plate: rgb('afa595'),
  glass: rgb('748791'),
  glassDark: rgb('485a65'),
  roof: rgb('b8b4a7'),
  brickRed: rgb('93564b'),
  brickOchre: rgb('cfaa5f'),
  ocean: rgb('526b89'),
  yellow: rgb('c5a363'),
  ink: rgb('4d4a46'),
};
const { u, v } = site.axes;
const W = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const rotate = (out) => ({
  addQuad(slot, ref, points, n, uv, color) {
    out.addQuad(slot, ref, points.map(W), W(n), uv, color);
  },
  addTriangle(slot, ref, points, n, uv, color) {
    out.addTriangle(slot, ref, points.map(W), W(n), uv, color);
  },
});
const west = -48.9,
  east = 48.9,
  back = -51.91,
  front = 35.64,
  deck = 17.95,
  parapet = 19.49,
  foyer = -0.42;
const lerp = (a, b, t) => a + (b - a) * t;
function frontFace(out, slot, f, a, b, y, Y, d, color) {
  const points = [f.P(a, y, d), f.P(b, y, d), f.P(b, Y, d), f.P(a, Y, d)];
  if (slot === 'glass') {
    out.addQuad(
      slot,
      'metric:uv',
      points,
      [f.normal[0], 0, f.normal[1]],
      [
        [0.17, 0.23],
        [0.83, 0.23],
        [0.83, 0.8],
        [0.17, 0.8],
      ],
      color,
    );
  } else quad4(out, slot, ...points, color);
}
function officeWall(out, f, detail) {
  const start = -9.8,
    lo = 0.17,
    hi = 15.37;
  frontFace(out, 'structure', f, 0, f.length, start, lo, -0.018, c.plank);
  frontFace(out, 'structure', f, 0, f.length, hi, parapet, 0, c.pale);
  const floors = detail === 0 ? 3 : 5;
  const columns = detail === 0 ? 8 : detail === 1 ? 15 : detail === 2 ? 20 : 24;
  const drift = (hi - lo) / floors,
    span = f.length / columns;
  for (let i = 0; i < floors; i++) {
    const y = lo + i * drift,
      Y = y + drift - 0.29;
    frontFace(out, 'glass', f, 0.1, f.length - 0.1, y, Y, -1.11, i === 0 ? c.glassDark : c.glass);
    fbox(out, 'structure', f, 0, f.length, Y, Y + 0.28, -1.29, 0.057, c.plate, { bottom: true });
    if (detail >= 2)
      for (let k = 0; k < columns; k++) {
        const x = (k + 0.51) * span;
        fbox(out, 'enamel', f, x - 0.025, x + 0.025, y, Y, -1.118, -1.092, c.dark);
      }
  }
  for (let k = 0; k <= columns; k++) {
    const x = Math.min(f.length - 0.165, Math.max(0.165, k * span));
    fbox(out, 'structure', f, x - 0.163, x + 0.163, lo, hi, -1.22, 0.017, c.plank, {
      bottom: false,
    });
  }
  // Corner pieces are thick, blank diaphragms between the deep brise-soleil grids.
  for (const [a, b] of [
    [0, 1.39],
    [f.length - 1.38, f.length],
  ])
    fbox(out, 'structure', f, a, b, start, hi + 0.32, -1.31, 0.036, c.pale);
}
function courtRoof(out, detail) {
  abox(out, 'paving', [west, deck - 0.2, back], [east, deck, front], c.roof);
  for (const [lo, hi] of [
    [
      [west, deck, back],
      [east, parapet, back + 0.35],
    ],
    [
      [west, deck, back],
      [west + 0.32, parapet, front],
    ],
    [
      [east - 0.32, deck, back],
      [east, parapet, front],
    ],
    [
      [west, deck, front - 0.32],
      [east, parapet, front],
    ],
  ])
    abox(out, 'structure', lo, hi, c.pale, { bottom: false });
  if (detail >= 1) {
    for (const [x, z] of [
      [-39.8, -34.3],
      [32.6, -39.4],
      [-41.3, 20.7],
      [37.5, 19.3],
    ])
      abox(out, 'structure', [x, deck, z], [x + 6.14, deck + 1.36, z + 7.18], c.plate);
    for (const x of [-36, -24, -12, 0, 12, 24, 36])
      abox(
        out,
        'paving',
        [x, deck + 0.001, back + 0.61],
        [x + 0.023, deck + 0.011, front - 0.55],
        c.edge,
        { bottom: false },
      );
  }
}
function coveredApproach(out, detail) {
  const z0 = 36.01,
    z1 = 52.11;
  const controls =
    detail === 0
      ? site.approach.filter((_, i) => i % 4 === 0)
      : detail === 1
        ? site.approach.filter((_, i) => i % 2 === 0)
        : site.approach;
  const treads = detail === 0 ? 3 : detail === 1 ? 6 : 11;
  const rise = 0.125;
  for (let j = 1; j < controls.length; j++) {
    const left = controls[j - 1],
      right = controls[j];
    const y = (p, i) => lerp(Math.min(rise, p.grade + 0.03), rise, i / treads);
    for (let i = 0; i < treads; i++) {
      const a = lerp(52.105, 47.08, i / treads),
        b = lerp(52.105, 47.08, (i + 1) / treads);
      quad4(
        out,
        'paving',
        [left.x, y(left, i), a],
        [right.x, y(right, i), a],
        [right.x, y(right, i), b],
        [left.x, y(left, i), b],
        c.edge,
      );
      quad4(
        out,
        'paving',
        [left.x, y(left, i), b],
        [right.x, y(right, i), b],
        [right.x, y(right, i + 1), b],
        [left.x, y(left, i + 1), b],
        c.plate,
      );
    }
  }
  abox(out, 'paving', [west, foyer - 0.81, z0], [east, foyer, 47.08], c.plate);
  abox(out, 'paving', [west, foyer - 1.5, 47.08], [-20.4, foyer, z1 - 0.28], c.plate);
  abox(out, 'paving', [20.4, foyer - 1.5, 47.08], [east, foyer, z1 - 0.28], c.plate);
  abox(out, 'paving', [-20.44, foyer - 0.24, z0], [20.73, 0.125, 47.081], c.plate);
  for (const x of [-47.42, -34.1, -20.75, -7.29, 6.02, 19.34, 32.68, 46.07]) {
    const taper = detail >= 1 ? 0.18 : 0;
    abox(out, 'structure', [x - 0.575, foyer - 1.03, 49.46], [x + 0.575, 17.19, 50.88], c.pale);
    if (detail >= 1)
      abox(out, 'paving', [x - 0.64, 16.05, 49.32], [x + 0.64, 17.11 + taper, 51.02], c.edge);
  }
  // The poured canopy curves up on the esplanade side and abuts the original masonry at the back.
  const profile = [
    [z0, 19.11],
    [37.7, 17.59],
    [40.2, 16.21],
    [42.6, 15.34],
    [45.98, 15.17],
    [48.46, 15.57],
    [50.38, 16.55],
    [51.55, 18.34],
    [z1, 21.57],
  ];
  const points = detail === 0 ? profile.filter((_, i) => [0, 2, 4, 6, 8].includes(i)) : profile;
  for (let i = 1; i < points.length; i++) {
    const [za, ya] = points[i - 1],
      [zb, yb] = points[i],
      t0 = detail === 0 ? 1.06 : 1.18,
      t1 = i === points.length - 1 ? 1.55 : t0;
    quad4(
      out,
      'structure',
      [west, ya, za],
      [east, ya, za],
      [east, yb, zb],
      [west, yb, zb],
      c.soffit,
    );
    quad4(
      out,
      'paving',
      [west, ya + t0, za],
      [west, yb + t1, zb],
      [east, yb + t1, zb],
      [east, ya + t0, za],
      c.edge,
    );
    quad4(
      out,
      'structure',
      [west, ya, za],
      [west, yb, zb],
      [west, yb + t1, zb],
      [west, ya + t0, za],
      c.pale,
    );
    quad4(
      out,
      'structure',
      [east, yb, zb],
      [east, ya, za],
      [east, ya + t0, za],
      [east, yb + t1, zb],
      c.pale,
    );
  }
  const [za, ya] = points.at(-1);
  quad4(
    out,
    'structure',
    [west, ya, za],
    [east, ya, za],
    [east, ya + 1.55, za],
    [west, ya + 1.55, za],
    c.pale,
  );
  const foyerFace = wallFace([west, z0], [east, z0]);
  fbox(out, 'structure', foyerFace, 0, foyerFace.length, 11.075, 18.4, -1.1, -0.09, c.plank);
  for (const [a, b] of [
    [0, 20.1],
    [75.93, 97.8],
  ])
    fbox(out, 'structure', foyerFace, a, b, -8.52, 11.34, -2.3, -0.065, c.plank);
  // Four colored panels suggest the original enamel entrance at the back of the recessed porch.
  if (detail > 0)
    fbox(out, 'structure', foyerFace, 20.02, 75.81, -0.12, 0.42, -0.92, -0.48, c.plank);
  for (const [a, b] of [
    [20.18, 42.9],
    [55.64, 75.8],
  ]) {
    frontFace(out, 'glass', foyerFace, a, b, 0.38, 11.13, -0.54, c.glassDark);
    if (detail >= 1)
      for (let j = 1; j <= 8; j++) {
        const x = lerp(a, b, j / 9);
        fbox(out, 'structure', foyerFace, x - 0.059, x + 0.059, 0.12, 11.43, -0.72, -0.31, c.plank);
      }
  }
  fbox(out, 'structure', foyerFace, 43.02, 55.52, 0.22, 11.28, -0.65, -0.23, c.yellow);
  for (const [a, b, h, H, color] of [
    [44.11, 49.18, 5.6, 10.18, c.brickRed],
    [49.2, 54.15, 5.59, 10.18, c.ocean],
    [44.11, 49.18, 1.25, 5.57, c.ocean],
    [49.21, 54.15, 1.25, 5.57, c.brickOchre],
  ])
    fbox(out, 'enamel', foyerFace, a, b, h, H, -0.23, -0.094, color);
  for (const [a, b, y, Y] of [
    [45.2, 53.1, 5.47, 5.69],
    [48.89, 49.15, 1.15, 10.3],
  ])
    fbox(out, 'enamel', foyerFace, a, b, y, Y, -0.096, -0.059, c.ink);
}
function chamber(out, detail) {
  const n = detail === 0 ? 14 : detail === 1 ? 28 : detail === 2 ? 44 : 64;
  const slices = detail === 0 ? 3 : detail === 1 ? 6 : detail === 2 ? 9 : 14;
  const x = 15.52,
    z = -7.78,
    y = deck - 0.07;
  function ring(i, j, inset = 0) {
    const h = i / slices,
      a = (2 * Math.PI * j) / n;
    const radius = 16.7 - 7.2 * h + 3.27 * h * h - inset;
    const topSlope = (4.745 * Math.cos(a) - 1.19 * Math.sin(a)) * h;
    return [
      x + radius * Math.cos(a) + h * 0.733,
      y + (14.96 + topSlope) * h,
      z + radius * Math.sin(a) * 0.97 - h * 2.49,
    ];
  }
  for (let j = 0; j < n; j++) {
    for (let i = 1; i <= slices; i++)
      quad4(
        out,
        'structure',
        ring(i - 1, j + 1),
        ring(i - 1, j),
        ring(i, j),
        ring(i, j + 1),
        i % 4 === 0 ? c.plate : c.pale,
      );
    const a = ring(slices, j),
      b = ring(slices, j + 1),
      c0 = ring(slices, j + 1, 0.37),
      d = ring(slices, j, 0.37);
    quad4(out, 'paving', a, d, c0, b, c.edge);
    const center = [x + 0.733, y + 14.92, z - 2.49];
    tri(out, 'paving', d, center, c0, c.roof);
  }
  if (detail >= 1) {
    const radius = 16.7 - 7.2 + 3.27;
    const centerX = x + 0.733,
      centerZ = z - 2.49;
    const slabY = (X, Z) =>
      y + 14.96 + (4.745 * (X - centerX)) / radius - (1.19 * (Z - centerZ)) / (0.97 * radius);
    for (const [X, Z, w] of [
      [centerX + 4.52, centerZ - 3.32, 2.35],
      [centerX - 3.68, centerZ + 3.87, 1.95],
    ]) {
      const a = [X - w, slabY(X - w, Z) - 0.032, Z],
        b = [X + w, slabY(X + w, Z) - 0.032, Z];
      const c0 = [X + w, slabY(X + w, Z + 2.13) - 0.032, Z + 2.13],
        d = [X - w, slabY(X - w, Z + 2.13) - 0.032, Z + 2.13];
      const f = [X + 0.26, slabY(X + 0.26, Z + 0.9) + 1.23, Z + 0.9];
      tri(out, 'structure', a, f, b, c.plank);
      tri(out, 'paving', b, f, c0, c.plate);
      tri(out, 'paving', c0, f, d, c.plate);
      tri(out, 'structure', d, f, a, c.plank);
    }
  }
}
function upperHouse(out, detail) {
  const a = [-37.8, deck, -15.45],
    b = [-14.12, deck, -15.33],
    c0 = [-14.17, deck, 3.69],
    d = [-37.9, deck, 3.75];
  const p = [-22.1, 31.62, -10.61],
    q = [-16.9, 33.06, -8.5];
  tri(out, 'paving', a, d, p, c.roof);
  quad4(out, 'paving', d, c0, q, p, c.roof);
  tri(out, 'structure', c0, b, q, c.plank);
  quad4(out, 'paving', b, a, p, q, c.pale);
  abox(out, 'structure', [-16.93, deck, -10.27], [-13.68, 35.94, -7.2], c.pale);
  abox(out, 'structure', [-40.31, deck, -19.95], [-36.26, 20.08, -16.6], c.plank);
  abox(out, 'paving', [-13.69, 30.22, -8.89], [11.82, 30.53, -7.37], c.soffit);
  if (detail >= 1) {
    for (const z of [-8.91, -7.45]) {
      abox(out, 'enamel', [-13.73, 31.54, z], [11.77, 31.67, z + 0.083], c.ink);
      for (let i = 0; i <= 11; i++) {
        const x = -13.54 + 2.29 * i;
        abox(out, 'enamel', [x, 30.49, z], [x + 0.07, 31.55, z + 0.07], c.dark);
      }
    }
  }
}
function build(out, detail) {
  const mesh = rotate(out);
  officeWall(mesh, wallFace([east, back], [west, back]), detail);
  officeWall(mesh, wallFace([west, back], [west, front]), detail);
  officeWall(mesh, wallFace([east, front], [east, back]), detail);
  courtRoof(mesh, detail);
  coveredApproach(mesh, detail);
  chamber(mesh, detail);
  upperHouse(mesh, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
