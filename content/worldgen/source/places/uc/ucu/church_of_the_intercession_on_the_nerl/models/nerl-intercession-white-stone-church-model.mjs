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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  carved: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'metal_copper', roughness: 0.92 },
  glass: { slot: 'door', localRef: 'deep-stone-reveal', roughness: 0.64 },
  cross: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.86 },
};
const C = {
  wall: rgb('d8d3c7'),
  relief: rgb('dfd8c8'),
  shadow: rgb('534b3d'),
  copper: rgb('4b5154'),
  cross: rgb('b3a06b'),
};
const Y = site.grade;
const xz = ([x, , z]) => [x, z];
const band = (out, W, lo, hi) => fbox(out, 'carved', W, 0, W.length, lo, hi, -0.17, 0.09, C.relief);

function reliefArc(out, W, u, y, width, h, detail) {
  opening(out, W, u, y, width, h, {
    head: 'round',
    d: 0.017,
    glass: C.wall,
    glassSlot: 'limestone',
    frameSlot: 'carved',
    frame: C.relief,
    frameWidth: 0.096,
    frameDepth: 0.118,
    sill: false,
  });
  const spring = y + h - width * 0.5;
  const arch = roundArch(width * 0.5 + 0.15, detail === 3 ? 9 : 6);
  for (let i = 1; i < arch.length; i++) {
    const [a, b] = arch[i - 1],
      [c, d] = arch[i];
    quad4(
      out,
      'carved',
      W.P(u + a, spring + b, 0.139),
      W.P(u + c, spring + d, 0.139),
      W.P(u + c, spring + d + 0.104, 0.148),
      W.P(u + a, spring + b + 0.104, 0.148),
      C.relief,
    );
  }
}

function facadeDetails(out, part, detail, apse) {
  const ring = outwardRing(part.ring);
  for (const [i, a] of ring.entries()) {
    const W = wallFace(a, ring[(i + 1) % ring.length]);
    if (W.length < 0.48) continue;
    if (detail) band(out, W, Y + 5.38, Y + 5.61);
    if (apse) {
      if (detail > 1 && i % 3 === 0) {
        opening(out, W, W.length * 0.5, Y + 4.4, Math.min(0.58, W.length * 0.65), 1.65, {
          head: 'round',
          d: 0.022,
          glass: C.shadow,
          glassSlot: 'glass',
          frameSlot: 'carved',
          frame: C.relief,
          frameWidth: 0.082,
          frameDepth: 0.14,
          sill: false,
        });
      }
      continue;
    }
    const n = detail === 0 ? 2 : 3,
      spacing = W.length / n;
    for (let j = 0; j < n; j++) {
      const x = spacing * (j + 0.5),
        width = spacing * 0.78;
      if (detail) reliefArc(out, W, x, Y + 5.54, width, 5.05, detail);
      opening(out, W, x, Y + 6.07, spacing * 0.28, 2.84, {
        head: 'round',
        d: 0.041,
        glass: C.shadow,
        glassSlot: 'glass',
        frameSlot: 'carved',
        frame: C.relief,
        frameWidth: detail > 1 ? 0.09 : 0,
        frameDepth: 0.1,
        sill: detail > 1,
      });
      if (detail > 1) {
        const P = xz(W.P(spacing * j + 0.075, 0, 0.17));
        lathe(
          out,
          'carved',
          P,
          [
            [Y + 0.21, 0.12, 0.12],
            [Y + 5.19, 0.14, 0.14],
            [Y + 9.64, 0.119, 0.119],
          ],
          6,
          C.relief,
        );
        for (const k of [-1, 0, 1]) {
          const u = x + k * spacing * 0.19;
          fbox(out, 'carved', W, u - 0.053, u + 0.053, Y + 4.18, Y + 5.4, -0.02, 0.106, C.relief);
        }
        if (detail === 3)
          fbox(out, 'carved', W, x - 0.19, x + 0.19, Y + 9.78, Y + 10.02, 0.018, 0.097, C.relief);
      }
    }
  }
}

function apseRoof(out, part, detail) {
  const y = Y + part.height - part.rise;
  extrude(out, 'limestone', part.ring, site.foundation, y, C.wall);
  facadeDetails(out, part, detail, true);
  const c = part.center;
  const layers = [0.0, 0.29, 0.61, 0.82, 0.96, 1].filter(
    (_, i) => detail > 1 || i % 2 === 0 || i === 5,
  );
  const radius = part.ring.reduce(
    (sum, p) => sum + Math.hypot(...p.map((x, j) => x - c[j])) / part.ring.length,
    0,
  );
  lathe(
    out,
    'roof',
    c,
    layers.map((t) => {
      const r = Math.max(0.02, radius * Math.sqrt(1 - t * t));
      return [y + part.rise * t, r, r];
    }),
    detail > 1 ? 22 : 12,
    C.copper,
  );
}

const F = facade(site.origin, site.axis);
const limits = (ring) =>
  [F.along, F.normal].map((dir) => {
    const values = ring.map((p) => dir.reduce((sum, v, i) => sum + v * (p[i] - F.origin[i]), 0));
    return [Math.min(...values), Math.max(...values)];
  });
const eave = Y + 9.57;

