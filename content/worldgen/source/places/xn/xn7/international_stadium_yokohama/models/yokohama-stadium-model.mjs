import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  drawAthleticsStadium,
  seatingSurfaces,
} from '../../../../../structure-catalog/olympic-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = seatingSurfaces;
const ash = rgb('bdbbb0'),
  frameGray = rgb('9c9c92'),
  white = rgb('bdbdb5'),
  dark = rgb('70817f');
const silver = ['aeb3b0', 'b9bdb8', 'b6bbb7', 'b4b8b4'].map(rgb);
const design = {
  track: rgb('a26558'),
  decks: [
    [0.015, 0.418, 1.26, 9.9],
    [0.447, 0.894, 11.68, 25.58],
  ],
  seats: ['526d83', '536d83', '627d8f', '4e687d'].map(rgb),
  wall: ash,
  streetGrade: site.streetGrade,
  apron: -1.86,
  gallery: [4.19, 9.43, 15.61, 20.03],
  columnHeight: 15.41,
  columnWidth: 1.06,
  innerRise: 1.41,
  roofTop: ({ outer: [u] }) => site.outerHeight + 0.18 * Math.cos(u / 40),
  roofTint: (_s, i) => silver[Math.floor(i / 2) % silver.length],
  ribs: true,
  ribColor: white,
  fascia: () => ({ slot: 'wall', base: 26.9, tint: frameGray }),
  stairs: ({ outer: [u, v] }) => Math.abs(u) > 118 || (Math.abs(v) > 92 && Math.abs(u) < 62),
};

function southPromenade(out, frame, level) {
  if (level < 1) return;
  const bounds = [
      [-47.3, 104.3],
      [52.1, 103.7],
    ],
    f = wallFace(...bounds.map((q) => frame.xy(...q)));
  const y = site.fieldY;
  fbox(out, 'concrete', f, 0, f.length, y - 4.1, y - 3.47, -0.86, 0.11, ash);
  const n = level === 1 ? 8 : level === 2 ? 16 : 22;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) * f.length) / n;
    fbox(out, 'wall', f, u - 0.52, u + 0.52, y - 4.35, y + 0.46, -0.59, 0.03, white);
    if (level >= 2)
      fbox(out, 'glass', f, u + 1.17, u + 2.05, y - 3.81, y - 2.85, -0.58, -0.48, dark);
  }
  beam(
    out,
    'frame',
    f.P(0.24, y - 1.45, 0.1),
    f.P(f.length - 0.24, y - 1.45, 0.1),
    0.067,
    0.071,
    white,
  );
}

function build(out, level) {
  const { frame } = drawAthleticsStadium(out, site, design, level);
  southPromenade(out, frame, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['turf'], grade: -10, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['turf'], grade: -10, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['turf'], grade: -10, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['turf'], grade: -10, maxTriangles: 64000 });
export const buildMaster = buildCloseup;
