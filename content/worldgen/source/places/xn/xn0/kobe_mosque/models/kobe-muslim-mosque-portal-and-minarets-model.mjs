import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  dome: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.56 },
  wood: { slot: 'trim', graph: 'wood_vertical', roughness: 0.9 },
  screen: { slot: 'trim', graph: 'metal_perforated_round_open', roughness: 0.9 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
};

const C = {
  wall: rgb('c8bcaa'),
  trim: rgb('dacfba'),
  base: rgb('a69d8b'),
  roof: rgb('6b8b7c'),
  glass: rgb('444f53'),
  wood: rgb('544638'),
  dullGold: rgb('9c8c65'),
};
const F = facade(site.origin, site.axis);
const g = site.grade;
const y = (h) => g + h;
const point = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const rect = (u, v, a, b) =>
  [
    [u - a, v - b],
    [u + a, v - b],
    [u + a, v + b],
    [u - a, v + b],
  ].map((p) => point(...p));
const ring = (u, v, r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) * Math.PI * 2) / n;
    return point(u + r * Math.cos(a), v + r * Math.sin(a));
  });
const profile = (rows) => rows.map(([h, r]) => [y(h), r, r]);

function cupola(out, center, r, base, top, detail) {
  const steps = [3, 5, 9, 13][detail];
  const levels = [
    [base - 0.085, r * 0.939],
    [base + 0.032, r * 1.013],
  ];
  for (let i = 1; i <= steps; i++) {
    const t = (i * Math.PI) / (2 * steps);
    levels.push([
      base + 0.033 + (top - base - 0.033) * Math.sin(t),
      i === steps ? 0 : r * Math.cos(t),
    ]);
  }
  lathe(out, 'dome', center, profile(levels), [8, 12, 20, 28][detail], C.roof);
}

function finial(out, center, base, top, detail) {
  lathe(
    out,
    'iron',
    center,
    profile([
      [base - 0.027, 0.093],
      [base + 0.081, 0.109],
      [base + 0.166, 0.063],
      [top, 0],
    ]),
    6,
    C.dullGold,
  );
  if (detail < 2) return;
  const W = facade(center, site.axis);
  const ps = Array.from({ length: 9 }, (_, i) => {
    const t = (0.37 + (i / 8) * 1.54) * Math.PI;
    return W.P(0.147 * Math.cos(t), y(top - 0.034 + 0.147 * Math.sin(t)));
  });
  for (let i = 1; i < ps.length; i++) beam(out, 'iron', ps[i - 1], ps[i], 0.022, 0.03, C.dullGold);
}

function railing(out, r, h, detail) {
  for (const W of courtyardWalls(r)) {
    fbox(out, 'trim', W, 0, W.length, y(h), y(h + 0.095), -0.086, 0.029, C.trim);
    fbox(out, 'trim', W, 0, W.length, y(h + 0.452), y(h + 0.54), -0.087, 0.032, C.trim);
    if (detail) {
      for (const u of [0, W.length])
        fbox(out, 'trim', W, u - 0.047, u + 0.047, y(h + 0.07), y(h + 0.55), -0.073, 0.054, C.trim);
      const n = Math.max(1, Math.round(W.length / 0.67));
      out.addQuad(
        'screen',
        'metric:uv',
        [
          W.P(0, y(h + 0.091), 0.019),
          W.P(W.length, y(h + 0.091), 0.019),
          W.P(W.length, y(h + 0.455), 0.019),
          W.P(0, y(h + 0.455), 0.019),
        ],
        [...W.normal.slice(0, 1), 0, W.normal[1]],
        [
          [0, 0],
          [n, 0],
          [n, 1],
          [0, 1],
        ],
        C.trim,
      );
    }
  }
}

