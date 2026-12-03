import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};

const {
  axis,
  front,
  shape: { church, keep, porches, cappedPier },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const bounds = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const quad = (out, slot, corners, color) => quad4(out, slot, ...corners.map((p) => P(...p)), color);
const prism = (out, slot, ring, bottom, top, color, options) =>
  extrude(out, slot, outwardRing(ring.map(X)), bottom, top, color, options);
const box = (out, slot, l, r, b, f, bottom, top, color, options) =>
  prism(out, slot, bounds(l, r, b, f), bottom, top, color, options);
const white = rgb('e0ddce');
const pale = rgb('cfc9b6');
const limestone = rgb('a29980');
const gray = rgb('938470');
const tile = rgb('9c644c');
const darkTile = rgb('79513f');
const wood = rgb('51463b');
const dark = rgb('332e29');
const glass = rgb('454442');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const [northWest, southWest, eastSouth, ...choir] = church.outline;
const eastNorth = choir.at(-1);
const southU = (v) =>
  southWest[0] +
  ((eastSouth[0] - southWest[0]) * (v - southWest[1])) / (eastSouth[1] - southWest[1]);
const northU = (v) =>
  northWest[0] +
  ((eastNorth[0] - northWest[0]) * (v - northWest[1])) / (eastNorth[1] - northWest[1]);
const southJoin = [church.southAtWest, church.naveWest];
const northJoin = [church.northAtWest, church.naveWest];
const nave = [northJoin, southJoin, eastSouth, ...choir];

function roofPanel(out, points, color) {
  const p = points.map((q) => P(...q));
  const signedArea = p.reduce((a, v, i) => {
    const w = p[(i + 1) % p.length];
    return a + v[0] * w[2] - v[2] * w[0];
  }, 0);
  if (signedArea > 0) p.reverse();
  if (p.length === 3) tri(out, 'tile', ...p, color);
  else quad4(out, 'tile', ...p, color);
}

const faceAt = (out, slot, face, vertices, color) =>
  quad4(out, slot, ...vertices.map((point) => face.P(...point)), color);

function archWall(out, face, openings, bottom, peak, color, tier) {
  let last = 0;
  const panel = (lo, hi, y0, y1) => {
    if (hi - lo > 0.003 && y1 - y0 > 0.003)
      faceAt(
        out,
        'lime',
        face,
        [
          [lo, y0, 0],
          [hi, y0, 0],
          [hi, y1, 0],
          [lo, y1, 0],
        ],
        color,
      );
  };
  for (const a of openings) {
    const { x, width, start, spring, rise, depth } = a;
    const r = width / 2,
      lo = x - r,
      hi = x + r;
    panel(last, lo, bottom, peak);
    panel(lo, hi, bottom, start);
    const B = (s, y, d) => face.P(s, y, d);
    for (const [u, reverse] of [
      [lo, true],
      [hi, false],
    ]) {
      const rim = [B(u, start, 0), B(u, spring, 0), B(u, spring, -depth), B(u, start, -depth)];
      if (reverse) rim.reverse();
      quad4(out, 'lime', ...rim, tint(color, -0.032));
    }
    if (start > bottom + 0.035) {
      faceAt(
        out,
        'trim',
        face,
        [
          [lo, start, 0],
          [hi, start, 0],
          [hi, start, -depth],
          [lo, start, -depth],
        ],
        pale,
      );
    }
    const n = [4, 9, 14, 19][tier];
    for (let i = 0; i < n; i++) {
      const alpha = Math.PI * (1 - i / n),
        beta = Math.PI * (1 - (i + 1) / n);
      const u = x + r * Math.cos(alpha),
        v = x + r * Math.cos(beta);
      const ya = spring + rise * Math.sin(alpha),
        yb = spring + rise * Math.sin(beta);
      faceAt(
        out,
        'lime',
        face,
        [
          [u, ya, 0],
          [v, yb, 0],
          [v, peak, 0],
          [u, peak, 0],
        ],
        color,
      );
      faceAt(
        out,
        'lime',
        face,
        [
          [v, yb, 0],
          [u, ya, 0],
          [u, ya, -depth],
          [v, yb, -depth],
        ],
        tint(color, -0.045),
      );
    }
    if (a.panel === 'door')
      opening(out, face, x, start + 0.013, width - 0.032, spring - start + rise - 0.036, {
        head: 'round',
        d: -depth + 0.008,
        glassSlot: 'wood',
        glass: dark,
        frameWidth: 0,
        sill: false,
      });
    if (a.panel === 'glass') {
      opening(out, face, x, start + 0.009, width - 0.026, spring - start + rise - 0.025, {
        head: 'round',
        d: -depth + 0.012,
        glassSlot: 'glass',
        glass,
        frameWidth: 0,
        sill: false,
      });
      if (tier > 0) grille(out, face, x, start, spring, width, depth, tier);
    }
    if (a.panel === 'niche') {
      faceAt(
        out,
        'lime',
        face,
        [
          [lo, start, -depth],
          [hi, start, -depth],
          [hi, peak, -depth],
          [lo, peak, -depth],
        ],
        tint(color, -0.097),
      );
      const inner = a.window;
      if (inner) {
        opening(out, face, x, start + inner.y, inner.width, inner.height, {
          head: 'round',
          d: -depth + 0.009,
          glassSlot: 'glass',
          glass,
          frameWidth: 0,
          sill: false,
        });
        if (tier > 0)
          grille(
            out,
            face,
            x,
            start + inner.y,
            start + inner.y + inner.height - 0.42,
            inner.width,
            depth,
            tier,
          );
      }
    }
    last = hi;
  }
  panel(last, face.length, bottom, peak);
}

function grille(out, face, x, y, top, width, depth, tier) {
  const n = tier > 1 ? 4 : 2;
  for (let i = 1; i <= n; i++) {
    const u = x + width * (i / (n + 1) - 0.5);
    fbox(
      out,
      'trim',
      face,
      u - 0.014,
      u + 0.014,
      y + 0.035,
      top + 0.091,
      -depth + 0.009,
      -depth + 0.028,
      pale,
    );
  }
  const rows = tier > 1 ? 9 : 2;
  for (let i = 1; i <= rows; i++) {
    const py = y + ((top - y) * i) / (rows + 1);
    fbox(
      out,
      'trim',
      face,
      x - width * 0.459,
      x + width * 0.459,
      py - 0.014,
      py + 0.013,
      -depth + 0.009,
      -depth + 0.028,
      pale,
    );
  }
}
const slit = (x, w, y, spr, depth = 0.166) => ({
  x,
  width: w,
  start: y,
  spring: spr,
  rise: w * 0.5,
  depth,
  panel: 'glass',
});

function naveAndChoir(out, tier) {
  prism(out, 'stone', nave, church.foundation, church.plinth, limestone, { top: false });
  const max = church.eave;
  const S = F(southJoin, eastSouth),
    N = F(eastNorth, northJoin);
  archWall(
    out,
    S,
    [
      slit(S.length * 0.119, 0.659, 6.746, 7.266),
      slit(S.length * 0.334, 0.723, 4.388, 7.131),
      slit(S.length * 0.815, 0.978, 3.872, 7.311),
    ],
    church.plinth,
    max,
    white,
    tier,
  );
  archWall(
    out,
    N,
    [slit(N.length * 0.278, 0.789, 4.333, 6.914), slit(N.length * 0.665, 0.878, 4.061, 7.128)],
    church.plinth,
    max,
    tint(white, -0.025),
    tier,
  );
  for (let i = 2; i < nave.length - 1; i++) {
    const face = F(nave[i], nave[i + 1]);
    const width = face.length * (i === 3 ? 0.677 : 0.73),
      x = face.length * 0.5;
    const niche = {
      x,
      width,
      start: 0.621,
      spring: 6.845,
      rise: width * 0.49,
      depth: 0.429,
      panel: 'niche',
      window: i === 2 || i === 6 ? null : { width: width * 0.38, y: 2.35, height: 3.47 },
    };
    archWall(out, face, [niche], church.plinth, max, tint(white, -0.008 * ((i + 1) % 4)), tier);
    if (tier > 0) {
      const a = 0.094,
        h = 0.312;
      fbox(
        out,
        'trim',
        face,
        0.027,
        face.length - 0.032,
        max - 0.233,
        max - 0.108,
        -0.012,
        a,
        pale,
      );
      fbox(out, 'trim', face, 0.048, face.length - 0.042, 0.605, 0.605 + h, -0.012, 0.061, pale);
    }
  }
  // The church and donjon share a wall under the western roof verge.
  const west = F(northJoin, southJoin);
  faceAt(
    out,
    'lime',
    west,
    [
      [0, church.plinth, 0],
      [west.length, church.plinth, 0],
      [west.length, max, 0],
      [0, max, 0],
    ],
    white,
  );
  tri(
    out,
    'lime',
    P(northJoin[0], max, northJoin[1]),
    P(southJoin[0], max, southJoin[1]),
    P((northJoin[0] + southJoin[0]) / 2, church.ridge, church.naveWest),
    pale,
  );
  const hip = [0.18, church.ridge, -9.846];
  const ridge = [(northJoin[0] + southJoin[0]) * 0.5, church.ridge, church.naveWest + 0.12];
  const o = [eastSouth, ...choir].map(([u, v]) => [
    u + (u > 0 ? 0.179 : -0.181),
    max - 0.108,
    v - 0.178,
  ]);
  const a = [southJoin[0] - 0.209, max - 0.108, church.naveWest + 0.13];
  const b = [northJoin[0] + 0.19, max - 0.108, church.naveWest + 0.13];
  roofPanel(out, [a, o[0], hip, ridge], tile);
  roofPanel(out, [o.at(-1), b, ridge, hip], tint(tile, -0.039));
  for (let i = 1; i < o.length; i++)
    roofPanel(out, [o[i - 1], o[i], hip], tint(tile, (((i * 7) % 9) - 4) * 0.009));
  if (tier > 0) {
    beam(out, 'tile', P(...ridge), P(...hip), 0.126, 0.118, darkTile);
    for (const [i, q] of o.entries()) {
      if (i > 0 && i < o.length - 1 && tier < 2) continue;
      beam(out, 'tile', P(...q), P(...hip), 0.092, 0.092, tint(tile, -0.053));
    }
  }
}

function porch(out, p, tier) {
  const lo = p.v - p.width * 0.5,
    hi = p.v + p.width * 0.5,
    f = F([p.out, hi], [p.out, lo]);
  const sideA = southU(lo) + 0.09,
    sideB = southU(hi) + 0.08;
  const a = [p.out, lo],
    b = [p.out, hi];
  const slot = 'lime',
    start = p.base,
    center = f.length * 0.5;
  archWall(
    out,
    f,
    [
      {
        x: center,
        width: p.half * 2,
        start,
        spring: p.arch,
        rise: p.half,
        depth: 1.31,
        panel: null,
      },
    ],
    start,
    p.eave + (p.upper ? 0.09 : 0.26),
    white,
    tier,
  );
  for (const [near, far, reverse] of [
    [a, [sideA, lo], false],
    [b, [sideB, hi], true],
  ]) {
    const points = [
      [near[0], start, near[1]],
      [far[0], start, far[1]],
      [far[0], p.ridge, far[1]],
      [near[0], p.eave + 0.133, near[1]],
    ];
    if (reverse) points.reverse();
    quad(out, slot, points, tint(white, -0.017));
    const pier = reverse ? [near[1] - 0.056, near[1] + 0.044] : [near[1] - 0.041, near[1] + 0.058];
    box(
      out,
      'stone',
      near[0] - 0.014,
      far[0] + 0.055,
      ...pier,
      church.foundation,
      start,
      limestone,
    );
  }
  const thresholdReach = p.upper ? 0.453 : 0.911;
  box(out, 'stone', p.out - 0.027, Math.max(sideA, sideB), lo, hi, start - 0.177, start, limestone);
  const steps = p.upper ? 1 : 3;
  for (let i = 0; i < steps; i++) {
    const u = p.out - (thresholdReach * (i + 1)) / steps;
    const y = start - (p.upper ? 0.134 : 0.109 * (i + 1));
    box(
      out,
      'trim',
      u,
      p.out - 0.011 * (i + 1),
      p.v - p.half - 0.059,
      p.v + p.half + 0.057,
      church.foundation,
      y,
      tint(limestone, -0.015 * i),
    );
  }
  roofPanel(
    out,
    [
      [p.out - 0.184, p.eave + 0.236, lo - 0.119],
      [p.out - 0.183, p.eave + 0.236, hi + 0.131],
      [sideB, p.ridge, hi + 0.131],
      [sideA, p.ridge, lo - 0.119],
    ],
    tile,
  );
  const inner = F([southU(hi) - 0.034, hi], [southU(lo) - 0.034, lo]);
  opening(
    out,
    inner,
    center,
    start + 0.017,
    Math.min(p.half * 1.56, 1.855),
    p.arch + p.half - start - 0.416,
    {
      head: 'round',
      d: 0.011,
      glassSlot: 'wood',
      glass: dark,
      frameSlot: 'wood',
      frame: wood,
      frameWidth: tier > 0 ? 0.098 : 0,
      sill: false,
    },
  );
  if (p.upper) {
    const upper = -5.838;
    const ls = lo + 0.13,
      hs = hi - 0.091;
    const ridge = 6.455;
    box(
      out,
      'lime',
      upper,
      Math.max(sideA, sideB) + 0.048,
      ls,
      hs,
      p.eave + 0.054,
      p.ridge - 0.647,
      white,
    );
    roofPanel(
      out,
      [
        [upper - 0.145, p.ridge - 0.596, ls - 0.113],
        [upper - 0.147, p.ridge - 0.596, hs + 0.122],
        [sideB + 0.034, ridge, hs + 0.149],
        [sideA + 0.043, ridge, ls - 0.141],
      ],
      tint(tile, -0.029),
    );
    const upperFront = F([upper, hs], [upper, ls]);
    opening(out, upperFront, upperFront.length * 0.5, p.eave + 0.798, 0.436, 0.48, {
      head: 'round',
      glassSlot: 'wood',
      glass: dark,
      frameWidth: 0,
      sill: false,
    });
  }
}

function pierCanopy(out, tier) {
  const { v, width, out: outer, lowRoof, tallRoof } = cappedPier;
  const lo = v - width * 0.5,
    hi = v + width * 0.5;
  const inner = southU(v) + 0.119;
  box(out, 'lime', inner - 0.731, inner, lo, hi, church.foundation, tallRoof - 0.461, pale);
  box(out, 'lime', outer, inner - 0.578, lo, hi, church.foundation, lowRoof - 0.22, white);
  for (const [x, y, l, r] of [
    [outer, lowRoof, lo - 0.16, hi + 0.141],
    [inner - 0.728, tallRoof, lo + 0.085, hi - 0.073],
  ]) {
    roofPanel(
      out,
      [
        [x - 0.136, y - 0.142, l],
        [x - 0.136, y - 0.142, r],
        [x + 0.582, y + 0.268, r],
        [x + 0.582, y + 0.268, l],
      ],
      tint(tile, -0.017),
    );
  }
  if (tier > 0) {
    const face = F([outer, hi], [outer, lo]);
    fbox(out, 'trim', face, 0.376, face.length - 0.368, 0.94, 1.727, -0.011, 0.045, limestone);
    fbox(out, 'wood', face, 0.438, face.length - 0.421, 0.996, 1.67, 0.038, 0.063, pale);
  }
}

function keepRoof(out, tier) {
  const broad = bounds(-4.81, 5.178, 6.89, 15.941);
  const shoulder = bounds(-3.932, 4.315, 7.438, 15.221);
  const peak = [0.15, keep.peak, 11.36];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4,
      a = broad[i],
      b = broad[j],
      c = shoulder[j],
      d = shoulder[i];
    roofPanel(
      out,
      [
        [a[0], keep.eave, a[1]],
        [b[0], keep.eave, b[1]],
        [c[0], keep.skirtHeight, c[1]],
        [d[0], keep.skirtHeight, d[1]],
      ],
      tint(tile, (i - 1) * 0.013),
    );
    roofPanel(
      out,
      [[d[0], keep.roofFoot, d[1]], [c[0], keep.roofFoot, c[1]], peak],
      tint(darkTile, (i - 1) * 0.018),
    );
    if (tier > 0)
      beam(
        out,
        'tile',
        P(d[0], keep.roofFoot, d[1]),
        P(...peak),
        0.116,
        0.108,
        tint(darkTile, -0.043),
      );
  }
  prism(out, 'wood', broad, keep.eave - 0.119, keep.eave, wood, { top: false, bottom: true });
  prism(out, 'lime', shoulder, keep.skirtHeight - 0.036, keep.roofFoot, pale, { top: false });
  if (tier > 0)
    beam(out, 'wood', P(...peak), P(peak[0], peak[1] + 0.47, peak[2]), 0.031, 0.031, dark);
}

