import {
  facade,
  fan,
  fbox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../mosque-plan.json' with { type: 'json' };

export const surfaces = {
  render: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.97 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.81 },
};
const main = rgb('c98e59'),
  warm = rgb('d29764'),
  light = rgb('d5a679'),
  roofColor = rgb('c0a385');
const highRoof = rgb('caa783'),
  plaster = rgb('e5cba9'),
  stone = rgb('af9779');
const wood = rgb('6c503b'),
  muted = rgb('86684b'),
  metal = rgb('9a8d75'),
  dark = rgb('4e4030');
const tint = (c, n) => c.map((v) => v * n);
const shade = (i, k = 0) => ((((i * 233 + k * 137 + 39) % 127) + 127) % 127) / 126;
const outline = outwardRing(plan.outline);
const courtRing = outwardRing([
  [-12.1, -2.4],
  [-3.9, -6],
  [-2.3, 0.3],
  [-4.9, 5.9],
  [-10.3, 7.1],
]);
const floorY = 0;
const roofY = 4.72;
const groundFoot = Math.min(...plan.cornerElevations) - 0.55;
const P = ([x, z], y) => [x, y, z];

function cap(out, slot, rings, y, color, reversed = false) {
  const ring = rings.flat(),
    offsets = rings.slice(1).map((_, i) => rings.slice(0, i + 1).reduce((n, r) => n + r.length, 0));
  const indices = earcut(ring.flat(), offsets);
  for (let j = 0; j < indices.length; j += 3) {
    const [a, b, c] = indices.slice(j, j + 3).map((i) => ring[i]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 1e-8) continue;
    const [u, v] = area > 0 !== reversed ? [c, b] : [b, c];
    tri(out, slot, P(a, y), P(u, y), P(v, y), color);
  }
}
function shell(out, slot, ring, y0, y1, c) {
  const safe = outwardRing(ring);
  for (const [i, a] of safe.entries()) {
    const b = safe[(i + 1) % safe.length];
    quad4(out, slot, P(a, y0), P(b, y0), P(b, y1), P(a, y1), c);
  }
  cap(out, slot, [safe], y1, c);
}

function niche(out, f, u, y, w, h, n, type, slot, color, shadow = dark) {
  const rise = type === 'pointed' ? w * 0.54 : w * 0.5;
  const fn = type === 'pointed' ? pointedArch(w * 0.5, rise, n) : roundArch(w * 0.5, n);
  const path = [[-w * 0.5, y], ...fn.map(([x, j]) => [x, y + h - rise + j]), [w * 0.5, y]];
  fan(
    out,
    slot,
    [path[0], ...path.slice(1).reverse()].map(([x, j]) => f.P(u + x, j, 0.043)),
    shadow,
  );
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = path[i],
      [c, d] = path[i + 1];
    const k = b === d ? 0 : 0.037;
    const offset = a + c > 0.001 ? 0.058 : -0.058;
    quad4(
      out,
      slot,
      f.P(u + a, b, 0.046),
      f.P(u + c, d, 0.046),
      f.P(u + c + offset, d + k, 0.085),
      f.P(u + a + offset, b + k, 0.085),
      color,
    );
  }
}

function pierArc(out, f, l, r, lower, spring, peak, y, depth, c, n) {
  const x = (r + l) * 0.5,
    t = (r - l) * 0.5 - 0.163;
  const a = pointedArch(t, peak - spring, n).map(([du, dy]) => [x + du, spring + dy]);
  fbox(out, 'render', f, l, x - t, lower, y, -depth, 0, c);
  fbox(out, 'render', f, x + t, r, lower, y, -depth, 0, c);
  for (let i = 0; i < a.length - 1; i++) {
    const [u, h] = a[i],
      [v, j] = a[i + 1];
    quad4(out, 'render', f.P(u, h, 0), f.P(v, j, 0), f.P(v, y, 0), f.P(u, y, 0), c);
    quad4(
      out,
      'render',
      f.P(v, j, -depth),
      f.P(u, h, -depth),
      f.P(u, y, -depth),
      f.P(v, y, -depth),
      tint(c, 0.95),
    );
    quad4(
      out,
      'render',
      f.P(v, j, 0),
      f.P(u, h, 0),
      f.P(u, h, -depth),
      f.P(v, j, -depth),
      tint(c, 0.88),
    );
  }
}

