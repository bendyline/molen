import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.91 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  oak: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.58, metallic: 0.2 },
};

const { along, across } = site.axes;
const xy = ([u, v]) => [u * along[0] + v * across[0], u * along[1] + v * across[1]];
const center = (p) => xy(p.center);
const W = (u, v, y) => {
  const [x, z] = xy([u, v]);
  return [x, y, z];
};
const ash = rgb('aba89a'),
  pale = rgb('c5bfab'),
  edge = rgb('bcb7a7'),
  dark = rgb('302f2a');
const brown = rgb('5b5144'),
  black = rgb('313638'),
  gold = rgb('d7ad53'),
  cream = rgb('d8caa4');
const stoneTints = [
  'a9a69c',
  'b5b0a3',
  'a7a498',
  'b1ad9e',
  'b2aea5',
  'ada89c',
  'a5a299',
  'b8b3a7',
].map(rgb);
const roofTints = ['4c5157', '474d53', '555961', '454a51'].map(rgb);
const rot = Math.atan2(along[1], along[0]);
const steps = (tier, values) => values[tier];
const rect = (u, v) =>
  [
    [-u, -v],
    [-u, v],
    [u, v],
    [u, -v],
  ].map(xy);
const lower = rect(4.595, 4.2);
const top = rect(4.055, 3.66);

function panel(out, slot, F, a, b, y0, y1, color, d = 0) {
  if (a >= b || y0 >= y1) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}

function courses(out, F, l, r, y0, y1, tier, seed) {
  if (tier < 2 || r - l < 0.55 || y1 - y0 < 0.55) return;
  const h = steps(tier, [1, 1, 0.81, 0.43]),
    len = steps(tier, [1, 1, 1.32, 0.95]);
  const count = Math.ceil((y1 - y0) / h);
  for (let row = 0; row < count; row++) {
    const lo = y0 + ((y1 - y0) * row) / count,
      hi = y0 + ((y1 - y0) * (row + 1)) / count;
    for (let i = 0, x = l - (row % 2) * len * 0.48; x < r; x += len, i++) {
      const a = Math.max(l, x) + 0.007,
        b = Math.min(r, x + len) - 0.014;
      panel(
        out,
        'stone',
        F,
        a,
        b,
        lo + 0.012,
        hi - 0.021,
        stoneTints[(row * 3 + i * 7 + seed) % stoneTints.length],
        0.008 + (i % 3) * 0.002,
      );
    }
  }
}

