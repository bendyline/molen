import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  masonry: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.97 },
  coping: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const C = {
  plaster: rgb('d7cfba'),
  masonry: rgb('ae9f84'),
  coping: rgb('c1b092'),
  tile: rgb('a9684c'),
  upperTile: rgb('995f4b'),
  glass: rgb('555850'),
  dark: rgb('8d806d'),
};
const lerp = (a, b, t) => a + (b - a) * t;

function wallEdges(outline) {
  const ring = outwardRing(outline);
  return ring.map((a, i) => wallFace(a, ring[(i + 1) % ring.length]));
}

function boundary(footprint, d, side) {
  const intersections = [];
  for (const [i, a] of footprint.entries()) {
    const b = footprint[(i + 1) % footprint.length];
    if (a[1] > d === b[1] > d) continue;
    intersections.push(lerp(a[0], b[0], (d - a[1]) / (b[1] - a[1])));
  }
  if (intersections.length < 2) throw Error('Gate opening falls outside the surveyed outline.');
  return side < 0 ? Math.min(...intersections) : Math.max(...intersections);
}

function passage(out, site, F, level) {
  const { grade, passage: gate } = site;
  const r = gate.width / 2,
    top = grade + gate.header;
  const arc = roundArch(r, [4, 6, 8, 12][level]);
  const y = (h) => grade + gate.spring + (h * gate.rise) / r;
  const point = (d, h, side, gap = 0) => F.P(boundary(gate.footprint, d, side) + gap, h, d);
  const front = (d, h) => point(d, h, -1);
  const back = (d, h) => point(d, h, 1);
  for (let i = 0; i + 1 < arc.length; i++) {
    const [a, h] = arc[i],
      [b, k] = arc[i + 1],
      A = y(h),
      B = y(k);
    quad4(out, 'plaster', front(a, A), front(b, B), front(b, top), front(a, top), C.plaster);
    quad4(out, 'plaster', back(b, B), back(a, A), back(a, top), back(b, top), C.plaster);
    quad4(out, 'masonry', front(b, B), front(a, A), back(a, A), back(b, B), C.dark);
    if (level >= 1) {
      const trim = (d, h) => point(d, h, -1, -0.024);
      quad4(out, 'coping', trim(a, A), trim(b, B), trim(b, B + 0.15), trim(a, A + 0.15), C.coping);
    }
  }
}

function roof(out, site, F, level) {
  const { outline, grade, eave, crown, roofCenter } = site;
  const rim = outwardRing(outline);
  const peak = F.P(roofCenter[0], grade + crown, roofCenter[1]);
  const swell = (p, i, ring) => {
    const [x, z] = p,
      f = wallFace(ring.at(i - 1), ring[(i + 1) % ring.length]);
    return [x + f.normal[0] * 0.31, grade + eave - 0.031, z + f.normal[1] * 0.31];
  };
  const ring = rim.map(swell),
    mid = ring.map(([x, , z]) => [
      lerp(peak[0], x, 0.73),
      grade + eave + 1.36,
      lerp(peak[2], z, 0.73),
    ]);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    quad4(out, 'tile', ring[i], ring[j], mid[j], mid[i], C.tile);
    tri(out, 'tile', mid[i], mid[j], peak, C.upperTile);
  }
  const [x, z] = roofCenter;
  fbox(
    out,
    'plaster',
    F,
    x - 0.29,
    x + 0.29,
    grade + crown - 0.79,
    grade + crown + 0.95,
    z - 1.22,
    z - 0.63,
    C.plaster,
  );
  if (level >= 1)
    fbox(
      out,
      'coping',
      F,
      x - 0.36,
      x + 0.36,
      grade + crown + 0.84,
      grade + crown + 1.04,
      z - 1.29,
      z - 0.56,
      C.coping,
    );
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  const { grade, frame, openingWalls, outline, foundation, eave } = site;
  const F = facade(frame.origin, frame.axis);
  const top = grade + site.passage.header;
  const material = 'plaster';
  for (const [ring, ...holes] of openingWalls)
    extrude(out, material, ring, foundation, top, C[material], { holes, top: false });
  extrude(out, material, outline, top, grade + eave, C[material], {
    topSlot: 'tile',
    topColor: C.tile,
  });
  passage(out, site, F, level);

  for (const S of wallEdges(outline)) {
    if (S.length < 3.2) continue;
    const u = S.length * 0.52,
      y = grade + site.windowBase,
      P = (x, h) => S.P(u + x, y + h, 0.058);
    fbox(
      out,
      'coping',
      S,
      -0.031,
      S.length + 0.04,
      grade + eave - 0.22,
      grade + eave - 0.005,
      -0.061,
      0.14,
      C.coping,
    );
    const half = 0.51,
      h = site.windowHeight;
    quad4(out, 'glass', P(-half, 0), P(half, 0), P(half, h), P(-half, h), C.glass);
    if (level >= 1) {
      fbox(
        out,
        'coping',
        S,
        u - half - 0.14,
        u + half + 0.14,
        y - 0.137,
        y - 0.021,
        -0.039,
        0.137,
        C.coping,
      );
      fbox(
        out,
        'coping',
        S,
        u - half - 0.14,
        u + half + 0.14,
        y + h + 0.019,
        y + h + 0.17,
        -0.035,
        0.125,
        C.coping,
      );
    }
    if (level >= 2) {
      for (const x of [-0.31, 0, 0.31])
        quad4(
          out,
          'coping',
          P(x - 0.019, 0.026),
          P(x + 0.019, 0.026),
          P(x + 0.019, h - 0.03),
          P(x - 0.019, h - 0.03),
          C.dark,
        );
    }
  }
  roof(out, site, F, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
