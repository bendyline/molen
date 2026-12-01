import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  aggregate: { slot: 'roof', graph: 'concrete_plain', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_travertine', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    roughness: 0.34,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.66],
    doubleSided: true,
  },
  frost: { slot: 'window', localRef: 'palette:#e1e1e1', roughness: 0.41, metallic: 0.15 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.85 },
};
const { axis, front, layout, floors } = site;
const P = (u, h, v) => [axis[0] * u + front[0] * v, h, axis[1] * u + front[1] * v];
const XY = (u, v) => [P(u, 0, v)[0], P(u, 0, v)[2]];
const local = { P };
const box = (out, s, x0, x1, y0, y1, z0, z1, c) =>
  fbox(out, s, local, x0, x1, y0, y1, z0, z1, c, { bottom: true });
const blend = (a, b, t) => a + (b - a) * t;
const lime = rgb('f0ece1'),
  offWhite = rgb('e7e2d6'),
  roof = rgb('b4afa5'),
  cream = rgb('d5cab4'),
  steel = rgb('3d4647'),
  oak = rgb('715440');
const paneColors = ['7b8e94', '879696', '71838b', '80949b', '7d8e91', '87958f'].map(rgb);
const garden = (v) => facade(XY(0, v), axis);
const street = (v) =>
  facade(
    XY(0, v),
    axis.map((x) => -x),
  );
const east = (u) =>
  facade(
    XY(u, 0),
    front.map((x) => -x),
  );

function volume(out, slot, ring, lo, hi, color, top = true) {
  const world = ring.map((p) => XY(...p));
  extrude(out, slot, world, lo, hi, color, { top: false });
  const indices = earcut(world.flat(), null, 2);
  const caps = top
    ? [
        [lo, -1],
        [hi, 1],
      ]
    : [[lo, -1]];
  for (const [height, sign] of caps) {
    for (let i = 0; i < indices.length; i += 3) {
      const [a, b, c] = indices.slice(i, i + 3).map((j) => {
        const [x, z] = world[j];
        return [x, height, z];
      });
      const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      tri(out, slot, a, ...(n * sign > 0 ? [b, c] : [c, b]), color);
    }
  }
}

function slab(out, ring, y, depth, color = roof) {
  volume(out, 'plaster', ring, y - depth, y, lime, false);
  volume(out, 'aggregate', ring, y, y + 0.034, color);
}

function rail(out, level, a, b, y0, y1, count) {
  const n = level === 0 ? 2 : count;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = blend(a[0], b[0], t),
      z = blend(a[1], b[1], t),
      y = blend(y0, y1, t);
    box(out, 'metal', x - 0.024, x + 0.024, y - 0.009, y + 0.94, z - 0.023, z + 0.023, steel);
  }
  for (const y of level > 1 ? [0.12, 0.52, 0.94] : [0.94])
    beam(out, 'metal', P(a[0], y0 + y, a[1]), P(b[0], y1 + y, b[1]), 0.042, 0.045, steel);
}

function band(out, level, F, a, b, y0, y1, count, panel = 'glass', tint) {
  const n = level === 0 ? Math.min(2, count) : count;
  const inset = 0.018;
  for (let i = 0; i < n; i++) {
    const x = blend(a, b, i / n),
      u = blend(a, b, (i + 1) / n);
    quad4(
      out,
      panel,
      F.P(x, y0 + 0.032, -inset),
      F.P(u, y0 + 0.032, -inset),
      F.P(u, y1 - 0.032, -inset),
      F.P(x, y1 - 0.032, -inset),
      tint ?? paneColors[i % paneColors.length],
    );
  }
  if (level === 0) return;
  for (let i = 0; i <= n; i++) {
    const x = blend(a, b, i / n),
      w = i % 3 === 0 ? 0.037 : 0.024;
    fbox(out, 'metal', F, x - w, x + w, y0, y1, -inset - 0.016, 0.036, steel);
  }
  for (const y of [y0, y1 - 0.036])
    fbox(out, 'metal', F, a, b, y, y + 0.036, -inset - 0.018, 0.036, steel);
}

