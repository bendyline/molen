import {
  abox,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.83 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.61 },
  floor: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};

const color = {
  wall: rgb('955843'),
  rear: rgb('9c624a'),
  shade: rgb('83513f'),
  stone: rgb('a87960'),
  white: rgb('e9e4d7'),
  cream: rgb('d5d0bd'),
  plaster: rgb('e5e1d1'),
  roof: rgb('797d79'),
  rearRoof: rgb('a6a69f'),
  glass: rgb('536161'),
  shutter: rgb('394741'),
  door: rgb('513d36'),
};
const { u, v } = site.axes;
const toWorld = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const orient = (target) => ({
  addTriangle(s, m, p, n, uv, c) {
    target.addTriangle(s, m, p.map(toWorld), toWorld(n), uv, c);
  },
  addQuad(s, m, p, n, uv, c) {
    target.addQuad(s, m, p.map(toWorld), toWorld(n), uv, c);
  },
});
const lower = -0.91,
  entry = 0.105,
  upper = 3.34,
  columnsTop = 6.79,
  eave = 7.84,
  ridge = 10.55;
const frontX = 6.35,
  edgeX = 9.5,
  backX = -9.49,
  bound = 5.945;
const columnZ = [-5.36, -3.155, -1.04, 1.04, 3.155, 5.36];

function plate(out, slot, F, a, b, y, h, d, c) {
  if (b - a < 0.001 || h - y < 0.001) return;
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, h, d), F.P(a, h, d), c);
}

function fillOpening(out, F, x, y, h, w, door, detail, d) {
  const a = x - w / 2,
    b = x + w / 2,
    P = F.P;
  if (door) {
    plate(out, 'timber', F, a, b, y, h, d, color.door);
    if (y < 1) fanlight(out, F, x, h - 0.47, 0.49, d + 0.028, detail);
    else plate(out, 'glass', F, a + 0.16, b - 0.16, y + 0.71, h - 0.19, d + 0.026, color.glass);
  } else {
    out.addQuad(
      'glass',
      'metric:uv',
      [P(a, y, d), P(b, y, d), P(b, h, d), P(a, h, d)],
      [F.normal[0], 0, F.normal[1]],
      [
        [0.12, 0.13],
        [0.88, 0.13],
        [0.88, 0.87],
        [0.12, 0.87],
      ],
      color.glass,
    );
  }
  if (detail === 0) return;
  const band = (a, b, y, h) => plate(out, 'trim', F, a, b, y, h, d + 0.035, color.white);
  band(a - 0.078, a + 0.033, y, h + 0.062);
  band(b - 0.033, b + 0.078, y, h + 0.062);
  band(a - 0.074, b + 0.077, h - 0.035, h + 0.071);
  if (!door) {
    fbox(out, 'trim', F, a - 0.14, b + 0.14, y - 0.09, y + 0.023, 0, 0.125, color.cream);
    band(x - 0.021, x + 0.021, y, h);
    const count = detail > 1 ? 6 : 3;
    for (let i = 1; i < count; i++) {
      const wy = y + ((h - y) * i) / count;
      band(a, b, wy - 0.017, wy + 0.017);
    }
    if (detail > 1)
      for (const [l, r] of [
        [a - 0.46, a - 0.085],
        [b + 0.085, b + 0.46],
      ]) {
        fbox(out, 'timber', F, l, r, y + 0.046, h - 0.012, 0, 0.038, color.shutter);
        if (detail > 2)
          for (let i = 1; i <= 8; i++) {
            const v = y + ((h - y) * i) / 10;
            plate(out, 'timber', F, l + 0.043, r - 0.044, v, v + 0.014, 0.04, rgb('465449'));
          }
      }
  } else {
    for (const z of [y + 0.2, y + 0.85, h - 0.13]) band(a + 0.1, b - 0.1, z, z + 0.045);
    band(x - 0.024, x + 0.024, y + 0.16, h - 0.2);
  }
}

function fanlight(out, F, x, y, r, d, detail) {
  const P = F.P;
  const pts = roundArch(r, detail > 1 ? 16 : 8);
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = pts[i],
      [A, B] = pts[i + 1],
      k = 1 + 0.076 / r;
    tri(out, 'glass', P(x, y, d), P(x + A, y + B, d), P(x + a, y + b, d), color.glass);
    quad4(
      out,
      'trim',
      P(x + a, y + b, d + 0.039),
      P(x + A, y + B, d + 0.039),
      P(x + A * k, y + B * k, d + 0.063),
      P(x + a * k, y + b * k, d + 0.063),
      color.white,
    );
  }
  fbox(out, 'trim', F, x - r - 0.08, x + r + 0.08, y - 0.052, y + 0.016, d, d + 0.088, color.white);
  if (detail > 0)
    for (let i = 1; i < 8; i++) {
      const a = (i * Math.PI) / 8;
      railMember(out, F, [x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], d + 0.072, 0.013);
    }
  if (detail > 1)
    for (const ratio of [0.31, 0.69])
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = pts[i],
          [A, B] = pts[i + 1];
        railMember(
          out,
          F,
          [x + a * ratio, y + b * ratio],
          [x + A * ratio, y + B * ratio],
          d + 0.075,
          0.013,
        );
      }
}

