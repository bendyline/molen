import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.96 },
  shingle: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.86 },
  sand: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
  window: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.73 },
};
const C = {
  wood: rgb('7e6150'),
  trim: rgb('60483a'),
  plaster: rgb('d5ccb7'),
  stone: rgb('969082'),
  shingle: rgb('625f56'),
  bronze: rgb('8b7750'),
  sand: rgb('d7cfad'),
  window: rgb('b0a28c'),
  dark: rgb('59483d'),
  rim: rgb('866c51'),
};
const faces = (r) => outwardRing(r).map((a, i, p) => wallFace(a, p[(i + 1) % p.length]));
const box = (a, b, c, d) => [
  [a, c],
  [a, d],
  [b, d],
  [b, c],
];
const centered = ([x, z], rx, rz) => box(x - rx, x + rx, z - rz, z + rz);

function curvedRoof(out, rect, eave, peak, level) {
  const [x0, x1, z0, z1] = rect,
    x = (x0 + x1) * 0.5,
    z = (z0 + z1) * 0.5;
  const hx = (x1 - x0) * 0.5,
    hz = (z1 - z0) * 0.5,
    over = 0.17,
    mainX = hx >= hz;
  const ring = (rx, rz, h, corner) =>
    [
      [-1, -1],
      [0, -1],
      [1, -1],
      [1, 0],
      [1, 1],
      [0, 1],
      [-1, 1],
      [-1, 0],
    ]
      .reverse()
      .map(([a, b]) => [x + a * rx, h + (a !== 0 && b !== 0 ? corner : 0), z + b * rz]);
  const profile = [
    [1, 0, 0.38],
    [0.92, 0.13, 0.25],
    [0.74, 0.42, 0.11],
    [0.49, 0.73, 0.035],
  ];
  const bands = profile
    .filter((_, i) => level > 0 || i === 0 || i === 2)
    .map(([s, t, c]) => ring((hx + over) * s, (hz + over) * s, eave + (peak - eave) * t, c));
  bands.push(ring(mainX ? hx * 0.39 : 0.049, mainX ? 0.049 : hz * 0.39, peak, 0));
  for (let j = 1; j < bands.length; j++) {
    const outer = bands[j - 1],
      inner = bands[j];
    for (let i = 0; i < outer.length; i++) {
      const k = (i + 1) % outer.length;
      tri(out, 'shingle', outer[i], outer[k], inner[k], C.shingle);
      tri(out, 'shingle', outer[i], inner[k], inner[i], C.shingle);
    }
  }
  fan(
    out,
    'shingle',
    bands.at(-1).filter((_, i) => i % 2 === 1),
    C.shingle,
  );
  const edge = bands[0];
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i],
      b = edge[(i + 1) % edge.length],
      A = [a[0], eave - 0.15, a[2]],
      B = [b[0], eave - 0.15, b[2]];
    quad4(out, 'trim', A, B, b, a, C.rim);
  }
  fan(
    out,
    'wood',
    edge
      .map(([x, , z]) => [x, eave - 0.15, z])
      .reverse()
      .filter((_, i) => i % 2 === 0),
    C.dark,
  );
  if (level < 2) return;
  for (const [i, a] of edge.entries()) {
    const b = edge[(i + 1) % edge.length],
      dx = b[0] - a[0],
      dz = b[2] - a[2],
      length = Math.hypot(dx, dz);
    const n = Math.max(1, Math.floor(length / (level === 2 ? 0.74 : 0.47)));
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n,
        x = a[0] + dx * t,
        z = a[2] + dz * t,
        roofY = a[1] + (b[1] - a[1]) * t;
      const F = wallFace(
        [x - (dx / length) * 0.067, z - (dz / length) * 0.067],
        [x + (dx / length) * 0.067, z + (dz / length) * 0.067],
      );
      fbox(out, 'trim', F, 0, F.length, roofY - 0.3, roofY - 0.16, -0.22, 0.04, C.rim);
    }
  }
}

