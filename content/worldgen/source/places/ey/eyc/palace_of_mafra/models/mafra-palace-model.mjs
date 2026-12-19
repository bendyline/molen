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
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.88 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.92 },
  bell: { slot: 'trim', graph: 'metal_painted', roughness: 0.64, metallic: 0.26 },
  window: {
    slot: 'window',
    name: 'mafra-window-recess',
    localRef: 'palette:#ffffff',
    roughness: 0.64,
  },
};

const C = {
  ochre: rgb('bca16a'),
  yellow: rgb('c4a46a'),
  pale: rgb('dbcfb4'),
  cream: rgb('e0d5ba'),
  stone: rgb('c9bea5'),
  stoneShade: rgb('a99f89'),
  base: rgb('b6aa93'),
  roof: rgb('828a85'),
  oldRoof: rgb('a29680'),
  lead: rgb('988b76'),
  bronze: rgb('756959'),
  black: rgb('4c4941'),
  oxblood: rgb('71524b'),
  dark: rgb('54524c'),
};

const F = facade(site.frame.origin, site.frame.axis);
const P = F.P;
const { base, floor, eave, churchEave } = site.elevation;
const xz = ([x, , z]) => [x, z];
const yAt = (p, h) => [p[0], h, p[1]];
const mid = (r) => r.reduce((s, p) => s.map((v, i) => v + p[i] / r.length), [0, 0]);

function face(out, slot, f, a, b, y, z, d, c) {
  quad4(out, slot, f.P(a, y, d), f.P(b, y, d), f.P(b, z, d), f.P(a, z, d), c);
}

function profile(out, slot, center, rings, n, c, capTop = true) {
  lathe(
    out,
    slot,
    center,
    rings.map(([h, r]) => [h, r, r]),
    n,
    c,
    { capTop },
  );
}

function faces(ring, interior = false) {
  const r = outwardRing(ring);
  if (interior) r.reverse();
  return r.map((p, i) => wallFace(p, r[(i + 1) % r.length]));
}

function column(out, point, y, top, r, n, c, cap = true) {
  const shaft = [
    [y, r * 1.24],
    [y + 0.22, r * 1.24],
    [y + 0.43, r],
    [top - 0.42, r * 0.87],
    [top - 0.2, r * 1.24],
    [top, r * 1.3],
  ];
  profile(out, 'trim', point, n <= 5 ? [shaft[0], shaft.at(-1)] : shaft, n, c, cap);
}

function sash(out, f, u, y, w, h, level, d = 0.029, arch = false) {
  if (arch && level === 2) {
    const spring = y + h - w / 2;
    const curve = roundArch(w / 2, 6);
    face(out, 'window', f, u - w / 2, u + w / 2, y, spring, d, C.oxblood);
    for (let j = 1; j < curve.length; j++) {
      const [a, b] = curve[j - 1],
        [c, e] = curve[j];
      tri(
        out,
        'window',
        f.P(u, spring, d),
        f.P(u + c, spring + e, d),
        f.P(u + a, spring + b, d),
        C.oxblood,
      );
      quad4(
        out,
        'trim',
        f.P(u + a, spring + b, d + 0.029),
        f.P(u + c, spring + e, d + 0.029),
        f.P(u + c * 1.127, spring + e * 1.14, d + 0.031),
        f.P(u + a * 1.127, spring + b * 1.14, d + 0.031),
        C.pale,
      );
    }
    return;
  }
  if (level <= 1 || !arch) {
    face(out, 'window', f, u - w / 2, u + w / 2, y, y + h, d, C.oxblood);
    if (level >= 1) {
      face(
        out,
        'trim',
        f,
        u - w / 2 - 0.18,
        u + w / 2 + 0.18,
        y + h + 0.015,
        y + h + 0.22,
        d + 0.049,
        C.cream,
      );
      face(
        out,
        'trim',
        f,
        u - w / 2 - 0.18,
        u + w / 2 + 0.18,
        y - 0.13,
        y - 0.022,
        d + 0.046,
        C.pale,
      );
    }
    if (level === 3) {
      for (const x of [u - w / 2 - 0.06, u + w / 2 + 0.06])
        face(out, 'trim', f, x - 0.061, x + 0.061, y, y + h, d + 0.036, C.stone);
      for (const z of [y + h * 0.46, y + h * 0.68])
        face(out, 'trim', f, u - w * 0.5, u + w * 0.5, z, z + 0.066, d + 0.051, C.stoneShade);
    }
    return;
  }
  opening(out, f, u, y, w, h, {
    head: 'round',
    glassSlot: 'window',
    glass: C.oxblood,
    d,
    frameSlot: 'trim',
    frame: C.cream,
    frameDepth: d + 0.11,
    frameWidth: 0.12,
    mullions: 1,
    transoms: 1,
  });
}

