import { createRequire } from 'node:module';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { markedAmericanFootballField } from '../../../../../structure-catalog/american-football-geometry.mjs';
import {
  footballFrame,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import { standFrame } from '../../../../../structure-catalog/grandstand-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

const clip = createRequire(
  new URL('../../../../../../../../packages/terrain/package.json', import.meta.url),
)('polygon-clipping');

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.91 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.83 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.76 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#e5eeec', roughness: 0.38 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#fffef5', roughness: 0.94 },
};

const white = rgb('e0e2d7'),
  pale = rgb('c9d0c9'),
  ivory = rgb('d5d8cd'),
  steel = rgb('a6b5b5');
const darker = rgb('657780'),
  wall = rgb('b0af9f'),
  foundations = rgb('989c96');
const lightGlass = rgb('67848d'),
  darkGlass = rgb('485f6b'),
  navy = rgb('385267');
const red = rgb('9c4049'),
  screen = rgb('293a44'),
  slate = rgb('5b6770');
const colors = ['536376', '43566a', '506072', '62454e', '486074', '3d5266'].map(rgb);
const frame = footballFrame(site);
const { p, xy } = frame;
const [openingLength, openingWidth] = site.opening;
const track = site.trackLength / 2;
const top = site.roofHeight;
const grade = site.externalGrade - site.fieldY;
const h = (y) => site.fieldY + y;
const exterior = site.apron;
const shell = exterior.map(([u, v]) => [u * 0.995, v * 0.996]);

function envelope(out, mesh, level) {
  const band = (slot, a, lo, b, hi, tint) => stadiumBand(out, slot, frame, a, lo, b, hi, tint);
  band('concrete', exterior, -4.1, exterior, grade + 13.85, foundations);
  band('glass', exterior, grade + 13.85, shell, grade + 33.65, darkGlass);
  band('wall', shell, grade + 33.65, shell, level === 0 ? 55.58 : 49.35, wall);
  if (level > 0) band('wall', shell, 49.35, shell, 55.58, pale);
  if (level > 1) {
    const lining = shell.map(([u, v]) => [u * 0.994, v * 0.994]);
    band('wall', lining, 57.28, lining, grade + 33.48, pale);
    band('glass', lining, grade + 33.48, lining, grade + 13.85, darkGlass);
  }
  if (level > 0)
    for (const y of [grade + 13.65, grade + 23.48, grade + 33.55, 49.16, 55.54])
      band('frame', shell, y, shell, y + 0.38, darker);

  for (const [i, post] of site.towerLimits.entries()) {
    const outline = post.map((q) => xy(...q));
    extrude(mesh, 'wall', outline, h(grade - 5.6), h(68.73), foundations, {
      topSlot: 'metal',
      topColor: pale,
    });
    if (level < 2) continue;
    const side = wallFace(outline[1], outline[2]);
    fbox(out, 'frame', side, 0.11, side.length - 0.11, h(55.38), h(58.82), -0.12, 0.27, steel);
    if (i % 2 === 0)
      fbox(
        out,
        'glass',
        side,
        2.37,
        side.length - 2.37,
        h(grade + 15.9),
        h(grade + 32.64),
        -0.09,
        0.089,
        lightGlass,
      );
  }
  if (level === 0) return;
  for (const [i, a] of shell.entries()) {
    const b = shell[(i + 1) % shell.length];
    if ((Math.abs(a[0]) + Math.abs(b[0])) * 0.5 > 122) continue;
    const face = wallFace(xy(...a), xy(...b)),
      length = face.length;
    if (length < 4.2) continue;
    const count = Math.max(1, Math.round(length / (level === 3 ? 6.7 : 11.4)));
    for (let j = 0; j < count; j++) {
      const start = mix(0, length, j / count),
        stop = mix(0, length, (j + 1) / count);
      fbox(
        out,
        'frame',
        face,
        start + 0.31,
        start + 0.52,
        h(grade + 13.86),
        h(55.4),
        -0.11,
        0.18,
        darker,
      );
      if (level < 2) continue;
      fbox(
        out,
        'glass',
        face,
        start + 0.58,
        stop - 0.44,
        h(grade + 1.51),
        h(grade + 8.68),
        0.026,
        0.096,
        lightGlass,
      );
      if (level === 3 && j % 3 === 0)
        fbox(
          out,
          'frame',
          face,
          start + 0.41,
          stop - 0.31,
          h(grade + 7.83),
          h(grade + 8.28),
          0.1,
          0.68,
          steel,
        );
    }
  }
}

const half = 125.23;
/** How far out the fixed roof over each long side reaches, along the stadium. */
const outer = (u) => {
  const t = u / half;
  return 112.18 - 35.4 * t * t;
};

