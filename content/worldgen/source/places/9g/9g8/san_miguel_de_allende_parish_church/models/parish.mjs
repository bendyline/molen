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
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rose: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.93 },
  cut: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.93 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.92 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.82 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};
const [rose, blush, pink, bright, darkRose, plaster, stone, terracotta, umber, oak, deep, bronze] =
  [
    'cb8a77',
    'd6a08c',
    'd19884',
    'e0b09a',
    '98665a',
    'ded0b4',
    'b7a08a',
    'ab664b',
    '6e5140',
    '4a382d',
    '34343b',
    '5e5a43',
  ].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const F = (a, b) => wallFace(Q(...a), Q(...b));
const paint = (o, s, f, u0, u1, y0, y1, d, c) =>
  quad4(o, s, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), c);
const jamb = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const stroke = (o, s, a, b, width, c) => beam(o, s, a, b, width, width, c);
const edging = (o, s, ps, width, c) => beamPath(o, s, ps, width, width, c);
const ring = (x, z, r, n, rotation = Math.PI / 8) =>
  Array.from({ length: n }, (_, i) => {
    const a = rotation + (i * Math.PI * 2) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const loop = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];
const radial = (o, s, x, z, profile, n, c, opt) =>
  lathe(
    o,
    s,
    Q(x, z),
    profile.map(([y, r]) => [y, r, r]),
    n,
    c,
    opt,
  );
const poly = (o, s, shape, y1, y2, c, options) =>
  extrude(
    withFootprintCaps(o),
    s,
    shape.map((p) => Q(...p)),
    y1,
    y2,
    c,
    options,
  );
const box = (o, s, b, y0, y1, c, opt) => poly(o, s, loop(...b), y0, y1, c, opt);
const xTower = -1.51,
  zTower = -20.92;
const fPortal = F([6.883, -28.4], [-6.343, -28.4]);
const edges = (r) => {
  const path = outwardRing(r.map((p) => Q(...p)));
  return path.map((p, i) => wallFace(p, path[(i + 1) % path.length]));
};

function timberDoor(out, f, u, y, w, h, lod) {
  const rise = h * 0.39,
    r = w / 2;
  const top = pointedArch(r, rise, lod === 0 ? 3 : lod === 3 ? 10 : 6);
  const points = [
    [u - r, y],
    [u + r, y],
    ...top.toReversed().map(([x, v]) => [u + x, y + h - rise + v]),
  ];
  fan(
    out,
    'oak',
    points.map(([a, b]) => f.P(a, b, -1.55)),
    oak,
  );
  if (lod > 1) {
    paint(out, 'metal', f, u - 0.044, u + 0.044, y, y + h - 0.39, -1.514, deep);
    for (const side of [-1, 1]) {
      const pos = u + side * w * 0.25;
      for (const yy of [0.18, 0.36, 0.59]) {
        paint(
          out,
          'oak',
          f,
          pos - w * 0.189,
          pos + w * 0.189,
          y + h * yy - 0.24,
          y + h * yy + 0.24,
          -1.486,
          umber,
        );
      }
    }
  }
}

function lancet(out, f, u, y, w, h, lod, frame = bright) {
  if (lod < 2) {
    const r = w / 2,
      rise = h * 0.35,
      spring = y + h - rise;
    const p = [
      [u - r, y],
      [u + r, y],
      ...pointedArch(r, rise, 3)
        .toReversed()
        .map(([x, v]) => [u + x, spring + v]),
    ];
    fan(
      out,
      'glass',
      p.map(([x, v]) => f.P(x, v, 0.068)),
      deep,
    );
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'pointed',
    rise: h * 0.37,
    glassSlot: 'glass',
    glass: deep,
    frameSlot: 'cut',
    frame,
    frameWidth: lod === 3 ? 0.19 : 0.12,
    frameDepth: 0.21,
    d: 0.072,
    sill: lod === 3,
    mullions: lod === 3 ? 1 : 0,
    transoms: lod === 3 ? 1 : 0,
  });
}

