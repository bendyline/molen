import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  shade: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const { axis, front, shape } = site;
const light = rgb('dacdb7'),
  lime = rgb('d6cab5'),
  timber = rgb('855c40'),
  cocoa = rgb('6e4e36');
const board = rgb('aa896a'),
  trim = rgb('ad987d'),
  shadow = rgb('544840'),
  ink = rgb('433d34');
const stone = rgb('aca08a'),
  coarse = rgb('a8977d'),
  dull = rgb('6b7078'),
  ridge = rgb('777976');
const tile = ['666a72', '686d76', '6d7079', '6d727b', '656b75', '70737c'].map(rgb);
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const steps = [0, 0.21, 0.45, 0.7, 1];
function ring(range) {
  const [u0, u1, v0, v1] = range.extents;
  const uc = (u0 + u1) / 2,
    vc = (v0 + v1) / 2;
  const rot = {
    south: [1, 0, 0, 1],
    east: [0, -1, 1, 0],
    north: [-1, 0, 0, -1],
    west: [0, 1, -1, 0],
  }[range.bearing];
  const p = (a, y, b) => P(uc + a * rot[0] + b * rot[2], y, vc + a * rot[1] + b * rot[3]);
  const deep = range.bearing === 'north' || range.bearing === 'south';
  return {
    P: p,
    L: (deep ? u1 - u0 : v1 - v0) / 2,
    W: (deep ? v1 - v0 : u1 - u0) / 2,
    hc: range.id === 'raised-sarangchae-hall',
    front: range.id === 'lower-front-range',
    court: range.id === 'courtyard-end-return',
    ...range,
  };
}
function box(out, F, slot, u0, u1, y0, y1, d0, d1, c, bottom = false) {
  if (u1 - u0 < 0.007 || y1 - y0 < 0.007 || d1 - d0 < 0.007) return;
  fbox(out, slot, F, u0, u1, y0, y1, d0, d1, c, { bottom });
}
function oriented(out, slot, ps, tone, up) {
  const [a, b, c] = ps;
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  const flip = y > 0 !== up;
  if (ps.length === 3) tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tone);
  else quad4(out, slot, a, ...(flip ? [ps[3], c, b] : [b, c, ps[3]]), tone);
}
function curve(F, x, t, side) {
  const { L, W, eaves, ridge, hip, hc } = F;
  const length = L - hip * t;
  const lift = (hc ? 0.319 : 0.177) * Math.pow(Math.abs(x), 4) * (1 - 0.714 * t);
  const y = eaves + (ridge - eaves) * t * (0.49 + 0.51 * t) + lift;
  return [length * x, y, side * W * (1 - t)];
}
function roofSkin(out, F, level) {
  const stations =
    level === 0 ? [-1, -0.54, 0.54, 1] : [-1, -0.865, -0.57, -0.21, 0.21, 0.57, 0.865, 1];
  const slope = level === 0 ? [0, 0.33, 1] : steps;
  const local = (x, t, side) => F.P(...curve(F, x, t, side));
  for (const side of [-1, 1]) {
    for (const [i, t] of slope.slice(0, -1).entries()) {
      const next = slope[i + 1];
      for (const [j, x] of stations.slice(0, -1).entries()) {
        const q = stations[j + 1];
        oriented(
          out,
          'tile',
          [local(x, t, side), local(q, t, side), local(q, next, side), local(x, next, side)],
          tile[Math.floor(j / 2 + i / 2 + 4) % tile.length],
          true,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    for (const [i, t] of slope.slice(0, -1).entries()) {
      const t1 = slope[i + 1],
        a = local(side, t, -1),
        b = local(side, t, 1),
        c = local(side, t1, 1);
      if (t1 === 1) oriented(out, 'tile', [a, b, c], dull, true);
      else oriented(out, 'tile', [a, b, c, local(side, t1, -1)], dull, true);
    }
  }
  for (const side of [-1, 1]) {
    for (const [i, x] of stations.slice(0, -1).entries()) {
      const n = stations[i + 1],
        a = curve(F, x, 0, side),
        b = curve(F, n, 0, side);
      oriented(
        out,
        'timber',
        [
          F.P(...a),
          F.P(...b),
          F.P(b[0], b[1] - 0.119, b[2] * 0.867),
          F.P(a[0], a[1] - 0.119, a[2] * 0.867),
        ],
        cocoa,
        false,
      );
    }
  }
  const underside = F.eaves - 0.095;
  const deep = F.W * 0.868;
  const length = F.L - 0.054;
  oriented(
    out,
    'timber',
    [
      F.P(-length, underside, -deep),
      F.P(length, underside, -deep),
      F.P(length, underside, deep),
      F.P(-length, underside, deep),
    ],
    cocoa,
    false,
  );
  const y = F.ridge,
    x = F.L - F.hip;
  box(out, F, 'tile', -x - 0.04, x + 0.04, y - 0.06, y + 0.102, -0.104, 0.104, ridge);
  if (level > 0) {
    const stable = x + 0.028;
    for (const e of [-1, 1])
      box(
        out,
        F,
        'tile',
        e * stable - 0.143,
        e * stable + 0.143,
        y + 0.04,
        y + 0.174,
        -0.132,
        0.132,
        dull,
      );
  }
}
function tiles(out, F, level) {
  if (level < 2) return;
  const stride = level === 2 ? 0.626 : F.hc ? 0.289 : 0.379;
  const count = Math.max(4, Math.floor((F.L * 2) / stride));
  const widths = level === 2 ? [-0.038, 0, 0.038] : [-0.056, -0.025, 0.025, 0.056];
  const segment = level === 2 ? [0, 0.224, 0.585, 0.927] : [0, 0.207, 0.436, 0.662, 0.856, 0.952];
  for (const side of [-1, 1]) {
    for (let i = 1; i < count; i++) {
      const x = (i * 2) / count - 1;
      const p = (t, off) => {
        const [u, y, v] = curve(F, x, t, side);
        const r = Math.abs(off) < 0.027 ? 0.054 : 0.016;
        return F.P(u + off, y + r, v);
      };
      for (const [j, t] of segment.slice(0, -1).entries()) {
        const s = segment[j + 1];
        for (const [n, a] of widths.slice(0, -1).entries()) {
          const b = widths[n + 1];
          oriented(
            out,
            'tile',
            [p(t, a), p(t, b), p(s, b), p(s, a)],
            tile[((i % 5) + 1) % tile.length],
            true,
          );
        }
      }
    }
  }
}
function lateralFrame(F, side) {
  return { P: (a, y, d) => F.P(side * d, y, -side * a) };
}
const lettering = [
  [
    [0.32, 0.93, 0.43, 0.82],
    [0.14, 0.75, 0.86, 0.75],
    [0.14, 0.74, 0.12, 0.52],
    [0.87, 0.75, 0.86, 0.53],
    [0.31, 0.45, 0.65, 0.61],
    [0.19, 0.33, 0.77, 0.39],
    [0.43, 0.46, 0.43, 0.19],
    [0.43, 0.19, 0.79, 0.17],
    [0.79, 0.17, 0.84, 0.29],
  ],
  [
    [0.19, 0.63, 0.82, 0.63],
    [0.51, 0.9, 0.51, 0.43],
    [0.29, 0.43, 0.73, 0.43],
    [0.29, 0.43, 0.29, 0.17],
    [0.73, 0.43, 0.73, 0.17],
    [0.29, 0.17, 0.73, 0.17],
  ],
  [
    [0.44, 0.94, 0.44, 0.76],
    [0.19, 0.88, 0.19, 0.74],
    [0.19, 0.74, 0.78, 0.74],
    [0.78, 0.74, 0.78, 0.88],
    [0.31, 0.66, 0.73, 0.66],
    [0.28, 0.65, 0.22, 0.18],
    [0.42, 0.53, 0.52, 0.53],
    [0.65, 0.54, 0.79, 0.54],
    [0.41, 0.52, 0.42, 0.41],
    [0.79, 0.53, 0.79, 0.42],
    [0.41, 0.41, 0.52, 0.41],
    [0.66, 0.42, 0.79, 0.42],
    [0.37, 0.33, 0.54, 0.33],
    [0.46, 0.38, 0.46, 0.16],
    [0.62, 0.35, 0.82, 0.36],
    [0.74, 0.36, 0.61, 0.15],
    [0.64, 0.29, 0.85, 0.16],
  ],
  [
    [0.42, 0.91, 0.52, 0.78],
    [0.23, 0.72, 0.76, 0.72],
    [0.29, 0.61, 0.38, 0.35],
    [0.66, 0.63, 0.56, 0.34],
    [0.12, 0.26, 0.84, 0.26],
  ],
];
function writePlaque(out, F, center, bottom, d) {
  const tone = rgb('d9c29d');
  for (const [i, letter] of lettering.entries()) {
    for (const [u, y, v, z] of letter) {
      const x = center - 0.885 + i * 0.435;
      const a = x + u * 0.392,
        b = x + v * 0.392,
        p = bottom + y * 0.338,
        q = bottom + z * 0.338;
      const d0 = b - a,
        d1 = q - p,
        k = 0.01 / Math.hypot(d0, d1);
      quad4(
        out,
        'shade',
        F.P(a + d1 * k, p - d0 * k, d),
        F.P(b + d1 * k, q - d0 * k, d),
        F.P(b - d1 * k, q + d0 * k, d),
        F.P(a - d1 * k, p + d0 * k, d),
        tone,
      );
    }
  }
}
function wallSegment(out, F, u0, u1, level) {
  const { deck, L, W, eaves, hc, court } = F;
  const inset = hc ? 0.844 : 0.462;
  const back = -W + inset,
    bodyFront = W - (hc ? 1.303 : 0.523);
  const finish = eaves - 0.165;
  box(out, F, 'timber', u0, u1, finish - 0.03, eaves + 0.067, back, bodyFront, cocoa);
  box(out, F, 'rock', u0, u1, shape.foundation, deck + 0.028, back - 0.167, W - 0.329, stone);
  if (level === 0) {
    box(out, F, 'plaster', u0, u1, deck, finish, back, bodyFront, lime);
    return;
  }
  if (court) {
    box(out, F, 'plaster', u0, u1, deck, finish, back, bodyFront, light);
    return;
  }
  const edge = hc ? 0.121 : 0.093;
  box(out, F, 'plaster', u0, u1, deck + 0.043, finish, back, back + 0.123, lime);
  box(out, F, 'plaster', u0, u0 + 0.102, deck + 0.043, finish, back, bodyFront, lime);
  box(out, F, 'plaster', u1 - 0.104, u1, deck + 0.043, finish, back, bodyFront, lime);
  box(
    out,
    F,
    'timber',
    u0,
    u1,
    finish - 0.333,
    finish,
    bodyFront - 0.168,
    bodyFront + 0.119,
    timber,
  );
  box(out, F, 'timber', u0, u1, deck, deck + 0.145, back, W - 0.479, cocoa);
  const bays = hc ? 4 : Math.max(1, Math.ceil((u1 - u0) / 3.1));
  const dx = (u1 - u0) / bays;
  for (let i = 0; i <= bays; i++) {
    const x = u0 + i * dx;
    box(
      out,
      F,
      'timber',
      Math.max(u0, x - edge),
      Math.min(u1, x + edge),
      deck + 0.016,
      finish,
      bodyFront - 0.071,
      bodyFront + 0.151,
      timber,
    );
    if (level > 1) {
      box(
        out,
        F,
        'timber',
        Math.max(u0, x - 0.178),
        Math.min(u1, x + 0.178),
        finish - 0.223,
        finish - 0.093,
        bodyFront - 0.045,
        W - 0.172,
        cocoa,
      );
    }
  }
  for (let i = 0; i < bays; i++) {
    const l = u0 + i * dx + edge,
      r = u0 + (i + 1) * dx - edge;
    const sill = deck + (hc ? 0.237 : 0.689),
      head = finish - 0.469;
    const recess = bodyFront - 0.083;
    const clear = hc && i === 2;
    if (!clear) {
      box(out, F, 'plaster', l, r, deck + 0.089, sill, bodyFront - 0.106, bodyFront + 0.015, light);
      if (hc || i % 3 !== 1) {
        box(
          out,
          F,
          'wood',
          l + 0.069,
          r - 0.068,
          sill,
          head,
          recess - 0.017,
          recess + 0.012,
          board,
        );
        box(
          out,
          F,
          'shade',
          l + 0.122,
          r - 0.123,
          sill + 0.129,
          head - 0.208,
          recess + 0.016,
          recess + 0.041,
          hc ? shadow : ink,
        );
      } else {
        box(out, F, 'plaster', l, r, sill, head, bodyFront - 0.093, bodyFront + 0.014, light);
      }
    } else {
      box(out, F, 'shade', l - 0.022, r + 0.022, sill, head, back + 0.15, back + 0.168, ink);
      for (const x of [l + 0.067, r - 0.244])
        box(
          out,
          F,
          'wood',
          x,
          x + 0.177,
          deck + 0.134,
          head,
          bodyFront - 0.159,
          bodyFront - 0.075,
          board,
        );
    }
    box(out, F, 'plaster', l, r, head, finish - 0.318, bodyFront - 0.106, bodyFront + 0.017, light);
    if (level > 1 && (hc || i % 3 !== 1) && !clear) {
      const panels = hc ? 3 : 2;
      for (let k = 0; k < panels; k++) {
        const step = (r - l) / panels;
        const left = l + k * step + 0.059,
          right = l + (k + 1) * step - 0.059;
        for (let j = 0; j <= (level === 3 ? 6 : 3); j++) {
          const per = (right - left) / (level === 3 ? 6 : 3),
            x = left + j * per;
          box(
            out,
            F,
            'timber',
            x - 0.017,
            x + 0.017,
            sill,
            head,
            recess + 0.043,
            recess + 0.076,
            timber,
          );
        }
      }
      for (const y of [sill + 0.386, sill + 0.715, head - 0.277])
        box(
          out,
          F,
          'timber',
          l + 0.037,
          r - 0.037,
          y - 0.023,
          y + 0.023,
          recess + 0.045,
          recess + 0.074,
          cocoa,
        );
    }
  }
  if (hc) {
    box(out, F, 'wood', u0, u1, deck + 0.039, deck + 0.082, bodyFront - 0.044, W - 0.272, board);
    const lead = W - 0.323;
    for (let i = 0; i < 9; i++) {
      const x = u0 + (i * (u1 - u0)) / 8;
      if (i === 2 || i === 5) continue;
      box(
        out,
        F,
        'timber',
        Math.max(u0, x - 0.043),
        Math.min(u1, x + 0.043),
        deck + 0.084,
        deck + 0.579,
        lead - 0.035,
        lead + 0.025,
        cocoa,
      );
    }
    const railLevel = deck + 0.531;
    for (const [a, b] of [
      [u0, u0 + 2.56],
      [u0 + 3.63, u0 + 7.405],
      [u0 + 8.597, u1],
    ])
      box(out, F, 'timber', a, b, railLevel, railLevel + 0.074, lead - 0.034, lead + 0.028, cocoa);
    for (const x of [u0 + 3.09, u0 + 8.016]) {
      for (let i = 0; i < 3; i++)
        box(
          out,
          F,
          'trim',
          x - 0.507,
          x + 0.507,
          deck - 0.945,
          deck - 0.636 + i * 0.321,
          lead - 0.113,
          lead + 0.49 - i * 0.157,
          coarse,
        );
    }
    const center = u0 + 2.51 * dx;
    box(
      out,
      F,
      'timber',
      center - 1.038,
      center + 1.107,
      finish - 0.553,
      finish - 0.096,
      bodyFront + 0.167,
      bodyFront + 0.243,
      cocoa,
    );
    box(
      out,
      F,
      'shade',
      center - 0.934,
      center + 1.018,
      finish - 0.506,
      finish - 0.158,
      bodyFront + 0.246,
      bodyFront + 0.255,
      ink,
    );
    if (level > 1) writePlaque(out, F, center, finish - 0.501, bodyFront + 0.262);
  }
  if (level > 1) {
    for (const side of [-1, 1]) {
      const C = lateralFrame(F, side),
        d = side > 0 ? u1 : u0;
      const z = side > 0 ? d : -d;
      box(
        out,
        C,
        'timber',
        -W + 0.541,
        W - 0.541,
        deck + 0.036,
        deck + 0.149,
        z - 0.055,
        z + 0.014,
        timber,
      );
    }
  }
}
function facade(out, F, level) {
  const low = -F.L + 0.323,
    high = F.L - 0.319;
  if (F.front) {
    const center = shape.visitorGate.u - (F.extents[0] + F.extents[1]) / 2;
    const cut = shape.visitorGate.half;
    wallSegment(out, F, low, center - cut, level);
    wallSegment(out, F, center + cut, high, level);
    box(
      out,
      F,
      'timber',
      center - cut,
      center + cut,
      shape.visitorGate.clear,
      F.eaves - 0.08,
      -F.W + 0.411,
      F.W - 0.255,
      cocoa,
    );
    if (level > 0)
      box(
        out,
        F,
        'timber',
        center - cut - 0.157,
        center + cut + 0.157,
        shape.visitorGate.clear - 0.176,
        shape.visitorGate.clear,
        F.W - 0.65,
        F.W - 0.309,
        timber,
      );
  } else {
    wallSegment(out, F, low, high, level);
  }
}
function build(out, level) {
  const connection = { P };
  box(out, connection, 'rock', 1.593, 4.991, shape.foundation, 0.868, -9.713, -7.754, stone);
  box(out, connection, 'plaster', 1.593, 4.991, 0.868, 3.15, -9.713, -7.754, lime);
  for (const range of shape.ranges) {
    const F = ring(range);
    facade(out, F, level);
    roofSkin(out, F, level);
    tiles(out, F, F.court ? Math.min(1, level) : level);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
