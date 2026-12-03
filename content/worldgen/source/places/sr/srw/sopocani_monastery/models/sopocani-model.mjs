import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tower,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.91 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.89 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.93 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const wall = rgb('b6a087'),
  lip = rgb('b5a591'),
  chalk = rgb('c9bda8');
const zinc = rgb('888982'),
  copper = rgb('a17b6d'),
  shadow = rgb('64706d'),
  metal = rgb('797773');
const { grade, foundation } = site;
const Y = (h) => grade + h;
const xz = ([x, , z]) => [x, z];

function openArch(out, F, l, r, y, h, depth, level, fraction = 0.338) {
  const mid = (l + r) * 0.5,
    R = (r - l) * fraction;
  const top = y + h,
    spring = top - R - 0.54;
  const arch = roundArch(R, [4, 6, 8, 12][level]);
  fbox(out, 'wall', F, l, mid - R, Y(y), Y(top), -depth, 0, wall);
  fbox(out, 'wall', F, mid + R, r, Y(y), Y(top), -depth, 0, wall);
  const P = (u, h, d) => F.P(mid + u, Y(h), d);
  for (const [i, [a, h]] of arch.slice(0, -1).entries()) {
    const [b, k] = arch[i + 1],
      p = spring + h,
      q = spring + k;
    quad4(out, 'wall', P(a, p, 0), P(b, q, 0), P(b, top, 0), P(a, top, 0), wall);
    quad4(out, 'wall', P(b, q, -depth), P(a, p, -depth), P(a, top, -depth), P(b, top, -depth), lip);
    quad4(out, 'trim', P(b, q, 0), P(a, p, 0), P(a, p, -depth), P(b, q, -depth), chalk);
    if (level >= 1)
      quad4(
        out,
        'trim',
        P(a, p, 0.041),
        P(b, q, 0.041),
        P(b, q + 0.18, 0.041),
        P(a, p + 0.18, 0.041),
        lip,
      );
  }
}

function panes(out, F, u, b, w, h, level, d = 0.041) {
  if (level === 0) {
    const r = w * 0.5,
      a = F.P(u - r, Y(b), d),
      z = F.P(u + r, Y(b), d);
    const head = roundArch(r, 4)
      .reverse()
      .map(([x, y]) => F.P(u + x, Y(b + h - r + y), d));
    fan(out, 'shadow', [a, z, ...head], shadow);
    return;
  }
  opening(out, F, u, Y(b), w, h, {
    head: 'round',
    glassSlot: 'shadow',
    frameSlot: 'trim',
    glass: shadow,
    frame: chalk,
    frameWidth: level === 0 ? 0.055 : 0.126,
    frameDepth: 0.09,
    d,
    sill: level >= 1,
    mullions: level >= 2 && w > 1 ? 1 : 0,
  });
}

function towerWest(out, mesh, level) {
  const ring = outwardRing(site.tower),
    top = 18.76;
  extrude(mesh, 'wall', ring, foundation, Y(14.02), wall, { top: true });
  for (const [i, p] of ring.entries()) {
    const F = wallFace(p, ring[(i + 1) % ring.length]),
      w = F.length,
      c = w * 0.5;
    openArch(out, F, 0.007, w - 0.007, 14.01, top - 14.01, 0.46, level, 0.193);
    fbox(out, 'trim', F, -0.03, w + 0.03, Y(top - 0.19), Y(top + 0.22), -0.31, 0.16, lip);
    for (const [lo, h] of [
      [5.65, 2.87],
      [10.18, 2.48],
    ])
      panes(out, F, c, lo, 1.26, h, level);
    if (level >= 1) {
      for (const x of [0.19, w - 0.2])
        fbox(out, 'wall', F, x - 0.168, x + 0.168, Y(4.17), Y(top - 0.28), -0.03, 0.12, wall);
    }
  }
  const c = ring.reduce((p, a) => p.map((x, i) => x + a[i] / ring.length), [0, 0]);
  const topPoints = ring.map((p) => p.map((v, i) => c[i] + (v - c[i]) * 1.075));
  for (const [i, p] of topPoints.entries()) {
    const q = topPoints[(i + 1) % topPoints.length];
    const middle = [c[0], Y(19.61), c[1]],
      F = wallFace(p, q);
    tri(out, 'roof', F.P(0, Y(top + 0.2), 0), F.P(F.length, Y(top + 0.2), 0), middle, zinc);
  }
}

