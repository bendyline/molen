import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  clay: { slot: 'roof', graph: 'tile_flat', roughness: 0.96 },
  inset: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.95 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.76 },
};
const C = {
  stone: rgb('aa9b90'),
  cliff: ['a89c88', 'b1a28e', 'b2a596', '9e927f', 'a49989', 'ac9e8b'].map(rgb),
  tuff: rgb('b2a290'),
  cornice: rgb('b3a18c'),
  slate: rgb('777779'),
  clay: rgb('918275'),
  floor: rgb('a9a396'),
  shade: rgb('57514a'),
  tomb: rgb('8f8476'),
  bronze: rgb('756c54'),
};
const at = ([x, z], y) => [x, y, z];
const point = ([x, , z]) => [x, z];
const mix = (a, b, t) => a.map((u, i) => u + (b[i] - u) * t);
const project = (F, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => point(F.P(u, 0, v)));
const box = (out, slot, F, w, d, lo, hi, tint) => fbox(out, slot, F, -w, w, lo, hi, -d, d, tint);
const faces = (polygon) =>
  outwardRing(polygon).map((p, i, r) => wallFace(p, r[(i + 1) % r.length]));

function roofBand(out, F, w, d, y, Y, level, slot = 'roof', tint = C.slate) {
  const low = project(F, w, d),
    high = project(F, w * 0.16, d * 0.164);
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    quad4(out, slot, at(low[i], y), at(low[j], y), at(high[j], Y), at(high[i], Y), tint);
    if (level >= 2) {
      beam(out, slot, at(low[i], y + 0.09), at(high[i], Y + 0.082), 0.115, 0.11, tint);
      beam(out, slot, at(low[i], y + 0.063), at(low[j], y + 0.063), 0.116, 0.139, tint);
    }
  }
  quad4(out, slot, ...high.map((p) => at(p, Y)), tint);
}

function entry(out, F, u, y, w, h, level) {
  opening(out, F, u, y, w, h, {
    head: 'round',
    glassSlot: 'inset',
    frameSlot: 'trim',
    glass: C.shade,
    frame: C.tuff,
    frameWidth: level >= 2 ? 0.31 : 0.21,
    frameDepth: 0.22,
    sill: false,
    steps: level >= 2 ? 14 : 6,
  });
}

function crossRelief(out, F, u, y, w, h, d) {
  fbox(out, 'trim', F, u - 0.11 * w, u + 0.11 * w, y, y + h, d, d + 0.06, C.cornice);
  fbox(
    out,
    'trim',
    F,
    u - w * 0.5,
    u + w * 0.5,
    y + h * 0.59,
    y + h * 0.72,
    d + 0.062,
    d + 0.118,
    C.cornice,
  );
}

function church(out, mesh, p, level) {
  const g = p.base,
    F = facade(p.center, p.axis);
  extrude(mesh, 'ashlar', p.ring, p.foundation, g + 6.66, C.stone);
  box(out, 'trim', F, p.w + 0.09, p.d + 0.085, g + 0.12, g + 0.48, C.tuff);
  box(out, 'ashlar', F, p.w * 0.855, p.d * 0.852, g + 6.59, g + 8.56, C.stone);
  for (const A of [F, facade(p.center, F.normal)]) {
    const first = A === F ? p.w * 0.862 : p.d * 0.92,
      width = A === F ? p.d * 1.34 : p.w * 1.27;
    gableRoof(
      out,
      'roof',
      point(A.P(-first, 0, 0)),
      point(A.P(first, 0, 0)),
      width,
      g + 7.84,
      g + 10.83,
      C.slate,
      { overhang: 0.32, endSlot: 'ashlar', endColor: C.stone },
    );
  }
  const n = [8, 12, 20, 28][level],
    drum = g + 10.05;
  const spec = [
    [drum - 0.3, 2.79],
    [drum + 0.28, 2.81],
    [drum + 0.45, 2.62],
    [g + 14.44, 2.63],
    [g + 14.57, 2.78],
    [g + 14.74, 2.83],
  ];
  lathe(
    out,
    'ashlar',
    p.center,
    spec.map(([y, r]) => [y, r, r]),
    n,
    C.stone,
  );
  lathe(
    out,
    'roof',
    p.center,
    [
      [g + 14.72, 2.88, 2.88],
      [g + 15.15, 2.68, 2.68],
      [g + 17.5, 1.6, 1.6],
      [g + 19.45, 0.69, 0.69],
      [g + p.height, 0, 0],
    ],
    n,
    C.slate,
  );
  if (level) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const normal = [Math.cos(a), Math.sin(a)];
      const W = facade(
        p.center.map((x, i) => x + normal[i] * 2.6),
        [normal[1], -normal[0]],
      );
      opening(out, W, 0, drum + 1.04, 0.452, 1.51, {
        head: 'round',
        glassSlot: 'inset',
        frameSlot: 'trim',
        glass: C.shade,
        frame: C.cornice,
        frameWidth: 0.112,
        frameDepth: 0.052,
        steps: level >= 2 ? 7 : 4,
      });
    }
    const W = facade(point(F.P(0, 0, p.d + 0.041)), F.along);
    entry(out, W, 0, g + 0.18, 1.64, 2.66, level);
    crossRelief(out, W, 0, g + 4.36, 0.58, 1.03, 0.066);
    for (const u of [-p.w * 0.62, p.w * 0.62])
      opening(out, W, u, g + 3.73, 0.42, 2.0, {
        head: 'round',
        glassSlot: 'inset',
        frameSlot: 'trim',
        glass: C.shade,
        frame: C.tuff,
        frameWidth: 0.12,
        frameDepth: 0.075,
        steps: 6,
      });
    const cap = facade(p.center, F.along);
    crossRelief(out, cap, 0, g + p.height - 0.1, 0.82, 1.12, 0.07);
  }
}

