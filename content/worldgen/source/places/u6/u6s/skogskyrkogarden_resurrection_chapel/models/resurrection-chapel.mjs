import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  paving: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.9, metallic: 0.07 },
  bracket: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.9 },
  glass: { slot: 'window', graph: 'window_punched', roughness: 0.83, alphaMode: 'OPAQUE' },
};
const {
  nave: n,
  portal: p,
  porchGrid: g,
  axes: { u, v },
} = site;
const XZ = (x, z) => [x * u[0] + z * v[0], x * u[1] + z * v[1]];
const P = (x, z, y) => {
  const [px, pz] = XZ(x, z);
  return [px, y, pz];
};
const tones = {
  plaster: rgb('c39462'),
  ledge: rgb('b7af93'),
  stone: rgb('bcb9a7'),
  relief: rgb('d9d5be'),
  rough: rgb('aaa89b'),
  paving: rgb('959187'),
  base: rgb('817f74'),
  dark: rgb('323633'),
  copper: rgb('8d9f89'),
  glass: rgb('4b4c41'),
  wood: rgb('b2a388'),
  oriel: rgb('b28b61'),
};
const panes = ['899c84', '94a58f', '889b85', '90a18c'].map(rgb);
const slabs = ['a5a298', 'a29c89', '9b998e', 'a39f92', 'a8a398'].map(rgb);
const center = (p.x0 + p.x1) / 2;
const mainEave = 8.02,
  mainRidge = 9.12,
  portalUnder = 6.24,
  portalEave = 7.3,
  portalCrest = 9.03;
