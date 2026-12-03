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
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  mortar: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  lintel: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  oak: { slot: 'trim', graph: 'wood_plain', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.68 },
};
const {
  axis,
  front,
  shape: { keep, porch },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const trim = rgb('b5a68c'),
  light = rgb('c0b39c'),
  stone = rgb('a8977f'),
  darkStone = rgb('8e816e'),
  mortar = rgb('c2b39b'),
  tile = rgb('8c5945'),
  tileDark = rgb('715044'),
  wood = rgb('584838'),
  iron = rgb('52473e'),
  dark = rgb('45413b');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const ex = (out, slot, r, a, b, c, o) => extrude(out, slot, outwardRing(r.map(X)), a, b, c, o);
const box = (out, slot, l, r, b, f, y0, y1, c, o) =>
  ex(
    out,
    slot,
    [
      [l, b],
      [r, b],
      [r, f],
      [l, f],
    ],
    y0,
    y1,
    c,
    o,
  );
const surface = (out, slot, points, col) => quad4(out, slot, ...points.map((p) => P(...p)), col);
const tileFace = (out, p, c) => {
  const q = p.map((a) => P(...a));
  if (
    q.reduce((n, a, i) => {
      const b = q[(i + 1) % q.length];
      return n + a[0] * b[2] - a[2] * b[0];
    }, 0) > 0
  )
    q.reverse();
  if (q.length === 3) tri(out, 'tile', ...q, c);
  else quad4(out, 'tile', ...q, c);
};

function keepWalls(out, tier) {
  const { ring, base, plinth, eave } = keep;
  ex(out, 'stone', ring, base, plinth, darkStone);
  const tiers = [
    [plinth - 0.019, 7.698, stone],
    [7.698, 11.829, tint(stone, -0.027)],
    [11.829, eave - 0.117, tint(stone, 0.016)],
  ];
  for (const [a, b, c] of tiers) ex(out, 'stone', ring, a, b, c, { top: false });
  ex(out, 'mortar', ring, eave - 0.129, eave, mortar);
  const frames = ring.map((p, i) => F(p, ring[(i + 1) % ring.length]));
  if (tier > 0) {
    for (const [i, f] of frames.entries()) {
      stoneChanges(out, f, i, tier);
      const patches = [
        [
          { u: 0.528, y: 6.437, w: 0.164, h: 0.735 },
          { u: 0.389, y: 11.204, w: 0.142, h: 0.727 },
          { u: 0.619, y: 14.455, w: 0.221, h: 0.795 },
        ],
        [
          { u: 0.305, y: 4.606, w: 0.138, h: 0.552 },
          { u: 0.558, y: 10.774, w: 0.162, h: 0.629 },
          { u: 0.583, y: 14.01, w: 0.163, h: 0.727 },
        ],
        [
          { u: 0.452, y: 6.883, w: 0.146, h: 0.675 },
          { u: 0.538, y: 12.129, w: 0.151, h: 0.679 },
          { u: 0.421, y: 14.694, w: 0.169, h: 0.808 },
        ],
        [
          { u: 0.483, y: 4.222, w: 0.158, h: 0.543 },
          { u: 0.363, y: 9.771, w: 0.144, h: 0.734 },
          { u: 0.588, y: 14.162, w: 0.158, h: 0.713 },
        ],
      ];
      for (const m of patches[i]) slit(out, f, m, tier);
    }
  }
}

function stoneChanges(out, f, phase, tier) {
  const bands = [
    { y: 4.473, w: 0.768, h: 0.052 },
    { y: 7.711, w: 0.998, h: 0.103 },
    { y: 11.746, w: 0.993, h: 0.125 },
    { y: 15.837, w: 0.957, h: 0.078 },
  ];
  for (const [i, { y, w, h }] of bands.entries()) {
    const n = [0, 7, 13, 18][tier];
    for (let j = 0; j < n; j++) {
      const a = (f.length * w * j) / n + f.length * (1 - w) * 0.5,
        b = a + (f.length * w) / n - 0.021;
      const high = y + h * ((j * 3 + i + phase * 2) % 5) * 0.31;
      const ground = y - h * (0.41 + ((j * 7 + i * 3 + phase) % 7) * 0.15);
      const c = tint(darkStone, (((j + i + phase) % 7) - 3) * 0.022);
      quad4(
        out,
        'stone',
        f.P(a, ground, 0.009),
        f.P(b, y - 0.089, 0.009),
        f.P(b, high, 0.009),
        f.P(a, high + 0.031, 0.009),
        c,
      );
    }
  }
  if (tier > 1) {
    for (const t of [0.03, 0.978]) {
      const x = f.length * t;
      for (let i = 0; i < 6; i++) {
        const y = 0.987 + 0.449 * i,
          w = 0.213 + 0.055 * ((i + phase) % 3),
          c = tint(light, (((i * 5 + phase) % 7) - 3) * 0.022);
        fbox(
          out,
          'lintel',
          f,
          Math.max(0.012, x - w),
          Math.min(f.length - 0.01, x + w),
          y,
          y + 0.374,
          -0.021,
          0.044,
          c,
        );
      }
    }
  }
}

function slit(out, f, { u, y, w, h }, tier) {
  const x = f.length * u;
  opening(out, f, x, y, w, h, {
    head: 'flat',
    glass: dark,
    glassSlot: 'glass',
    frameSlot: 'lintel',
    frame: darkStone,
    frameWidth: tier === 1 ? 0.035 : 0.083,
    frameDepth: 0.051,
    d: 0.041,
    sill: false,
  });
  if (tier > 1)
    fbox(out, 'lintel', f, x - w * 0.56, x + w * 0.56, y - 0.076, y - 0.014, -0.008, 0.068, trim);
}

function hips(out, tier) {
  const { ring, eave, ridge } = keep;
  const p = ring.map(([u, v]) => [
    u + Math.sign(u) * 0.227,
    eave - 0.287,
    v + Math.sign(v) * 0.228,
  ]);
  const n = [0.041, ridge, 0.715],
    s = [0.022, ridge, -0.695];
  tileFace(out, [p[0], p[1], n], tile);
  tileFace(out, [p[1], p[2], s, n], tint(tile, -0.039));
  tileFace(out, [p[2], p[3], s], tint(tile, -0.023));
  tileFace(out, [p[3], p[0], n, s], tile);
  for (const [i, a] of p.entries()) {
    const b = p[(i + 1) % p.length],
      a0 = ring[i],
      b0 = ring[(i + 1) % p.length];
    surface(out, 'oak', [a, b, [b0[0], eave - 0.097, b0[1]], [a0[0], eave - 0.097, a0[1]]], wood);
  }
  if (tier > 0) {
    beam(out, 'tile', P(...n), P(...s), 0.167, 0.171, tileDark);
    for (const p0 of [n, s]) {
      const q = [p0[0], p0[1] + 0.264, p0[2]];
      beam(out, 'metal', P(...p0), P(...q), 0.058, 0.047, iron);
    }
    if (tier > 1)
      for (const [i, p0] of p.entries())
        beam(out, 'tile', P(...p0), P(...(i < 2 ? n : s)), 0.087, 0.082, tint(tileDark, 0.035));
  }
}

function coveredDoor(out, tier) {
  const { center: c, width, w = width * 0.5, v, reach, base, sideWall, low, high } = porch;
  const [l, r, b, f] = [c - w, c + w, v - 0.035, v + reach];
  for (const [a, d] of [
    [l, l + sideWall],
    [r - sideWall, r],
  ]) {
    box(out, 'stone', a, d, b, f, keep.base, low - 0.164, stone);
    const eave = [
      [a, low - 0.167, f],
      [d, low - 0.167, f],
      [d, high - 0.167, b],
      [a, high - 0.167, b],
    ];
    surface(out, 'oak', eave, wood);
    const q = [
      [a, low - 0.186, f],
      [a, high - 0.157, b],
      [a, low - 0.187, b],
    ].map((x) => P(...x));
    const t = [
      [d, low - 0.186, f],
      [d, low - 0.187, b],
      [d, high - 0.157, b],
    ].map((x) => P(...x));
    tri(out, 'stone', ...q, stone);
    tri(out, 'stone', ...t, stone);
  }
  const top = [
    [l - 0.164, low, f + 0.123],
    [r + 0.158, low, f + 0.123],
    [r + 0.158, high, b - 0.069],
    [l - 0.164, high, b - 0.069],
  ];
  tileFace(out, top, tile);
  surface(
    out,
    'oak',
    top.map(([u, y, v]) => [u, y - 0.072, v]),
    wood,
  );
  beam(
    out,
    'oak',
    P(l + 0.197, low - 0.146, f - 0.017),
    P(r - 0.197, low - 0.146, f - 0.017),
    0.146,
    0.175,
    wood,
  );
  box(out, 'lintel', l + 0.013, r - 0.013, b + 0.005, f - 0.052, keep.base, base, trim);
  const front = F(keep.ring[0], keep.ring[1]);
  const u = keep.ring[0][0] - c;
  opening(out, front, u, base + 0.029, 1.897, 2.241, {
    head: 'round',
    glass: dark,
    glassSlot: 'oak',
    frame: darkStone,
    frameSlot: 'lintel',
    frameDepth: 0.162,
    frameWidth: 0.206,
    sill: false,
    mullions: tier > 1 ? 2 : 0,
    mullionColor: wood,
  });
  const mid = 4.021;
  opening(out, front, u, mid, 0.97, 1.021, {
    head: 'pointed',
    rise: 0.268,
    glass: wood,
    glassSlot: 'oak',
    frame: trim,
    frameSlot: 'lintel',
    frameWidth: 0.131,
    frameDepth: 0.114,
    sill: false,
  });
  if (tier > 1) {
    const crest = [
      [u - 0.271, mid + 0.182],
      [u + 0.267, mid + 0.185],
      [u + 0.212, mid + 0.453],
      [u, mid + 0.516],
      [u - 0.222, mid + 0.454],
    ];
    fan(
      out,
      'lintel',
      crest.map(([a, b]) => front.P(a, b, 0.134)),
      tint(trim, -0.031),
    );
    fbox(
      out,
      'lintel',
      front,
      u - 0.453,
      u + 0.453,
      mid - 0.037,
      mid + 0.035,
      -0.014,
      0.146,
      light,
    );
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  keepWalls(out, tier);
  hips(out, tier);
  coveredDoor(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