function roofWalls(out, level) {
  for (const [outer, ...holes] of site.wings) {
    extrude(out, 'plaster', outer, base, eave, C.ochre, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
    for (const f of faces(outer)) {
      if (f.length < 4.75) continue;
      const L = f.length,
        west = f.normal[0] < -0.94;
      if (level === 0) continue;
      face(out, 'trim', f, 0.014, L - 0.014, eave - 0.62, eave + 0.33, 0.104, C.pale);
      face(out, 'trim', f, 0, L, floor - 0.32, floor + 0.49, 0.038, C.stoneShade);
      const n = Math.max(1, Math.round(L / (west ? 5.23 : level === 1 ? 7.6 : 6.02)));
      for (let j = 0; j < n; j++) {
        const u = ((j + 0.5) * L) / n,
          w = Math.min(1.73, (L / n) * 0.51);
        const Y = west ? [-1.93, 4.1, 10.12] : level === 1 ? [-1.31, 10.42] : [-1.31, 4.63, 10.42];
        for (const [i, y] of Y.entries())
          sash(
            out,
            f,
            u,
            y,
            w * (i === 0 ? 0.89 : 1),
            i === 2 ? 3.67 : 3.12,
            level < 3 ? 0 : level,
            0.025,
            i === 2 && west && level === 3 && j % 4 === 1,
          );
        if (level >= 2 && west) {
          const right = u + (L / n) * 0.49;
          if (j < n - 1 && j % 5 === 3)
            face(out, 'trim', f, right - 0.31, right + 0.31, floor, eave - 0.55, 0.043, C.pale);
        }
      }
      if (level >= 2) {
        face(out, 'trim', f, 0.012, L - 0.012, 2.6, 2.84, 0.053, C.pale);
        face(out, 'trim', f, 0.012, L - 0.012, 8.92, 9.14, 0.052, C.cream);
      }
    }
    if (level < 2) continue;
    for (const ring of holes) {
      for (const f of faces(ring, true)) {
        const n = Math.max(1, Math.round(f.length / 6.2));
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) * f.length) / n;
          for (const y of level === 2 ? [9.9] : [3.7, 9.9])
            sash(
              out,
              f,
              u,
              y,
              Math.min(1.28, (f.length / n) * 0.44),
              2.82,
              level === 3 ? 2 : 0,
              0.028,
            );
        }
        face(out, 'trim', f, 0.01, f.length - 0.01, eave - 0.42, eave + 0.19, 0.067, C.stone);
      }
    }
  }
  if (level >= 2) {
    for (const [u, d] of [
      [-32, -124],
      [32, -126],
      [-35, -151],
      [35, -151],
    ]) {
      fbox(
        out,
        'plaster',
        F,
        u - 1.52,
        u + 1.52,
        eave - 0.035,
        eave + 9.21,
        d - 0.79,
        d + 0.79,
        C.yellow,
      );
      fbox(
        out,
        'trim',
        F,
        u - 1.63,
        u + 1.63,
        eave + 9.17,
        eave + 9.55,
        d - 0.92,
        d + 0.92,
        C.stone,
      );
    }
  }
}