const ring = (x0, x1, z0, z1) => outwardRing([XZ(x0, z0), XZ(x0, z1), XZ(x1, z1), XZ(x1, z0)]);
function box(out, role, x0, x1, z0, z1, y0, y1, c) {
  const r = ring(x0, x1, z0, z1);
  extrude(out, role, r, y0, y1, c, { top: false });
  fan(
    out,
    role,
    r.map(([x, z]) => [x, y1, z]),
    c,
  );
}
const panel = (out, role, F, u0, u1, y0, y1, d, c) =>
  quad4(out, role, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
function grade(x, z) {
  const k = g.steps - 1,
    dx = Math.min(k, Math.max(0, ((x - g.x0) / (g.x1 - g.x0)) * k)),
    dz = Math.min(k, Math.max(0, ((z - g.z0) / (g.z1 - g.z0)) * k));
  const ix = Math.min(k - 1, Math.floor(dx)),
    iz = Math.min(k - 1, Math.floor(dz));
  const y = (i, j) => g.relativeHeights[i * g.steps + j];
  const mix = (a, b, s) => a + (b - a) * s;
  return mix(
    mix(y(iz, ix), y(iz, ix + 1), dx - ix),
    mix(y(iz + 1, ix), y(iz + 1, ix + 1), dx - ix),
    dz - iz,
  );
}
function pavedPorch(out, tier) {
  const nx = [4, 8, 12, 14][tier],
    nz = [3, 5, 8, 9][tier],
    dx = (g.x1 - g.x0) / nx,
    dz = (g.z1 - g.z0) / nz;
  const Pave = (x, z, lift = 0) => P(x, z, grade(x, z) + lift);
  const side = (x, z, a, b) =>
    quad4(out, 'paving', P(x, z, -0.63), P(a, b, -0.63), Pave(a, b), Pave(x, z), tones.base);
  for (let i = 0; i < nx; i++) {
    const x = g.x0 + i * dx,
      a = x + dx;
    side(a, g.z0, x, g.z0);
    for (let j = 0; j < nz; j++) {
      const z = g.z0 + j * dz,
        b = z + dz;
      quad4(out, 'paving', Pave(x, z), Pave(x, b), Pave(a, b), Pave(a, z), tones.paving);
      if (tier > 0)
        quad4(
          out,
          'paving',
          Pave(x + 0.012, z + 0.012, 0.013),
          Pave(x + 0.012, b - 0.012, 0.013),
          Pave(a - 0.012, b - 0.012, 0.013),
          Pave(a - 0.012, z + 0.012, 0.013),
          slabs[(i + 2 * j) % slabs.length],
        );
    }
  }
  for (let j = 0; j < nz; j++) {
    const z = g.z0 + j * dz,
      b = z + dz;
    side(g.x0, z, g.x0, b);
    side(g.x1, b, g.x1, z);
  }
}
function naveRoof(out, tier) {
  const x0 = n.x0 - 0.25,
    x1 = n.x1 + 0.25,
    z0 = n.z0 - 0.29,
    z1 = n.z1 + 0.29,
    zm = (z0 + z1) / 2;
  const a = P(x0, z0, mainEave),
    b = P(x1, z0, mainEave),
    c = P(x1, zm, mainRidge),
    d = P(x0, zm, mainRidge),
    e = P(x0, z1, mainEave),
    f = P(x1, z1, mainEave);
  quad4(out, 'roof', a, d, c, b, tones.copper);
  quad4(out, 'roof', d, e, f, c, panes[1]);
  tri(out, 'plaster', a, e, d, tones.plaster);
  tri(out, 'plaster', f, b, c, tones.plaster);
  box(
    out,
    'stone',
    n.x0 - 0.116,
    n.x1 + 0.116,
    n.z0 - 0.097,
    n.z1 + 0.095,
    7.72,
    8.02,
    tones.ledge,
  );
  beam(out, 'iron', a, b, 0.064, 0.051, tones.dark);
  beam(out, 'iron', f, e, 0.064, 0.051, tones.dark);
  beam(out, 'roof', d, c, 0.086, 0.064, panes[0]);
  if (tier < 2) return;
  const rows = tier === 2 ? 27 : 45;
  for (let i = 1; i < rows; i++) {
    const x = x0 + ((x1 - x0) * i) / rows;
    const ridge = P(x, zm, mainRidge + 0.007);
    beam(out, 'roof', P(x, z0, mainEave + 0.007), ridge, 0.024, 0.029, panes[i % panes.length]);
    beam(
      out,
      'roof',
      ridge,
      P(x, z1, mainEave + 0.007),
      0.024,
      0.029,
      panes[(i + 1) % panes.length],
    );
  }
}
function grille(out, F, u, y, w, h, tier) {
  panel(out, 'iron', F, u - w / 2, u + w / 2, y, y + h, 0.023, tones.dark);
  if (tier === 0) return;
  for (let i = 1; i < 5; i++) {
    const x = u - w / 2 + (w * i) / 5;
    panel(out, 'stone', F, x - 0.016, x + 0.021, y, y + h, 0.034, tones.ledge);
  }
  panel(out, 'stone', F, u - w / 2, u + w / 2, y + h * 0.48, y + h * 0.53, 0.035, tones.ledge);
}
function northDoor(out, tier) {
  const z = n.z0 + 0.006;
  const F = facade(
    XZ(center, z),
    u.map((a) => -a),
  );
  const floor = grade(center, z),
    h = 3.85;
  fbox(out, 'stone', F, -1.55, 1.55, floor - 0.028, h + 0.289, -0.013, 0.092, tones.rough);
  fbox(out, 'iron', F, -1.28, 1.28, floor + 0.014, h + 0.01, 0.09, 0.127, tones.dark);
  fbox(out, 'paving', F, -1.46, 1.46, floor - 0.021, floor + 0.075, 0.1, 0.235, tones.paving);
  if (tier > 0) {
    for (const x of [-1.16, 0, 1.16])
      fbox(out, 'iron', F, x - 0.027, x + 0.027, floor + 0.083, h - 0.04, 0.122, 0.154, tones.base);
    for (const x of [-0.69, 0.68])
      fbox(out, 'iron', F, x - 0.033, x + 0.033, 1.54, 1.72, 0.15, 0.206, tones.base);
    for (const a of [-0.867, -0.42, 0.42, 0.867]) {
      for (const y of [0.53, 0.93, 2.24, 2.62, 3.12, 3.48]) {
        if (tier < 2) {
          panel(out, 'iron', F, a - 0.027, a + 0.027, y - 0.034, y + 0.034, 0.153, tones.base);
          continue;
        }
        const ring = [
          [-0.053, 0],
          [-0.045, 0.039],
          [0, 0.063],
          [0.045, 0.037],
          [0.05, 0],
          [0.027, -0.043],
          [-0.023, -0.045],
        ];
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i],
            q = ring[(i + 1) % ring.length];
          beam(
            out,
            'iron',
            F.P(a + p[0], y + p[1], 0.153),
            F.P(a + q[0], y + q[1], 0.153),
            0.011,
            0.011,
            tones.base,
          );
        }
      }
    }
  }
  for (const y of [0.36, 3.24, 5.26]) grille(out, F, 2.48, y, 0.426, 0.333, tier);
}
function oriel(out, tier) {
  const F = facade(XZ(5.02, n.z1 - 0.005), u);
  const l = -1.58,
    r = 1.57,
    base = 2.67,
    head = 5.21;
  fbox(out, 'stone', F, l, r, base - 0.16, head, -0.016, 0.106, tones.oriel);
  fbox(out, 'stone', F, l - 0.11, r + 0.11, base - 0.23, base - 0.11, 0.015, 0.216, tones.oriel);
  fbox(out, 'stone', F, l - 0.13, r + 0.13, head - 0.09, head + 0.002, -0.006, 0.14, tones.oriel);
  tri(
    out,
    'stone',
    F.P(l - 0.18, head, 0.108),
    F.P(r + 0.18, head, 0.108),
    F.P(0, head + 0.49, 0.108),
    tones.oriel,
  );
  for (const [a, b] of [
    [l - 0.19, 0],
    [0, r + 0.19],
  ]) {
    const top = (x) => head + 0.49 - (0.49 * Math.abs(x)) / (r + 0.19);
    quad4(
      out,
      'roof',
      F.P(a, top(a), 0.19),
      F.P(a, top(a), -0.017),
      F.P(b, top(b), -0.017),
      F.P(b, top(b), 0.19),
      tones.base,
    );
  }
  for (const x of [-0.91, 0, 0.91]) {
    panel(out, 'iron', F, x - 0.293, x + 0.293, base + 0.12, head - 0.37, 0.111, tones.dark);
    panel(out, 'glass', F, x - 0.235, x + 0.235, base + 0.19, head - 0.43, 0.122, tones.glass);
    if (tier > 0) {
      for (const a of [x - 0.218, x, x + 0.218]) {
        panel(out, 'stone', F, a - 0.016, a + 0.016, base + 0.178, head - 0.414, 0.13, tones.oriel);
      }
      for (const y of [base + 0.76, base + 1.28]) {
        panel(out, 'iron', F, x - 0.231, x + 0.23, y - 0.019, y + 0.021, 0.133, tones.base);
      }
    }
  }
  for (const y of [2.02, 3.22, 5.54]) grille(out, F, -12.39, y, 0.93, 0.348, tier);
}
function columnPositions() {
  const across = [p.x0 + 0.71, p.x0 + 2.66, p.x1 - 2.66, p.x1 - 0.71];
  const depths = [p.z0 + 0.75, p.z0 + 3.25, p.z1 - 0.83];
  return across.flatMap((x) => depths.map((z) => [x, z]));
}
function columns(out, tier) {
  for (const [x, z] of columnPositions()) {
    const ground = grade(x, z),
      xy = XZ(x, z),
      sides = [7, 10, 16, 20][tier];
    const shaft = [
      [ground + 0.01, 0.439, 0.439],
      [ground + 0.11, 0.451, 0.451],
      [ground + 0.17, 0.351, 0.351],
      [ground + 0.34, 0.314, 0.311],
      [3.63, 0.278, 0.28],
      [5.77, 0.253, 0.254],
      [5.91, 0.256, 0.257],
      [6.093, 0.334, 0.334],
      [6.224, 0.386, 0.388],
      [6.264, 0.386, 0.389],
    ];
    lathe(
      out,
      'stone',
      xy,
      tier === 0 ? [shaft[0], shaft[3], shaft[5], shaft[8]] : shaft,
      sides,
      tones.rough,
      { capTop: false },
    );
    if (tier === 0) continue;
    box(out, 'stone', x - 0.405, x + 0.405, z - 0.399, z + 0.404, 6.17, 6.293, tones.stone);
    if (tier < 2) continue;
    const leaves = tier === 2 ? 6 : 9;
    for (let i = 0; i < leaves; i++) {
      const a = (2 * Math.PI * i) / leaves;
      const crown = (phi, r, h) => P(x + Math.cos(phi) * r, z + Math.sin(phi) * r, h);
      const tip = crown(a, 0.351, 6.152);
      tri(
        out,
        'stone',
        crown(a - 0.24, 0.285, 5.995),
        tip,
        crown(a + 0.245, 0.285, 5.995),
        tones.ledge,
      );
      if (tier === 3) {
        beam(out, 'stone', crown(a, 0.286, 5.973), tip, 0.021, 0.022, tones.relief);
      }
    }
  }
}
function statuary(out, F, tier) {
  const lift = portalEave + 0.143;
  const fig = (x, y, s) => F.P(x, lift + y, s);
  const points = [
    { u: 0, h: 1.41, width: 0.201, v0: 0.09, hand: 0.32 },
    { u: -0.566, h: 1.12, width: 0.185, v0: 0.071, hand: 0.24 },
    { u: 0.604, h: 1.08, width: 0.192, v0: 0.073, hand: 0.225 },
    { u: -0.921, h: 0.878, width: 0.142, v0: 0.069, hand: 0.22 },
    { u: 0.936, h: 0.886, width: 0.139, v0: 0.071, hand: 0.22 },
  ];
  for (const [i, { u: x, h, width, v0, hand }] of points.entries()) {
    const a = fig(x - width, 0.075, v0),
      b = fig(x + width, 0.075, v0),
      c = fig(x + width * 0.59, h * 0.72, v0 + 0.049),
      d = fig(x - width * 0.64, h * 0.72, v0 + 0.065);
    const mid = fig(x, h * 0.46, v0 + 0.15);
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ])
      tri(out, 'stone', p, q, mid, tones.relief);
    const head = fig(x, h * 0.9, v0 + 0.094),
      headBase = fig(x, h * 0.74, v0 + 0.094),
      r = width * 0.44;
    const headXZ = [head[0], head[2]],
      s = tier === 0 ? 4 : 8;
    lathe(
      out,
      'stone',
      headXZ,
      [
        [headBase[1], r * 0.41, r * 0.38],
        [head[1], r, r * 0.77],
        [lift + h, r * 0.45, r * 0.44],
      ],
      s,
      tones.relief,
    );
    if (tier === 0) continue;
    const sign = i % 2 === 0 ? 1 : -1;
    beam(
      out,
      'stone',
      fig(x - width * 0.48, h * 0.746, v0 + 0.044),
      fig(x - hand, h * 0.51, v0 + 0.123),
      0.077,
      0.072,
      tones.stone,
    );
    beam(
      out,
      'stone',
      fig(x + width * 0.44, h * 0.72, v0 + 0.064),
      fig(x + hand * sign, h * 0.55, v0 + 0.133),
      0.065,
      0.062,
      tones.relief,
    );
    if (tier > 1) {
      for (const [offset, tip] of [
        [-0.07, -0.094],
        [0.022, 0.045],
        [0.082, 0.122],
      ])
        beam(
          out,
          'stone',
          fig(x + offset, h * 0.57, v0 + 0.151),
          fig(x + tip, 0.119, v0 + 0.085),
          0.019,
          0.021,
          tones.ledge,
        );
    }
  }
}
function portico(out, tier) {
  const a = p.x0 - 0.065,
    b = p.x1 + 0.071,
    z0 = p.z0 - 0.045,
    z1 = p.z1 + 0.13;
  const F = facade(
    XZ(center, z0),
    u.map((v) => -v),
  );
  box(
    out,
    'stone',
    a + 0.021,
    b - 0.021,
    z0 + 0.021,
    z1 - 0.012,
    portalUnder - 0.003,
    portalEave + 0.057,
    tones.stone,
  );
  const underside = ring(a, b, z0, z1).reverse();
  fan(
    out,
    'stone',
    underside.map(([x, z]) => [x, portalUnder - 0.005, z]),
    tones.stone,
  );
  for (const [lo, hi, xOffset, zOffset] of [
    [portalUnder, 6.57, 0, 0],
    [6.57, 6.662, 0.005, 0.009],
    [6.662, 6.921, 0.011, 0.022],
    [6.921, 7.061, 0.062, 0.061],
    [7.061, 7.23, 0.078, 0.086],
  ])
    box(out, 'stone', a - xOffset, b + xOffset, z0 - zOffset, z1, lo, hi, tones.stone);
  const ll = a - 0.117,
    rr = b + 0.122,
    front = z0 - 0.146;
  tri(
    out,
    'stone',
    P(rr, front, portalEave),
    P(ll, front, portalEave),
    P(center, front, portalCrest),
    tones.rough,
  );
  tri(
    out,
    'stone',
    P(ll, z1, portalEave),
    P(rr, z1, portalEave),
    P(center, z1, portalCrest),
    tones.stone,
  );
  const aL = P(ll - 0.053, front - 0.065, portalEave),
    aR = P(rr + 0.053, front - 0.065, portalEave),
    aC = P(center, front - 0.065, portalCrest);
  const bL = P(ll - 0.053, z1, portalEave),
    bR = P(rr + 0.053, z1, portalEave),
    bC = P(center, z1, portalCrest);
  quad4(out, 'roof', aL, bL, bC, aC, panes[0]);
  quad4(out, 'roof', aC, bC, bR, aR, panes[1]);
  beam(out, 'stone', aL, aC, 0.177, 0.156, tones.stone);
  beam(out, 'stone', aC, aR, 0.177, 0.156, tones.stone);
  beam(
    out,
    'stone',
    P(center - 0.073, front - 0.064, portalCrest + 0.022),
    P(center + 0.073, front - 0.064, portalCrest + 0.022),
    0.174,
    0.159,
    tones.stone,
  );
  box(out, 'stone', ll - 0.042, rr + 0.045, front - 0.063, z1, 7.18, 7.344, tones.stone);
  if (tier > 0) {
    const half = (p.x1 - p.x0) / 2;
    for (let i = 0; i < 24; i++) {
      const x = -half + 0.165 + (i * (2 * half - 0.325)) / 23;
      panel(out, 'stone', F, x - 0.061, x + 0.064, 6.999, 7.139, 0.173, tones.ledge);
    }
    for (let j = 1; j <= 6; j++) {
      const z = z0 + ((z1 - z0) * j) / 7;
      beam(
        out,
        'bracket',
        P(a + 0.165, z, portalUnder - 0.018),
        P(b - 0.162, z, portalUnder - 0.018),
        0.047,
        0.044,
        tones.wood,
      );
    }
  }
  statuary(
    out,
    facade(
      XZ(center, front),
      u.map((v) => -v),
    ),
    tier,
  );
}
function build(out, tier) {
  box(
    out,
    'plaster',
    n.x0,
    n.x1,
    n.z0 + 0.007,
    n.z1 - 0.007,
    -0.68,
    mainEave - 0.024,
    tones.plaster,
  );
  box(
    out,
    'stone',
    n.x0 - 0.035,
    n.x1 + 0.039,
    n.z0 - 0.023,
    n.z1 + 0.028,
    -0.7,
    0.295,
    tones.rough,
  );
  pavedPorch(out, tier);
  naveRoof(out, tier);
  northDoor(out, tier);
  oriel(out, tier);
  columns(out, tier);
  portico(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
