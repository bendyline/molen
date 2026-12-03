import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  vault: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.78 },
};
const C = {
  base: rgb('a89c8b'),
  wall: rgb('d4c8ae'),
  vault: rgb('938574'),
  trim: rgb('a89a81'),
  roof: rgb('706253'),
  glass: rgb('5c5a4d'),
};
const G = site.grade;
const F = facade(site.frame.origin, site.frame.axis);
const ring = outwardRing(site.outline);
const height = (y) => G + y;
const xz = ([x, , z]) => [x, z];

function endOfVault(d, side) {
  const ring = site.passage.footprint;
  const hits = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (a[1] > d === b[1] > d) continue;
    hits.push(a[0] + ((b[0] - a[0]) * (d - a[1])) / (b[1] - a[1]));
  }
  if (hits.length < 2) throw Error('The Polish Gate opening is wider than its mapped tower');
  return side < 0 ? Math.min(...hits) : Math.max(...hits);
}

function shell(out, level) {
  const v = site.passage;
  const arch = pointedArch(v.width / 2, v.rise, [4, 6, 8, 10][level]);
  const top = height(v.header);
  for (const [footprint, ...holes] of site.openPiers) {
    extrude(out, 'base', footprint, site.foundation, height(1.66), C.base, { holes, top: false });
    extrude(out, 'wall', footprint, height(1.66), top, C.wall, { holes, top: false });
  }
  extrude(out, 'wall', ring, top, height(site.roofTop - 0.19), C.wall, { top: false });
  const point = (side, d, h, lift = 0) => F.P(endOfVault(d, side) + side * lift, h, d);
  for (let i = 0; i + 1 < arch.length; i++) {
    const [[d, y], [e, z]] = [arch[i], arch[i + 1]];
    const A = height(v.spring + y),
      B = height(v.spring + z);
    const L = (g, h) => point(-1, g, h),
      R = (g, h) => point(1, g, h);
    quad4(out, 'wall', L(d, A), L(e, B), L(e, top), L(d, top), C.wall);
    quad4(out, 'wall', R(e, B), R(d, A), R(d, top), R(e, top), C.wall);
    quad4(out, 'vault', L(e, B), L(d, A), R(d, A), R(e, B), C.vault);
    if (level > 0)
      for (const side of [-1, 1]) {
        const P = (u, h) => point(side, u, h, 0.064);
        const strip = [P(d, A), P(e, B), P(e, B + 0.17), P(d, A + 0.17)];
        quad4(out, 'trim', ...(side < 0 ? strip : strip.reverse()), C.trim);
      }
  }
}

function borders(out, level) {
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    if (W.length < 0.42) continue;
    for (const h of [5.39, 8.58, 11.53, 15.71]) {
      const wide = h > 15 ? 0.22 : 0.115;
      fbox(
        out,
        'trim',
        W,
        -0.025,
        W.length + 0.024,
        height(h - 0.075),
        height(h + 0.088),
        -0.041,
        wide,
        C.trim,
      );
      if (level > 1 && h < 11)
        fbox(
          out,
          'wall',
          W,
          0,
          W.length,
          height(h + 0.088),
          height(h + 0.155),
          -0.039,
          0.076,
          C.wall,
        );
    }
  }
  for (const side of [-1, 1]) {
    const d = 1.19 * side;
    const a = xz(F.P(endOfVault(d, side), 0, d));
    const b = xz(F.P(endOfVault(-d, side), 0, -d));
    const edge = wallFace(a, b);
    const W = {
      ...edge,
      P(u, y, extra = 0) {
        const across = d - (2 * d * u) / edge.length;
        return F.P(endOfVault(across, side) + side * extra, y, across);
      },
    };
    for (const [y, w, h, head] of [
      [6.22, 0.33, 0.78, 'flat'],
      [10.28, 0.72, 1.9, 'pointed'],
      [13.4, 0.29, 0.56, 'flat'],
    ]) {
      opening(out, W, W.length * 0.58, height(y), w, h, {
        head,
        glass: C.glass,
        frame: C.trim,
        frameWidth: level ? 0.082 : 0,
        frameDepth: 0.13,
        sill: level > 1,
        mullions: level > 1 && w > 0.6 ? 1 : 0,
      });
    }
  }
  const center = ring.reduce(
    ([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length],
    [0, 0],
  );
  const overhang = ring.map(([x, z]) => [
    center[0] + (x - center[0]) * 1.044,
    center[1] + (z - center[1]) * 1.044,
  ]);
  extrude(out, 'roof', overhang, height(site.roofTop - 0.29), height(site.roofTop), C.roof, {
    bottom: true,
  });
}
function build(sink, level) {
  const out = withFootprintCaps(sink);
  shell(out, level);
  borders(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
