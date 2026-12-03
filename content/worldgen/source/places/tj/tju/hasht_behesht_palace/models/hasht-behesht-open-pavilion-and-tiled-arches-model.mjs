import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  tile: { slot: 'trim', graph: 'tile_ceramic', roughness: 0.83 },
  roof: { slot: 'roof', graph: 'wood_plain', roughness: 0.93 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.95 },
  recess: { slot: 'trim', graph: 'wood_plain', roughness: 0.96 },
};
const C = {
  brick: rgb('bb9a6c'),
  tile: rgb('648881'),
  roof: rgb('625041'),
  stone: rgb('b1a18a'),
  band: rgb('cbad7a'),
  recess: rgb('514539'),
  timber: rgb('78523f'),
};
const { W, D, grade } = site;
const F = facade(site.origin, site.axis);
const at = (u, v) => {
  const [x, , z] = F.P(u, 0, v);
  return [x, z];
};
const span = (a, b, c, d) =>
  [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ].map((p) => at(...p));
const y = (h) => grade + h;

function arches(out, ring, detail) {
  const p = outwardRing(ring);
  for (const [i, from] of p.entries()) {
    const f = wallFace(from, p[(i + 1) % p.length]);
    if (f.length < 3.11) continue;
    const bays = f.length > 6.75 ? 2 : 1;
    for (let j = 0; j < bays; j++) {
      const u = (f.length * (j + 0.5)) / bays,
        width = Math.min((f.length / bays) * 0.38, 1.59);
      for (const [base, peak] of [
        [1.11, 4.9],
        [6.19, 9.53],
      ]) {
        const spring = peak - 0.96;
        const P = (a, b, d = 0.041) => f.P(a, y(b), d);
        quad4(
          out,
          'recess',
          P(u - width, base),
          P(u + width, base),
          P(u + width, spring),
          P(u - width, spring),
          C.recess,
        );
        const crown = P(u, peak);
        const verts = [
          P(u - width, spring),
          P(u - width * 0.67, spring + 0.46),
          crown,
          P(u + width * 0.67, spring + 0.46),
          P(u + width, spring),
        ];
        for (let k = 0; k < verts.length - 1; k++)
          tri(out, 'recess', P(u, spring), verts[k + 1], verts[k], C.recess);
        if (detail) {
          for (const side of [-1, 1])
            fbox(
              out,
              'brick',
              f,
              u + side * width - 0.12,
              u + side * width + 0.12,
              y(base),
              y(spring + 0.08),
              -0.023,
              0.17,
              C.band,
            );
          fbox(
            out,
            'tile',
            f,
            u - width - 0.26,
            u + width + 0.26,
            y(peak + 0.21),
            y(peak + 0.53),
            0.009,
            0.14,
            C.tile,
          );
        }
      }
    }
  }
}

function build(output, detail) {
  const out = withFootprintCaps(output);
  const cap = y(10.08);
  extrude(out, 'stone', site.outline, site.foundation, y(0.61), C.stone);
  const widths = [
    [-W, -W * 0.46],
    [W * 0.46, W],
  ];
  const depths = [
    [-D, -D * 0.47],
    [D * 0.47, D],
  ];
  for (const [a, b] of widths)
    for (const [c, d] of depths) {
      const offset = 0.92;
      const ring = [
        [a + offset, c],
        [b - offset, c],
        [b, c + offset],
        [b, d - offset],
        [b - offset, d],
        [a + offset, d],
        [a, d - offset],
        [a, c + offset],
      ].map((p) => at(...p));
      extrude(out, 'brick', ring, y(0.59), cap, C.brick);
      arches(out, ring, detail);
    }
  const core = span(-W * 0.46, -D * 0.47, W * 0.46, D * 0.47);
  extrude(out, 'brick', core, y(0.6), cap, C.brick);
  arches(out, core, detail);
  for (const [u, v] of [
    [-W * 0.29, -D * 0.93],
    [W * 0.29, -D * 0.93],
    [-W * 0.29, D * 0.93],
    [W * 0.29, D * 0.93],
    [-W * 0.92, -D * 0.275],
    [-W * 0.92, D * 0.275],
    [W * 0.92, -D * 0.275],
    [W * 0.92, D * 0.275],
  ]) {
    const profile = [
      [0.6, 0.28],
      [1.13, 0.21],
      [9.54, 0.174],
      [10.105, 0.278],
    ];
    lathe(
      out,
      'recess',
      at(u, v),
      profile.map(([h, r]) => [y(h), r, r]),
      detail ? 12 : 6,
      C.timber,
    );
  }
  extrude(
    out,
    'roof',
    span(-W - 0.39, -D - 0.39, W + 0.39, D + 0.39),
    cap - 0.12,
    cap + 0.67,
    C.roof,
    {
      topSlot: 'roof',
      topColor: C.band,
    },
  );
  const octagon = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return at(4.49 * Math.cos(a), 4.49 * Math.sin(a));
  });
  extrude(out, 'brick', octagon, cap + 0.45, cap + 1.28, C.brick);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
