import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  paintedTrim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.9 },
  steps: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.96 },
  terrace: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  glazing: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.56 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.91 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};

const { axis, front, shape } = site;
const { nave, entrance, tower, rear } = shape;
const cream = rgb('d1b980'),
  light = rgb('e7d5ac'),
  pad = rgb('978f7d'),
  roof = rgb('b6b5a5');
const dark = rgb('43434a'),
  amber = rgb('745744'),
  wood = rgb('775034'),
  iron = rgb('4a4540'),
  gold = rgb('aa8952');
const tint = (c, t) => c.map((r) => Math.max(0, Math.min(1, r + t)));
const W = ([u, y, v]) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => W([u, 0, v]).filter((_, i) => i !== 1);
const uv = ([x, z]) => [x * axis[0] + z * axis[1], x * front[0] + z * front[1]];
const rect = (u0, u1, v0, v1) =>
  outwardRing(
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ].map(X),
  );
const box = (out, slot, u0, u1, v0, v1, y0, y1, c) =>
  extrude(out, slot, rect(u0, u1, v0, v1), y0, y1, c);
const panel = (out, slot, F, u, b, y, t, d, c) =>
  quad4(out, slot, F.P(u, y, d), F.P(b, y, d), F.P(b, t, d), F.P(u, t, d), c);
const faces = (p) => p.map((a, i) => wallFace(a, p[(i + 1) % p.length]));

function archWall(out, tier, F, base, top, windows, color, trim = false) {
  const wall = (a, b, y, h) => panel(out, 'lime', F, a, b, y, h, 0, color);
  let cursor = 0;
  for (const { u, width, low, height, depth = 0.27, kind = 'glazing' } of windows.toSorted(
    (a, b) => a.u - b.u,
  )) {
    const half = width / 2,
      a = u - half,
      b = u + half;
    if (a > cursor + 0.002) wall(cursor, a, base, top);
    if (low > base + 0.002) wall(a, b, base, low);
    const spring = low + height - half;
    const arch = roundArch(half, [2, 6, 8, 10][tier]).map(([dx, y]) => [u + dx, spring + y]);
    const ring = [[a, low], [b, low], ...arch.toReversed()];
    const tone = kind === 'timber' ? amber : dark;
    fan(
      out,
      kind,
      ring.map(([x, y]) => F.P(x, y, -depth)),
      tone,
    );
    if (tier > 0)
      for (const [i, point] of ring.entries()) {
        const p = ring[(i + 1) % ring.length];
        quad4(
          out,
          'paintedTrim',
          F.P(...point, 0),
          F.P(...p, 0),
          F.P(...p, -depth),
          F.P(...point, -depth),
          tint(light, -0.082),
        );
      }
    for (const [i, [x, y]] of arch.slice(0, -1).entries()) {
      const [z, h] = arch[i + 1];
      quad4(out, 'lime', F.P(x, y), F.P(z, h), F.P(z, top), F.P(x, top), color);
      if (trim && tier > 0) {
        const scale = kind === 'timber' ? 1.12 : 1.08;
        const q = (x, y) => F.P(u + (x - u) * scale, spring + (y - spring) * scale, 0.043);
        quad4(out, 'paintedTrim', F.P(x, y, 0.043), F.P(z, h, 0.043), q(z, h), q(x, y), light);
      }
    }
    if (tier > 0) {
      const y = kind === 'timber' ? low + 0.061 : low + 0.027;
      fbox(
        out,
        'timber',
        F,
        u - 0.032,
        u + 0.032,
        y,
        low + height - 0.071,
        -depth,
        -depth + 0.043,
        tint(wood, -0.054),
      );
      if (tier > 1) {
        for (const j of width > 1.92 ? [0.23, 0.77] : [0.28, 0.72]) {
          const x = a + j * width,
            max = spring + half * 0.68;
          fbox(out, 'timber', F, x - 0.018, x + 0.018, y, max, -depth, -depth + 0.045, wood);
        }
        if (spring - low > 0.3)
          for (const y of [low + (spring - low) * 0.4, spring - 0.012])
            fbox(out, 'timber', F, a + 0.02, b - 0.021, y, y + 0.042, -depth, -depth + 0.047, wood);
      }
    }
    cursor = b;
  }
  if (cursor < F.length - 0.003) wall(cursor, F.length, base, top);
}

