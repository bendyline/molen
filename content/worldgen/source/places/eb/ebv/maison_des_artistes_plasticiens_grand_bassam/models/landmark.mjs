import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  concrete: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.91 },
};
const chalk = [0.766, 0.785, 0.732],
  pale = [0.826, 0.816, 0.738],
  mist = [0.521, 0.566, 0.512],
  teal = [0.075, 0.439, 0.423];
const earth = [0.342, 0.32, 0.251],
  grain = [0.321, 0.343, 0.285],
  red = [0.395, 0.102, 0.073],
  sand = [0.647, 0.613, 0.51];
const deep = [0.106, 0.113, 0.089],
  bark = [0.178, 0.211, 0.159],
  night = [0.05, 0.065, 0.079],
  ink = [0.112, 0.154, 0.246];
const {
  frame: { offset, across, into },
  plan,
  width,
  floor,
} = site;
const yTop = 4.31,
  yCap = 4.47,
  yFloor = -0.13;
const xz = (u, v) => offset.map((a, i) => a + u * across[i] + v * into[i]);
const P = (u, v, y) => {
  const [x, z] = xz(u, v);
  return [x, floor + y, z];
};
const face = (a, b) => {
  const p = xz(...a),
    q = xz(...b);
  return facade(
    p,
    q.map((v, i) => v - p[i]),
  );
};
const at = (f, [u, y], d) => f.P(u, floor + y, d);
const ring = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
const rect = (l, r, b, t) => [
  [l, b],
  [r, b],
  [r, t],
  [l, t],
];
const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const rand = (i) => ((i * 83 + 41 + (i % 13) * 97) % 163) / 162;
const tint = (c, q) => c.map((v) => v * q);
const blend = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q);
const box = (out, slot, f, u0, u1, lo, hi, d0, d1, c) =>
  fbox(out, slot, f, u0, u1, floor + lo, floor + hi, d0, d1, c);

function panel(out, slot, f, points, d, c) {
  quad4(out, slot, ...points.map((p) => at(f, p, d)), c);
}

function plane(out, slot, f, points, holes, d, c) {
  const all = [points, ...holes].flat(),
    starts = [];
  let size = points.length;
  for (const h of holes) {
    starts.push(size);
    size += h.length;
  }
  const idx = earcut(all.flat(), starts);
  for (let i = 0; i < idx.length; i += 3)
    tri(out, slot, ...idx.slice(i, i + 3).map((j) => at(f, all[j], d)), c);
}

function line(out, slot, f, a, b, d, w, c) {
  const s = gap(a, b),
    x = ((a[1] - b[1]) * w) / (2 * s),
    y = ((b[0] - a[0]) * w) / (2 * s);
  panel(
    out,
    slot,
    f,
    [
      [a[0] + x, a[1] + y],
      [a[0] - x, a[1] - y],
      [b[0] - x, b[1] - y],
      [b[0] + x, b[1] + y],
    ],
    d,
    c,
  );
}

function reveal(out, f, points, c, back = -0.122) {
  plane(out, 'wood', f, points, [], back, night);
  for (const [a, b] of ring(points))
    quad4(out, 'trim', at(f, a, 0.008), at(f, b, 0.008), at(f, b, back), at(f, a, back), c);
}