function opening(out, F, lo, hi, mid, bottom, width, jamb, rise, tier, kind, seed) {
  const half = width * 0.5,
    spring = bottom + jamb;
  const detail = steps(tier, [1, 2, 5, 7]);
  const curve = pointedArch(half, rise, detail);
  const left = mid - half,
    right = mid + half;
  panel(out, 'stone', F, 0, left, lo, hi, ash);
  panel(out, 'stone', F, right, F.length, lo, hi, ash);
  panel(out, 'stone', F, left, right, lo, bottom, ash);
  courses(out, F, 0, left, lo, hi, tier, seed);
  courses(out, F, right, F.length, lo, hi, tier, seed + 3);
  const fill = kind === 'door' ? brown : dark;
  const recess = tier === 0 ? -0.025 : kind === 'door' ? -0.65 : -0.29;
  const frame = kind === 'bells' ? 0.31 : kind === 'door' ? 0.3 : 0.2;
  const outer = pointedArch(half + frame, rise + frame, detail);
  panel(out, kind === 'door' ? 'oak' : 'iron', F, left, right, bottom, spring, fill, recess);
  for (let i = 0; i < curve.length - 1; i++) {
    const [a, y] = curve[i],
      [b, z] = curve[i + 1];
    quad4(
      out,
      'stone',
      F.P(mid + a, spring + y),
      F.P(mid + b, spring + z),
      F.P(mid + b, hi),
      F.P(mid + a, hi),
      ash,
    );
    tri(
      out,
      kind === 'door' ? 'oak' : 'iron',
      F.P(mid, spring, recess),
      F.P(mid + b, spring + z, recess),
      F.P(mid + a, spring + y, recess),
      fill,
    );
    if (tier === 0) continue;
    const [c, v] = outer[i],
      [d, w] = outer[i + 1];
    quad4(
      out,
      'trim',
      F.P(mid + a, spring + y, 0.06),
      F.P(mid + b, spring + z, 0.06),
      F.P(mid + d, spring + w, 0.08),
      F.P(mid + c, spring + v, 0.08),
      i % 2 ? pale : edge,
    );
    quad4(
      out,
      'trim',
      F.P(mid + b, spring + z, recess),
      F.P(mid + b, spring + z, 0.06),
      F.P(mid + a, spring + y, 0.06),
      F.P(mid + a, spring + y, recess),
      edge,
    );
    if (tier < 2) continue;
    const [ma, my] = outer[i],
      [mb, mz] = outer[i + 1];
    const crest = kind === 'bells' ? 1.34 : 1.29;
    quad4(
      out,
      'trim',
      F.P(mid + ma, spring + my, 0.105),
      F.P(mid + mb, spring + mz, 0.105),
      F.P(mid + mb * crest, spring + mz + 0.145, 0.034),
      F.P(mid + ma * crest, spring + my + 0.145, 0.034),
      pale,
    );
  }
  if (tier > 0) {
    fbox(out, 'trim', F, left - frame, left, bottom, spring, recess, 0.061, pale);
    fbox(out, 'trim', F, right, right + frame, bottom, spring, recess, 0.061, pale);
    fbox(out, 'trim', F, left - 0.16, right + 0.16, bottom - 0.14, bottom, recess, 0.16, edge);
  }
  if (kind === 'door') {
    if (tier === 0) return;
    const w = width * 0.26;
    fbox(
      out,
      'oak',
      F,
      mid - w,
      mid + w,
      bottom,
      bottom + 2.15,
      recess - 0.05,
      recess + 0.044,
      brown,
    );
    fbox(
      out,
      'iron',
      F,
      mid - 0.028,
      mid + 0.028,
      bottom,
      bottom + 2.15,
      recess + 0.036,
      recess + 0.06,
      black,
    );
    for (const dx of [-0.16, 0.16])
      fbox(
        out,
        'gold',
        F,
        mid + dx - 0.024,
        mid + dx + 0.024,
        bottom + 0.94,
        bottom + 1.04,
        recess + 0.04,
        recess + 0.081,
        gold,
      );
  } else if (kind === 'bells' && tier > 0) {
    const step = steps(tier, [1, 1.08, 0.59, 0.5]);
    for (let y = bottom + 0.22; y < spring - 0.18; y += step) {
      fbox(
        out,
        'oak',
        F,
        left + 0.08,
        right - 0.08,
        y,
        y + 0.15,
        recess - 0.02,
        recess + 0.12,
        brown,
      );
    }
  } else if (kind === 'tracery' && tier > 1) {
    for (const dx of [-width * 0.28, 0, width * 0.28])
      fbox(
        out,
        'trim',
        F,
        mid + dx - 0.045,
        mid + dx + 0.045,
        bottom,
        spring + 0.26,
        recess - 0.01,
        recess + 0.047,
        edge,
      );
    fbox(
      out,
      'trim',
      F,
      left + 0.04,
      right - 0.04,
      bottom + (spring - bottom) * 0.59,
      bottom + (spring - bottom) * 0.59 + 0.1,
      recess - 0.01,
      recess + 0.048,
      edge,
    );
  }
}

function shaft(out, ring, y0, y1, tier, isUpper) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]),
      c = F.length / 2;
    if (isUpper) {
      opening(out, F, y0, 34.12, c, 27.15, 1.49, 3.96, 1.21, tier, 'tracery', i);
      opening(out, F, 34.12, y1, c, 35.6, 2.65, 9.3, 1.8, tier, 'bells', i + 6);
      clock(out, F, c, 45.09, tier);
    } else {
      const portal = i === 1;
      if (portal) opening(out, F, y0, 8.8, c, 0.15, 2.82, 4.4, 1.72, tier, 'door', i);
      else {
        panel(out, 'stone', F, 0, F.length, y0, 8.8, ash);
        courses(out, F, 0, F.length, y0, 8.8, tier, i);
      }
      opening(out, F, 8.8, 18.15, c, 10.35, 2.65, 5.01, 1.31, tier, 'tracery', i + 4);
      opening(out, F, 18.15, y1, c, 18.54, 4.72, 3.81, 2.09, tier, 'tracery', i + 9);
      if (tier > 0) fbox(out, 'trim', F, 0, F.length, 8.45, 8.72, -0.04, 0.15, edge);
    }
  }
}

