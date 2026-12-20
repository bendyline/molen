import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame, straightTier } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  fabric: { slot: 'wall', graph: 'metal_perforated_square', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#e2ece8', roughness: 0.46 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
  mark: { slot: 'trim', localRef: 'palette:#fffef4', roughness: 0.94 },
};

const chalk = rgb('e2e4dd'),
  pale = rgb('d1d5ce'),
  underside = rgb('b1b6ae');
const steel = rgb('687471'),
  glass = rgb('526765'),
  slab = rgb('a6a69a');
const olive = rgb('8d9883'),
  darkOlive = rgb('697568'),
  panelOlive = rgb('a5ad99');
const blues = ['2c63a4', '3776b1', '4c79af', '3a67a0', '446f9d'].map(rgb);
const frame = footballFrame(site);
const { p, xy } = frame;
const deck = site.externalGrade - site.fieldY;
const top = site.roofHeight;
const exterior = site.apron.filter((_, i) => ![0, 8, 9, 16, 17, 25, 26, 32].includes(i)).reverse();

function perimeter(out, level) {
  const band = (slot, a, h0, b, h1, tint) => stadiumBand(out, slot, frame, a, h0, b, h1, tint);
  const concourse = exterior.map(([u, v]) => [u * 0.925, v * 0.925]);
  band('concrete', exterior, deck - 4.9, exterior, deck + 0.38, slab);
  band('wall', exterior, deck + 0.38, exterior, 9.32, olive);
  band('wall', exterior, 9.32, exterior, 16.18, panelOlive);
  band('wall', exterior, 16.18, exterior, 17.07, darkOlive);
  band('concrete', exterior, 16.16, concourse, 16.16, slab);
  band('concrete', exterior, 7.03, concourse, 7.03, slab);
  if (level === 0) return;
  const gaps = [
    [1, 7],
    [10, 15],
    [18, 24],
    [27, 31],
  ];
  for (const [begin, end] of gaps)
    for (let i = begin; i < end; i++) {
      const [a, b] = [site.apron[i], site.apron[i + 1]];
      const q = (k, h, s) => p(k[0] * s, h, k[1] * s);
      const lo = mix(7.1, 15.6, (i - begin) / (end - begin)),
        hi = mix(7.1, 15.6, (i + 1 - begin) / (end - begin));
      quad4(
        out,
        'concrete',
        q(b, hi, 0.938),
        q(a, lo, 0.938),
        q(a, lo, 0.895),
        q(b, hi, 0.895),
        slab,
      );
      beam(out, 'frame', q(a, lo + 1.04, 0.937), q(b, hi + 1.04, 0.937), 0.13, 0.15, steel);
      if (level >= 2)
        beam(out, 'frame', q(a, lo + 1.06, 0.938), q(a, lo, 0.938), 0.14, 0.14, steel);
    }
  for (const [i, a] of exterior.entries()) {
    const face = wallFace(xy(...a), xy(...exterior[(i + 1) % exterior.length]));
    const length = face.length;
    if (length < 2.55) continue;
    const sections = Math.max(1, Math.floor(length / (level >= 2 ? 6.15 : 13.5)));
    const h = (y) => site.fieldY + y;
    for (let j = 0; j < sections; j++) {
      const offset = mix(0, length, (j + 0.5) / sections);
      fbox(
        out,
        'frame',
        face,
        offset - 0.08,
        offset + 0.08,
        h(deck + 0.43),
        h(16.52),
        0.022,
        0.165,
        darkOlive,
      );
      if (level < 2 || j % 3 !== 1) continue;
      fbox(
        out,
        'fabric',
        face,
        offset - 1.09,
        offset + 1.09,
        h(deck + 0.96),
        h(deck + 3.59),
        0.004,
        0.081,
        glass,
      );
      fbox(
        out,
        'frame',
        face,
        offset - 1.26,
        offset + 1.26,
        h(deck + 3.57),
        h(deck + 3.83),
        0.035,
        0.313,
        steel,
      );
    }
  }
}

