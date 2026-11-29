import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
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
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.91 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.9 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.97 },
  bronze: { slot: 'trim', graph: 'metal_copper', roughness: 0.83 },
};

const C = {
  wood: rgb('5d4c43'),
  dark: rgb('51453e'),
  varnish: rgb('7b5543'),
  red: rgb('885644'),
  lime: rgb('dad2bf'),
  tile: rgb('5e6369'),
  ridge: rgb('727477'),
  stone: rgb('9a978b'),
  bronze: rgb('80745a'),
};

const interpolate = (a, b, t) => a + (b - a) * t;
const xz = ([x, , z]) => [x, z];
const below = ([x, y, z], amount) => [x, y - amount, z];
const outline = (F, w, d) => [
  xz(F.P(-w, 0, d)),
  xz(F.P(w, 0, d)),
  xz(F.P(w, 0, -d)),
  xz(F.P(-w, 0, -d)),
];
const faces = (ring) =>
  outwardRing(ring).map((a, i, points) => wallFace(a, points[(i + 1) % points.length]));
const box = (out, slot, F, w, d, bottom, top, color) =>
  fbox(out, slot, F, -w, w, bottom, top, -d, d, color);

function tileRoof(out, F, w, d, base, high, level, { tip = 0.56, curl = 0.7, gable = false } = {}) {
  const stations = level < 2 ? [0, 0.55, 1] : [0, 0.25, 0.5, 0.74, 1];
  const along = [1, 2, 4, 8][level];
  const rows = stations.map((t) => {
    const a = w * interpolate(1, tip, Math.min(1, gable ? t * 1.82 : t));
    const b = interpolate(d, 0.095, t);
    const corners = [
      [-a, b],
      [a, b],
      [a, -b],
      [-a, -b],
    ];
    return corners.flatMap(([u, v], i) =>
      Array.from({ length: along }, (_, j) => {
        const s = j / along,
          [U, V] = corners[(i + 1) % 4];
        const sweep = curl * Math.pow(Math.abs(2 * s - 1), 3) * (1 - t);
        return F.P(
          interpolate(u, U, s),
          base + (high - base) * Math.pow(t, 1.57) + sweep,
          interpolate(v, V, s),
        );
      }),
    );
  });
  for (let row = 1; row < rows.length; row++) {
    const from = rows[row - 1],
      to = rows[row];
    for (let i = 0; i < from.length; i++) {
      const j = (i + 1) % from.length;
      const end = Math.floor(i / along) % 2 === 1;
      const exposedTimber = gable && end && stations[row - 1] >= 0.5;
      const slot = exposedTimber ? 'wood' : 'tile';
      const color = exposedTimber ? C.dark : C.tile;
      tri(out, slot, from[i], from[j], to[j], color);
      tri(out, slot, from[i], to[j], to[i], color);
    }
  }
  box(out, 'tile', F, w * tip, 0.12, high - 0.02, high + 0.19, C.ridge);
  const edge = rows[0];
  for (let i = 0; i < edge.length; i++) {
    const a = edge[i],
      b = edge[(i + 1) % edge.length];
    const A = below(a, 0.17),
      B = below(b, 0.17);
    quad4(out, 'tile', a, A, B, b, C.ridge);
    const mid = F.P(0, base - 0.34, 0);
    const inset = (p) => p.map((x, k) => interpolate(x, mid[k], 0.51));
    tri(out, 'wood', A, inset(A), inset(B), C.wood);
    tri(out, 'wood', A, inset(B), B, C.wood);
  }
  if (level < 2) return;
  for (const face of faces(outline(F, w * 0.94, d * 0.94))) {
    const count = Math.max(1, Math.round(face.length / (level === 2 ? 1.84 : 0.66)));
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const u = face.length * t;
      const y = base + 0.85 * curl * Math.pow(Math.abs(2 * t - 1), 3);
      fbox(out, 'trim', face, u - 0.061, u + 0.061, y - 0.38, y - 0.18, -0.42, 0.27, C.wood, {
        bottom: true,
      });
    }
  }
}