function clock(out, F, c, h, tier) {
  const n = steps(tier, [10, 10, 24, 36]);
  const disc = (slot, r, d, color) => {
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2,
        b = ((j + 1) / n) * Math.PI * 2;
      tri(
        out,
        slot,
        F.P(c, h, d),
        F.P(c + Math.cos(a) * r, h + Math.sin(a) * r, d),
        F.P(c + Math.cos(b) * r, h + Math.sin(b) * r, d),
        color,
      );
    }
  };
  const r = 0.81;
  disc('iron', r + 0.125, 0.081, black);
  disc('gold', r, 0.097, gold);
  disc('trim', r - 0.088, 0.11, cream);
  if (tier === 0) return;
  for (let j = 0; j < 12; j += tier === 1 ? 3 : 1) {
    const a = (j * Math.PI) / 6,
      x = c + Math.cos(a) * 0.58,
      y = h + Math.sin(a) * 0.58;
    panel(out, 'iron', F, x - 0.032, x + 0.032, y - 0.047, y + 0.047, black, 0.126);
  }
  tri(
    out,
    'gold',
    F.P(c - 0.055, h, 0.132),
    F.P(c + 0.37, h + 0.24, 0.132),
    F.P(c + 0.025, h + 0.065, 0.132),
    gold,
  );
  tri(
    out,
    'gold',
    F.P(c + 0.037, h - 0.047, 0.132),
    F.P(c - 0.16, h + 0.47, 0.132),
    F.P(c - 0.037, h + 0.042, 0.132),
    gold,
  );
}

function profileRing(ring, s) {
  return ring.map(([x, z]) => [x * s, z * s]);
}
function solid(out, slot, ring, y0, y1, color) {
  extrude(out, slot, ring, y0, y1, color, { top: false });
  fan(
    out,
    slot,
    outwardRing(ring).map(([x, z]) => [x, y1, z]),
    color,
  );
}
function ledge(out, ring, y, width, span) {
  solid(out, 'trim', profileRing(ring, width), y, y + span, edge);
}

function lowerTurret(out, turret, tier, index) {
  const footprint = turret.ring.map(xy),
    p = center(turret),
    n = steps(tier, [6, 6, 12, 16]);
  solid(out, 'stone', footprint, -0.52, 25.32, ash);
  const ring = outwardRing(footprint);
  ring.forEach((point, i) => {
    const F = wallFace(point, ring[(i + 1) % ring.length]);
    courses(out, F, 0, F.length, 0.11, 23.38, tier, index * 5 + i);
  });
  for (const y of [5.35, 8.5, 17.84, 22.39, 24.22]) {
    if (tier < 2 && y !== 24.22) continue;
    lathe(
      out,
      'trim',
      p,
      [
        [y, 1.48, 1.49],
        [y + 0.19, 1.56, 1.57],
        [y + 0.34, 1.5, 1.5],
      ],
      n,
      edge,
      { rotation: rot },
    );
  }
  const crown = [
    [24.6, 1.34, 1.34],
    [25.2, 1.63, 1.63],
    [26.72, 1.63, 1.63],
    [26.95, 1.42, 1.42],
  ];
  if (tier <= 1) lathe(out, 'trim', p, crown, n, pale);
  else {
    lathe(out, 'trim', p, crown.slice(0, 2), n, pale);
    lathe(
      out,
      'trim',
      p,
      [
        [26.42, 1.69, 1.69],
        [26.86, 1.54, 1.54],
        [27.02, 1.43, 1.43],
      ],
      n,
      pale,
    );
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2,
        mid = [p[0] + 1.598 * Math.cos(a), p[1] + 1.598 * Math.sin(a)];
      const F = facade(mid, [Math.sin(a), -Math.cos(a)]);
      fbox(out, 'trim', F, -0.17, 0.17, 25.19, 26.5, -0.27, 0.075, pale);
    }
    lathe(
      out,
      'iron',
      p,
      [
        [25.18, 1.51, 1.51],
        [26.49, 1.51, 1.51],
      ],
      n,
      dark,
      { capTop: false },
    );
  }
  lathe(
    out,
    'trim',
    p,
    [
      [26.86, 1.43, 1.43],
      [29.82, 0.87, 0.87],
      [33.95, 0.28, 0.28],
      [34.85, 0.05, 0.05],
    ],
    n,
    pale,
  );
  if (tier < 2) return;
  for (let i = 0; i < 5; i++) {
    const y = 27.68 + i * 1.32,
      r = 1.34 - i * 0.225;
    for (let j = 0; j < 6; j++) {
      const a = rot + (j * Math.PI) / 3,
        dx = Math.cos(a),
        dz = Math.sin(a);
      const F = facade([p[0] + r * dx, p[1] + r * dz], [dz, -dx]);
      tri(out, 'trim', F.P(-0.12, y, -0.015), F.P(0.15, y, 0.15), F.P(0, y + 0.34, -0.13), edge);
      if (tier === 3)
        tri(out, 'trim', F.P(0.15, y, 0.15), F.P(-0.12, y, -0.015), F.P(0, y - 0.17, -0.05), pale);
    }
  }
}

