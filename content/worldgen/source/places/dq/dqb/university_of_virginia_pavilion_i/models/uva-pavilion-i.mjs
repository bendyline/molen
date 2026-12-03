import {
  abox,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.84 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.76 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.61 },
  floor: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
};

const color = {
  wall: rgb('975a43'),
  rear: rgb('986348'),
  shade: rgb('83513f'),
  stone: rgb('b5a888'),
  white: rgb('e9e4d7'),
  cream: rgb('d5d0bd'),
  plaster: rgb('e5e1d1'),
  slate: rgb('808681'),
  rearRoof: rgb('938071'),
  glass: rgb('536161'),
  shutter: rgb('394741'),
  door: rgb('76473e'),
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
const lower = -0.64,
  entry = 0.48,
  upper = 3.67,
  columnsTop = 6.79,
  eave = 8.01,
  ridge = 10.54;
const frontX = 3.15,
  edgeX = 7.78,
  backX = -7.81,
  wingBack = -15.82,
  bound = 7.03;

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
    plate(out, 'glass', F, a + 0.17, b - 0.17, h - 0.68, h - 0.21, d + 0.025, color.glass);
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
  const bays = [
    [2.48, 1.22, false],
    [7.03, 1.34, true],
    [11.57, 1.22, false],
  ];
  wall(
    out,
    front,
    lower,
    eave,
    [
      { y: entry + 0.075, h: 2.72, bays },
      { y: upper + 0.055, h: 5.85, bays },
    ],
    detail,
  );
  for (const side of [-1, 1]) {
    const a = [backX, side * bound],
      b = [frontX, side * bound];
    const F = side > 0 ? wallFace(a, b) : wallFace(b, a);
    const windows = [
      [F.length * 0.24, 1.02, false],
      [F.length * 0.66, 1.11, false],
    ];
    wall(
      out,
      F,
      lower,
      eave,
      [
        { y: 1.04, h: 2.73, bays: windows },
        { y: 4.12, h: 6.04, bays: windows },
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
  plate(out, 'masonry', back, 0, back.length, 4.9, eave, 0, color.shade);
  tri(
    out,
    'masonry',
    back.P(0, eave, 0),
    back.P(back.length, eave, 0),
    back.P(back.length / 2, ridge, 0),
    color.wall,
  );
  const ground = wallFace([wingBack, -bound], [wingBack, bound]);
  const rooms = [
    [2.6, 1.04, false],
    [6.82, 1.21, true],
    [11.06, 1.04, false],
  ];
  wall(
    out,
    ground,
    lower,
    5.74,
    [
      { y: 0.55, h: 2.68, bays: rooms },
      { y: 3.33, h: 5.08, bays: rooms.map(([u, w]) => [u, w, false]) },
    ],
    detail,
    color.rear,
  );
  for (const side of [-1, 1]) {
    const a = [wingBack, side * bound],
      b = [backX, side * bound];
    const F = side > 0 ? wallFace(a, b) : wallFace(b, a);
    const rooms = [
      [1.94, 0.91, false],
      [5.57, 1.02, false],
    ];
    wall(
      out,
      F,
      lower,
      5.74,
      [
        { y: 0.9, h: 2.57, bays: rooms },
        { y: 3.35, h: 5.04, bays: rooms },
      ],
      detail,
      color.rear,
    );
    fbox(out, 'trim', F, 0, F.length, 5.57, 5.74, -0.07, 0.114, color.cream);
  }
  gableRoof(out, 'slate', [wingBack, 0], [backX + 0.04, 0], bound * 2, 5.74, 7.45, color.rearRoof, {
    overhang: 0.09,
    endSlot: 'masonry',
    endColor: color.rear,
    ends: [true, false],
  });
}

function post(out, x, z, detail) {
  const profile =
    detail === 0
      ? [
          [entry, 0.43],
          [columnsTop, 0.4],
        ]
      : detail === 1
        ? [
            [entry, 0.54],
            [entry + 0.17, 0.45],
            [columnsTop - 0.3, 0.38],
            [columnsTop, 0.56],
          ]
        : [
            [entry, 0.55],
            [entry + 0.12, 0.55],
            [entry + 0.17, 0.48],
            [entry + 0.29, 0.447],
            [columnsTop - 0.51, 0.384],
            [columnsTop - 0.4, 0.431],
            [columnsTop - 0.31, 0.43],
            [columnsTop - 0.15, 0.5],
            [columnsTop, 0.51],
          ];
  lathe(
    out,
    'trim',
    [x, z],
    profile.map(([y, r]) => [y, r, r]),
    [6, 10, 15, 22][detail],
    color.white,
    { capTop: false },
  );
  if (detail > 1)
    abox(
      out,
      'trim',
      [x - 0.6, columnsTop - 0.12, z - 0.6],
      [x + 0.6, columnsTop, z + 0.6],
      color.white,
      { bottom: true },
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

function porch(out, detail) {
  abox(out, 'floor', [frontX, lower, -bound], [edgeX, entry, bound], color.stone, {
    bottom: false,
  });
  abox(out, 'trim', [frontX, upper - 0.24, -bound], [edgeX, upper, bound], color.cream, {
    bottom: true,
  });
  for (const z of [-6.1, -2.08, 2.01, 6.08]) post(out, edgeX - 0.64, z, detail);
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
    [columnsTop, 6.92, 0.16],
    [7.03, 7.25, 0.17],
    [7.56, 7.63, 0.28],
    [7.73, 7.87, 0.35],
    [7.89, eave, 0.41],
  ]) {
    fbox(out, 'trim', face, -d, face.length + d, y, h, -0.038, d, color.white);
  }
  if (detail > 0)
    for (let i = 0; i < 16; i++) {
      const at = ((i + 0.5) * face.length) / 16;
      for (let j = 0; j < 3; j++) {
        const q = at + (j - 1) * 0.075;
        fbox(out, 'trim', face, q - 0.021, q + 0.021, 7.29, 7.55, 0.134, 0.207, color.white);
      }
      if (detail > 1)
        fbox(out, 'trim', face, at - 0.108, at + 0.108, 7.215, 7.27, 0.142, 0.25, color.cream);
    }
  gableRoof(out, 'slate', [edgeX, 0], [backX, 0], bound * 2, eave, ridge, color.slate, {
    overhang: 0.13,
    endSlot: 'trim',
    endColor: color.white,
    ends: [true, false],
  });
  const h = face.length / 2;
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
    for (const [x, z, lo, h] of [
      [-0.28, -0.2, 10.4, 11.18],
      [-11.23, 0.14, 7.19, 8.06],
    ]) {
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