function grating(out, f, a, b, y, h, columns, rows, d, detail) {
  const w = (b - a) / columns,
    s = (h - y) / rows;
  if (!detail) {
    for (let i = 1; i < columns; i++)
      line(out, 'trim', f, [a + i * w, y], [a + i * w, h], d, 0.054, pale);
    for (let j = 1; j < rows; j++)
      line(out, 'trim', f, [a, y + j * s], [b, y + j * s], d, 0.05, pale);
    return;
  }
  for (let i = 0; i <= columns; i++)
    line(out, 'trim', f, [a + i * w, y], [a + i * w, h], d, 0.047, pale);
  for (let j = 0; j <= rows; j++)
    line(out, 'trim', f, [a, y + j * s], [b, y + j * s], d, 0.047, pale);
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const x = a + w * (i + 0.5),
        z = y + s * (j + 0.5),
        p = w * 0.39,
        q = s * 0.37;
      const diamond = [
        [x - p, z],
        [x, z - q],
        [x + p, z],
        [x, z + q],
      ];
      for (const [l, r] of ring(diamond))
        line(out, 'trim', f, l, r, d + 0.014, 0.062, tint(pale, 0.88 + rand(i + 4 * j) * 0.12));
      line(out, 'trim', f, [x - p * 0.95, z], [x + p * 0.95, z], d + 0.021, 0.045, pale);
      line(out, 'trim', f, [x, z + q * 0.96], [x, z - q * 0.96], d + 0.026, 0.045, pale);
      if (detail >= 3) {
        line(
          out,
          'trim',
          f,
          [x - p * 0.73, z - q * 0.66],
          [x + p * 0.73, z + q * 0.66],
          d - 0.011,
          0.035,
          tint(pale, 0.92),
        );
        line(
          out,
          'trim',
          f,
          [x + p * 0.73, z - q * 0.66],
          [x - p * 0.73, z + q * 0.66],
          d - 0.008,
          0.035,
          pale,
        );
      }
    }
}