function shapedRoof(out, point, y, w, level) {
  const n = [8, 12, 24, 40][level],
    turn = Math.atan2(F.along[1], F.along[0]);
  const rings = [
    [0, 0.98],
    [0.76, 1.01],
    [2.32, 0.96],
    [4.53, 0.85],
    [7.05, 0.65],
    [9.05, 0.42],
    [10.19, 0.18],
    [10.65, 0.06],
  ];
  const marks =
    level === 0
      ? [rings[0], rings[2], rings[4], rings.at(-1)]
      : level === 1
        ? rings.filter((_, i) => i % 2 === 0 || i === rings.length - 1)
        : rings;
  const v = (i, [h, r], extra = 0) => {
    const a = (2 * Math.PI * i) / n,
      c = Math.cos(a),
      s = Math.sin(a);
    const u = Math.sign(c) * Math.pow(Math.abs(c), 0.62) * (w * r + extra);
    const d = Math.sign(s) * Math.pow(Math.abs(s), 0.62) * (w * r + extra);
    return [
      point[0] + u * Math.cos(turn) - d * Math.sin(turn),
      y + h,
      point[1] + u * Math.sin(turn) + d * Math.cos(turn),
    ];
  };
  for (let j = 1; j < marks.length; j++) {
    for (let i = 0; i < n; i++) {
      const a = marks[j - 1],
        b = marks[j];
      const tint = j === 1 || i % (n / 8) === 0 ? C.stone : C.oldRoof;
      quad4(out, 'roof', v(i, a), v(i, b), v(i + 1, b), v(i + 1, a), tint);
    }
  }
  if (level >= 2) {
    for (let j = 0; j < n; j += n / 8) {
      for (let i = 1; i < marks.length; i++) {
        const a = marks[i - 1],
          b = marks[i];
        quad4(
          out,
          'trim',
          v(j - 0.056, a, 0.048),
          v(j - 0.056, b, 0.048),
          v(j + 0.056, b, 0.048),
          v(j + 0.056, a, 0.048),
          C.pale,
        );
      }
    }
  }
  profile(
    out,
    'trim',
    point,
    [
      [y + 10.58, 0.77],
      [y + 10.83, 0.67],
      [y + 11.62, 0.31],
      [y + 11.96, 0.13],
    ],
    level >= 2 ? 10 : 5,
    C.stone,
  );
}

function royalPavilion(out, royal, level) {
  const ring = royal.ring,
    point = mid(ring),
    y = royal.height;
  extrude(out, 'limestone', ring, eave - 0.02, y, C.pale);
  for (const f of faces(ring)) {
    if (f.length < 6) continue;
    const n = 3;
    face(out, 'limestone', f, 0, f.length, base, y, 0.035, C.stone);
    face(out, 'trim', f, 0, f.length, y - 0.64, y + 0.17, 0.147, C.cream);
    if (level === 0) continue;
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * f.length) / n;
      for (const [i, h] of [0.14, 6.13, 12.73, 20.12].entries()) {
        sash(out, f, u, h, 1.86, i === 3 ? 4.08 : 3.4, level === 1 ? 0 : level, 0.069, i >= 2);
      }
      if (level >= 2) {
        face(out, 'trim', f, u - 1.31, u + 1.31, 24.21, 24.48, 0.153, C.cream);
        for (const v of [u - 2.8, u + 2.8])
          face(out, 'trim', f, v - 0.18, v + 0.18, 17.98, y - 0.7, 0.108, C.cream);
      }
    }
    if (level >= 2) {
      face(out, 'trim', f, 0, f.length, 17.4, 17.78, 0.111, C.cream);
      face(out, 'trim', f, 0, f.length, 11.45, 11.95, 0.099, C.cream);
    }
  }
  shapedRoof(out, point, y + 0.18, 10.95, level);
}