function gable(out, f, u, y, width, rise, d, lod) {
  const a = f.P(u - width / 2, y, d),
    b = f.P(u + width / 2, y, d),
    c = f.P(u, y + rise, d);
  tri(out, 'rose', a, b, c, pink);
  if (lod) {
    edging(out, 'cut', [a, c, b], lod === 3 ? 0.19 : 0.22, bright);
    if (lod > 1) {
      const A = f.P(u - width * 0.411, y + 0.027, d + 0.099);
      const B = f.P(u + width * 0.411, y + 0.027, d + 0.099);
      edging(out, 'rose', [A, f.P(u, y + rise * 0.81, d + 0.11), B], 0.114, darkRose);
    }
  }
}

function rib(out, f, u, base, top, w, lod) {
  if (lod < 3) {
    paint(out, 'cut', f, u - w / 2, u + w / 2, base, top, 0.19, bright);
    if (lod === 2) {
      paint(out, 'rose', f, u - w * 0.61, u + w * 0.61, base, base + 0.24, 0.23, pink);
      paint(out, 'rose', f, u - w * 0.64, u + w * 0.64, top - 0.24, top, 0.24, pink);
    }
    return;
  }
  jamb(out, 'cut', f, u - w * 0.71, u + w * 0.71, base, base + 0.27, 0.04, 0.33, pink);
  jamb(out, 'rose', f, u - w / 2, u + w / 2, base + 0.27, top - 0.32, 0.03, 0.26, blush);
  jamb(out, 'cut', f, u - w * 0.67, u + w * 0.67, top - 0.32, top, 0.02, 0.35, bright);
  if (lod === 3) paint(out, 'cut', f, u - 0.042, u + 0.042, base + 0.31, top - 0.33, 0.282, bright);
}

function archivolt(u, base, spring, r, rise, lod) {
  const n = [2, 3, 5, 9][lod];
  const curve = pointedArch(r, rise, n).map(([x, y]) => [u + x, spring + y]);
  return [[u - r, base], ...curve, [u + r, base]];
}

function archWall(out, f, start, end, base, top, width, height, lod, door = false) {
  const u = (start + end) / 2,
    r = width / 2,
    y = base + (door ? 0 : 0.62),
    rise = height * 0.37;
  const spring = y + height - rise;
  const path = archivolt(u, y, spring, r, rise, lod);
  const color = door ? rose : pink;
  if (!door) paint(out, 'rose', f, start, end, base, y, 0, color);
  paint(out, 'rose', f, start, u - r, y, top, 0, color);
  paint(out, 'rose', f, u + r, end, y, top, 0, color);
  for (let i = 2; i < path.length - 1; i++) {
    const [a, b] = path[i - 1],
      [c, d] = path[i];
    quad4(out, 'rose', f.P(a, b), f.P(c, d), f.P(c, top), f.P(a, top), color);
  }
  if (door) timberDoor(out, f, u, y, width, height, lod);
  if (lod > 0) {
    const d = door ? -1.56 : -0.46,
      track = door ? [0, 0.15, 0.31, 0.49] : lod === 3 ? [0.09, 0.25] : [0.11];
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [c, v] = path[i];
      if (lod === 3 || door)
        quad4(out, 'rose', f.P(a, b, d), f.P(c, v, d), f.P(c, v), f.P(a, b), darkRose);
      for (const w of track) {
        const sign = i === 1 ? -1 : i === path.length - 1 ? 1 : Math.sign((a + c) / 2 - u);
        const d0 = 0.085 + w * 0.52;
        quad4(
          out,
          'cut',
          f.P(a + sign * w, b + w * 0.52, d0),
          f.P(c + sign * w, v + w * 0.52, d0),
          f.P(c + sign * (w + 0.092), v + (w + 0.1) * 0.58, d0 + 0.06),
          f.P(a + sign * (w + 0.092), b + (w + 0.1) * 0.58, d0 + 0.06),
          bright,
        );
      }
    }
  }
}

function ornament(out, f, u, y, lod) {
  if (lod < 2) return;
  lancet(out, f, u, y, 1.02, 2.51, lod, pink);
  const a = f.P(u, y + 0.26, 0.16),
    b = f.P(u, y + 1.57, 0.23);
  stroke(out, 'cut', a, b, 0.39, bright);
  sphere(
    out,
    'cut',
    f.P(u, y + 1.69, 0.29),
    [0.166, 0.188, 0.159],
    bright,
    lod === 3 ? 9 : 5,
    lod === 3 ? 5 : 3,
  );
  if (lod === 3) {
    for (const s of [-1, 1])
      stroke(
        out,
        'rose',
        f.P(u + s * 0.11, y + 1.43, 0.23),
        f.P(u + s * 0.255, y + 0.7, 0.32),
        0.101,
        pink,
      );
  }
}