function minaret(out, mesh, t, detail) {
  const { u, v, center, front } = t;
  if (!front) {
    const r = 0.73;
    lathe(
      out,
      'wall',
      center,
      profile([
        [9.88, r],
        [13.48, r],
      ]),
      detail ? 12 : 8,
      C.wall,
    );
    lathe(
      out,
      'trim',
      center,
      profile([
        [13.43, r],
        [13.56, 0.862],
        [13.72, 0.835],
      ]),
      8,
      C.trim,
      { capTop: false },
    );
    cupola(out, center, 0.824, 13.68, 14.51, detail);
    finial(out, center, 14.5, t.top, detail);
    if (detail) {
      const W = facade(point(u, v + r * 0.92), site.axis);
      opening(out, W, 0, y(10.37), 0.54, 2.26, {
        head: 'pointed',
        rise: 0.47,
        frameSlot: 'trim',
        glass: C.glass,
        frame: C.trim,
        frameWidth: detail > 1 ? 0.036 : 0,
        sill: false,
      });
    }
    return;
  }
  const square = rect(u, v, 1.243, 1.14);
  const base = 10.02;
  extrude(mesh, 'wall', square, y(base), y(13.53), C.wall);
  extrude(mesh, 'trim', rect(u, v, 1.341, 1.255), y(13.36), y(13.59), C.trim);
  const main = ring(u, v, 1.13, 8);
  extrude(mesh, 'wall', main, y(13.53), y(16.33), C.wall);
  const walk = ring(u, v, 1.316, 8);
  extrude(mesh, 'trim', walk, y(16.13), y(16.42), C.trim);
  lathe(
    out,
    'wall',
    center,
    profile([
      [16.4, 0.787],
      [18.2, 0.791],
    ]),
    detail ? 12 : 8,
    C.wall,
  );
  cupola(out, center, 0.923, 18.2, 19.55, detail);
  finial(out, center, 19.52, t.top, detail);
  if (!detail) return;
  railing(out, rect(u, v, 1.293, 1.215), 13.58, detail);
  railing(out, ring(u, v, 1.279, 8), 16.4, detail);
  for (const W of courtyardWalls(square)) {
    opening(out, W, W.length * 0.5, y(10.78), 0.72, 1.89, {
      head: 'pointed',
      rise: 0.44,
      frame: C.trim,
      glass: C.glass,
      frameWidth: detail > 1 ? 0.077 : 0,
      mullions: detail > 1 ? 1 : 0,
      transoms: detail > 1 ? 2 : 0,
      mullionColor: C.wood,
      sill: false,
    });
    if (detail > 1)
      for (const t of [0.19, 0.5, 0.81]) {
        const s = W.length * t;
        fbox(out, 'trim', W, s - 0.062, s + 0.062, y(13.08), y(13.37), -0.014, 0.118, C.trim);
      }
  }
  if (detail > 1)
    for (const W of courtyardWalls(main)) {
      opening(out, W, W.length * 0.5, y(14.14), 0.32, 1.14, {
        head: 'pointed',
        rise: 0.3,
        frameWidth: 0.04,
        glass: C.glass,
        frame: C.trim,
        sill: false,
      });
    }
}