function wall(out, F, lo, hi, rows, detail, c = color.wall) {
  let last = lo;
  for (const { y, h, bays } of rows) {
    plate(out, 'masonry', F, 0, F.length, last, y, 0, c);
    let start = 0;
    for (const [x, w, door] of bays) {
      const a = x - w / 2,
        b = x + w / 2,
        P = F.P,
        d = detail > 0 ? -0.14 : -0.012;
      plate(out, 'masonry', F, start, a, y, h, 0, c);
      quad4(out, 'masonry', P(a, y, d), P(a, h, d), P(a, h, 0), P(a, y, 0), color.shade);
      quad4(out, 'masonry', P(b, y, 0), P(b, h, 0), P(b, h, d), P(b, y, d), color.shade);
      fillOpening(out, F, x, y, h, w, door, detail, d);
      start = b;
    }
    plate(out, 'masonry', F, start, F.length, y, h, 0, c);
    last = h;
  }
  plate(out, 'masonry', F, 0, F.length, last, hi, 0, c);
}

function body(out, detail) {
  const front = wallFace([frontX, bound], [frontX, -bound]);
  const upperBays = [
    [3.38, 1.03, false],
    [5.945, 1.04, true],
    [8.51, 1.03, false],
  ];
  const lowerBays = [
    [1.63, 1.09, false],
    [3.76, 1.14, false],
    [5.945, 1.29, true],
    [8.13, 1.11, false],
    [10.26, 1.07, true],
  ];
  if (detail === 0) plate(out, 'masonry', front, 0, front.length, lower, eave, 0, color.wall);
  else
    wall(
      out,
      front,
      lower,
      eave,
      [
        { y: 0.34, h: 2.56, bays: lowerBays },
        { y: upper + 0.32, h: 6.23, bays: upperBays },
      ],
      detail,
    );
  const center = front.length / 2;
  fbox(
    out,
    'timber',
    front,
    center - 0.64,
    center + 0.64,
    0.39,
    2.52,
    -0.085,
    -0.009,
    color.shutter,
  );
  if (detail > 1)
    for (let i = 1; i < 16; i++) {
      const y = 0.43 + i * 0.124;
      plate(
        out,
        'timber',
        front,
        center - 0.58,
        center + 0.58,
        y,
        y + 0.016,
        -0.005,
        rgb('48504a'),
      );
    }
  for (const side of [-1, 1]) {
    const a = [backX, side * bound],
      b = [frontX, side * bound];
    const F = side > 0 ? wallFace(a, b) : wallFace(b, a);
    const windows = [
      [F.length * 0.15, 1.02, false],
      [F.length * 0.38, 1.08, false],
      [F.length * 0.61, 1.03, false],
      [F.length * 0.85, 1.12, false],
    ];
    if (detail === 0) plate(out, 'masonry', F, 0, F.length, lower, eave, 0, color.wall);
    else
      wall(
        out,
        F,
        lower,
        eave,
        [
          { y: 0.73, h: 2.67, bays: windows },
          { y: 4.07, h: 6.14, bays: windows },
        ],
        detail,
      );
    fbox(
      out,
      'trim',
      F,
      -0.04,
      F.length + 0.04,
      eave - 0.38,
      eave - 0.03,
      -0.08,
      0.18,
      color.cream,
    );
  }
  const back = wallFace([backX, -bound], [backX, bound]);
  plate(out, 'masonry', back, 0, back.length, 4.56, eave, 0, color.shade);
  tri(
    out,
    'masonry',
    back.P(0, eave, 0),
    back.P(back.length, eave, 0),
    back.P(back.length / 2, ridge, 0),
    color.wall,
  );
  rearRange(out, -20.73, -9.34, -18.13, 18.72, 5.67, detail);
  rearRange(out, -9.39, -6.94, -9.29, -5.83, 5.52, detail);
  rearRange(out, -24.86, -20.71, -7.6, 7.74, 3.59, detail);
}