function gavit(out, mesh, p, level) {
  const g = p.base,
    F = facade(p.center, p.axis);
  extrude(mesh, 'ashlar', p.ring, p.foundation, g + 7.06, C.stone);
  roofBand(out, F, p.w + 0.15, p.d + 0.2, g + 7.07, g + 9.19, level);
  box(out, 'trim', F, 1.26, 1.13, g + 9.15, g + p.height, C.tuff);
  if (level) {
    const W = facade(point(F.P(-p.w - 0.052, 0, -0.41)), F.normal);
    entry(out, W, 0, g + 0.19, 1.82, 2.89, level);
    for (let i = 0; i < (level >= 2 ? 5 : 3); i++) {
      const u = (i - ((level >= 2 ? 5 : 3) - 1) * 0.5) * 0.303;
      crossRelief(out, W, u, g + 3.62 + Math.abs(u) * 0.25, 0.239, 0.45, 0.048);
    }
  }
}

const rangeRoof = ([x, z]) =>
  site.range.roofGrade + Math.max(0, (-x - 23) * 0.13) + Math.max(0, (-z - 6) * 0.17);
function walls(out, polygon, low, high, slot, tint) {
  const r = outwardRing(polygon);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, at(a, low(a)), at(b, low(b)), at(b, high(b)), at(a, high(a)), tint);
  }
}

function range(out, mesh, level) {
  const R = site.range;
  for (const piece of R.pieces) {
    walls(out, piece.ring, () => piece.min, rangeRoof, 'ashlar', C.stone);
    for (const hole of piece.holes) walls(out, hole, () => piece.min, rangeRoof, 'ashlar', C.stone);
    if (level)
      for (const W of faces(piece.ring)) {
        if (W.length < 6.2) continue;
        const n = Math.min(9, Math.max(1, Math.floor(W.length / (level >= 2 ? 3.4 : 5.65))));
        for (let k = 0; k < n; k++) {
          const u = (W.length * (k + 0.5)) / n,
            y = rangeRoof(point(W.P(u, 0, 0)));
          if (level === 1) {
            fbox(out, 'inset', W, u - 0.23, u + 0.23, y - 2.66, y - 1.28, 0.007, 0.027, C.shade);
            continue;
          }
          opening(out, W, u, y - 2.79, 0.63, 1.55, {
            head: 'round',
            glassSlot: 'inset',
            frameSlot: 'trim',
            glass: C.shade,
            frame: C.tuff,
            frameWidth: 0.092,
            frameDepth: 0.048,
            steps: level >= 2 ? 6 : 4,
          });
        }
      }
  }
  if (
    !mesh.addCap(
      'clay',
      'palette:#ffffff',
      R.ring,
      [],
      (p) => rangeRoof(p) + 0.19,
      [0, 1, 0],
      (p) => p,
      C.clay,
    )
  )
    throw Error('Could not triangulate Geghard roof range');
  for (const p of R.gates) {
    const [a, b] = p.path;
    const F = wallFace(a, b),
      axis = F.along;
    const passage = facade(a, F.normal);
    const W = p.width / 2,
      y = p.base + 1.65,
      H = p.base + p.height;
    const opening = roundArch(W * 0.92, level >= 2 ? 12 : 5).map(([x, h]) => [
      x,
      y + (h * (H - y)) / (W * 0.92),
    ]);
    const depth = F.length;
    for (let i = 1; i < opening.length; i++) {
      const [u, v] = opening[i - 1],
        [U, V] = opening[i];
      const P = (u, y, d) => passage.P(u, y, d);
      quad4(
        out,
        'trim',
        P(u, v, 0),
        P(U, V, 0),
        P(U, rangeRoof(point(P(U, 0, 0))), 0),
        P(u, rangeRoof(point(P(u, 0, 0))), 0),
        C.tuff,
      );
      quad4(
        out,
        'ashlar',
        P(U, V, -depth),
        P(u, v, -depth),
        P(u, rangeRoof(point(P(u, 0, -depth))), -depth),
        P(U, rangeRoof(point(P(U, 0, -depth))), -depth),
        C.stone,
      );
      quad4(out, 'trim', P(u, v, -depth), P(U, V, -depth), P(U, V, 0), P(u, v, 0), C.tuff);
    }
    const lane = [
      F.P(0, p.base - 0.06, W * 0.89),
      F.P(F.length, p.base - 0.06, W * 0.89),
      F.P(F.length, p.base - 0.06, -W * 0.89),
      F.P(0, p.base - 0.06, -W * 0.89),
    ];
    quad4(out, 'stone', ...lane, C.floor);
    if (level >= 2)
      for (const sign of [-1, 1]) {
        const A = [a[0] + F.normal[0] * sign * W, a[1] + F.normal[1] * sign * W];
        const B = [A[0] + axis[0] * depth, A[1] + axis[1] * depth];
        beam(out, 'trim', at(A, y - 0.12), at(B, y - 0.12), 0.176, 0.18, C.cornice);
      }
  }
}