function annex(out, tier) {
  const parts = site.annex;
  solid(out, 'stone', parts[0].ring.map(xy), -0.48, 8.02, ash);
  for (const [i, y0, y1] of [
    [1, 7.91, 25.15],
    [2, 24.99, 33.98],
  ]) {
    const r = outwardRing(parts[i].ring.map(xy));
    for (let side = 0; side < r.length; side++) {
      const F = wallFace(r[side], r[(side + 1) % r.length]);
      if (tier > 1 && side % 3 === 1) {
        const c = F.length / 2;
        opening(out, F, y0, y1, c, y1 - 4.6, 0.39, 1.24, 0.48, tier, 'tracery', i + side);
      } else panel(out, 'stone', F, 0, F.length, y0, y1, ash);
    }
  }
  const p = center(parts[2]),
    n = steps(tier, [6, 8, 10, 14]);
  lathe(
    out,
    'trim',
    p,
    [
      [33.45, 1.26, 1.26],
      [33.74, 1.44, 1.44],
      [34.01, 1.37, 1.37],
    ],
    n,
    pale,
    { rotation: rot },
  );
  lathe(
    out,
    'slate',
    p,
    [
      [33.98, 1.37, 1.37],
      [34.72, 1.05, 1.05],
      [35.95, 0.67, 0.67],
      [37.62, 0.11, 0.11],
    ],
    n,
    roofTints[0],
    { rotation: rot },
  );
}

