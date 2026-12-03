import {
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../mosque-plan.json' with { type: 'json' };

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
};

const [X, Z] = plan.axis;
const map = ([x, z]) => [X[0] * x + Z[0] * z, X[1] * x + Z[1] * z];
const F = facade([0, 0], X);
const [x0, x1, z0, z1] = [-19.685, 19.685, -15.02, 15.02];
const [cx0, cx1, cz0, cz1] = [-2.64, 2.53, -7.12, 3.42];
const floor = 0.54;
const archSpring = 2.39;
const eaves = 4.56;
const wallTop = 4.82;
const roofTop = 4.88;
const lime = rgb('dfd4be');
const bright = rgb('e7dbc1');
const aging = rgb('b9a888');
const brick = rgb('c6b494');
const earthRoof = rgb('b3a588');
const paleRoof = rgb('ccbea1');
const stone = rgb('c5b698');
const shade = rgb('676050');
const cedar = rgb('594737');
const blue = rgb('537485');
const hardware = rgb('4f5149');
const tint = (c, n) => c.map((a) => a * n);
const noise = (i, j) => ((((i * 437 + j * 193 + 71) % 1021) + 1021) % 1021) / 1020;
const base = [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const court = [
  [cx0, cz0],
  [cx1, cz0],
  [cx1, cz1],
  [cx0, cz1],
];
const rotation = Math.atan2(X[1], X[0]);
const box = (out, slot, x, u, z, v, low, high, c, bottom = false) =>
  fbox(out, slot, F, x, u, low, high, z, v, c, { bottom });
const strip = (out, slot, f, a, b, thickness, d, depth, color) => {
  const dn = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const qx = ((a[1] - b[1]) * thickness) / dn;
  const qy = ((b[0] - a[0]) * thickness) / dn;
  const pt = (p, fct, offset) => f.P(p[0] + qx * fct, p[1] + qy * fct, offset);
  const q = [pt(a, -0.5, d), pt(b, -0.5, d), pt(b, 0.5, d), pt(a, 0.5, d)];
  const r = [
    pt(a, -0.5, d - depth),
    pt(b, -0.5, d - depth),
    pt(b, 0.5, d - depth),
    pt(a, 0.5, d - depth),
  ];
  quad4(out, slot, ...q, color);
  if (depth === 0) return;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, slot, q[j], q[i], r[i], r[j], color);
  }
};

// An actual opening through the spandrel, with a shaded stone soffit and continuous jambs.
function arcBay(out, f, from, to, half, sill, spring, rise, head, depth, steps, slot, color) {
  const mid = (from + to) * 0.5;
  const path = pointedArch(half, rise, steps).map(([x, y]) => [mid + x, spring + y]);
  const [l, r] = [mid - half, mid + half];
  fbox(out, slot, f, from, l, sill, head, -depth, 0, color);
  fbox(out, slot, f, r, to, sill, head, -depth, 0, color);
  for (let i = 0; i < path.length - 1; i++) {
    const [u, y] = path[i],
      [v, h] = path[i + 1];
    const a = f.P(u, y, 0),
      b = f.P(v, h, 0),
      c = f.P(v, head, 0),
      d = f.P(u, head, 0);
    const e = f.P(u, y, -depth),
      g = f.P(v, h, -depth),
      k = f.P(v, head, -depth),
      j = f.P(u, head, -depth);
    quad4(out, slot, a, b, c, d, color);
    quad4(out, slot, g, e, j, k, color);
    quad4(out, slot, b, a, e, g, tint(color, 0.89));
  }
}