function base(out, lod) {
  const outer = outwardRing(site.ring.map((p) => Q(...p)));
  const sink = withFootprintCaps(out);
  if (
    !sink.addCap(
      'tile',
      'palette:#ffffff',
      outer,
      [],
      () => 9.51,
      [0, 1, 0],
      (p) => p,
      terracotta,
    )
  )
    throw new Error('Could not cap San Miguel parish footprint');
  const n = site.ring.length;
  for (let i = 0; i < n; i++) {
    const a = site.ring[i],
      b = site.ring[(i + 1) % n];
    if (i >= 11 && i <= 13) continue;
    const f = F(b, a);
    const front = i >= 8 && i <= 16;
    paint(out, front ? 'rose' : 'plaster', f, 0, f.length, -3.18, 9.51, 0, front ? rose : plaster);
    if (lod > 0 && !front && f.length > 5.3) {
      const count = Math.max(1, Math.floor(f.length / 7.8));
      for (let j = 0; j < count; j++) {
        const u = (f.length * (j + 0.5)) / count;
        lancet(out, f, u, 3.75, 1.25, 2.4, lod, stone);
        if (lod > 1)
          rib(
            out,
            f,
            Math.min(f.length - 0.3, u + (0.41 * f.length) / count),
            0.34,
            9.26,
            0.51,
            lod,
          );
      }
      paint(out, 'cut', f, 0.015, f.length - 0.015, 9.22, 9.48, 0.085, stone);
    }
  }
  const mid = fPortal.length / 2;
  archWall(out, fPortal, 0, fPortal.length, -0.31, 10.14, 6.54, 8.13, lod, true);
  const a = site.ring[11],
    b = site.ring[14];
  for (const f of [F([-6.343, -28.4], a), F(b, [6.883, -28.4])])
    paint(out, 'rose', f, 0, f.length, -3.18, 9.58, 0, rose);
  gable(out, fPortal, mid, 8.24, 11.35, 4.9, 0.36, lod);
  for (const side of [-1, 1]) {
    for (const [t, y] of [
      [0.37, 1.6],
      [0.42, 4.26],
    ])
      ornament(out, fPortal, mid + side * fPortal.length * t, y, lod);
    if (lod > 0) rib(out, fPortal, mid + side * 5.8, 0.05, 9.22, 0.61, lod);
  }
}

function octagonStage(out, b, y0, y1, r, lod, rows, withBells = false) {
  const fs = edges(b);
  for (const f of fs) {
    const count = f.length > 11 ? rows[0] : f.length > 7 ? rows[1] : rows[2];
    const span = f.length / count,
      width = span * (lod === 0 ? 0.63 : 0.71);
    for (let i = 0; i < count; i++) {
      archWall(out, f, i * span, (i + 1) * span, y0, y1, width, y1 - y0 - 1.54, lod);
      if (lod > 1 && f.length > 5)
        gable(out, f, (i + 0.5) * span, y1 - 0.88, span * 0.89, 0.89, 0.33, lod);
      if (lod === 3) {
        const u = (i + 0.5) * span,
          y = y0 + 0.62;
        paint(
          out,
          'metal',
          f,
          u - width * 0.51,
          u + width * 0.51,
          y + 0.74,
          y + 0.831,
          0.11,
          bronze,
        );
        for (let j = 0; j < 6; j++) {
          const v = u + ((j + 0.5) / 6 - 0.5) * width;
          paint(out, 'metal', f, v - 0.02, v + 0.02, y + 0.02, y + 0.76, 0.102, bronze);
        }
        if (withBells && f.length > 11 && f.normal[0] * south[0] + f.normal[1] * south[1] < -0.68) {
          const [a, , z] = f.P(u, 0, -1.06);
          lathe(
            out,
            'metal',
            [a, z],
            [
              [y + 0.11, 0.62, 0.62],
              [y + 0.26, 0.59, 0.59],
              [y + 0.84, 0.42, 0.42],
              [y + 1.48, 0.28, 0.28],
              [y + 1.56, 0.09, 0.09],
            ],
            11,
            bronze,
          );
        }
      }
    }
    if (lod > 0)
      for (let i = 0; i < count; i++)
        rib(out, f, Math.max(0.19, i * span), y0 + 0.18, y1 - 0.15, r, lod);
  }
}

