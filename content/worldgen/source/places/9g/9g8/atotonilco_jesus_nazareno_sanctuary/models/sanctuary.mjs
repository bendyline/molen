import {
  beam,
  beamPath,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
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
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.75 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const [white, limestone, pearl, ash, ochre, terracotta, fadedRed, wood, dark, bronze] = [
  'e8e1ce',
  'd7cbb5',
  'e8ddc6',
  'b6a998',
  'c29b70',
  'ae6a50',
  '9a654f',
  '695347',
  '3e423f',
  '74644a',
].map(rgb);
const { right, forward } = site.axes;
const P = (x, y, z) => [x * right[0] + z * forward[0], y, x * right[1] + z * forward[1]];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const panel = (o, s, f, u0, u1, y0, y1, d, c) =>
  quad4(o, s, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), c);
const mould = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const poly = (o, s, r, y0, y1, c, opt) =>
  extrude(
    withFootprintCaps(o),
    s,
    r.map((p) => Q(...p)),
    y0,
    y1,
    c,
    opt,
  );
const paintBox = (o, s, x, z, wx, dz, y0, y1, c, opts) =>
  poly(
    o,
    s,
    [
      [x - wx, z - dz],
      [x - wx, z + dz],
      [x + wx, z + dz],
      [x + wx, z - dz],
    ],
    y0,
    y1,
    c,
    opts,
  );
const run = (o, s, x, z, profile, n, c, opt) =>
  lathe(
    o,
    s,
    Q(x, z),
    profile.map(([y, r]) => [y, r, r]),
    n,
    c,
    opt,
  );