function stoneBackdrop(out, level) {
  for (let i = 1; i < site.bank.length; i++) {
    const a = site.bank[i - 1],
      b = site.bank[i];
    const frontA = at(a.p, a.base),
      frontB = at(b.p, b.base),
      crestA = at(a.q, a.crest),
      crestB = at(b.q, b.crest);
    quad4(
      out,
      'stone',
      crestA,
      crestB,
      at(b.t, b.join),
      at(a.t, a.join),
      C.cliff[i % C.cliff.length],
    );
    const bands = [1, 2, 4, 7][level];
    for (let j = 0; j < bands; j++) {
      const P = (a, b, k, station) => {
        const t = k / bands;
        const face = station >= 2 && station <= 4;
        const extrude = face ? Math.max(0, (t - 0.54) / 0.46) : t;
        const p = mix(a, b, extrude);
        p[1] = a[1] + (b[1] - a[1]) * t;
        if (k > 0 && k < bands && (!face || t > 0.54)) {
          p[2] += 0.27 * Math.sin(station * 5.2 + k * 3.7);
          p[1] += 0.32 * Math.sin(station * 3.6 + k * 0.85);
        }
        return p;
      };
      const A = P(frontA, crestA, j, i - 1),
        B = P(frontB, crestB, j, i),
        X = P(frontA, crestA, j + 1, i - 1),
        Y = P(frontB, crestB, j + 1, i);
      const tint = C.cliff[(i + j * 3) % C.cliff.length];
      tri(out, 'stone', A, B, Y, tint);
      tri(out, 'stone', A, Y, X, tint);
    }
    if (level && [3, 4].includes(i)) {
      const F = wallFace(a.p, b.p),
        g = (a.base + b.base) / 2;
      entry(out, F, F.length * 0.52, g + 0.53, 0.92, 1.69, level);
    }
  }
}

function patio(out, mesh) {
  const h = ([x, z]) => site.grade + Math.max(-1.6, Math.min(2, -0.042 * x - 0.025 * z)) + 0.12;
  if (
    !mesh.addCap('stone', 'palette:#ffffff', site.patio.ring, [], h, [0, 1, 0], (p) => p, C.floor)
  )
    throw Error('Could not triangulate Geghard courtyard');
  walls(out, site.patio.ring, (p) => h(p) - 0.58, h, 'stone', C.floor);
}

function precinctWalls(out, level) {
  for (const wall of site.walls)
    for (let i = 1; i < wall.path.length; i++) {
      const [x, z, h, H] = wall.path[i - 1],
        [u, v, y, Y] = wall.path[i];
      const F = wallFace([x, z], [u, v]),
        W = wall.width * 0.5;
      for (const side of [-1, 1]) {
        const quad = [
          F.P(0, h, side * W),
          F.P(F.length, y, side * W),
          F.P(F.length, Y, side * W),
          F.P(0, H, side * W),
        ];
        if (side === -1) quad.reverse();
        quad4(out, 'stone', ...quad, C.tomb);
      }
      quad4(
        out,
        'trim',
        F.P(0, H, W),
        F.P(F.length, Y, W),
        F.P(F.length, Y, -W),
        F.P(0, H, -W),
        C.tuff,
      );
      if (level >= 2)
        beam(out, 'trim', F.P(0, H + 0.12, 0), F.P(F.length, Y + 0.12, 0), 0.64, 0.15, C.tuff);
    }
}

function stairs(out, level) {
  if (!level) return;
  for (const p of site.stairs)
    for (let j = 1; j < p.path.length; j++) {
      const F = wallFace(p.path[j - 1], p.path[j]),
        h = p.heights[j - 1],
        H = p.heights[j];
      const n = level >= 2 ? Math.max(2, Math.round(p.steps / (p.path.length - 1))) : 3;
      for (let i = 0; i < n; i++) {
        const a = (F.length * i) / n,
          b = (F.length * (i + 1)) / n,
          y = h + ((H - h) * i) / n;
        const foundation = Math.min(y - 0.23, p.heights[0] - 0.55, site.grade - 0.6);
        fbox(out, 'stone', F, a, b, foundation, y + 0.03, -p.width / 2, p.width / 2, C.floor);
      }
    }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  patio(out, mesh);
  church(out, mesh, site.church, level);
  gavit(out, mesh, site.gavit, level);
  range(out, mesh, level);
  stoneBackdrop(out, level);
  precinctWalls(out, level);
  stairs(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -10 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -10 });
export const buildStreet = outward((out) => build(out, 2), { grade: -10 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -10 });
export const buildMaster = buildCloseup;