function windowedWall(out, level, F, a, b, y0, y1, [x0, x1, lo, hi, n]) {
  band(out, level, F, x0, x1, lo, hi, n, 'frost', rgb('73858f'));
  for (const [u, x, h, v] of [
    [a, x0, lo, hi],
    [x1, b, lo, hi],
    [a, b, y0, lo],
    [a, b, hi, y1],
  ])
    fbox(out, 'plaster', F, u, x, h, v, -0.22, 0, offWhite);
}

function mainFloor(out, level) {
  const { living: base, terrace: top, entry } = floors;
  const ceiling = top - 0.56;
  volume(out, 'plaster', layout.outline, -3.26, base, offWhite);
  slab(out, layout.outline, top, 0.56, cream);
  box(out, 'plaster', -18.96, -6.38, base, ceiling, -5.55, 3.94, lime);
  box(out, 'plaster', -18.98, -12.32, base, entry, -12.54, -4.51, lime);
  box(out, 'plaster', 5.89, 17.39, base, entry, -7.61, -0.91, lime);
  box(out, 'plaster', -12.29, 5.88, base, ceiling, -5.53, -3.71, offWhite);
  box(out, 'stone', -6.36, 17.4, base, base + 0.04, 0.26, 9.37, cream);
  box(out, 'stone', -18.93, -6.35, base, base + 0.042, 3.97, 4.62, cream);
  band(out, level, garden(9.385), -5.83, 17.29, base + 0.044, ceiling, 10);
  band(out, level, east(17.34), -9.37, 0.89, base + 0.044, ceiling, 5);
  band(out, level, garden(3.966), -17.88, -8.01, base + 0.048, ceiling, 5, 'frost', rgb('79888d'));
  box(out, 'plaster', -6.37, -5.87, base, ceiling, 8.86, 9.37, lime);
  box(out, 'metal', 13.21, 14.66, base - 1.02, base - 0.1, 9.38, 9.432, steel);
  if (level === 0) return;
  // Pale cross-section posts and two muted planes give the glazing depth in exterior cameras.
  for (const x of [-3.0, 0.44, 4.72, 9.27, 13.32]) {
    box(out, 'metal', x - 0.027, x + 0.027, base + 0.036, ceiling, 6.65, 6.85, rgb('a6a89c'));
    if (level > 1)
      box(out, 'metal', x - 0.106, x + 0.106, base + 0.036, ceiling, 6.715, 6.78, rgb('a6a89c'));
  }
  box(out, 'stone', 0.53, 0.66, base + 0.05, ceiling - 0.12, 3.31, 7.16, rgb('bc956a'));
  box(out, 'wood', 10.83, 14.97, base + 0.05, ceiling - 0.13, 0.99, 1.06, rgb('604b40'));
  box(out, 'plaster', -5.3, 3.2, base + 0.06, base + 2.04, 0.4, 0.48, rgb('5b6053'));
  const bays = 9;
  for (let i = 0; i < bays; i++) {
    const a = blend(-5.08, 17.22, i / bays),
      b = blend(-5.08, 17.22, (i + 1) / bays);
    const y = ceiling - (i % 4 === 0 ? 0.28 : 0.13);
    const A = P(a, y, 9.65),
      B = P(b, y, 9.65),
      C = P(b, ceiling + 0.01, 9.373),
      D = P(a, ceiling + 0.01, 9.373);
    quad4(out, 'frost', A, B, C, D, rgb('d1cabb'));
    quad4(out, 'frost', D, C, B, A, rgb('c7c0b4'));
  }
}

