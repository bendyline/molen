import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  shale: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.88 },
  recess: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const { shape, axis, front } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const o = (p) => outwardRing(p.map(X));
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const chalk = rgb('e0ddcd'),
  warm = rgb('c8aa7e'),
  ochre = rgb('b79a6d'),
  foot = rgb('a39479'),
  tile = rgb('9b624e'),
  red = rgb('78493b'),
  dark = rgb('494237'),
  metal = rgb('827055');
const tone = (c, n) => c.map((v) => Math.max(0, Math.min(1, v + n)));
function block(out, slot, pts, y, h, c, opts) {
  extrude(out, slot, o(pts), y, h, c, opts);
}
function panel(out, slot, f, x, y, w, h, d, c) {
  if (w < 0.001 || h < 0.001) return;
  quad4(out, slot, f.P(x, y, d), f.P(x + w, y, d), f.P(x + w, y + h, d), f.P(x, y + h, d), c);
}
function cornice(out, f, lo, hi, y, tier) {
  if (tier < 2) {
    panel(out, 'stone', f, lo, y - 0.12, hi - lo, 0.22, 0.1, warm);
    return;
  }
  fbox(out, 'stone', f, lo, hi, y - 0.132, y + 0.104, -0.044, 0.199, warm, { bottom: true });
  if (tier > 1)
    fbox(
      out,
      'stone',
      f,
      lo - 0.029,
      hi + 0.028,
      y - 0.238,
      y - 0.116,
      -0.038,
      0.137,
      tone(warm, 0.039),
    );
}
function pilaster(out, f, m, y, h, w, tier, d = 0.279) {
  if (tier < 2) {
    panel(out, 'stone', f, m - w / 2, y, w, h - y, d * 0.55, warm);
    if (tier === 1)
      panel(
        out,
        'stone',
        f,
        m - w * 0.638,
        h - 0.286,
        w * 1.283,
        0.239,
        d * 0.69,
        tone(warm, 0.045),
      );
    return;
  }
  fbox(out, 'stone', f, m - w * 0.5, m + w * 0.5, y + 0.06, h - 0.126, -0.027, d, warm);
  for (const s of [y, h - 0.219])
    fbox(
      out,
      'stone',
      f,
      m - w * 0.629,
      m + w * 0.632,
      s,
      s + 0.231,
      -0.062,
      d + 0.097,
      tone(warm, 0.041),
      { bottom: true },
    );
  if (tier > 1)
    for (const s of [-0.22, 0, 0.22])
      panel(
        out,
        'stone',
        f,
        m + w * s - 0.032,
        y + 0.273,
        0.064,
        h - y - 0.532,
        d + 0.012,
        tone(warm, -0.035),
      );
}
function sash(out, f, m, y, w, h, tier) {
  const a = m - w * 0.5,
    b = m + w * 0.5;
  panel(out, 'recess', f, a, y, w, h, 0.027, dark);
  if (tier === 1) {
    for (const x of [a - 0.091, b - 0.021])
      panel(out, 'stone', f, x, y - 0.09, 0.116, h + 0.166, 0.051, warm);
    panel(out, 'stone', f, a - 0.109, y - 0.104, w + 0.216, 0.112, 0.054, warm);
    panel(out, 'stone', f, a - 0.105, y + h, w + 0.205, 0.122, 0.054, warm);
  }
  if (tier > 1) {
    for (const x of [a - 0.111, b - 0.034])
      fbox(out, 'stone', f, x, x + 0.153, y - 0.071, y + h + 0.074, -0.032, 0.104, warm);
    fbox(
      out,
      'stone',
      f,
      a - 0.178,
      b + 0.177,
      y - 0.163,
      y - 0.036,
      -0.017,
      0.186,
      tone(warm, 0.043),
      { bottom: true },
    );
    fbox(out, 'stone', f, a - 0.164, b + 0.166, y + h, y + h + 0.162, -0.014, 0.139, warm);
  }
  if (tier > 1) {
    panel(out, 'timber', f, m - 0.04, y, 0.074, h, 0.064, red);
    for (const z of [y + h * 0.332, y + h * 0.667])
      panel(out, 'timber', f, a, z, w, 0.065, 0.058, red);
  }
}
function scroll(out, f, base, curve, d, t, w = 0.102) {
  for (const [i, p] of curve.slice(0, -1).entries()) {
    const q = curve[i + 1];
    quad4(
      out,
      'stone',
      f.P(p[0], base + p[1] - w, d),
      f.P(q[0], base + q[1] - w, d),
      f.P(q[0], base + q[1] + w, d),
      f.P(p[0], base + p[1] + w, d),
      t,
    );
  }
}
function conic(out, u, v, y, top, r, c, tier) {
  const n = tier === 0 ? 5 : 7;
  const at = (i) => [
    u + r * Math.cos((i * Math.PI * 2) / n),
    v + r * Math.sin((i * Math.PI * 2) / n),
  ];
  for (let i = 0; i < n; i++) {
    const a = at(i),
      b = at(i + 1);
    tri(
      out,
      'stone',
      P(b[0], y, b[1]),
      P(a[0], y, a[1]),
      P(u, top, v),
      tone(c, ((i % 3) - 1) * 0.036),
    );
  }
}