function lattice(out, f, from, to, config) {
  const count = Math.round((to - from) / 0.7);
  const dx = (to - from) / count;
  const top = wallTop + 0.73;
  fbox(out, 'lime', f, from, to, wallTop - 0.04, wallTop + 0.15, -0.275, 0.035, lime);
  if (!config.lace) {
    fbox(out, 'lime', f, from, to, wallTop + 0.15, top - 0.11, -0.24, 0.005, aging);
    return;
  }
  for (let i = 0; i < count; i++) {
    const a = from + i * dx,
      mid = a + 0.5 * dx;
    const b = a + dx;
    strip(
      out,
      'lime',
      f,
      [a + 0.08, wallTop + 0.18],
      [b - 0.08, wallTop + 0.52],
      0.097,
      0.015,
      config.detail >= 2 ? 0.2 : 0,
      bright,
    );
    strip(
      out,
      'lime',
      f,
      [a + 0.08, wallTop + 0.52],
      [b - 0.08, wallTop + 0.18],
      0.097,
      0.015,
      config.detail >= 2 ? 0.2 : 0,
      bright,
    );
    const pin = [
      [mid - 0.09, wallTop + 0.3],
      [mid + 0.09, wallTop + 0.3],
      [mid + 0.088, top - 0.07],
      [mid, top],
      [mid - 0.088, top - 0.07],
    ];
    fan(
      out,
      'lime',
      pin.map(([u, y]) => f.P(u, y, 0.016)),
      bright,
    );
    if (config.detail < 3) continue;
    fan(
      out,
      'lime',
      pin
        .slice()
        .reverse()
        .map(([u, y]) => f.P(u, y, -0.22)),
      lime,
    );
    for (let j = 0; j < pin.length; j++) {
      const [u, y] = pin[j],
        [v, h] = pin[(j + 1) % pin.length];
      quad4(
        out,
        'lime',
        f.P(v, h, 0.016),
        f.P(u, y, 0.016),
        f.P(u, y, -0.22),
        f.P(v, h, -0.22),
        lime,
      );
    }
  }
}

function decorativeVent(out, f, u, config) {
  const spring = 0.64,
    p = pointedArch(0.56, 0.58, config.arch);
  const path = [[-0.56, 0.23], ...p.map(([a, b]) => [a, spring + b]), [0.56, 0.23]];
  const plate = [
    [-0.56, 0.23],
    [0.56, 0.23],
    ...p
      .slice()
      .reverse()
      .map(([a, b]) => [a, spring + b]),
  ];
  fan(
    out,
    'brick',
    plate.map(([a, b]) => f.P(u + a, b, 0.011)),
    shade,
  );
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = path[i],
      [c, d] = path[i + 1];
    strip(out, 'brick', f, [u + a, b], [u + c, d], 0.118, 0.063, 0.054, tint(brick, 1.02));
  }
  if (config.detail < 2) return;
  for (let j = 0; j < 5; j++) {
    const r = 4 - j;
    for (let i = -r; i <= r; i++) {
      const x = u + i * 0.1075 + (j % 2) * 0.046;
      fbox(
        out,
        'brick',
        f,
        x - 0.034,
        x + 0.035,
        0.3 + j * 0.158,
        0.367 + j * 0.158,
        0.014,
        0.068,
        tint(brick, 0.89 + noise(i, j) * 0.23),
      );
    }
  }
}