function frameWalls(out, r, low, high, level, { upper = false } = {}) {
  if (level === 0) return;
  for (const F of faces(r)) {
    if (F.length < (level === 1 ? 2.44 : 1.54)) continue;
    const n = Math.max(1, Math.round(F.length / (upper ? 2.25 : 2.53))),
      step = F.length / n;
    for (let i = 0; i < n; i++) {
      const u = step * (i + 0.5);
      if (upper && level >= 2) {
        opening(out, F, u, low + 0.59, Math.min(1.15, step * 0.63), 1.42, {
          head: 'pointed',
          glassSlot: 'window',
          glass: C.window,
          frame: C.rim,
          frameWidth: 0.105,
          frameDepth: 0.08,
          d: 0.042,
          mullions: level === 3 ? 1 : 0,
          sill: false,
        });
      } else {
        const top = upper ? low + 2.01 : high - 0.29;
        fbox(
          out,
          upper ? 'window' : 'plaster',
          F,
          u - step * 0.4,
          u + step * 0.4,
          low + 0.67,
          top,
          -0.02,
          0.041,
          upper ? C.window : C.plaster,
        );
        if (level >= 2 && !upper) {
          for (const s of [-0.17, 0.17])
            fbox(
              out,
              'wood',
              F,
              u + s - 0.032,
              u + s + 0.032,
              low + 0.7,
              top + 0.015,
              0.046,
              0.063,
              C.wood,
            );
        }
      }
      if (i > 0)
        fbox(
          out,
          'trim',
          F,
          i * step - 0.065,
          i * step + 0.065,
          low + 0.23,
          high - 0.1,
          -0.05,
          0.094,
          C.trim,
        );
    }
    fbox(out, 'trim', F, 0, F.length, high - 0.272, high - 0.093, -0.06, 0.113, C.trim);
  }
}
function pavilion(out, mesh, level) {
  const b = site.pavilion,
    {
      center: [x, z],
      grade: g,
    } = b,
    r = b.polygons[0][0];
  const gallery = centered(b.center, 3.77, 3.81),
    upper = centered(b.center, 3.06, 3.09);
  extrude(mesh, 'stone', r, b.foundation, g + 0.5, C.stone);
  extrude(mesh, 'wood', r, g + 0.49, g + 3.48, C.wood);
  frameWalls(out, r, g + 0.5, g + 3.48, level);
  curvedRoof(out, [x - 4.98, x + 4.98, z - 4.98, z + 4.98], g + 3.27, g + 4.66, level);
  extrude(mesh, 'wood', gallery, g + 4.25, g + 4.52, C.wood);
  extrude(mesh, 'wood', upper, g + 4.48, g + 7.27, C.wood);
  frameWalls(out, upper, g + 4.49, g + 7.27, level, { upper: true });
  curvedRoof(out, [x - 4.13, x + 4.13, z - 4.15, z + 4.15], g + 7.01, g + 9.37, level);
  if (level >= 1)
    for (const F of faces(gallery)) {
      fbox(out, 'trim', F, 0, F.length, g + 5.04, g + 5.13, -0.06, 0.083, C.rim);
      if (level >= 2)
        for (let i = 0; i < 11; i++) {
          const u = (F.length * (i + 0.45)) / 11;
          fbox(out, 'trim', F, u - 0.025, u + 0.025, g + 4.49, g + 5.073, -0.044, 0.041, C.rim);
        }
    }
  const post = wallFace([x - 0.43, z], [x + 0.43, z]);
  fbox(out, 'bronze', post, 0.395, 0.46, g + 9.31, g + 9.91, -0.036, 0.036, C.bronze);
  tri(
    out,
    'bronze',
    [x - 0.4, g + 9.86, z],
    [x - 0.056, g + 9.58, z],
    [x + 0.02, g + 9.89, z + 0.032],
    C.bronze,
  );
  tri(
    out,
    'bronze',
    [x - 0.017, g + 9.86, z],
    [x + 0.2, g + 9.64, z],
    [x + 0.41, g + 9.98, z + 0.023],
    C.bronze,
  );
}
function halls(out, mesh, level) {
  for (const b of site.halls) {
    const { grade: g, wallHeight: h, roofHeight: roof } = b;
    for (const [r, ...holes] of b.polygons) {
      extrude(mesh, 'stone', r, b.foundation, g + 0.35, C.stone, { holes });
      extrude(mesh, 'wood', r, g + 0.34, g + h, C.wood, { holes, top: false });
      frameWalls(out, r, g + 0.42, g + h, level);
      if (b.kind === 'togudo') {
        const [x0, x1, z0, z1] = b.roofRects[0];
        const porch = box(x0 - 0.68, x1 + 0.63, z1 - 0.2, z1 + 0.64);
        extrude(mesh, 'wood', porch, g + 0.23, g + 0.43, C.wood);
      }
    }
    for (const [i, r] of b.roofRects.entries())
      curvedRoof(out, r, g + h - 0.18, g + roof - (i > 0 ? 0.73 : 0), level);
  }
}
function garden(out, mesh, level) {
  const { mound, moundGrade, moundHeight, rake, rakeGrade, rakeSize } = site.garden;
  const r = level === 0 ? 12 : level === 1 ? 20 : 32;
  lathe(
    out,
    'sand',
    mound,
    [
      [moundGrade - 0.07, 3.46, 3.46],
      [moundGrade + 0.13, 3.42, 3.42],
      [moundGrade + moundHeight, 1.47, 1.47],
    ],
    r,
    C.sand,
  );
  const [w, d] = rakeSize;
  extrude(
    mesh,
    'sand',
    centered(rake, w * 0.5, d * 0.5),
    rakeGrade - 0.22,
    rakeGrade + 0.11,
    C.sand,
  );
  if (level >= 2) {
    const [x, z] = rake;
    for (let j = 1; j <= 18; j++) {
      const t = z - d * 0.5 + (j * d) / 19,
        half = 0.014,
        h = rakeGrade + 0.115;
      quad4(
        out,
        'sand',
        [x - w * 0.49, h, t + half],
        [x + w * 0.49, h, t + half],
        [x + w * 0.49, h, t - half],
        [x - w * 0.49, h, t - half],
        j % 3 === 0 ? C.plaster : C.stone,
      );
    }
  }
}
function draw(out, level) {
  const mesh = withFootprintCaps(out);
  pavilion(out, mesh, level);
  halls(out, mesh, level);
  garden(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
