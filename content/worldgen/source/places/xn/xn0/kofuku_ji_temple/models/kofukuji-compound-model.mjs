import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  lacquer: { slot: 'trim', graph: 'wood_vertical', roughness: 0.88 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.76 },
};
const C = {
  timber: rgb('584a43'),
  trim: rgb('756052'),
  red: rgb('ae5239'),
  deepRed: rgb('854b3a'),
  clay: rgb('bcaf9b'),
  plaster: rgb('dcd3bf'),
  green: rgb('54674d'),
  stone: rgb('a29b8b'),
  tile: rgb('66666c'),
  ridge: rgb('777777'),
  bronze: rgb('7d795f'),
  gold: rgb('c7a55e'),
};
const xz = ([x, , z]) => [x, z];
const lerp = (a, b, t) => a + (b - a) * t;
const faces = (ring) => outwardRing(ring).map((p, i, a) => wallFace(p, a[(i + 1) % a.length]));
const box = (out, slot, F, w, d, h0, h1, color) => fbox(out, slot, F, -w, w, h0, h1, -d, d, color);
const ring = (F, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => xz(F.P(u, 0, v)));

function eaves(out, F, w, d, base, rise, detail, { ridge = 0.062, turn = 0.54, octagon } = {}) {
  const verts = octagon
    ? outwardRing(octagon).map((p) => {
        const dx = p[0] - F.origin[0],
          dz = p[1] - F.origin[1];
        return [dx * F.along[0] + dz * F.along[1], dx * F.normal[0] + dz * F.normal[1]];
      })
    : [
        [-w, d],
        [w, d],
        [w, -d],
        [-w, -d],
      ];
  const stations = detail === 0 ? [0, 1] : detail === 1 ? [0, 0.53, 1] : [0, 0.255, 0.53, 0.772, 1];
  const runs = detail === 0 ? 1 : detail === 3 ? 5 : 2;
  const loops = stations.map((t) =>
    verts.flatMap(([u, v], i) => {
      const [s, q] = verts[(i + 1) % verts.length];
      return Array.from({ length: runs }, (_, j) => {
        const k = j / runs,
          x = lerp(u, s, k),
          z = lerp(v, q, k);
        const curl = turn * Math.pow(Math.abs(2 * k - 1), 3) * (1 - t);
        return F.P(
          x * lerp(1, ridge, t),
          base + rise * Math.pow(t, 1.63) + curl,
          z * lerp(1, 0.012, t),
        );
      });
    }),
  );
  for (let k = 1; k < loops.length; k++) {
    for (let i = 0; i < loops[k].length; i++) {
      const j = (i + 1) % loops[k].length;
      tri(out, 'tile', loops[k - 1][i], loops[k - 1][j], loops[k][j], C.tile);
      tri(out, 'tile', loops[k - 1][i], loops[k][j], loops[k][i], C.tile);
    }
  }
  box(
    out,
    'tile',
    F,
    Math.max(0.13, w * ridge),
    0.118,
    base + rise - 0.03,
    base + rise + 0.12,
    C.ridge,
  );
  if (!detail) return;
  const edge = loops[0],
    under = F.P(0, base - 0.17, 0);
  for (let i = 0; i < edge.length; i++) {
    const [x, y, z] = edge[i],
      [u, v, w] = edge[(i + 1) % edge.length];
    quad4(out, 'tile', [x, y, z], [x, y - 0.142, z], [u, v - 0.142, w], [u, v, w], C.ridge);
    tri(out, 'timber', under, [u, v - 0.14, w], [x, y - 0.14, z], C.timber);
  }
  if (detail < 2) return;
  for (const W of faces(octagon ?? ring(F, w, d))) {
    const n = Math.max(2, Math.round(W.length / (detail === 3 ? 0.83 : 3.6)));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n,
        u = t * W.length,
        h = base + turn * 0.9 * Math.pow(Math.abs(2 * t - 1), 3);
      fbox(out, 'lacquer', W, u - 0.072, u + 0.072, h - 0.34, h - 0.15, -0.74, 0.044, C.trim, {
        bottom: true,
      });
    }
  }
}