function roofVault(out, piece, detail) {
  const [[u0, u1], [v0, v1]] = limits(piece.ring);
  const longU = u1 - u0 > v1 - v0;
  const [a, b] = longU ? [u0, u1] : [v0, v1],
    [lo, hi] = longU ? [v0, v1] : [u0, u1];
  const P = (u, y, v) => (longU ? F.P(u, y, v) : F.P(v, y, u));
  const n = [4, 6, 10, 14][detail],
    rise = Y + piece.height - eave;
  for (let i = 0; i < n; i++) {
    const f = i / n,
      g = (i + 1) / n,
      p = lo + (hi - lo) * f,
      q = lo + (hi - lo) * g;
    const A = eave + rise * Math.sqrt(4 * f * (1 - f)),
      B = eave + rise * Math.sqrt(4 * g * (1 - g));
    const face = [P(a, A, p), P(a, B, q), P(b, B, q), P(b, A, p)];
    if (!longU) face.reverse();
    quad4(out, 'roof', ...face, C.copper);
    for (const [u, reverse] of [
      [a, !longU],
      [b, longU],
    ]) {
      const points = [P(u, eave, p), P(u, eave, q), P(u, B, q), P(u, A, p)];
      const emit = (a, b, c) => tri(out, 'limestone', a, reverse ? c : b, reverse ? b : c, C.wall);
      if (i + 1 < n) emit(points[0], points[1], points[2]);
      if (i) emit(points[0], points[2], points[3]);
    }
  }
}

function drum(out, detail) {
  const { center, ring, rise, height, crossTop } = site.domes;
  const radius = Math.min(...ring.map((p) => Math.hypot(p[0] - center[0], p[1] - center[1])));
  const spring = Y + height - rise,
    top = Y + height;
  const base = Y + 12.77;
  extrude(out, 'limestone', ring, base, spring, C.wall);
  if (detail) {
    const r = outwardRing(ring);
    r.forEach((p, i) => {
      const W = wallFace(p, r[(i + 1) % r.length]);
      band(out, W, base + 0.26, base + 0.44);
      band(out, W, spring - 0.42, spring - 0.16);
      if (i % 2 === 0)
        opening(out, W, W.length * 0.5, Y + 14.02, Math.min(0.33, W.length * 0.57), 1.86, {
          head: 'round',
          d: 0.039,
          glass: C.shadow,
          glassSlot: 'glass',
          frameSlot: 'carved',
          frameWidth: 0.057,
          frame: C.relief,
          frameDepth: 0.098,
          sill: false,
        });
    });
  }
  const profile = [
    [0, 1],
    [0.19, 1.15],
    [0.46, 1.17],
    [0.64, 1.008],
    [0.79, 0.711],
    [0.9, 0.407],
    [0.965, 0.134],
    [1, 0.056],
  ];
  lathe(
    out,
    'roof',
    center,
    profile
      .filter((_, i) => detail > 0 || i % 2 === 0 || i === profile.length - 1)
      .map(([h, r]) => [spring + rise * h, radius * r, radius * r]),
    [10, 16, 28, 44][detail],
    C.copper,
  );
  lathe(
    out,
    'cross',
    center,
    [
      [top - 0.09, 0.142, 0.142],
      [top + 0.28, 0.145, 0.145],
      [Y + crossTop, 0.035, 0.035],
    ],
    8,
    C.cross,
  );
  const W = facade(center, site.axis);
  fbox(out, 'cross', W, -0.62, 0.62, top + 0.91, top + 1.02, -0.054, 0.054, C.cross);
  if (detail > 1)
    fbox(out, 'cross', W, -0.35, 0.35, top + 0.49, top + 0.55, -0.042, 0.042, C.cross);
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'limestone', site.outline, site.foundation, Y + 0.43, C.wall);
  const [[u0, u1], [v0, v1]] = limits(site.vaults.flatMap((p) => p.ring));
  const ring = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map(([u, v]) => xz(F.P(u, 0, v)));
  extrude(out, 'limestone', ring, Y + 0.43, eave, C.wall);
  facadeDetails(out, { ring }, detail, false);
  for (const a of site.apse) apseRoof(out, a, detail);
  for (const v of site.vaults) roofVault(out, v, detail);
  const center = site.nave.center;
  const top = Y + site.nave.height;
  const transition = outwardRing(site.nave.ring);
  const at = ([x, z], h) => [x, h, z];
  for (let i = 0; i < transition.length; i++)
    tri(
      out,
      'roof',
      at(transition[i], Y + 11.91),
      at(transition[(i + 1) % transition.length], Y + 11.91),
      at(center, top),
      C.copper,
    );
  drum(out, detail);
  const W = facade(center, site.axis),
    depth = Math.max(
      ...ring.map((p) => (p[0] - center[0]) * W.normal[0] + (p[1] - center[1]) * W.normal[1]),
    );
  if (detail > 1)
    for (let i = 0; i < 3; i++) {
      fbox(
        out,
        'carved',
        W,
        -0.78,
        0.78,
        Y - 0.04,
        Y + 0.09 * (i + 1),
        depth - 0.17,
        depth + 0.66 - i * 0.19,
        C.relief,
      );
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