function crown(out, tier) {
  const n = steps(tier, [6, 8, 10, 14]);
  const profile = [
    [50.72, 0.72, 0.72],
    [51.08, 1.04, 1.04],
    [52.47, 1.04, 1.04],
    [52.76, 0.92, 0.92],
  ];
  for (const corner of site.upperTurrets) {
    const p = center(corner);
    lathe(out, 'trim', p, profile, n, edge, { rotation: rot });
    lathe(
      out,
      'slate',
      p,
      [
        [52.73, 1.03, 1.03],
        [53.45, 0.83, 0.83],
        [56.48, 0.12, 0.12],
        [56.78, 0.048, 0.048],
      ],
      n,
      roofTints[1],
      { rotation: rot },
    );
    lathe(
      out,
      'gold',
      p,
      [
        [56.71, 0.052, 0.052],
        [56.95, 0.085, 0.085],
        [57.21, 0.025, 0.025],
      ],
      4,
      gold,
    );
  }
  lathe(
    out,
    'slate',
    [0, 0],
    [
      [50.97, 3.37, 3.17],
      [52.85, 2.76, 2.73],
      [54.51, 2.2, 2.2],
    ],
    8,
    roofTints[0],
    { rotation: rot },
  );
  lathe(
    out,
    'oak',
    [0, 0],
    [
      [54.42, 2.08, 2.08],
      [54.92, 2.11, 2.11],
    ],
    8,
    brown,
    { rotation: rot },
  );
  const facets = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return xy([1.74 * Math.cos(a), 1.74 * Math.sin(a)]);
  });
  for (let i = 0; i < facets.length; i++) {
    const F = wallFace(facets[(i + 1) % facets.length], facets[i]),
      c = F.length / 2;
    fbox(out, 'oak', F, 0.02, 0.21, 54.86, 60.24, -0.27, 0.02, brown);
    panel(out, 'oak', F, 0, F.length, 54.88, 55.28, brown, 0.02);
    if (tier > 0) {
      const arc = pointedArch(c - 0.2, 0.64, steps(tier, [1, 2, 4, 6]));
      for (let j = 0; j < arc.length - 1; j++) {
        const [a, y] = arc[j],
          [b, z] = arc[j + 1];
        quad4(
          out,
          'oak',
          F.P(c + a, 58.23 + y, 0.016),
          F.P(c + b, 58.23 + z, 0.016),
          F.P(c + b, 59.25, 0.016),
          F.P(c + a, 59.25, 0.016),
          brown,
        );
      }
      fbox(out, 'oak', F, 0.14, F.length - 0.08, 59.1, 59.72, -0.12, 0.06, brown);
      if (tier > 1) fbox(out, 'oak', F, 0.18, F.length - 0.11, 55.36, 55.47, -0.06, 0.037, brown);
    }
  }
  lathe(
    out,
    'gold',
    [0, 0],
    [
      [55.41, 0.68, 0.68],
      [55.55, 0.78, 0.78],
      [55.91, 0.68, 0.68],
      [56.45, 0.42, 0.42],
      [56.67, 0.27, 0.27],
    ],
    n,
    rgb('77674d'),
    { capBottom: true },
  );
  lathe(
    out,
    'slate',
    [0, 0],
    [
      [59.52, 2.12, 2.12],
      [59.84, 1.93, 1.93],
      [60.91, 1.52, 1.52],
      [63.15, 1.08, 1.08],
      [69.27, 0.072, 0.072],
    ],
    8,
    roofTints[2],
    { rotation: rot },
  );
  lathe(
    out,
    'gold',
    [0, 0],
    [
      [69.24, 0.094, 0.094],
      [69.88, 0.099, 0.099],
      [69.99, 0.19, 0.19],
      [70.28, 0.078, 0.078],
      [71.68, 0.039, 0.039],
    ],
    6,
    gold,
  );
  const M = facade([0, 0], along);
  tri(out, 'gold', W(-0.56, 0, 71.23), W(0.63, 0, 71.35), W(0.38, 0, 71.83), gold);
  tri(out, 'gold', W(-0.56, 0.014, 71.23), W(0.38, 0.014, 71.83), W(0.63, 0.014, 71.35), gold);
  if (tier > 0) {
    fbox(out, 'gold', M, -0.62, 0.62, 71.1, 71.15, -0.025, 0.025, gold);
    fbox(out, 'gold', M, 0.327, 0.45, 71.64, 72, -0.035, 0.045, gold);
    for (const facet of tier > 1 ? facets : []) {
      const p = facet.map((s) => s * 1.065);
      lathe(
        out,
        'slate',
        p,
        [
          [59.44, 0.3, 0.3],
          [59.73, 0.26, 0.26],
          [60.59, 0.02, 0.02],
        ],
        5,
        roofTints[1],
      );
    }
  } else tri(out, 'gold', W(0.32, 0, 71.55), W(0.42, 0, 72), W(0.49, 0, 71.56), gold);
}

