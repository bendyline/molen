import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.79 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', name: 'leinster-sash', roughness: 0.49 },
  ground: { slot: 'foundation', graph: 'gravel', roughness: 0.985 },
};
const C = {
  limestone: rgb('bdb7a8'),
  upper: rgb('c1bcae'),
  base: rgb('aba393'),
  dress: rgb('d1cabe'),
  shadow: rgb('9c9484'),
  soot: rgb('776d60'),
  slate: rgb('666d70'),
  softSlate: rgb('737677'),
  zinc: rgb('87908c'),
  copper: rgb('6d9a91'),
  sash: rgb('d7d3c8'),
  glass: rgb('697a7b'),
  door: rgb('766554'),
  brass: rgb('b89d68'),
  paving: rgb('bcb3a0'),
  metal: rgb('666c64'),
};
const roofColors = [C.slate, C.softSlate, C.zinc];
const F = facade(site.origin, site.axis);
const P = F.P;
const xz = ([x, , z]) => [x, z];
const pt = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a + (b - a) * t;
const dot = (p, d) => p[0] * d[0] + p[1] * d[1];
const uv = (p) => {
  const d = [p[0] - F.origin[0], p[1] - F.origin[1]];
  return [dot(d, F.along), dot(d, F.normal)];
};
const y = (v) => site.grade + v;
const ref = 'palette:#ffffff';
const faces = (r) => {
  const z = outwardRing(r);
  return z.map((a, i) => wallFace(a, z[(i + 1) % z.length]));
};
const view = (u, v, front = true) =>
  facade(xz(P(u, 0, v)), front ? F.along : F.along.map((p) => -p));
const plaster = (out, slot, f, a, b, y0, y1, d, c) =>
  quad4(out, slot, f.P(a, y0, d), f.P(b, y0, d), f.P(b, y1, d), f.P(a, y1, d), c);
const cap = (out, s, ring, holes, h, n, c) => {
  if (!out.addCap(s, ref, ring, holes, h, n, (p) => p, c))
    throw Error('Leinster House cap could not be triangulated');
};

function window(out, f, u, y0, w, h, detail, { pediment, light = false, attic = false } = {}) {
  const a = u - w / 2,
    b = u + w / 2,
    ty = y0 + h,
    d = 0.035;
  plaster(out, 'glass', f, a, b, y0, ty, d, C.glass);
  if (detail < 1) return;
  const h1 = 0.11,
    w1 = 0.13;
  for (const [a0, b0, ya, yb] of [
    [a - w1, a, y0, ty],
    [b, b + w1, y0, ty],
    [a - w1, b + w1, ty, ty + h1],
    [a - w1, b + w1, y0 - h1, y0],
  ])
    plaster(out, 'trim', f, a0, b0, ya, yb, d + 0.012, C.dress);
  if (detail >= 2) {
    fbox(out, 'trim', f, a - 0.208, b + 0.208, y0 - 0.15, y0 - 0.075, 0.017, 0.217, C.dress);
    const bars = detail === 3 && !attic ? 3 : 2;
    for (let j = 1; j < bars; j++) {
      const x = a + (w * j) / bars;
      plaster(out, 'wood', f, x - 0.032, x + 0.032, y0 + 0.014, ty - 0.011, 0.052, C.sash);
    }
    for (let j = 1; j <= (attic ? 2 : 5); j++) {
      const t = j / (attic ? 3 : 6),
        z = y0 + h * t;
      plaster(out, 'wood', f, a + 0.01, b - 0.01, z - 0.022, z + 0.022, 0.053, C.sash);
    }
    if (light)
      fbox(out, 'trim', f, a - 0.22, b + 0.22, ty + 0.165, ty + 0.285, -0.025, 0.244, C.shadow);
  }
  if (!pediment) return;
  const n = pediment === 'arc' ? (detail === 3 ? 7 : 4) : 2;
  const c = ty + 0.211,
    s = w / 2 + 0.222;
  const p = (i, thick = 0) => {
    const z = (i / n) * 2 - 1,
      u0 = u + z * s;
    return f.P(u0, c + (1 - Math.abs(pediment === 'arc' ? z * z : z)) * 0.271 + thick, 0.179);
  };
  for (let i = 0; i < n; i++) {
    const a = p(i),
      b = p(i + 1);
    tri(out, 'trim', f.P(u, c, 0.179), a, b, C.shadow);
    if (detail >= 2) quad4(out, 'trim', a, b, p(i + 1, 0.075), p(i, 0.075), C.dress);
  }
  fbox(out, 'trim', f, u - s - 0.046, u + s + 0.046, c - 0.078, c + 0.019, -0.01, 0.247, C.dress);
}