function frontEntry(out, tier, top) {
  const a = X([nave.east, nave.front]),
    b = X([nave.west, nave.front]);
  const F = wallFace(a, b),
    u = F.length * 0.5 - 0.04,
    left = u - 1.445,
    right = u + 1.445;
  const base = entrance.level,
    upper = base + 4.04;
  panel(out, 'lime', F, 0, left, nave.base, top, 0, cream);
  panel(out, 'lime', F, right, F.length, nave.base, top, 0, cream);
  panel(out, 'lime', F, left, right, upper, top, 0, cream);
  panel(out, 'timber', F, left, right, base, upper, -0.424, wood);
  const frame = tint(wood, 0.057);
  fbox(out, 'paintedTrim', F, left - 0.2, left, base, upper + 0.14, -0.423, 0.044, light);
  fbox(out, 'paintedTrim', F, right, right + 0.2, base, upper + 0.14, -0.423, 0.044, light);
  fbox(out, 'paintedTrim', F, left, right, upper, upper + 0.142, -0.423, 0.062, light);
  fbox(out, 'timber', F, left, right, upper - 0.346, upper - 0.247, -0.427, -0.292, frame);
  if (tier > 0) {
    for (const x of [left + 0.06, u, right - 0.06])
      fbox(out, 'timber', F, x - 0.05, x + 0.05, base, upper - 0.318, -0.423, -0.31, frame);
    for (const y of [base + 0.35, base + 1.31, base + 2.34, base + 3.27])
      for (const x of [(left + u) / 2, (right + u) / 2])
        fbox(out, 'timber', F, x - 0.49, x + 0.49, y, y + 0.59, -0.422, -0.361, tint(wood, -0.045));
  }
  if (tier > 1)
    for (const d of [-1, 1])
      fbox(
        out,
        'metal',
        F,
        u + d * 0.22 - 0.024,
        u + d * 0.22 + 0.026,
        base + 1.12,
        base + 1.252,
        -0.334,
        -0.235,
        gold,
      );
  if (tier > 0) {
    for (const x of tower.centerU.map((t) => t - nave.east)) {
      const segments = tier > 1 ? 12 : 8;
      const rim = (r) =>
        Array.from({ length: segments }, (_, i) => {
          const a = (Math.PI * 2 * i) / segments;
          return [x + r * Math.cos(a), 3.34 + r * Math.sin(a)];
        });
      const inner = rim(0.251),
        outer = rim(0.344);
      fan(
        out,
        'glazing',
        inner.map(([u, y]) => F.P(u, y, 0.018)),
        dark,
      );
      for (const [i, p] of inner.entries()) {
        const j = (i + 1) % inner.length;
        quad4(
          out,
          'paintedTrim',
          F.P(...p, 0.042),
          F.P(...outer[i], 0.042),
          F.P(...outer[j], 0.042),
          F.P(...inner[j], 0.042),
          light,
        );
      }
      if (tier > 1)
        for (const y of [3.21, 3.3, 3.39, 3.48])
          fbox(out, 'timber', F, x - 0.184, x + 0.184, y, y + 0.023, 0.02, 0.048, amber);
    }
  }
}

