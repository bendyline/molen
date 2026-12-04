/** Nine repeat bays beneath the Kikaya Hill sanctuary's ribbed dome. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import terraceGrade from './retained-terrace-grade.json' with { type: 'json' };

export const surfaces = {
  lawn: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.98, metallic: 0 },
  masonry: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  terrace: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.63, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.35, metallic: 0.05 },
};

const limestone = [0.76, 0.68, 0.51];
const edge = [0.78, 0.737, 0.59];
const paving = [0.6, 0.583, 0.52];
const green = [0.203, 0.383, 0.234];
const seam = [0.13, 0.26, 0.158];
const amber = [0.19, 0.136, 0.071];
const frames = [0.39, 0.295, 0.17];
const tau = Math.PI * 2;
const bays = 9;

const point = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];
const ring = (r, y, n, shift = 0) =>
  Array.from({ length: n }, (_, i) => point(r, y, shift + (i * tau) / n));

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

function shell(out, slot, profile, n, color, shift = 0) {
  const rings = profile.map(([r, y]) => ring(r, y, n, shift));
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      face(out, slot, [rings[j][i], rings[j][next], rings[j + 1][next], rings[j + 1][i]], color);
    }
  }
}

function bayPanel(out, slot, y0, y1, r0, r1, width, angle, shade) {
  const corners = [
    [-width, y0, r0],
    [width, y0, r0],
    [width, y1, r1],
    [-width, y1, r1],
  ];
  face(
    out,
    slot,
    corners.map(([x, y, z]) => [
      x * Math.cos(angle) + z * Math.sin(angle),
      y,
      z * Math.cos(angle) - x * Math.sin(angle),
    ]),
    shade,
  );
}

function gardenApproach(out, skyline) {
  const count = skyline ? 9 : 18;
  const inner = ring(18.7, -0.023, count, -Math.PI / bays);
  const lawnEdge = ring(22.7, -0.035, count, -Math.PI / bays);
  const slopeToe = terraceGrade.toe.filter((_, i) => !skyline || i % 2 === 0);
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    face(out, 'lawn', [inner[i], lawnEdge[i], lawnEdge[next], inner[next]], [0.218, 0.316, 0.126]);
    face(
      out,
      'lawn',
      [lawnEdge[i], slopeToe[i], slopeToe[next], lawnEdge[next]],
      [0.199, 0.292, 0.11],
    );
  }
}

function sanctuary(out, tier) {
  gardenApproach(out, tier === 'skyline');
  const many = tier === 'master';
  const details = tier !== 'skyline';
  const centerShift = -Math.PI / bays;
  const domeSegments = many ? 54 : details ? 36 : 18;

  shell(
    out,
    'terrace',
    [
      [18.75, 0],
      [18.75, 0.24],
      [17.83, 0.24],
      [17.83, 0.5],
      [16.91, 0.5],
      [16.91, 0.75],
      [15.98, 0.75],
      [15.98, 0.98],
      [14.8, 0.98],
    ],
    18,
    paving,
    centerShift,
  );
  shell(
    out,
    'masonry',
    [
      [14.8, 0.93],
      [14.8, 4.68],
      [14.55, 5.06],
      [13.35, 8.55],
      [13.35, 9.09],
      [12.68, 9.33],
      [10.18, 17.0],
      [9.48, 17.95],
    ],
    bays,
    limestone,
    centerShift,
  );
  shell(
    out,
    'masonry',
    [
      [9.5, 17.9],
      [9.52, 18.22],
      [8.9, 18.55],
      [7.43, 23.8],
      [6.7056, 24.8],
    ],
    bays,
    edge,
    centerShift,
  );

  for (let i = 0; i < bays; i++) {
    const a = (i * tau) / bays;
    bayPanel(out, 'glass', 1.01, 4.45, 14.09, 14.09, 2.13, a, amber);
    bayPanel(out, 'masonry', 4.43, 4.69, 14.42, 14.42, 2.48, a, edge);
    bayPanel(out, 'glass', 5.29, 8.47, 13.71, 12.69, 1.58, a, amber);
    bayPanel(out, 'glass', 9.24, 16.62, 11.94, 9.71, 1.64, a, amber);
    bayPanel(out, 'glass', 18.58, 23.57, 8.49, 7.06, 0.71, a, amber);
    if (!details) continue;
    for (const offset of many ? [-1.24, -0.42, 0.42, 1.24] : [-0.77, 0.77]) {
      const pa = point(12.02, 9.23, a);
      const pb = point(9.8, 16.68, a);
      const across = [Math.cos(a) * offset, 0, -Math.sin(a) * offset];
      tube(
        out,
        'trim',
        pa.map((v, k) => v + across[k]),
        pb.map((v, k) => v + across[k]),
        many ? 0.065 : 0.11,
        frames,
        4,
      );
    }
    const buttress = a + Math.PI / bays;
    tube(out, 'masonry', point(14.81, 0.98, buttress), point(12.95, 8.98, buttress), 0.28, edge, 4);
    tube(out, 'masonry', point(12.8, 9.09, buttress), point(9.65, 17.94, buttress), 0.205, edge, 4);
  }

  const domeProfile = [
    [6.7056, 24.68],
    [6.7, 25.79],
    [6.53, 27.56],
    [6.04, 29.56],
    [5.23, 31.52],
    [4.2, 33.24],
    [3.04, 34.74],
    [1.81, 36.09],
    [0.66, 37.01],
  ];
  shell(out, 'tile', domeProfile, domeSegments, green, centerShift);
  if (many) {
    for (let i = 0; i < domeProfile.length - 1; i++) {
      for (let j = 0; j < bays; j++) {
        const a = (j * tau) / bays;
        const [r0, y0] = domeProfile[i];
        const [r1, y1] = domeProfile[i + 1];
        tube(out, 'tile', point(r0 + 0.025, y0, a), point(r1 + 0.025, y1, a), 0.044, seam, 4);
      }
    }
  }
  shell(
    out,
    'trim',
    [
      [0.68, 36.99],
      [0.68, 37.43],
      [0.39, 37.67],
      [0.29, 38],
      [0.15, 38.3],
      [0.11, 39.624],
    ],
    9,
    [0.65, 0.565, 0.32],
  );
}

export const buildMaster = (out) => sanctuary(out, 'master');
export const buildDistrict = (out) => sanctuary(out, 'district');
export const buildSkyline = (out) => sanctuary(out, 'skyline');