const prong = (o, s, a, b, width, c) => beam(o, s, a, b, width, width, c);
const edging = (o, s, pts, width, c) => beamPath(o, s, pts, width, width, c);
const ring = (x, z, r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 8 + (Math.PI * 2 * i) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const faces = (r) => {
  const v = outwardRing(r.map((p) => Q(...p)));
  return v.map((p, i) => wallFace(p, v[(i + 1) % v.length]));
};

function cross(out, x, y, z, height, lod) {
  const width = lod === 0 ? 0.09 : 0.065,
    a = height * 0.31;
  prong(out, 'bronze', P(x, y, z), P(x, y + height, z), width, dark);
  prong(out, 'bronze', P(x - a, y + height * 0.66, z), P(x + a, y + height * 0.66, z), width, dark);
  if (lod === 3)
    for (const sign of [-1, 1])
      prong(
        out,
        'bronze',
        P(x + sign * a * 0.48, y + height * 0.66, z),
        P(x, y + height * 0.89, z),
        width * 0.71,
        bronze,
      );
}

function finial(out, x, z, y, lod) {
  const n = lod === 0 ? 4 : lod === 3 ? 9 : 6;
  const profile =
    lod === 0
      ? [
          [y, 0.23],
          [y + 0.55, 0.038],
        ]
      : [
          [y, 0.22],
          [y + 0.15, 0.252],
          [y + 0.25, 0.163],
          [y + 0.37, 0.196],
          [y + 0.53, 0.126],
          [y + 0.71, 0.022],
        ];
  run(out, 'trim', x, z, profile, n, pearl);
}

function rosette(out, f, u, y, r, depth, lod, c = ochre) {
  const n = lod === 0 ? 8 : lod === 1 ? 12 : 24;
  const p = (i, radius, d) => {
    const a = (i * Math.PI * 2) / n,
      R = (0.67 + 0.33 * Math.cos(a * 4)) * radius;
    return f.P(u + Math.cos(a) * R, y + Math.sin(a) * R, d);
  };
  for (let i = 0; i < n; i++) {
    tri(out, 'shadow', f.P(u, y, depth), p(i, r, depth), p(i + 1, r, depth), dark);
    if (lod > 0)
      quad4(
        out,
        'sandstone',
        p(i, r, depth + 0.017),
        p(i, r + 0.14, depth + 0.105),
        p(i + 1, r + 0.14, depth + 0.105),
        p(i + 1, r, depth + 0.017),
        c,
      );
  }
  if (lod >= 2) {
    const width = 0.042;
    prong(
      out,
      'bronze',
      f.P(u - r * 0.59, y, depth + 0.06),
      f.P(u + r * 0.59, y, depth + 0.06),
      width,
      bronze,
    );
    prong(
      out,
      'bronze',
      f.P(u, y - r * 0.61, depth + 0.06),
      f.P(u, y + r * 0.61, depth + 0.06),
      width,
      bronze,
    );
  }
}

function barredWindow(out, f, u, y, w, h, lod, round = false) {
  if (lod < 2) {
    panel(out, 'shadow', f, u - w / 2, u + w / 2, y, y + h, 0.065, dark);
    return;
  }
  opening(out, f, u, y, w, h, {
    head: round ? 'round' : 'flat',
    glassSlot: 'shadow',
    glass: dark,
    frameSlot: 'sandstone',
    frame: ochre,
    frameWidth: lod === 3 ? 0.13 : 0.075,
    frameDepth: 0.15,
    d: 0.055,
    sill: true,
    mullions: 0,
  });
  if (lod === 3) {
    const base = y - 0.05,
      top = y + h - (round ? w * 0.28 : 0.0);
    for (let i = 0; i < 5; i++) {
      const p = u + w * ((i + 0.5) / 5 - 0.5);
      prong(out, 'bronze', f.P(p, base, 0.19), f.P(p, top, 0.19), 0.04, bronze);
    }
    for (const p of [0.17, 0.51, 0.83]) {
      const v = y + h * p;
      prong(out, 'bronze', f.P(u - w * 0.5, v, 0.209), f.P(u + w * 0.5, v, 0.209), 0.037, bronze);
    }
  }
}

function steppedCrest(out, f, base, points, lod) {
  for (let i = 1; i < points.length; i++) {
    const [u, y] = points[i - 1],
      [v, h] = points[i];
    const A = f.P(u, base, 0.071),
      B = f.P(v, base, 0.071),
      C = f.P(v, h, 0.071),
      D = f.P(u, y, 0.071);
    quad4(out, 'lime', A, B, C, D, white);
    const back = [f.P(u, base, -0.39), f.P(v, base, -0.39), f.P(v, h, -0.39), f.P(u, y, -0.39)];
    quad4(out, 'lime', back[1], back[0], back[3], back[2], limestone);
    quad4(out, 'trim', D, C, back[2], back[3], pearl);
    if (lod > 1) {
      prong(out, 'trim', f.P(u, y + 0.025, 0.09), f.P(v, h + 0.025, 0.09), 0.08, pearl);
    }
  }
}

function wallParapet(out, f, y, lod, num = Math.floor(f.length / 3.16)) {
  const step = f.length / num;
  let a = 0.0;
  for (let i = 0; i < num; i++) {
    const u = step * (i + 0.5),
      b = (i + 1) * step;
    steppedCrest(
      out,
      f,
      y,
      [
        [a, y + 0.19],
        [u - step * 0.21, y + 0.2],
        [u - step * 0.094, y + 0.46],
        [u, y + 0.55],
        [u + step * 0.13, y + 0.46],
        [b, y + 0.19],
      ],
      lod >= 2 ? 1 : 0,
    );
    if (lod > 0) {
      const [x, , z] = f.P(u, 0, -0.13);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [y + 0.52, 0.14, 0.14],
          [y + 0.69, 0.175, 0.175],
          [y + 0.86, 0.104, 0.104],
          [y + 0.95, 0.017, 0.017],
        ],
        lod === 3 ? 6 : 4,
        pearl,
      );
    }
    a = b;
  }
}