function building(out, tier) {
  const foot = rect(nave.east, nave.west, nave.back, nave.front);
  box(out, 'steps', nave.east, nave.west, nave.back, nave.front, -0.5, 0.105, pad);
  const sides = faces(foot);
  for (const F of sides) {
    const [, v] = uv(F.origin);
    const tangent = uv(F.along),
      normal = uv(F.normal);
    if (normal[1] > 0.95) continue;
    const windows =
      Math.abs(normal[0]) > 0.94
        ? [-11.2, -4.73, 1.66].map((z) => ({
            u: (z - v) / tangent[1],
            width: 1.29,
            low: 1.58,
            height: 3.4,
            depth: 0.279,
          }))
        : [];
    archWall(out, tier, F, nave.base, nave.aisleEaves, windows, cream);
    if (tier && Math.abs(normal[0]) > 0.94) {
      for (const z of [-14.13, -8.1, -1.56, 4.76]) {
        const a = (z - v) / tangent[1];
        fbox(
          out,
          'paintedTrim',
          F,
          a - 0.135,
          a + 0.135,
          0.157,
          nave.aisleEaves - 0.13,
          -0.022,
          0.061,
          tint(light, -0.018),
        );
      }
    }
    if (tier > 0) {
      fbox(
        out,
        'paintedTrim',
        F,
        0,
        F.length,
        nave.aisleEaves - 0.25,
        nave.aisleEaves,
        -0.061,
        0.125,
        light,
      );
    }
  }
  frontEntry(out, tier, nave.aisleEaves);
  extrude(
    out,
    'paintedTrim',
    foot,
    nave.aisleEaves - 0.08,
    nave.aisleEaves + 0.11,
    tint(light, -0.041),
    { topSlot: 'terrace', topColor: roof },
  );
  const upper = rect(-nave.clerestoryHalf, nave.clerestoryHalf, nave.back, 9.95);
  for (const F of faces(upper)) {
    const [, v] = uv(F.origin),
      tangent = uv(F.along),
      normal = uv(F.normal);
    const windows =
      Math.abs(normal[0]) > 0.95
        ? [-16.86, -10.16, -3.59, 2.65].map((z) => ({
            u: (z - v) / tangent[1],
            width: 2.35,
            low: 7.29,
            height: 1.386,
            depth: 0.21,
          }))
        : [];
    if (normal[1] > 0.95)
      windows.push({ u: F.length * 0.49, width: 0.79, low: 7.46, height: 1.36, depth: 0.24 });
    archWall(out, tier, F, nave.aisleEaves, nave.mainEaves, windows, tint(cream, 0.012), true);
    if (tier > 0) {
      fbox(
        out,
        'paintedTrim',
        F,
        0,
        F.length,
        nave.mainEaves - 0.325,
        nave.mainEaves - 0.179,
        -0.015,
        0.063,
        light,
      );
      fbox(
        out,
        'paintedTrim',
        F,
        0,
        F.length,
        nave.mainEaves - 0.179,
        nave.mainEaves + 0.03,
        -0.014,
        0.133,
        tint(light, -0.022),
      );
    }
  }
  extrude(out, 'lime', upper, nave.mainEaves - 0.09, nave.mainEaves + 0.087, tint(light, -0.12), {
    topSlot: 'terrace',
    topColor: roof,
  });
  if (tier > 1) {
    const inner = rect(
      -nave.clerestoryHalf + 0.208,
      nave.clerestoryHalf - 0.205,
      nave.back + 0.225,
      9.735,
    );
    extrude(out, 'paintedTrim', upper, nave.mainEaves + 0.081, nave.mainEaves + 0.297, light, {
      holes: [inner],
    });
    if (tier > 2)
      for (const v of [-15.1, -8.6, -2.1, 4.7])
        box(
          out,
          'terrace',
          -nave.clerestoryHalf + 0.21,
          nave.clerestoryHalf - 0.21,
          v - 0.019,
          v + 0.019,
          nave.mainEaves + 0.087,
          nave.mainEaves + 0.104,
          tint(roof, -0.065),
        );
  }
  for (const [
    i,
    {
      bounds: [a, b, c, d],
      wallHeight,
    },
  ] of rear.entries()) {
    const wing = rect(a, b, c, d);
    const plinth = [-0.42, 0.23],
      wall = tint(cream, -0.026 + i * 0.015);
    extrude(out, 'steps', wing, ...plinth, pad);
    for (const F of faces(wing)) {
      const normal = uv(F.normal);
      const aperture =
        tier > 0 && normal[1] < -0.96 && F.length > 4
          ? [0.31, 0.71].map((a) => ({
              u: F.length * a,
              width: 0.82,
              low: 1.58,
              height: 1.54,
              depth: 0.149,
            }))
          : [];
      archWall(out, tier, F, plinth[1], wallHeight, aperture, wall);
    }
    extrude(out, 'paintedTrim', wing, wallHeight - 0.16, wallHeight + 0.09, light, {
      topSlot: 'terrace',
      topColor: tint(roof, -0.03),
    });
  }
}

function porch(out, tier) {
  const { front, stepsFront, width, level } = entrance;
  for (let i = 0; i < 4; i++) {
    const rise = 0.188 * (i + 1),
      head = stepsFront - i * 0.19;
    box(
      out,
      'steps',
      -width / 2 + i * 0.073,
      width / 2 - i * 0.073,
      head - 0.219,
      head,
      -0.1 + i * 0.188,
      rise,
      pad,
    );
  }
  box(
    out,
    'steps',
    -width / 2 + 0.214,
    width / 2 - 0.216,
    nave.front - 0.02,
    stepsFront - 0.723,
    0.49,
    level,
    tint(pad, 0.06),
  );
  for (const x of [-2.91, 3.06]) {
    const z = front - 0.62,
      r = 0.428;
    box(
      out,
      'steps',
      x - r - 0.164,
      x + r + 0.164,
      z - r - 0.164,
      z + r + 0.164,
      level,
      level + 0.24,
      tint(pad, 0.095),
    );
    box(
      out,
      'paintedTrim',
      x - r - 0.091,
      x + r + 0.091,
      z - r - 0.091,
      z + r + 0.091,
      level + 0.19,
      level + 0.42,
      light,
    );
    box(out, 'lime', x - r, x + r, z - r, z + r, level + 0.38, 5.6, cream);
    box(
      out,
      'paintedTrim',
      x - r - 0.098,
      x + r + 0.098,
      z - r - 0.099,
      z + r + 0.099,
      5.5,
      5.69,
      light,
    );
    if (tier > 0)
      box(
        out,
        'paintedTrim',
        x - r - 0.147,
        x + r + 0.147,
        z - r - 0.138,
        z + r + 0.138,
        5.64,
        5.779,
        light,
      );
  }
  const canopy = rect(-3.71, 3.86, nave.front - 0.15, front + 0.129);
  extrude(out, 'lime', canopy, 5.7, 6.17, cream, {
    bottom: true,
    topSlot: 'terrace',
    topColor: roof,
  });
  box(out, 'paintedTrim', -3.81, 3.96, nave.front - 0.15, front + 0.222, 6.095, 6.337, light);
  if (tier > 0) {
    box(out, 'paintedTrim', -3.897, 4.04, nave.front - 0.19, front + 0.292, 6.267, 6.414, light);
    box(
      out,
      'paintedTrim',
      -3.824,
      3.966,
      nave.front - 0.18,
      front + 0.235,
      5.741,
      5.839,
      tint(light, -0.039),
    );
  }
}

