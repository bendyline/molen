import {
  abox,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  slab: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.87 },
};
const colors = {
  wall: rgb('d4b982'),
  base: rgb('90856d'),
  roof: rgb('54584f'),
  cap: rgb('67695d'),
  metal: rgb('5e6359'),
  deep: rgb('343c35'),
  light: rgb('8f8c75'),
};
const { u, v } = site.axes;
const P = ([x, z]) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const ring = site.plan.main;
const walls = ring.map((p, i) => wallFace(P(ring[(i + 1) % ring.length]), P(p)));
const top = 2.83,
  bottom = 0.08;
function face(out, F, a, b, lo, hi, d, role, tint) {
  if (b - a < 0.002 || hi - lo < 0.002) return;
  quad4(out, role, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), tint);
}
function opening(out, F, a, b, lo, hi, depth, detail, kind) {
  const width = F.length,
    m = colors.wall;
  face(out, F, 0, a, bottom, top, 0, 'brick', m);
  face(out, F, b, width, bottom, top, 0, 'brick', m);
  face(out, F, a, b, bottom, lo, 0, 'brick', m);
  face(out, F, a, b, hi, top, 0, 'brick', m);
  const p = (s, y, d) => F.P(s, y, d);
  quad4(out, 'brick', p(a, hi, -depth), p(a, hi, 0), p(a, lo, 0), p(a, lo, -depth), m);
  quad4(out, 'brick', p(b, hi, 0), p(b, hi, -depth), p(b, lo, -depth), p(b, lo, 0), m);
  quad4(out, 'brick', p(a, hi, -depth), p(b, hi, -depth), p(b, hi, 0), p(a, hi, 0), m);
  if (kind === 'door') {
    face(out, F, a, b, lo, hi, -depth, 'metal', colors.metal);
    if (detail >= 2) {
      for (const x of [a + 0.04, b - 0.04, (a + b) / 2])
        fbox(
          out,
          'metal',
          F,
          x - 0.02,
          x + 0.02,
          lo + 0.027,
          hi - 0.025,
          -depth,
          -depth + 0.018,
          colors.deep,
        );
      for (const y of [lo + 0.032, hi - 0.032])
        fbox(
          out,
          'metal',
          F,
          a + 0.017,
          b - 0.017,
          y - 0.021,
          y + 0.021,
          -depth,
          -depth + 0.016,
          colors.metal,
        );
      fbox(
        out,
        'metal',
        F,
        (a + b) / 2 + 0.084,
        (a + b) / 2 + 0.151,
        1.119,
        1.159,
        -depth,
        -depth + 0.053,
        colors.light,
      );
      if (detail === 3) {
        for (const x of [a + 0.039, b - 0.053])
          for (const y of [0.43, 1.77])
            fbox(
              out,
              'metal',
              F,
              x - 0.02,
              x + 0.018,
              y - 0.028,
              y + 0.028,
              -depth,
              -depth + 0.016,
              colors.cap,
            );
      }
    }
  } else {
    face(out, F, a, b, lo, hi, -depth, 'metal', colors.deep);
    if (detail >= 2) {
      for (let y = lo + 0.041; y < hi - 0.016; y += 0.036)
        fbox(
          out,
          'metal',
          F,
          a + 0.018,
          b - 0.018,
          y - 0.007,
          y + 0.004,
          -depth,
          -depth + 0.024,
          colors.metal,
        );
      fbox(
        out,
        'metal',
        F,
        a - 0.013,
        b + 0.013,
        lo - 0.024,
        lo + 0.007,
        -depth,
        0.025,
        colors.cap,
      );
    }
  }
}
function build(out, detail) {
  const short = walls[0],
    long = walls[1].length;
  fbox(
    out,
    'slab',
    short,
    -0.015,
    short.length + 0.015,
    -0.16,
    bottom,
    -long - 0.015,
    0.018,
    colors.base,
    { bottom: true },
  );
  fbox(
    out,
    'roof',
    short,
    -0.14,
    short.length + 0.14,
    top,
    top + 0.115,
    -long - 0.14,
    0.14,
    colors.roof,
    { bottom: true },
  );
  for (const [i, F] of walls.entries()) {
    if (i === 3)
      opening(out, F, F.length * 0.46, F.length * 0.46 + 1.67, bottom, 2.11, 0.147, detail, 'door');
    else if (i === 2)
      opening(out, F, F.length * 0.44, F.length * 0.44 + 0.66, 2.2, 2.53, 0.087, detail, 'vent');
    else face(out, F, 0, F.length, bottom, top, 0, 'brick', colors.wall);
    if (detail >= 1)
      fbox(
        out,
        'metal',
        F,
        -0.14,
        F.length + 0.14,
        top + 0.036,
        top + 0.126,
        0.129,
        0.149,
        colors.cap,
      );
  }
  if (detail >= 1) {
    const F = walls[3];
    fbox(
      out,
      'slab',
      F,
      F.length * 0.46 - 0.19,
      F.length * 0.46 + 1.84,
      -0.06,
      0.085,
      -0.13,
      0.48,
      colors.base,
    );
    fbox(
      out,
      'slab',
      F,
      F.length * 0.46 - 0.12,
      F.length * 0.46 + 1.76,
      0.077,
      0.128,
      -0.14,
      0.3,
      colors.light,
    );
  }
  if (detail >= 2) {
    const F = walls[1];
    fbox(out, 'metal', F, 0.093, 0.151, 0.21, top + 0.032, 0.01, 0.069, colors.deep);
    fbox(out, 'metal', F, 0.085, 0.168, 0.151, 0.253, 0.05, 0.126, colors.deep);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
