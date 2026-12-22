import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  drawAthleticsStadium,
  seatingSurfaces,
} from '../../../../../structure-catalog/olympic-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['concrete', 'glass', 'frame'];

export const surfaces = seatingSurfaces;
const blue = rgb('4c748d'),
  dark = rgb('425d70'),
  bright = rgb('9fa7a0'),
  apron = rgb('989583');
const glass = rgb('536874'),
  bronze = rgb('9f8b66');
const silver = ['acb5b1', 'b5bcb5', 'aab1ad', 'b3b8b0'].map(rgb);
const design = {
  track: rgb('536679'),
  decks: [[0.015, 0.894, 1.09, 17.95]],
  seats: ['4e6780', '51677d', '4a5f77', '596d81', 'a49063', '516982'].map(rgb),
  wall: apron,
  streetGrade: site.streetGrade,
  apron: site.streetGrade + 0.48,
  gallery: [3.91, 8.4, 12.76],
  columnWidth: 0.73,
  innerRise: 0.89,
  roofTop: ({ outer: [u] }) => site.outerHeight + Math.sin(u / 82) * 0.31,
  roofTint: (_s, i) => silver[Math.floor(i / 2) % silver.length],
  fascia: () => ({ slot: 'wall', base: 20.95, tint: bronze }),
  stairs: ({ outer: [u, v] }) => Math.abs(v) > 78 && Math.abs(u) < 43,
};
const edge = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const shift = (q, y) => [q[0], q[1] + y, q[2]];

function skylineStay(out, a, b) {
  const A = [a[0] - 0.23, a[1], a[2]],
    B = [a[0] + 0.23, a[1], a[2]];
  tri(out, 'frame', A, B, b, blue);
  tri(out, 'frame', B, A, b, blue);
}

function steelWork(out, frame, level) {
  const step = [12, 6, 5, 5][level],
    sections = site.sections.filter((_, i) => i % step === 0);
  const p = (q, h) => frame.p(q[0], h, q[1]);
  const outside = (s) => s.outer.map((n) => n * (1 + 3.05 / Math.hypot(...s.outer)));
  for (const [i, s] of sections.entries()) {
    const next = sections[(i + 1) % sections.length],
      q = outside(s),
      dest = outside(next);
    const ground = Math.min(site.streetGrade + 0.41, s.grade + 0.077);
    const a = p(q, ground),
      b = p(q, 20.28),
      c = p(edge(q, dest, 0.47), 20.28);
    const d = p(edge(q, dest, 0.94), 20.28),
      tip = p(q, 30.82 + 0.46 * Math.cos(i * 1.17));
    if (level === 0) {
      for (const [x, y] of [
        [a, tip],
        [tip, c],
        [b, d],
      ])
        skylineStay(out, x, y);
      continue;
    }
    beam(out, 'frame', a, b, 0.49, 0.56, blue);
    beam(out, 'frame', b, tip, 0.23, 0.28, blue);
    beam(out, 'frame', b, p(dest, 20.28), 0.26, 0.38, blue);
    beam(out, 'frame', tip, c, 0.18, 0.21, blue);
    beam(out, 'frame', tip, p(edge(s.outer, s.open, 0.36), 24.85), 0.18, 0.21, blue);
    if (level < 2) continue;
    const lower = p(edge(q, dest, 0.48), 14.8);
    beam(out, 'frame', b, lower, 0.18, 0.24, dark);
    beam(out, 'frame', lower, d, 0.18, 0.24, dark);
    beam(out, 'frame', p(q, 15.1), p(dest, 15.1), 0.19, 0.3, blue);
    beam(out, 'frame', a, c, 0.22, 0.32, blue);
    beam(
      out,
      'frame',
      c,
      p(dest, Math.min(site.streetGrade + 0.41, next.grade + 0.077)),
      0.22,
      0.32,
      blue,
    );
    if (level === 3) {
      beam(out, 'frame', shift(tip, -0.08), p(edge(q, dest, 0.74), 20.42), 0.062, 0.061, dark);
      beam(out, 'frame', b, p(edge(s.outer, s.open, 0.18), 21.6), 0.18, 0.18, blue);
    }
  }
}

function entrance(out, mesh, level) {
  const { ring, grade } = site.entrance;
  const h = site.fieldY + grade;
  extrude(mesh, 'wall', ring, h - 1.8, h + 11.65, apron);
  extrude(mesh, 'concrete', ring, h + 11.55, h + 12.24, bright);
  if (level === 0) return;
  for (const [i, p] of ring.entries()) {
    const f = wallFace(p, ring[(i + 1) % ring.length]);
    if (f.length < 7) continue;
    const n = Math.ceil(f.length / (level === 1 ? 6.8 : 3.8));
    for (let j = 0; j < n; j++) {
      const a = (f.length * (j + 0.07)) / n,
        b = (f.length * (j + 0.93)) / n;
      fbox(out, 'glass', f, a, b, h + 0.52, h + 9.77, 0.015, 0.062, glass);
      if (level >= 2)
        fbox(out, 'frame', f, b - 0.04, b + 0.04, h + 0.5, h + 9.86, 0.063, 0.135, blue);
    }
    fbox(out, 'wall', f, 0, f.length, h + 4.6, h + 4.93, 0.047, 0.15, apron);
  }
}

function build(out, level) {
  const { frame, mesh } = drawAthleticsStadium(out, site, design, level);
  steelWork(out, frame, level);
  entrance(out, mesh, level);
}

export const buildSkyline = layered(outward((out) => build(out, 0)), { over: LAYERS });
export const buildDistrict = layered(outward((out) => build(out, 1), { maxTriangles: 4000 }), { over: LAYERS });
export const buildStreet = layered(outward((out) => build(out, 2)), { over: LAYERS });
export const buildCloseup = layered(outward((out) => build(out, 3)), { over: LAYERS });
export const buildMaster = buildCloseup;
