import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.89 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.78 },
  ink: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.84 },
};
const {
  axis,
  front,
  shape: { tower, roof, shelter },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const F = (a, b) => wallFace(X(a), X(b));
const span = (l, r, b, f) => [
  [l, b],
  [r, b],
  [r, f],
  [l, f],
];
const prism = (out, slot, ring, y0, y1, c, o) =>
  extrude(out, slot, outwardRing(ring.map(X)), y0, y1, c, o);
const box = (out, slot, l, r, b, f, y0, y1, c, o) =>
  prism(out, slot, span(l, r, b, f), y0, y1, c, o);
const Q = (out, slot, ps, c) => quad4(out, slot, ...ps.map((p) => P(...p)), c);
const fa = (out, slot, f, ps, c) => quad4(out, slot, ...ps.map((a) => f.P(...a)), c);
const stone = rgb('b0a690'),
  limestone = rgb('c5bca4'),
  pale = rgb('d8ceb7'),
  shade = rgb('817664');
const wood = rgb('9a6339'),
  dark = rgb('423429'),
  rust = rgb('8f5641'),
  tile = rgb('995f48');
const teal = rgb('466c56'),
  mint = rgb('a4b3a1'),
  porcelain = rgb('dfdfc9');
const slate = rgb('61646a'),
  iron = rgb('494849'),
  bronze = rgb('997f5c');
const clockPale = rgb('d0c7ad'),
  clockInk = rgb('69736e');
const tint = (c, d) => c.map((x) => Math.max(0, Math.min(1, x + d)));
const lerp = (a, b, t) => a + (b - a) * t;
const ring = [tower.outline[0], tower.outline[3], tower.outline[2], tower.outline[1]];
const baseFrame = ring.map((p, i) => F(p, ring[(i + 1) % 4]));
const f0 = 5.121;
const steppedBands = [
  [-6.067, 6.067, -5.404, 5.42],
  [-6.174, 6.174, -5.557, 5.56],
  [-6.269, 6.269, -5.641, 5.652],
];

function baseTower(out, tier) {
  prism(out, 'stone', ring, tower.base, tower.plinth, tint(stone, -0.099));
  prism(out, 'stone', ring, tower.plinth - 0.034, 17.691, stone, { top: false });
  prism(out, 'plaster', ring, 17.672, tower.shaft + 0.012, pale, { top: false });
  for (const [i, f] of baseFrame.entries()) {
    const slots = [
      [
        [0.67, 3.8],
        [0.32, 8.63],
        [0.518, 13.24],
      ],
      [
        [0.38, 5.41],
        [0.61, 9.879],
        [0.37, 15.361],
      ],
      [
        [0.52, 3.857],
        [0.621, 7.882],
        [0.465, 12.414],
        [0.431, 16.159],
      ],
      [
        [0.56, 4.78],
        [0.387, 9.127],
        [0.623, 13.469],
      ],
    ][i];
    for (const [x, y] of slots) {
      if (!tier && y < 7) continue;
      const u = f.length * x,
        w = 0.137 + (x % 3) * 0.106,
        h = 0.707 + (x % 2) * 0.48;
      opening(out, f, u, y, w, h, {
        head: 'flat',
        d: 0.021,
        glassSlot: 'ink',
        glass: tint(shade, -0.144),
        frameSlot: 'stone',
        frame: stone,
        frameWidth: tier > 1 ? 0.052 : 0,
        sill: false,
      });
    }
    if (tier > 1) {
      for (let j = 1; j < 24; j++) {
        const x = f.length * (0.037 + (0.922 * ((j * 19 + i * 23) % 59)) / 59);
        const y = 0.789 + (15.973 * ((j * 29 + i * 31) % 71)) / 71;
        const w = 0.117 + (0.25 * ((j * 11) % 17)) / 17;
        const h = 0.089 + (0.211 * ((j * 7) % 19)) / 19;
        fa(
          out,
          'stone',
          f,
          [
            [x, y, 0.011],
            [Math.min(f.length - 0.014, x + w), y + 0.029, 0.011],
            [Math.min(f.length - 0.014, x + w * 0.73), y + h, 0.011],
            [x + w * 0.19, y + h * 0.894, 0.011],
          ],
          tint(stone, (((j * 13 + i * 7) % 29) - 14) * 0.0047),
        );
      }
    }
  }
}

function ribs(out, tier) {
  const cap = span(...steppedBands[0]);
  const backing = span(-5.952, 5.95, -5.298, 5.315);
  prism(out, 'plaster', backing, tower.shaft - 0.011, tower.frieze + 0.013, tint(pale, -0.105), {
    top: false,
  });
  const current = cap.map((p, i) => F(p, cap[(i + 1) % 4]));
  const sill = span(...steppedBands[1]);
  const sillFrames = sill.map((p, i) => F(p, sill[(i + 1) % 4]));
  for (const [i, f] of current.entries()) {
    const count = tier === 0 ? 4 : i % 2 === 0 ? 8 : 7;
    const ward = tower.shaft;
    const next = tower.frieze;
    const top = sillFrames[i];
    if (tier === 0) {
      fa(
        out,
        'plaster',
        f,
        [
          [0, ward, -0.18],
          [f.length, ward, -0.18],
          [f.length, next, -0.18],
          [0, next, -0.18],
        ],
        tint(pale, -0.073),
      );
    }
    for (let j = 0; j < count; j++) {
      const u = (f.length * (j + 0.5)) / count;
      const pitch = f.length / count;
      const lo = u - 0.327 * pitch,
        hi = u + 0.329 * pitch,
        h = ward + 0.227;
      const c = tint(limestone, (((j * 7 + i * 3) % 11) - 5) * 0.007);
      if (tier === 0) {
        fa(
          out,
          'trim',
          f,
          [
            [lo, ward, 0.087],
            [hi, ward, 0.087],
            [hi, next, 0.175],
            [lo, next, 0.175],
          ],
          c,
        );
        continue;
      }
      fa(
        out,
        'plaster',
        f,
        [
          [lo, ward, -0.18],
          [hi, ward, -0.18],
          [hi, next, -0.181],
          [lo, next, -0.181],
        ],
        tint(pale, -0.089),
      );
      fa(
        out,
        'trim',
        f,
        [
          [lo, h, -0.192],
          [hi, h, -0.192],
          [hi, h, 0.103],
          [lo, h, 0.103],
        ],
        c,
      );
      for (const [u, rev] of [
        [lo, true],
        [hi, false],
      ]) {
        const points = [
          [u, h, -0.185],
          [u, next, -0.185],
          [u, next, 0.161],
          [u, ward + 0.019, 0.059],
        ];
        if (rev) points.reverse();
        fa(out, 'trim', f, points, c);
      }
      const x0 = j === 0 ? 0.0 : lo - pitch * 0.186,
        x1 = j === count - 1 ? f.length : hi + pitch * 0.173;
      fa(
        out,
        'plaster',
        f,
        [
          [x0, ward, 0.087],
          [lo, ward, 0.087],
          [lo, next, 0.175],
          [x0, next, 0.175],
        ],
        pale,
      );
      fa(
        out,
        'plaster',
        f,
        [
          [hi, ward, 0.088],
          [x1, ward, 0.088],
          [x1, next, 0.175],
          [hi, next, 0.175],
        ],
        pale,
      );
      if (tier > 0)
        fa(
          out,
          'trim',
          f,
          [
            [lo, next - 0.05, 0.031],
            [hi, next - 0.05, 0.031],
            [hi, next + 0.053, 0.164],
            [lo, next + 0.053, 0.164],
          ],
          c,
        );
    }
    fbox(
      out,
      'trim',
      top,
      -0.149,
      top.length + 0.149,
      next - 0.071,
      next + 0.091,
      -0.123,
      0.094,
      limestone,
    );
    upperSlots(out, top, i, tier);
  }
  const [l, r, b, f] = steppedBands[2];
  box(
    out,
    'trim',
    l - 0.051,
    r + 0.051,
    b - 0.048,
    f + 0.056,
    tower.roofEave - 0.239,
    tower.roofEave + 0.074,
    limestone,
  );
  if (tier > 0)
    box(
      out,
      'trim',
      l - 0.244,
      r + 0.225,
      b - 0.25,
      f + 0.255,
      tower.roofEave - 0.113,
      tower.roofEave + 0.11,
      tint(limestone, -0.023),
    );
}
function upperSlots(out, f, i, tier) {
  const a = tower.frieze + 0.093,
    b = tower.roofEave - 0.118;
  const centers = [0.141, 0.297, 0.706, 0.866].map((v) => v * f.length);
  const depth = 0.364,
    w = 0.139 + (i % 2) * 0.021,
    y = a + 0.483,
    h = 0.562;
  let last = 0;
  const wall = (lo, hi, base, max) =>
    fa(
      out,
      'plaster',
      f,
      [
        [lo, base, 0],
        [hi, base, 0],
        [hi, max, 0],
        [lo, max, 0],
      ],
      pale,
    );
  if (tier === 0) {
    wall(0, f.length, a, b);
    for (const x of centers)
      fa(
        out,
        'ink',
        f,
        [
          [x - w, y, 0.012],
          [x + w, y, 0.012],
          [x + w, y + h, 0.012],
          [x - w, y + h, 0.012],
        ],
        dark,
      );
    if (i === tower.clockFace) clock(out, f, tier);
    return;
  }
  for (const x of centers) {
    const l = x - w,
      r = x + w;
    wall(last, l, a, b);
    wall(l, r, a, y);
    wall(l, r, y + h, b);
    fa(
      out,
      'ink',
      f,
      [
        [l, y, -depth],
        [r, y, -depth],
        [r, y + h, -depth],
        [l, y + h, -depth],
      ],
      dark,
    );
    fa(
      out,
      'trim',
      f,
      [
        [l, y, 0],
        [r, y, 0],
        [r, y, -depth],
        [l, y, -depth],
      ],
      limestone,
    );
    fa(
      out,
      'trim',
      f,
      [
        [r, y + h, 0],
        [l, y + h, 0],
        [l, y + h, -depth],
        [r, y + h, -depth],
      ],
      shade,
    );
    fa(
      out,
      'trim',
      f,
      [
        [l, y, -depth],
        [l, y + h, -depth],
        [l, y + h, 0],
        [l, y, 0],
      ],
      shade,
    );
    fa(
      out,
      'trim',
      f,
      [
        [r, y, 0],
        [r, y + h, 0],
        [r, y + h, -depth],
        [r, y, -depth],
      ],
      shade,
    );
    last = r;
  }
  wall(last, f.length, a, b);
  if (i === tower.clockFace) clock(out, f, tier);
}
function disc(out, slot, f, x, y, r, d, c, n) {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      return f.P(x + Math.cos(a) * r, y + Math.sin(a) * r, d);
    }),
    c,
  );
}
function clock(out, f, tier) {
  const x = f.length * 0.502,
    y = tower.clockY - 0.042,
    r = 0.794,
    n = [13, 22, 34, 42][tier];
  disc(out, 'trim', f, x, y, r + 0.071, 0.026, tint(shade, -0.027), n);
  disc(out, 'trim', f, x, y, r + 0.033, 0.031, clockPale, n);
  const face = (u, v, d = 0.053) => f.P(x + u, y + v, d),
    po = (a, d) => face(d * Math.sin(a), d * Math.cos(a));
  if (tier > 0) {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      tri(
        out,
        'ink',
        po(a + 0.048, r * 0.389),
        po(a + 0.152, r * 0.751),
        po(a + 0.099, r * 0.83),
        clockInk,
      );
      beam(out, 'ink', po(a, r * 0.796), po(a, r * 0.953), 0.052, 0.019, clockInk);
      if (tier > 1) {
        const p = po(a + 0.027, r * 0.922),
          q = po(a - 0.023, r * 0.805);
        beam(out, 'ink', p, q, 0.023, 0.012, clockInk);
      }
    }
    disc(out, 'ink', f, x, y, 0.148, 0.048, tint(clockInk, 0.028), tier > 1 ? 14 : 9);
  }
  beam(out, 'ink', face(0, 0, 0.067), po(0.956, r * 0.689), 0.063, 0.035, clockInk);
  beam(out, 'ink', face(0, 0, 0.067), po(5.313, r * 0.506), 0.053, 0.029, clockInk);
}
function figure(out, tier) {
  if (tier < 1) return;
  const f = baseFrame[tower.clockFace],
    x = f.length * 0.5,
    y = 17.464;
  opening(out, f, x, y, 1.148, 1.643, {
    head: 'tudor',
    d: 0.022,
    glassSlot: 'wood',
    glass: dark,
    frameSlot: 'trim',
    frame: shade,
    frameWidth: 0.123,
    sill: false,
  });
  fbox(out, 'wood', f, x - 0.684, x + 0.688, y - 0.171, y - 0.019, 0.003, 0.273, dark);
  fbox(out, 'wood', f, x - 0.125, x + 0.135, y + 0.191, y + 1.016, 0.025, 0.21, wood);
  disc(out, 'wood', f, x, y + 1.124, 0.145, 0.229, tint(wood, 0.111), tier > 1 ? 12 : 7);
  beam(
    out,
    'wood',
    f.P(x - 0.164, y + 0.858, 0.163),
    f.P(x - 0.417, y + 0.548, 0.226),
    0.112,
    0.103,
    tint(wood, 0.079),
  );
  beam(
    out,
    'wood',
    f.P(x + 0.119, y + 0.86, 0.153),
    f.P(x + 0.385, y + 0.711, 0.235),
    0.104,
    0.103,
    wood,
  );
  if (tier > 1)
    beam(
      out,
      'wood',
      f.P(x + 0.32, y + 0.718, 0.246),
      f.P(x + 0.31, y + 1.096, 0.261),
      0.034,
      0.032,
      shade,
    );
}