function facade(out, tier) {
  const { main, gable, steps } = shape,
    f = F(main.frontStarts[1], main.frontStarts[0]);
  const m = f.length * 0.5,
    top = main.facadeTop;
  const [a0, b0] = main.frontStarts;
  const shift = (p, d) => [p[0], p[1] + d];
  block(
    out,
    'lime',
    [shift(a0, 0.013), shift(b0, 0.013), shift(b0, 1.394), shift(a0, 1.394)],
    main.aisle - 0.077,
    top - 0.007,
    chalk,
    { topSlot: 'stone', topColor: warm },
  );
  const door = shape.entry,
    x = m + door.shift,
    r = door.width / 2,
    y = door.sill,
    spring = y + door.height - r,
    n = [6, 10, 14, 20][tier];
  const arc = roundArch(r, n).map(([u, y]) => [x + u, spring + y]);
  const l = x - r,
    b = x + r;
  panel(out, 'lime', f, 0, main.base, l, top - main.base, 0, chalk);
  panel(out, 'lime', f, b, main.base, f.length - b, top - main.base, 0, chalk);
  panel(out, 'shale', f, l, main.base, r * 2, y - main.base, 0, foot);
  fan(
    out,
    'timber',
    [[l, y], [b, y], ...arc.toReversed()].map((p) => f.P(...p, -0.364)),
    red,
  );
  for (const [i, p] of arc.slice(0, -1).entries()) {
    const q = arc[i + 1],
      outer = roundArch(r + 0.217, n);
    quad4(out, 'lime', f.P(...p), f.P(...q), f.P(q[0], top), f.P(p[0], top), chalk);
    quad4(
      out,
      'shale',
      f.P(...q),
      f.P(...p),
      f.P(...p, -0.366),
      f.P(...q, -0.366),
      tone(foot, -0.035),
    );
    quad4(
      out,
      'stone',
      f.P(...p, 0.107),
      f.P(...q, 0.107),
      f.P(x + outer[i + 1][0], spring + outer[i + 1][1], 0.107),
      f.P(x + outer[i][0], spring + outer[i][1], 0.107),
      warm,
    );
  }
  for (const [i, x0] of [l, b].entries()) {
    const q = [f.P(x0, y), f.P(x0, spring), f.P(x0, spring, -0.366), f.P(x0, y, -0.366)];
    quad4(out, 'stone', ...(i === 0 ? q.toReversed() : q), warm);
  }
  // The threshold between the door and the wall face.
  quad4(out, 'shale', f.P(l, y), f.P(b, y), f.P(b, y, -0.366), f.P(l, y, -0.366), foot);
  if (tier > 0) {
    for (const u of [-0.314, 0.317])
      panel(
        out,
        'timber',
        f,
        x + door.width * u - 0.039,
        y + 0.081,
        0.078,
        door.height * 0.753,
        -0.348,
        tone(red, -0.066),
      );
    for (const u of [-0.13, 0.127])
      fbox(
        out,
        'bronze',
        f,
        x + u - 0.044,
        x + u + 0.048,
        y + 1.092,
        y + 1.27,
        -0.36,
        -0.316,
        metal,
      );
  }
  for (const dx of [-r - 1.54, r + 1.55])
    pilaster(out, f, x + dx, y - 1, spring + r + 1.011, 0.717, tier);
  cornice(out, f, x - r - 2.209, x + r + 2.23, spring + r + 0.971, tier);
  for (const x0 of [m - 4.31, m + 4.27]) {
    sash(out, f, x0, y + 8.204, 1.498, 2.279, tier);
    if (tier > 0) {
      const yy = y + 10.806;
      scroll(
        out,
        f,
        yy,
        [
          [x0 - 1.01, 0],
          [x0 - 0.605, 0.144],
          [x0 - 0.225, 0.141],
          [x0 + 0.036, 0.559],
          [x0 + 0.26, 0.149],
          [x0 + 0.61, 0.147],
          [x0 + 1.014, 0],
        ],
        0.184,
        warm,
        0.068,
      );
    }
  }
  const yy = y + 8.09,
    niche = roundArch(0.607, tier === 0 ? 4 : 9).map(([u, h]) => [m + u, yy + 2.13 + h]);
  fan(
    out,
    'stone',
    [[m - 0.612, yy], [m + 0.608, yy], ...niche.toReversed()].map((p) => f.P(...p, 0.082)),
    tone(warm, -0.038),
  );
  if (tier > 0) {
    pilaster(out, f, m - 0.743, yy - 0.101, yy + 2.277, 0.279, tier, 0.138);
    pilaster(out, f, m + 0.742, yy - 0.101, yy + 2.277, 0.282, tier, 0.138);
    const outline = [
      [m - 0.31, yy + 0.185],
      [m + 0.31, yy + 0.185],
      [m + 0.23, yy + 0.854],
      [m + 0.168, yy + 1.645],
      [m, yy + 1.811],
      [m - 0.162, yy + 1.637],
      [m - 0.24, yy + 0.821],
    ];
    fan(
      out,
      'stone',
      outline.map((q) => f.P(...q, 0.131)),
      tone(chalk, -0.102),
    );
  }
  for (const s of [-1, 1]) {
    for (const d of [6.44, 7.65])
      pilaster(out, f, m + s * d, y - 1.1, top - 0.034, 0.565, tier, 0.136);
  }
  for (const [k, ratio] of [0.102, 0.899].entries()) {
    const x0 = f.length * ratio,
      y0 = k === 0 ? shape.towers[0].y0 : shape.towers[1].y0;
    sash(out, f, x0, y0 + 3.31, 0.81, 1.362, tier);
    if (tier > 0) sash(out, f, x0, y0 + 8.31, 0.811, 1.412, tier);
  }
  cornice(out, f, 3.343, f.length - 3.391, top - 0.172, tier);
  const crest = gable.controls.map(([x, y]) => [m + x, y]),
    skin = 0.51;
  for (const [i, a] of crest.slice(0, -1).entries()) {
    const b = crest[i + 1],
      x0 = f.P(a[0], top, 0.026),
      x1 = f.P(b[0], top, 0.026);
    const z0 = f.P(a[0], top + a[1], 0.026),
      z1 = f.P(b[0], top + b[1], 0.026);
    quad4(out, 'lime', x0, x1, z1, z0, chalk);
    quad4(
      out,
      'lime',
      f.P(b[0], top, -skin),
      f.P(a[0], top, -skin),
      f.P(a[0], top + a[1], -skin),
      f.P(b[0], top + b[1], -skin),
      chalk,
    );
    quad4(out, 'stone', z0, z1, f.P(b[0], top + b[1], -skin), f.P(a[0], top + a[1], -skin), warm);
  }
  scroll(out, f, top, crest, 0.098, warm, tier === 0 ? 0.1 : 0.127);
  if (tier > 0) {
    scroll(
      out,
      f,
      top,
      crest.map(([x, y]) => [m + (x - m) * 0.986, y - 0.186]),
      0.071,
      tone(warm, 0.034),
      0.068,
    );
    for (const d of [-1, 1])
      for (const [offset, y, r] of [
        [5.21, 1.42, 0.337],
        [2.95, 2.586, 0.205],
      ]) {
        const curve = Array.from({ length: 12 }, (_, i) => {
          const a = (Math.PI * i) / 6,
            p = r * (1 - i * 0.036);
          return f.P(m + d * (offset + p * Math.cos(a)), top + y + p * Math.sin(a), 0.121);
        });
        for (const [i, p] of curve.slice(0, -1).entries())
          beam(out, 'stone', p, curve[i + 1], 0.09, 0.043, ochre);
      }
  }
  beam(
    out,
    'bronze',
    f.P(m, top + gable.height - 0.031, 0.121),
    f.P(m, top + gable.height + 1.139, 0.121),
    0.081,
    0.079,
    metal,
  );
  beam(
    out,
    'bronze',
    f.P(m - 0.373, top + gable.height + 0.743, 0.12),
    f.P(m + 0.372, top + gable.height + 0.743, 0.12),
    0.071,
    0.07,
    metal,
  );
  for (const v of steps)
    block(out, 'shale', rect(v.lo, v.hi, v.to, v.from), v.base, v.top, foot, {
      topSlot: 'stone',
      topColor: tone(warm, -0.02),
    });
}