/** Flat decks over the corner blocks, and walls up from them to the ends of the raised roofs. */
function corners(out, mesh, level) {
  const deck = 55.3,
    inner = openingWidth - 0.9,
    lip = openingWidth + 0.79;
  const cap = (ring) =>
    mesh.addCap(
      'membrane',
      '',
      ring.map((q) => xy(...q)),
      [],
      () => h(deck),
      [0, 1, 0],
      (q) => q,
      ivory,
    );
  if (level === 0) {
    // From afar: the four blocks beside the roof and the four corners by the towers.
    for (const block of [
      [11, 12, 13, 14],
      [29, 30, 31, 32],
      [44, 45, 46, 47],
      [62, 63, 0, 1],
    ])
      cap(block.map((i) => shell[i]));
    for (const corner of [
      [15, 16, 17],
      [28, 27, 26],
      [48, 49, 50],
      [61, 60, 59],
    ]) {
      const [a, b, c] = corner.map((i) => shell[i]);
      const v = Math.sign(c[1]) * inner;
      cap([a, b, c, [c[0], v], [Math.sign(c[0]) * half, v]]);
    }
  } else {
    const arc = Array.from({ length: 29 }, (_, i) => {
      const u = mix(-half, half, i / 28);
      return [u, outer(u) - 0.6];
    });
    const roofed = [...arc, ...arc.toReversed().map(([u, v]) => [u, -v])];
    const panels = [
      [-138.6, -inner],
      [138.6, -inner],
      [138.6, inner],
      [-138.6, inner],
    ];
    const open = clip.difference([shell], [roofed], [panels], ...site.towerLimits.map((q) => [q]));
    for (const [closed] of open) {
      const ring = closed.slice(0, -1);
      const area = ring.reduce((sum, [u, v], i) => {
        const [w, x] = ring[(i + 1) % ring.length];
        return sum + (u * x - v * w) / 2;
      }, 0);
      if (Math.abs(area) > 12) cap(ring);
    }
  }
  const edge = top - 7.83 * (inner / openingWidth) ** 2;
  for (const u of [-half, half])
    for (const side of [-1, 1]) {
      const end = Math.sign(u) * 138.6;
      for (const [[ua, va, ya], [ub, vb, yb]] of [
        [
          [u, outer(u), 62.35],
          [u, lip, 73.3],
        ],
        [
          [u, lip, 73.3],
          [u, inner, edge],
        ],
        [
          [u, inner, edge],
          [end, inner, edge],
        ],
      ].slice(0, level === 0 ? 1 : 3)) {
        const quad = [
          p(ua, deck, side * va),
          p(ub, deck, side * vb),
          p(ub, yb, side * vb),
          p(ua, ya, side * va),
        ];
        if (u * side < 0) quad.reverse();
        quad4(out, 'wall', ...quad, steel);
      }
    }
}

function fixedSides(out, level) {
  const count = [8, 13, 20, 28][level];
  for (const side of [-1, 1])
    for (let i = 0; i < count; i++) {
      const a = mix(-half, half, i / count),
        b = mix(-half, half, (i + 1) / count);
      const v0 = side * outer(a),
        v1 = side * outer(b),
        lip = side * (openingWidth + 0.79);
      const loft = (u, v) => (v === lip ? 73.3 : 61.05 + (Math.abs(u) / half) * 1.3);
      const quad = [p(a, loft(a, v0), v0), p(b, loft(b, v1), v1), p(b, 73.3, lip), p(a, 73.3, lip)];
      if (side < 0) quad.reverse();
      quad4(out, 'metal', ...quad, i % 4 === 1 ? pale : white);
      const fascia = [
        p(a, loft(a, v0) - 8.62, v0),
        p(b, loft(b, v1) - 8.62, v1),
        p(b, loft(b, v1), v1),
        p(a, loft(a, v0), v0),
      ];
      if (side < 0) fascia.reverse();
      quad4(out, 'wall', ...fascia, steel);
      if (level >= 2) {
        beam(out, 'frame', p(a, loft(a, v0) + 0.08, v0), p(a, 73.42, lip), 0.112, 0.122, pale);
        const below = quad.map(([x, y, z]) => [x, y - 1.18, z]).reverse();
        quad4(out, 'metal', ...below, slate);
      }
    }
}