function historicWalls(out, level) {
  const width = site.door.width;
  for (const f of faces(site.house.ring)) {
    const L = f.length,
      [u] = uv(f.origin);
    const [mU, mV] = uv(xz(f.P(L * 0.5, 0)));
    const axial = dot(f.along, F.along);
    const west = mV > -9 && Math.abs(axial) > 0.994;
    const east = mV < -29.1 && Math.abs(axial) > 0.994;
    const front = west || east;
    const d = front ? (site.door.u - u) / axial : Infinity;
    const cuts = front ? [Math.max(0, d - width / 2), Math.min(L, d + width / 2)] : [1, 0];
    const span = (a, b, lo, hi, slot, tint) => {
      if (b - a > 0.0009) plaster(out, slot, f, a, b, lo, hi, 0.0, tint);
    };
    if (cuts[1] > cuts[0]) {
      span(0, cuts[0], y(-2.48), y(4.05), 'stone', C.base);
      span(cuts[1], L, y(-2.48), y(4.05), 'stone', C.base);
      span(cuts[0], cuts[1], y(2.77), y(4.05), 'stone', C.base);
    } else span(0, L, y(-2.48), y(4.05), 'stone', C.base);
    span(0, L, y(4.05), y(11), 'stone', C.upper);
    if (level <= 0 || L < 0.24) continue;
    for (const [h, w, depth] of [
      [0.46, 0.14, 0.075],
      [4.04, 0.21, 0.211],
      [4.36, 0.094, 0.227],
      [10.62, 0.123, 0.183],
      [10.93, 0.177, 0.31],
    ]) {
      if (level === 1)
        plaster(out, 'trim', f, -0.014, L + 0.014, y(h - w), y(h + 0.018), 0.04, C.dress);
      else fbox(out, 'trim', f, -0.014, L + 0.014, y(h - w), y(h + 0.018), -0.045, depth, C.dress);
    }
    if (front) {
      for (let i = 0; i < 11; i++) {
        const u0 = site.door.u + (i - 5) * 3.89,
          x = (u0 - u) / axial;
        if (x < -0.001 || x > L - 0.001) continue;
        if (i !== 5) window(out, f, x, y(0.95), 1.31, 2.38, level, { light: true });
        window(out, f, x, y(4.66), 1.29, 2.81, level, {
          pediment: west ? (i % 3 === 0 ? 'point' : 'arc') : i === 5 ? 'point' : undefined,
        });
        window(out, f, x, y(8.69), 1.23, 1.09, level, { attic: true });
      }
    } else if (L > 5) {
      const bays = Math.round(L / 4.21);
      for (let i = 0; i < bays; i++) {
        const u = ((i + 0.5) * L) / bays;
        window(out, f, u, y(0.99), 1.22, 2.17, level);
        window(out, f, u, y(4.97), 1.27, 2.52, level);
        window(out, f, u, y(8.83), 1.19, 0.99, level, { attic: true });
      }
    }
    if (level >= 2 && mU < -61.9 && front) {
      for (let row = 1; row < 8; row++) {
        const h = y(0.47 + row * 0.43);
        for (const [a, b] of cuts[1] > cuts[0] && h < y(2.77)
          ? [
              [0.004, cuts[0] - 0.03],
              [cuts[1] + 0.03, L - 0.006],
            ]
          : [[0.004, L - 0.006]])
          if (b > a) plaster(out, 'trim', f, a, b, h, h + 0.041, 0.025, C.shadow);
      }
      const n = Math.max(1, Math.round(L / 0.55));
      for (let i = 0; i < n; i++) {
        const u = (L * (i + 0.5)) / n;
        fbox(out, 'trim', f, u - 0.072, u + 0.072, y(10.59), y(10.8), 0.086, 0.233, C.dress);
      }
    }
  }
}