function openBay(out, f, u, w, y, top, level, back) {
  const r = w * 0.5,
    spring = top - r - 1.16;
  const L = u - r,
    R = u + r;
  const a = roundArch(r, [3, 4, 6, 12][level]);
  for (let j = 1; j < a.length; j++) {
    const [x, h] = a[j - 1],
      [z, k] = a[j],
      p = f.P;
    quad4(
      out,
      'limestone',
      p(u + x, spring + h),
      p(u + z, spring + k),
      p(u + z, top),
      p(u + x, top),
      C.pale,
    );
    quad4(
      out,
      'trim',
      p(u + z, spring + k),
      p(u + x, spring + h),
      p(u + x, spring + h, -0.72),
      p(u + z, spring + k, -0.72),
      C.stoneShade,
    );
    if (level >= 2)
      quad4(
        out,
        'trim',
        p(u + x, spring + h, 0.038),
        p(u + z, spring + k, 0.038),
        p(u + z * 1.11, spring + k * 1.13, 0.05),
        p(u + x * 1.11, spring + h * 1.13, 0.05),
        j % 3 ? C.cream : C.stone,
      );
    if (back)
      tri(
        out,
        'window',
        p(u, spring, -0.726),
        p(u + z, spring + k, -0.726),
        p(u + x, spring + h, -0.726),
        C.dark,
      );
  }
  if (back) face(out, 'window', f, L, R, y, spring, -0.726, C.dark);
  for (const [p, s] of [
    [L, -1],
    [R, 1],
  ]) {
    const q = [f.P(p, y, -0.72), f.P(p, y), f.P(p, spring), f.P(p, spring, -0.72)];
    quad4(out, 'trim', ...(s < 0 ? q.reverse() : q), C.stoneShade);
  }
}

function towerStage(out, u, d, half, depth, bottom, top, level) {
  const pts = [
    xz(P(u - half, 0, d + depth)),
    xz(P(u + half, 0, d + depth)),
    xz(P(u + half, 0, d - depth)),
    xz(P(u - half, 0, d - depth)),
  ];
  for (const f of faces(pts)) {
    const L = f.length,
      r = L * 0.238;
    face(out, 'limestone', f, 0, L / 2 - r, bottom, top, 0, C.pale);
    face(out, 'limestone', f, L / 2 + r, L, bottom, top, 0, C.pale);
    openBay(out, f, L / 2, 2 * r, bottom + 0.67, top, level, false);
    face(out, 'trim', f, L / 2 - r, L / 2 + r, bottom, bottom + 0.67, 0, C.stone);
    if (level >= 2) {
      for (const v of [L * 0.16, L * 0.84]) {
        column(
          out,
          xz(f.P(v, 0, 0.082)),
          bottom + 0.7,
          top - 0.51,
          0.245,
          level === 2 ? 5 : 8,
          C.stone,
        );
      }
    }
  }
  fbox(
    out,
    'limestone',
    F,
    u - half - 0.26,
    u + half + 0.26,
    top - 0.05,
    top + 0.43,
    d - depth - 0.21,
    d + depth + 0.21,
    C.cream,
    { bottom: true },
  );
  if (level >= 2) {
    const center = xz(P(u, 0, d));
    profile(
      out,
      'bell',
      center,
      [
        [bottom + 2.12, 1.22],
        [bottom + 2.32, 1.12],
        [bottom + 2.68, 0.71],
        [bottom + 4.45, 0.62],
        [bottom + 4.77, 0.16],
      ],
      level === 2 ? 8 : 14,
      C.bronze,
    );
    beam(
      out,
      'bell',
      P(u - half + 0.44, bottom + 4.79, d),
      P(u + half - 0.44, bottom + 4.79, d),
      0.27,
      0.29,
      C.black,
    );
  }
}