function enclosure(out, config) {
  box(out, 'stone', x0, x1, z0, z1, -0.68, floor, stone);
  const edges = base.map((a, i) => wallFace(map(base[(i + 1) % 4]), map(a)));
  for (const [i, f] of edges.entries()) {
    if (i === 2) {
      const entrance = 15.145;
      fbox(out, 'brick', f, 0, entrance - 1.46, floor, eaves, -0.51, 0, brick);
      fbox(out, 'brick', f, entrance + 1.46, f.length, floor, eaves, -0.51, 0, brick);
      arcBay(
        out,
        f,
        entrance - 1.46,
        entrance + 1.46,
        1.06,
        floor,
        2.53,
        1.04,
        eaves,
        0.66,
        config.arch,
        'lime',
        lime,
      );
      fbox(out, 'timber', f, entrance - 0.94, entrance + 0.94, 0.57, 2.55, -1.19, -1.06, blue);
      for (let j = -1; j <= 1; j++)
        fbox(
          out,
          'timber',
          f,
          entrance + j * 0.65 - 0.032,
          entrance + j * 0.65 + 0.039,
          0.62,
          2.51,
          -1.07,
          -1.02,
          tint(blue, 0.74),
        );
      if (config.detail >= 2) {
        for (let j = 0; j < 3; j++)
          fbox(
            out,
            'timber',
            f,
            entrance - 0.94,
            entrance + 0.94,
            0.83 + j * 0.59,
            0.89 + j * 0.59,
            -1.06,
            -1.01,
            blue,
          );
        for (const x of [-0.15, 0.15])
          fbox(
            out,
            'iron',
            f,
            entrance + x - 0.054,
            entrance + x + 0.054,
            1.48,
            1.6,
            -1.02,
            -0.963,
            hardware,
          );
        for (let j = 0; j < 3; j++)
          fbox(
            out,
            'stone',
            f,
            entrance - 1.08,
            entrance + 1.08,
            0.34 + j * 0.062,
            0.405 + j * 0.062,
            -1.03,
            -j * 0.18,
            stone,
          );
      }
    } else {
      fbox(
        out,
        'brick',
        f,
        0,
        f.length,
        floor,
        eaves,
        -0.52,
        0,
        i === 0 ? tint(brick, 0.91) : brick,
      );
    }
    fbox(out, 'lime', f, 0, f.length, eaves - 0.018, wallTop, -0.41, 0.025, lime);
    if (config.detail >= 1) {
      if (i !== 0) lattice(out, f, i === 2 ? 21.3 : 0, i === 2 ? 37.0 : f.length, config);
      for (const u of i === 2
        ? [4.4, 9.17, 19.55, 30.4, 35.27]
        : [f.length * 0.24, f.length * 0.52, f.length * 0.81]) {
        fbox(out, 'lime', f, u - 0.127, u + 0.127, 0.54, eaves - 0.11, -0.06, 0.056, lime);
        if (config.detail >= 2 && i !== 0) decorativeVent(out, f, u + 1.5, config);
      }
      fbox(out, 'lime', f, 0, f.length, 4.42, 4.53, -0.056, 0.053, bright);
      if (config.detail >= 2) {
        const repeat = Math.round(f.length / (config.detail === 3 ? 0.384 : 0.77));
        for (let j = 0; j < repeat; j++) {
          const u = ((j + 0.12) * f.length) / repeat;
          fbox(
            out,
            'brick',
            f,
            u,
            u + 0.245,
            4.19,
            4.39,
            -0.02,
            0.038,
            tint(brick, 0.85 + noise(i, j) * 0.24),
          );
        }
      }
    }
  }
}

