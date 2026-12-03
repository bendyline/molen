import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  timber: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.97 },
  paint: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.92 },
  foundation: { slot: 'foundation', graph: 'stone', roughness: 0.97 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  sash: { slot: 'window', graph: 'window_sliding', roughness: 0.78 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const { u, v } = site.axes;
const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const view = (out) => ({
  addQuad(slot, mat, points, n, uv, c) {
    out.addQuad(slot, mat, points.map(rotate), rotate(n), uv, c);
  },
  addTriangle(slot, mat, points, n, uv, c) {
    out.addTriangle(slot, mat, points.map(rotate), rotate(n), uv, c);
  },
});
const C = {
  wood: rgb('938069'),
  anvil: rgb('8e7a64'),
  light: rgb('b39f82'),
  honey: rgb('b2a088'),
  end: rgb('9b8975'),
  soiled: rgb('7c6d60'),
  beams: rgb('88604b'),
  brown: rgb('785648'),
  paint: rgb('8f5f50'),
  faded: rgb('c1a88e'),
  green: rgb('4e7165'),
  oldGreen: rgb('37554c'),
  roomShadow: rgb('202822'),
  worn: rgb('887860'),
  paleBoard: rgb('a49377'),
  glass: rgb('626963'),
  dark: rgb('292a29'),
  stone: rgb('8a7a6f'),
  mortar: rgb('a9a096'),
  concrete: rgb('b6a397'),
  nose: rgb('bfaea1'),
  rust: rgb('a56f57'),
  zinc: rgb('96918a'),
  pipe: rgb('9a8070'),
  glassWarm: rgb('615c55'),
  bracket: rgb('51443b'),
};
const south = (z) => facade([0, z], [1, 0]),
  north = (z) => facade([0, z], [-1, 0]);
const west = (x) => facade([x, 0], [0, 1]),
  east = (x) => facade([x, 0], [0, -1]);
const box = (out, key, x0, x1, y0, y1, z0, z1, c, bottom = false) =>
  abox(out, key, [x0, y0, z0], [x1, y1, z1], c, { bottom });
function face(out, key, F, a, b, lo, hi, c, d = 0) {
  if (b <= a || hi <= lo) return;
  quad4(out, key, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
}
function rearSash(out, F, { u, w, y, h, kind }, lod) {
  const a = u - w * 0.5,
    b = u + w * 0.5,
    top = y + h,
    d = -0.163;
  const isGlass = kind === 'sash';
  const tint =
    kind === 'portal'
      ? C.roomShadow
      : kind === 'exit'
        ? C.green
        : kind === 'sash'
          ? C.glass
          : C.dark;
  if (isGlass) {
    out.addQuad(
      'sash',
      'metric:uv',
      [F.P(a, y, d), F.P(b, y, d), F.P(b, top, d), F.P(a, top, d)],
      [F.normal[0], 0, F.normal[1]],
      [
        [0.164, 0.19],
        [0.337, 0.19],
        [0.337, 0.81],
        [0.164, 0.81],
      ],
      tint,
    );
  } else {
    face(out, 'paint', F, a, b, y, top, tint, kind === 'portal' ? -1.3 : d);
  }
  const front = kind === 'portal' ? -1.3 : d;
  quad4(out, 'timber', F.P(a, y, front), F.P(a, top, front), F.P(a, top, 0), F.P(a, y, 0), C.end);
  quad4(out, 'timber', F.P(b, y, 0), F.P(b, top, 0), F.P(b, top, front), F.P(b, y, front), C.end);
  quad4(
    out,
    'timber',
    F.P(a, top, front),
    F.P(b, top, front),
    F.P(b, top, 0),
    F.P(a, top, 0),
    C.soiled,
  );
  quad4(out, 'timber', F.P(a, y, 0), F.P(b, y, 0), F.P(b, y, front), F.P(a, y, front), C.soiled);
  const casing = kind === 'portal' ? 0.192 : 0.095,
    frame = kind === 'portal' ? C.paint : C.brown;
  for (const [l, r] of [
    [a - casing, a + 0.028],
    [b - 0.028, b + casing],
  ])
    fbox(out, 'paint', F, l, r, y, top, -0.053, 0.08, frame);
  fbox(out, 'paint', F, a - casing, b + casing, top - 0.021, top + casing, -0.061, 0.096, frame);
  if (kind === 'portal') {
    fbox(out, 'paint', F, a, b, top - 0.13, top - 0.017, -0.032, 0.077, C.oldGreen);
    if (lod >= 2)
      for (const f of [0.18, 0.36, 0.64, 0.82]) {
        const p = a + f * w;
        fbox(
          out,
          'paint',
          F,
          p - 0.015,
          p + 0.015,
          top - 0.137,
          top - 0.029,
          0.047,
          0.084,
          C.green,
        );
      }
    return;
  }
  if (kind === 'exit') {
    fbox(out, 'paint', F, u - 0.034, u + 0.034, y, top, d, d + 0.046, C.oldGreen);
    if (lod >= 2)
      for (const x of [a + w * 0.25, a + w * 0.75])
        for (let i = 0; i < 5; i++) {
          const p = y + (h * (i + 0.52)) / 5;
          fbox(
            out,
            'paint',
            F,
            x - w * 0.184,
            x + w * 0.184,
            p - h * 0.067,
            p + h * 0.067,
            d,
            d + 0.038,
            i % 2 === 0 ? C.green : C.oldGreen,
          );
        }
    return;
  }
  fbox(out, 'paint', F, a - 0.054, b + 0.054, y - 0.091, y + 0.01, -0.046, 0.09, C.brown);
  const divs = kind === 'bars' ? (lod >= 2 ? 6 : 3) : Math.ceil(w / 0.43) - 1;
  for (let i = 1; i <= divs; i++) {
    const x = a + (w * i) / (divs + 1);
    fbox(
      out,
      kind === 'bars' ? 'iron' : 'paint',
      F,
      x - 0.018,
      x + 0.018,
      y,
      top,
      -0.086,
      -0.028,
      kind === 'bars' ? C.bracket : C.brown,
    );
  }
  if (lod || isGlass)
    for (const f of isGlass ? [0.34, 0.68] : [0.25, 0.52, 0.76]) {
      const p = y + h * f;
      fbox(
        out,
        kind === 'bars' ? 'iron' : 'paint',
        F,
        a,
        b,
        p - 0.016,
        p + 0.016,
        -0.095,
        -0.031,
        kind === 'bars' ? C.bracket : C.brown,
      );
    }
}
function wall(out, F, a, b, lo, hi, openings, lod, tint = C.wood) {
  if (lod === 0 || !openings.length) {
    face(out, 'timber', F, a, b, lo, hi, tint);
    return;
  }
  const limits = [...new Set([lo, hi, ...openings.flatMap((p) => [p.y, p.y + p.h])])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < limits.length; i++) {
    const low = limits[i - 1],
      high = limits[i],
      mid = (low + high) * 0.5;
    const gaps = openings.filter((p) => mid > p.y && mid < p.y + p.h).sort((a, b) => a.u - b.u);
    let from = a;
    for (const p of gaps) {
      face(out, 'timber', F, from, p.u - p.w * 0.5, low, high, tint);
      from = p.u + p.w * 0.5;
    }
    face(out, 'timber', F, from, b, low, high, tint);
  }
  for (const p of openings) rearSash(out, F, p, lod);
}
function trimLine(out, F, a, b, lo, hi, lod) {
  fbox(out, 'paint', F, a, b, lo, hi, -0.086, 0.089, C.anvil);
  if (lod)
    fbox(out, 'paint', F, a - 0.044, b + 0.044, hi - 0.025, hi + 0.018, -0.116, 0.123, C.beams);
}
function corrugation(out, a, b, c, d, tint) {
  const e = b.map((v, i) => v - a[i]),
    q = d.map((v, i) => v - a[i]);
  const n = [e[1] * q[2] - e[2] * q[1], e[2] * q[0] - e[0] * q[2], e[0] * q[1] - e[1] * q[0]];
  const mag = Math.hypot(...n),
    edge = Math.hypot(...e),
    depth = Math.hypot(...q);
  out.addQuad(
    'roof',
    'metric:uv',
    [a, b, c, d],
    n.map((v) => v / mag),
    [
      [0, 0],
      [edge * 0.54, 0],
      [edge * 0.54, depth * 0.34],
      [0, depth * 0.34],
    ],
    tint,
  );
}
function lowRoof(out, x0, x1, z0, z1, back, front, lod, tint = C.rust) {
  corrugation(out, [x0, back, z1], [x1, back, z1], [x1, front, z0], [x0, front, z0], tint);
  if (lod >= 2)
    box(out, 'paint', x0, x1, back - 0.058, back - 0.015, z1 - 0.057, z1 + 0.047, C.brown);
}
function plinth(out, x0, x1, z0, z1, y, lod) {
  box(out, 'foundation', x0 - 0.028, x1 + 0.028, -0.94, y, z0 - 0.028, z1 + 0.028, C.stone);
  if (lod)
    box(
      out,
      'concrete',
      x0 - 0.047,
      x1 + 0.047,
      y - 0.076,
      y - 0.011,
      z0 - 0.047,
      z1 + 0.047,
      C.mortar,
    );
}
function platform(out, x0, x1, z0, z1, base, top, count, lod) {
  for (let i = 0; i < count; i++) {
    const y = base + ((top - base) * (i + 1)) / count,
      edge = z1 - i * 0.274;
    box(out, 'concrete', x0 + i * 0.036, x1 - i * 0.036, base - 0.362, y, z0, edge, C.concrete);
    if (lod >= 2)
      box(
        out,
        'concrete',
        x0 + i * 0.036,
        x1 - i * 0.036,
        y - 0.058,
        y - 0.012,
        edge - 0.064,
        edge + 0.028,
        C.nose,
      );
  }
}
function braces(out, F, a, b, y, lod) {
  const gap = lod === 1 ? 2.81 : 1.6;
  for (let x = a + 0.7; x < b - 0.35; x += gap)
    fbox(out, 'paint', F, x - 0.104, x + 0.104, y - 0.117, y, -0.034, 0.54, C.beams);
}
function rainPipe(out, F, x, lo, hi, lod) {
  if (!lod) return;
  fbox(out, 'iron', F, x - 0.038, x + 0.038, lo, hi, 0.021, 0.118, C.pipe);
  if (lod === 3)
    for (let y = lo + 0.42; y < hi - 0.18; y += 1.5)
      fbox(out, 'iron', F, x - 0.062, x + 0.062, y - 0.021, y + 0.021, 0.046, 0.132, C.bracket);
}
function highHall(out, lod) {
  const z0 = -9.976,
    z1 = 6.23,
    z2 = 5.47;
  const x0 = -16.045,
    x1 = 10.44,
    x2 = 16.07;
  const upper = 11.14,
    lower = 10.17,
    base = -0.68;
  const F = south(z1),
    E = east(x2),
    e = east(x1),
    B = north(z0),
    W = west(x0);
  const clerestory = Array.from({ length: 9 }, (_, i) => ({
    u: -4.16 + i * 0.94,
    w: 0.847,
    y: 6.99,
    h: 1.09,
    kind: 'sash',
  }));
  const westRear = [
    { u: -8.64, w: 1.0, y: 6.61, h: 1.01, kind: 'bars' },
    { u: 8.32, w: 1.0, y: 6.61, h: 1.01, kind: 'bars' },
  ];
  const lateral = [{ u: -1.51, w: 0.556, y: 5.74, h: 1.82, kind: 'sash' }];
  wall(
    out,
    F,
    x0,
    x1,
    base,
    upper,
    [{ u: -13.89, w: 0.87, y: 5.78, h: 1.05, kind: 'sash' }, ...clerestory],
    lod,
    C.wood,
  );
  wall(out, E, -z2, -z0, base, lower, lateral, lod, C.end);
  wall(out, e, -z1, -z2, base, upper, [], lod, C.end);
  wall(out, south(z2), x1, x2, base, lower, [], lod, C.honey);
  wall(
    out,
    W,
    z0,
    z1,
    base,
    upper,
    [{ u: 0.76, w: 0.575, y: 6.02, h: 1.76, kind: 'sash' }],
    lod,
    C.wood,
  );
  wall(out, B, -x1, -x0, base, upper, westRear, lod, C.anvil);
  wall(out, B, -x2, -x1, base, lower, [], lod, C.anvil);
  plinth(out, x0, x2, z0, z2, -0.018, lod);
  // The inner timber returns make the standing parapets visible from the roof.
  fbox(out, 'timber', F, x0, x1, 9.38, upper, -0.24, -0.012, C.end);
  fbox(out, 'timber', W, z0, z1, 9.38, upper, -0.24, -0.012, C.end);
  fbox(out, 'timber', B, -x1, -x0, 9.38, upper, -0.24, -0.012, C.end);
  fbox(out, 'timber', B, -x2, -x1, 9.34, lower, -0.24, -0.012, C.end);
  fbox(out, 'timber', E, -z2, -z0, 9.34, lower, -0.24, -0.012, C.end);
  fbox(out, 'timber', south(z2), x1, x2, 9.34, lower, -0.24, -0.012, C.end);
  fbox(out, 'timber', e, -z1, -z2, 9.38, upper, -0.24, -0.012, C.end);
  const step = 9.404;
  for (const [a, b, lo, hi] of [
    [z0, -1.331, 9.49, 10.55],
    [-1.331, z2, 10.55, 9.595],
  ]) {
    quad4(
      out,
      'timber',
      [x1 - 0.021, step, b],
      [x1 - 0.021, step, a],
      [x1 - 0.021, lo, a],
      [x1 - 0.021, hi, b],
      C.end,
    );
  }
  const yRoof = 9.49,
    ridge = 10.55,
    ridgeZ = -1.33;
  corrugation(
    out,
    [x0 + 0.075, yRoof, z1 - 0.03],
    [x1 - 0.02, yRoof, z1 - 0.03],
    [x1 - 0.02, ridge, ridgeZ],
    [x0 + 0.075, ridge, ridgeZ],
    C.rust,
  );
  corrugation(
    out,
    [x1 - 0.02, yRoof, z0 + 0.045],
    [x0 + 0.075, yRoof, z0 + 0.045],
    [x0 + 0.075, ridge, ridgeZ],
    [x1 - 0.02, ridge, ridgeZ],
    C.rust,
  );
  lowRoof(out, x1 - 0.18, x2 - 0.035, z0 + 0.04, z2 - 0.035, 9.46, 9.7, lod, C.rust);
  const parapet = [
    [-15.96, -10.42],
    [-10.28, -4.95],
    [-4.74, 7.32],
    [7.51, 10.38],
  ];
  for (const [a, b] of parapet)
    fbox(out, 'timber', F, a, b, upper - 0.09, upper + 0.14, -0.18, 0.006, C.wood);
  trimLine(out, W, z0, z1, upper - 0.104, upper - 0.022, lod);
  trimLine(out, E, z0 * -1, -z2, lower - 0.097, lower - 0.018, lod);
  if (lod) {
    braces(out, F, x0, x1, upper - 0.884, lod);
    braces(out, E, -z2, -z0, lower - 0.884, lod);
    braces(out, south(z2), x1, x2, lower - 0.773, lod);
    for (const x of [-6.1, 5.68]) rainPipe(out, F, x, 5.0, upper - 0.68, lod);
    rainPipe(out, E, -4.93, 1.51, lower - 0.7, lod);
  }
  if (lod === 3) {
    // Limited individual boards pick up the alternating aged cool and ochre tones.
    const fields = [
      [-15.78, -10.23, 6.78, 9.85],
      [-9.1, -5.15, 5.49, 6.62],
      [5.29, 10.17, 7.08, 9.8],
      [-9.52, 5.18, 8.26, 9.92],
    ];
    for (const [a, b, lo, hi] of fields)
      for (let i = 0; i < 14; i++) {
        const width = Math.min(b - a, 0.43 + ((i * 19) % 27) * 0.075);
        const x = a + ((b - a - width) * ((i * 13) % 23)) / 23;
        const y = lo + ((hi - lo) * ((i * 7) % 17)) / 17;
        face(
          out,
          'timber',
          F,
          x,
          x + width,
          y,
          y + 0.069 + (i % 4) * 0.022,
          i % 3 ? C.worn : C.paleBoard,
          0.004,
        );
      }
    const panels = [
      [-14.1, -11.2, 1.4, 4.99],
      [-8.25, -4.6, 2.42, 5.17],
      [-1.23, 0.45, 1.5, 4.5],
      [5.15, 7.1, 2.6, 5.16],
    ];
    const roofY = (z) => yRoof + ((ridge - yRoof) * (z1 - 0.03 - z)) / (z1 - 0.03 - ridgeZ) + 0.012;
    for (const [a, b, lo, hi] of panels)
      corrugation(
        out,
        [a, roofY(hi), hi],
        [b, roofY(hi), hi],
        [b, roofY(lo), lo],
        [a, roofY(lo), lo],
        C.zinc,
      );
  }
}
function frontHall(out, lod) {
  const arcadeZ = 9.1,
    p = -6.028,
    q = 5.89;
  const F = south(arcadeZ),
    base = 0.538;
  const openings = [-4.14, -0.07, 3.98].map((u) => ({
    u,
    w: 3.15,
    y: base,
    h: 2.94,
    kind: 'portal',
  }));
  wall(out, F, p, q, base - 0.09, 5.57, openings, lod, C.light);
  lowRoof(out, p, q, 6.13, arcadeZ, 4.99, 5.35, lod, C.rust);
  fbox(out, 'paint', F, p - 0.12, q + 0.12, 3.492, 3.858, -0.045, 0.218, C.paint);
  for (const u of [-5.86, -2.14, 1.97, 5.73])
    fbox(out, 'paint', F, u - 0.206, u + 0.206, base, 3.64, -0.031, 0.19, C.faded);
  if (lod >= 2) {
    for (const x of [-5.45, -1.89, 1.7, 5.42])
      fbox(out, 'paint', F, x - 0.109, x + 0.109, 3.78, 3.958, 0.049, 0.265, C.beams);
    for (const x of [-2.17, 1.95]) {
      fbox(out, 'iron', F, x - 0.094, x + 0.094, 2.978, 3.233, 0.093, 0.197, C.bracket);
      fbox(out, 'paint', F, x - 0.06, x + 0.06, 3.032, 3.178, 0.194, 0.211, C.faded);
    }
  }
  platform(out, p - 0.65, q + 0.55, arcadeZ - 0.35, 10.88, 0.05, base, 3, lod);
  const blocks = [
    { a: -11.58, b: p, z: 9.98, top: 5.27, window: -9.26 },
    { a: q, b: 11.59, z: 9.98, top: 5.13, window: 8.77 },
  ];
  for (const { a, b, z, top, window } of blocks) {
    const P = south(z);
    wall(
      out,
      P,
      a,
      b,
      -0.42,
      top,
      [{ u: window, w: 0.91, y: 2.72, h: 1.13, kind: 'bars' }],
      lod,
      C.light,
    );
    wall(out, west(a), 6.18, z, -0.42, top, [], lod, C.honey);
    wall(
      out,
      east(b),
      -z,
      -6.18,
      -0.42,
      top,
      [{ u: -7.93, w: 1.04, y: 2.75, h: 1.05, kind: 'bars' }],
      lod,
      C.honey,
    );
    plinth(out, a, b, 6.18, z, 0.37, lod);
    lowRoof(out, a + 0.041, b - 0.041, 6.16, z - 0.047, top - 0.105, top - 0.361, lod, C.rust);
    if (lod) {
      trimLine(out, P, a, b, top - 0.126, top - 0.039, lod);
      fbox(out, 'paint', P, window - 0.76, window - 0.57, 3.95, 4.092, -0.012, 0.16, C.pipe);
    }
  }
  const bays = [
    { a: -16.04, b: -11.57, from: 6.08, out: 8.02, cent: -13.83, y: 0.8, top: 4.03, base: 0.53 },
    { a: 11.59, b: 16.069, from: 5.46, out: 8.36, cent: 13.91, y: 0.45, top: 4.46, base: -0.013 },
  ];
  for (const p of bays) {
    const P = south(p.out);
    const cuts = [{ u: p.cent, w: 1.74, y: p.y, h: 2.57, kind: 'exit' }];
    wall(out, P, p.a, p.b, -0.56, p.top, cuts, lod, C.light);
    wall(out, west(p.a), p.from, p.out, -0.56, p.top, [], lod, C.honey);
    wall(out, east(p.b), -p.out, -p.from, -0.56, p.top, [], lod, C.honey);
    lowRoof(out, p.a, p.b, p.from, p.out, p.top - 0.076, p.top - 0.26, lod, C.rust);
    platform(out, p.a + 0.04, p.b - 0.04, p.out - 0.26, 10.746, p.base, p.y, 3, lod);
    if (lod) {
      fbox(
        out,
        'paint',
        P,
        p.cent - 1.37,
        p.cent + 1.37,
        p.y + 2.56,
        p.y + 2.765,
        -0.06,
        0.244,
        C.paint,
      );
      rainPipe(out, P, p.b - 0.23, p.base, p.top, lod);
    }
  }
  if (lod >= 2) box(out, 'paint', -9.04, -6.46, 0.02, 0.147, 10.45, 12.17, C.light);
}
function build(mesh, lod) {
  const out = view(mesh);
  highHall(out, lod);
  frontHall(out, lod);
}
export const buildSkyline = (m) => build(m, 0);
export const buildDistrict = (m) => build(m, 1);
export const buildStreet = (m) => build(m, 2);
export const buildCloseup = (m) => build(m, 3);
export const buildMaster = buildCloseup;
