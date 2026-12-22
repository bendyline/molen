import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  fbox,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  drawAthleticsStadium,
  runningTrack,
  seatingSurfaces,
} from '../../../../../structure-catalog/olympic-stadium-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = seatingSurfaces;
const white = rgb('bcb9ae'),
  cap = rgb('cfccc0'),
  slit = rgb('555f5a');
const timber = rgb('83695b'),
  light = rgb('bfc0b6'),
  dark = rgb('6b716d');
const tin = ['bfc0b5', 'babbb1', 'c1c2b8'].map(rgb);
const west = ({ outer: [u, v] }) => v > 52 && Math.abs(u) < 64;
const design = {
  track: runningTrack,
  decks: [
    [0.012, 0.58, 1.14, 12.52],
    [0.61, 0.922, 13.44, 19.7],
  ],
  seats: ['656a63', '71746b', '696e64', '827e74'].map(rgb),
  wall: white,
  streetGrade: site.streetGrade,
  apron: site.streetGrade + 0.61,
  gallery: [3.2, 8.5],
  columnWidth: 0.76,
  roofTop: ({ outer: [u, v] }) =>
    site.outerHeight - (v > 51 ? Math.max(0, 1 - Math.abs(u) / 83) * 5.02 : 0),
  innerRise: 0.46,
  roofTint: (s, i) => (west(s) ? dark : tin[Math.floor(i / 3) % tin.length]),
  fascia: (s) =>
    west(s)
      ? { slot: 'wall', base: 13.67, tint: white }
      : { slot: 'trim', base: 17.08, tint: timber },
  rodHeight: 2.31,
  stairs: ({ outer: [u, v] }) => u > 68 || (v > 53 && u > 17),
};

function tower(out, mesh, level) {
  const { outline, grade, height } = site.tower;
  const top = grade + height;
  extrude(mesh, 'wall', outline, grade - 1.7, top - 0.34, white);
  extrude(mesh, 'concrete', outline, top - 0.38, top, cap);
  const long = outline.map((p, i) => wallFace(p, outline[(i + 1) % outline.length]));
  const face = long
    .filter((f) => f.length > 4.1)
    .sort(
      (a, b) =>
        b.normal[0] * site.cross[0] +
        b.normal[1] * site.cross[1] -
        (a.normal[0] * site.cross[0] + a.normal[1] * site.cross[1]),
    )[0];
  const middle = face.length * 0.54;
  fbox(
    out,
    'glass',
    face,
    middle - 0.64,
    middle + 0.64,
    grade + 7.58,
    top - 1.35,
    0.011,
    0.04,
    slit,
  );
  if (level >= 1) {
    for (const d of [-0.69, 0.69])
      fbox(
        out,
        'wall',
        face,
        middle + d - 0.09,
        middle + d + 0.09,
        grade + 7.56,
        top - 1.11,
        0.041,
        0.25,
        white,
      );
    const count = [0, 10, 19, 23][level];
    for (let i = 0; i < count; i++) {
      const y = grade + 8.05 + (i * (height - 10.65)) / count;
      fbox(
        out,
        'wall',
        face,
        middle - 0.67,
        middle + 0.67,
        y,
        y + (level === 1 ? 0.44 : 0.29),
        0.034,
        0.16,
        white,
      );
    }
    const base = face.P(middle, top, -1.11),
      tip = [base[0], top + 2.75, base[2]];
    beam(out, 'frame', base, tip, 0.085, 0.085, dark);
    fbox(out, 'frame', face, 0.26, face.length - 0.3, top - 0.71, top - 0.52, 0.017, 0.13, dark);
  }
}

function mainStand(out, frame, level) {
  const face = wallFace(frame.xy(-54.8, 61.1), frame.xy(54.1, 61.1)),
    w = face.length;
  const y = site.fieldY;
  fbox(out, 'wall', face, 0, w, y + 1.92, y + 12.55, -3.3, 0.11, white);
  fbox(out, 'wall', face, -0.32, w + 0.32, y + 12.32, y + 13.2, -3.45, 0.34, cap);
  if (level === 0) return;
  const n = [0, 16, 35, 44][level];
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.52) * w) / n;
    for (const h of [4.51, 7.33])
      fbox(out, 'glass', face, u - 0.52, u + 0.52, y + h, y + h + 1.71, 0.12, 0.136, slit);
    if (level >= 2)
      fbox(out, 'wall', face, u + 0.56, u + 0.76, y + 3.6, y + 10.01, 0.11, 0.29, white);
  }
  fbox(out, 'wall', face, 0, w, y + 9.49, y + 10.42, 0.11, 0.27, light);
}

function build(out, level) {
  const { frame, mesh } = drawAthleticsStadium(out, site, design, level);
  mainStand(out, frame, level);
  tower(out, mesh, level);
}

export const buildSkyline = outward((out) => build(out, 0), { ground: ['turf'], grade: -21, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['turf'], grade: -21, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['turf'], grade: -21, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['turf'], grade: -21 });
export const buildMaster = buildCloseup;