function walls(out, cfg) {
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    const f = wallFace(a, b),
      dx = (a[0] + b[0]) * 0.5,
      dz = (a[1] + b[1]) * 0.5;
    const c = tint(main, 0.97 + shade(i) * 0.07);
    quad4(out, 'render', P(a, groundFoot), P(b, groundFoot), P(b, roofY), P(a, roofY), c);
    if (cfg.detail === 0) continue;
    const top = roofY + 0.34 + 0.13 * shade(i, 9);
    fbox(out, 'render', f, 0, f.length, roofY - 0.05, top, -0.26, 0.01, c);
    fbox(out, 'roof', f, 0, f.length, top, top + 0.047, -0.275, 0.021, tint(highRoof, 0.95));
    const gallery = (dz > 7.5 && f.length > 8.6) || (dx < -13.4 && f.length > 11.2);
    if (gallery) {
      const count = Math.round(f.length / (cfg.detail === 1 ? 2.6 : 1.91));
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) * f.length) / count;
        niche(
          out,
          f,
          u,
          2.3,
          Math.min(1.12, (f.length / (count + 1)) * 0.66),
          1.43,
          cfg.n,
          'round',
          'render',
          light,
        );
        if (cfg.detail >= 2)
          fbox(
            out,
            'lime',
            f,
            u - 0.42,
            u + 0.42,
            2.265,
            2.337,
            0.03,
            0.14,
            tint(plaster, 0.88 + 0.14 * shade(i, j)),
          );
      }
    } else if (cfg.detail >= 2 && f.length >= 4.6) {
      for (let j = 0; j < (f.length > 10 ? 3 : 1); j++) {
        const u = ((j + 1) / (f.length > 10 ? 4 : 2)) * f.length,
          y = 2.61 + 0.83 * shade(i, j);
        const aperture = [
          [-0.075, y],
          [0.071, y - 0.02],
          [0.092, y + 0.29],
          [-0.067, y + 0.27],
        ];
        fan(
          out,
          'render',
          aperture.map(([a, b]) => f.P(u + a, b, 0.021)),
          muted,
        );
      }
    }
    if (cfg.detail >= 3 && gallery) {
      for (let j = 0; j < 9; j++) {
        const x = ((j + 0.5) * f.length) / 9,
          z = 0.47 + 0.12 * shade(j, i);
        const y = -0.69 + 0.91 * shade(i, j);
        if (dz < -4) continue;
        const v = [
          [x - z, y],
          [x + 0.41 * z, y - 0.2],
          [x + 0.62 * z, y + 0.27],
          [x + 0.16 * z, y + 0.54],
        ];
        fan(
          out,
          'render',
          v.map(([u, h]) => f.P(u, h, 0.006)),
          tint(c, 0.96 + 0.095 * shade(j, i)),
        );
      }
    }
  }
  cap(out, 'roof', [outline, courtRing], roofY, roofColor);
  cap(out, 'roof', [outline, courtRing], roofY - 0.25, roofColor, true);
  cap(out, 'stone', [courtRing], floorY + 0.78, stone);
}

function terraces(out, cfg) {
  const terrace = [
    [-8.0, -10.3],
    [0.15, -15.7],
    [11.36, -12.25],
    [13.36, -7.55],
    [9.92, -1.18],
    [1.9, -1.4],
    [-4.09, -7.21],
  ];
  const eastHall = [
    [3.52, -1.08],
    [11.45, 1.53],
    [10.1, 6.5],
    [6.01, 9.15],
    [7.13, 14.37],
    [3.67, 15.33],
    [0.02, 7.38],
    [1.1, 3.64],
  ];
  const northRear = [
    [-1.8, -14.35],
    [2.8, -16.79],
    [7.13, -15.54],
    [7.24, -12.25],
    [4.78, -10.67],
    [0.17, -12.09],
  ];
  shell(out, 'render', terrace, roofY - 0.055, 6.23, warm);
  cap(out, 'roof', [terrace], 6.236, highRoof);
  shell(out, 'render', eastHall, roofY - 0.05, 5.24, tint(main, 0.98));
  cap(out, 'roof', [eastHall], 5.247, roofColor);
  shell(out, 'render', northRear, 6.18, 7.42, warm);
  cap(out, 'roof', [northRear], 7.426, tint(highRoof, 1.2));
  if (cfg.detail === 0) return;
  const e = outwardRing(eastHall);
  for (const [i, a] of e.entries()) {
    const f = wallFace(a, e[(i + 1) % e.length]);
    fbox(out, 'lime', f, 0, f.length, 5.185, 5.31, -0.13, 0.05, tint(light, 0.93));
  }
  const sides = outwardRing(terrace);
  for (const [i, a] of sides.entries()) {
    const b = sides[(i + 1) % sides.length];
    const f = wallFace(a, b);
    fbox(out, 'render', f, 0, f.length, 6.21, 6.42, -0.2, 0.04, warm);
    if ((a[1] + b[1]) * 0.5 < -10 || f.length < 5.1) continue;
    const bays = Math.max(2, Math.round(f.length / 1.72));
    for (let j = 0; j < bays; j++) {
      const x = ((j + 0.5) * f.length) / bays;
      niche(out, f, x, 4.9, 0.61, 0.98, cfg.n, 'round', 'render', tint(light, 1.03), dark);
    }
  }
  const court = courtRing.slice().reverse();
  for (const [i, a] of court.entries()) {
    const f = wallFace(a, court[(i + 1) % court.length]),
      span = f.length / Math.max(1, Math.round(f.length / 2.62));
    const bays = Math.round(f.length / span);
    for (let j = 0; j < bays; j++) {
      pierArc(
        out,
        f,
        j * span,
        (j + 1) * span,
        0.78,
        2.57,
        3.58,
        roofY + 0.12,
        0.42,
        tint(main, 0.95 + 0.07 * shade(i, j)),
        cfg.n,
      );
      if (cfg.detail < 2) continue;
      const x = (j + 0.52) * span;
      fbox(out, 'timber', f, x - 0.063, x + 0.075, 4.36, 4.5, -1.7, -0.37, wood, { bottom: true });
    }
    fbox(
      out,
      'roof',
      f,
      0,
      f.length,
      roofY - 0.03,
      roofY + 0.23,
      -0.25,
      0.045,
      tint(roofColor, 0.96),
    );
  }
}