function carillon(out, b, level) {
  const { u, d, center } = b,
    half = b.half;
  extrude(out, 'limestone', b.ring, churchEave - 0.26, 31.42, C.pale);
  if (level >= 2) {
    const front = faces(b.ring).find((f) => f.normal[0] < -0.97 && f.length > 6);
    if (front) {
      const x = front.length / 2,
        p = front.P;
      const n = level === 3 ? 24 : 12;
      for (let i = 0; i < n; i++) {
        const a = (i * 2 * Math.PI) / n,
          z = ((i + 1) * 2 * Math.PI) / n;
        const at = (t, r, depth) => p(x + r * Math.cos(t), 28.13 + r * Math.sin(t), depth);
        tri(out, 'limestone', p(x, 28.13, 0.051), at(a, 1.53, 0.051), at(z, 1.53, 0.051), C.stone);
        quad4(
          out,
          'trim',
          at(a, 1.53, 0.057),
          at(a, 1.7, 0.13),
          at(z, 1.7, 0.13),
          at(z, 1.53, 0.057),
          C.cream,
        );
      }
      beam(out, 'bell', p(x, 28.13, 0.082), p(x + 0.8, 27.72, 0.082), 0.065, 0.041, C.black);
      beam(out, 'bell', p(x, 28.13, 0.085), p(x - 0.15, 29.15, 0.085), 0.073, 0.041, C.black);
    }
  }
  towerStage(out, u, d, half - 0.22, 4.95, 31.42, 43.31, level);
  towerStage(out, u, d, half - 0.46, 4.58, 43.67, 52.66, level);
  const roof = [
    [52.63, half - 0.38],
    [53.22, half - 0.32],
    [54.33, half * 0.69],
    [56.1, half * 0.58],
    [57.18, half * 0.45],
    [58.52, half * 0.32],
    [59.1, 0.99],
    [60.55, 0.22],
  ];
  profile(
    out,
    'limestone',
    center,
    level <= 1 ? roof.filter((_, i) => i % 2 === 0 || i === roof.length - 1) : roof,
    [6, 7, 16, 20][level],
    C.pale,
  );
  if (level >= 2) {
    for (const sign of [-1, 1]) {
      for (const depth of [-1, 1]) {
        profile(
          out,
          'trim',
          xz(P(u + sign * (half - 0.6), 0, d + depth * 3.8)),
          [
            [52.6, 0.33],
            [54.09, 0.26],
            [54.49, 0.43],
            [54.86, 0.27],
            [55.21, 0.1],
          ],
          level === 1 ? 4 : 8,
          C.stone,
        );
      }
    }
    const f = facade(xz(P(u, 0, d + half * 0.6)), F.along);
    opening(out, f, 0, 54.09, 1.61, 2.42, {
      head: 'round',
      d: 0.045,
      glassSlot: 'window',
      glass: C.dark,
      frameSlot: 'trim',
      frame: C.pale,
      frameWidth: level >= 2 ? 0.13 : 0,
      frameDepth: 0.089,
    });
  }
  const h = 60.42;
  profile(
    out,
    'bell',
    center,
    [
      [h, 0.23],
      [h + 0.61, 0.14],
      [h + 0.83, 0.28],
      [h + 1.04, 0.17],
      [h + 2.13, 0.081],
    ],
    level >= 2 ? 8 : 4,
    C.bronze,
  );
  beam(out, 'bell', P(u - 0.49, h + 1.78, d), P(u + 0.49, h + 1.78, d), 0.092, 0.098, C.bronze);
}

function basilicaFront(out, level) {
  const start = -16.31,
    end = 16.6;
  const archCenters = [-7.26, 0, 7.26];
  const floorTop = floor + 8.55;
  let edge = start;
  for (const u of archCenters) {
    const width = u === 0 ? 4.29 : 3.42;
    face(out, 'limestone', F, edge, u - width / 2, floor, floorTop, 0, C.pale);
    openBay(out, F, u, width, floor, floorTop, level, true);
    edge = u + width / 2;
    if (level >= 1) {
      for (const sign of [-1, 1]) {
        column(
          out,
          xz(P(u + sign * (width / 2 + 0.47), 0, 0.64)),
          floor,
          floorTop - 0.16,
          0.343,
          level === 1 ? 5 : 10,
          C.cream,
        );
      }
    }
  }
  face(out, 'limestone', F, edge, end, floor, floorTop, 0, C.pale);
  fbox(out, 'trim', F, start, end, floorTop - 0.327, floorTop + 0.49, -0.13, 0.98, C.stone, {
    bottom: true,
  });
  face(out, 'limestone', F, start, end, floorTop + 0.45, churchEave, 0, C.pale);
  if (level >= 1) {
    fbox(out, 'trim', F, start, end, 10.86, 11.22, -0.18, 0.53, C.stone);
    for (const u of [-10.13, -5.38, 0, 5.38, 10.13]) {
      sash(out, F, u, 12.18, 2.19, 7.76, level, 0.059, true);
      if (level >= 2) {
        fbox(out, 'trim', F, u - 1.56, u + 1.56, 20.77, 21.06, 0.012, 0.29, C.cream);
        fbox(out, 'trim', F, u - 1.31, u + 1.31, 11.67, 11.93, 0.017, 0.38, C.stoneShade);
        for (const s of [-1, 1]) {
          column(
            out,
            xz(P(u + s * 1.36, 0, 0.28)),
            11.18,
            23.52,
            0.199,
            level === 2 ? 5 : 8,
            C.stone,
          );
        }
      }
    }
  }
  const y = churchEave + 0.13,
    r = 13.42;
  fbox(out, 'trim', F, -r, r, y - 0.6, y + 0.13, -0.4, 0.58, C.cream);
  tri(out, 'limestone', P(-r, y, 0.14), P(r, y, 0.14), P(0, y + 4.27, 0.14), C.pale);
  for (const side of [-1, 1]) {
    beam(
      out,
      'trim',
      P(0, y + 4.3, 0.28),
      P(side * (r + 0.45), y + 0.041, 0.28),
      0.32,
      0.31,
      C.stone,
    );
  }
  if (level >= 1) {
    profile(
      out,
      'trim',
      xz(P(0, 0, 0.24)),
      [
        [y + 4.3, 0.56],
        [y + 4.71, 0.45],
        [y + 5.08, 0.3],
        [y + 5.53, 0.054],
      ],
      8,
      C.stone,
    );
  }
}