function garage(out, level) {
  const [a, b, v, z] = layout.garage;
  const { entry: y, garageRoof: h } = floors;
  const F = street(v),
    l = -b + 0.56,
    r = -a - 0.57;
  box(out, 'plaster', a, a + 0.33, y, h - 0.32, v, z, lime);
  box(out, 'plaster', b - 0.33, b, y, h - 0.32, v, z, lime);
  box(out, 'plaster', a + 0.33, b - 0.33, y, h - 0.32, z - 0.31, z, lime);
  for (const [x0, x1] of [
    [-b + 0.33, l],
    [r, -a - 0.33],
  ])
    fbox(out, 'plaster', F, x0, x1, y, h - 0.32, -0.34, 0, lime);
  fbox(out, 'plaster', F, l, r, y + 2.4, h - 0.32, -0.34, 0, lime);
  fbox(out, 'metal', F, l, r, y + 0.025, y + 2.401, -0.26, -0.23, rgb('41484a'));
  if (level > 0) {
    const x = (l + r) / 2;
    fbox(out, 'metal', F, x - 0.018, x + 0.018, y + 0.029, y + 2.39, -0.229, -0.211, rgb('242b2c'));
  }
  slab(
    out,
    [
      [a, v],
      [b, v],
      [b, z],
      [a, z],
    ],
    h,
    0.32,
  );
}

function entry(out, level) {
  const { entry: y, canopyBottom: h, upperRoof } = floors;
  const {
    entry: { x, z, radius, straightEnd },
    street: [a, b, c, d],
  } = layout;
  box(out, 'plaster', a + 0.026, b - 0.026, 0.14, y - 0.13, c + 0.028, d - 0.028, offWhite);
  box(out, 'stone', a, b, y - 0.13, y, c, d, cream);
  slab(
    out,
    [
      [-12.3, -10.36],
      [5.86, -10.36],
      [5.86, -3.2],
      [-12.3, -3.2],
    ],
    h + 0.32,
    0.32,
  );
  const n = [4, 9, 16, 27][level];
  const profile = [
    ...Array.from({ length: n + 1 }, (_, i) => {
      const t = -Math.PI / 2 + ((Math.PI / 2) * i) / n;
      return [x + radius * Math.cos(t), z + radius * Math.sin(t)];
    }),
    [x + radius, straightEnd],
  ];
  for (let i = 0; i < profile.length - 1; i++) {
    const [u, v] = profile[i],
      [a, b] = profile[i + 1];
    quad4(
      out,
      'frost',
      P(a, y + 0.055, b),
      P(u, y + 0.055, v),
      P(u, h - 0.025, v),
      P(a, h - 0.025, b),
      rgb('a6b7b9'),
    );
    if (i === 0 || i === n || i % Math.ceil(n / 4) === 0)
      box(out, 'metal', u - 0.026, u + 0.026, y + 0.054, h - 0.023, v - 0.025, v + 0.025, steel);
  }
  for (const m of [y + 0.051, h - 0.028])
    beamPath(
      out,
      'metal',
      profile.map(([u, v]) => P(u, m, v)),
      0.038,
      0.048,
      steel,
    );
  box(out, 'wood', x - 1.1, x - 0.025, y + 0.043, h - 0.031, z - radius, z - radius + 0.082, oak);
  box(out, 'plaster', x - 1.65, x - 1.11, y, h, z - radius, -3.23, lime);
  box(
    out,
    'metal',
    x - 0.91,
    x - 0.8,
    y + 1.04,
    y + 1.1,
    z - radius - 0.028,
    z - radius + 0.002,
    rgb('a7a299'),
  );
  for (const u of [-10.92, -6.18]) {
    box(out, 'metal', u - 0.033, u + 0.033, y, h, -8.15, -8.01, steel);
    box(out, 'metal', u - 0.08, u + 0.08, y, h, -8.105, -8.055, steel);
  }
  if (level > 1) {
    for (let i = 1; i < 24; i++) {
      const u = blend(a, b, i / 24);
      box(out, 'stone', u, u + 0.017, y, y + 0.007, c + 0.018, d - 0.018, rgb('a9a093'));
    }
    for (let i = 1; i < 10; i++) {
      const v = blend(c, d, i / 10);
      box(out, 'stone', a + 0.018, b - 0.018, y, y + 0.006, v, v + 0.017, rgb('a9a093'));
    }
  }
  box(out, 'plaster', 5.29, 6.04, y, upperRoof + 0.25, -8.02, -5.21, lime);
}

