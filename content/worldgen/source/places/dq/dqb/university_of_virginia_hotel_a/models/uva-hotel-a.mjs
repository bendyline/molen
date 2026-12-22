import {
  abox,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  tin: { slot: 'roof', graph: 'metal_painted', roughness: 0.79 },
  seams: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.92 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.83 },
  glass: { slot: 'window', graph: 'window_sliding', roughness: 0.69 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.83 },
};
const C = {
  brick: rgb('87544a'),
  lowBrick: rgb('845449'),
  under: rgb('83594e'),
  wedge: rgb('986152'),
  joint: rgb('b48676'),
  brickPavers: rgb('976858'),
  plaster: rgb('e7e5da'),
  limeWhite: rgb('e9e8de'),
  cornice: rgb('ddd9cc'),
  shade: rgb('aca497'),
  dark: rgb('292d2a'),
  glass: rgb('53646b'),
  limestone: rgb('a7a493'),
  lightStone: rgb('bdb8aa'),
  tin: rgb('807d75'),
  tinLight: rgb('8b877d'),
  wingTin: rgb('77776f'),
  seam: rgb('7b7c73'),
  iron: rgb('383a36'),
  brass: rgb('b19456'),
};
const { u, v } = site.axes;
const orient = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
const orientMesh = (mesh) => ({
  addQuad(s, m, ps, n, uv, color) {
    mesh.addQuad(s, m, ps.map(orient), orient(n), uv, color);
  },
  addTriangle(s, m, ps, n, uv, color) {
    mesh.addTriangle(s, m, ps.map(orient), orient(n), uv, color);
  },
});
const box = (out, key, x0, x1, y0, y1, z0, z1, color, bottom = false) =>
  abox(out, key, [x0, y0, z0], [x1, y1, z1], color, { bottom });