function woodwork(out, plan, bottom, top, d, style) {
  if (!d) return;
  const red = style === 'vermillion' || style === 'south',
    paint = red ? (style === 'south' ? C.deepRed : C.red) : C.timber;
  const tall = top - bottom;
  for (const W of faces(plan)) {
    if (W.length < 0.5) continue;
    const timber = (a, b, lo, hi, z0, z1) => {
      if (d > 1) fbox(out, 'lacquer', W, a, b, lo, hi, z0, z1, paint);
      else
        quad4(
          out,
          'lacquer',
          W.P(a, lo, z1),
          W.P(b, lo, z1),
          W.P(b, hi, z1),
          W.P(a, hi, z1),
          paint,
        );
    };
    const n = Math.max(1, Math.round(W.length / (d === 1 ? 4.25 : 3.15))),
      span = W.length / n;
    timber(0, W.length, top - 0.36, top - 0.15, -0.06, 0.2);
    timber(0, W.length, bottom + 0.06, bottom + 0.27, -0.04, 0.135);
    if (d >= 2)
      fbox(
        out,
        'lacquer',
        W,
        0,
        W.length,
        bottom + tall * 0.66,
        bottom + tall * 0.66 + 0.14,
        -0.02,
        0.18,
        paint,
      );
    for (let i = 0; i < n; i++) {
      const u = span * (i + 0.5),
        s = i * span;
      const thickness = Math.min(span * 0.125, red ? 0.211 : 0.15);
      timber(s - thickness, s + thickness, bottom, top - 0.07, -0.075, 0.13 + thickness);
      if (d >= 2) {
        const b = thickness * 1.8,
          c = thickness * 2.4;
        if (d === 3)
          fbox(out, 'lacquer', W, s - b, s + b, top - 0.62, top - 0.39, -0.08, 0.34, paint);
        fbox(out, 'lacquer', W, s - c, s + c, top - 0.39, top - 0.19, -0.06, 0.51, paint);
      }
      const gate = i === Math.floor(n / 2) && W.normal[1] > 0.56;
      if (d === 1 && !gate && i % 2 !== 0) continue;
      opening(
        out,
        W,
        u,
        bottom + tall * (gate ? 0.045 : 0.145),
        span * (gate ? 0.69 : 0.62),
        tall * (gate ? 0.62 : 0.54),
        {
          glassSlot: 'timber',
          frameSlot: 'lacquer',
          glass: gate ? C.timber : red ? C.green : C.trim,
          frame: paint,
          frameWidth: d === 3 ? 0.081 : 0,
          frameDepth: 0.1,
          d: 0.032,
          mullions: d === 3 && !gate ? 3 : 0,
          transoms: d === 3 ? 1 : 0,
          sill: false,
        },
      );
    }
  }
}

function stair(out, F, front, w, bottom, h, d) {
  const n = d === 3 ? 7 : d ? 4 : 2,
    r = 1.68 / n;
  for (let i = 0; i < n; i++)
    fbox(
      out,
      'stone',
      F,
      -w,
      w,
      bottom,
      bottom + (h * (i + 1)) / n,
      front - 0.08,
      front + r * (n - i),
      C.stone,
    );
}
function jewel(out, p, base, top, width, d, color = C.bronze) {
  const shape = [
    [base, width, width],
    [lerp(base, top, 0.18), width * 0.76, width * 0.76],
    [lerp(base, top, 0.28), width * 0.38, width * 0.38],
    [lerp(base, top, 0.51), width * 0.63, width * 0.63],
    [lerp(base, top, 0.65), width * 0.53, width * 0.53],
    [lerp(base, top, 0.81), width * 0.23, width * 0.23],
    [top, 0, 0],
  ];
  lathe(out, 'metal', p, d ? shape : [shape[0], shape[3], shape.at(-1)], d >= 2 ? 12 : 6, color);
}

function pagoda(out, p, F, d) {
  const g = p.grade,
    big = p.name === 'five stories',
    top = g + p.height;
  const stairs = big ? 1.12 : 0.695;
  extrude(out, 'stone', p.ring, p.foundation, g + 0.22, C.stone);
  box(out, 'stone', F, p.w * 0.77, p.d * 0.77, g + 0.19, g + stairs, C.stone);
  if (d) stair(out, F, p.d * 0.77, Math.min(2.12, p.w * 0.37), g + 0.21, stairs - 0.2, d);
  const tiers = big
    ? [
        [1.12, 6.62, 4.88, 0.994],
        [7.062, 13.7, 4.53, 0.9],
        [14.03, 20.85, 4.34, 0.813],
        [21.17, 27.61, 4.01, 0.725],
        [27.91, 34.27, 4.57, 0.644],
      ]
    : [
        [0.695, 3.92, 2.38, 1.013],
        [4.18, 7.58, 1.83, 0.86],
        [7.82, 11.01, 2.28, 0.724],
      ];
  for (const [low, roof, rise, scale] of tiers) {
    const w = p.w * scale,
      v = p.d * scale;
    const skin = ring(F, w * (big ? 0.636 : 0.594), v * (big ? 0.621 : 0.6));
    extrude(out, 'lime', skin, g + low, g + roof + 0.14, C.plaster);
    woodwork(out, skin, g + low, g + roof, d, 'pagoda');
    eaves(out, F, w, v, g + roof, rise, d, { turn: scale * (big ? 0.91 : 0.52) });
  }
  const [, base, rise] = tiers.at(-1);
  const baseY = g + base + rise - 0.11,
    rimWidth = big ? 0.85 : 0.35,
    shaft = big ? 0.122 : 0.086,
    rings = d === 0 ? 1 : d === 1 ? 6 : 9;
  lathe(
    out,
    'metal',
    p.center,
    [
      [baseY, rimWidth, rimWidth],
      [baseY + 0.37, rimWidth * 0.62, rimWidth * 0.62],
      [baseY + 0.72, shaft, shaft],
      [top - 0.12, shaft * 0.57, shaft * 0.57],
      [top, 0, 0],
    ],
    d >= 2 ? 12 : 6,
    C.bronze,
  );
  for (let j = 0; j < rings; j++) {
    const h = lerp(baseY + 0.91, top - 0.94, (j + 0.52) / rings),
      r = rimWidth * lerp(0.83, 0.44, j / rings),
      th = big ? 0.084 : 0.044;
    lathe(
      out,
      'metal',
      p.center,
      [
        [h - th, r * 0.75, r * 0.75],
        [h, r, r],
        [h + th, r * 0.72, r * 0.72],
      ],
      d >= 2 ? 12 : 6,
      C.bronze,
      { capTop: false },
    );
  }
}