function aperture(out, f, m, b, h, w, tier) {
  const d = 0.423,
    half = w * 0.5,
    n = [4, 7, 10, 14][tier],
    spring = h - half * 0.96,
    l = m - half,
    r = m + half;
  const q = roundArch(half, n).map(([x, y]) => [m + x, spring + y * 0.96]);
  panel(out, 'lime', f, 0, b, l, h + 0.33 - b, 0, chalk);
  panel(out, 'lime', f, r, b, f.length - r, h + 0.33 - b, 0, chalk);
  for (const [i, a] of q.slice(0, -1).entries()) {
    const p = q[i + 1];
    quad4(out, 'lime', f.P(...a), f.P(...p), f.P(p[0], h + 0.33), f.P(a[0], h + 0.33), chalk);
    quad4(out, 'shale', f.P(...p), f.P(...a), f.P(...a, -d), f.P(...p, -d), tone(foot, -0.091));
  }
  for (const [i, x] of [l, r].entries()) {
    const rows = [f.P(x, b), f.P(x, spring), f.P(x, spring, -d), f.P(x, b, -d)];
    quad4(out, 'shale', ...(i === 0 ? rows.toReversed() : rows), foot);
  }
}
function tower(out, t, tier) {
  const v = t.extents,
    q = rect(...v),
    r = o(q),
    base = t.y0,
    roof = t.eave;
  block(out, 'lime', q, base, t.floor, chalk);
  block(out, 'stone', q, t.floor - 0.19, t.floor + 0.017, warm);
  for (const [i, p] of r.entries()) {
    const f = wallFace(p, r[(i + 1) % r.length]),
      h = f.length * 0.5;
    aperture(out, f, h, t.floor, roof - 0.36, i % 2 === 0 ? 2.04 : 2.29, tier);
    pilaster(out, f, 0.248, t.floor, roof - 0.057, 0.362, tier, 0.126);
    pilaster(out, f, f.length - 0.247, t.floor, roof - 0.057, 0.358, tier, 0.128);
    pilaster(out, f, 0.234, base + 0.261, t.floor - 0.139, 0.405, tier, 0.139);
    pilaster(out, f, f.length - 0.227, base + 0.271, t.floor - 0.139, 0.408, tier, 0.141);
    sash(out, f, h, base + 3.28, 0.79, 1.387, tier);
    if (tier > 0) sash(out, f, h, base + 8.33, 0.78, 1.414, tier);
    cornice(out, f, -0.03, f.length + 0.033, roof - 0.043, tier);
  }
  const [x0, x1, z0, z1] = v,
    u = (x0 + x1) / 2,
    z = (z0 + z1) / 2;
  block(
    out,
    'stone',
    rect(x0 - 0.086, x1 + 0.088, z0 - 0.087, z1 + 0.089),
    roof - 0.135,
    roof + 0.089,
    warm,
    { bottom: true, topSlot: 'lime', topColor: chalk },
  );
  const n = [8, 12, 16, 22][tier],
    steps = [3, 5, 7, 8][tier],
    R = 1.787;
  const round = (i, j) => {
    const a = (Math.PI * j) / (steps * 2),
      T = (Math.PI * 2 * i) / n;
    return P(
      u + R * Math.cos(T) * Math.cos(a),
      roof + 0.063 + 1.681 * Math.sin(a),
      z + R * Math.sin(T) * Math.cos(a),
    );
  };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < steps; j++) {
      const a = round(i, j),
        b = round(i + 1, j),
        c = tone(chalk, ((i % 4) - 1) * 0.013);
      if (j === steps - 1) tri(out, 'lime', b, a, P(u, roof + 1.744, z), c);
      else quad4(out, 'lime', b, a, round(i, j + 1), round(i + 1, j + 1), c);
    }
  for (const x of [x0 + 0.2, x1 - 0.2])
    for (const v0 of [z0 + 0.22, z1 - 0.221]) {
      if (tier > 0)
        block(
          out,
          'stone',
          rect(x - 0.137, x + 0.135, v0 - 0.132, v0 + 0.134),
          roof + 0.083,
          roof + 0.486,
          warm,
        );
      conic(out, x, v0, roof + (tier === 0 ? 0.065 : 0.41), roof + 1.23, 0.186, warm, tier);
    }
  conic(out, u, z, roof + 1.693, roof + 2.253, 0.229, warm, tier);
  if (tier > 0) {
    const n = 12,
      y = t.floor + 0.48;
    for (let i = 0; i < n; i++) {
      const at = (i, r, h) =>
        P(u + r * Math.cos((i * Math.PI) / 6), h, z + r * Math.sin((i * Math.PI) / 6));
      const next = i + 1;
      quad4(
        out,
        'bronze',
        at(next, 0.589, y),
        at(i, 0.589, y),
        at(i, 0.417, y + 0.43),
        at(next, 0.417, y + 0.43),
        metal,
      );
      quad4(
        out,
        'bronze',
        at(next, 0.417, y + 0.43),
        at(i, 0.417, y + 0.43),
        at(i, 0.222, y + 1.263),
        at(next, 0.222, y + 1.263),
        metal,
      );
    }
    beam(out, 'bronze', P(u, y + 1.18, z), P(u, roof - 0.124, z), 0.078, 0.082, metal);
  }
}