function entries(out, level) {
  const d = site.door;
  for (const [front, v] of [
    [true, d.west],
    [false, d.east + 0.74],
  ]) {
    const f = view(d.u, v, front),
      p = f.P,
      w = d.width / 2,
      b = y(0.14),
      t = y(2.77),
      z = -d.depth;
    plaster(out, 'wood', f, -w, w, b, t, z, C.door);
    quad4(out, 'trim', p(-w, b, 0.035), p(-w, b, z), p(-w, t, z), p(-w, t, 0.035), C.shadow);
    quad4(out, 'trim', p(w, b, z), p(w, b, 0.035), p(w, t, 0.035), p(w, t, z), C.shadow);
    quad4(out, 'trim', p(-w, t, z), p(w, t, z), p(w, t, 0.03), p(-w, t, 0.03), C.shadow);
    fbox(out, 'trim', f, -w - 0.295, -w, b, t, 0.018, 0.195, C.dress);
    fbox(out, 'trim', f, w, w + 0.295, b, t, 0.018, 0.195, C.dress);
    fbox(out, 'trim', f, -w - 0.35, w + 0.35, t - 0.075, t + 0.252, -0.04, 0.235, C.dress);
    const n = level === 0 ? 2 : 4;
    for (let i = 0; i < n; i++) {
      const z0 = mix(0.19, 2.07, i / n),
        z1 = mix(0.19, 2.07, (i + 1) / n) + 0.019;
      fbox(
        out,
        'ground',
        f,
        -w - 1.18,
        w + 1.18,
        y(-0.69),
        mix(y(0.145), y(-0.31), i / n),
        z0,
        z1,
        C.paving,
      );
    }
    if (level >= 2) {
      for (const j of [-1, 1])
        fbox(
          out,
          'metal',
          f,
          j * 0.21 - 0.035,
          j * 0.21 + 0.035,
          y(0.91),
          y(1.045),
          z + 0.02,
          z + 0.08,
          C.brass,
        );
      for (const k of [-w * 0.53, w * 0.53]) {
        for (const [a, b] of [
          [0.3, 1.11],
          [1.37, 2.52],
        ])
          fbox(out, 'wood', f, k - 0.32, k + 0.32, y(a), y(b), z + 0.001, z + 0.034, C.soot);
      }
    }
  }
}

function portico(out, level) {
  const f = view(site.door.u, site.door.west),
    p = f.P;
  const lo = y(4.51),
    hi = y(10.47),
    w = 6.92;
  const foot = fbox;
  foot(out, 'trim', f, -w, w, lo - 0.185, lo + 0.11, -0.029, 0.655, C.dress);
  foot(out, 'trim', f, -w, w, hi, hi + 0.666, -0.06, 0.52, C.dress);
  tri(out, 'trim', p(-w, hi + 0.54, 0.455), p(w, hi + 0.54, 0.455), p(0, y(13.64), 0.455), C.upper);
  const A = p(-w - 0.05, hi + 0.56, 0.524),
    B = p(0, y(13.77), 0.524),
    R = p(w + 0.05, hi + 0.56, 0.524);
  if (level >= 1) {
    beam(out, 'trim', A, B, 0.136, 0.235, C.dress);
    beam(out, 'trim', B, R, 0.136, 0.235, C.dress);
  }
  const D = [-5.53, -1.87, 1.86, 5.53],
    n = [6, 8, 12, 16][level];
  for (const u of D) {
    const c = xz(p(u, 0, 0.149));
    lathe(
      out,
      'trim',
      c,
      level === 0
        ? [
            [lo, 0.31, 0.31],
            [hi - 0.095, 0.29, 0.29],
          ]
        : [
            [lo, 0.387, 0.387],
            [lo + 0.17, 0.376, 0.376],
            [lo + 0.34, 0.302, 0.302],
            [hi - 0.48, 0.249, 0.249],
            [hi - 0.27, 0.318, 0.318],
            [hi - 0.095, 0.394, 0.394],
          ],
      n,
      C.dress,
    );
    if (level > 0)
      foot(out, 'trim', f, u - 0.43, u + 0.43, hi - 0.173, hi + 0.038, -0.144, 0.515, C.dress);
    if (level >= 2) {
      for (let j = 0; j < 5; j++) {
        const eta = u + (j - 2) * 0.129;
        foot(
          out,
          'trim',
          f,
          eta - 0.044,
          eta + 0.044,
          hi - 0.403,
          hi - 0.159,
          0.284,
          0.443,
          C.shadow,
        );
      }
    }
  }
  if (level >= 1) {
    foot(out, 'trim', f, -5.67, 5.67, lo + 0.8, lo + 0.929, 0.34, 0.622, C.dress);
    const nodes = level === 1 ? 17 : 33;
    for (let j = 0; j < nodes; j++) {
      const u = mix(-5.61, 5.61, j / (nodes - 1));
      if (level === 1)
        plaster(out, 'trim', f, u - 0.052, u + 0.052, lo + 0.1, lo + 0.8, 0.582, C.dress);
      else
        lathe(
          out,
          'trim',
          xz(p(u, 0, 0.501)),
          [
            [lo + 0.1, 0.069, 0.069],
            [lo + 0.24, 0.042, 0.042],
            [lo + 0.49, 0.063, 0.063],
            [lo + 0.68, 0.04, 0.04],
            [lo + 0.8, 0.064, 0.064],
          ],
          5,
          C.dress,
        );
    }
  }
}