function timberSkin(
  out,
  F,
  w,
  d,
  bottom,
  top,
  level,
  { infill = false, color = C.dark, bay = 3 } = {},
) {
  box(out, infill ? 'lime' : 'wood', F, w, d, bottom, top, infill ? C.lime : color);
  const height = top - bottom;
  if (level === 0) return;
  for (const face of faces(outline(F, w, d))) {
    const long = face.length >= 2 * w - 0.15;
    const n = Math.max(2, Math.round(face.length / (level === 1 ? bay * 1.4 : bay)));
    const step = face.length / n;
    fbox(out, 'trim', face, 0, face.length, top - 0.32, top - 0.09, -0.05, 0.22, color);
    fbox(out, 'trim', face, 0, face.length, bottom + 0.07, bottom + 0.29, -0.04, 0.18, color);
    if (infill)
      fbox(
        out,
        'trim',
        face,
        0,
        face.length,
        bottom + height * 0.73,
        bottom + height * 0.73 + 0.17,
        -0.03,
        0.17,
        color,
      );
    for (let i = 0; i <= n; i++) {
      const u = step * i;
      const halfPost = level === 1 ? 0.125 : 0.19;
      fbox(out, 'trim', face, u - halfPost, u + halfPost, bottom, top + 0.12, -0.11, 0.23, color);
      if (
        i < n &&
        (infill
          ? long && Math.abs(i + 0.5 - n / 2) < 1.51
          : level === 3 || (level === 2 && i % 2 === 0))
      ) {
        const middle = step * (i + 0.5);
        const sill = bottom + height * (infill ? 0.07 : 0.19);
        opening(
          out,
          face,
          middle,
          sill,
          step * (infill ? 0.72 : 0.73),
          height * (infill ? 0.64 : 0.56),
          {
            glassSlot: 'wood',
            glass: infill ? C.varnish : C.wood,
            frameSlot: 'trim',
            frame: color,
            frameWidth: 0.09,
            frameDepth: 0.075,
            mullions: level === 3 ? 5 : 0,
            transoms: level === 3 ? (infill ? 2 : 1) : 0,
            sill: false,
          },
        );
      }
      if (level >= 2) {
        for (let k = 0; k < (level === 2 ? 1 : 3); k++) {
          const b = 0.31 + k * 0.085;
          const y = top - 0.55 + k * 0.19;
          fbox(out, 'trim', face, u - b, u + b, y, y + 0.21, -0.14, 0.31 + k * 0.17, color, {
            bottom: true,
          });
        }
      }
    }
  }
}

function pagoda(out, F, part, level) {
  const { grade, foundation, halfWidth: w, halfDepth: d } = part;
  box(out, 'stone', F, w * 0.82, d * 0.82, foundation, grade + 0.85, C.stone);
  box(out, 'stone', F, w * 0.75, d * 0.75, grade + 0.85, grade + 1.3, C.stone);
  const stories = [
    [1.3, 7.28, 5.31, 1],
    [7.84, 15.48, 4.46, 0.9],
    [16.03, 23.2, 4.28, 0.81],
    [23.75, 30.75, 3.89, 0.72],
    [31.3, 37.71, 4.94, 0.64],
  ];
  for (const [foot, eave, rise, scale] of stories) {
    const W = w * scale,
      D = d * scale;
    const bottom = grade + foot,
      roofBase = grade + eave;
    timberSkin(out, F, W * 0.59, D * 0.59, bottom, roofBase + 0.52, level, { bay: 2.65 });
    tileRoof(out, F, W, D, roofBase, roofBase + rise, level, { tip: 0.055, curl: scale * 0.64 });
  }
  const ringStart = grade + 44.9,
    ringEnd = grade + 52.9;
  lathe(
    out,
    'bronze',
    part.origin,
    [
      [grade + 42.45, 0.61, 0.61],
      [ringStart, 0.14, 0.14],
      [ringEnd, 0.11, 0.11],
      [grade + 55, 0.048, 0.048],
    ],
    level >= 2 ? 12 : 8,
    C.bronze,
  );
  for (let i = 0; i < 9; i += level === 0 ? 3 : 1) {
    const y = ringStart + 0.3 + i * 0.78;
    const radius = 0.7 - i * 0.029;
    lathe(
      out,
      'bronze',
      part.origin,
      [
        [y - 0.095, radius * 0.73, radius * 0.73],
        [y, radius, radius],
        [y + 0.095, radius * 0.73, radius * 0.73],
      ],
      level >= 2 ? 12 : 6,
      C.bronze,
    );
  }
}