function parkedPanels(out, level) {
  const strips = [4, 6, 10, 14][level],
    sections = [2, 3, 5, 6][level];
  const panelHeight = (v) => {
    const s = v / openingWidth;
    return top - 7.83 * s * s;
  };
  for (const end of [-1, 1]) {
    const [u0, u1] = end < 0 ? [-138.6, -openingLength] : [openingLength, 138.6];
    for (let i = 0; i < strips; i++) {
      const a = mix(-openingWidth, openingWidth, i / strips),
        b = mix(-openingWidth, openingWidth, (i + 1) / strips);
      for (let j = 0; j < sections; j++) {
        const l = mix(u0, u1, j / sections),
          r = mix(u0, u1, (j + 1) / sections);
        quad4(
          out,
          'membrane',
          p(l, panelHeight(b), b),
          p(r, panelHeight(b), b),
          p(r, panelHeight(a), a),
          p(l, panelHeight(a), a),
          (j + i) % 4 === 0 ? ivory : white,
        );
        if (level >= 2)
          quad4(
            out,
            'membrane',
            p(r, panelHeight(b) - 1.1, b),
            p(l, panelHeight(b) - 1.1, b),
            p(l, panelHeight(a) - 1.1, a),
            p(r, panelHeight(a) - 1.1, a),
            steel,
          );
      }
      const edge = end * openingLength;
      const side = [
        p(edge, panelHeight(a) - 2.03, a),
        p(edge, panelHeight(b) - 2.03, b),
        p(edge, panelHeight(b), b),
        p(edge, panelHeight(a), a),
      ];
      if (end < 0) side.reverse();
      quad4(out, 'frame', ...side, pale);
      const outside = end * 138.6;
      const gable = [
        p(outside, 54.85, a),
        p(outside, 54.85, b),
        p(outside, panelHeight(b), b),
        p(outside, panelHeight(a), a),
      ];
      if (end > 0) gable.reverse();
      quad4(out, 'glass', ...gable, lightGlass);
      if (level >= 2)
        beam(
          out,
          'frame',
          p(u0, panelHeight(a) + 0.075, a),
          p(u1, panelHeight(a) + 0.075, a),
          0.134,
          0.139,
          steel,
        );
    }
  }
}

function trusses(out, level) {
  const lower = 63.89,
    upper = 76.71;
  const columns = [1, 11, 16, 22][level];
  for (const side of [-1, 1]) {
    const d = side * (openingWidth + 0.03);
    for (const height of [lower, upper]) {
      beam(
        out,
        'frame',
        p(-track, height, d),
        p(track, height, d),
        height === upper ? 1.29 : 1.55,
        1.63,
        pale,
      );
      if (level >= 2)
        beam(
          out,
          'frame',
          p(-track, height, d + side * 2.07),
          p(track, height, d + side * 2.07),
          0.87,
          0.9,
          steel,
        );
    }
    if (level === 0) continue;
    for (let i = 0; i < columns; i++) {
      const a = mix(-track, track, i / columns),
        b = mix(-track, track, (i + 1) / columns);
      beam(out, 'frame', p(a, lower + 0.6, d), p(b, upper - 0.52, d), 0.62, 0.69, steel);
      beam(out, 'frame', p(b, lower + 0.55, d), p(b, upper - 0.45, d), 0.52, 0.58, pale);
      if (level === 3)
        beam(
          out,
          'frame',
          p(b, lower + 0.86, d + side * 1.91),
          p(a, upper - 0.61, d + side * 1.95),
          0.48,
          0.51,
          steel,
        );
    }
    for (const u of [-track, track]) {
      beam(out, 'frame', p(u, 61.3, d), p(u, 77.61, d), 1.37, 1.22, pale);
      if (level > 1)
        beam(out, 'frame', p(u, 67.12, d), p(u * 0.925, 76.85, d + side * 1.45), 0.81, 0.75, pale);
    }
  }
}

function stands(out, level) {
  for (const tier of [
    { front: [64.4, 35.2, 10.3], back: [84.61, 58.54, 19.8], height: [1.26, 21.01], rows: 32 },
    { front: [86.6, 60.4, 20.9], back: [99.4, 74.47, 23.8], height: [25.47, 35.41], rows: 18 },
    { front: [101.2, 76.73, 25.1], back: [119.21, 93.55, 37.74], height: [41.01, 57.11], rows: 29 },
  ])
    spectatorTier(out, frame, tier, colors, level);
  if (level > 0) {
    const ribbon = roundedStand([86, 60.05, 21.0], 4, 2);
    stadiumBand(out, 'glass', frame, ribbon, 23.52, ribbon, 22.38, red);
    stadiumBand(out, 'glass', frame, ribbon, 25.31, ribbon, 23.61, darkGlass);
  }
  for (const side of ['u-', 'u+']) {
    const { face } = standFrame(site, side);
    fbox(out, 'frame', face, -43.21, 43.21, h(40.4), h(57.16), 99.69, 101.84, darker, {
      bottom: true,
    });
    fbox(out, 'glass', face, -42.21, 42.21, h(41.07), h(57.07), 99.52, 99.69, screen);
    if (level >= 2) fbox(out, 'glass', face, -41.76, 41.76, h(41.35), h(42.17), 99.39, 99.51, navy);
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  markedAmericanFootballField(out, mesh, frame, site, level, navy);
  stands(out, level);
  envelope(out, mesh, level);
  fixedSides(out, level);
  corners(out, mesh, level);
  parkedPanels(out, level);
  trusses(out, level);
}

export const buildSkyline = layered(outward((out) => build(out, 0), { maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3)));
export const buildMaster = buildCloseup;
