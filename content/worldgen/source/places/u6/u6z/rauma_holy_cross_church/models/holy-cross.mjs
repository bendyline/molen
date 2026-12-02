import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  opening,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  footing: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  shingles: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.95 },
  painted: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  timber: { slot: 'wall', graph: 'wood_painted_lap', roughness: 0.88 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.68, metallic: 0.32 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.43 },
  clock: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.71 },
};

const stone = rgb('9a9388'),
  foundation = rgb('88827a'),
  roof = rgb('66635f');
const white = rgb('d9ded6'),
  timber = rgb('cdd2cb'),
  shade = rgb('4b585e'),
  door = rgb('635749');
const verdigris = rgb('7f9c8b'),
  metal = rgb('485b56'),
  brass = rgb('c6a96c'),
  clock = rgb('30363d');
const east = [0.9898033888448747, 0.14244034341155398],
  south = [-east[1], east[0]];
const at = (u, v) => [east[0] * u + south[0] * v, east[1] * u + south[1] * v];
const point = (u, y, v) => {
  const [x, z] = at(u, v);
  return [x, y, z];
};
const rect = ([w, e, n, s]) => [at(w, n), at(e, n), at(e, s), at(w, s)];
const block = (out, slot, bounds, lo, hi, tint) =>
  extrude(withFootprintCaps(out), slot, rect(bounds), lo, hi, tint);
const tower = [-26.22, -18.26, -11.88, -0.72];
const mid = [(tower[0] + tower[1]) / 2, (tower[2] + tower[3]) / 2];
const facing = (bounds) => {
  const [w, e, n, s] = bounds;
  return [
    facade(
      at((w + e) / 2, n),
      east.map((v) => -v),
    ),
    facade(
      at(e, (n + s) / 2),
      south.map((v) => -v),
    ),
    facade(at((w + e) / 2, s), east),
    facade(at(w, (n + s) / 2), south),
  ];
};

function skirt(out, base, top, low, high, slot, tint) {
  const A = rect(base).map(([x, z]) => [x, low, z]),
    B = rect(top).map(([x, z]) => [x, high, z]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, A[j], A[i], B[i], B[j], tint);
  }
}

function span(out, f, left, right, mid, w, lo, hi, head, depth, slot, tint, lod) {
  // Each arch is an opening in the shaft shell with a masonry return at the jamb and head.
  const d = -depth;
  fbox(out, slot, f, left, mid - w, lo, hi, d, 0, tint);
  fbox(out, slot, f, mid + w, right, lo, hi, d, 0, tint);
  const arc = roundArch(w, [3, 6, 9, 12][lod]);
  for (let i = 0; i < arc.length - 1; i++) {
    const [x, y] = arc[i],
      [u, v] = arc[i + 1];
    const a = mid + x,
      b = mid + u,
      p = head + y,
      q = head + v;
    quad4(out, slot, f.P(a, p), f.P(b, q), f.P(b, hi), f.P(a, hi), tint);
    quad4(out, slot, f.P(b, q, d), f.P(a, p, d), f.P(a, hi, d), f.P(b, hi, d), tint);
    quad4(out, slot, f.P(b, q), f.P(a, p), f.P(a, p, d), f.P(b, q, d), tint);
  }
  for (const sign of [-1, 1]) {
    const u = mid + sign * w;
    const face = [f.P(u, lo), f.P(u, head), f.P(u, head, d), f.P(u, lo, d)];
    if (sign > 0) face.reverse();
    quad4(out, slot, ...face, tint);
  }
}

function belfry(out, bounds, base, cap, upper, lod) {
  const limits = [(bounds[1] - bounds[0]) / 2, (bounds[3] - bounds[2]) / 2];
  const inset = upper ? 0.38 : 0.49,
    low = base + (upper ? 0.32 : 1.13),
    hi = cap - 0.2;
  const matte = upper ? timber : white,
    slot = upper ? 'timber' : 'painted';
  const chambers = facing(bounds);
  block(out, slot, bounds, base, low, matte);
  block(out, slot, bounds, hi, cap, matte);
  const x = (bounds[0] + bounds[1]) / 2,
    z = (bounds[2] + bounds[3]) / 2;
  block(out, 'clock', [x - 0.048, x + 0.048, bounds[2] + 0.65, bounds[3] - 0.65], low, hi, clock);
  block(out, 'clock', [bounds[0] + 0.65, bounds[1] - 0.65, z - 0.048, z + 0.048], low, hi, clock);
  for (const [i, f] of chambers.entries()) {
    const half = limits[i % 2];
    if (upper) span(out, f, -half, half, 0, 0.67, low, hi, hi - 1.17, inset, slot, matte, lod);
    else {
      const spread = half * 0.47;
      span(out, f, -half, 0, -spread, 0.66, low, hi, hi - 1.75, inset, slot, matte, lod);
      span(out, f, 0, half, spread, 0.66, low, hi, hi - 1.75, inset, slot, matte, lod);
    }
    if (lod > 1 && upper) {
      fbox(out, 'clock', f, -0.65, 0.65, low + 0.44, low + 0.53, -0.13, -0.07, metal);
      for (let j = -4; j <= 4; j++)
        fbox(
          out,
          'clock',
          f,
          j * 0.14 - 0.012,
          j * 0.14 + 0.012,
          low,
          low + 0.49,
          -0.123,
          -0.086,
          metal,
        );
    }
  }
}