function basilica(out, level) {
  const mass = (ring, low, high, tint, roofTint) => {
    for (const f of faces(ring)) {
      if (f.normal[0] < -0.96 && f.origin[0] < -45.4) continue;
      face(out, 'limestone', f, 0, f.length, low, high, 0, tint);
    }
    if (
      !out.addCap(
        'roof',
        'palette:#ffffff',
        ring,
        [],
        () => high,
        [0, 1, 0],
        (p) => p,
        roofTint,
      )
    ) {
      throw new Error('Could not triangulate the basilica roof');
    }
  };
  mass(site.church, base, churchEave - 6.04, C.stone, C.roof);
  mass(site.nave, churchEave - 6.05, churchEave, C.pale, C.oldRoof);
  for (const f of faces(site.church)) {
    if (f.normal[0] < -0.963 || f.length < 3.2) continue;
    face(
      out,
      'trim',
      f,
      0.025,
      f.length - 0.025,
      churchEave - 6.6,
      churchEave - 5.91,
      0.075,
      C.cream,
    );
    if (level === 0) continue;
    const n = Math.max(1, Math.round(f.length / 5.4));
    for (let i = 0; i < n; i++)
      sash(
        out,
        f,
        ((i + 0.5) * f.length) / n,
        churchEave - 11.88,
        1.29,
        3.31,
        level,
        0.05,
        i % 2 === 0,
      );
  }
  const frontP = site.church.filter((p) => p[0] < -45.5);
  for (const f of faces(site.nave)) {
    if (
      f.length < 2.8 ||
      (f.normal[0] < -0.96 &&
        frontP.some((p) => Math.hypot(...p.map((v, i) => v - f.origin[i])) < 0.3))
    )
      continue;
    face(
      out,
      'trim',
      f,
      0.04,
      f.length - 0.04,
      churchEave - 0.72,
      churchEave + 0.045,
      0.089,
      C.cream,
    );
    if (level >= 1)
      sash(
        out,
        f,
        f.length / 2,
        churchEave - 4.9,
        Math.min(f.length * 0.41, 1.44),
        2.75,
        level,
        0.046,
        true,
      );
  }
  // The front slab begins behind the open portico and takes over its silhouette above the doors.
  fbox(out, 'limestone', F, -25.9, -16.3, base, churchEave - 0.03, -2.17, 0.13, C.pale);
  fbox(out, 'limestone', F, 16.59, 25.9, base, churchEave - 0.03, -2.17, 0.13, C.pale);
  if (level >= 2) {
    for (const u of [-20.87, 21.46]) {
      sash(out, F, u, floor + 1.06, 2.15, 6.21, level, 0.176, true);
      sash(out, F, u, 13.12, 1.95, 6.32, level, 0.176, true);
      for (const sign of [-1, 1]) {
        fbox(
          out,
          'trim',
          F,
          u + sign * 3.36 - 0.2,
          u + sign * 3.36 + 0.2,
          floor,
          21.11,
          0.13,
          0.39,
          C.stone,
        );
      }
    }
  }
  face(out, 'limestone', F, -16.31, 16.6, base, floor, 0, C.stone);
  basilicaFront(out, level);
  for (const b of site.bellPositions) carillon(out, b, level);
}