function build(out, tier) {
  shaft(out, lower, -0.54, 25.02, tier, false);
  shaft(out, top, 24.99, 50.03, tier, true);
  ledge(out, lower, 24.17, 1.017, 0.21);
  ledge(out, lower, 24.69, 1.028, 0.34);
  ledge(out, top, 49.48, 1.041, 0.34);
  ledge(out, top, 49.86, 1.074, 0.42);
  solid(out, 'slate', profileRing(top, 1.04), 50.24, 50.96, roofTints[0]);
  for (let i = 0; i < site.lowerTurrets.length; i++)
    lowerTurret(out, site.lowerTurrets[i], tier, i);
  if (tier > 0) {
    ledge(out, top, 34.03, 1.012, 0.18);
    for (const [i, p] of top.entries()) {
      const F = wallFace(p, top[(i + 1) % top.length]);
      for (let j = 0; j < 7; j++) {
        const u = ((j + 0.5) * F.length) / 7;
        fbox(out, 'trim', F, u - 0.2, u + 0.2, 49.31, 49.62, -0.03, 0.22, edge);
      }
      for (const u of [0.3, F.length - 0.3])
        fbox(out, 'trim', F, u - 0.1, u + 0.1, 50.37, 51.11, -0.055, 0.14, edge);
    }
  }
  for (const [u, v] of [
    [-3.76, -3.35],
    [3.63, -3.29],
    [3.52, 3.19],
    [-3.77, 3.2],
  ]) {
    const p = xy([u, v]);
    const n = steps(tier, [4, 6, 8, 12]);
    lathe(
      out,
      'stone',
      p,
      [
        [26.01, 0.56, 0.56],
        [49.8, 0.56, 0.56],
      ],
      n,
      edge,
      { capTop: false, rotation: rot },
    );
    if (tier > 1)
      lathe(
        out,
        'trim',
        p,
        [
          [45.55, 0.57, 0.57],
          [45.67, 0.63, 0.63],
          [45.81, 0.57, 0.57],
        ],
        n,
        pale,
        { capTop: false, rotation: rot },
      );
  }
  annex(out, tier);
  crown(out, tier);
}
export function buildSkyline(out) {
  solid(out, 'stone', lower, -0.54, 25, ash);
  solid(out, 'stone', top, 24.95, 50, ash);
  ledge(out, lower, 24.7, 1.04, 0.38);
  ledge(out, top, 49.75, 1.08, 0.51);
  for (const [i, here] of top.entries()) {
    const F = wallFace(here, top[(i + 1) % top.length]),
      c = F.length / 2,
      w = 1.29,
      h = 35.6;
    panel(out, 'iron', F, c - w, c + w, h, 45.2, dark, 0.026);
    tri(out, 'iron', F.P(c - w, 45.2, 0.026), F.P(c + w, 45.2, 0.026), F.P(c, 46.65, 0.026), dark);
    const S = facade(F.origin, F.along);
    panel(out, 'gold', S, c - 0.47, c + 0.47, 44.66, 45.6, gold, 0.062);
  }
  for (const corner of site.lowerTurrets) {
    const p = center(corner);
    lathe(
      out,
      'stone',
      p,
      [
        [-0.54, 1.41, 1.41],
        [24.86, 1.41, 1.41],
      ],
      6,
      ash,
    );
    lathe(
      out,
      'trim',
      p,
      [
        [24.59, 1.56, 1.56],
        [26.83, 1.57, 1.57],
        [34.85, 0, 0],
      ],
      6,
      edge,
    );
  }
  for (const corner of site.upperTurrets) {
    const p = center(corner);
    lathe(
      out,
      'trim',
      p,
      [
        [50.1, 0.92, 0.92],
        [52.35, 0.92, 0.92],
      ],
      5,
      edge,
    );
    lathe(
      out,
      'slate',
      p,
      [
        [52.28, 1.04, 1.04],
        [57.18, 0, 0],
      ],
      5,
      roofTints[0],
    );
  }
  const a = center(site.annex[1]);
  lathe(
    out,
    'stone',
    a,
    [
      [-0.42, 1.43, 1.43],
      [34, 1.43, 1.43],
    ],
    6,
    ash,
  );
  lathe(
    out,
    'slate',
    a,
    [
      [33.83, 1.48, 1.48],
      [37.62, 0, 0],
    ],
    6,
    roofTints[0],
  );
  lathe(
    out,
    'slate',
    [0, 0],
    [
      [50.03, 4, 3.6],
      [52.45, 2.65, 2.65],
      [54.76, 2.13, 2.13],
    ],
    8,
    roofTints[0],
    { rotation: rot + Math.PI / 8 },
  );
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const p = xy([1.54 * Math.cos(angle), 1.54 * Math.sin(angle)]);
    lathe(
      out,
      'oak',
      p,
      [
        [54.66, 0.13, 0.13],
        [59.71, 0.13, 0.13],
      ],
      4,
      brown,
      { capTop: false },
    );
  }
  lathe(
    out,
    'slate',
    [0, 0],
    [
      [59.57, 2.1, 2.1],
      [60.64, 1.49, 1.49],
      [69.45, 0.05, 0.05],
    ],
    8,
    roofTints[2],
    { rotation: rot },
  );
  lathe(
    out,
    'gold',
    [0, 0],
    [
      [69.4, 0.079, 0.079],
      [70.07, 0.17, 0.17],
      [71.62, 0.032, 0.032],
      [72, 0, 0],
    ],
    4,
    gold,
  );
}
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