function dial(out, f, y, r, lod) {
  const sides = [8, 12, 18, 24][lod];
  const p = (t, d, scale) => f.P(r * scale * Math.cos(t), y + r * scale * Math.sin(t), d);
  for (let i = 0; i < sides; i++) {
    const a = (i * Math.PI * 2) / sides,
      b = ((i + 1) * Math.PI * 2) / sides;
    tri(out, 'clock', f.P(0, y, 0.092), p(a, 0.092, 0.94), p(b, 0.092, 0.94), clock);
    quad4(
      out,
      'painted',
      p(a, 0.127, 0.93),
      p(a, 0.127, 1.11),
      p(b, 0.127, 1.11),
      p(b, 0.127, 0.93),
      white,
    );
  }
  if (lod > 0) {
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * Math.PI) / 6;
      quad4(
        out,
        'clock',
        p(a - 0.019, 0.102, 0.81),
        p(a + 0.019, 0.102, 0.81),
        p(a + 0.019, 0.102, 0.9),
        p(a - 0.019, 0.102, 0.9),
        brass,
      );
    }
    for (const [x, h] of [
      [-0.53, 0.33],
      [0.13, 0.68],
    ])
      tri(
        out,
        'clock',
        f.P(-0.052, y, 0.12),
        f.P(0.052, y, 0.12),
        f.P(x * r, y + h * r, 0.12),
        brass,
      );
  }
}

function window(out, f, u, y, w, h, lod, options = {}) {
  opening(out, f, u, y, w, h, {
    head: 'round',
    glass: shade,
    frame: rgb('aba89c'),
    frameSlot: 'painted',
    frameWidth: lod > 0 ? 0.096 : 0,
    frameDepth: 0.071,
    mullions: lod > 1 ? 1 : 0,
    transoms: lod > 1 ? 1 : 0,
    d: 0.026,
    ...options,
  });
}

function bellTower(out, lod) {
  block(out, 'stone', tower, -3.95, 12.36, stone);
  const [w, e, n, s] = tower;
  const expand = (b, d) => [b[0] - d, b[1] + d, b[2] - d, b[3] + d];
  const inFace = facing(tower);
  if (lod > 0) {
    window(out, inFace[3], 0, -2.08, 2.25, 4.1, lod, {
      glassSlot: 'timber',
      glass: door,
      frame: foundation,
      mullions: 0,
      transoms: 0,
    });
    for (const [i, f] of inFace.entries()) {
      if (i !== 1)
        window(out, f, 0, 6.65, 1.96, 1.09, lod, { sill: false, frame: white, d: 0.035 });
      if (i % 2 === 0) window(out, f, 0, 1.45, 1.76, 0.95, lod, { sill: false });
    }
    const f = inFace[3];
    for (let k = 0; k < 3; k++)
      fbox(
        out,
        'footing',
        f,
        -1.23 - k * 0.07,
        1.23 + k * 0.07,
        -2.77,
        -2.02 - 0.24 * k,
        0.1 + 0.23 * k,
        0.35 + 0.23 * k,
        foundation,
      );
    fbox(out, 'painted', f, -0.87, 0.87, 1.93, 2.14, 0.056, 0.121, white);
  }
  block(out, 'painted', expand(tower, 0.14), 12.01, 12.45, white);
  if (lod > 0) block(out, 'painted', expand(tower, 0.3), 12.34, 12.61, white);
  belfry(out, expand(tower, -0.1), 12.53, 19.87, false, lod);
  block(out, 'painted', expand(tower, 0.37), 19.66, 20.02, white);
  if (lod > 0) block(out, 'painted', expand(tower, 0.51), 19.91, 20.15, white);
  const upper = [mid[0] - 2.04, mid[0] + 2.04, mid[1] - 2.3, mid[1] + 2.3];
  skirt(out, expand(tower, 0.53), expand(upper, 0.38), 20.14, 22.01, 'copper', verdigris);
  belfry(out, upper, 21.95, 26.42, true, lod);
  block(out, 'painted', expand(upper, 0.23), 26.3, 26.59, white);
  block(out, 'timber', upper, 26.55, 27.87, timber);
  skirt(out, expand(upper, 0.27), expand(upper, -1.45), 27.86, 29.37, 'copper', verdigris);
  for (const [i, f] of facing(upper).entries()) {
    const y = 27.56,
      r = 0.91,
      steps = lod === 0 ? 4 : 12,
      ring = roundArch(1.16, steps);
    const dialFace = { P: (u, y, d = 0) => f.P(u, y, 0.42 + d) };
    fbox(out, 'painted', f, -1.16, 1.16, 26.53, y, -0.09, 0.42, white);
    for (let j = 0; j < ring.length - 1; j++) {
      const [a, p] = ring[j],
        [b, q] = ring[j + 1];
      const A = f.P(a, y, 0.42),
        B = f.P(b, y, 0.42),
        C = f.P(b, y + q * 0.85, 0.42),
        D = f.P(a, y + p * 0.85, 0.42);
      if (q > 1e-6) tri(out, 'painted', A, B, C, white);
      if (p > 1e-6) tri(out, 'painted', A, C, D, white);
      quad4(
        out,
        'copper',
        f.P(a, y + p * 0.85, 0.58),
        f.P(b, y + q * 0.85, 0.58),
        f.P(b, y + q * 0.85, -0.28),
        f.P(a, y + p * 0.85, -0.28),
        verdigris,
      );
    }
    dial(out, dialFace, y, r, lod);
    if (lod > 1 && i % 2 === 0)
      fbox(out, 'painted', f, -1.7, 1.7, 26.73, 26.85, 0.032, 0.135, white);
  }
  lathe(
    out,
    'copper',
    at(...mid),
    [
      [29.3, 0.42, 0.42],
      [29.78, 0.32, 0.32],
      [29.97, 0.09, 0.09],
      [31.02, 0.074, 0.074],
    ],
    lod === 0 ? 4 : 8,
    metal,
  );
  block(
    out,
    'clock',
    [mid[0] - 0.083, mid[0] + 0.083, mid[1] - 0.81, mid[1] + 0.81],
    30.17,
    30.38,
    metal,
  );
  if (lod > 0)
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * Math.PI) / 4;
      tri(
        out,
        'clock',
        point(mid[0] - 0.03, 30.28, mid[1] - 0.036),
        point(mid[0] + 0.01, 30.39, mid[1] + 0.04),
        point(mid[0], 30.31 + 0.72 * Math.sin(a), mid[1] + 0.88 * Math.cos(a)),
        brass,
      );
    }
}