function portal(out, f, lod) {
  const u = f.length * 0.51,
    w = 2.83,
    h = 4.52,
    y = -0.07,
    top = 8.43;
  const r = w / 2,
    spring = y + h - r * 0.79;
  const n = [4, 5, 8, 12][lod];
  const arch = roundArch(r, n).map(([x, v], i) => [
    u + x,
    spring + v * (0.78 + (i % 2 ? 0.023 : -0.016)),
  ]);
  const border = [[u - r, y], ...arch, [u + r, y]];
  panel(out, 'lime', f, 0, u - r, -2.95, top, 0, white);
  panel(out, 'lime', f, u + r, f.length, -2.95, top, 0, white);
  for (let i = 2; i < border.length - 1; i++) {
    const [a, b] = border[i - 1],
      [c, d] = border[i];
    quad4(out, 'lime', f.P(a, b), f.P(c, d), f.P(c, top), f.P(a, top), white);
  }
  for (let i = 1; i < border.length; i++) {
    const [a, b] = border[i - 1],
      [c, d] = border[i];
    quad4(out, 'trim', f.P(a, b, -1.13), f.P(c, d, -1.13), f.P(c, d), f.P(a, b), ash);
    if (lod >= 2) {
      const sign = i === 1 ? -1 : i === border.length - 1 ? 1 : Math.sign((a + c) / 2 - u);
      quad4(
        out,
        'sandstone',
        f.P(a, b, 0.026),
        f.P(c, d, 0.026),
        f.P(c + sign * 0.166, d + 0.16, 0.107),
        f.P(a + sign * 0.166, b + 0.16, 0.107),
        ochre,
      );
    }
  }
  fan(
    out,
    'wood',
    [[u - r, y], [u + r, y], ...arch.toReversed()].map(([a, b]) => f.P(a, b, -1.14)),
    wood,
  );
  if (lod > 0) {
    for (const s of [-1, 1]) {
      mould(
        out,
        'sandstone',
        f,
        u + s * r - 0.14,
        u + s * r + 0.14,
        0.08,
        3.55,
        0.018,
        0.145,
        ochre,
      );
      mould(
        out,
        'trim',
        f,
        u + s * r - 0.23,
        u + s * r + 0.23,
        3.13,
        3.31,
        -0.03,
        0.209,
        limestone,
      );
      barredWindow(out, f, u + s * 2.29, 2.54, 0.68, 1.24, lod, true);
    }
    mould(out, 'tile', f, u - 1.95, u + 1.95, 4.73, 4.96, 0.01, 0.35, fadedRed);
  }
  barredWindow(out, f, u, 5.47, 1.25, 2.28, lod);
  const half = f.length * 0.5;
  const p = [
    [0, top + 0.13],
    [half * 0.21, top + 0.47],
    [half * 0.35, top + 1.04],
    [half * 0.48, top + 1.63],
    [half * 0.68, top + 1.61],
    [half * 0.85, top + 2.02],
    [half, top + 2.26],
    [half * 1.15, top + 2.0],
    [half * 1.28, top + 1.6],
    [half * 1.48, top + 1.6],
    [half * 1.63, top + 1.03],
    [half * 1.78, top + 0.47],
    [f.length, top + 0.15],
  ];
  steppedCrest(out, f, top - 0.02, p, lod);
  if (lod) {
    for (const x of [half * 0.32, half * 0.67, half * 1.31, half * 1.66]) {
      const [xx, , zz] = f.P(x, 0, -0.1),
        y1 = x > half * 0.5 && x < half * 1.5 ? top + 1.61 : top + 1.01;
      lathe(
        out,
        'trim',
        [xx, zz],
        [
          [y1, 0.205, 0.205],
          [y1 + 0.19, 0.228, 0.228],
          [y1 + 0.3, 0.16, 0.16],
          [y1 + 0.49, 0.026, 0.026],
        ],
        lod === 3 ? 8 : 5,
        pearl,
      );
    }
  }
  const [x, , z] = f.P(half, 0, -0.15);
  prong(out, 'bronze', [x, top + 2.19, z], [x, top + 3.27, z], 0.067, dark);
  prong(
    out,
    'bronze',
    f.P(half - 0.38, top + 2.92, -0.13),
    f.P(half + 0.38, top + 2.92, -0.13),
    0.067,
    dark,
  );
  if (lod > 1) {
    for (let i = 0; i < 3; i++) {
      const depth = (i + 1) * 0.45;
      mould(
        out,
        'trim',
        f,
        u - 1.6 - depth * 0.17,
        u + 1.6 + depth * 0.17,
        -0.45,
        -0.02 - i * 0.119,
        0.051,
        depth,
        limestone,
      );
    }
    if (lod === 3)
      for (const off of [-0.87, -0.29, 0.29, 0.87])
        panel(out, 'wood', f, u + off - 0.02, u + off + 0.02, 0.015, 2.97, -1.075, dark);
  }
}