function domedCrossing(out, mesh, level) {
  const c = [8.02, -1.51],
    radius = 2.63;
  abox(out, 'wall', [4.3, Y(9.32), -5.16], [11.78, Y(12.25), 2.16], wall);
  abox(out, 'trim', [4.17, Y(12.14), -5.28], [11.92, Y(12.36), 2.27], lip);
  const sides = [8, 12, 16, 24][level];
  const r = tower(mesh, 'wall', c, radius, sides, Y(12.33), Y(15.47), wall);
  const ring = outwardRing(r);
  for (const [i, p] of ring.entries()) {
    if (i % Math.max(1, (sides / 8) | 0) !== 0) continue;
    const F = wallFace(p, ring[(i + 1) % ring.length]);
    panes(out, F, F.length / 2, 12.89, Math.min(0.67, F.length * 0.64), 1.52, level);
  }
  lathe(
    out,
    'copper',
    c,
    [
      [15.43, 2.71, 2.71],
      [15.56, 2.82, 2.82],
      [16.05, 2.46, 2.46],
      [16.61, 1.68, 1.68],
      [16.97, 0.78, 0.78],
      [17.12, 0.115, 0.115],
      [17.2, 0, 0],
    ].map(([h, w, d]) => [Y(h), w, d]),
    sides,
    copper,
  );
  beam(out, 'frame', [c[0], Y(17.1), c[1]], [c[0], Y(18.16), c[1]], 0.08, 0.08, metal);
  beam(
    out,
    'frame',
    [c[0] - 0.28, Y(17.83), c[1]],
    [c[0] + 0.28, Y(17.83), c[1]],
    0.072,
    0.072,
    metal,
  );
}

function passage(out, level) {
  const F = wallFace(...site.portico),
    w = F.length;
  for (let i = 0; i < 3; i++)
    openArch(out, F, (i * w) / 3, ((i + 1) * w) / 3, -0.06, 4.9, 0.59, level);
  fbox(out, 'wall', F, 0, w, Y(4.82), Y(5.24), -0.78, 0.014, wall);
  fbox(out, 'trim', F, 0, w, Y(4.66), Y(4.9), -0.79, 0.19, lip);
  fbox(out, 'wall', F, -0.05, w + 0.04, foundation, Y(0.125), -2.33, 0.27, wall);
  if (level >= 1)
    for (const [h, d] of [
      [0.103, 0.42],
      [0.049, 0.61],
    ])
      fbox(out, 'trim', F, -0.04, w + 0.11, Y(-0.19), Y(h), 0.18, d, lip);
}

function nave(out, mesh, level) {
  for (const [outer, ...holes] of site.shell)
    extrude(mesh, 'wall', outer, foundation, Y(5.07), wall, {
      holes,
      topSlot: 'roof',
      topColor: zinc,
    });
  // The outer low nave roof joins the upper clerestory along the ridge.
  gableRoof(out, 'roof', [-12.76, -1.43], [15.26, -1.43], 14.43, Y(5.03), Y(7.62), zinc, {
    overhang: 0.11,
    endSlot: 'wall',
    endColor: wall,
  });
  const upper = [
    [-7.68, -5.45],
    [14.72, -5.45],
    [14.72, 2.4],
    [-7.68, 2.4],
  ];
  extrude(mesh, 'wall', upper, Y(6.02), Y(10.2), wall, { top: false });
  gableRoof(out, 'roof', [-7.7, -1.525], [14.76, -1.525], 7.86, Y(10.2), Y(12.28), zinc, {
    overhang: 0.16,
    endSlot: 'wall',
    endColor: wall,
  });
  const west = wallFace(upper[0], upper[3]);
  for (const d of [-0.48, 0.48]) panes(out, west, west.length * 0.5 + d, 8.06, 0.61, 2.38, level);
  const south = wallFace(site.outline[3], site.outline[1]);
  for (const u of [0.543, 0.663, 0.783, 0.903])
    panes(out, south, south.length * u, 2.16, 0.55, 1.69, level);
  for (const [a, b] of [
    [upper[2], upper[3]],
    [upper[0], upper[1]],
  ]) {
    const F = wallFace(a, b);
    const S = wallFace(b, a);
    for (let i = 0; i < 4; i++)
      panes(out, S, (F.length * (i + 0.66)) / 4.55, 7.49, 1.04, 1.56, level);
    if (level >= 2)
      for (let i = 1; i < Math.floor(F.length / 1.32); i++)
        fbox(
          out,
          'trim',
          S,
          i * 1.32 - 0.128,
          i * 1.32 + 0.128,
          Y(9.69),
          Y(10.09),
          -0.01,
          0.18,
          lip,
        );
  }
  const apse = site.outline.slice(10);
  const c = [14.88, -2.08];
  for (const [i, p] of apse.slice(0, -1).entries()) {
    const q = apse[i + 1];
    tri(out, 'roof', [q[0], Y(5.04), q[1]], [p[0], Y(5.04), p[1]], [c[0], Y(6.64), c[1]], zinc);
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  nave(out, mesh, level);
  passage(out, level);
  towerWest(out, mesh, level);
  domedCrossing(out, mesh, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
