import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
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

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.79 },
};
const C = {
  brick: rgb('a38465'),
  stone: rgb('c4b59a'),
  roof: rgb('907562'),
  glass: rgb('535250'),
  dark: rgb('8b7158'),
};
const { origin, axis, cross } = site.frame;
const y = (h) => site.grade + h;
const P = (u, d) => [
  origin[0] + u * axis[0] + d * cross[0],
  origin[1] + u * axis[1] + d * cross[1],
];
const up = ([x, z], h) => [x, y(h), z];
const faces = (r) => outwardRing(r).map((a, i, p) => wallFace(a, p[(i + 1) % p.length]));
const box = (out, slot, F, a, b, h, k, d, e) => fbox(out, slot, F, a, b, y(h), y(k), d, e, C[slot]);

function pane(out, F, u, base, w, h, level) {
  if (level === 3) {
    opening(out, F, u, y(base), w, h, {
      head: 'round',
      frame: C.stone,
      glass: C.glass,
      frameSlot: 'stone',
      frameWidth: 0.082,
      frameDepth: 0.071,
      d: 0.044,
      sill: true,
    });
    return;
  }
  const p = (x, h) => F.P(u + x, y(base + h), 0.041),
    r = w / 2;
  quad4(out, 'glass', p(-r, 0), p(r, 0), p(r, h - r), p(-r, h - r), C.glass);
  tri(out, 'glass', p(-r, h - r), p(r, h - r), p(0, h), C.glass);
}
function walls(out, mesh, level) {
  for (const [r, ...holes] of site.base) {
    extrude(mesh, 'brick', r, site.foundation, y(8.72), C.brick, {
      holes,
      topSlot: 'roof',
      topColor: C.roof,
    });
    if (level === 0) continue;
    for (const F of faces(r)) {
      if (F.length < 3.5) continue;
      box(out, 'stone', F, 0, F.length, 7.9, 8.06, -0.04, 0.129);
      const n = Math.max(1, Math.round(F.length / (level === 1 ? 8.68 : 5.37)));
      for (let i = 0; i < n; i++)
        pane(out, F, ((i + 0.52) * F.length) / n, 4.52, 0.86, 2.46, level);
    }
  }
  extrude(mesh, 'brick', site.wing, y(8.4), y(16.98), C.brick, { top: false });
  gableRoof(out, 'roof', ...site.roofEndpoints, 14.99, y(16.91), y(21.35), C.roof, {
    endSlot: 'brick',
    endColor: C.brick,
    overhang: 0.24,
  });
  for (const F of faces(site.wing)) {
    if (F.length > 30) {
      box(out, 'brick', F, 0, F.length, 16.4, 16.82, -0.13, 0.17);
      const n = level === 0 ? 6 : 10;
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.55) * F.length) / n;
        pane(out, F, u, 10.96, 1.32, 3.5, level);
        if (level >= 2 && i > 0)
          box(out, 'brick', F, u - 2.15, u - 1.96, 9.44, 16.35, -0.025, 0.15);
      }
    } else if (F.normal[0] * axis[0] + F.normal[1] * axis[1] < -0.9) {
      const u = F.length * 0.5;
      for (const d of [-1.02, 1.02]) pane(out, F, u + d, 10.73, 1.81, 4.26, level);
      box(out, 'stone', F, u - 0.05, u + 0.05, 11.02, 14.61, 0.09, 0.17);
    }
  }
  const r = outwardRing(site.apse);
  extrude(mesh, 'brick', r, y(8.46), y(12.31), C.brick, { top: false });
  const roofPeak = up(P(54.8, 18.17), 14.74);
  for (const [i, a] of r.entries())
    tri(out, 'roof', up(a, 12.28), up(r[(i + 1) % r.length], 12.28), roofPeak, C.roof);
}