function rearRange(out, x, X, z, Z, roof, detail) {
  const outline = [
    [x, z],
    [x, Z],
    [X, Z],
    [X, z],
  ];
  for (let i = 0; i < outline.length; i++) {
    const F = wallFace(outline[i], outline[(i + 1) % outline.length]);
    const count = Math.min(10, Math.max(1, Math.round(F.length / 3.2))),
      room = F.length / count;
    const bays = Array.from({ length: count }, (_, i) => [
      room * (i + 0.5),
      Math.min(1.11, room * 0.49),
      false,
    ]);
    // The reading room’s exterior garden steps end at this west doorway.
    const readingRoomDoor = roof < 4 && i === 0;
    if (readingRoomDoor) bays[Math.floor(count / 2)] = [0.74 - z, 1.39, true];
    const windows =
      roof > 4
        ? [
            { y: 0.45, h: 1.99, bays },
            { y: 2.82, h: 4.72, bays },
          ]
        : [{ y: readingRoomDoor ? 0.26 : 0.66, h: 2.96, bays }];
    if (detail <= 1) {
      plate(out, 'masonry', F, 0, F.length, lower, roof, 0, color.rear);
      if (detail === 1)
        for (const { y, h, bays } of windows)
          for (const [center, width] of bays)
            plate(
              out,
              'glass',
              F,
              center - width / 2,
              center + width / 2,
              y,
              h,
              0.011,
              color.glass,
            );
    } else wall(out, F, lower, roof, windows, detail === 2 ? 1 : detail, color.rear);
    fbox(out, 'trim', F, 0, F.length, roof - 0.29, roof - 0.033, -0.06, 0.113, color.cream);
    fbox(
      out,
      'trim',
      F,
      -0.05,
      F.length + 0.05,
      roof - 0.03,
      roof + 0.12,
      -0.104,
      0.17,
      color.white,
    );
  }
  abox(
    out,
    'metal',
    [x - 0.04, roof - 0.08, z - 0.042],
    [X + 0.04, roof, Z + 0.044],
    color.rearRoof,
    { bottom: false },
  );
}

function post(out, x, z, detail) {
  const profile =
    detail === 0
      ? [
          [upper, 0.227],
          [columnsTop, 0.201],
        ]
      : detail === 1
        ? [
            [upper, 0.274],
            [upper + 0.125, 0.225],
            [columnsTop - 0.19, 0.189],
            [columnsTop, 0.27],
          ]
        : [
            [upper, 0.269],
            [upper + 0.101, 0.269],
            [upper + 0.136, 0.24],
            [upper + 0.188, 0.235],
            [columnsTop - 0.345, 0.187],
            [columnsTop - 0.235, 0.197],
            [columnsTop - 0.179, 0.228],
            [columnsTop - 0.087, 0.261],
            [columnsTop, 0.262],
          ];
  lathe(
    out,
    'trim',
    [x, z],
    profile.map(([y, r]) => [y, r, r]),
    [6, 10, 16, 22][detail],
    color.white,
    { capTop: false },
  );
  if (detail > 0)
    abox(
      out,
      'trim',
      [x - 0.29, columnsTop - 0.115, z - 0.29],
      [x + 0.29, columnsTop, z + 0.29],
      color.white,
      { bottom: false },
    );
}
function railMember(out, F, a, b, depth, w) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy),
    u = (dy / l) * w,
    v = (-dx / l) * w;
  quad4(
    out,
    'trim',
    F.P(a[0] - u, a[1] - v, depth),
    F.P(b[0] - u, b[1] - v, depth),
    F.P(b[0] + u, b[1] + v, depth),
    F.P(a[0] + u, a[1] + v, depth),
    color.white,
  );
  quad4(
    out,
    'trim',
    F.P(a[0] + u, a[1] + v, depth - 0.04),
    F.P(b[0] + u, b[1] + v, depth - 0.04),
    F.P(b[0] - u, b[1] - v, depth - 0.04),
    F.P(a[0] - u, a[1] - v, depth - 0.04),
    color.cream,
  );
}