function greatDome(out, level) {
  const D = site.dome,
    { center, r, spring, rise, top } = D;
  extrude(out, 'limestone', D.ring, churchEave - 0.03, spring - 0.42, C.pale);
  for (const f of faces(D.ring)) {
    if (level >= 1) {
      sash(
        out,
        f,
        f.length / 2,
        D.base + 3.4,
        f.length * 0.45,
        5.61,
        level === 1 ? 0 : level,
        0.045,
        true,
      );
      if (level >= 2) {
        for (const u of [0.4, f.length - 0.4]) {
          column(
            out,
            xz(f.P(u, 0, 0.22)),
            D.base + 1.1,
            spring - 0.48,
            0.286,
            level === 2 ? 5 : 9,
            C.stone,
          );
        }
      }
    }
  }
  const n = [8, 12, 20, 42][level];
  profile(
    out,
    'trim',
    center,
    [
      [spring - 0.86, r * 0.96],
      [spring - 0.43, r * 1.01],
      [spring, r],
    ],
    n,
    C.stone,
  );
  const curve = [
    [0, 1],
    [0.11, 0.988],
    [0.25, 0.96],
    [0.43, 0.891],
    [0.61, 0.767],
    [0.8, 0.569],
    [0.944, 0.341],
    [1, 0.235],
  ];
  const rings = (
    level <= 1 ? curve.filter((_, i) => i % 2 === 0 || i === curve.length - 1) : curve
  ).map(([h, a]) => [spring + h * rise, r * a]);
  profile(out, 'roof', center, rings, n, C.oldRoof);
  if (level >= 2) {
    for (let i = 0; i < 8; i++) {
      const a = (i * 2 * Math.PI) / 8,
        b = ((i + 0.5) * 2 * Math.PI) / 8;
      const step = ([y, r]) => [
        center[0] + (r + 0.042) * Math.cos(a),
        y,
        center[1] + (r + 0.042) * Math.sin(a),
      ];
      for (let j = 1; j < rings.length; j++) {
        const p = step(rings[j - 1]),
          q = step(rings[j]);
        const shift = (v, s) => [v[0] - Math.sin(a) * s, v[1], v[2] + Math.cos(a) * s];
        quad4(
          out,
          'trim',
          shift(p, 0.07),
          shift(p, -0.07),
          shift(q, -0.07),
          shift(q, 0.07),
          C.pale,
        );
      }
      const f = facade(
        [center[0] + r * 0.898 * Math.cos(b), center[1] + r * 0.898 * Math.sin(b)],
        [Math.sin(b), -Math.cos(b)],
      );
      opening(out, f, 0, spring + 0.41 * rise, 1.08, 1.36, {
        head: 'round',
        glassSlot: 'window',
        glass: C.dark,
        d: 0.033,
        frameSlot: 'trim',
        frame: C.stone,
        frameWidth: level === 3 ? 0.1 : 0,
        frameDepth: 0.089,
      });
    }
  }
  const y = spring + rise;
  profile(
    out,
    'trim',
    center,
    [
      [y - 0.09, 2.03],
      [y + 0.23, 2.22],
      [y + 1.18, 1.95],
    ],
    n,
    C.pale,
  );
  profile(
    out,
    'limestone',
    center,
    [
      [y + 0.97, 1.46],
      [y + 6.44, 1.43],
    ],
    level === 0 ? 6 : 10,
    C.stone,
  );
  if (level >= 2) {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      column(
        out,
        [center[0] + 1.47 * Math.cos(a), center[1] + 1.47 * Math.sin(a)],
        y + 1.16,
        y + 6.37,
        0.17,
        level === 2 ? 5 : 8,
        C.pale,
      );
    }
  }
  profile(
    out,
    'trim',
    center,
    [
      [y + 6.33, 1.75],
      [y + 6.57, 1.78],
      [y + 6.94, 1.44],
      [y + 8.17, 0.57],
      [top - 0.9, 0.25],
    ],
    level === 0 ? 6 : 12,
    C.stone,
  );
  profile(
    out,
    'bell',
    center,
    [
      [top - 1.06, 0.28],
      [top - 0.7, 0.47],
      [top - 0.43, 0.32],
      [top - 0.15, 0.09],
    ],
    level >= 2 ? 8 : 4,
    C.bronze,
  );
  beam(out, 'bell', yAt(center, top - 0.56), yAt(center, top + 0.52), 0.11, 0.11, C.bronze);
  beam(
    out,
    'bell',
    yAt([center[0] - 0.39, center[1]], top + 0.19),
    yAt([center[0] + 0.39, center[1]], top + 0.19),
    0.098,
    0.094,
    C.bronze,
  );
}