function templeHall(out, p, F, d) {
  const g = p.grade,
    center = p.name === 'central hall',
    museum = p.name === 'treasure hall';
  const b = g + (center ? 1.52 : 0.81),
    e = g + (center ? 6.97 : museum ? 6.63 : 6.44);
  const sw = p.w * (center ? 0.736 : 0.81),
    sd = p.d * (center ? 0.63 : 0.76),
    body = ring(F, sw, sd);
  extrude(out, 'stone', p.ring, p.foundation, b, C.stone);
  extrude(out, 'lime', body, b - 0.04, e + 0.22, C.plaster);
  woodwork(out, body, b, e, d, center ? 'vermillion' : 'hall');
  if (d) stair(out, F, p.d, Math.min(5.28, p.w * 0.27), g + 0.02, b - g - 0.03, d);
  if (center) {
    const posts = ring(F, p.w * 0.881, p.d * 0.817);
    for (const W of faces(posts)) {
      const n = d === 0 ? 2 : d === 1 ? 4 : W.length > p.d * 1.68 ? 9 : 6;
      for (let i = 0; i <= n; i++) {
        const u = (W.length * i) / n;
        fbox(out, 'lacquer', W, u - 0.188, u + 0.188, b - 0.03, e - 0.068, -0.181, 0.188, C.red);
        if (d >= 2)
          fbox(out, 'lacquer', W, u - 0.29, u + 0.29, e - 0.58, e - 0.18, -0.27, 0.275, C.red, {
            bottom: true,
          });
      }
    }
    eaves(out, F, p.w, p.d, e, 2.75, d, { ridge: 0.78, turn: 0.55 });
    const upper = ring(F, p.w * 0.782, p.d * 0.613),
      upperTop = g + 11.28;
    extrude(out, 'lime', upper, e + 1.19, upperTop + 0.03, C.clay);
    woodwork(out, upper, e + 1.6, upperTop, d, 'vermillion');
    eaves(out, F, p.w * 0.965, p.d * 0.828, upperTop, p.height - 1.04 - 11.28, d, {
      ridge: 0.44,
      turn: 0.88,
    });
    for (const sign of [-1, 1]) {
      const x = p.w * 0.422 * sign,
        k = g + p.height;
      const pts = [
        F.P(x - sign * 0.68, k - 1.11, 0),
        F.P(x, k - 0.59, 0),
        F.P(x + sign * 0.19, k - 0.13, 0),
        F.P(x - sign * 0.23, k, 0),
      ];
      for (let i = 0; i < pts.length - 1; i++)
        beam(out, 'metal', pts[i], pts[i + 1], 0.13, 0.18, C.gold);
    }
  } else
    eaves(out, F, p.w, p.d, e, g + p.height - e, d, {
      ridge: museum ? 0.83 : 0.64,
      turn: museum ? 0.51 : 0.74,
    });
}

function octagonalHall(out, p, F, d) {
  const g = p.grade,
    south = p.name === 'south octagon',
    top = g + p.height,
    b = g + 1.42,
    e = g + (south ? 7.31 : 6.49);
  const shrink = (f) => p.shape.map((pt) => pt.map((v, i) => lerp(p.center[i], v, f)));
  const platform = shrink(0.955),
    skin = shrink(south ? 0.74 : 0.68);
  extrude(out, 'stone', p.ring, p.foundation, g + 0.18, C.stone);
  extrude(out, 'stone', platform, g + 0.16, b, C.stone);
  extrude(out, 'lime', skin, b - 0.017, e + 0.029, C.plaster);
  woodwork(out, skin, b, e, d, south ? 'south' : 'hall');
  if (d) stair(out, F, p.d * 0.84, 1.99, g + 0.18, 1.24, d);
  eaves(out, F, p.w, p.d, e, top - e - 2.51, d, {
    ridge: 0.019,
    turn: south ? 0.67 : 0.56,
    octagon: p.shape,
  });
  jewel(out, p.center, top - 2.56, top, south ? 0.64 : 0.57, d);
}

function build(mesh, d) {
  const out = withFootprintCaps(mesh);
  for (const p of site.buildings) {
    const F = facade(p.center, p.axis);
    if (p.name.endsWith('stories')) pagoda(out, p, F, d);
    else if (p.name.endsWith('octagon')) octagonalHall(out, p, F, d);
    else templeHall(out, p, F, d);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
