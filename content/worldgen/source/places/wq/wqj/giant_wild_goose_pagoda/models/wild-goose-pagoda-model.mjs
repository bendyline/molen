import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.97 },
  cornice: { slot: 'trim', graph: 'brick_longformat', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  lattice: { slot: 'window', graph: 'wood_plain', roughness: 0.91 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const brick = rgb('ac9276');
const eave = rgb('a08d73');
const stone = rgb('aaa18e');
const tile = rgb('958a77');
const trim = rgb('9c836a');
const interior = rgb('6e736e');
const timber = rgb('796b5e');
const ornament = rgb('b4a186');
const { center, axis, cross, grade, foundation, outline, stages } = site;
const H = (h) => grade + h;
const xy = (u, v) => center.map((x, i) => x + axis[i] * u + cross[i] * v);
const corners = (width, depth) =>
  [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
    [-width / 2, depth / 2],
  ].map(([u, v]) => xy(u, v));
const vertex = ([x, z], y) => [x, H(y), z];

function band(out, A, B, h, top, slot, tint) {
  for (const [i, a] of A.entries()) {
    const j = (i + 1) % A.length;
    quad4(out, slot, vertex(a, h), vertex(A[j], h), vertex(B[j], top), vertex(B[i], top), tint);
  }
}

function bay(out, F, index, bottom, top, level) {
  const c = F.length / 2,
    r = 1.29 - index * 0.077;
  const start = bottom + (index === 0 ? 0.77 : 1.08);
  const spring = start + (index === 0 ? 2.27 : 1.55 - index * 0.035);
  const q = (u, y, d) => F.P(c + u, H(y), d);
  const arch = roundArch(r, [4, 6, 8, 12][level]);
  fbox(out, 'brick', F, 0, c - r, H(bottom), H(top), -0.82, 0, brick);
  fbox(out, 'brick', F, c + r, F.length, H(bottom), H(top), -0.82, 0, brick);
  fbox(out, 'brick', F, c - r, c + r, H(bottom), H(start), -0.83, 0, brick);
  for (const [i, [u, h]] of arch.slice(0, -1).entries()) {
    const [v, k] = arch[i + 1],
      y = spring + h,
      z = spring + k;
    quad4(out, 'brick', q(u, y, 0), q(v, z, 0), q(v, top, 0), q(u, top, 0), brick);
    quad4(out, 'cornice', q(v, z, 0), q(u, y, 0), q(u, y, -0.74), q(v, z, -0.74), trim);
    quad4(
      out,
      'shadow',
      q(u, start, -0.747),
      q(v, start, -0.747),
      q(v, z, -0.747),
      q(u, y, -0.747),
      interior,
    );
    if (level >= 1)
      quad4(
        out,
        'cornice',
        q(u, y, 0.045),
        q(v, z, 0.045),
        q(v, z + 0.18, 0.045),
        q(u, y + 0.18, 0.045),
        eave,
      );
  }
  if (level >= 1) {
    fbox(
      out,
      'stone',
      F,
      c - r - 0.17,
      c + r + 0.17,
      H(start - 0.22),
      H(start - 0.014),
      -0.53,
      0.26,
      stone,
    );
    const width = index === 0 ? 0.14 : 0.079;
    for (const u of level === 1 ? [-0.4, 0.4] : [-0.72, -0.37, 0, 0.37, 0.72]) {
      const h = spring + r * Math.sqrt(1 - u * u) - 0.08;
      fbox(
        out,
        'lattice',
        F,
        c + r * u - width / 2,
        c + r * u + width / 2,
        H(start + 0.047),
        H(h),
        -0.73,
        -0.58,
        timber,
      );
    }
    fbox(
      out,
      'lattice',
      F,
      c - r * 0.94,
      c + r * 0.94,
      H(spring - 0.115),
      H(spring - 0.034),
      -0.73,
      -0.56,
      timber,
    );
  }
  if (level >= 2) {
    const count = index < 3 ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.51) * F.length) / count;
      if (Math.abs(u - c) < r + 1.3) continue;
      fbox(
        out,
        'brick',
        F,
        u - 0.21,
        u + 0.21,
        H(bottom + 0.41),
        H(top - 0.22),
        -0.015,
        0.147,
        brick,
      );
    }
  }
}