function approach(out, level) {
  const { width, depth, base: y, top } = site.frontSteps;
  const count = [1, 3, 10, 12][level],
    sides = [6, 8, 18, 24][level];
  for (let i = 0; i < count; i++) {
    const t = i / count,
      reach = depth * (1 - t * 0.86),
      half = (width / 2) * (1 - t * 0.18);
    const ring = Array.from({ length: sides + 1 }, (_, i) => {
      const a = (Math.PI * i) / sides;
      return xz(P(Math.cos(a) * half, 0, Math.sin(a) * reach));
    });
    extrude(out, 'paving', ring, y - 0.63, y + ((top - y) * (i + 1)) / count, C.base, {
      topColor: i % 3 ? C.stone : C.pale,
    });
  }
}

function build(builder, level) {
  const out = withFootprintCaps(builder);
  roofWalls(out, level);
  for (const r of site.royal) royalPavilion(out, r, level);
  basilica(out, level);
  greatDome(out, level);
  approach(out, level);
}

export const buildSkyline = outward(function buildSkyline(builder) {
  const out = withFootprintCaps(builder);
  roofWalls(out, 0);
  for (const r of site.royal) royalPavilion(out, r, 0);
  extrude(out, 'limestone', site.church, base, churchEave - 6.04, C.stone);
  extrude(out, 'limestone', site.nave, churchEave - 6.05, churchEave, C.pale);
  face(out, 'limestone', F, -16.45, 16.45, floor, churchEave, 0.073, C.pale);
  for (const u of [-7.26, 0, 7.26])
    face(out, 'window', F, u - 1.56, u + 1.56, floor, floor + 6.9, 0.108, C.dark);
  tri(
    out,
    'limestone',
    P(-13.42, churchEave, 0.11),
    P(13.42, churchEave, 0.11),
    P(0, churchEave + 4.4, 0.11),
    C.pale,
  );
  for (const { u, d, center, half, ring } of site.bellPositions) {
    extrude(out, 'limestone', ring, churchEave - 0.1, 31.42, C.pale);
    for (const [low, high, w] of [
      [31.42, 43.63, half - 0.14],
      [43.63, 52.8, half - 0.44],
    ]) {
      fbox(out, 'limestone', F, u - w, u + w, low, high, d - w, d + w, C.pale);
      face(
        out,
        'window',
        F,
        u - w * 0.47,
        u + w * 0.47,
        low + 1.07,
        high - 1.64,
        d + w + 0.035,
        C.dark,
      );
    }
    profile(
      out,
      'limestone',
      center,
      [
        [52.74, half - 0.38],
        [54.34, half * 0.69],
        [57.24, half * 0.45],
        [60.57, 0.23],
      ],
      6,
      C.pale,
    );
    profile(
      out,
      'bell',
      center,
      [
        [60.48, 0.22],
        [61.35, 0.27],
        [62.55, 0.07],
      ],
      4,
      C.bronze,
    );
  }
  const { center, r, ring, spring, rise, top } = site.dome;
  extrude(out, 'limestone', ring, churchEave - 0.03, spring, C.pale, { top: false });
  profile(
    out,
    'roof',
    center,
    [
      [spring, r],
      [spring + rise * 0.31, r * 0.94],
      [spring + rise * 0.67, r * 0.71],
      [spring + rise, r * 0.235],
    ],
    8,
    C.oldRoof,
  );
  profile(
    out,
    'trim',
    center,
    [
      [spring + rise, 1.64],
      [top - 3.58, 1.5],
      [top - 1.2, 0.46],
      [top + 0.52, 0.092],
    ],
    5,
    C.stone,
  );
  approach(out, 0);
}, { grade: -12, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -12, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -12 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -12 });
export const buildMaster = buildCloseup;