function wallShell(out, lod) {
  for (const [k, r] of site.ring.entries()) {
    const y = k === 0 ? 8.43 : 8.12;
    const co = outwardRing(r.map((p) => Q(...p)));
    const roof = withFootprintCaps(out);
    if (
      !roof.addCap(
        'tile',
        'palette:#ffffff',
        co,
        [],
        () => y,
        [0, 1, 0],
        (p) => p,
        terracotta,
      )
    )
      throw new Error('Could not triangulate Atotonilco’s mapped roof');
    for (let i = 0; i < r.length; i++) {
      if (k === 0 && i >= 22) continue;
      const f = face(r[(i + 1) % r.length], r[i]);
      panel(out, 'lime', f, 0, f.length, -2.95, y, 0, k === 0 ? white : limestone);
      if (lod > 0) panel(out, 'trim', f, 0.014, f.length - 0.014, -0.37, 0.33, 0.036, ash);
      if (f.length < 5.3 || lod === 0) continue;
      const west = f.normal[0] * forward[0] + f.normal[1] * forward[1] < -0.55;
      if (west) {
        const panels = Math.round(f.length / 5.1);
        for (let t = 0; t < panels; t++) {
          const u = (f.length * (t + 0.5)) / panels;
          rosette(out, f, u, y - 1.2, 0.43, 0.073, lod, ochre);
          if (lod >= 2) {
            mould(out, 'lime', f, u - 0.25, u + 0.25, 0.3, 5.37, 0.01, 0.24, limestone);
            mould(out, 'trim', f, u - 0.296, u + 0.296, 5.08, 5.34, 0.025, 0.31, pearl);
          }
        }
        wallParapet(out, f, y, lod);
      } else if (lod > 1) {
        const n = Math.floor(f.length / 4.72);
        for (let j = 0; j < n; j++)
          barredWindow(out, f, ((j + 0.5) * f.length) / n, 4.16, 0.66, 1.4, lod, true);
        mould(out, 'trim', f, 0.043, f.length - 0.043, y - 0.19, y + 0.055, -0.14, 0.16, limestone);
      }
    }
  }
  const r = site.ring[0];
  portal(out, face(r[0], r[22]), lod);
}

function windowArch(out, f, y0, y1, lod, withBell) {
  const u = f.length * 0.5,
    width = f.length * 0.57,
    r = width * 0.5,
    y = y0 + 0.37;
  const rise = r * 0.79,
    spring = y1 - 0.55 - rise;
  panel(out, 'trim', f, 0, f.length, y0, y, 0, limestone);
  panel(out, 'lime', f, 0, u - r, y, y1, 0, white);
  panel(out, 'lime', f, u + r, f.length, y, y1, 0, white);
  const path = roundArch(r, [3, 5, 8, 12][lod]).map(([x, v]) => [u + x, spring + v * 0.79]);
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1],
      [c, d] = path[i];
    quad4(out, 'lime', f.P(a, b), f.P(c, d), f.P(c, y1), f.P(a, y1), white);
    if (lod >= 2) {
      quad4(out, 'trim', f.P(a, b, -0.32), f.P(c, d, -0.32), f.P(c, d), f.P(a, b), ash);
      quad4(
        out,
        'sandstone',
        f.P(a, b, 0.051),
        f.P(c, d, 0.051),
        f.P(c, d + 0.14, 0.1),
        f.P(a, b + 0.14, 0.1),
        ochre,
      );
    }
  }
  if (lod > 0 && withBell) {
    const [x, , z] = f.P(u, 0, -0.49),
      b = f.length * 0.17;
    lathe(
      out,
      'bronze',
      [x, z],
      [
        [y + 0.26, b, b],
        [y + 0.48, b * 0.71, b * 0.71],
        [y + 1.06, b * 0.47, b * 0.47],
        [y + 1.26, b * 0.23, b * 0.23],
      ],
      lod === 3 ? 11 : 7,
      bronze,
    );
  }
}