function houses(out, level) {
  for (const { name, ring, holes, eave } of site.sectionWalls) {
    const low = name.includes('flat');
    extrude(out, 'stone', ring, y(-2.11), eave - 0.008, C.limestone, { holes, top: false });
    if (level === 0 || low) continue;
    for (const f of faces(ring)) {
      if (f.length < 2.55) continue;
      const [, v] = uv(xz(f.P(f.length * 0.5, 0)));
      const n = Math.max(1, Math.round(f.length / 4.23));
      fbox(out, 'trim', f, 0, f.length, eave - 0.248, eave + 0.018, -0.041, 0.143, C.dress);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * f.length) / n;
        window(out, f, u, y(1.4), Math.min(0.94, f.length * 0.38), 1.93, level >= 2 ? 1 : 0);
        if (v < -28 || v > -13)
          window(
            out,
            f,
            u,
            y(4.64),
            Math.min(0.93, f.length * 0.38),
            Math.min(1.81, eave - y(4.95)),
            level >= 2 ? 1 : 0,
          );
      }
    }
  }
  for (const { ring, eave, tint } of site.conn) {
    extrude(out, 'stone', ring, y(-1.55), eave, tint ? C.limestone : C.upper, {
      topSlot: 'roof',
      topColor: C.zinc,
    });
    if (level >= 1) {
      for (const f of faces(ring)) {
        if (f.length < 1.75) continue;
        const n = Math.max(1, Math.floor(f.length / 2.52));
        for (let j = 0; j < n; j++)
          window(
            out,
            f,
            (f.length * (j + 0.5)) / n,
            y(2.73),
            Math.min(0.83, f.length * 0.33),
            2.27,
            level >= 2 ? 1 : 0,
          );
      }
    }
  }
}
function roofs(out, level) {
  for (const panel of site.panels) {
    const loops = panel.loops.map((r) => r.map((p) => p.slice(0, 2)));
    const z = new Map(panel.loops.flat().map(([x, z, h]) => [[x, z].join(','), h]));
    const h = (p) => z.get(p.join(','));
    cap(out, 'roof', loops[0], loops.slice(1), h, [0, 1, 0], roofColors[panel.tint]);
    for (const [i, r] of loops.entries()) {
      const o = outwardRing(r);
      if (i > 0) o.reverse();
      for (const [j, a] of o.entries()) {
        const b = o[(j + 1) % o.length],
          lo = panel.wall;
        if (level === 0 && Math.min(h(a), h(b)) - lo > 2.8) continue;
        if (h(b) - lo > 0.001) tri(out, 'trim', pt(a, lo), pt(b, lo), pt(b, h(b)), C.limestone);
        if (h(a) - lo > 0.001)
          tri(out, 'trim', pt(a, lo), pt(b, Math.max(lo, h(b))), pt(a, h(a)), C.limestone);
      }
    }
  }
  for (const [i, { u, v, y, w, d, h }] of site.crests.entries()) {
    if (level === 0 && ![0, 2, 4, 6].includes(i)) continue;
    fbox(out, 'stone', F, u - w / 2, u + w / 2, y - 1.04, y + h, v - d / 2, v + d / 2, C.limestone);
    if (level >= 1)
      fbox(
        out,
        'trim',
        F,
        u - w * 0.62,
        u + w * 0.62,
        y + h - 0.19,
        y + h + 0.018,
        v - d * 0.61,
        v + d * 0.61,
        C.dress,
      );
    const pot = level >= 2 && w > 1.18 ? 2 : 1;
    if (level >= 2)
      for (let j = 0; j < pot; j++) {
        const x = u + (j + 0.5 - pot / 2) * w * 0.47;
        const c = xz(P(x, 0, v));
        lathe(
          out,
          'trim',
          c,
          [
            [y + h, 0.117, 0.117],
            [y + h + 0.253, 0.099, 0.099],
            [y + h + 0.283, 0.132, 0.132],
          ],
          6,
          C.soot,
        );
      }
  }
  const s = site.roundSkylight,
    r = s.radius,
    center = xz(P(s.u, 0, s.v));
  const n = [8, 12, 18, 28][level];
  lathe(
    out,
    'trim',
    center,
    [
      [s.y - 0.34, r, r],
      [s.y + 0.23, r, r],
    ],
    n,
    C.dress,
  );
  lathe(
    out,
    'metal',
    center,
    [
      [s.y + 0.22, r * 0.96, r * 0.96],
      [s.y + 0.51, r * 0.87, r * 0.87],
      [s.y + 1.02, r * 0.54, r * 0.54],
      [s.y + 1.27, 0.075, 0.075],
    ],
    n,
    C.copper,
  );
}