function minarets(out, cfg) {
  const [x, z] = plan.minaret;
  const X = [0.893, 0.45],
    Z = [-0.45, 0.893],
    a = Math.hypot(...X);
  const p = (u, v) => [x + (u * X[0] + v * Z[0]) / a, z + (u * X[1] + v * Z[1]) / a];
  const towerY = 0.83,
    shoulder = towerY + 21.02,
    summit = towerY + plan.minaretHeight;
  const next = (f, i) => f[(i + 1) % f.length];
  const base = [p(-2.64, -2.52), p(-2.64, 2.52), p(2.64, 2.52), p(2.64, -2.52)];
  const head = [p(-1.31, -1.21), p(-1.31, 1.21), p(1.31, 1.21), p(1.31, -1.21)];
  for (const [i, v] of base.entries()) {
    const b = next(base, i),
      c = next(head, i),
      d = head[i];
    quad4(
      out,
      'render',
      P(v, -0.2),
      P(b, -0.2),
      P(c, shoulder),
      P(d, shoulder),
      tint(warm, 0.96 + 0.061 * shade(i)),
    );
    const F = wallFace(d, c);
    if (cfg.detail >= 2) {
      const face = (u, y, offset = 0.017) => {
        const h = (y + 0.2) / (shoulder + 0.2);
        const e = v.map((r, j) => r + (d[j] - r) * h),
          g = b.map((r, j) => r + (c[j] - r) * h);
        const f = wallFace(e, g);
        return f.P(f.length * u, y, offset);
      };
      const holes =
        i === 1
          ? [
              [0.4, 7.39],
              [0.61, 12.03],
              [0.38, 15.1],
              [0.54, 18.57],
            ]
          : [
              [0.47, 8.6 + i * 0.7],
              [0.57, 14.32 + i * 0.14],
            ];
      for (const [u, y] of holes) {
        const dark = rgb('523c29');
        fan(
          out,
          'render',
          [
            [-0.051, -0.11],
            [0.047, -0.099],
            [0.049, 0.148],
            [-0.042, 0.119],
          ].map(([v, h]) => face(u + v, y + h)),
          dark,
        );
        if (cfg.detail === 3)
          quad4(
            out,
            'render',
            face(u - 0.052, y - 0.14),
            face(u + 0.051, y - 0.129),
            face(u + 0.052, y - 0.063),
            face(u - 0.052, y - 0.074),
            light,
          );
      }
    }
    const panel = [
      [0, shoulder],
      [F.length, shoulder],
      [F.length, shoulder + 0.63],
      [F.length - 0.4, summit - 0.17],
      [F.length - 0.56, summit - 0.14],
      [F.length - 0.63, shoulder + 0.86],
      [0.63, shoulder + 0.86],
      [0.58, summit - 0.05],
      [0.4, summit],
      [0.28, summit - 0.18],
      [0, shoulder + 0.68],
    ];
    const ids = earcut(panel.flat());
    for (let j = 0; j < ids.length; j += 3) {
      const [a, b, c] = ids.slice(j, j + 3).map((k) => panel[k]);
      const pts = [a, b, c].map(([u, y]) => F.P(u, y, 0.004));
      const td = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      tri(out, 'render', pts[0], pts[td > 0 ? 1 : 2], pts[td > 0 ? 2 : 1], warm);
      tri(
        out,
        'render',
        F.P(...a, -0.19),
        F.P(...(td > 0 ? c : b), -0.19),
        F.P(...(td > 0 ? b : c), -0.19),
        main,
      );
    }
    for (let j = 1; j < panel.length; j++) {
      const [a, b] = [panel[j], panel[(j + 1) % panel.length]];
      quad4(
        out,
        'render',
        F.P(...b, 0.004),
        F.P(...a, 0.004),
        F.P(...a, -0.19),
        F.P(...b, -0.19),
        main,
      );
    }
    if (cfg.detail >= 2) {
      const round = (cy, r, d, u) =>
        Array.from({ length: cfg.detail >= 3 ? 9 : 6 }, (_, k) => {
          const angle = (2 * Math.PI * k) / (cfg.detail >= 3 ? 9 : 6);
          return F.P(u + r * Math.cos(angle), cy + r * Math.sin(angle), d);
        });
      for (const [u, y] of i === 2
        ? [
            [0.87, shoulder - 1.23],
            [1.63, shoulder - 1.21],
            [1.3, shoulder - 0.79],
          ]
        : [[1.24, shoulder - 1.3]]) {
        const low = round(y, 0.071, -0.033, u),
          rim = round(y, 0.255, 0.225, u),
          inset = round(y, 0.198, 0.208, u);
        for (let j = 0; j < rim.length; j++) {
          quad4(out, 'metal', low[j], next(low, j), next(rim, j), rim[j], metal);
          quad4(out, 'metal', rim[j], next(rim, j), next(inset, j), inset[j], tint(metal, 0.9));
        }
        fan(out, 'metal', inset, tint(metal, 0.72));
      }
    }
  }
  cap(out, 'roof', [head], shoulder + 0.34, tint(roofColor, 0.81));
  const [x0, z0] = plan.oldMinaret,
    F = facade([x0, z0], [0.88, 0.48]),
    y = roofY;
  const ring = [
    [-1.17, -0.97],
    [1.17, -0.97],
    [1.17, 0.97],
    [-1.17, 0.97],
  ].map(([u, v]) => {
    const [x, , z] = F.P(u, 0, v);
    return [x, z];
  });
  const oldTop = y + 2.73;
  for (const [i, v] of outwardRing(ring).entries()) {
    const points = outwardRing(ring);
    const f = wallFace(v, next(points, i));
    pierArc(out, f, 0, f.length, 0.18, 1.52, 2.39, oldTop - 0.68, 0.27, warm, cfg.n);
    const capTop = i % 2 === 0 ? oldTop : oldTop + 0.13;
    fbox(out, 'render', f, 0, f.length, oldTop - 0.69, capTop, -0.26, 0, light);
  }
  cap(out, 'roof', [ring], oldTop - 0.19, tint(roofColor, 0.82));
  const hood = [
    [-1.15, -0.95],
    [1.15, -0.95],
    [1.15, 0.95],
    [-1.15, 0.95],
  ];
  const eave = hood.map(([u, d]) => F.P(u, oldTop - 0.03, d));
  const rounded = hood.map(([u, d]) => F.P(u * 0.7, oldTop + 0.35, d * 0.68));
  for (let i = 0; i < hood.length; i++) {
    const j = (i + 1) % hood.length;
    quad4(out, 'render', eave[j], eave[i], rounded[i], rounded[j], warm);
  }
  cap(
    out,
    'roof',
    [
      hood.map(([u, d]) => {
        const [x, , z] = F.P(u * 0.7, 0, d * 0.68);
        return [x, z];
      }),
    ],
    oldTop + 0.35,
    tint(highRoof, 0.96),
  );
}

function accessories(out, cfg) {
  if (cfg.detail < 2) return;
  const roofAccess = wallFace([1.9, -11.83], [0.17, -12.09]);
  fbox(out, 'timber', roofAccess, 0.31, 1.09, 6.23, 7.2, -0.11, 0.037, wood);
  if (cfg.detail === 3)
    for (let j = 0; j < 11; j++) {
      const u = (j + 0.7) * 0.17;
      fbox(out, 'timber', roofAccess, u - 0.036, u + 0.032, 7.14, 7.32, -0.066, 0.29, wood);
    }
}

const levels = [
  { detail: 0, n: 2 },
  { detail: 1, n: 3 },
  { detail: 2, n: 5 },
  { detail: 3, n: 7 },
];
function build(out, cfg) {
  walls(out, cfg);
  terraces(out, cfg);
  minarets(out, cfg);
  accessories(out, cfg);
}
export const buildSkyline = (out) => build(out, levels[0]);
export const buildDistrict = (out) => build(out, levels[1]);
export const buildStreet = (out) => build(out, levels[2]);
export const buildCloseup = (out) => build(out, levels[3]);
export const buildMaster = buildCloseup;