function railing(out, F, detail) {
  const groups = Math.max(1, Math.round(F.length / 3.35));
  for (const [h, d, r] of [
    [upper + 0.08, 0.05, 0.079],
    [upper + 0.77, 0.099, 0.102],
  ]) {
    fbox(out, 'trim', F, 0, F.length, h, h + r, -d, d, color.white, { bottom: detail > 0 });
  }
  for (let i = 0; i <= groups; i++) {
    const x = (F.length * i) / groups;
    fbox(
      out,
      'trim',
      F,
      Math.max(0, x - 0.08),
      Math.min(F.length, x + 0.08),
      upper + 0.07,
      upper + 0.9,
      -0.082,
      0.082,
      color.white,
    );
  }
  if (detail === 0) return;
  for (let i = 0; i < groups; i++) {
    const x = (F.length * i) / groups + 0.11,
      b = (F.length * (i + 1)) / groups - 0.11;
    const y = upper + 0.156,
      h = upper + 0.79;
    railMember(out, F, [x, y], [b, h], 0.035, 0.025);
    railMember(out, F, [x, h], [b, y], 0.054, 0.024);
    if (detail > 1) {
      const w = (b - x) * 0.27,
        g = (y + h) / 2,
        c = (x + b) / 2;
      railMember(out, F, [x, g], [c - w * 0.2, y], 0.039, 0.021);
      railMember(out, F, [x, g], [c - w * 0.2, h], 0.039, 0.021);
      railMember(out, F, [b, g], [c + w * 0.2, y], 0.039, 0.021);
      railMember(out, F, [b, g], [c + w * 0.2, h], 0.039, 0.021);
    }
  }
}

function arcade(out, detail) {
  const F = wallFace([edgeX, bound], [edgeX, -bound]);
  const P = F.P,
    rise = 3.04,
    spring = 2.07;
  const left = columnZ.map((z) => z + bound);
  const depth = 0.45;
  const pillar = (a, b) => {
    fbox(out, 'trim', F, a, b, entry, spring, -depth, 0.044, color.plaster);
    if (detail === 0) return;
    fbox(
      out,
      'floor',
      F,
      a - 0.045,
      b + 0.045,
      entry - 0.041,
      entry + 0.094,
      -depth - 0.03,
      0.095,
      color.cream,
    );
    fbox(
      out,
      'trim',
      F,
      a - 0.056,
      b + 0.056,
      spring - 0.106,
      spring + 0.006,
      -depth - 0.05,
      0.086,
      color.white,
    );
  };
  let start = 0;
  for (let i = 0; i < left.length - 1; i++) {
    const c = (left[i] + left[i + 1]) / 2,
      r = (left[i + 1] - left[i]) / 2 - 0.232;
    pillar(start, c - r);
    const shape = roundArch(r, detail > 1 ? 14 : detail > 0 ? 8 : 5);
    for (let j = 0; j < shape.length - 1; j++) {
      const [a, y] = shape[j],
        [b, Y] = shape[j + 1];
      const y0 = spring + y,
        y1 = spring + Y;
      quad4(
        out,
        'trim',
        P(c + a, y0, 0),
        P(c + b, y1, 0),
        P(c + b, rise, 0),
        P(c + a, rise, 0),
        color.white,
      );
      quad4(
        out,
        'trim',
        P(c + b, y1, -depth),
        P(c + a, y0, -depth),
        P(c + a, rise, -depth),
        P(c + b, rise, -depth),
        color.cream,
      );
      quad4(
        out,
        'trim',
        P(c + b, y1, 0),
        P(c + a, y0, 0),
        P(c + a, y0, -depth),
        P(c + b, y1, -depth),
        color.cream,
      );
      if (detail > 0) {
        const s = 1 + 0.078 / r;
        quad4(
          out,
          'trim',
          P(c + a, y0, 0.054),
          P(c + b, y1, 0.054),
          P(c + b * s, spring + Y * s, 0.067),
          P(c + a * s, spring + y * s, 0.067),
          color.white,
        );
      }
    }
    if (detail > 1)
      fbox(
        out,
        'floor',
        F,
        c - 0.053,
        c + 0.053,
        spring + r - 0.04,
        spring + r + 0.091,
        0.035,
        0.098,
        color.cream,
      );
    start = c + r;
  }
  pillar(start, F.length);
  for (const [lo, hi, d] of [
    [rise, 3.16, 0.072],
    [3.16, 3.28, 0.13],
    [3.27, upper, 0.176],
  ])
    fbox(out, 'trim', F, -0.11, F.length + 0.11, lo, hi, -depth, d, color.white);
}