function bellTower(out, lod) {
  const x = -10.42,
    z = -12.7,
    r = 1.74;
  paintBox(out, 'lime', x, z, 1.98, 2.05, 8.31, 10.64, limestone);
  const square = [
    [-12.4, -14.72],
    [-12.4, -10.66],
    [-8.44, -10.66],
    [-8.44, -14.72],
  ];
  for (const f of faces(square))
    windowArch(
      out,
      f,
      10.57,
      13.91,
      lod,
      f.normal[0] * forward[0] + f.normal[1] * forward[1] < -0.55,
    );
  paintBox(out, 'trim', x, z, 2.046, 2.115, 13.82, 14.29, pearl);
  const drum = ring(x, z, r, lod === 0 ? 4 : 8);
  for (const f of faces(drum)) windowArch(out, f, 14.2, 17.15, lod, false);
  run(
    out,
    'trim',
    x,
    z,
    [
      [17.0, r],
      [17.28, r * 1.08],
      [17.58, r],
    ],
    lod === 0 ? 4 : 8,
    pearl,
  );
  run(
    out,
    'tile',
    x,
    z,
    [
      [17.48, r],
      [18.06, 1.39],
      [18.72, 0.88],
      [19.06, 0.34],
    ],
    lod === 0 ? 6 : 12,
    terracotta,
  );
  finial(out, x, z, 19.01, lod);
  cross(out, x, 19.58, z, 1.27, lod);
  if (lod >= 2) {
    for (const [a, b] of [
      [x - 1.77, z - 1.83],
      [x + 1.77, z - 1.83],
      [x - 1.77, z + 1.83],
      [x + 1.77, z + 1.83],
    ])
      finial(out, a, b, 14.25, lod);
  }
}

function dome(out, x, z, r, base, drum, h, lod, featured = false) {
  const n = featured ? [8, 16, 24, 36][lod] : [4, 8, 12, 20][lod],
    rim = base + drum;
  const outline = ring(x, z, r, n);
  poly(out, 'lime', outline, base, rim, featured ? white : limestone, { top: false });
  if (lod && featured) {
    for (const [i, f] of faces(outline).entries()) {
      if (i % 2 === 0) {
        rosette(
          out,
          f,
          f.length * 0.5,
          base + drum * 0.53,
          Math.min(0.47, f.length * 0.25),
          0.052,
          lod,
          ochre,
        );
        if (lod > 1)
          mould(out, 'trim', f, 0.057, 0.2, base + 0.08, rim - 0.15, -0.065, 0.084, pearl);
      }
    }
  }
  run(
    out,
    'trim',
    x,
    z,
    [
      [rim - 0.22, r],
      [rim + 0.01, r * 1.035],
      [rim + 0.14, r],
    ],
    n,
    pearl,
  );
  const stack =
    lod === 0
      ? [
          [rim + 0.09, r],
          [rim + h * 0.76, r * 0.66],
          [rim + h * 0.97, r * 0.18],
        ]
      : [
          [rim + 0.09, r],
          [rim + h * 0.29, r * 0.95],
          [rim + h * 0.54, r * 0.85],
          [rim + h * 0.76, r * 0.66],
          [rim + h * 0.91, r * 0.41],
          [rim + h * 0.98, r * 0.18],
        ];
  run(out, featured ? 'lime' : 'tile', x, z, stack, n, featured ? limestone : terracotta);
  if (lod >= 2 && featured) {
    for (const [a, b] of ring(x, z, 1, 12)) {
      const dx = a - x,
        dz = b - z;
      edging(
        out,
        'trim',
        stack.map(([y, rr]) => P(x + dx * (rr + 0.025), y, z + dz * (rr + 0.025))),
        0.057,
        pearl,
      );
    }
  }
  const top = rim + h * 0.96,
    lanternR = r * 0.14;
  run(
    out,
    'trim',
    x,
    z,
    [
      [top - 0.07, lanternR * 1.35],
      [top + 0.22, lanternR],
    ],
    n,
    limestone,
  );
  if (featured && lod > 0) {
    for (const f of faces(ring(x, z, lanternR, 4)))
      windowArch(out, f, top + 0.17, top + 1.3, lod, false);
  } else
    run(
      out,
      'lime',
      x,
      z,
      [
        [top + 0.14, lanternR],
        [top + 0.64, lanternR],
        [top + 0.87, lanternR * 0.66],
      ],
      n,
      white,
    );
  run(
    out,
    'trim',
    x,
    z,
    [
      [top + (featured ? 1.22 : 0.8), lanternR],
      [top + (featured ? 1.44 : 0.95), lanternR * 1.12],
      [top + (featured ? 1.67 : 1.13), lanternR * 0.35],
    ],
    n,
    pearl,
  );
  cross(out, x, top + (featured ? 1.62 : 1.1), z, featured ? 1.0 : 0.6, lod);
}

