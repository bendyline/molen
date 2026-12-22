import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  footballFrame,
  markedFootballPitch,
  mix,
  roundedStand,
  spectatorTier,
  stadiumBand,
} from '../../../../../structure-catalog/football-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.8 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.72 },
  seats: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#cedde5', roughness: 0.46 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.99 },
  mark: { slot: 'trim', localRef: 'palette:#f1f3e9', roughness: 0.93 },
};
const red = ['a04743', '9b4945', '8e4543', 'a84944', 'af534b'].map(rgb);
const checker = ['b8c0c1', 'c1c6c2', 'a3b0b6', '999fa4', 'd3d5cb', 'aeb9bd', 'c7cecb'].map(rgb);
const white = rgb('dcddd2'),
  underside = rgb('a1aaa7'),
  pale = rgb('cdd0c6'),
  gray = rgb('abaea5');
const steel = rgb('c4ceca'),
  slate = rgb('6a7c84'),
  glass = rgb('647d87'),
  earth = rgb('7b807a');
const frame = footballFrame(site),
  { p, xy } = frame;
const along = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const at = ([u, v], y) => p(u, y, v);
const h = (y) => site.fieldY + y;

function canopy(out, level) {
  const stride = [6, 4, 2, 1][level];
  const sections = site.sections.filter((_, i) => i % stride === 0);
  for (const [i, a] of sections.entries()) {
    const b = sections[(i + 1) % sections.length];
    const patch = (slot, x, y, lo, hi, tint) => {
      const A = at(a[x], lo),
        B = at(b[x], lo),
        C = at(b[y], hi),
        D = at(a[y], hi);
      tri(out, slot, A, B, C, tint);
      tri(out, slot, A, C, D, tint);
    };
    patch('roof', 'glass', 'outer', 36.12, 39.0, i % 6 === 4 ? pale : white);
    patch('glass', 'lip', 'glass', 35.72, 36.12, glass);
    patch('frame', 'lip', 'lip', 34.96, 35.72, slate);
    if (level >= 1) {
      patch('roof', 'outer', 'glass', 38.68, 35.88, underside);
      patch('glass', 'glass', 'lip', 35.85, 35.5, slate);
    }
    const atA = a.outer,
      near = a.glass,
      nearB = b.glass;
    if (i % 2 !== 0) continue;
    beam(out, 'frame', at(atA, 38.87), at(atA, 44.9), 0.22, 0.23, steel);
    if (level >= 1) {
      const seat = along(atA, near, 0.48);
      beam(out, 'frame', at(atA, 44.9), at(seat, 37.85), 0.1, 0.103, steel);
      beam(
        out,
        'frame',
        at(atA, 44.9),
        at(along(b.outer, nearB, 0.55), 37.73),
        0.082,
        0.088,
        steel,
      );
    }
    if (level >= 2) {
      beam(out, 'frame', at(atA, 37.53), at(a.lip, 35.17), 0.17, 0.18, steel);
      beam(out, 'frame', at(along(atA, near, 0.42), 36.01), at(a.lip, 35.14), 0.14, 0.126, slate);
    }
  }
}

function exterior(out, level) {
  const stride = [6, 4, 2, 2][level];
  const sections = site.sections.filter((_, i) => i % stride === 0);
  for (const [i, a] of sections.entries()) {
    const b = sections[(i + 1) % sections.length];
    const side = i % 5;
    const point = (section, y, t) => at(along(section.outer, section.foot, t), y);
    const strip = (slot, [lo, hi], [r, s], color) => {
      const A = point(a, lo, r),
        B = point(b, lo, r),
        C = point(b, hi, s),
        D = point(a, hi, s);
      tri(out, slot, B, A, D, color);
      tri(out, slot, B, D, C, color);
    };
    strip('concrete', [-2.8, 7.9], [0.98, 0.91], earth);
    strip('wall', [7.9, 15.2], [0.91, 0.84], side === 2 ? gray : pale);
    strip('roof', [15.2, 23.1], [0.84, 0.52], side === 1 ? steel : white);
    const courses = level === 0 ? 1 : 4;
    for (let j = 0; j < courses; j++) {
      const y0 = mix(23.1, 38.98, j / courses),
        y1 = mix(23.1, 38.98, (j + 1) / courses);
      const a = mix(0.52, -0.006, j / courses),
        b = mix(0.52, -0.006, (j + 1) / courses);
      strip('wall', [y0, y1], [a, b], checker[(i * 3 + j * 5) % checker.length]);
    }
    if (level >= 2) {
      const f = wallFace(xy(...a.foot), xy(...b.foot));
      if (f.length > 3.6) {
        fbox(out, 'glass', f, 0.42, f.length - 0.44, h(1.6), h(6.34), -0.73, -0.39, glass);
        fbox(
          out,
          'frame',
          f,
          f.length * 0.51 - 0.13,
          f.length * 0.51 + 0.13,
          h(1.77),
          h(6.42),
          -0.35,
          -0.22,
          steel,
        );
      }
    }
  }
}

