import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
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
  brick: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
};

const {
  axis,
  front,
  shape: { church, west, east, entry },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const rect = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const prisma = (out, slot, ring, y0, y1, c, o) =>
  extrude(out, slot, outwardRing(ring.map(X)), y0, y1, c, o);
const box = (out, slot, l, r, b, f, y0, y1, c, o) =>
  prisma(out, slot, rect(l, r, b, f), y0, y1, c, o);
const worldQ = (out, slot, points, color) => quad4(out, slot, ...points.map((q) => P(...q)), color);
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const pale = rgb('c5b69b'),
  lime = rgb('bcb095'),
  plaster = rgb('ccbea2'),
  rubble = rgb('918779');
const brick = rgb('ab7861'),
  burnt = rgb('8b6350'),
  trim = rgb('ae9c83'),
  tile = rgb('93614d'),
  mature = rgb('885f52');
const graySky = rgb('7d705c');
const wood = rgb('4c3b30'),
  dark = rgb('302825'),
  glass = rgb('423e37'),
  iron = rgb('67605a');
const lerp = (a, b, t) => a + (b - a) * t,
  midpoint = (a, b) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
const [nw, sw, se, tip, ne] = church.outline;
const north = (v) => lerp(nw[0], ne[0], (v - nw[1]) / (ne[1] - nw[1]));
const south = (v) => lerp(sw[0], se[0], (v - sw[1]) / (se[1] - sw[1]));
const W = church.westShoulder,
  E = church.eastShoulder,
  yBase = church.base;
const nwJ = [north(W), W],
  swJ = [south(W), W],
  neJ = [north(E), E],
  seJ = [south(E), E];
const nave = [nwJ, swJ, seJ, neJ],
  westRing = [nw, sw, swJ, nwJ],
  eastRing = [neJ, seJ, se, tip, ne];
const faces = (ring) => ring.map((p, i) => F(p, ring[(i + 1) % ring.length]));
const n = (x, width, start, spring, rise, depth, window) => ({
  x,
  width,
  start,
  spring,
  rise,
  depth,
  panel: 'niche',
  ...(window ? { window } : {}),
});
const slim = (out, slot, f, x, y, w, h, d, c, tier) =>
  opening(out, f, x, y, w, h, {
    head: 'round',
    d,
    glassSlot: slot,
    glass: c,
    frameSlot: 'trim',
    frame: trim,
    frameWidth: tier > 1 ? 0.061 : 0,
    sill: false,
  });
const patchStone = (out, face, low, top, j, count, c, slot) => {
  for (let i = 1; i < count; i++) {
    const u = face.length * (0.056 + (0.899 * ((i * 17 + j * 13) % 53)) / 53);
    const y = lerp(low, top, ((i * 21 + j * 31) % 47) / 47);
    const w = 0.11 + (0.34 * ((i * 5) % 19)) / 19,
      h = 0.07 + (0.187 * ((i * 11) % 19)) / 19;
    faceAt(
      out,
      slot,
      face,
      [
        [u, y, 0.006],
        [u + w, y + 0.023, 0.006],
        [u + w * 0.73, y + h, 0.006],
        [u + w * 0.09, y + h * 0.85, 0.006],
      ],
      tint(c, (((i * 17 + j * 13) % 23) - 11) * 0.0059),
    );
  }
};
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

function archWall(out, face, openings, bottom, peak, color, tier, wallSlot = 'lime') {
  let last = 0;
  const panel = (lo, hi, y0, y1) => {
    if (hi - lo > 0.003 && y1 - y0 > 0.003)
      faceAt(
        out,
        wallSlot,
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
      quad4(out, wallSlot, ...rim, tint(color, -0.032));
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
    const n = [3, 4, 10, 14][tier];
    for (let i = 0; i < n; i++) {
      const alpha = Math.PI * (1 - i / n),
        beta = Math.PI * (1 - (i + 1) / n);
      const u = x + r * Math.cos(alpha),
        v = x + r * Math.cos(beta);
      const ya = spring + rise * Math.sin(alpha),
        yb = spring + rise * Math.sin(beta);
      faceAt(
        out,
        wallSlot,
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
        wallSlot,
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
    if (a.panel === 'loop') {
      faceAt(
        out,
        'glass',
        face,
        [
          [lo, start, -depth],
          [hi, start, -depth],
          [hi, peak, -depth],
          [lo, peak, -depth],
        ],
        glass,
      );
    }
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
        wallSlot,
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
  const n = tier > 1 ? 4 : 1;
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

function wallBand(out, slot, f, y0, y1, color, d = 0.003) {
  faceAt(
    out,
    slot,
    f,
    [
      [0, y0, d],
      [f.length, y0, d],
      [f.length, y1, d],
      [0, y1, d],
    ],
    color,
  );
}

function slopeBand(out, slot, f, l, r, y0, y1, d0, d1, color) {
  const p = f.P;
  quad4(out, slot, p(l, y0, d1), p(r, y0, d1), p(r, y1, d0), p(l, y1, d0), color);
}

function buttress(out, f, x, width, y0, peak, run, tier, color, brickCap = false) {
  const a = width * 0.5;
  fbox(out, 'stone', f, x - a, x + a, y0, y0 + 0.669, -0.06, run + 0.075, tint(rubble, 0.018));
  fbox(
    out,
    'lime',
    f,
    x - a * 0.98,
    x + a * 0.98,
    y0 + 0.505,
    peak - 0.502,
    -0.044,
    run * 0.96,
    color,
  );
  if (tier > 0) {
    slopeBand(
      out,
      'tile',
      f,
      x - a - 0.127,
      x + a + 0.132,
      peak - 0.487,
      peak + 0.081,
      -0.029,
      run + 0.09,
      tile,
    );
    fbox(
      out,
      'trim',
      f,
      x - a - 0.095,
      x + a + 0.079,
      peak - 0.635,
      peak - 0.494,
      -0.079,
      run + 0.086,
      tint(trim, 0.025),
    );
  }
  if (brickCap)
    fbox(
      out,
      'brick',
      f,
      x - a * 0.773,
      x + a * 0.774,
      peak - 2.61,
      peak - 0.62,
      run * 0.957,
      run * 0.964,
      brick,
    );
}

function naveWalls(out, tier) {
  const fs = faces(nave),
    eave = church.naveEave,
    start = yBase + 0.561;
  for (const i of [1, 3]) {
    const f = fs[i],
      isNorth = i === 3;
    const portalX = (f.length * (E - (entry.v0 + entry.v1) / 2)) / (E - W);
    const xs = isNorth
      ? [
          n(f.length * 0.142, 3.36, 1.791, 9.461, 1.992, 0.662, {
            width: 0.9,
            y: 1.45,
            height: 4.25,
          }),
          n(f.length * 0.412, 3.316, 2.402, 9.981, 1.769, 0.662, {
            width: 0.77,
            y: 0.919,
            height: 3.989,
          }),
          { ...n(portalX, 2.92, entry.base, 3.97, 1.3, 0.844), panel: 'door' },
          n(f.length * 0.895, 2.163, 2.229, 8.59, 1.441, 0.591, {
            width: 0.61,
            y: 0.93,
            height: 3.15,
          }),
        ]
      : [0.148, 0.39, 0.635, 0.867].map((x, j) =>
          n(
            f.length * x,
            [3.45, 3.43, 3.66, 2.99][j],
            0.13 + j * 0.261,
            9.685 + j * 0.304,
            1.591,
            0.681,
            { width: j === 3 ? 0.8 : 1.018, y: 2.612, height: j === 0 ? 4.19 : 4.75 },
          ),
        );
    archWall(out, f, xs, start, eave - 0.339, lime, tier);
    wallBand(out, 'stone', f, yBase, start + 0.019, rubble);
    fbox(out, 'trim', f, 0, f.length, 12.503, 12.732, -0.066, 0.165, tint(trim, 0.038));
    fbox(
      out,
      'wood',
      f,
      -0.092,
      f.length + 0.09,
      eave - 0.423,
      eave + 0.334,
      -0.073,
      0.224,
      tint(wood, 0.027),
    );
    const xsPier = isNorth
      ? [0.021, 0.258, 0.546, 0.834, 0.987]
      : [0.028, 0.264, 0.512, 0.754, 0.982];
    for (const [j, k] of xsPier.entries()) {
      const x = f.length * k,
        d = j === 0 || j === 4 ? 0.54 : 0.79;
      buttress(out, f, x, 0.786, start, 8.552 + j * 0.107, d, tier, pale);
    }
    if (tier > 0)
      for (const k of tier === 1
        ? [0.107, 0.376, 0.644, 0.917]
        : [0.107, 0.246, 0.376, 0.518, 0.644, 0.777, 0.917])
        slim(out, 'glass', f, f.length * k, 13.064, 0.159, 0.671, 0.018, dark, tier);
    if (tier > 1) {
      patchStone(out, f, 0.426, 0.739, i + 2, 9, rubble, 'stone');
      patchStone(out, f, 12.898, 13.618, i + 8, 13, pale, 'lime');
    }
  }
  for (const i of [0, 2]) wallBand(out, 'lime', fs[i], yBase, eave, lime, -0.027);
}

function roofNave(out, tier) {
  const y = church.naveEave,
    h = church.naveRidge;
  for (const [a, b, sgn] of [
    [nwJ, neJ, -1],
    [swJ, seJ, 1],
  ]) {
    const ridgeU = (v) => (north(v) + south(v)) * 0.5 + 0.055;
    const cp = (t, z, c) => [
      lerp(a[0] + sgn * 0.388, ridgeU(lerp(W, E, t)), z),
      lerp(y, h, z) + c,
      lerp(W, E, t),
    ];
    roofPanel(out, [cp(-0.02, 0, 0), cp(1.03, 0, 0), cp(1.03, 1, 0), cp(-0.02, 1, 0)], tile);
    if (tier > 0)
      for (const [j, patch] of [
        [0.065, 0.156],
        [0.249, 0.326],
        [0.453, 0.587],
        [0.719, 0.822],
        [0.905, 1.012],
      ].entries()) {
        const [a, b] = patch,
          z0 = [0, 0.27, 0.018, 0.329, 0.006][j],
          z1 = [0.52, 0.96, 1, 0.718, 0.961][j];
        roofPanel(
          out,
          [cp(a, z0, 0.026), cp(b, z0, 0.026), cp(b, z1, 0.026), cp(a, z1, 0.026)],
          tint(mature, (j - 2) * 0.015 + sgn * 0.008),
        );
      }
  }
  if (tier > 0) {
    const a = midpoint(nwJ, swJ),
      b = midpoint(neJ, seJ);
    beam(
      out,
      'tile',
      P(a[0], h + 0.029, a[1]),
      P(b[0], h + 0.029, b[1]),
      0.196,
      0.137,
      tint(tile, -0.08),
    );
    const v = 6.269,
      u = (north(v) + south(v)) * 0.5;
    box(out, 'lime', u - 0.307, u + 0.303, v - 0.315, v + 0.279, h - 0.479, h + 0.911, plaster);
    roofPanel(
      out,
      [
        [u - 0.383, h + 0.811, v - 0.375],
        [u + 0.388, h + 0.811, v - 0.375],
        [u + 0.015, h + 1.124, v + 0.333],
      ],
      tint(tile, -0.041),
    );
    roofPanel(
      out,
      [
        [u + 0.388, h + 0.811, v - 0.375],
        [u + 0.393, h + 0.811, v + 0.34],
        [u + 0.015, h + 1.124, v + 0.333],
      ],
      tile,
    );
    roofPanel(
      out,
      [
        [u - 0.389, h + 0.811, v + 0.334],
        [u - 0.383, h + 0.811, v - 0.375],
        [u + 0.015, h + 1.124, v + 0.333],
      ],
      tint(tile, -0.026),
    );
  }
}

function ringScale(ring, ratio) {
  const center = ring.reduce(
    ([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length],
    [0, 0],
  );
  return ring.map(([x, z]) => [lerp(center[0], x, ratio), lerp(center[1], z, ratio)]);
}
function linkedSlope(out, r0, r1, y0, y1, shade) {
  for (let i = 0; i < r0.length; i++) {
    const j = (i + 1) % r0.length,
      A = r0[i],
      B = r0[j],
      C = r1[j],
      D = r1[i];
    roofPanel(
      out,
      [
        [A[0], y0, A[1]],
        [B[0], y0, B[1]],
        [C[0], y1, C[1]],
        [D[0], y1, D[1]],
      ],
      tint(shade, ((i % 5) - 2) * 0.025),
    );
  }
}

function mirroredMedallion(out, f, tier) {
  const x = f.length * 0.51,
    y = 24.183,
    r = 0.665,
    count = tier > 1 ? 24 : 14;
  const ring = (radius, depth) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      return f.P(x + Math.cos(a) * radius, y + Math.sin(a) * radius, depth);
    });
  fan(out, 'trim', ring(r + 0.049, 0.027), tint(trim, -0.117));
  fan(out, 'trim', ring(r, 0.035), tint(plaster, 0.217));
  if (tier > 0)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6,
        s = Math.sin(a),
        c = Math.cos(a);
      beam(
        out,
        'metal',
        f.P(x + s * r * 0.788, y + c * r * 0.788, 0.045),
        f.P(x + s * r * 0.932, y + c * r * 0.932, 0.045),
        0.033,
        0.019,
        iron,
      );
    }
  for (const [a, length] of [
    [-0.781, 0.356],
    [0.724, 0.481],
  ])
    beam(
      out,
      'metal',
      f.P(x, y, 0.052),
      f.P(x + Math.sin(a) * length, y + Math.cos(a) * length, 0.049),
      0.045,
      0.029,
      iron,
    );
}

function westTower(out, tier) {
  for (const [i, f] of faces(westRing).entries()) {
    if (i === 2) {
      wallBand(out, 'lime', f, 10.304, west.wallTop, pale);
      continue;
    }
    const x = f.length;
    const lower = [0.301, 0.706].map((u, j) =>
      n(x * u, x * 0.298, 0.328, 6.657 + j * 0.021, 1.68, 0.897, {
        width: 0.727,
        y: 0.702,
        height: 3.88,
      }),
    );
    archWall(out, f, lower, yBase, west.lowerShoulder, lime, tier, 'lime');
    wallBand(out, 'brick', f, west.lowerShoulder - 0.006, 16.659, brick);
    const upper = (i === 0 ? [0.281, 0.721] : [0.461]).map((u, j) =>
      n(x * u, x * (i === 0 ? 0.284 : 0.531), 17.017, 21.137, 1.784, 0.714, {
        width: i === 0 ? 0.798 : 1.156,
        y: 1.07 + j * 0.25,
        height: 2.974,
      }),
    );
    archWall(out, f, upper, 16.642, west.wallTop, pale, tier, 'lime');
    const u0 = x * 0.12,
      u1 = x * 0.878;
    slopeBand(
      out,
      'tile',
      f,
      u0 - 0.138,
      u1 + 0.136,
      west.lowerShoulder - 0.537,
      west.lowerShoulder + 0.874,
      -0.029,
      0.822,
      tint(tile, 0.01),
    );
    for (const [j, u] of [0.091, 0.477, 0.905].entries()) {
      buttress(
        out,
        f,
        x * u,
        [0.731, 1.381, 0.799][j],
        yBase,
        west.lowerShoulder - 0.245,
        j === 1 ? 1.02 : 0.738,
        tier,
        lime,
        true,
      );
      fbox(
        out,
        'brick',
        f,
        x * u - 0.342,
        x * u + 0.342,
        10.068,
        15.427,
        -0.051,
        0.25,
        tint(brick, (j - 1) * 0.038),
      );
    }
    if (tier > 0 && i === 0) mirroredMedallion(out, f, tier);
    if (tier > 1) {
      patchStone(out, f, 10.696, 15.921, i + 3, 27, burnt, 'brick');
      for (const [l, r, y, h] of [
        [0.012, 0.109, 10.47, 2.26],
        [0.157, 0.281, 10.27, 1.4],
        [0.446, 0.502, 13.17, 2.81],
        [0.713, 0.925, 15.251, 1.018],
        [0.287, 0.465, 12.117, 0.943],
        [0.533, 0.721, 11.841, 1.541],
      ]) {
        faceAt(
          out,
          'lime',
          f,
          [
            [x * l, y, 0.019],
            [x * r, y + h * 0.32, 0.019],
            [x * (r - 0.014), y + h * 0.89, 0.019],
            [x * (l + 0.026), y + h, 0.019],
          ],
          tint(lime, -0.108 + y * 0.004),
        );
      }
      for (const u of [0.161, 0.404, 0.649, 0.825]) {
        fbox(
          out,
          'wood',
          f,
          x * u - 0.087,
          x * u + 0.092,
          west.wallTop - 0.905,
          west.wallTop + 0.133,
          -0.011,
          0.388,
          tint(wood, 0.031),
        );
      }
    }
  }
  const bottom = west.wallTop - 0.084,
    top = west.galleryTop;
  const R = ringScale(westRing, 1.055);
  prisma(out, 'lime', R, bottom, top, plaster, { top: false });
  prisma(out, 'wood', R, bottom - 0.031, bottom + 0.113, dark, { top: false, bottom: true });
  for (const [i, f] of faces(R).entries()) {
    const x = f.length,
      k = i % 2 === 0 ? 5 : 4;
    fbox(out, 'wood', f, -0.051, x + 0.052, bottom - 0.109, bottom + 0.173, -0.067, 0.192, wood);
    fbox(out, 'wood', f, -0.051, x + 0.052, top - 0.278, top + 0.048, -0.085, 0.257, dark);
    for (let j = 0; j <= k; j++) {
      const u = (x * j) / k,
        w = 0.118;
      fbox(out, 'wood', f, u - w, u + w, bottom, top - 0.081, 0.001, 0.137, wood);
      if (tier > 1 && j < k)
        beam(
          out,
          'wood',
          f.P(u + 0.17, bottom + 0.208, 0.092),
          f.P(u + 0.72, top - 0.278, 0.119),
          0.114,
          0.091,
          wood,
        );
    }
  }
  const eave = ringScale(westRing, 1.109),
    shoulder = ringScale(westRing, 0.833),
    neck = ringScale(westRing, 0.48),
    spike = ringScale(westRing, 0.041);
  prisma(out, 'wood', eave, top - 0.051, top + 0.029, dark);
  linkedSlope(out, eave, shoulder, top, top + 1.468, tile);
  linkedSlope(out, shoulder, neck, top + 1.468, top + 4.823, tile);
  linkedSlope(out, neck, spike, top + 4.823, west.crown, mature);
  prisma(out, 'metal', spike, west.crown - 0.028, west.crown + 0.173, iron);
  if (tier > 0) {
    const [u, v] = midpoint(westRing[0], westRing[2]);
    beam(
      out,
      'metal',
      P(u, west.crown + 0.131, v),
      P(u, west.crown + 1.213, v),
      0.076,
      0.076,
      iron,
    );
  }
}

function eastTower(out, tier) {
  for (const [i, f] of faces(eastRing).entries()) {
    if (i === 0) {
      wallBand(out, 'lime', f, 12.133, east.wallTop, pale);
      continue;
    }
    const len = f.length;
    const arr = i === 1 || i === 4 ? [0.244, 0.708] : [0.5];
    const ws = arr.map((x, j) =>
      n(
        len * x,
        len * (arr.length > 1 ? 0.327 : 0.636),
        0.465,
        21.764 + (i % 2) * 0.376,
        1.521,
        0.714,
        { width: 0.693 + (j % 2) * 0.063, y: 4.385 + (i % 2) * 0.6, height: 5.568 },
      ),
    );
    archWall(out, f, ws, yBase, east.wallTop, lime, tier, 'lime');
    for (const [j, k] of (arr.length > 1 ? [0.028, 0.471, 0.943] : [0.061, 0.939]).entries()) {
      const u = len * k;
      buttress(out, f, u, 0.982, yBase, 10.874 + (j % 2) * 0.442, 0.804, tier, pale);
      fbox(
        out,
        'lime',
        f,
        u - 0.318,
        u + 0.326,
        10.382,
        20.728 + (j % 2) * 0.53,
        -0.064,
        0.317,
        tint(lime, (j - 1) * 0.021),
      );
    }
    if (tier > 0) {
      fbox(out, 'trim', f, -0.013, len + 0.025, 25.12, 25.402, -0.04, 0.16, tint(trim, 0.02));
      for (const k of tier === 1 ? [0.24, 0.618] : [0.24, 0.618, 0.815])
        slim(out, 'glass', f, len * k, 26.056, 0.235, 0.535, 0.019, dark, tier);
    }
  }
  const R = ringScale(eastRing, 1.075),
    S = ringScale(eastRing, 0.791),
    T = ringScale(eastRing, 0.69),
    U = ringScale(eastRing, 0.056);
  prisma(out, 'wood', R, east.wallTop - 0.099, east.wallTop + 0.092, wood, { top: false });
  linkedSlope(out, R, S, east.wallTop + 0.057, east.shoulder, mature);
  linkedSlope(out, S, T, east.shoulder, east.shoulder + 0.142, mature);
  prisma(out, 'wood', T, east.shoulder - 0.034, east.shoulder + 0.193, wood, { top: false });
  linkedSlope(out, T, U, east.shoulder + 0.142, east.crown, tile);
  prisma(out, 'metal', U, east.crown - 0.025, east.crown + 0.171, iron);
}

function entryCanopy(out, tier) {
  const { v0, v1, base, eave, ridge, projection } = entry,
    c = (v0 + v1) * 0.5;
  const topU = north(c) + 0.166,
    lowU = north(c) - projection;
  const q = [
    [lowU, v0],
    [topU, v0],
    [topU, v1],
    [lowU, v1],
  ];
  const [a, , , d] = faces(q);
  for (const f of [a, d])
    if (f.length > 1.7)
      fbox(out, 'stone', f, 0.064, f.length - 0.064, yBase, base, -0.025, 0.085, rubble);
  prisma(out, 'stone', q, yBase, base, trim);
  fbox(out, 'lime', d, 0, 0.42, base, eave, -0.059, 0.22, plaster);
  fbox(out, 'lime', d, d.length - 0.438, d.length, base, eave, -0.052, 0.216, plaster);
  fbox(out, 'wood', d, -0.044, d.length + 0.044, eave - 0.304, eave + 0.036, -0.073, 0.229, wood);
  const r0 = topU + 0.156,
    r1 = lowU - 0.316,
    ext = 0.385;
  roofPanel(
    out,
    [
      [r1, eave + 0.126, v0 - ext],
      [r0, ridge, v0 - ext],
      [r0, ridge, v1 + ext],
      [r1, eave + 0.126, v1 + ext],
    ],
    tile,
  );
  if (tier > 0) {
    for (const s of [v0 - 0.011, v1 + 0.026]) {
      const a = P(r1, eave + 0.097, s),
        b = P(r0, ridge - 0.025, s);
      beam(out, 'wood', a, b, 0.133, 0.102, wood);
    }
    if (tier > 1) {
      const center = d.length * 0.5;
      for (const x of [-0.91, -0.608, -0.306, 0, 0.306, 0.61, 0.91])
        fbox(
          out,
          'wood',
          d,
          center + x - 0.057,
          center + x + 0.059,
          3.785 + Math.abs(x) * 0.131,
          4.53,
          -0.617,
          -0.532,
          wood,
        );
      fbox(out, 'wood', d, center - 1.046, center + 1.047, 4.118, 4.221, -0.615, -0.483, dark);
    }
    for (const f of [0.327, 0.67]) {
      const u = d.length * f;
      slim(out, 'glass', d, u, eave + 0.062, 0.19, 0.228, -0.048, wood, tier);
    }
  }
}

function skyline(sink) {
  const out = withFootprintCaps(sink);
  prisma(out, 'lime', nave, yBase, church.naveEave, lime, { top: false });
  prisma(out, 'lime', westRing, yBase, west.lowerShoulder, lime, { top: false });
  prisma(out, 'brick', westRing, west.lowerShoulder - 0.057, 16.731, brick, { top: false });
  prisma(out, 'lime', westRing, 16.678, west.wallTop, pale, { top: false });
  prisma(out, 'lime', eastRing, yBase, east.wallTop, lime, { top: false });
  roofNave(out, 0);
  for (const i of [1, 3]) {
    const f = faces(nave)[i];
    for (const j of [0.145, 0.391, 0.643, 0.869]) {
      const x = f.length * j;
      slim(out, 'glass', f, x, 2.7, 1.021, 5.303, 0.024, tint(graySky, 0.025), 0);
    }
    for (const j of [0.031, 0.267, 0.521, 0.757, 0.982]) {
      if (i === 3 && j === 0.757) continue;
      const x = f.length * j;
      fbox(out, 'lime', f, x - 0.408, x + 0.408, yBase, 8.67, -0.048, 0.703, pale);
    }
  }
  const R = ringScale(westRing, 1.055);
  const bottom = west.wallTop - 0.084,
    top = west.galleryTop;
  prisma(out, 'lime', R, bottom, top, plaster, { top: false });
  prisma(out, 'wood', R, bottom - 0.031, bottom + 0.113, dark, { top: false, bottom: true });
  for (const [i, f] of faces(R).entries()) {
    wallBand(out, 'wood', f, bottom, bottom + 0.179, wood, 0.059);
    wallBand(out, 'wood', f, top - 0.285, top, wood, 0.059);
    for (const x of [0.05, 0.267, 0.518, 0.752, 0.95]) {
      const k = f.length * x;
      faceAt(
        out,
        'wood',
        f,
        [
          [k - 0.097, bottom, 0.058],
          [k + 0.097, bottom, 0.058],
          [k + 0.097, top, 0.058],
          [k - 0.097, top, 0.058],
        ],
        wood,
      );
    }
    const q = faces(westRing)[i];
    if (i === 0) mirroredMedallion(out, q, 0);
    for (const g of [0.29, 0.706]) {
      slim(out, 'glass', q, q.length * g, 17.012, 1.201, 3.592, 0.021, tint(graySky, 0.017), 0);
      if (i !== 2)
        fbox(
          out,
          'lime',
          q,
          q.length * g - 0.31,
          q.length * g + 0.3,
          yBase,
          9.25,
          -0.048,
          0.703,
          pale,
        );
    }
  }
  const w0 = ringScale(westRing, 1.109),
    w1 = ringScale(westRing, 0.833),
    w2 = ringScale(westRing, 0.48),
    w3 = ringScale(westRing, 0.041);
  linkedSlope(out, w0, w1, top, top + 1.468, tile);
  linkedSlope(out, w1, w2, top + 1.468, top + 4.823, tile);
  linkedSlope(out, w2, w3, top + 4.823, west.crown, mature);
  prisma(out, 'metal', w3, west.crown - 0.027, west.crown + 0.14, iron);
  const e0 = ringScale(eastRing, 1.075),
    e1 = ringScale(eastRing, 0.791),
    e2 = ringScale(eastRing, 0.69),
    e3 = ringScale(eastRing, 0.056);
  linkedSlope(out, e0, e1, east.wallTop + 0.057, east.shoulder, mature);
  linkedSlope(out, e1, e2, east.shoulder, east.shoulder + 0.142, mature);
  prisma(out, 'wood', e2, east.shoulder - 0.034, east.shoulder + 0.193, wood, { top: false });
  linkedSlope(out, e2, e3, east.shoulder + 0.142, east.crown, tile);
  prisma(out, 'metal', e3, east.crown - 0.025, east.crown + 0.171, iron);
  entryCanopy(out, 0);
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  naveWalls(out, tier);
  roofNave(out, tier);
  westTower(out, tier);
  eastTower(out, tier);
  entryCanopy(out, tier);
}
export const buildSkyline = skyline;
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