const letters = {
  A: [
    [
      [0, 0],
      [0.46, 1],
      [0.54, 1],
      [1, 0],
    ],
    [
      [0.22, 0.43],
      [0.78, 0.43],
    ],
  ],
  B: [
    [
      [0, 0],
      [0, 1],
      [0.67, 1],
      [1, 0.84],
      [0.89, 0.64],
      [0.61, 0.53],
      [0, 0.53],
    ],
    [
      [0.61, 0.53],
      [1, 0.38],
      [0.94, 0.15],
      [0.68, 0],
      [0, 0],
    ],
  ],
  C: [
    [
      [1, 0.84],
      [0.74, 1],
      [0.29, 1],
      [0, 0.7],
      [0, 0.28],
      [0.29, 0],
      [0.73, 0],
      [1, 0.16],
    ],
  ],
  D: [
    [
      [0, 0],
      [0, 1],
      [0.62, 1],
      [1, 0.72],
      [1, 0.28],
      [0.62, 0],
      [0, 0],
    ],
  ],
  E: [
    [
      [1, 1],
      [0, 1],
      [0, 0],
      [1, 0],
    ],
    [
      [0, 0.49],
      [0.79, 0.49],
    ],
  ],
  I: [
    [
      [0.12, 1],
      [0.88, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
    [
      [0.12, 0],
      [0.88, 0],
    ],
  ],
  L: [
    [
      [0, 1],
      [0, 0],
      [1, 0],
    ],
  ],
  M: [
    [
      [0, 0],
      [0, 1],
      [0.5, 0.53],
      [1, 1],
      [1, 0],
    ],
  ],
  N: [
    [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  ],
  O: [
    [
      [0.24, 0],
      [0, 0.24],
      [0, 0.76],
      [0.24, 1],
      [0.73, 1],
      [1, 0.76],
      [1, 0.24],
      [0.73, 0],
      [0.24, 0],
    ],
  ],
  P: [
    [
      [0, 0],
      [0, 1],
      [0.73, 1],
      [1, 0.8],
      [1, 0.65],
      [0.73, 0.48],
      [0, 0.48],
    ],
  ],
  Q: [
    [
      [0.24, 0],
      [0, 0.24],
      [0, 0.76],
      [0.24, 1],
      [0.73, 1],
      [1, 0.76],
      [1, 0.24],
      [0.73, 0],
      [0.24, 0],
    ],
    [
      [0.58, 0.29],
      [1, -0.1],
    ],
  ],
  R: [
    [
      [0, 0],
      [0, 1],
      [0.74, 1],
      [1, 0.81],
      [1, 0.65],
      [0.74, 0.49],
      [0, 0.49],
    ],
    [
      [0.58, 0.49],
      [1, 0],
    ],
  ],
  S: [
    [
      [1, 0.83],
      [0.77, 1],
      [0.24, 1],
      [0, 0.77],
      [0.11, 0.59],
      [0.86, 0.42],
      [1, 0.24],
      [0.74, 0],
      [0.22, 0],
      [0, 0.17],
    ],
  ],
  T: [
    [
      [0, 1],
      [1, 1],
    ],
    [
      [0.5, 1],
      [0.5, 0],
    ],
  ],
  U: [
    [
      [0, 1],
      [0, 0.24],
      [0.23, 0],
      [0.77, 0],
      [1, 0.24],
      [1, 1],
    ],
  ],
};
function lettering(out, f, text, x, y, h, d, c) {
  const w = h * 0.65,
    delta = w * 1.3;
  for (const [i, ch] of [...text].entries())
    for (const chain of letters[ch] ?? []) {
      for (let j = 1; j < chain.length; j++) {
        const tr = ([u, v]) => [x + (i - (text.length - 1) / 2) * delta + (u - 0.5) * w, y + h * v];
        line(out, 'metal', f, tr(chain[j - 1]), tr(chain[j]), d, Math.max(0.017, h * 0.114), c);
      }
    }
}

function mural(out, f, lo, hi, base, top, idx, detail) {
  const w = hi - lo,
    h = top - base;
  const colors = [
    teal,
    [0.158, 0.361, 0.32],
    [0.601, 0.267, 0.103],
    [0.631, 0.444, 0.151],
    [0.178, 0.204, 0.305],
    [0.489, 0.194, 0.153],
    mist,
  ];
  if (!detail) {
    panel(out, 'lime', f, rect(lo, hi, base, top), 0.011, tint(teal, 0.59));
    return;
  }
  for (let i = 0; i < (detail >= 2 ? 14 : 6); i++) {
    const center = lo + w * (0.1 + 0.81 * rand(i + idx * 11)),
      height = base + h * (0.13 + 0.73 * rand(i + 3 + idx));
    const rx = w * (0.04 + 0.17 * rand(i + 12)),
      ry = h * (0.09 + 0.16 * rand(i + 7));
    const l = Math.max(lo, center - rx),
      r = Math.min(hi, center + rx),
      a = Math.max(base, height - ry),
      b = Math.min(top, height + ry);
    const ring = [
      [l, height],
      [center, a],
      [r, height],
      [center, b],
    ];
    plane(
      out,
      'lime',
      f,
      ring,
      [],
      0.011 + i * 0.00045,
      tint(colors[(i + 2 * idx) % colors.length], 0.79 + 0.21 * rand(i + 2)),
    );
  }
}

function surfaceFinish(out, f, w, detail, mark) {
  if (!detail) return;
  for (let i = 0; i < (detail >= 2 ? 13 : 5); i++) {
    const u = w * (0.025 + 0.95 * rand(i + 39 * mark)),
      len = 0.08 + rand(i + 33) * Math.min(1.1, w * 0.19);
    const hi = 4.14 - 0.3 * rand(i + 1),
      lo = hi - 0.05 - 0.6 * rand(i + 63);
    const c = blend(chalk, grain, 0.1 + 0.18 * rand(i + 19));
    const q = [
      [u, hi],
      [Math.min(w - 0.015, u + len), hi - 0.145],
      [Math.min(w - 0.016, u + len * 0.29), lo],
    ];
    plane(out, 'lime', f, q, [], 0.003 + i * 0.00016, c);
  }
  if (detail >= 2)
    for (let i = 0; i < 5; i++) {
      const u = w * (0.1 + 0.8 * rand(i + 8 + mark * 13)),
        side = 0.1 + 0.22 * rand(i + 52);
      plane(
        out,
        'concrete',
        f,
        [
          [u - side, 0.28],
          [u + side, 0.24],
          [u + 0.27 * side, 1.24 + rand(i + 79) * 0.5],
        ],
        [],
        0.006 + i * 0.00017,
        tint(mist, 0.73 + 0.17 * rand(i + 2)),
      );
    }
}

function wallFinish(out, f, w, stage, mark) {
  box(out, 'concrete', f, 0, w, -1.05, 0.33, -0.02, 0.036, earth);
  box(out, 'brick', f, 0, w, 0.23, 0.54, -0.02, 0.061, tint(red, 0.9 + 0.12 * rand(mark)));
  box(out, 'brick', f, 0, w, 4.04, yCap, -0.01, 0.074, tint(red, 0.86 + 0.16 * rand(mark)));
  box(out, 'trim', f, 0, w, 4.01, 4.074, -0.01, 0.084, tint(pale, 0.7));
  if (stage) {
    surfaceFinish(out, f, w, stage, mark);
    for (const x of [0.095, w - 0.095])
      box(out, 'trim', f, x - 0.089, x + 0.089, 0.29, 4.3, -0.025, 0.125, tint(chalk, 0.89));
  }
  if (stage >= 2)
    for (let i = 0; i < Math.round(w * 1.7); i++) {
      const u = w * (0.02 + 0.92 * rand(i + 43 + mark * 11)),
        span = 0.047 + 0.151 * rand(i + 8);
      plane(
        out,
        'concrete',
        f,
        [
          [u, 4.19],
          [Math.min(w, u + span), 4.21 + rand(i + 1) * 0.12],
          [Math.min(w, u + 0.37 * span), 4.31 + rand(i + 2) * 0.085],
        ],
        [],
        0.079 + i * 0.00012,
        tint(sand, 0.74 + rand(i + 75) * 0.21),
      );
    }
}

function opening(out, f, p, stage, back = -0.112) {
  if (stage >= 2) reveal(out, f, p, tint(mist, 0.9), back);
  else plane(out, 'wood', f, p, [], 0.01, deep);
}

function ventWall(out, f, w, stage, mark, wide) {
  const x = [w * 0.29, w * 0.69];
  const screens = (wide ? x : [x[0]]).map((q) => rect(q - 0.59, q + 0.59, 1.08, 2.45));
  const holes = [...screens, ...x.map((q) => rect(q - 0.122, q + 0.122, 3.25, 3.51))];
  plane(
    out,
    'lime',
    f,
    rect(0, w, yFloor, yTop),
    stage >= 2 ? holes : [],
    0,
    tint(chalk, 0.89 + 0.11 * rand(mark)),
  );
  for (const [i, p] of holes.entries()) {
    opening(out, f, p, stage);
    if (i < screens.length) {
      const [[a, y], [b], , [, h]] = p;
      grating(
        out,
        f,
        a + 0.033,
        b - 0.033,
        y + 0.04,
        h - 0.04,
        2,
        4,
        stage >= 2 ? -0.014 : 0.024,
        stage,
      );
    }
  }
  wallFinish(out, f, w, stage, mark);
  if (wide) mural(out, f, w * 0.09, w * 0.89, 0.4, 0.96, mark, stage);
}

function frontWall(out, f, w, stage) {
  const cx = w * 0.5,
    dw = 2.87,
    dr = [cx - dw / 2, cx + dw / 2],
    door = rect(...dr, 0.62, 2.89);
  const widths = [2.0, 1.68, 2.05, 1.61];
  const centers = [0.151, 0.326, 0.688, 0.892].map((x) => x * w);
  const windows = centers.map((x, i) => rect(x - widths[i] / 2, x + widths[i] / 2, 1.18, 2.64));
  const vents = [0.081, 0.161, 0.239, 0.319, 0.395, 0.612, 0.693, 0.776, 0.855, 0.933].map((p) =>
    rect(w * p - 0.119, w * p + 0.119, 3.27, 3.51),
  );
  const holes = [door, ...windows, ...vents];
  plane(out, 'lime', f, rect(0, w, yFloor, yTop), stage >= 2 ? holes : [], 0, chalk);
  wallFinish(out, f, w, stage, 9);
  for (const p of holes) opening(out, f, p, stage, p === door ? -0.215 : -0.148);
  for (const [[a, y], [b], , [, h]] of windows)
    grating(
      out,
      f,
      a + 0.037,
      b - 0.038,
      y + 0.044,
      h - 0.045,
      3,
      4,
      stage >= 2 ? -0.014 : 0.026,
      stage,
    );
  for (const x of [cx - 1.79, cx + 1.79]) {
    box(out, 'trim', f, x - 0.096, x + 0.096, 0.45, 4.28, -0.012, 0.15, tint(pale, 0.91));
    box(out, 'trim', f, x - 0.222, x + 0.222, 3.83, 4.29, 0.03, 0.189, pale);
  }
  const sign = [cx - 1.66, cx + 1.66];
  box(out, 'trim', f, ...sign, 3.1, 3.87, 0.022, 0.169, tint(chalk, 1.02));
  if (stage) {
    lettering(out, f, 'MAISON DES ARTISTES', cx, 3.572, 0.166, 0.178, red);
    lettering(out, f, 'PLASTICIENS DE BASSAM', cx, 3.284, 0.151, 0.18, ink);
  }
  box(out, 'wood', f, ...dr, 2.68, 2.91, -0.032, 0.053, tint(chalk, 0.9));
  for (const side of [-1, 1]) {
    const x = cx + side * (dw / 2 + 0.275),
      lo = x - 0.237,
      hi = x + 0.237;
    box(out, 'wood', f, lo, hi, 0.61, 2.65, -0.029, 0.119, tint(chalk, 0.96));
    if (stage)
      for (const y of [0.82, 1.65, 2.23])
        line(out, 'metal', f, [lo + 0.087, y], [hi - 0.07, y + 0.03], 0.133, 0.026, mist);
  }
  for (let i = 0; i < 4; i++) {
    const lo = dr[0] - 0.69 + i * 0.089,
      hi = dr[1] + 0.69 - i * 0.089;
    box(
      out,
      'concrete',
      f,
      lo,
      hi,
      -0.59,
      0.156 + 0.152 * i,
      -0.027,
      1.15 - i * 0.279,
      tint(sand, 0.79 + 0.04 * i),
    );
  }
  for (const [i, [a, b]] of [
    [0.06, 0.398],
    [0.618, 0.963],
  ].entries()) {
    mural(out, f, a * w, b * w, 0.5, 1.17, i + 6, stage);
    if (stage >= 2)
      mural(
        out,
        f,
        i === 0 ? b * w - 0.65 : a * w + 0.35,
        i === 0 ? b * w - 0.075 : a * w + 0.87,
        1.21,
        2.81,
        i + 4,
        stage,
      );
  }
}

function flatRoof(out, stage) {
  const ix = earcut(plan.flat());
  const y = 4.148;
  for (let i = 0; i < ix.length; i += 3) {
    const p = ix.slice(i, i + 3).map((j) => P(...plan[j], y));
    tri(out, 'concrete', ...p, tint(grain, 0.91 + 0.1 * rand(i + 8)));
    tri(out, 'concrete', ...p.toReversed().map(([x, y, z]) => [x, y - 0.24, z]), tint(grain, 0.83));
  }
  for (const [a, b] of ring(plan)) {
    const f = face(b, a),
      w = gap(a, b);
    box(out, 'brick', f, 0, w, 4.115, yCap, -0.057, 0.086, tint(red, 0.96));
    const c = blend(a, b, 0.5);
    if (stage >= 2 && w > 10) {
      const lo = [
        blend(a, c, 0.12),
        blend(a, c, 0.79),
        blend(a, c, 0.78).map((r, j) => r + [-0.15, 0.39][j]),
      ];
      const p = lo.map((q) => P(...q, 4.156));
      const [p0, p1, p2] = p;
      const up = (p1[2] - p0[2]) * (p2[0] - p0[0]) - (p1[0] - p0[0]) * (p2[2] - p0[2]);
      tri(out, 'concrete', ...(up > 0 ? p : p.toReversed()), tint(grain, 0.75));
    }
  }
}

function build(out, stage) {
  for (const [i, [a, b]] of ring(plan).entries()) {
    const f = face(b, a),
      w = gap(a, b);
    if (i === 1) frontWall(out, f, w, stage);
    else if (i === 0 || i === 3 || i === 4 || i === 7)
      ventWall(out, f, w, stage, i, w > 8 && i !== 7);
    else {
      plane(out, 'lime', f, rect(0, w, yFloor, yTop), [], 0, tint(chalk, 0.84 + 0.17 * rand(i)));
      wallFinish(out, f, w, stage, i);
    }
  }
  flatRoof(out, stage);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