function cross(out, x, y, z, lod) {
  const width = lod === 0 ? 0.12 : 0.09;
  stroke(out, 'metal', P(x, y, z), P(x, y + 1.91, z), width, deep);
  stroke(out, 'metal', P(x - 0.64, y + 1.28, z), P(x + 0.64, y + 1.28, z), width, deep);
}

function pinnacle(out, x, z, y, h, r, lod) {
  const n = lod === 0 ? 4 : lod === 3 ? 9 : 6;
  const section =
    lod === 0
      ? [
          [y, r],
          [y + h * 0.25, r * 0.91],
          [y + h, 0.01],
        ]
      : [
          [y, r],
          [y + h * 0.18, r * 1.05],
          [y + h * 0.24, r * 0.91],
          [y + h * 0.55, r * 0.64],
          [y + h * 0.84, r * 0.35],
          [y + h, 0.01],
        ];
  radial(out, 'rose', x, z, section, n, pink);
  if (lod > 1) {
    const q = ring(x, z, r * 0.82, 4, Math.PI / 4);
    for (const [px, pz] of q)
      radial(
        out,
        'cut',
        px,
        pz,
        [
          [y + h * 0.19, r * 0.21],
          [y + h * 0.29, r * 0.2],
          [y + h * 0.42, 0.011],
        ],
        lod === 3 ? 6 : 4,
        bright,
      );
  }
}

function spire(out, lod) {
  const x = xTower,
    z = zTower,
    y = 32.7,
    n = lod === 0 ? 6 : 8;
  const levels =
    lod === 0
      ? [
          [y, 4.32],
          [y + 4.63, 2.3],
          [46.2, 0.44],
        ]
      : [
          [y, 4.32],
          [y + 1.08, 3.93],
          [y + 3.19, 3.02],
          [y + 5.48, 2.27],
          [y + 7.95, 1.54],
          [y + 10.1, 0.91],
          [46.16, 0.42],
        ];
  radial(out, 'rose', x, z, levels, n, pink, { rotation: Math.PI / 8 });
  if (lod > 0) {
    const r0 = ring(x, z, 4.32, 8);
    for (const [i, p] of r0.entries()) {
      const cosine = (p[0] - x) / 4.32,
        sine = (p[1] - z) / 4.32;
      const path = (lod === 1 ? [levels[0], levels.at(-1)] : levels).map(([yy, r]) =>
        P(x + cosine * (r + 0.026), yy, z + sine * (r + 0.026)),
      );
      edging(out, 'cut', path, lod === 3 ? 0.166 : 0.18, bright);
      if (lod > 1)
        for (let j = 0; j < 6; j++) {
          const s = (j + 0.4) / 7,
            rr = 4.25 * (1 - s) + 0.39 * s,
            yy = y + (46.03 - y) * s;
          radial(
            out,
            'cut',
            x + cosine * (rr + 0.046),
            z + sine * (rr + 0.046),
            [
              [yy - 0.11, 0.18],
              [yy + 0.17, 0.2],
              [yy + 0.52, 0.01],
            ],
            lod === 3 ? 5 : 4,
            bright,
          );
        }
      if (lod === 3) {
        const side = F(r0[(i + 1) % r0.length], p);
        const u = side.length * 0.5;
        for (const [v, radius] of [
          [y + 0.4, 0.4],
          [y + 1.76, 0.34],
        ]) {
          const yRatio = (v - y) / 13.46,
            d = -(1 - yRatio) * 0.11 - yRatio * 3.86;
          fan(
            out,
            'glass',
            Array.from({ length: 9 }, (_, k) => {
              const a = (k * Math.PI * 2) / 9;
              return side.P(u + Math.cos(a) * radius, v + Math.sin(a) * radius, d);
            }),
            darkRose,
          );
        }
      }
    }
  }
  radial(
    out,
    'cut',
    x,
    z,
    [
      [46.11, 0.57],
      [46.57, 0.54],
      [46.72, 0.31],
      [47.16, 0.26],
    ],
    lod === 0 ? 4 : 8,
    bright,
  );
  cross(out, x, 47.12, z, lod);
}

