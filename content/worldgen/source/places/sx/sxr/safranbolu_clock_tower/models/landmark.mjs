import {
  fbox,
  fan,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rock: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.97 },
  clock: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const {
  axis,
  front,
  shape: {
    width,
    height,
    clockDiameter,
    doorWidth,
    doorHeight,
    pairedWindowWidth,
    pairedWindowHeight,
  },
} = site;
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = (a, b) => wallFace(X(a), X(b));
const r = width * 0.5,
  base = -0.88,
  threshold = 0.28,
  bodyY = 8.69,
  cornice = 10.91;
const rock = rgb('b8ad94'),
  rubbed = rgb('908775'),
  trim = rgb('b0a28d'),
  cream = rgb('dbd3bd'),
  stone = rgb('a49a82'),
  rust = rgb('a06e55'),
  tile = rgb('ad6d50'),
  dark = rgb('675346'),
  timber = rgb('59483b'),
  pearl = rgb('ded5b8'),
  iron = rgb('434741'),
  bronze = rgb('716852');
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const h = r;
const walls = [
  {
    side: 'south',
    f: F([-h, h], [h, h]),
    vents: [
      [1.02, 2.82],
      [2.68, 4.75],
      [3.55, 6.67],
    ],
  },
  {
    side: 'east',
    f: F([h, h], [h, -h]),
    vents: [
      [2.91, 2.33],
      [1.81, 4.25],
      [0.94, 6.53],
    ],
  },
  {
    side: 'north',
    f: F([h, -h], [-h, -h]),
    vents: [
      [1.28, 3.23],
      [2.75, 5.37],
    ],
  },
  {
    side: 'west',
    f: F([-h, -h], [-h, h]),
    vents: [
      [1.38, 3.07],
      [2.11, 5.55],
      [3.53, 7.17],
    ],
  },
];
function face(out, f, slot, u0, u1, y0, y1, d, c) {
  if (u1 - u0 < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, slot, f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d), c);
}
function block(out, f, slot, u0, u1, y0, y1, d0, d1, c) {
  fbox(out, slot, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
}
function recess(out, f, left, right, bottom, top, depth, slot, c) {
  const P = f.P;
  quad4(
    out,
    slot,
    P(left, bottom, 0),
    P(left, bottom, -depth),
    P(left, top, -depth),
    P(left, top, 0),
    c,
  );
  quad4(
    out,
    slot,
    P(right, bottom, -depth),
    P(right, bottom, 0),
    P(right, top, 0),
    P(right, top, -depth),
    c,
  );
  quad4(
    out,
    slot,
    P(left, bottom, -depth),
    P(left, bottom, 0),
    P(right, bottom, 0),
    P(right, bottom, -depth),
    c,
  );
  quad4(
    out,
    slot,
    P(right, top, -depth),
    P(right, top, 0),
    P(left, top, 0),
    P(left, top, -depth),
    c,
  );
}
function doorway(out, f, level) {
  const c = f.length * 0.5,
    a = doorWidth * 0.5,
    spring = threshold + doorHeight - a,
    top = 2.39;
  const n = [4, 6, 10, 14][level],
    d = 0.31;
  const arch = roundArch(a, n).map(([u, y]) => [u + c, spring + y]);
  const outer = roundArch(a + 0.145, n).map(([u, y]) => [u + c, spring + y + 0.008]);
  const left = c - a,
    right = c + a;
  face(out, f, 'rock', 0, left, threshold, top, 0, rock);
  face(out, f, 'rock', right, f.length, threshold, top, 0, rock);
  face(out, f, 'timber', left, right, threshold, spring + 0.009, -d, timber);
  recess(out, f, left, right, threshold, spring, d, 'ashlar', trim);
  for (let j = 1; j < arch.length; j++) {
    const [u, y] = arch[j - 1],
      [v, z] = arch[j];
    quad4(out, 'rock', f.P(u, y, 0), f.P(v, z, 0), f.P(v, top, 0), f.P(u, top, 0), rock);
    quad4(out, 'ashlar', f.P(v, z, 0), f.P(u, y, 0), f.P(u, y, -d), f.P(v, z, -d), trim);
    tri(out, 'timber', f.P(c, spring, -d), f.P(v, z, -d), f.P(u, y, -d), timber);
    quad4(
      out,
      'ashlar',
      f.P(u, y, 0.015),
      f.P(v, z, 0.015),
      f.P(...outer[j], 0.018),
      f.P(...outer[j - 1], 0.018),
      mix(stone, cream, 0.08 + (j % 3) * 0.1),
    );
  }
  face(out, f, 'ashlar', left - 0.13, left, threshold, spring, 0.018, stone);
  face(out, f, 'ashlar', right, right + 0.13, threshold, spring, 0.018, stone);
  if (level >= 1) {
    face(out, f, 'timber', c - 0.019, c + 0.019, threshold + 0.04, spring - 0.02, -d + 0.013, dark);
    block(out, f, 'clock', c + 0.137, c + 0.163, 1.04, 1.114, -d + 0.018, -d + 0.041, iron);
  }
  if (level >= 2) {
    for (const u of [-0.31, -0.2, -0.095, 0.1, 0.21, 0.31])
      face(
        out,
        f,
        'timber',
        c + u - 0.008,
        c + u + 0.007,
        threshold + 0.036,
        spring - 0.04,
        -d + 0.009,
        dark,
      );
    block(out, f, 'clock', c + 0.162, c + 0.197, 1.042, 1.062, -d + 0.034, -d + 0.071, bronze);
  }
  const steps = level === 0 ? 2 : 4;
  for (let j = 0; j < steps; j++) {
    const z = j / steps,
      z1 = (j + 1) / steps,
      H = -0.6 + 0.88 * z1;
    block(
      out,
      f,
      'ashlar',
      c - 0.69,
      c + 0.69,
      -0.86,
      H,
      0.85 * (1 - z1) - 0.01,
      0.85 * (1 - z),
      stone,
    );
  }
}
function shaft(out, row, level) {
  const { side, f, vents } = row;
  face(out, f, 'rock', 0, f.length, base, threshold, 0, mix(rubbed, rock, 0.23));
  let y0 = threshold;
  if (side === 'west') {
    doorway(out, f, level);
    y0 = 2.39;
  }
  for (const [u, y] of vents) {
    const a = u - 0.05,
      b = u + 0.05,
      q = y - 0.2,
      z = y + 0.2;
    face(out, f, 'rock', 0, f.length, y0, q, 0, rock);
    face(out, f, 'rock', 0, a, q, z, 0, rock);
    face(out, f, 'rock', b, f.length, q, z, 0, rock);
    recess(out, f, a, b, q, z, 0.24, 'rock', rubbed);
    face(out, f, 'timber', a, b, q, z, -0.24, iron);
    y0 = z;
  }
  face(out, f, 'rock', 0, f.length, y0, bodyY, 0, rock);
  if (level >= 2) {
    for (const [u, y] of vents)
      face(out, f, 'ashlar', u - 0.096, u + 0.096, y - 0.26, y - 0.2, 0.011, stone);
  }
}
function shutter(out, f, u, y, b, t, level) {
  recess(out, f, u, y, b, t, 0.22, 'timber', dark);
  face(out, f, 'timber', u, y, b, t, -0.22, timber);
  const d = 0.012;
  for (const [l, r, q, z] of [
    [u - 0.058, u, b - 0.072, t + 0.067],
    [y, y + 0.058, b - 0.072, t + 0.067],
    [u, y, b - 0.079, b],
    [u, y, t, t + 0.064],
  ]) {
    if (level === 0) face(out, f, 'timber', l, r, q, z, d, dark);
    else block(out, f, 'timber', l, r, q, z, -0.1, d, dark);
  }
  if (level > 0) {
    const m = (u + y) * 0.5;
    face(out, f, 'timber', m - 0.019, m + 0.019, b + 0.022, t - 0.021, -0.168, iron);
    for (const q of [b + 0.225, t - 0.22])
      face(out, f, 'timber', u + 0.023, y - 0.039, q - 0.018, q + 0.018, -0.159, bronze);
  }
  if (level >= 2) {
    for (const q of [b + 0.044, t - 0.19])
      for (let j = 1; j < 5; j++) {
        const x = u + ((y - u) * j) / 5;
        const k = 0.065,
          dy = 0.071,
          d = -0.133;
        quad4(
          out,
          'timber',
          f.P(x - k, q + dy, d),
          f.P(x, q, d),
          f.P(x + k, q + dy, d),
          f.P(x, q + 2 * dy, d),
          bronze,
        );
      }
  }
}
function chamber(out, f, level) {
  const windowBottom = 9.31,
    windowTop = windowBottom + pairedWindowHeight;
  const offsets = [1.09, f.length - 1.09],
    h = pairedWindowWidth * 0.5;
  face(out, f, 'plaster', 0, f.length, bodyY, windowBottom, 0, cream);
  face(out, f, 'plaster', 0, f.length, windowTop, cornice, 0, cream);
  let a = 0;
  for (const k of offsets) {
    face(out, f, 'plaster', a, k - h, windowBottom, windowTop, 0, cream);
    shutter(out, f, k - h, k + h, windowBottom, windowTop, level);
    a = k + h;
  }
  face(out, f, 'plaster', a, f.length, windowBottom, windowTop, 0, cream);
  for (const [l, r] of [
    [0, 0.117],
    [f.length - 0.117, f.length],
  ])
    block(out, f, 'timber', l, r, bodyY, cornice, -0.095, 0.046, dark);
  block(out, f, 'timber', 0, f.length, bodyY - 0.029, bodyY + 0.118, -0.099, 0.039, dark);
  block(out, f, 'timber', 0, f.length, cornice - 0.153, cornice, -0.114, 0.084, dark);
}
function clock(out, f, level) {
  const c = f.length * 0.5,
    y = 8.73,
    R = clockDiameter * 0.5,
    n = [12, 20, 36, 48][level];
  const ring = (r, z) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return f.P(c + r * Math.cos(a), y + r * Math.sin(a), z);
    });
  fan(out, 'clock', ring(R + 0.035, 0.097), trim);
  fan(out, 'clock', ring(R, 0.115), pearl);
  const stroke = (u1, y1, u2, y2, t, clr, z = 0.131) => {
    const dx = u2 - u1,
      dy = y2 - y1,
      r = Math.hypot(dx, dy);
    const x = (-dy * t) / r,
      v = (dx * t) / r;
    quad4(
      out,
      'clock',
      f.P(u1 - x, y1 - v, z),
      f.P(u2 - x, y2 - v, z),
      f.P(u2 + x, y2 + v, z),
      f.P(u1 + x, y1 + v, z),
      clr,
    );
  };
  const words = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * 0.5 - (2 * Math.PI * (i + 1)) / 12,
      x = Math.cos(a),
      z = Math.sin(a);
    const end = R - 0.042,
      from = end - 0.052;
    stroke(c + from * x, y + from * z, c + end * x, y + end * z, 0.01, iron);
    if (level < 2) continue;
    const w = words[i],
      cx = c + 0.428 * x,
      cy = y + 0.428 * z,
      step = 0.031;
    for (let j = 0; j < w.length; j++) {
      const u = cx + (j - (w.length - 1) * 0.5) * step,
        t = cy + 0.036,
        b = cy - 0.029,
        q = 0.014;
      if (w[j] === 'I') stroke(u, b, u, t, 0.006, iron, 0.133);
      else if (w[j] === 'V') {
        stroke(u - q, t, u, b, 0.005, iron, 0.133);
        stroke(u, b, u + q, t, 0.005, iron, 0.133);
      } else {
        stroke(u - q, t, u + q, b, 0.005, iron, 0.133);
        stroke(u - q, b, u + q, t, 0.005, iron, 0.134);
      }
    }
  }
  for (const [angle, len, t] of [
    [2.53, 0.276, 0.017],
    [0.69, 0.392, 0.012],
  ])
    stroke(c, y, c + len * Math.cos(angle), y + len * Math.sin(angle), t, iron, 0.157);
}
function roof(out, level) {
  const b = 2.71,
    e = 11.01,
    ridgeY = 11.872,
    A = P(-0.43, ridgeY, 0),
    B = P(0.43, ridgeY, 0);
  const SW = P(-b, e, b),
    SE = P(b, e, b),
    NW = P(-b, e, -b),
    NE = P(b, e, -b);
  quad4(out, 'tile', SW, SE, B, A, tile);
  quad4(out, 'tile', NE, NW, A, B, mix(tile, rust, 0.19));
  tri(out, 'tile', SE, NE, B, tile);
  tri(out, 'tile', NW, SW, A, mix(tile, rust, 0.21));
  fbox(out, 'timber', { P }, -b, b, e - 0.142, e + 0.008, -b, b, dark, { bottom: true });
  if (level > 0) {
    fbox(
      out,
      'tile',
      { P },
      -0.5,
      0.5,
      ridgeY - 0.055,
      ridgeY + 0.019,
      -0.065,
      0.065,
      mix(tile, rust, 0.12),
    );
  }
  if (level >= 2) {
    for (const [u, v, peak] of [
      [-b, b, -0.43],
      [b, b, 0.43],
      [-b, -b, -0.43],
      [b, -b, 0.43],
    ]) {
      const dx = peak - u,
        dz = -v,
        len = Math.hypot(dx, dz),
        nx = (-dz * 0.042) / len,
        nz = (dx * 0.042) / len;
      quad4(
        out,
        'tile',
        P(u - nx, e + 0.018, v - nz),
        P(u + nx, e + 0.018, v + nz),
        P(peak + nx, ridgeY + 0.034, nz),
        P(peak - nx, ridgeY + 0.034, -nz),
        mix(tile, rust, 0.25),
      );
    }
  }
  lathe(
    out,
    'clock',
    X([0, 0]),
    [
      [ridgeY, 0.06, 0.06],
      [11.93, 0.071, 0.071],
      [height, 0.018, 0.018],
    ],
    level > 1 ? 8 : 6,
    bronze,
  );
}
function build(out, level) {
  for (const row of walls) {
    shaft(out, row, level);
    chamber(out, row.f, level);
  }
  clock(out, walls[0].f, level);
  roof(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