function towers(out, tier) {
  for (const [j, u] of tower.centerU.entries()) {
    const r = tower.width / 2,
      a = u - r,
      b = u + r,
      v0 = tower.back,
      v1 = tower.front;
    const lower = rect(a, b, v0, v1),
      upper = rect(a + 0.12, b - 0.12, v0 + 0.13, v1 - 0.133);
    const top = tower.height;
    for (const F of faces(lower)) {
      archWall(out, tier, F, 5.88, 9.72, [], tint(cream, j === 0 ? 0.007 : -0.016));
      if (tier > 0)
        for (const x of [0.13, F.length - 0.15])
          fbox(out, 'paintedTrim', F, x - 0.089, x + 0.09, 6.39, 9.31, -0.012, 0.068, light);
    }
    for (const [i, F] of faces(upper).entries()) {
      const window = {
        u: F.length / 2,
        width: i % 2 ? 1.34 : 1.22,
        low: 10.01,
        height: 2.7,
        depth: 0.318,
        kind: 'timber',
      };
      archWall(out, tier, F, 9.48, top - 0.486, [window], tint(cream, 0.015), true);
    }
    const bands = [
      { p: 0.171, y: 6.06, h: 0.274 },
      { p: 0.255, y: 9.46, h: 0.283 },
      { p: 0.175, y: top - 0.52, h: 0.209 },
      { p: 0.301, y: top - 0.322, h: 0.21 },
      ...(tier
        ? [
            { p: 0.278, y: 6.3, h: 0.109 },
            { p: 0.149, y: 9.67, h: 0.089 },
            { p: 0.382, y: top - 0.137, h: 0.137 },
          ]
        : []),
    ];
    for (const { p, y, h } of bands) {
      const x = rect(a - p, b + p, v0 - p, v1 + p),
        hole = rect(a + 0.32, b - 0.32, v0 + 0.34, v1 - 0.34);
      extrude(out, 'paintedTrim', x, y, y + h, light, {
        bottom: true,
        holes: y > top - 0.6 ? [hole] : [],
        topSlot: 'paintedTrim',
      });
    }
    extrude(out, 'lime', upper, top - 0.64, top - 0.431, cream, {
      topSlot: 'terrace',
      topColor: tint(roof, -0.067),
    });
    if (tier > 1) {
      const base = rect(u - 0.22, u + 0.22, 8.2, 8.66);
      extrude(out, 'paintedTrim', base, top - 0.432, top - 0.301, tint(light, -0.065));
    }
  }
  box(
    out,
    'paintedTrim',
    -0.24,
    0.24,
    9.54,
    9.92,
    nave.mainEaves + 0.052,
    nave.mainEaves + 0.274,
    tint(light, -0.046),
  );
  box(
    out,
    'metal',
    -0.051,
    0.064,
    9.69,
    9.794,
    nave.mainEaves + 0.23,
    nave.mainEaves + 1.594,
    gold,
  );
  box(
    out,
    'metal',
    -0.444,
    0.465,
    9.685,
    9.801,
    nave.mainEaves + 1.09,
    nave.mainEaves + 1.201,
    gold,
  );
}

function railing(out, tier) {
  for (const s of [-1, 1]) {
    const u = s * 9.36,
      from = -8.5,
      to = 10.1;
    const a = X([u, from]),
      b = X([u, to]);
    const F = facade(
      a,
      b.map((x, i) => x - a[i]),
    );
    for (const v of [0.16, 6.12, 12.18, 18.3])
      fbox(
        out,
        'paintedTrim',
        F,
        v - 0.121,
        v + 0.122,
        -0.155,
        1.2,
        -0.123,
        0.13,
        tint(light, -0.09),
      );
    for (const y of [0.18, 1.036])
      fbox(out, 'metal', F, 0, to - from, y, y + 0.059, -0.041, 0.039, iron);
    if (tier > 1)
      for (let v = 0.23; v < to - from; v += 0.34)
        fbox(out, 'metal', F, v - 0.022, v + 0.022, 0.219, 1.054, -0.025, 0.022, iron);
  }
}

function build(sink, tier) {
  const out = withFootprintCaps(sink);
  building(out, tier);
  porch(out, tier);
  towers(out, tier);
  if (tier > 0) railing(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