function mainTower(out, lod) {
  const lower = [-8.98, 6.08, -27.12, -14.73];
  const crop = F([lower[1], lower[2]], [lower[0], lower[2]]);
  box(out, 'rose', lower, 9.43, 18.23, rose);
  const center = crop.length / 2;
  if (lod > 0) {
    for (const u of [center - 4.11, center + 4.11]) lancet(out, crop, u, 11.95, 2.45, 3.83, lod);
    ornament(out, crop, center, 12.83, lod);
    for (const u of [0.39, center - 2.25, center + 2.25, crop.length - 0.39])
      rib(out, crop, u, 10.28, 17.91, 0.62, lod);
  }
  gable(out, crop, center, 15.96, 11.06, 4.58, 0.28, lod);
  box(
    out,
    'cut',
    [lower[0] - 0.16, lower[1] + 0.16, lower[2] - 0.17, lower[3] + 0.17],
    18.12,
    18.61,
    bright,
  );
  const stage1 = loop(-8.66, 5.68, -26.72, -14.91);
  const stage2 = loop(-7.74, 4.79, -25.83, -15.21);
  octagonStage(out, stage1, 18.58, 25.92, 0.42, lod, lod === 0 ? [2, 1, 1] : [4, 3, 2], true);
  octagonStage(out, stage2, 26.36, 32.66, 0.37, lod, lod === 0 ? [2, 1, 1] : [4, 3, 2]);
  box(out, 'cut', [-8.97, 6.0, -27.03, -14.58], 25.78, 26.43, blush);
  box(out, 'rose', [-7.93, 4.99, -26.03, -15.04], 32.49, 32.94, pink);
  for (const [i, [x, z]] of [
    [-8.65, -26.13],
    [5.81, -26.09],
    [-8.28, -15.73],
    [5.29, -15.58],
  ].entries()) {
    const stem =
      lod === 0
        ? [
            [-0.12, 1.09],
            [18.41, 0.81],
            [32.72, 0.44],
          ]
        : lod === 1
          ? [
              [-0.12, 1.09],
              [9.67, 1.13],
              [18.41, 0.87],
              [32.72, 0.44],
            ]
          : [
              [-0.12, 1.09],
              [9.38, 1.06],
              [9.67, 1.24],
              [17.78, 0.8],
              [18.41, 1.01],
              [25.61, 0.58],
              [26.37, 0.75],
              [32.72, 0.44],
            ];
    radial(out, 'rose', x, z, stem, [4, 6, 10, 14][lod], i % 2 === 0 ? blush : rose);
    if (lod === 3) {
      const off = i % 2 === 0 ? -1 : 1;
      for (const [v, n] of [
        [0.65, -0.52],
        [0.88, 0.08],
        [0.55, 0.55],
      ]) {
        radial(
          out,
          'cut',
          x + off * v,
          z + n,
          [
            [0.56, 0.138],
            [8.88, 0.122],
            [9.18, 0.194],
            [9.55, 0.184],
          ],
          7,
          bright,
        );
        radial(
          out,
          'cut',
          x + off * v * 0.81,
          z + n * 0.89,
          [
            [10.1, 0.103],
            [16.75, 0.095],
            [17.07, 0.17],
            [17.46, 0.158],
          ],
          7,
          bright,
        );
      }
    }
    pinnacle(out, x, z, 32.62, 7.34, 1.02, lod);
  }
  spire(out, lod);
}