function templeHall(out, F, part, level) {
  const { name, grade, foundation, outline: ring, halfWidth: w, halfDepth: d, height } = part;
  const main = name === 'kondo';
  const plinth = grade + (main ? 1.14 : 0.78),
    eave = grade + (main ? 9.45 : 9.7);
  extrude(withFootprintCaps(out), 'stone', ring, foundation, grade + 0.18, C.stone);
  box(out, 'stone', F, w * 0.86, d * 0.86, grade + 0.12, plinth, C.stone);
  timberSkin(out, F, w * 0.82, d * 0.78, plinth, eave - 0.11, level, {
    infill: !main,
    color: main ? C.dark : C.red,
    bay: main ? 4.2 : 4.6,
  });
  if (main) {
    tileRoof(out, F, w, d, eave, grade + 13.2, level, { tip: 0.79, curl: 0.79 });
    timberSkin(out, F, w * 0.67, d * 0.51, grade + 9.91, grade + 14.29, level, {
      color: C.dark,
      bay: 3.8,
    });
    tileRoof(out, F, w * 0.79, d * 0.7, grade + 14.4, grade + height - 0.19, level, {
      tip: 0.61,
      curl: 1.21,
      gable: true,
    });
  } else {
    tileRoof(out, F, w, d, eave, grade + height - 0.19, level, {
      tip: 0.62,
      curl: 1.08,
      gable: true,
    });
  }
  const treads = level === 0 ? 2 : 5;
  for (let i = 0; i < treads; i++) {
    const f = (i + 1) / treads;
    fbox(
      out,
      'stone',
      F,
      -w * 0.22,
      w * 0.22,
      grade + 0.09,
      interpolate(grade + 0.19, plinth, f),
      d * 0.74,
      d * (0.98 - 0.15 * f),
      C.stone,
    );
  }
}

function southGate(out, F, part, level) {
  const { grade, foundation, halfWidth: w, halfDepth: d, height } = part;
  const postTop = grade + 7.75;
  for (const side of [-1, 1]) {
    const [a, b] = [w * 0.32, w * 0.86].map((u) => u * side).sort((x, y) => x - y);
    fbox(
      out,
      'stone',
      F,
      a - 0.35,
      b + 0.35,
      foundation,
      grade + 0.32,
      -d * 0.76,
      d * 0.76,
      C.stone,
    );
    fbox(out, 'wood', F, a, b, grade + 0.31, postTop - 0.66, -d * 0.68, d * 0.68, C.dark);
  }
  for (const u of [-w * 0.88, -w * 0.31, w * 0.31, w * 0.88]) {
    for (const v of [-d * 0.68, d * 0.68]) {
      const P = facade(xz(F.P(u, 0, v)), F.along);
      box(out, 'stone', P, 0.68, 0.68, grade - 0.23, grade + 0.45, C.stone);
      box(out, 'trim', P, 0.43, 0.47, grade + 0.45, postTop, C.dark);
      if (level >= 1)
        for (let j = 0; j < (level === 3 ? 3 : 1); j++)
          box(
            out,
            'trim',
            P,
            0.64 + j * 0.17,
            0.6 + j * 0.16,
            postTop - 0.59 + j * 0.28,
            postTop - 0.25 + j * 0.28,
            C.wood,
          );
    }
  }
  fbox(
    out,
    'trim',
    F,
    -w * 0.91,
    w * 0.91,
    postTop - 0.95,
    postTop + 0.79,
    -d * 0.77,
    d * 0.77,
    C.dark,
    { bottom: true },
  );
  tileRoof(out, F, w, d, postTop + 0.53, grade + height - 0.19, level, {
    tip: 0.68,
    curl: 0.82,
    gable: true,
  });
}

function build(out, level) {
  for (const part of site.members) {
    const F = facade(part.origin, part.axis);
    if (part.name === 'pagoda') pagoda(out, F, part, level);
    else if (part.name === 'nandaimon') southGate(out, F, part, level);
    else templeHall(out, F, part, level);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
