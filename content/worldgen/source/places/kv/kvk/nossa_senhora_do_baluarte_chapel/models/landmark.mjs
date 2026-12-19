import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  coral: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  bell: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metalness: 0.15 },
};

const color = {
  white: [0.902, 0.851, 0.723],
  mortar: [0.81, 0.749, 0.609],
  cream: [0.865, 0.79, 0.652],
  stone: [0.614, 0.554, 0.445],
  foundation: [0.523, 0.481, 0.385],
  bronze: [0.273, 0.291, 0.241],
  dark: [0.264, 0.243, 0.195],
};
const shade = (c, s) => c.map((v) => v * s);
const random = (i) => ((53 * i + 41 * (i % 9) + 29) % 121) / 120;
const mix = (a, b, t) => a + (b - a) * t;
const delta = (a, b) => a.map((x, i) => x - b[i]);
const next = (ring, i) => ring[(i + 1) % ring.length];
const {
  frame: { offset, across, into },
  width: wide,
  floor,
  porticoLength,
  porchEave,
  naveEave,
} = site;
const xz = (u, v) => [
  offset[0] + u * across[0] + v * into[0],
  offset[1] + u * across[1] + v * into[1],
];
const P = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, y + floor, z];
};
const F = (a, b) => {
  const q = xz(...a),
    r = xz(...b);
  return { ...facade(q, delta(r, q)), length: Math.hypot(...delta(r, q)) };
};

function roof(out, outline, height, slot, tone, underside = false) {
  const indices = earcut(outline.flat());
  const points = outline.map(([u, v]) => P(u, height, v));
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3);
    tri(out, slot, points[a], points[underside ? c : b], points[underside ? b : c], tone);
  }
}

function walls(out, outline, low, high, slot, tone) {
  for (let i = 0; i < outline.length; i++) {
    const [a, u] = outline[i],
      [b, v] = next(outline, i);
    quad4(
      out,
      slot,
      P(a, low, u),
      P(b, low, v),
      P(b, high, v),
      P(a, high, u),
      shade(tone, 0.965 + 0.045 * random(i)),
    );
  }
}

function arcades(out, frame, apertures, maxY, depth, detail) {
  const face = (a, b, loA, loB, hiA, hiB, mat, tone) => {
    quad4(
      out,
      mat,
      frame.P(a, loA, 0),
      frame.P(b, loB, 0),
      frame.P(b, hiB, 0),
      frame.P(a, hiA, 0),
      tone,
    );
    quad4(
      out,
      mat,
      frame.P(b, loB, -depth),
      frame.P(a, loA, -depth),
      frame.P(a, hiA, -depth),
      frame.P(b, hiB, -depth),
      shade(tone, 0.95),
    );
  };
  let start = 0;
  for (const { center, width, spring, rise } of apertures) {
    const a = center - width * 0.5,
      b = center + width * 0.5;
    if (a - start > 0.01) face(start, a, floor, floor, maxY, maxY, 'plaster', color.white);
    const n = [4, 7, 11, 15][detail];
    for (let j = 0; j < n; j++) {
      const l = mix(a, b, j / n),
        r = mix(a, b, (j + 1) / n);
      const ly = spring + Math.sin((Math.PI * j) / n) * rise;
      const ry = spring + Math.sin((Math.PI * (j + 1)) / n) * rise;
      face(l, r, ly, ry, maxY, maxY, 'plaster', color.white);
      quad4(
        out,
        'trim',
        frame.P(r, ry, 0),
        frame.P(l, ly, 0),
        frame.P(l, ly, -depth),
        frame.P(r, ry, -depth),
        color.cream,
      );
      if (detail >= 2) {
        quad4(
          out,
          'plaster',
          frame.P(l, ly, 0.016),
          frame.P(r, ry, 0.016),
          frame.P(r, ry + 0.103, 0.016),
          frame.P(l, ly + 0.103, 0.016),
          shade(color.mortar, 0.97 + random(j) * 0.07),
        );
      }
    }
    quad4(
      out,
      'trim',
      frame.P(a, floor, -depth),
      frame.P(a, floor, 0),
      frame.P(a, spring, 0),
      frame.P(a, spring, -depth),
      color.mortar,
    );
    quad4(
      out,
      'trim',
      frame.P(b, floor, 0),
      frame.P(b, floor, -depth),
      frame.P(b, spring, -depth),
      frame.P(b, spring, 0),
      color.mortar,
    );
    start = b;
  }
  if (frame.length - start > 0.01)
    face(start, frame.length, floor, floor, maxY, maxY, 'plaster', color.white);
}

function porch(out, detail) {
  const front = F([0, 0], [wide, 0]),
    side = F([0, porticoLength], [0, 0]),
    far = F([wide, 0], [wide, porticoLength]);
  const arch = (u, width) => ({ center: u, width, spring: floor + 1.88, rise: 0.49 });
  arcades(
    out,
    front,
    [arch(wide * 0.285, 2.13), arch(wide * 0.726, 2.24)],
    floor + porchEave,
    0.52,
    detail,
  );
  arcades(
    out,
    side,
    [
      arch(porticoLength * 0.23, 1.85),
      arch(porticoLength * 0.51, 1.92),
      arch(porticoLength * 0.79, 1.88),
    ],
    floor + porchEave,
    0.48,
    detail,
  );
  const deep = floor + porchEave;
  fbox(out, 'plaster', far, 0, far.length, floor, deep, -0.49, 0, color.white);
  if (detail >= 1) {
    fbox(out, 'wood', far, 5.87, 6.33, floor + 1.65, floor + 2.1, 0, 0.03, color.dark);
  }
  const line = [
    [-0.13, -0.13],
    [wide + 0.13, -0.13],
    [wide + 0.13, porticoLength],
    [-0.13, porticoLength],
  ];
  walls(out, line, porchEave - 0.085, porchEave + 0.14, 'trim', color.cream);
  roof(out, line, porchEave + 0.14, 'trim', shade(color.cream, 1.035));
  roof(out, line, porchEave - 0.084, 'plaster', shade(color.mortar, 0.91), true);
}