function upperRooms(out, level) {
  const { terrace: y, upperRoof: h, entry: e } = floors;
  const plan = [
    [-12.28, -5.56],
    [5.89, -5.56],
    [5.89, -7.65],
    [17.45, -7.65],
    [17.45, 0.67],
    [4.91, 0.67],
    [4.91, 5.91],
    [-7.41, 5.91],
    [-7.41, 2.54],
    [-12.28, 2.54],
  ];
  slab(out, plan, h, 0.32);
  box(out, 'plaster', -12.28, 5.9, y, h - 0.32, -5.53, -1.94, lime);
  box(out, 'plaster', 6.04, 17.37, y, h - 0.32, -3.25, 0.669, lime);
  box(out, 'plaster', 17.34, 17.45, y, h - 0.32, -7.62, 0.64, lime);
  box(out, 'plaster', -7.41, -7.29, y, h - 0.32, 2.55, 5.908, lime);
  box(out, 'plaster', 4.67, 4.91, y, h - 0.32, 0.67, 5.908, lime);
  windowedWall(out, level, garden(5.91), -7.29, 4.67, y, h - 0.32, [
    -3.3,
    3.91,
    y + 1.12,
    y + 2.29,
    5,
  ]);
  windowedWall(out, level, street(-7.65), -17.34, -6.04, e, h - 0.32, [
    -14.8,
    -10.44,
    e + 1.58,
    e + 2.18,
    3,
  ]);
  if (level > 1) {
    box(out, 'plaster', 11.16, 13.07, h + 0.035, h + 0.56, -6.64, -4.82, lime);
    box(out, 'aggregate', 11.12, 13.11, h + 0.56, h + 0.65, -6.72, -4.76, roof);
    box(out, 'metal', -6.49, -4.72, h + 0.035, h + 0.16, 0.64, 2.28, rgb('56666b'));
    box(out, 'frost', -6.37, -4.85, h + 0.161, h + 0.224, 0.71, 2.19, rgb('879196'));
  }
  if (level > 0) {
    rail(out, level, [5.58, 9.28], [17.24, 9.28], y + 0.034, y + 0.034, 6);
    rail(out, level, [17.24, 9.28], [17.24, 0.78], y + 0.034, y + 0.034, 4);
    rail(out, level, [-12.17, 3.85], [-6.44, 3.85], y + 0.034, y + 0.034, 3);
  }
}

function gardenStair(out, level) {
  const { xStart, xEnd, z0, z1, footY } = layout.stair;
  const top = floors.living + 0.048,
    n = [3, 10, 18, 24][level];
  box(out, 'stone', xStart - 0.7, xStart, -2.92, top, z0, z1, cream);
  box(out, 'stone', xStart - 0.7, xStart + 0.39, -2.92, top - 0.004, 4.06, z0, cream);
  for (let i = 0; i < n; i++) {
    const a = blend(xStart, xEnd, i / n),
      b = blend(xStart, xEnd, (i + 1) / n);
    const y = blend(top, footY, i / (n - 1));
    box(out, 'stone', a, b, -2.92, y, z0, z1, cream);
    if (level > 1)
      box(
        out,
        'stone',
        b - 0.041,
        b + 0.021,
        y - 0.054,
        y + 0.013,
        z0 + 0.018,
        z1 - 0.019,
        rgb('dfd3bb'),
      );
  }
  if (level > 0)
    for (const z of [z0 + 0.12, z1 - 0.12]) {
      rail(out, level, [xStart, z], [xEnd, z], top, footY, 6);
    }
}

function model(out, level) {
  mainFloor(out, level);
  garage(out, level);
  entry(out, level);
  upperRooms(out, level);
  gardenStair(out, level);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