function courtAndRoof(out, config) {
  for (const [a, b, c, d] of [
    [x0, x1, z0, cz0],
    [x0, x1, cz1, z1],
    [x0, cx0, cz0, cz1],
    [cx1, x1, cz0, cz1],
  ])
    box(out, 'roof', a, b, c, d, 4.46, roofTop, earthRoof, true);
  const raisedRoof = [
    [x0 + 0.68, cx0 - 0.03, cz0 - 0.9, cz1 + 0.24, 0.155],
    [cx1 + 0.03, x1 - 4.1, cz0 - 0.72, 9.43, 0.1],
    [-5.38, 9.13, cz1 + 0.07, 13.74, 0.2],
  ];
  for (const [a, b, c, d, h] of raisedRoof) {
    box(out, 'roof', a, b, c, d, roofTop - 0.02, roofTop + h, paleRoof);
    if (config.detail >= 2) {
      const n = Math.floor((b - a) / 2.3);
      for (let i = 1; i < n; i++) {
        const u = a + (i * (b - a)) / n;
        box(
          out,
          'roof',
          u,
          u + 0.022,
          c + 0.14,
          d - 0.14,
          roofTop + h - 0.015,
          roofTop + h + 0.009,
          tint(earthRoof, 0.94),
        );
      }
    }
  }
  const [sx, sz] = [-4.54, 11.4];
  const dome = map([sx, sz]);
  box(out, 'lime', sx - 1.63, sx + 1.63, sz - 1.63, sz + 1.63, roofTop - 0.08, 5.32, bright);
  const oval = [
    [5.27, 1.49, 1.4],
    [5.43, 1.47, 1.38],
    [5.82, 1.36, 1.28],
    [6.16, 1.07, 1.01],
    [6.38, 0.72, 0.67],
    [6.57, 0.26, 0.24],
    [6.61, 0, 0],
  ];
  lathe(
    out,
    'roof',
    dome,
    config.detail === 0 ? oval.filter((_, i) => i % 2 === 0) : oval,
    config.detail >= 2 ? 18 : 10,
    bright,
    { rotation },
  );
  if (!config.detail) return;
  for (const [i, p] of court.entries()) {
    const f = wallFace(map(p), map(court[(i + 1) % 4]));
    const spans = i % 2 === 0 ? 2 : 4;
    for (let j = 0; j < spans; j++) {
      const a = (j * f.length) / spans,
        b = ((j + 1) * f.length) / spans;
      const columnRadius = 0.25;
      const clearSpan = (b - a) * 0.5 - columnRadius;
      arcBay(
        out,
        f,
        a,
        b,
        clearSpan,
        archSpring,
        archSpring,
        1.26,
        4.48,
        0.52,
        config.arch,
        'lime',
        bright,
      );
      const p = f.P(a, 0, -0.255);
      const stoneBase = [
        [floor, 0.33, 0.33],
        [floor + 0.16, 0.33, 0.33],
        [floor + 0.22, 0.25, 0.25],
        [archSpring, 0.25, 0.25],
      ];
      lathe(out, 'lime', [p[0], p[2]], stoneBase, config.detail >= 2 ? 12 : 6, lime, {
        rotation,
        capTop: false,
      });
      if (config.detail >= 1)
        fbox(
          out,
          'lime',
          f,
          a - 0.27,
          a + 0.27,
          archSpring - 0.013,
          archSpring + 0.107,
          -0.52,
          0.01,
          bright,
        );
    }
    if (config.detail >= 1) {
      fbox(out, 'lime', f, 0, f.length, roofTop - 0.22, roofTop + 0.15, -0.29, 0.03, bright);
      fbox(out, 'stone', f, 0, f.length, floor + 0.01, floor + 0.082, -0.1, 0.25, stone);
    }
  }
  if (config.detail >= 2) {
    for (let z = z0 + 0.8; z < z1 - 0.6; z += 0.58) {
      if (z >= cz0 - 0.025 && z <= cz1 + 0.025) {
        box(out, 'timber', x0 + 0.4, cx0 - 0.54, z, z + 0.135, 4.23, 4.48, cedar, true);
        box(out, 'timber', cx1 + 0.54, x1 - 0.4, z, z + 0.135, 4.23, 4.48, cedar, true);
      } else {
        box(out, 'timber', x0 + 0.4, x1 - 0.4, z, z + 0.135, 4.23, 4.48, cedar, true);
      }
    }
    for (let i = 0; i < 7; i++) {
      const x = cx0 + (i * (cx1 - cx0)) / 7;
      box(out, 'stone', x, x + 0.025, cz0, cz1, floor + 0.013, floor + 0.024, tint(stone, 0.88));
    }
    for (let j = 0; j < 15; j++) {
      const z = cz0 + (j * (cz1 - cz0)) / 15;
      box(out, 'stone', cx0, cx1, z, z + 0.023, floor + 0.013, floor + 0.024, tint(stone, 0.89));
    }
  }
}