const north = (z) => facade([0, z], [-1, 0]);
const south = (z) => facade([0, z], [1, 0]);
const west = (x) => facade([x, 0], [0, 1]);
const east = (x) => facade([x, 0], [0, -1]);
const panel = (out, slot, F, a, b, y0, y1, d, color) => {
  if (b - a > 0.001 && y1 - y0 > 0.001) {
    quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
};
function shellWall(out, F, a, b, y0, y1, openings, lod) {
  if (!lod) {
    panel(out, 'brick', F, a, b, y0, y1, 0, C.brick);
    return;
  }
  const bands = [...new Set([y0, y1, ...openings.flatMap((w) => [w[1], w[1] + w[3]])])].sort(
    (x, y) => x - y,
  );
  for (let i = 1; i < bands.length; i++) {
    const lo = bands[i - 1],
      hi = bands[i],
      mid = (lo + hi) * 0.5;
    const row = openings.filter((w) => mid > w[1] && mid < w[1] + w[3]).sort((a, b) => a[0] - b[0]);
    let start = a;
    for (const [c, _, width] of row) {
      panel(out, 'brick', F, start, c - width * 0.5, lo, hi, 0, C.brick);
      start = c + width * 0.5;
    }
    panel(out, 'brick', F, start, b, lo, hi, 0, C.brick);
  }
  for (const o of openings) opening(out, F, o, lod);
}
function opening(out, F, [center, sill, width, height, kind], lod) {
  const a = center - width * 0.5,
    b = center + width * 0.5,
    head = sill + height;
  const door = kind === 'door',
    lower = kind === 'low',
    shade = kind === 'dark-window';
  const recess = lod >= 2 ? -0.102 : -0.047;
  const frame = door ? 0.09 : 0.06;
  panel(out, door ? 'wood' : 'glass', F, a, b, sill, head, recess, door ? C.dark : C.glass);
  if (lod >= 2) {
    quad4(
      out,
      'trim',
      F.P(a, sill, 0),
      F.P(a, head, 0),
      F.P(a, head, recess),
      F.P(a, sill, recess),
      C.shade,
    );
    quad4(
      out,
      'trim',
      F.P(b, sill, recess),
      F.P(b, head, recess),
      F.P(b, head, 0),
      F.P(b, sill, 0),
      C.shade,
    );
    quad4(
      out,
      'trim',
      F.P(a, head, 0),
      F.P(b, head, 0),
      F.P(b, head, recess),
      F.P(a, head, recess),
      C.cornice,
    );
  }
  const tint = shade ? C.shade : C.plaster;
  for (const [p, q] of [
    [a - frame, a + 0.032],
    [b - 0.032, b + frame],
  ])
    fbox(out, 'trim', F, p, q, sill, head, -0.025, 0.049, tint);
  fbox(out, 'trim', F, a - frame, b + frame, head - 0.022, head + frame, -0.025, 0.057, tint);
  if (!door) {
    fbox(
      out,
      'stone',
      F,
      a - 0.1,
      b + 0.1,
      sill - 0.075,
      sill + 0.023,
      -0.018,
      0.115,
      lower ? C.limestone : C.lightStone,
    );
    fbox(
      out,
      'trim',
      F,
      a,
      b,
      sill + height * 0.5 - 0.029,
      sill + height * 0.5 + 0.029,
      recess,
      0.026,
      C.plaster,
    );
    if (lod >= 2) {
      for (let i = 1; i < 3; i++) {
        const x = a + (width * i) / 3;
        fbox(out, 'trim', F, x - 0.014, x + 0.014, sill, head, recess, recess + 0.024, C.plaster);
      }
      if (!lower)
        for (const f of [0.167, 0.335, 0.665, 0.833]) {
          const h = sill + height * f;
          fbox(out, 'trim', F, a, b, h - 0.012, h + 0.012, recess, recess + 0.021, C.plaster);
        }
      fbox(out, 'trim', F, a - 0.084, b + 0.084, head + 0.04, head + 0.092, -0.021, 0.087, tint);
    }
  } else if (lod >= 2) {
    fbox(
      out,
      'wood',
      F,
      center - 0.017,
      center + 0.017,
      sill,
      head,
      recess,
      recess + 0.039,
      C.dark,
    );
    for (const x of [center - width * 0.25, center + width * 0.25])
      for (const [a, b] of [
        [0.12, 0.36],
        [0.45, 0.72],
        [0.8, 0.92],
      ]) {
        const w = width * 0.179;
        fbox(
          out,
          'wood',
          F,
          x - w,
          x + w,
          sill + height * a,
          sill + height * b,
          recess,
          recess + 0.019,
          rgb('31332e'),
        );
      }
    fbox(
      out,
      'iron',
      F,
      center + 0.095,
      center + 0.129,
      sill + 1.0,
      sill + 1.055,
      recess + 0.021,
      recess + 0.067,
      C.brass,
    );
  }
}
function trimRectangle(out, x0, x1, z0, z1, y0, y1, lod) {
  const height = y1 - y0;
  const courses = lod
    ? [
        [0, 0.17, 0.125, C.plaster],
        [0.17, 0.26, 0.16, C.cornice],
        [0.26, 0.59, 0.096, C.plaster],
        [0.59, 0.83, 0.201, C.limeWhite],
        [0.83, 1, 0.269, C.cornice],
      ]
    : [[0, 1, 0.16, C.plaster]];
  for (const [a, b, d, c] of courses)
    box(out, 'trim', x0 - d, x1 + d, y0 + height * a, y0 + height * b, z0 - d, z1 + d, c, true);
}
function hippedRoof(out, lod) {
  const a = [-5.95, 4.049, -7.73],
    b = [11.59, 4.049, -7.73],
    c = [11.59, 4.049, 3.93],
    d = [-5.95, 4.049, 3.93];
  const p = [-1.68, 6.26, -1.9],
    q = [7.3, 6.26, -1.9];
  quad4(out, 'tin', b, a, p, q, C.tin);
  quad4(out, 'tin', d, c, q, p, C.tinLight);
  tri(out, 'tin', c, b, q, C.tinLight);
  tri(out, 'tin', a, d, p, C.tin);
  if (lod >= 2) {
    const mix = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t);
    for (const [begin, end, ridgeA, ridgeB] of [
      [b, a, q, p],
      [d, c, p, q],
      [c, b, q, q],
      [a, d, p, p],
    ]) {
      for (let i = 1; i < (lod === 2 ? 13 : 20); i++) {
        const steps = lod === 2 ? 13 : 20,
          t = i / steps;
        const pp = mix(begin, ridgeA, t),
          qq = mix(end, ridgeB, t),
          pa = mix(pp, qq, 0.023),
          pb = mix(pp, qq, 0.977);
        const prevA = mix(begin, ridgeA, t - 0.004),
          prevB = mix(end, ridgeB, t - 0.004);
        [pa, pb, prevA, prevB].forEach((p) => {
          p[1] += 0.012;
        });
        quad4(out, 'tin', prevA, prevB, pb, pa, i % 3 === 0 ? C.tinLight : C.tin);
      }
    }
  }
  chimney(out, 3.09, -1.5, 1.41, 0.87, 5.96, 7.65, lod);
}
function chimney(out, x, z, w, d, low, top, lod) {
  const cap = 0.077;
  box(out, 'brick', x - w * 0.5, x + w * 0.5, low, top - cap, z - d * 0.5, z + d * 0.5, C.brick);
  if (lod >= 1)
    box(
      out,
      'brick',
      x - w * 0.53,
      x + w * 0.53,
      top - 0.35,
      top - 0.135,
      z - d * 0.54,
      z + d * 0.54,
      C.lowBrick,
    );
  box(
    out,
    'stone',
    x - w * 0.545,
    x + w * 0.545,
    top - cap,
    top,
    z - d * 0.56,
    z + d * 0.56,
    C.limestone,
  );
  if (lod >= 2)
    box(
      out,
      'iron',
      x - w * 0.32,
      x + w * 0.32,
      top,
      top + 0.019,
      z - d * 0.29,
      z + d * 0.29,
      C.iron,
    );
}
function core(out, lod) {
  const low = -1.12,
    high = 3.705,
    x0 = -5.65,
    x1 = 11.29,
    z0 = -7.45,
    z1 = 3.676;
  shellWall(
    out,
    north(z0),
    -x1,
    -x0,
    low,
    high,
    [
      [-7.61, 1.055, 1.03, 1.79, 'window'],
      [-3.06, site.stoop.threshold, 1.42, 2.15, 'door'],
      [1.45, 1.055, 1.03, 1.79, 'window'],
      [-7.62, -0.505, 0.86, 0.43, 'low'],
      [1.43, -0.505, 0.86, 0.43, 'low'],
    ],
    lod,
  );
  shellWall(
    out,
    east(x1),
    -z1,
    -z0,
    low,
    high,
    [
      [-0.89, 1.04, 1.01, 1.8, 'window'],
      [4.55, 1.04, 1.01, 1.8, 'window'],
      [4.54, -0.48, 0.87, 0.54, 'low'],
      [-0.89, -0.44, 0.87, 0.55, 'low'],
    ],
    lod,
  );
  shellWall(
    out,
    west(x0),
    z0,
    z1,
    low,
    high,
    [
      [-5.12, 0.96, 0.98, 1.75, 'dark-window'],
      [-1.72, 0.25, 1.4, 2.18, 'door'],
      [1.68, 0.96, 0.98, 1.75, 'dark-window'],
    ],
    lod,
  );
  shellWall(
    out,
    south(z1),
    x0,
    x1,
    low,
    high,
    [
      [3.87, 0.76, 1.15, 2.29, 'door'],
      [8.61, 1.1, 1.02, 1.78, 'window'],
      [8.49, -0.5, 0.92, 0.57, 'low'],
    ],
    lod,
  );
  trimRectangle(out, x0, x1, z0, z1, high, 4.045, lod);
  hippedRoof(out, lod);
  if (lod >= 2) {
    const face = south(z1 + 0.008);
    const arch = roundArch(0.478, lod === 3 ? 16 : 9);
    const ps = arch.map(([x, y]) => face.P(3.87 + x, 3.05 + y * 0.83, 0.057));
    for (let i = 0; i + 1 < ps.length; i++)
      tri(out, 'glass', face.P(3.87, 3.052, 0.057), ps[i + 1], ps[i], C.glass);
    fbox(out, 'trim', face, 3.36, 4.38, 3.023, 3.078, 0.01, 0.073, C.cornice);
  }
}
function step(out, [x0, x1], ground, top, z0, z1, n) {
  for (let i = 0; i < n; i++) {
    const z = z0 + ((z1 - z0) * i) / n,
      y = ground + ((top - ground) * (i + 1)) / n;
    box(out, 'stone', x0, x1, ground - 0.095, y, z, z + (z1 - z0) / n + 0.004, C.limestone);
    box(out, 'stone', x0 - 0.022, x1 + 0.022, y - 0.03, y, z - 0.028, z + 0.056, C.lightStone);
  }
}
function northPorch(out, lod) {
  const x0 = 0.152,
    x1 = 5.99,
    z0 = -10.123,
    z1 = -7.45,
    floor = -0.003,
    beam = 2.996;
  step(out, [2.12, 3.99], site.stoop.ground, floor, site.stoop.nosingZ, -10.03, site.stoop.steps);
  box(out, 'brick', x0 + 0.087, x1 - 0.087, -0.88, floor, z0 + 0.095, z1 + 0.05, C.brickPavers);
  step(out, [2.176, 3.94], floor, site.stoop.threshold, -8.34, z1, 2);
  for (const x of [0.47, 2.06, 4.08, 5.65]) {
    const z = z0 + 0.37;
    let layers = [
      [floor, 0.267, 0.267],
      [floor + 0.1, 0.267, 0.267],
      [floor + 0.165, 0.226, 0.226],
      [beam - 0.17, 0.176, 0.176],
      [beam - 0.085, 0.231, 0.231],
      [beam, 0.231, 0.231],
    ];
    if (lod === 0)
      layers = [
        [floor, 0.229, 0.229],
        [beam, 0.19, 0.19],
      ];
    if (lod >= 2)
      layers.splice(
        3,
        0,
        [floor + 0.251, 0.223, 0.223],
        [floor + 0.85, 0.215, 0.215],
        [beam - 0.28, 0.18, 0.18],
      );
    lathe(
      out,
      'trim',
      [x, z],
      layers,
      lod === 0 ? 7 : lod === 1 ? 12 : lod === 2 ? 18 : 25,
      C.limeWhite,
      { capTop: false },
    );
    if (lod) {
      box(out, 'trim', x - 0.269, x + 0.269, floor, floor + 0.079, z - 0.269, z + 0.269, C.cornice);
      box(
        out,
        'trim',
        x - 0.261,
        x + 0.261,
        beam - 0.066,
        beam + 0.005,
        z - 0.259,
        z + 0.259,
        C.plaster,
      );
    }
  }
  for (const x of [0.47, 5.65]) {
    box(out, 'trim', x - 0.187, x + 0.187, floor, beam, z1 - 0.166, z1 + 0.01, C.plaster);
    if (lod) {
      for (const [a, b, w] of [
        [floor, floor + 0.115, 0.235],
        [beam - 0.154, beam - 0.11, 0.211],
        [beam - 0.072, beam, 0.236],
      ])
        box(out, 'trim', x - w, x + w, a, b, z1 - 0.208, z1 + 0.01, C.limeWhite);
      for (const y of [0.17, 0.84])
        box(
          out,
          'trim',
          x - 0.048,
          x + 0.048,
          y - 0.024,
          y + 0.021,
          z0 + 0.53,
          z1 - 0.12,
          C.limeWhite,
        );
      const railCount = lod >= 2 ? 7 : 4;
      for (let i = 0; i <= railCount; i++) {
        const z = z0 + 0.56 + ((z1 - z0 - 0.77) * i) / railCount;
        box(out, 'trim', x - 0.027, x + 0.027, 0.177, 0.826, z - 0.017, z + 0.017, C.limeWhite);
      }
    }
  }
  trimRectangle(out, x0 + 0.11, x1 - 0.11, z0 + 0.083, z1, beam, beam + 0.465, lod);
  quad4(
    out,
    'seams',
    [x0 - 0.11, 3.608, z1],
    [x1 + 0.11, 3.608, z1],
    [x1 + 0.11, 3.485, z0 - 0.095],
    [x0 - 0.11, 3.485, z0 - 0.095],
    C.seam,
  );
  if (lod >= 1)
    box(
      out,
      'trim',
      x0 + 0.12,
      x1 - 0.12,
      beam,
      beam + 0.036,
      z0 + 0.18,
      z1 + 0.02,
      C.cornice,
      true,
    );
  if (lod >= 2) {
    box(out, 'iron', 3.39, 3.63, 1.62, 1.9, z1 + 0.05, z1 + 0.079, C.brass);
    for (const x of [0.41, 5.66])
      box(out, 'trim', x - 0.033, x + 0.033, 3.467, 4.025, z1 - 0.082, z1 - 0.01, C.shade);
  }
}
function voussoir(out, F, x0, x1, spring, top, depth, lod) {
  const center = (x0 + x1) * 0.5,
    r = (x1 - x0) * 0.5,
    segments = lod === 0 ? 5 : lod === 1 ? 10 : lod === 2 ? 18 : 28;
  const outline = roundArch(r, segments).map(([x, y]) => [x + center, y * 0.92 + spring]);
  const crown = roundArch(r + 0.176, segments).map(([x, y]) => [x + center, y * 0.92 + spring]);
  const corbel = 0.028;
  for (let i = 0; i < segments; i++) {
    const a = outline[i],
      b = outline[i + 1],
      c = crown[i],
      d = crown[i + 1];
    const p = (q, h) => F.P(q[0], q[1], h);
    quad4(out, 'brick', p(a, 0), p(b, 0), F.P(b[0], top), F.P(a[0], top), C.brick);
    quad4(
      out,
      'brick',
      p(b, -depth),
      p(a, -depth),
      F.P(a[0], top, -depth),
      F.P(b[0], top, -depth),
      C.under,
    );
    quad4(out, 'brick', p(a, -depth), p(b, -depth), p(b, 0), p(a, 0), C.under);
    if (lod >= 1)
      quad4(
        out,
        'brick',
        p(a, corbel),
        p(b, corbel),
        p(d, corbel),
        p(c, corbel),
        i % 5 === 0 ? C.brick : C.wedge,
      );
    if (lod >= 2) {
      const g = [b[0] + (a[0] - b[0]) * 0.08, b[1] + (a[1] - b[1]) * 0.08];
      const h = [d[0] + (c[0] - d[0]) * 0.08, d[1] + (c[1] - d[1]) * 0.08];
      quad4(
        out,
        'brick',
        p(g, corbel + 0.001),
        p(b, corbel + 0.001),
        p(d, corbel + 0.001),
        p(h, corbel + 0.001),
        C.joint,
      );
    }
  }
}
function arcadeWall(out, F, a, b, nb, base, spring, top, depth, lod) {
  const pitch = (b - a) / nb,
    halfPier = 0.32,
    low = -1.05;
  for (let i = 0; i <= nb; i++) {
    const c = a + i * pitch,
      l = Math.max(a, c - halfPier),
      r = Math.min(b, c + halfPier);
    fbox(out, 'brick', F, l, r, low, top, -depth, 0, C.brick);
    const y = base(c);
    if (lod) {
      fbox(
        out,
        'brick',
        F,
        l - 0.022,
        r + 0.022,
        y - 0.16,
        y + 0.13,
        -depth - 0.012,
        0.048,
        C.under,
      );
      fbox(
        out,
        'brick',
        F,
        l - 0.028,
        r + 0.028,
        spring - 0.09,
        spring - 0.016,
        -depth - 0.013,
        0.063,
        C.wedge,
      );
    }
    if (i < nb) voussoir(out, F, c + halfPier, c + pitch - halfPier, spring, top, depth, lod);
  }
}
function arcade(out, lod) {
  const x0 = -9.31,
    x1 = -5.64,
    z0 = -7.434,
    split = 4.23,
    end = 12.126,
    inner = -7.99;
  const floor = (z) => 0.12 + 0.038 * (z - z0),
    endFloor = floor(end);
  const top = 3.422;
  arcadeWall(out, west(x0), z0, split, 3, floor, 1.685, top, 0.38, lod);
  arcadeWall(out, west(inner), split, end, 3, floor, 1.958, top, 0.38, lod);
  arcadeWall(out, north(z0), -x1, -x0, 1, () => floor(z0), 1.562, top, 0.32, lod);
  arcadeWall(out, south(end), inner + 0.018, -5.74, 1, () => endFloor, 1.98, top, 0.3, lod);
  step(
    out,
    [-8.18, -6.6],
    site.stairs.ground,
    site.stairs.upper,
    site.stairs.startZ,
    site.stairs.endZ,
    site.stairs.steps,
  );

  const deck = (a, b, c, d, h0, h1) => {
    quad4(out, 'stone', [a, h1, d], [b, h1, d], [b, h0, c], [a, h0, c], C.limestone);
    quad4(out, 'brick', [a, h0, c], [a, h1, d], [a, h1 - 0.37, d], [a, h0 - 0.37, c], C.under);
  };
  deck(x0, x1, z0, split, floor(z0), floor(split));
  deck(inner, x1, split, end, floor(split), endFloor);
  const roofHeight = 3.586;
  for (const [a, b, c, d] of [
    [x0, x1, z0, split],
    [inner, x1, split, end],
  ]) {
    box(
      out,
      'trim',
      a - 0.063,
      b + 0.02,
      top - 0.032,
      roofHeight,
      c - 0.041,
      d + 0.04,
      C.plaster,
      true,
    );
    quad4(
      out,
      'seams',
      [a - 0.1, roofHeight, d + 0.04],
      [b, roofHeight + 0.19, d + 0.04],
      [b, roofHeight + 0.19, c - 0.1],
      [a - 0.1, roofHeight, c - 0.1],
      C.wingTin,
    );
    if (lod >= 1)
      box(
        out,
        'trim',
        a - 0.111,
        a - 0.022,
        roofHeight - 0.11,
        roofHeight - 0.005,
        c - 0.068,
        d + 0.087,
        C.cornice,
      );
  }
}
function rooms(out, lod) {
  const x0 = -5.64,
    x1 = 0.493,
    z0 = 3.684,
    z1 = 12.126,
    high = 3.37,
    low = -0.5;
  shellWall(
    out,
    west(x0),
    z0,
    z1,
    low,
    high,
    [
      [5.93, 0.588, 0.91, 1.746, 'door'],
      [10.15, 0.74, 0.91, 1.728, 'door'],
    ],
    lod,
  );
  shellWall(
    out,
    east(x1),
    -z1,
    -z0,
    low,
    high,
    [
      [-5.47, 0.76, 0.95, 1.96, 'door'],
      [-10.28, 1.02, 0.92, 1.64, 'window'],
    ],
    lod,
  );
  shellWall(out, south(z1), x0, x1, low, high, [], lod);
  panel(out, 'brick', north(z0), -x1, -x0, low, high, 0, C.lowBrick);
  trimRectangle(out, x0, x1, z0, z1, high, 3.588, lod);
  const a = [x0 - 0.19, 3.585, z0],
    b = [x1 + 0.245, 3.585, z0],
    c = [x1 + 0.245, 3.585, z1 + 0.19],
    d = [x0 - 0.19, 3.585, z1 + 0.19];
  const p = [-2.43, 4.65, z0],
    q = [-2.43, 4.65, z1 + 0.19];
  quad4(out, 'seams', a, d, q, p, C.wingTin);
  quad4(out, 'seams', c, b, p, q, C.seam);
  tri(out, 'brick', d, c, q, C.lowBrick);
  if (lod >= 2) {
    const count = lod === 2 ? 17 : 26;
    for (let i = 0; i < count; i++) {
      const z = z0 + ((z1 - z0) * (i + 0.5)) / count;
      for (const [x, y, c] of [
        [a[0], 3.605, C.tinLight],
        [b[0], 3.605, C.seam],
      ]) {
        const A = [x, y, z - 0.011],
          B = [x, y, z + 0.011],
          P = [p[0], 4.676, z - 0.011],
          Q = [p[0], 4.676, z + 0.011];
        if (x < p[0]) quad4(out, 'seams', A, B, Q, P, c);
        else quad4(out, 'seams', B, A, P, Q, c);
      }
    }
  }
  chimney(out, -2.47, 7.98, 0.81, 0.61, 4.43, 5.52, lod);
}
function rearLanding(out, lod) {
  const surface = 0.76,
    base = 0.64;
  box(out, 'iron', 3.21, 4.54, base, surface, 3.674, 6.06, C.iron);
  box(out, 'iron', 0.491, 3.21, base, surface, 4.86, 6.06, C.iron);
  for (const [x, z] of [
    [0.58, 5.99],
    [3.14, 5.99],
    [4.48, 5.99],
    [4.48, 3.78],
  ]) {
    box(out, 'iron', x - 0.036, x + 0.036, 0.188, base, z - 0.036, z + 0.036, C.iron);
  }
  if (!lod) return;
  const rim = [
    [3.21, 3.68, 3.21, 4.86],
    [0.52, 4.86, 3.21, 4.86],
    [0.52, 6.06, 4.54, 6.06],
    [4.54, 3.72, 4.54, 6.06],
  ];
  for (const [x0, z0, x1, z1] of rim) {
    const tiers = lod >= 2 ? [1.058, 1.47, 1.731] : [1.731];
    for (const y of tiers)
      box(
        out,
        'iron',
        x0 - 0.027,
        x1 + 0.027,
        y - 0.021,
        y + 0.025,
        z0 - 0.028,
        z1 + 0.028,
        C.iron,
      );
    const count = lod >= 2 ? Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.57) : 1;
    for (let i = 0; i <= count; i++) {
      const x = x0 + ((x1 - x0) * i) / count,
        z = z0 + ((z1 - z0) * i) / count;
      box(out, 'iron', x - 0.023, x + 0.023, surface, 1.755, z - 0.023, z + 0.023, C.iron);
    }
  }
}
function build(mesh, lod) {
  const out = orientMesh(mesh);
  core(out, lod);
  rooms(out, lod);
  arcade(out, lod);
  northPorch(out, lod);
  rearLanding(out, lod);
}
export const buildSkyline = outward((m) => build(m, 0));
export const buildDistrict = outward((m) => build(m, 1));
export const buildStreet = outward((m) => build(m, 2));
export const buildCloseup = outward((m) => build(m, 3));
export const buildMaster = buildCloseup;