function porch(out, detail) {
  abox(out, 'floor', [frontX, lower, -bound], [edgeX, entry, bound], color.stone, {
    bottom: false,
  });
  for (const [x, z, y] of [
    [frontX + 0.38, -4.29, entry + 0.105],
    [frontX + 0.19, -4.29, entry + 0.215],
  ])
    abox(out, 'floor', [frontX, entry, z - 0.61], [x, y, z + 0.61], color.cream, { bottom: false });
  abox(out, 'trim', [frontX, upper - 0.24, -bound], [edgeX, upper, bound], color.cream, {
    bottom: true,
  });
  arcade(out, detail);
  for (const z of columnZ) post(out, edgeX - 0.31, z, detail);
  railing(out, wallFace([edgeX - 0.39, bound], [edgeX - 0.39, -bound]), detail);
  for (const z of [-bound + 0.043, bound - 0.043]) {
    const a = [frontX + 0.012, z],
      b = [edgeX - 0.39, z];
    railing(out, z > 0 ? wallFace(a, b) : wallFace(b, a), detail);
  }
  const face = wallFace([edgeX, bound], [edgeX, -bound]);
  fbox(
    out,
    'trim',
    face,
    -0.045,
    face.length + 0.045,
    columnsTop,
    eave - 0.13,
    -(edgeX - frontX),
    0.13,
    color.plaster,
    { bottom: true },
  );
  for (const [y, h, d] of [
    [columnsTop, 6.82, 0.15],
    [6.83, 6.99, 0.17],
    [7.33, 7.4, 0.24],
    [7.46, 7.59, 0.32],
    [7.61, eave, 0.39],
  ]) {
    fbox(out, 'trim', face, -d, face.length + d, y, h, -0.038, d, color.white);
  }
  if (detail > 0)
    for (let i = 0; i < 15; i++) {
      const at = (face.length * (i + 0.5)) / 15;
      for (let j = -1; j <= 1; j++) {
        const c = at + j * 0.059;
        fbox(out, 'trim', face, c - 0.016, c + 0.016, 7.01, 7.3, 0.12, 0.19, color.white);
      }
      if (detail > 1)
        fbox(out, 'trim', face, at - 0.104, at + 0.104, 6.952, 7.019, 0.143, 0.19, color.cream);
    }
  gableRoof(out, 'metal', [edgeX, 0], [backX, 0], bound * 2, eave, ridge, color.roof, {
    overhang: 0.13,
    ends: [false, false],
  });
  const h = face.length / 2;
  const centerY = eave + 0.39,
    w = 1.19;
  const top = (x) => eave + (ridge - eave) * (1 - Math.abs(x - h) / h);
  tri(
    out,
    'trim',
    face.P(0, eave, 0),
    face.P(h - w, eave, 0),
    face.P(h - w, top(h - w), 0),
    color.white,
  );
  tri(
    out,
    'trim',
    face.P(h + w, eave, 0),
    face.P(face.length, eave, 0),
    face.P(h + w, top(h + w), 0),
    color.white,
  );
  plate(out, 'trim', face, h - w, h + w, eave, centerY, 0, color.white);
  const ring = roundArch(w, detail > 1 ? 16 : 8);
  for (let i = 0; i < ring.length - 1; i++) {
    const [x, y] = ring[i],
      [X, Y] = ring[i + 1];
    quad4(
      out,
      'trim',
      face.P(h + x, centerY + y, 0),
      face.P(h + X, centerY + Y, 0),
      face.P(h + X, top(h + X), 0),
      face.P(h + x, top(h + x), 0),
      color.white,
    );
  }
  fanlight(out, face, h, centerY, w, -0.004, detail);
  for (const [a, b, y, Y] of [
    [-0.16, h, eave, ridge],
    [h, face.length + 0.16, ridge, eave],
  ]) {
    quad4(
      out,
      'trim',
      face.P(a, y - 0.08, 0.185),
      face.P(b, Y - 0.08, 0.185),
      face.P(b, Y + 0.13, 0.218),
      face.P(a, y + 0.13, 0.218),
      color.white,
    );
  }
  if (detail > 1)
    for (let i = 0; i < 46; i++) {
      const u = ((i + 0.5) * face.length) / 46;
      const h0 = eave + (ridge - eave) * (1 - Math.abs(u - h) / h) - 0.12;
      fbox(
        out,
        'trim',
        face,
        u - 0.057,
        u + 0.057,
        h0 - 0.17,
        h0 - 0.066,
        0.065,
        0.196,
        color.cream,
      );
    }
  if (detail > 0)
    for (const [x, z, lo, h] of [[2.01, -0.21, 10.05, 11.04]]) {
      abox(out, 'masonry', [x - 0.49, lo, z - 0.43], [x + 0.49, h, z + 0.43], color.wall, {
        bottom: false,
      });
      abox(out, 'masonry', [x - 0.56, h - 0.16, z - 0.49], [x + 0.56, h, z + 0.49], color.shade, {
        bottom: false,
      });
    }
}

function build(target, detail) {
  const out = orient(target);
  body(out, detail);
  porch(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export function buildMaster(out) {
  buildCloseup(out);
}