function minaret(out, config) {
  const [x, z] = plan.minaret;
  const center = map(plan.minaret);
  box(out, 'lime', x - 2.14, x + 2.14, z - 2.11, z + 2.11, roofTop - 0.13, 5.28, lime);
  const radius = 1.99,
    turn = rotation + Math.PI / 8;
  const levels = [
    [5.24, 2.09, 2.09],
    [5.43, 2.07, 2.07],
    [5.63, 1.97, 1.97],
    [5.88, 1.72, 1.72],
    [6.24, 1.72, 1.72],
    [6.28, radius, radius],
    [10.72, radius, radius],
    [10.87, 2.045, 2.045],
    [11.08, 2.08, 2.08],
  ];
  lathe(
    out,
    'lime',
    center,
    config.detail === 0 ? levels.filter((_, i) => ![1, 2, 7].includes(i)) : levels,
    8,
    lime,
    { capTop: false, rotation: turn },
  );
  const ring = Array.from({ length: 8 }, (_, i) => {
    const a = turn + (i * Math.PI) / 4;
    return [center[0] + 2.062 * Math.cos(a), center[1] + 2.062 * Math.sin(a)];
  });
  const shaft = ring.map(([u, v]) => [
    center[0] + ((u - center[0]) * radius) / 2.062,
    center[1] + ((v - center[1]) * radius) / 2.062,
  ]);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    const f = wallFace(ring[j], ring[i]);
    arcBay(out, f, 0, f.length, 0.33, 11.0, 11.88, 0.49, 12.69, 0.265, config.arch, 'lime', bright);
    if (config.detail >= 1) {
      fbox(out, 'lime', f, 0, f.length, 10.97, 11.14, -0.28, 0.02, tint(bright, 0.97));
      const s = wallFace(shaft[j], shaft[i]),
        m = s.length / 2;
      for (let k = 0; k < 4; k++) {
        const height = 6.34 + k * 1.09;
        const reliefDepth = config.detail >= 2 ? 0.034 : 0;
        strip(
          out,
          'lime',
          s,
          [m - 0.69, height + 0.53],
          [m, height + 0.043],
          0.069,
          0.038,
          reliefDepth,
          tint(aging, 0.86),
        );
        strip(
          out,
          'lime',
          s,
          [m, height + 0.043],
          [m + 0.69, height + 0.53],
          0.069,
          0.038,
          reliefDepth,
          tint(bright, 0.87),
        );
        strip(
          out,
          'lime',
          s,
          [m + 0.69, height + 0.53],
          [m, height + 1.02],
          0.066,
          0.046,
          reliefDepth,
          tint(aging, 0.86),
        );
        strip(
          out,
          'lime',
          s,
          [m, height + 1.02],
          [m - 0.69, height + 0.53],
          0.066,
          0.046,
          reliefDepth,
          tint(bright, 0.91),
        );
        if (config.detail >= 2 && (i + 2 * k) % 3 !== 1) {
          const xmid = m + (noise(i, k) - 0.5) * 0.16;
          const y = height + 0.55;
          fan(
            out,
            'brick',
            [
              [xmid - 0.16, y],
              [xmid, y - 0.09],
              [xmid + 0.21, y + 0.01],
              [xmid + 0.083, y + 0.12],
            ].map(([u, h]) => s.P(u, h, 0.009)),
            tint(brick, 0.79 + noise(k, i) * 0.35),
          );
        }
      }
    }
    if (config.detail >= 2 && [1, 4, 6].includes(i)) {
      const c = f.length * 0.54,
        y = 12.62;
      fbox(out, 'iron', f, c - 0.039, c + 0.045, y - 0.27, y + 0.03, -0.05, 0.12, hardware);
      const bell = (r, d) =>
        Array.from({ length: 7 }, (_, j) => {
          const a = (2 * Math.PI * j) / 7;
          return f.P(c + r * Math.cos(a), y + r * Math.sin(a), d);
        });
      const a = bell(0.044, 0.052),
        b = bell(0.228, 0.42),
        d = bell(0.164, 0.374);
      for (let k = 0; k < 7; k++) {
        const j = (k + 1) % 7;
        quad4(out, 'iron', a[k], a[j], b[j], b[k], hardware);
        quad4(out, 'iron', b[k], b[j], d[j], d[k], tint(hardware, 0.72));
        tri(out, 'iron', f.P(c, y, 0.36), d[k], d[j], tint(hardware, 0.53));
      }
    }
  }
  const cupola = [
    [12.65, 2.07, 2.07],
    [12.76, 2.07, 2.07],
    [12.855, 1.91, 1.91],
    [13.11, 1.84, 1.84],
    [13.14, 1.66, 1.66],
    [13.36, 1.59, 1.59],
    [13.39, 1.37, 1.37],
    [13.59, 1.25, 1.25],
    [13.6, 1.05, 1.05],
    [13.8, 0.88, 0.88],
    [13.88, 0.68, 0.68],
    [13.96, 0.49, 0.49],
    [14.0, 0, 0],
  ];
  lathe(
    out,
    'lime',
    center,
    config.detail === 0 ? cupola.filter((_, i) => i % 3 === 0) : cupola,
    8,
    bright,
    { rotation: turn },
  );
}

const tiers = [
  { detail: 0, lace: false, arch: 2 },
  { detail: 1, lace: true, arch: 3 },
  { detail: 2, lace: true, arch: 5 },
  { detail: 3, lace: true, arch: 7 },
];
function build(out, config) {
  enclosure(out, config);
  courtAndRoof(out, config);
  minaret(out, config);
}
export const buildSkyline = (out) => build(out, tiers[0]);
export const buildDistrict = (out) => build(out, tiers[1]);
export const buildStreet = (out) => build(out, tiers[2]);
export const buildCloseup = (out) => build(out, tiers[3]);
export const buildMaster = buildCloseup;