function portal(out, detail) {
  const p = site.portal;
  const W = facade(site.origin, site.axis);
  const mid = p.clear * 0.5,
    edge = p.width * 0.5;
  const deep = p.projection;
  for (const [a, b] of [
    [-edge, -mid],
    [mid, edge],
  ])
    fbox(out, 'trim', W, a, b, y(0.15), y(p.top), -0.024, deep, C.trim);
  const curve = pointedArch(mid, p.rise, [3, 4, 6, 9][detail]);
  for (let i = 1; i < curve.length; i++) {
    const [a, h] = curve[i - 1],
      [b, k] = curve[i];
    const lo = y(p.spring + h),
      hi = y(p.spring + k);
    quad4(
      out,
      'trim',
      W.P(a, lo, deep),
      W.P(b, hi, deep),
      W.P(b, y(p.top), deep),
      W.P(a, y(p.top), deep),
      C.trim,
    );
    quad4(out, 'wall', W.P(a, lo, 0), W.P(b, hi, 0), W.P(b, hi, deep), W.P(a, lo, deep), C.wall);
  }
  fbox(
    out,
    'trim',
    W,
    -edge - 0.051,
    edge + 0.051,
    y(p.top),
    y(p.top + 0.151),
    -0.042,
    deep + 0.08,
    C.trim,
  );
  fbox(out, 'trim', W, -1.535, 1.535, y(3.68), y(3.95), 0.019, 0.862, C.trim, { bottom: true });
  if (!detail) return;
  opening(out, W, 0, y(0.26), 1.86, 3.13, {
    head: 'pointed',
    rise: 0.97,
    frame: C.trim,
    glass: C.wood,
    glassSlot: 'wood',
    frameWidth: detail > 1 ? 0.14 : 0,
    d: 0.035,
    sill: false,
  });
  opening(out, W, 0, y(4.09), 2.69, 3.49, {
    head: 'pointed',
    rise: 1.42,
    frame: C.trim,
    glass: C.glass,
    frameWidth: detail > 1 ? 0.15 : 0,
    transoms: detail > 1 ? 3 : 0,
    mullions: detail > 1 ? 2 : 0,
    mullionColor: C.wood,
  });
  for (const side of [-1, 1]) {
    for (let i = 0; i < (detail === 1 ? 8 : 15); i++) {
      const a = side * (mid + edge) * 0.5;
      const high = y(0.49 + i * (detail === 1 ? 1.31 : 0.726));
      const first = W.P(a - 0.108, high, deep + 0.037),
        second = W.P(a, high + 0.108, deep + 0.037),
        third = W.P(a + 0.108, high, deep + 0.037),
        fourth = W.P(a, high - 0.108, deep + 0.037);
      quad4(out, 'wall', first, fourth, third, second, C.base);
    }
  }
}

function mainHall(out, mesh, detail) {
  extrude(mesh, 'trim', site.outline, site.foundation, y(0.2), C.base);
  extrude(mesh, 'wall', site.outline, y(0.2), y(site.roof), C.wall, {
    topSlot: 'trim',
    topColor: C.base,
  });
  const dome = site.dome;
  lathe(
    out,
    'wall',
    dome.center,
    profile([
      [site.roof - 0.012, 3.25],
      [dome.bottom + 0.62, 3.25],
    ]),
    detail ? 16 : 8,
    C.wall,
  );
  cupola(out, dome.center, dome.radius, dome.bottom + 0.52, dome.top, detail);
  finial(out, dome.center, dome.top - 0.016, dome.top + 0.63, detail);
  for (const W of courtyardWalls(site.outline)) {
    if (!detail) continue;
    const front = W.normal[0] * F.normal[0] + W.normal[1] * F.normal[1] > 0.982;
    const windowPositions = front ? [0.154, 0.846] : [0.145, 0.383, 0.617, 0.855];
    fbox(
      out,
      'trim',
      W,
      0,
      W.length,
      y(site.roof - 0.14),
      y(site.roof + 0.089),
      -0.021,
      0.112,
      C.trim,
    );
    if (detail > 1) fbox(out, 'trim', W, 0, W.length, y(7.85), y(7.975), -0.021, 0.073, C.trim);
    for (const t of windowPositions) {
      const u = t * W.length;
      for (const [low, height] of [
        [0.96, 2.22],
        [4.52, 2.6],
        [8.35, 1.19],
      ]) {
        opening(out, W, u, y(low), low > 8 ? 0.87 : 1.41, height, {
          head: 'pointed',
          rise: low > 8 ? 0.48 : 0.76,
          frame: C.trim,
          frameWidth: detail > 1 ? 0.102 : 0,
          glass: C.glass,
          transoms: detail > 1 ? 2 : 0,
          mullions: detail > 1 ? 1 : 0,
          mullionColor: C.wood,
        });
      }
    }
  }
  if (detail) railing(out, site.outline, site.roof + 0.052, detail);
  portal(out, detail);
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  mainHall(out, mesh, detail);
  for (const t of site.towers) minaret(out, mesh, t, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