function roof(out, tier) {
  const { main, nave } = shape;
  block(out, 'lime', main.outline, main.aisle - 0.32, main.aisle, chalk, {
    topSlot: 'tile',
    topColor: tone(tile, -0.037),
  });
  for (const q of shape.sideRoofs)
    block(out, 'lime', q.outline, main.aisle - 0.02, q.top, chalk, {
      topSlot: 'tile',
      topColor: tile,
    });
  const { u0, u1, v0, v1, eave, ridge } = nave,
    mid = (u0 + u1) / 2;
  for (const [i, u] of [u0, u1].entries()) {
    const f = i === 0 ? F([u, v0], [u, v1]) : F([u, v1], [u, v0]);
    panel(out, 'lime', f, 0, main.aisle, f.length, eave - main.aisle, 0, chalk);
    cornice(out, f, 0, f.length, eave - 0.062, tier);
    if (tier > 0)
      for (let j = 0; j < 5; j++)
        sash(out, f, ((j + 0.53) * f.length) / 5, main.aisle + 0.544, 0.79, 1.25, tier);
  }
  for (const [i, [a, y, b, h]] of [
    [u0, eave, mid, ridge],
    [mid, ridge, u1, eave],
  ].entries()) {
    quad4(
      out,
      'tile',
      P(a, y, v1),
      P(b, h, v1),
      P(b, h, v0),
      P(a, y, v0),
      tone(tile, (i - 0.5) * 0.068),
    );
    if (tier > 1)
      for (let k = 1; k < 10; k++) {
        const D = ((b - a) * k) / 10,
          x = a + D,
          z = y + ((h - y) * k) / 10 + 0.019,
          w = 0.083;
        quad4(
          out,
          'tile',
          P(x, z, v1),
          P(x + w, z + 0.013, v1),
          P(x + w, z + 0.013, v0),
          P(x, z, v0),
          tone(tile, ((k % 4) - 2) * 0.028),
        );
      }
  }
  // The end walls of the raised nave, up to the gables.
  for (const [a, b, v] of [
    [u0, u1, v0],
    [u1, u0, v1],
  ])
    quad4(
      out,
      'lime',
      P(a, main.aisle, v),
      P(a, eave, v),
      P(b, eave, v),
      P(b, main.aisle, v),
      chalk,
    );
  tri(out, 'lime', P(u0, eave, v0), P(mid, ridge, v0), P(u1, eave, v0), chalk);
  tri(out, 'lime', P(u1, eave, v1), P(mid, ridge, v1), P(u0, eave, v1), chalk);
}
function shell(out, tier) {
  const a = shape.main,
    q = a.outline;
  for (const [i, p] of q.entries()) {
    const next = (i + 1) % q.length,
      b = q[next];
    if ([p, b].every((v) => v[1] < -25.7)) continue;
    const f = F(p, b),
      h = a.aisle,
      low = shape.ground[i],
      high = shape.ground[next];
    quad4(
      out,
      'shale',
      f.P(0, low - 0.455),
      f.P(f.length, high - 0.455),
      f.P(f.length, high + 0.384),
      f.P(0, low + 0.384),
      foot,
    );
    quad4(
      out,
      'lime',
      f.P(0, low + 0.384),
      f.P(f.length, high + 0.384),
      f.P(f.length, h),
      f.P(0, h),
      chalk,
    );
    cornice(out, f, 0, f.length, h - 0.065, tier);
    if (f.length > 8 && tier > 0) {
      const n = Math.round(f.length / 4.57);
      for (let j = 0; j < n; j++)
        sash(out, f, ((j + 0.53) * f.length) / n, h - 3.31, 0.948, 1.52, tier);
    }
  }
  const a0 = shape.sideEntrance;
  const f = F([a0.hi, a0.v], [a0.lo, a0.v]);
  sash(out, f, f.length * 0.5, a0.y, 0.836, 2.51, tier);
  pilaster(out, f, 0.263, a0.y - 0.15, a0.y + 2.952, 0.311, tier, 0.146);
}
function build(sink, tier) {
  const out = withFootprintCaps(sink);
  shell(out, tier);
  roof(out, tier);
  facade(out, tier);
  for (const q of shape.towers) tower(out, q, tier);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -5, ground: ['tile'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5, ground: ['tile'] });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, ground: ['tile'] });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5, ground: ['tile'] });
export const buildMaster = buildCloseup;