function story(out, mesh, { body, eave: cap }, index, level) {
  const ring = outwardRing(corners(body.width, body.depth));
  if (level <= 1) {
    extrude(mesh, 'brick', ring, H(body.lo), H(body.hi), brick, { top: false });
    for (const [i, p] of ring.entries()) {
      const F = wallFace(p, ring[(i + 1) % ring.length]),
        c = F.length / 2,
        r = 1.12 - index * 0.071;
      const lo = H(body.lo + 0.72),
        hi = H(body.lo + 3.27 - index * 0.073);
      if (level === 0)
        quad4(
          out,
          'shadow',
          F.P(c - r, lo, 0.025),
          F.P(c + r, lo, 0.025),
          F.P(c + r, hi, 0.025),
          F.P(c - r, hi, 0.025),
          interior,
        );
      else
        fan(
          out,
          'shadow',
          [
            F.P(c - r, lo, 0.033),
            F.P(c + r, lo, 0.033),
            ...roundArch(r, 5)
              .reverse()
              .map(([x, y]) => F.P(c + x, hi - r + y, 0.033)),
          ],
          interior,
        );
    }
  } else {
    for (const [i, p] of ring.entries())
      bay(out, wallFace(p, ring[(i + 1) % ring.length]), index, body.lo, body.hi, level);
  }
  const A = outwardRing(corners(cap.width, cap.depth));
  const following = stages[index + 1]?.body;
  const B = following
    ? outwardRing(corners(following.width + 0.045, following.depth + 0.045))
    : outwardRing(corners(1.86, 1.86));
  const h = cap.lo,
    top = cap.hi;
  band(out, A, ring, h, h - 0.012, 'cornice', eave);
  if (!following) {
    const curves = [
      [0.0, 1],
      [0.11, 0.81],
      [0.35, 0.53],
      [0.63, 0.35],
      [0.85, 0.22],
      [1, 0.166],
    ];
    let prev = A,
      prevH = h;
    for (const [fraction, width] of (level < 2
      ? curves.filter((_, i) => i % 2 === 0 || i === 5)
      : curves
    ).slice(1)) {
      const next = outwardRing(corners(cap.width * width, cap.depth * width));
      const y = h + (top - h) * fraction;
      band(out, prev, next, prevH, y, 'roof', tile);
      prev = next;
      prevH = y;
    }
  } else {
    band(out, A, A, h, h + 0.24, 'cornice', eave);
    band(out, A, B, h + 0.24, top, 'brick', brick);
  }
  if (level >= 1)
    for (const [i, p] of A.entries()) {
      const F = wallFace(p, A[(i + 1) % A.length]);
      for (const [offset, width] of level === 1
        ? [
            [0.08, 0.15],
            [0.41, 0.16],
          ]
        : [
            [0.08, 0.15],
            [0.35, 0.15],
            [0.63, 0.13],
          ]) {
        fbox(
          out,
          'cornice',
          F,
          0.025,
          F.length - 0.025,
          H(h - offset),
          H(h - offset + width),
          -0.78,
          -0.07,
          eave,
        );
      }
      if (level === 3) {
        const step = F.length / Math.max(1, Math.round(F.length / 1.83));
        for (let x = step * 0.5; x < F.length - 0.21; x += step)
          fbox(out, 'cornice', F, x - 0.2, x + 0.2, H(h - 0.69), H(h - 0.51), -0.79, -0.112, trim);
      }
    }
  if (!following) extrude(mesh, 'cornice', B, H(top - 0.13), H(top + 0.04), eave);
}

function crown(out, level) {
  const rings = [
    [58.36, 1.07],
    [59.19, 1.17],
    [59.64, 0.81],
    [60.38, 0.96],
    [61.12, 0.83],
    [61.32, 0.66],
    [61.82, 0.7],
    [62.18, 0.64],
    [62.74, 0.42],
    [63.18, 0.22],
    [63.44, 0.095],
    [64.1, 0],
  ];
  lathe(
    out,
    'stone',
    center,
    (level === 0 ? rings.filter((_, i) => i % 2 === 0 || i === rings.length - 1) : rings).map(
      ([y, r]) => [H(y), r, r],
    ),
    [6, 8, 12, 14][level],
    ornament,
  );
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  extrude(mesh, 'stone', outline, foundation, H(0.24), stone);
  const south = wallFace(outline[3], outline[2]);
  for (let k = 0; k < 3; k++) {
    const w = south.length / 2;
    fbox(
      out,
      'stone',
      south,
      w - 2.96,
      w + 2.96,
      H(-0.56),
      H(0.245 - k * 0.13),
      -0.25,
      0.44 + 0.35 * k,
      stone,
    );
  }
  for (const [index, tier] of stages.entries()) story(out, mesh, tier, index, level);
  crown(out, level);
}

export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