function wing(out, bounds, y, h, axis, slot = 'stone', tint = stone) {
  const [w, e, n, s] = bounds;
  block(out, slot, bounds, -4.0, y, tint);
  const start = axis === 'east' ? at(w, (n + s) / 2) : at((w + e) / 2, n);
  const end = axis === 'east' ? at(e, (n + s) / 2) : at((w + e) / 2, s);
  gableRoof(out, 'shingles', start, end, axis === 'east' ? s - n : e - w, y, h, roof, {
    overhang: 0.27,
    endSlot: slot,
    endColor: tint,
  });
}

function nave(out, lod) {
  const main = [-18.3, 7.55, -15.56, 5.58],
    chancel = [7.52, 18.28, -11.84, 5.3];
  const southAnnex = [7.63, 15.95, 5.27, 17.09],
    sacristy = [9.38, 14.16, -14.74, -11.43];
  const porch = [-11.7, -5.22, 5.51, 11.13];
  wing(out, main, 8.96, 22.8, 'east');
  wing(out, chancel, 8.25, 19.23, 'east');
  wing(out, southAnnex, 6.9, 15.52, 'south');
  wing(out, sacristy, 5.13, 8.82, 'south');
  wing(out, porch, 4.9, 8.68, 'south');
  const [north, eastEnd, southSide, westEnd] = facing(main);
  if (lod > 0) {
    for (const u of [-8.2, 0.32, 8.83]) window(out, north, u, 0.38, 2.08, 4.91, lod);
    for (const u of [-8.91, 2.95, 9.66]) window(out, southSide, u, 0.28, 1.98, 4.55, lod);
    const southEnd = facing(southAnnex)[2];
    const east = facing(chancel)[1];
    window(out, southEnd, 0, 0.33, 1.62, 4.49, lod);
    window(out, east, -1.02, 0.2, 2.33, 5.68, lod);
    window(out, east, -1.02, 10.43, 1.24, 2.17, lod, { frame: white, sill: false });
    const entry = facing(porch)[2];
    fbox(out, 'painted', entry, -1.45, 1.45, 0.59, 4.31, 0.017, 0.08, white);
    window(out, entry, 0, 0.89, 1.66, 2.78, lod, {
      glassSlot: 'timber',
      glass: door,
      mullions: 0,
      transoms: 0,
      d: 0.104,
      frameDepth: 0.155,
    });
    if (lod > 1) {
      for (const f of [eastEnd, westEnd])
        window(out, f, 0, 13.43, 0.65, 1.22, lod, { sill: false, frame: foundation });
      fbox(out, 'footing', entry, -1.22, 1.22, 0.24, 0.91, 0.0, 0.38, foundation);
    }
  }
}

function build(out, lod) {
  bellTower(out, lod);
  nave(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
