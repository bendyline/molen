/** Building 5's distinct Czech Folk Baroque front and its mapped attached range. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.96),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.95),
  roof: surface('roof', 'tile_ceramic', 0.9),
};
const t = palette({
  wall: 'e3e1d7',
  yard: 'd5d4c8',
  white: 'ebe9e0',
  base: '868a89',
  rim: 'a16452',
  rimShade: '895344',
  cream: 'd6bd8d',
  ochre: 'c9a34c',
  fanDark: '533b33',
  dark: '3f423e',
  sash: 'b7ad96',
  wood: '6f5140',
  clay: 'bb7557',
  claySun: 'c27a57',
  clayDark: '905946',
  leaf: '596643',
  red: 'af4850',
  redWarm: 'be583c',
});
const {
  plan,
  grade,
  axes: { right, back },
  base,
} = fit;
const [frontS, frontN, mainN, rangeN, eastN, eastS, mainS] = plan;
const mainEave = 2.78,
  mainRidge = 4.97,
  rangeEave = 2.48,
  rangeRidge = 4.42;
const world = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(world), world(n), uv, c),
    ]),
  );
const along = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const at = (p, y) => [p[0], y, p[1]];
const up = [0, 1, 0];
function outward(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz);
  return [dz / l, 0, -dx / l];
}
function surfaceAt(a, b) {
  const n = outward(a, b);
  const p = (u, y, d = 0) => {
    const edge = along(a, b, u);
    return [edge[0] + n[0] * d, y, edge[1] + n[2] * d];
  };
  return {
    p,
    n,
    panel(out, slot, l, r, lo, hi, d, c) {
      face(out, slot, [p(l, lo, d), p(r, lo, d), p(r, hi, d), p(l, hi, d)], n, c);
    },
    fill(out, slot, trace, d, c) {
      const idx = earcut(trace.flat(), null, 2);
      for (let i = 0; i < idx.length; i += 3)
        face(
          out,
          slot,
          idx.slice(i, i + 3).map((j) => p(...trace[j], d)),
          n,
          c,
        );
    },
  };
}
function walls(out) {
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      b = plan[j];
    const f = surfaceAt(a, b);
    const y = i >= 3 && i <= 5 ? rangeEave : mainEave;
    f.panel(out, 'plaster', 0, 1, base, y, 0, i === 0 ? t.white : t.yard);
    face(
      out,
      'stone',
      [
        f.p(0, base, 0.016),
        f.p(1, base, 0.016),
        f.p(1, grade[j] + 0.286, 0.016),
        f.p(0, grade[i] + 0.286, 0.016),
      ],
      f.n,
      t.base,
    );
  }
}
function pitched(out, sections, eave, peak, lod, color) {
  const [entry, end] = sections;
  for (const side of [0, 1]) {
    const a = at(entry[side], eave),
      b = at(end[side], eave);
    const c = at(along(...end, 0.5), peak),
      d = at(along(...entry, 0.5), peak);
    face(out, 'roof', [a, b, c, d], up, color);
    beam(
      out,
      'plaster',
      at(entry[side], eave - 0.045),
      at(end[side], eave - 0.045),
      0.122,
      0.123,
      t.rimShade,
    );
    if (lod >= 2) {
      const count = Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / (lod === 3 ? 0.32 : 0.69));
      for (let i = 0; i < count; i++) {
        const u = (i + 0.5) / count;
        const share = (x, y) => x.map((v, j) => mix(v, y[j], u) + (j === 1 ? 0.025 : 0));
        beam(
          out,
          'roof',
          share(a, b),
          share(d, c),
          0.045,
          0.035,
          i % 13 === 3 ? t.clayDark : color,
        );
      }
    }
  }
  for (const [pair, normal] of [
    [entry, [0, 0, -1]],
    [end, [0, 0, 1]],
  ]) {
    face(
      out,
      'plaster',
      [at(pair[0], eave - 0.024), at(pair[1], eave - 0.024), at(along(...pair, 0.5), peak)],
      normal,
      t.yard,
    );
  }
  if (lod > 0)
    beam(
      out,
      'roof',
      at(along(...entry, 0.5), peak + 0.038),
      at(along(...end, 0.5), peak + 0.038),
      0.137,
      0.106,
      t.clayDark,
    );
}
function roofVolumes(out, lod) {
  const near = [frontS, frontN].map((p) => [p[0], p[1] + 0.095]);
  pitched(out, [near, [mainS, mainN]], mainEave + 0.011, mainRidge, lod, t.claySun);
  pitched(
    out,
    [
      [mainS, rangeN],
      [eastS, eastN],
    ],
    rangeEave + 0.014,
    rangeRidge,
    lod,
    t.clay,
  );
  const [x, z] = along(along(frontS, frontN, 0.2), along(mainS, mainN, 0.2), 0.57);
  if (lod > 0) {
    block(out, 'plaster', x - 0.27, 3.63, z - 0.31, 0.52, 1.94, 0.63, t.white);
    block(out, 'stone', x - 0.32, 5.39, z - 0.371, 0.63, 0.124, 0.741, t.sash);
    const a = [x - 0.32, 5.52, z - 0.36],
      b = [x + 0.32, 5.52, z - 0.36];
    const c = [x, 5.76, z - 0.36],
      d = [x, 5.76, z + 0.36];
    face(out, 'roof', [a, c, d, [a[0], a[1], z + 0.36]], up, t.clayDark);
    face(out, 'roof', [b, c, d, [b[0], b[1], z + 0.36]], up, t.clayDark);
    face(out, 'wood', [a, b, c], [0, 0, -1], t.dark);
    face(out, 'wood', [[a[0], a[1], z + 0.36], [b[0], b[1], z + 0.36], d], [0, 0, 1], t.dark);
  }
  if (lod > 1) {
    const [a, b] = along(along(mainS, rangeN, 0.62), along(eastS, eastN, 0.62), 0.68);
    block(out, 'plaster', a - 0.178, 3.73, b - 0.218, 0.356, 1.03, 0.436, t.cream);
    block(out, 'stone', a - 0.21, 4.74, b - 0.251, 0.42, 0.116, 0.502, t.base);
  }
}
const front = surfaceAt(frontS, frontN);
function facadeFront(out, lod) {
  const profile = [
    [0, 2.77],
    [0, 2.98],
    [0.025, 2.98],
    [0.049, 3.19],
    [0.088, 3.4],
    [0.134, 3.54],
    [0.181, 3.63],
    [0.204, 3.65],
    [0.205, 3.72],
    [0.242, 3.79],
    [0.279, 3.94],
    [0.304, 4.14],
    [0.319, 4.36],
    [0.324, 4.46],
    [0.35, 4.46],
    [0.35, 4.52],
  ];
  const n = [7, 11, 17, 22][lod];
  const crown = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [0.5 + 0.142 * Math.cos(a), 4.53 + 0.985 * Math.sin(a)];
  });
  const mirrored = profile
    .slice()
    .reverse()
    .map(([x, y]) => [1 - x, y]);
  const trace = [...profile, ...crown, ...mirrored];
  front.fill(out, 'plaster', trace, 0.034, t.white);
  const rear = surfaceAt(frontN, frontS);
  rear.fill(
    out,
    'plaster',
    trace.map(([u, y]) => [1 - u, y]),
    0.108,
    t.yard,
  );
  for (let i = 1; i < trace.length; i++) {
    const [a, b] = [trace[i - 1], trace[i]];
    const sa = front.p(...a, 0.043),
      sb = front.p(...b, 0.043);
    const ra = front.p(...a, -0.12),
      rb = front.p(...b, -0.12);
    const n = [front.n[0], 0.52, front.n[2]];
    face(out, 'plaster', [sa, sb, rb, ra], n, t.rimShade);
    beam(out, 'plaster', sa, sb, 0.099, 0.137, t.rim);
  }
  front.panel(out, 'plaster', 0, 1, mainEave - 0.022, mainEave + 0.127, 0.065, t.rim);
  front.panel(out, 'plaster', 0.002, 0.018, 0.27, 2.85, 0.055, t.rim);
  front.panel(out, 'plaster', 0.982, 0.999, 0.27, 2.85, 0.055, t.rim);
  front.panel(out, 'plaster', 0.324, 0.676, 4.435, 4.519, 0.057, t.rimShade);
  if (lod >= 1) {
    const teeth = lod === 3 ? 52 : 30;
    for (let i = 0; i < teeth; i++) {
      const u = (i + 0.25) / teeth,
        d = 0.0031;
      front.fill(
        out,
        'plaster',
        [
          [u - d, 2.791],
          [u + d, 2.791],
          [u, 2.733],
        ],
        0.071,
        t.rimShade,
      );
    }
  }
}
function window(out, view, u, y, w, ht, lod, ornate) {
  const a = u - w / 2,
    b = u + w / 2;
  view.panel(
    out,
    'plaster',
    a - 0.014,
    b + 0.014,
    y - 0.082,
    y + ht + 0.083,
    0.057,
    ornate ? t.rim : t.yard,
  );
  view.panel(out, 'plaster', a - 0.006, b + 0.006, y - 0.033, y + ht + 0.031, 0.065, t.sash);
  view.panel(out, 'wood', a, b, y, y + ht, 0.081, t.wood);
  view.panel(out, 'wood', a + 0.008, b - 0.008, y + 0.068, y + ht - 0.065, 0.087, t.dark);
  if (lod > 0) {
    view.panel(out, 'wood', u - 0.004, u + 0.004, y + 0.063, y + ht * 0.66, 0.103, t.sash);
    view.panel(out, 'wood', a + 0.007, b - 0.007, y + ht * 0.63, y + ht * 0.68, 0.103, t.sash);
  }
  if (lod > 1) {
    beam(
      out,
      'stone',
      view.p(a - 0.016, y - 0.052, 0.11),
      view.p(b + 0.016, y - 0.052, 0.11),
      0.078,
      0.103,
      t.sash,
    );
    if (ornate) {
      const count = ht > 1 ? 11 : 6;
      for (let j = 0; j < count; j++) {
        const h = mix(y - 0.045, y + ht + 0.069, (j + 0.5) / count);
        for (const v of [a - 0.01, b + 0.01])
          beam(
            out,
            'plaster',
            view.p(v - 0.004, h - 0.023, 0.068),
            view.p(v + 0.004, h + 0.013, 0.069),
            0.025,
            0.028,
            t.cream,
          );
      }
      for (let j = 0; j < 7; j++) {
        const x = mix(a - 0.005, b + 0.006, (j + 0.52) / 7);
        beam(
          out,
          'plaster',
          view.p(x - 0.003, y + ht + 0.046, 0.068),
          view.p(x + 0.002, y + ht + 0.087, 0.068),
          0.025,
          0.028,
          t.cream,
        );
      }
    }
  }
}
function disk(out, u, y, rx, ry, depth, color, lod) {
  const n = lod > 1 ? 14 : 9;
  const polygon = Array.from({ length: n }, (_, i) => {
    const a = (i * Math.PI * 2) / n;
    return [u + rx * Math.cos(a), y + ry * Math.sin(a)];
  });
  front.fill(out, 'plaster', polygon, depth, color);
}
function fanAndReliefs(out, lod) {
  const rays = lod === 3 ? 18 : lod === 2 ? 15 : lod === 1 ? 12 : 10;
  const u = 0.5,
    y = 4.803,
    dx = 0.104,
    dy = 0.506;
  for (let i = 0; i < rays; i++) {
    const a = Math.PI * (0.067 + (0.865 * i) / rays),
      b = Math.PI * (0.067 + (0.865 * (i + 1)) / rays);
    front.fill(
      out,
      'plaster',
      [
        [u, y],
        [u + dx * Math.cos(a), y + dy * Math.sin(a)],
        [u + dx * Math.cos(b), y + dy * Math.sin(b)],
      ],
      0.079,
      i % 2 ? t.ochre : t.fanDark,
    );
  }
  const jump = (r) =>
    Array.from({ length: lod > 1 ? 17 : 9 }, (_, i) => {
      const n = lod > 1 ? 16 : 8,
        a = Math.PI * (1 - i / n);
      return [0.5 + r * 0.034 * Math.cos(a), 4.69 + r * 0.235 * Math.sin(a)];
    });
  front.fill(out, 'plaster', jump(1), 0.084, t.rimShade);
  front.fill(
    out,
    'plaster',
    jump(0.79).map(([u, y]) => [u, y + 0.018]),
    0.09,
    t.cream,
  );
  front.fill(
    out,
    'wood',
    jump(0.52).map(([u, y]) => [u, y + 0.035]),
    0.096,
    t.dark,
  );
  disk(out, 0.5, 4.008, 0.038, 0.244, 0.066, t.ochre, lod);
  disk(out, 0.5, 4.008, 0.031, 0.206, 0.072, t.rimShade, lod);
  disk(out, 0.5, 4.008, 0.024, 0.158, 0.078, t.white, lod);
  if (lod > 0) {
    const stems = [
      [0.401, 3.885, 0.78],
      [0.606, 3.883, 0.78],
      [0.5, 3.287, 0.54],
      [0.329, 3.597, 0.41],
      [0.669, 3.597, 0.41],
    ];
    for (const [u, y, s] of stems) {
      const lo = front.p(u, y, 0.079);
      for (const flow of [-1, 0, 1]) {
        const mid = front.p(u + flow * 0.013 * s, y + 0.19 * s, 0.081),
          top = front.p(u + flow * 0.023 * s, y + 0.45 * s, 0.081);
        beam(out, 'plaster', lo, mid, 0.039, 0.035, t.rim);
        beam(out, 'plaster', mid, top, 0.03, 0.031, t.rim);
        if (lod > 1)
          disk(out, u + flow * 0.023 * s, y + 0.45 * s, 0.0048, 0.032, 0.086, t.rimShade, lod);
      }
      front.panel(
        out,
        'plaster',
        u - 0.015 * s,
        u + 0.015 * s,
        y - 0.05,
        y + 0.012,
        0.085,
        t.rimShade,
      );
    }
    if (lod > 1)
      for (const u of [0.385, 0.425, 0.574, 0.612]) {
        const y = u === 0.385 || u === 0.612 ? 4.71 : 4.607;
        for (const k of [-1, 1])
          beam(
            out,
            'plaster',
            front.p(u - 0.005, y - 0.035 * k, 0.08),
            front.p(u + 0.005, y + 0.035 * k, 0.081),
            0.028,
            0.034,
            t.rimShade,
          );
      }
  }
}
function openings(out, lod) {
  const frontWindows = [0.217, 0.487, 0.748];
  for (const u of frontWindows) window(out, front, u, 0.66, 0.109, 1.19, lod, true);
  const atticSillMetres = 3142 / 1000;
  const atticWindowHeightMetres = 434 / 1000;
  for (const u of [0.328, 0.666])
    window(out, front, u, atticSillMetres, 0.054, atticWindowHeightMetres, lod, true);
  const yard = surfaceAt(rangeN, eastN),
    streetSide = surfaceAt(frontN, mainN);
  window(out, streetSide, 0.42, 0.63, 0.09, 1.12, lod, false);
  if (lod > 0) {
    window(out, streetSide, 0.7, 0.65, 0.087, 1.07, lod, false);
    for (const [i, u] of [0.21, 0.48, 0.77].entries()) {
      const h = mix(-0.51, -1.36, u);
      yard.panel(out, 'wood', u - 0.047, u + 0.048, h + 0.05, h + 2.04, 0.049, t.wood);
      if (lod > 1 && i % 2 === 0)
        yard.panel(out, 'wood', u - 0.003, u + 0.003, h + 0.07, h + 2.01, 0.065, t.dark);
    }
  }
  if (lod === 3) {
    for (const u of frontWindows) {
      beam(
        out,
        'wood',
        front.p(u - 0.047, 0.65, 0.172),
        front.p(u + 0.048, 0.65, 0.172),
        0.177,
        0.184,
        t.wood,
      );
      for (let i = 0; i < 8; i++) {
        const p = front.p(u + (i - 3.5) * 0.012, 0.77 + (i % 3) * 0.05, 0.181);
        block(
          out,
          'plaster',
          p[0] - 0.063,
          p[1],
          p[2] - 0.056,
          0.128,
          0.086,
          0.116,
          i % 4 === 0 ? t.leaf : i % 3 ? t.red : t.redWarm,
        );
      }
    }
  }
}
function build(out, lod) {
  const o = rotate(out);
  walls(o);
  roofVolumes(o, lod);
  facadeFront(o, lod);
  openings(o, lod);
  fanAndReliefs(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