function cenotaph(out, level) {
  const { center, outline, grade: g, shaft: h, baseRadius: r } = site.cenotaph;
  const outer = outline.map((a) => [
    center[0] + (a[0] - center[0]) * 2.16,
    center[1] + (a[1] - center[1]) * 2.16,
  ]);
  const curbs = [...outwardRing(outline)];
  const y0 = g + 0.69,
    y1 = g + h;
  const top = curbs.map((a) => [
    center[0] + (a[0] - center[0]) * 0.24,
    center[1] + (a[1] - center[1]) * 0.24,
  ]);
  for (const [i, a] of curbs.entries()) {
    const k = (i + 1) % curbs.length;
    quad4(
      out,
      'trim',
      pt(a, y0),
      pt(curbs[k], y0),
      pt(top[k], y1 - 0.77),
      pt(top[i], y1 - 0.77),
      C.dress,
    );
  }
  const n = [8, 20, 24, 32][level];
  lathe(
    out,
    'ground',
    center,
    [
      [g - 0.44, r, r],
      [g + 0.11, r, r],
      [g + 0.145, r * 0.958, r * 0.958],
    ],
    n,
    C.paving,
  );
  extrude(out, 'trim', outer, g - 0.015, y0 - 0.19, C.limestone);
  extrude(out, 'trim', outline, y0 - 0.2, y0 + 0.026, C.dress);
  const R = 0.131;
  lathe(
    out,
    'metal',
    center,
    [
      [y1 - 0.788, R, R],
      [y1 - 0.55, R * 0.88, R * 0.88],
      [y1 - 0.27, 0.082, 0.082],
      [y1 - 0.06, 0.038, 0.038],
      [y1, 0.024, 0.024],
    ],
    8,
    C.brass,
  );
  if (level >= 2) {
    for (const f of faces(curbs)) {
      const p = f.P,
        m = f.length * 0.5;
      const at = (u, y) => p(m + u, y, 0.059 - ((y - y0) / (y1 - y0)) * 0.53);
      const w = 0.036,
        h = g + 3.33;
      quad4(
        out,
        'metal',
        at(-w, h - 1.21),
        at(w, h - 1.21),
        at(w, h + 0.66),
        at(-w, h + 0.66),
        C.brass,
      );
      quad4(
        out,
        'metal',
        at(-0.36, h - 0.02),
        at(0.36, h - 0.02),
        at(0.36, h + 0.065),
        at(-0.36, h + 0.065),
        C.brass,
      );
    }
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  historicWalls(out, level);
  entries(out, level);
  portico(out, level);
  houses(out, level);
  roofs(out, level);
  cenotaph(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