function cornerTerraces(out, mesh, level) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const shape = [
        [86, 93],
        [99, 112],
        [116, 101],
        [121, 80],
        [105, 82],
      ].map(([u, v]) => xy(s * u, t * v));
      extrude(mesh, 'concrete', shape, h(-2.9), h(11.13), gray, {
        topSlot: 'wall',
        topColor: pale,
      });
      if (level === 0) continue;
      const outer = outwardRing(shape);
      for (const [i, a] of outer.entries()) {
        const b = outer[(i + 1) % outer.length],
          f = wallFace(a, b),
          w = f.length;
        fbox(out, 'frame', f, 0.08, w - 0.09, h(10.98), h(11.38), -0.36, 0.12, steel);
        fbox(out, 'glass', f, 0.38, w - 0.45, h(4.65), h(6.62), 0.019, 0.074, glass);
        if (i % 2 === 0)
          fbox(out, 'wall', f, 0.3, w - 0.27, h(11.23), h(15.25), -0.75, 0.03, white);
      }
      if (t === -1)
        for (const [u, v] of [
          [s * 112, t * 74],
          [s * 102, t * 88],
        ]) {
          const point = xy(u, v);
          lathe(
            out,
            'wall',
            point,
            [
              [h(8.9), 2.41, 2.41],
              [h(14.3), 2.41, 2.41],
            ],
            [6, 8, 12, 16][level],
            gray,
          );
        }
    }
  if (level > 0)
    for (const { center, top } of site.stairs)
      lathe(
        out,
        'wall',
        center,
        [
          [h(6.7), 2.72, 2.72],
          [h(top + 1.38), 2.72, 2.72],
        ],
        [6, 10, 14, 20][level],
        pale,
      );
}

function entries(out, mesh, level) {
  for (const { outline, level: grade, top } of site.aux) {
    const lower = Math.min(grade - 1.6, h(-2.9));
    const shape =
      level === 0 && outline.length >= 16 ? outline.filter((_, i) => i % 4 === 0) : outline;
    extrude(mesh, 'concrete', shape, lower, h(top), gray, { topSlot: 'wall', topColor: pale });
    if (level >= 1) {
      const ring = outwardRing(outline);
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length],
          f = wallFace(a, b),
          w = f.length;
        if (w < 3.2) continue;
        fbox(
          out,
          'glass',
          f,
          0.15,
          w - 0.18,
          h(top - 2.8),
          h(top - 0.74),
          0.017,
          0.057,
          i % 3 === 0 ? slate : glass,
        );
      }
    }
  }
  for (const side of [-1, 1]) {
    const sets = side < 0 ? 7 : 3;
    for (let i = 0; i < sets; i++) {
      const du = side < 0 ? 24.96 : 35.1,
        a = (i - (sets - 1) / 2) * du,
        b = a + du * 0.86;
      const lip = side * (side < 0 ? 121 : 112.2),
        rear = side * (side < 0 ? 98.5 : 98.4);
      const y = side < 0 ? 1.65 : 5.9,
        Y = side < 0 ? 19.1 : 17.9;
      const runs = level < 2 ? 2 : 6;
      for (let j = 0; j < runs; j++) {
        const u = mix(a - du * 0.43, b - du * 0.43, j / runs),
          U = mix(a - du * 0.43, b - du * 0.43, (j + 1) / runs);
        const k = j % 2 === 0 ? 0.58 : 0.12;
        const surface = [p(u, y + k, lip), p(U, y + k, lip), p(U, Y + k, rear), p(u, Y + k, rear)];
        if (side < 0) surface.reverse();
        quad4(out, 'roof', ...surface, j % 2 === 0 ? white : pale);
      }
      if (level >= 1)
        for (const u of [a - du * 0.42, b - du * 0.44])
          beam(out, 'frame', p(u, y - 0.22, lip), p(u, Y - 0.21, rear), 0.18, 0.19, steel);
    }
  }
}

function innerConcourse(out, level) {
  const segments = [2, 4, 7, 9][level],
    corners = [1, 2, 3, 4][level];
  const gallery = roundedStand([77.58, 62.04, 20.06], segments, corners).reverse();
  const back = roundedStand([95.0, 81.03, 27.8], segments, corners).reverse();
  stadiumBand(out, 'concrete', frame, gallery, 14.89, gallery, 16.02, gray);
  stadiumBand(out, 'glass', frame, gallery, 16.02, gallery, 18.44, glass);
  stadiumBand(out, 'wall', frame, back, 31.07, back, 37.26, gray);
  if (level < 2) return;
  for (const [i, a] of gallery.entries()) {
    const b = gallery[(i + 1) % gallery.length],
      f = wallFace(xy(...a), xy(...b));
    const w = f.length,
      cells = Math.max(1, Math.round(w / 5.45));
    for (let j = 1; j <= cells; j++) {
      const u = (w * (j - 0.51)) / cells;
      fbox(out, 'frame', f, u - 0.1, u + 0.1, h(16.01), h(18.44), 0.003, 0.12, steel);
    }
  }
}

function build(out, level) {
  const mesh = withFootprintCaps(out);
  const shape =
    level === 0
      ? { ...site, outline: site.sections.filter((_, i) => i % 6 === 0).map((q) => xy(...q.foot)) }
      : site;
  markedFootballPitch(out, mesh, frame, shape, level);
  spectatorTier(
    out,
    frame,
    { front: [58.9, 39.4, 6.4], back: [76.8, 61.1, 19.4], height: [0.64, 15.1], rows: 29 },
    red,
    level,
  );
  spectatorTier(
    out,
    frame,
    { front: [78.2, 64.2, 21.8], back: [94.7, 80.6, 27.65], height: [18.4, 31.3], rows: 32 },
    red,
    level,
  );
  innerConcourse(out, level);
  canopy(out, level);
  exterior(out, level);
  cornerTerraces(out, mesh, level);
  entries(out, mesh, level);
}

export const buildSkyline = layered(outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 }));
export const buildDistrict = layered(outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 }));
export const buildStreet = layered(outward((out) => build(out, 2), { grade: -6, maxTriangles: 16000 }));
export const buildCloseup = layered(outward((out) => build(out, 3), { grade: -6 }));
export const buildMaster = buildCloseup;