function sideTower(out, x, z, lod, east) {
  const p = east ? 0.3 : 0,
    w = 2.62;
  const body = loop(x - w, x + w, z - w, z + w);
  poly(out, 'rose', body, 0.11, 16.31 + p, blush);
  if (lod) {
    for (const f of edges(body)) lancet(out, f, f.length / 2, 8.37 + p, 1.7, 3.84, lod);
  }
  const wings = loop(x - w * 0.83, x + w * 0.83, z - w * 0.83, z + w * 0.83);
  octagonStage(out, wings, 16.21 + p, 22.63 + p, 0.26, lod, [2, 1, 1]);
  if (lod > 0)
    octagonStage(
      out,
      loop(x - 1.82, x + 1.82, z - 1.82, z + 1.82),
      23.02 + p,
      28.36 + p,
      0.27,
      lod,
      [1, 1, 1],
    );
  else box(out, 'rose', [x - 1.82, x + 1.82, z - 1.82, z + 1.82], 22.62 + p, 28.33 + p, blush);
  const cap =
    lod === 0
      ? [
          [22.49 + p, 2.59],
          [23.08 + p, 2.35],
        ]
      : [
          [22.49 + p, 2.59],
          [22.83 + p, 2.68],
          [23.08 + p, 2.35],
        ];
  radial(out, 'cut', x, z, cap, lod === 0 ? 4 : 8, bright);
  const cornerTops = [
    [x - 1.98, z - 1.93],
    [x + 1.98, z - 1.93],
    [x - 1.98, z + 1.93],
    [x + 1.98, z + 1.93],
  ];
  for (const [px, pz] of lod === 0 ? cornerTops.slice(0, 2) : cornerTops)
    pinnacle(out, px, pz, 28.17 + p, 5.3, 1.06, lod);
  pinnacle(out, x, z, 27.75 + p, 10.65 + p, 2.19, lod);
}

function colonialChurch(out, lod) {
  const nave = [-8.87, 14.56, -14.72, 43.87];
  const choir = loop(-7.62, 20.01, 31.88, 43.78);
  box(out, 'plaster', nave, 9.47, 14.81, plaster, { top: false });
  poly(out, 'plaster', choir, 9.4, 12.4, plaster, { topSlot: 'tile', topColor: terracotta });
  gableRoof(out, 'tile', Q(2.845, -14.69), Q(2.845, 43.83), 23.44, 14.75, 17.6, terracotta, {
    overhang: 0.16,
    endSlot: 'plaster',
    endColor: stone,
  });
  const crossWing = [-22.42, 18.79, 10.87, 25.74];
  box(out, 'plaster', crossWing, 9.45, 13.27, plaster, { topSlot: 'tile', topColor: terracotta });
  const x = -0.38,
    z = 19.32,
    r = 5.19,
    n = [5, 12, 16, 24][lod];
  poly(out, 'rose', ring(x, z, r, n), 15.7, 20.34, stone, { top: false });
  radial(
    out,
    'tile',
    x,
    z,
    [
      [20.23, 5.24],
      [20.69, 5.26],
      [22.76, 4.27],
      [23.87, 2.44],
      [24.19, 1.17],
    ],
    n,
    terracotta,
  );
  radial(
    out,
    'cut',
    x,
    z,
    [
      [24.17, 1.19],
      [24.58, 0.93],
      [26.09, 0.84],
      [26.43, 1.09],
      [26.97, 0.071],
    ],
    lod === 0 ? 6 : 8,
    bright,
  );
  cross(out, x, 26.95, z, lod);
  if (lod > 0) {
    for (const f of edges(ring(x, z, r, lod === 1 ? 8 : 12)))
      lancet(out, f, f.length * 0.5, 17.17, 0.76, 1.98, lod, stone);
    for (const f of [F([14.59, 31.82], [14.58, -12]), F([-8.94, -12], [-8.94, 31.8])]) {
      for (let i = 0; i < 4; i++) {
        const u = ((i + 0.51) * f.length) / 4;
        lancet(out, f, u, 10.31, 1.36, 3.16, lod, stone);
        if (lod > 1) rib(out, f, ((i + 0.08) * f.length) / 4, 9.61, 14.62, 0.82, lod);
      }
    }
  }
}

function build(out, lod) {
  base(out, lod);
  colonialChurch(out, lod);
  mainTower(out, lod);
  sideTower(out, -11.21, -19.4, lod, false);
  sideTower(out, 9.98, -19.81, lod, true);
}
export const buildMaster = outward((out) => build(out, 3), { grade: -2 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