function canopy(out, stand, level) {
  const s = standFrame(site, stand.side);
  const { p, face } = s,
    [a, b] = s.span(stand.range);
  const [lip, fore, back] = [stand.lip, stand.fore, stand.back];
  const frontY = top - 0.56,
    rearY = top - 4.73;
  const roof = (slot, x0, x1, d0, d1, h0, h1, tint) =>
    quad4(out, slot, p(x0, h1, d1), p(x1, h1, d1), p(x1, h0, d0), p(x0, h0, d0), tint);
  const covering = level === 0 ? 1 : Math.round((b - a) / (level === 1 ? 21 : 8.7));
  for (let j = 0; j < covering; j++) {
    const lo = mix(a, b, j / covering),
      hi = mix(a, b, (j + 1) / covering);
    roof('roof', lo, hi, fore, back, frontY, rearY, j % 4 === 2 ? pale : chalk);
  }
  roof('glass', a, b, lip, fore, frontY - 0.65, frontY - 0.37, pale);
  quad4(
    out,
    'roof',
    p(a, frontY - 0.34, fore),
    p(b, frontY - 0.34, fore),
    p(b, rearY - 0.34, back),
    p(a, rearY - 0.34, back),
    underside,
  );
  const h = (y) => site.fieldY + y;
  fbox(
    out,
    'frame',
    face,
    a - 0.23,
    b + 0.23,
    h(frontY - 2.44),
    h(top),
    fore - 0.72,
    fore + 0.3,
    chalk,
    { bottom: true },
  );
  fbox(out, 'frame', face, a, b, h(rearY - 0.64), h(rearY + 0.06), back - 0.4, back + 0.11, pale, {
    bottom: true,
  });
  for (const x of [a + 1.04, b - 1.04]) {
    fbox(
      out,
      'wall',
      face,
      x - 1.36,
      x + 1.36,
      h(deck - 3.35),
      h(frontY - 0.7),
      fore - 0.61,
      fore + 2.46,
      pale,
    );
    if (level >= 2)
      for (const y of [9.8, 17.2, 24.6])
        fbox(
          out,
          'frame',
          face,
          x - 1.42,
          x + 1.42,
          h(y),
          h(y + 0.14),
          fore - 0.67,
          fore + 2.56,
          underside,
        );
  }
  if (level > 0) {
    const girders = level === 1 ? 5 : level === 2 ? 10 : 15;
    for (let j = 0; j < girders; j++) {
      const u = mix(a + 0.6, b - 0.6, j / (girders - 1));
      beam(
        out,
        'frame',
        p(u, frontY - 2.23, fore),
        p(u, rearY - 1.91, back - 1.7),
        0.24,
        0.24,
        steel,
      );
      if (level < 2) continue;
      beam(
        out,
        'frame',
        p(u, frontY - 0.35, fore),
        p(u, rearY - 0.39, back - 1.7),
        0.19,
        0.19,
        steel,
      );
      for (let i = 0; i < (level === 3 ? 5 : 3); i++) {
        const segments = level === 3 ? 5 : 3,
          l = i / segments,
          r = (i + 1) / segments;
        beam(
          out,
          'frame',
          p(u, mix(frontY - 2.21, rearY - 1.92, l), mix(fore, back - 1.7, l)),
          p(u, mix(frontY - 0.42, rearY - 0.39, r), mix(fore, back - 1.7, r)),
          0.105,
          0.105,
          steel,
        );
      }
    }
  }

  const end = stand.side[0] === 'u';
  const first = end ? 62.1 : 40.55;
  const edge = end ? 117 : 92;
  const middle = mix(first, edge, 0.56);
  const span = [a + 3.73, b - 3.73];
  straightTier(
    out,
    s,
    { span, depth: [first, middle], height: [0.83, 13.39], rows: 26 },
    blues,
    level,
  );
  straightTier(
    out,
    s,
    { span, depth: [middle + 2, Math.min(edge, back - 4.7)], height: [16.8, 25.65], rows: 23 },
    blues,
    level,
  );
  if (level > 0) {
    fbox(out, 'concrete', face, span[0], span[1], h(12.96), h(14.11), middle, middle + 1.75, slab);
    fbox(
      out,
      'glass',
      face,
      span[0],
      span[1],
      h(14.05),
      h(16.13),
      middle + 1.59,
      middle + 1.79,
      glass,
    );
  }
}

function build(out, level) {
  markedFootballPitch(out, withFootprintCaps(out), frame, site, level);
  perimeter(out, level);
  for (const stand of site.stands) canopy(out, stand, level);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -8, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -8, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -8, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -8 });
export const buildMaster = buildCloseup;