function tower(out, tier) {
  prism(out, 'stone', keep.ring, church.foundation, keep.shaft, limestone, { top: false });
  const gallery = bounds(-4.535, 4.87, 7.12, 15.693);
  prism(out, 'wood', gallery, keep.shaft - 0.087, keep.deck, wood, { bottom: true });
  for (let i = 0; i < gallery.length; i++) {
    const G = F(gallery[i], gallery[(i + 1) % gallery.length]),
      n = [3, 5, 6, 7][tier];
    fbox(
      out,
      'wood',
      G,
      -0.015,
      G.length + 0.018,
      keep.deck - 0.048,
      keep.rail,
      -0.081,
      0.026,
      wood,
    );
    fbox(
      out,
      'wood',
      G,
      -0.026,
      G.length + 0.022,
      keep.rail - 0.079,
      keep.rail + 0.016,
      -0.106,
      0.056,
      dark,
    );
    fbox(
      out,
      'wood',
      G,
      -0.024,
      G.length + 0.016,
      keep.eave - 0.251,
      keep.eave - 0.097,
      -0.11,
      0.057,
      wood,
    );
    for (let k = 0; k <= n; k++) {
      const x = 0.08 + ((G.length - 0.16) * k) / n;
      beam(
        out,
        'wood',
        G.P(x, keep.deck - 0.028, -0.043),
        G.P(x, keep.eave - 0.134, -0.045),
        0.152,
        0.146,
        dark,
      );
      if (tier > 0 && k > 0) {
        beam(
          out,
          'wood',
          G.P(x - 0.31, keep.rail + 0.091, -0.055),
          G.P(x - 0.038, keep.eave - 0.203, -0.052),
          0.092,
          0.109,
          dark,
        );
        beam(
          out,
          'wood',
          G.P(x, keep.deck - 0.224, -0.037),
          G.P(x, keep.shaft - 0.774, -0.583),
          0.128,
          0.141,
          dark,
        );
      }
    }
    if (tier > 0) {
      const n = [0, 19, 27, 34][tier];
      for (let k = 1; k < n; k++) {
        const x = (G.length * k) / n;
        fbox(
          out,
          'wood',
          G,
          x - 0.062,
          x + 0.084,
          keep.deck - 0.097 + ((k * 11) % 15) * 0.008,
          keep.rail - 0.018,
          0.014,
          0.039,
          tint(wood, (((k * 7) % 11) - 5) * 0.011),
        );
      }
    }
    const K = F(keep.ring[i], keep.ring[(i + 1) % gallery.length]);
    if (tier > 0) {
      for (const [x, y] of [
        [K.length * 0.439, 8.29 + (i % 2) * 0.93],
        [K.length * 0.592, 12.06 - (i % 2) * 0.319],
      ])
        opening(out, K, x, y, 0.216, 0.632, {
          head: 'round',
          d: 0.021,
          glassSlot: 'wood',
          glass: dark,
          frameSlot: 'stone',
          frame: gray,
          frameWidth: tier > 1 ? 0.061 : 0,
          sill: false,
        });
    }
  }
  keepRoof(out, tier);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  naveAndChoir(out, tier);
  for (const p of porches) porch(out, p, tier);
  pierCanopy(out, tier);
  tower(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