function volume(out, lod) {
  paintBox(out, 'lime', -11.5, 1.37, 3.35, 13.07, 8.39, 10.22, white, {
    topSlot: 'tile',
    topColor: terracotta,
  });
  paintBox(out, 'lime', -20.95, 13.93, 5.36, 5.85, 8.41, 9.19, limestone, {
    topSlot: 'tile',
    topColor: terracotta,
  });
  if (lod > 0) {
    const f = face([-21.74, 7.63], [-25.75, 7.63]);
    barredWindow(out, f, f.length * 0.5, 4.39, 0.92, 1.81, lod, true);
    const g = face([11.32, -17.31], [8.12, -17.29]);
    barredWindow(out, g, g.length * 0.5, 2.13, 0.66, 1.63, lod, true);
  }
  dome(out, 16.23, -19.27, 3.75, 8.01, 3.93, 3.79, lod, true);
  dome(out, 23.34, -13.9, 2.89, 7.99, 1.72, 1.79, lod);
  dome(out, -11.66, 20.61, 3.31, 8.3, 1.24, 2.65, lod);
  if (lod > 0) dome(out, 17.35, -6.36, 2.65, 8.0, 1.09, 1.49, lod);
  if (lod >= 2) {
    const f = face([19.95, -17.59], [12.64, -17.39]);
    wallParapet(out, f, 8.18, lod, 2);
    const n = f.length * 0.46;
    barredWindow(out, f, n, 2.79, 0.63, 1.16, lod, true);
    if (lod === 3) {
      const a = f.P(n, 3.58, 0.156),
        b = f.P(n, 4.49, 0.22);
      prong(out, 'trim', a, b, 0.29, limestone);
      sphere(out, 'trim', f.P(n, 4.62, 0.277), [0.127, 0.143, 0.14], limestone, 7, 4);
      mould(out, 'sandstone', f, n - 0.37, n + 0.37, 3.43, 3.59, 0.0, 0.26, ochre);
    }
    const roundWall = face(site.ring[1][4], site.ring[1][3]);
    const v = roundWall.length * 0.42;
    barredWindow(out, roundWall, v, 4.04, 0.76, 1.64, lod, true);
    mould(out, 'trim', roundWall, v - 0.53, v + 0.53, 3.97, 4.14, 0.017, 0.204, pearl);
    if (lod === 3) {
      prong(out, 'trim', roundWall.P(v, 4.12, 0.17), roundWall.P(v, 5.09, 0.24), 0.28, limestone);
      sphere(out, 'trim', roundWall.P(v, 5.25, 0.252), [0.122, 0.143, 0.121], pearl, 8, 4);
    }
  }
}
function build(out, lod) {
  wallShell(out, lod);
  volume(out, lod);
  bellTower(out, lod);
}

export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