function nave(out, detail) {
  const outline = site.nave;
  walls(out, outline, 0.02, naveEave, 'plaster', color.white);
  walls(out, outline, naveEave - 0.19, naveEave + 0.15, 'trim', color.cream);
  roof(out, outline, naveEave, 'plaster', color.white);
  const door = F([0, porticoLength], [wide, porticoLength]);
  if (detail >= 1) {
    const a = wide * 0.5;
    fbox(
      out,
      'wood',
      door,
      a - 0.65,
      a + 0.65,
      floor + 0.04,
      floor + 2.4,
      0.017,
      0.055,
      color.dark,
    );
    fbox(
      out,
      'trim',
      door,
      a - 0.84,
      a - 0.66,
      floor + 0.04,
      floor + 2.51,
      0.01,
      0.094,
      color.cream,
    );
    fbox(
      out,
      'trim',
      door,
      a + 0.66,
      a + 0.84,
      floor + 0.04,
      floor + 2.51,
      0.01,
      0.094,
      color.cream,
    );
    fbox(
      out,
      'trim',
      door,
      a - 0.84,
      a + 0.84,
      floor + 2.41,
      floor + 2.57,
      0.01,
      0.094,
      color.cream,
    );
  }
  for (let i = 0; i < outline.length; i++) {
    const frame = F(outline[i], next(outline, i));
    const n = Math.max(
      2,
      Math.round(frame.length / (detail === 0 ? 1.18 : detail === 1 ? 0.57 : 0.46)),
    );
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.13) * frame.length) / n,
        b = ((j + 0.72) * frame.length) / n;
      const y = floor + naveEave + 0.11,
        h = y + 0.3 + 0.09 * random(j * i + 9);
      fbox(
        out,
        'trim',
        frame,
        a,
        b,
        y,
        h,
        -0.28,
        0.028,
        shade(color.stone, 0.94 + 0.14 * random(j + 7)),
      );
    }
  }
}

function sideVault(out, detail) {
  const [[a, s], [b, t]] = site.sideVault;
  const w = b - a,
    eave = 2.98,
    roofRise = 0.31;
  const span = [
    [a, s],
    [b, s],
    [b, t],
    [a, t],
  ];
  walls(out, span, 0, eave, 'plaster', color.white);
  const curve = (u) => eave + roofRise * Math.sin(u * Math.PI);
  const n = [4, 6, 8, 12][detail];
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n,
      x = a + u * w,
      y = a + v * w;
    const h = curve(u),
      j = curve(v);
    quad4(out, 'plaster', P(x, h, s), P(y, j, s), P(y, j, t), P(x, h, t), shade(color.white, 1.01));
    if (i + 1 < n) {
      tri(out, 'plaster', P(x, eave, s), P(y, eave, s), P(y, j, s), color.white);
      tri(out, 'plaster', P(y, eave, t), P(x, eave, t), P(y, j, t), color.white);
    }
    if (i > 0) {
      tri(out, 'plaster', P(x, eave, s), P(y, j, s), P(x, h, s), color.white);
      tri(out, 'plaster', P(x, eave, t), P(x, h, t), P(y, j, t), color.white);
    }
  }
  const f = F([a, t], [a, s]);
  fbox(
    out,
    'trim',
    f,
    0,
    f.length,
    floor + eave - 0.05,
    floor + eave + 0.08,
    -0.15,
    0.08,
    color.cream,
  );
  if (detail >= 1) {
    fbox(
      out,
      'wood',
      f,
      f.length * 0.48,
      f.length * 0.55,
      floor + 1.1,
      floor + 1.35,
      -0.012,
      0.036,
      color.dark,
    );
  }
}

function bellcote(out, detail) {
  const frame = F([2.96, 1.41], [4.03, 1.41]);
  const y = floor + porchEave + 0.1;
  for (const [a, b] of [
    [0, 0.21],
    [0.87, 1.07],
  ]) {
    fbox(out, 'trim', frame, a, b, y, y + 0.54, -0.31, 0.03, color.stone);
  }
  const n = detail < 2 ? 5 : 9;
  for (let i = 0; i < n; i++) {
    const p = (t, rad, d) => frame.P(0.54 + rad * Math.cos(t), y + 0.54 + rad * Math.sin(t), d);
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    quad4(
      out,
      'trim',
      p(b, 0.32, 0.03),
      p(a, 0.32, 0.03),
      p(a, 0.52, 0.03),
      p(b, 0.52, 0.03),
      color.stone,
    );
    quad4(
      out,
      'trim',
      p(a, 0.32, -0.31),
      p(b, 0.32, -0.31),
      p(b, 0.52, -0.31),
      p(a, 0.52, -0.31),
      color.stone,
    );
    quad4(
      out,
      'trim',
      p(a, 0.52, 0.03),
      p(a, 0.52, -0.31),
      p(b, 0.52, -0.31),
      p(b, 0.52, 0.03),
      color.cream,
    );
  }
  fbox(out, 'bell', frame, 0.44, 0.67, y + 0.41, y + 0.69, -0.2, -0.08, color.bronze);
}

function build(out, detail) {
  const plan = site.footprintUV;
  walls(out, plan, -1.43, 0.04, 'coral', color.foundation);
  roof(out, plan, 0.023, 'trim', color.cream);
  nave(out, detail);
  porch(out, detail);
  sideVault(out, detail);
  bellcote(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