function roofShell(out, tier) {
  const eave = tower.roofEave + 0.087;
  const base = span(-6.487, 6.475, -5.874, 5.889);
  const shoulder = span(-4.688, 4.678, -4.049, 4.073);
  const raised = span(-1.755, 1.754, -1.631, 1.63);
  prism(out, 'metal', raised, roof.lanternBase - 0.021, roof.lanternBase + 0.032, slate);
  const profiles = [base, shoulder, raised],
    Y = [eave, roof.shoulder, roof.lanternBase];
  const at = (i, u, t, raise = 0.0) => {
    const phase = t < 0 ? 0 : 1,
      m = t < 0 ? 1 + t : t,
      next = (i + 1) % 4;
    const read = (j) => profiles[j][i].map((a, k) => lerp(a, profiles[j][next][k], u));
    const A = read(phase),
      B = read(phase + 1);
    const q = [lerp(A[0], B[0], m), lerp(Y[phase], Y[phase + 1], m) + raise, lerp(A[1], B[1], m)];
    const f = F(base[i], base[next]);
    const pt = P(...q);
    return [pt[0] + f.normal[0] * raise * 0.451, pt[1], pt[2] + f.normal[1] * raise * 0.451];
  };
  const panels = (i, u, v, t, r, c, raised = 0.072) =>
    quad4(
      out,
      'tile',
      at(i, u, t, raised),
      at(i, v, t, raised),
      at(i, v, r, raised),
      at(i, u, r, raised),
      c,
    );
  for (let i = 0; i < 4; i++) {
    quad4(
      out,
      'tile',
      at(i, 0, -1),
      at(i, 1, -1),
      at(i, 1, 0),
      at(i, 0, 0),
      tint(tile, (i - 2) * 0.017),
    );
    quad4(
      out,
      'tile',
      at(i, 0, 0),
      at(i, 1, 0),
      at(i, 1, 1),
      at(i, 0, 1),
      tint(rust, (i - 2) * 0.013),
    );
    panels(i, 0, 1, 0, 0.071, teal);
    // Glazed diagonal border and alternating light edge tabs on the steep pitch.
    for (const side of [0, 1]) {
      const u = side === 0 ? 0.082 : 0.877,
        v = side === 0 ? 0.123 : 0.918;
      quad4(
        out,
        'tile',
        at(i, u, 0.048, 0.081),
        at(i, v, 0.048, 0.081),
        at(i, lerp(v, 0.49, 0.713), 0.92, 0.081),
        at(i, lerp(u, 0.49, 0.713), 0.92, 0.081),
        mint,
      );
      panels(i, side === 0 ? 0.079 : 0.87, side === 0 ? 0.127 : 0.918, -0.895, -0.24, teal);
      if (tier > 0) {
        const a = at(i, u, 0.066, 0.112),
          b = at(i, lerp(u, 0.49, 0.713), 0.907, 0.112);
        beam(out, 'tile', a, b, 0.072, 0.066, porcelain);
      }
    }
    if (tier > 0) {
      const rows = tier > 1 ? 16 : 10;
      for (let k = 1; k < rows; k++) {
        const u = k / rows;
        tri(
          out,
          'tile',
          at(i, u - 0.018, 0.076, 0.1),
          at(i, u + 0.018, 0.076, 0.1),
          at(i, u, 0.146, 0.1),
          porcelain,
        );
      }
      if (roof.dateFaces.includes(i)) dateField(out, i, at, tier);
    }
    dormers(out, i, base, tier);
  }
}
const digits = {
  1: ['01100', '11100', '01100', '01100', '01100', '01100', '11110'],
  8: ['01110', '11011', '11011', '01110', '11011', '11011', '01110'],
  3: ['11110', '00011', '00011', '01110', '00011', '00011', '11110'],
  2: ['01110', '11011', '00011', '00110', '01100', '11000', '11111'],
};
function dateField(out, i, at, tier) {
  for (const [k, c] of [...'1832'].entries()) {
    for (const [r, row] of digits[c].entries()) {
      let lo = -1;
      for (let j = 0; j <= row.length; j++) {
        if (row[j] === '1' && lo < 0) lo = j;
        if (row[j] !== '1' && lo >= 0) {
          const u = 0.265 + k * 0.119 + lo * 0.0165,
            v = 0.265 + k * 0.119 + j * 0.0165;
          const y = 0.338 + (6 - r) * 0.029,
            z = y + 0.0287;
          quad4(
            out,
            'tile',
            at(i, u, y, 0.127),
            at(i, v, y, 0.127),
            at(i, v, z, 0.127),
            at(i, u, z, 0.127),
            porcelain,
          );
          lo = -1;
        }
      }
    }
  }
  if (tier > 1) {
    for (const k of [
      0.113, 0.164, 0.215, 0.266, 0.317, 0.368, 0.419, 0.47, 0.521, 0.572, 0.623, 0.674, 0.725,
      0.776, 0.827, 0.878,
    ]) {
      tri(
        out,
        'tile',
        at(i, k - 0.015, 0.079, 0.113),
        at(i, k + 0.015, 0.079, 0.113),
        at(i, k, 0.14, 0.113),
        tint(porcelain, -0.034),
      );
    }
  }
}
function dormers(out, i, base, tier) {
  const lo = base[i],
    hi = base[(i + 1) % 4],
    row = F(lo, hi);
  const dy = tower.roofEave + 0.961;
  for (const t of [0.225, 0.497, 0.773]) {
    const len = row.length,
      f = row;
    const x = t * len,
      w = tier > 0 ? 0.505 : 0.391;
    if (tier === 0) {
      fa(
        out,
        'wood',
        f,
        [
          [x - w, dy, -0.573],
          [x + w, dy, -0.573],
          [x + w, dy + 1.16, -0.573],
          [x - w, dy + 1.16, -0.573],
        ],
        dark,
      );
      tri(
        out,
        'tile',
        f.P(x - w, dy + 1.16, -0.572),
        f.P(x + w, dy + 1.16, -0.572),
        f.P(x, dy + 1.652, -0.572),
        tile,
      );
      continue;
    }
    fbox(out, 'wood', f, x - w, x + w, dy, dy + 1.155, -1.328, -0.588, tint(wood, t * 0.067));
    fbox(
      out,
      'wood',
      f,
      x - w * 0.621,
      x + w * 0.621,
      dy + 0.119,
      dy + 0.963,
      -0.621,
      -0.572,
      shade,
    );
    const A = f.P(x - w - 0.132, dy + 1.149, -0.501),
      B = f.P(x + w + 0.131, dy + 1.149, -0.501);
    const C = f.P(x, dy + 1.642, -0.501),
      D = f.P(x, dy + 1.786, -1.953);
    if (tier > 0) {
      tri(out, 'tile', A, C, D, tile);
      tri(out, 'tile', C, B, D, tint(tile, -0.03));
      tri(out, 'wood', A, B, C, wood);
      for (const y of [dy + 0.228, dy + 0.442, dy + 0.663, dy + 0.884])
        fbox(out, 'wood', f, x - w * 0.571, x + w * 0.571, y, y + 0.067, -0.586, -0.535, wood);
    }
  }
}
function ring8(x, z, r, y) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 4;
    return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
  });
}
function spool(out, slot, x, z, rows, c) {
  for (let i = 1; i < rows.length; i++) {
    const A = ring8(x, z, ...rows[i - 1]),
      B = ring8(x, z, ...rows[i]);
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8;
      Q(out, slot, [A[j], A[k], B[k], B[j]], tint(c, ((j % 4) - 1) * 0.023));
    }
  }
}
function turrets(out, tier) {
  for (const u of [-4.232, 4.224])
    for (const v of [-3.531, 3.553]) {
      const y = roof.shoulder - 0.29,
        e = y + 2.313;
      box(out, 'wood', u - 0.618, u + 0.618, v - 0.618, v + 0.618, y, e, wood);
      const pin = 0.744,
        top = e + 1.769;
      spool(
        out,
        'metal',
        u,
        v,
        [
          [pin, e - 0.072],
          [0.466, e + 0.57],
          [0.083, top],
        ],
        slate,
      );
      if (tier > 0) {
        box(
          out,
          'trim',
          u - 0.084,
          u + 0.084,
          v - 0.084,
          v + 0.084,
          top - 0.027,
          top + 0.192,
          bronze,
        );
        const f = F([u - 0.622, v + 0.617], [u + 0.622, v + 0.617]);
        fbox(
          out,
          'wood',
          f,
          f.length * 0.235,
          f.length * 0.764,
          y + 0.418,
          e - 0.125,
          0.016,
          0.049,
          dark,
        );
        if (tier > 1)
          for (const y0 of [y + 0.533, y + 0.814, y + 1.133, y + 1.48, y + 1.832])
            fbox(
              out,
              'wood',
              f,
              f.length * 0.262,
              f.length * 0.736,
              y0,
              y0 + 0.084,
              0.037,
              0.074,
              tint(wood, -0.055),
            );
      }
    }
}
function lantern(out, tier) {
  const { lanternBase: y, lanternTop: z, spireTop: s } = roof;
  spool(
    out,
    'metal',
    0,
    0.027,
    [
      [1.986, y - 0.077],
      [1.594, y + 0.341],
    ],
    slate,
  );
  spool(
    out,
    'wood',
    0,
    0.027,
    [
      [1.584, y + 0.301],
      [1.479, z],
    ],
    wood,
  );
  const [A, B] = [ring8(0, 0.027, 1.587, y + 0.391), ring8(0, 0.027, 1.503, z - 0.064)];
  if (tier > 0)
    for (let i = 0; i < 8; i++) {
      const f = F(X2(A[i]), X2(A[(i + 1) % 8]));
      const u = f.length * 0.5;
      fbox(out, 'wood', f, u - 0.344, u + 0.344, y + 0.519, z - 0.243, 0.035, 0.104, dark);
      if (tier > 1)
        for (let k = 1; k <= 7; k++) {
          const h = lerp(y + 0.691, z - 0.363, k / 8);
          fbox(
            out,
            'wood',
            f,
            u - 0.309,
            u + 0.306,
            h - 0.031,
            h + 0.057,
            0.072,
            0.126,
            tint(wood, -0.042),
          );
        }
      beam(out, 'wood', P(...A[i]), P(...B[i]), 0.079, 0.082, tint(wood, 0.088));
    }
  spool(
    out,
    'metal',
    0,
    0.027,
    [
      [1.647, z - 0.087],
      [1.756, z + 0.012],
      [1.683, z + 0.218],
      [0.988, z + 0.993],
      [0.814, z + 1.307],
      [1.152, z + 1.581],
      [1.258, z + 1.946],
      [1.048, z + 2.382],
      [0.788, z + 2.736],
      [0.454, z + 2.952],
      [0.076, s],
    ],
    slate,
  );
  box(out, 'trim', -0.082, 0.082, -0.076, 0.086, s - 0.034, s + 0.139, bronze);
  if (tier > 0) {
    beam(out, 'metal', P(0, s + 0.055, 0.027), P(0, s + 1.15, 0.027), 0.052, 0.053, iron);
    spool(
      out,
      'trim',
      0,
      0.027,
      [
        [0.06, s + 0.39],
        [0.171, s + 0.467],
        [0.178, s + 0.556],
        [0.075, s + 0.657],
      ],
      bronze,
    );
  }
}
const X2 = ([x, , z]) => [x, z];