function portico(out, level) {
  const F = wallFace(P(-0.82, 2.65), P(-0.82, 27.96)),
    L = F.length;
  const width = L / 5,
    height = 6.22,
    spring = 3.58;
  for (let i = 0; i < 5; i++) {
    const u = (i + 0.5) * width,
      w = width * 0.397;
    box(out, 'stone', F, i * width, u - w, 0.19, height, -0.66, 0.26);
    box(out, 'stone', F, u + w, (i + 1) * width, 0.19, height, -0.66, 0.26);
    const edge = roundArch(w, level === 0 ? 5 : level === 1 ? 8 : 12),
      p = (x, h, d) => F.P(u + x, y(spring + h), d);
    for (let j = 1; j < edge.length; j++) {
      const [[a, h], [b, k]] = [edge[j - 1], edge[j]];
      const A = p(a, h, 0.26),
        B = p(b, k, 0.26),
        C0 = p(b, k, -0.66),
        D = p(a, h, -0.66);
      quad4(out, 'stone', A, B, p(b, height - spring, 0.26), p(a, height - spring, 0.26), C.stone);
      quad4(
        out,
        'stone',
        C0,
        D,
        p(a, height - spring, -0.66),
        p(b, height - spring, -0.66),
        C.stone,
      );
      quad4(out, 'stone', D, C0, B, A, C.stone);
      if (level >= 2)
        quad4(
          out,
          'stone',
          p(a, h, 0.286),
          p(b, k, 0.286),
          p(b, k + 0.13, 0.286),
          p(a, h + 0.13, 0.286),
          C.dark,
        );
    }
  }
  box(out, 'roof', F, -0.44, L + 0.43, 6.18, 6.53, -6.37, 0.51);
  box(out, 'stone', F, -0.14, L + 0.12, -0.33, 0.19, -6.51, 0.49);
  for (const u of [0, L - 0.55]) box(out, 'brick', F, u, u + 0.55, 0.19, 6.19, -6.39, -0.66);
  if (level >= 1)
    for (let i = 1; i < 5; i++) {
      const u = i * width;
      box(out, 'stone', F, u - 0.26, u + 0.26, 0.29, 3.69, 0.21, 0.4);
      box(out, 'stone', F, u - 0.42, u + 0.42, 3.46, 3.69, 0.22, 0.52);
    }
}
function campanile(out, level) {
  const c = site.tower,
    n = level === 0 ? 12 : level === 1 ? 16 : 24;
  const R = 3.29;
  const profile = [
    [site.foundation - site.grade, 3.39],
    [0.84, R],
    [36.6, R],
    [37.76, R],
    [38.04, R + 0.17],
    [38.65, R + 0.17],
    [39.13, R],
  ];
  lathe(
    out,
    'brick',
    c,
    profile.map(([h, r]) => [y(h), r, r]),
    n,
    C.brick,
  );
  lathe(
    out,
    'roof',
    c,
    [
      [y(39.03), 3.51, 3.51],
      [y(39.49), 3.38, 3.38],
      [y(39.92), 0.12, 0.12],
    ],
    n,
    C.roof,
  );
  const r = Array.from({ length: n }, (_, i) => {
    const q = (-2 * Math.PI * i) / n;
    return [c[0] + R * Math.cos(q), c[1] + R * Math.sin(q)];
  });
  for (const [i, F] of faces(r).entries()) {
    if (i % (level === 0 ? 3 : level === 1 ? 4 : 4) !== 0) continue;
    for (const [j, h] of [5.64, 10.72, 15.86, 21.0, 26.16, 31.19, 35.41].entries()) {
      const u = F.length * 0.5,
        w = Math.min(0.56, F.length * 0.38);
      pane(out, F, u + (j < 3 ? 0 : -w * 0.69), h, w, j < 3 ? 1.58 : 2.31, level);
      if (j >= 3) pane(out, F, u + w * 0.69, h, w, 2.31, level);
      if (level >= 2 && j >= 3)
        box(out, 'stone', F, u - w * 0.32, u + w * 0.32, h, h + 1.89, -0.031, 0.055);
    }
  }
}

function draw(out, level) {
  const mesh = withFootprintCaps(out);
  walls(out, mesh, level);
  portico(out, level);
  campanile(out, level);
}
export const buildSkyline = (out) => draw(out, 0);
export const buildDistrict = (out) => draw(out, 1);
export const buildStreet = (out) => draw(out, 2);
export const buildCloseup = (out) => draw(out, 3);
export const buildMaster = buildCloseup;