function entry(out, tier) {
  const { l, r, front: f, ground, eave, ridge } = shelter;
  box(out, 'stone', l, r, f0 - 0.141, f, tower.base, ground, shade);
  box(out, 'plaster', l, l + 0.252, f0 - 0.121, f, ground - 0.021, eave, pale);
  box(out, 'plaster', r - 0.257, r + 0.011, f0 - 0.126, f, ground - 0.011, eave, pale);
  const F0 = F([r, f], [l, f]);
  const w = 1.472,
    n = F0.length * 0.5;
  fbox(out, 'plaster', F0, 0, n - w, ground, eave, -0.266, 0.012, pale);
  fbox(out, 'plaster', F0, n + w, F0.length, ground, eave, -0.266, 0.012, pale);
  fbox(out, 'plaster', F0, n - w, n + w, 2.568, eave, -0.265, 0.012, pale);
  fbox(
    out,
    'trim',
    F0,
    n - w - 0.105,
    n - w + 0.136,
    ground - 0.02,
    2.572,
    -0.036,
    0.079,
    limestone,
  );
  fbox(
    out,
    'trim',
    F0,
    n + w - 0.126,
    n + w + 0.104,
    ground - 0.02,
    2.572,
    -0.036,
    0.079,
    limestone,
  );
  box(out, 'trim', -1.568, 1.58, f - 0.181, f + 0.359, tower.base, ground - 0.077, limestone);
  const top = f0 + 0.113,
    R = [(l + r) * 0.5, ridge, top],
    S = [(l + r) * 0.5, ridge - 0.837, f - 0.984];
  tri(out, 'plaster', P(l - 0.212, eave, top), P(r + 0.213, eave, top), P(...R), pale);
  Q(out, 'tile', [[l - 0.213, eave, f + 0.171], [l - 0.212, eave, top], R, S], tint(tile, -0.027));
  Q(out, 'tile', [[r + 0.215, eave, top], [r + 0.215, eave, f + 0.171], S, R], tile);
  tri(
    out,
    'tile',
    P(r + 0.215, eave, f + 0.171),
    P(l - 0.213, eave, f + 0.171),
    P(...S),
    tint(tile, -0.051),
  );
  const inside = F([r, f0 + 0.05], [l, f0 + 0.05]);
  opening(out, inside, n, ground + 0.035, 2.215, 2.821, {
    head: 'round',
    d: 0.027,
    glassSlot: 'wood',
    glass: dark,
    frameSlot: 'trim',
    frame: limestone,
    frameWidth: tier > 0 ? 0.121 : 0,
    sill: false,
  });
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  baseTower(out, tier);
  ribs(out, tier);
  figure(out, tier);
  roofShell(out, tier);
  turrets(out, tier);
  lantern(out, tier);
  entry(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
