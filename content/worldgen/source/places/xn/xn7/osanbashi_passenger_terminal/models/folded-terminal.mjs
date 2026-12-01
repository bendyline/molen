/** Original longitudinal fold study based on the Port of Yokohama's terminal plan. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { graph: 'wood_plain', slot: 'roof', roughness: 0.83, metallic: 0 },
  quay: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  shell: { graph: 'metal_painted', slot: 'wall', roughness: 0.68, metallic: 0.2 },
  rails: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.33 },
  turf: {
    localRef: 'palette:#ffffff',
    name: 'roof terrace planting',
    slot: 'roof',
    roughness: 0.98,
    metallic: 0,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'terminal smoked glass',
    slot: 'window',
    roughness: 0.25,
    metallic: 0.13,
  },
};

const timber = [0.58, 0.43, 0.31];
const grass = [0.23, 0.43, 0.19];
const apron = [0.54, 0.56, 0.54];
const retained = [0.34, 0.37, 0.38];
const rib = [0.19, 0.24, 0.25];
const canopy = [0.48, 0.51, 0.5];
const frame = [0.54, 0.58, 0.56];
const glazing = [0.096, 0.17, 0.19];
const up = [0, 1, 0];

// z, Yamashita half width, Shinko half width, path lateral offset, and roof heights.
// Height and width are constrained by the published envelope. The breaklines are visual estimates.
const foldStations = [
  [-190, 28, 30, -2, [7, 8.1, 8.5, 8.7, 8.6, 9.2, 8.9, 8.4, 7.8]],
  [-173, 34, 35, -4, [7.5, 9, 10.8, 9.9, 9.1, 10.6, 12.9, 11.9, 8.4]],
  [-148, 35, 35, -6, [8.1, 9.3, 12, 10.1, 8.9, 12.6, 15, 12.8, 8.8]],
  [-107, 35, 35, -3, [8.5, 10, 13.4, 10.4, 8.6, 11.2, 14.3, 11.6, 8.3]],
  [-61, 35, 35, 3, [8.2, 10.6, 14, 11.3, 8.7, 10.1, 12.7, 10.7, 7.7]],
  [-21, 35, 35, 6, [7.6, 9.9, 13.1, 11.2, 9, 9.9, 11.6, 10.5, 7.9]],
  [21, 35, 35, 6, [7.7, 9.1, 12.2, 10.4, 8.6, 10, 12.7, 11.6, 8.6]],
  [58, 35, 35, 2, [8.1, 8.9, 10.7, 9.4, 8, 10.6, 14.3, 12.1, 9.1]],
  [91, 35, 35, -4, [8.3, 8.5, 9.5, 8.6, 7.9, 9.7, 13.2, 11.7, 8.8]],
  [122, 34, 35, -6, [7.4, 7.9, 8.7, 8.4, 8, 9.5, 11.1, 9.6, 8.2]],
  [149, 33, 35, -5, [7.1, 7.7, 8.2, 8.9, 8.5, 9.1, 9.5, 8.9, 8.1]],
  [174, 33, 34, -2, [6.5, 7.6, 8.1, 8.4, 8.7, 8.4, 8.4, 8.3, 7.4]],
  [197, 31, 32, 2, [5.8, 6.9, 7.1, 7.9, 8.2, 7.9, 7.6, 7.1, 6.2]],
  [205, 24, 26, 2, [5.6, 6, 6.6, 7.1, 7.4, 7, 6.6, 6.1, 5.4]],
];
const quayStations = [
  [-215, -32, 33],
  [-193, -44, 48],
  [-158, -50, 50],
  [143, -50, 50],
  [198, -48, 48],
  [215, -35, 36],
];
const crossBreaks = [-1, -0.86, -0.69, -0.27, 0, 0.26, 0.68, 0.85, 1];
const lerp = (a, b, t) => a + (b - a) * t;
const tint = (color, value) => color.map((component) => component * value);
const shift = ([x, y, z], dx, dy, dz) => [x + dx, y + dy, z + dz];
const between = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

function orient(points, direction) {
  const normal = normalFor(...points.slice(0, 3));
  const dot = normal.reduce((sum, n, axis) => sum + n * direction[axis], 0);
  return dot >= 0 ? points : [...points].reverse();
}

function tri(out, surface, points, direction, color) {
  const face = orient(points, direction);
  out.addTriangle(
    surface,
    'palette:#ffffff',
    face,
    normalFor(...face),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function plate(out, surface, [a, b, c, d], direction, color) {
  tri(out, surface, [a, b, c], direction, color);
  tri(out, surface, [a, c, d], direction, color);
}

function roofSection([z, left, right, path, heights]) {
  return crossBreaks.map((t, i) => {
    const crown = 1 - t * t;
    const landsideNose = Math.max(0, 1 - (z + 190) / 26) * (3 * t - 5.4 * crown);
    const seawardNose = Math.max(0, 1 - (205 - z) / 23) * (2.3 * t + 2.4 * crown);
    return [
      path + (t < 0 ? left + path : right - path) * t,
      heights[i],
      z + landsideNose + seawardNose,
    ];
  });
}

function apronSlab(out) {
  const rows = quayStations.map(([z, left, right]) => [
    [left, 0.38, z],
    [right, 0.38, z],
  ]);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [a, b] = rows[i];
    const [d, c] = rows[i + 1];
    plate(out, 'quay', [a, b, c, d], up, apron);
  }
  const perimeter = [...rows.map((row) => row[0]), ...rows.map((row) => row[1]).reverse()];
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i];
    const b = perimeter[(i + 1) % perimeter.length];
    const lower = ([x, , z]) => [x, 0, z];
    plate(out, 'quay', [a, b, lower(b), lower(a)], [a[2] - b[2], 0, b[0] - a[0]], retained);
  }
}

function roofPanel(out, a, b, c, d, band, segment) {
  // The banks coincide with two connected roof lanes. Taper the lawns at their ends.
  const lawn =
    (band === 2 && segment >= 1 && segment <= 8) || (band === 5 && segment >= 1 && segment <= 7);
  const variation = 0.95 + 0.025 * ((segment + 2 * band) % 4);
  if (!lawn) {
    plate(out, 'deck', [a, b, c, d], up, tint(timber, variation));
    return;
  }
  const start = segment === 1;
  const end = segment === (band === 2 ? 8 : 7);
  const cutB = start ? between(a, b, 0.42) : b;
  const cutA = start ? between(a, b, 0.24) : a;
  const cutC = end ? between(d, c, 0.77) : c;
  const cutD = end ? between(d, c, 0.57) : d;
  if (start) {
    tri(out, 'deck', [a, cutA, d], up, timber);
    tri(out, 'deck', [cutB, b, c], up, timber);
  }
  if (end) {
    tri(out, 'deck', [a, cutD, d], up, timber);
    tri(out, 'deck', [b, c, cutC], up, timber);
  }
  plate(out, 'turf', [cutA, cutB, cutC, cutD], up, tint(grass, variation));
}

function walls(out, rows, detailed) {
  for (const side of [0, 8]) {
    const sign = side ? 1 : -1;
    for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i][side];
      const b = rows[i + 1][side];
      const direction = [sign, 0, 0];
      const inset = -1.6 * sign;
      const lowA = [a[0] + inset, 2.75, a[2]];
      const lowB = [b[0] + inset, 2.75, b[2]];
      const highA = [a[0] + inset, a[1] - 1.25, a[2]];
      const highB = [b[0] + inset, b[1] - 1.25, b[2]];
      const hemA = shift(a, 0, -0.83, 0);
      const hemB = shift(b, 0, -0.83, 0);
      plate(out, 'shell', [a, b, hemB, hemA], direction, tint(canopy, 0.98 + 0.035 * (i % 3)));
      plate(out, 'shell', [hemA, hemB, highB, highA], [0, -1, 0], rib);
      plate(
        out,
        'glass',
        [highA, highB, lowB, lowA],
        direction,
        tint(glazing, 0.84 + 0.09 * (i % 4)),
      );
      plate(
        out,
        'quay',
        [lowA, lowB, [lowB[0], 0.38, b[2]], [lowA[0], 0.38, a[2]]],
        direction,
        retained,
      );
      const count = Math.max(1, Math.ceil((b[2] - a[2]) / (detailed ? 4.3 : 11)));
      for (let p = 0; p < count; p++) {
        const t = p / count;
        const upper = shift(between(highA, highB, t), sign * 0.055, 0, 0);
        const lower = [upper[0], 2.75, upper[2]];
        plate(
          out,
          'rails',
          [upper, shift(upper, 0, 0, 0.075), shift(lower, 0, 0, 0.075), lower],
          direction,
          rib,
        );
      }
    }
  }
  for (const seaward of [false, true]) {
    const row = seaward ? rows.at(-1) : rows[0];
    const sign = seaward ? 1 : -1;
    for (let i = 0; i + 1 < row.length; i++) {
      const a = row[i];
      const b = row[i + 1];
      const direction = [0, 0, sign];
      const hemA = shift(a, 0, -0.85, 0);
      const hemB = shift(b, 0, -0.85, 0);
      const recessedA = shift(hemA, 0, -0.52, -sign * 4.25);
      const recessedB = shift(hemB, 0, -0.52, -sign * 4.25);
      const sillA = [a[0], 1.0, recessedA[2]];
      const sillB = [b[0], 1.0, recessedB[2]];
      plate(out, 'shell', [a, b, hemB, hemA], direction, canopy);
      plate(out, 'shell', [hemA, hemB, recessedB, recessedA], [0, -1, 0], rib);
      plate(
        out,
        'glass',
        [recessedA, recessedB, sillB, sillA],
        direction,
        tint(glazing, 0.93 + 0.06 * (i % 3)),
      );
      plate(
        out,
        'quay',
        [sillA, sillB, [b[0], 0.38, sillB[2]], [a[0], 0.38, sillA[2]]],
        direction,
        retained,
      );
      const count = detailed ? 5 : 2;
      for (let j = 0; j < count; j++) {
        const t = j / count;
        const upper = shift(between(recessedA, recessedB, t), 0, 0, sign * 0.06);
        const lower = [upper[0], 1.0, upper[2]];
        plate(
          out,
          'rails',
          [upper, shift(upper, 0.16, 0, 0), shift(lower, 0.16, 0, 0), lower],
          direction,
          rib,
        );
      }
    }
  }
}

function ramp(out, edge, toe, sign) {
  // A wider outer foot and a narrow head connect each deck edge to its lower apron.
  const foot = [
    [toe[0] - 4.4, 0.41, toe[1]],
    [toe[0] + 4.4, 0.41, toe[1]],
  ];
  const head = [shift(edge, -2.9, -0.09, 0), shift(edge, 2.9, -0.09, 0)];
  plate(out, 'deck', [foot[0], foot[1], head[1], head[0]], up, tint(timber, 1.08));
  for (const side of [0, 1]) {
    const a = foot[side];
    const b = head[side];
    const facing = [side ? 1 : -1, 0, 0];
    plate(out, 'shell', [a, b, shift(b, 0, -0.66, 0), shift(a, 0, -0.035, 0)], facing, canopy);
    plate(
      out,
      'rails',
      [shift(a, 0, 0.98, 0), shift(b, 0, 0.98, 0), shift(b, 0, 0.9, 0), shift(a, 0, 0.9, 0)],
      facing,
      frame,
    );
    for (let i = 0; i < 8; i++) {
      const base = between(a, b, i / 8);
      plate(
        out,
        'rails',
        [
          base,
          shift(base, 0, 0, sign * 0.1),
          shift(base, 0, 0.92, sign * 0.1),
          shift(base, 0, 0.92, 0),
        ],
        facing,
        frame,
      );
    }
  }
}

function railEdges(out, rows, detailed) {
  for (const side of [0, 8]) {
    const sign = side ? 1 : -1;
    for (let i = 0; i + 1 < rows.length; i++) {
      const a = shift(rows[i][side], -sign * 0.18, 1.01, 0);
      const b = shift(rows[i + 1][side], -sign * 0.18, 1.01, 0);
      plate(
        out,
        'rails',
        [a, b, shift(b, 0, -0.07, 0), shift(a, 0, -0.07, 0)],
        [sign, 0, 0],
        frame,
      );
      const steps = Math.max(1, Math.ceil((b[2] - a[2]) / (detailed ? 2.9 : 7.5)));
      for (let j = 0; j < steps; j++) {
        const t = j / steps;
        const top = between(a, b, t);
        plate(
          out,
          'rails',
          [top, shift(top, 0, 0, 0.058), shift(top, 0, -1, 0.058), shift(top, 0, -1, 0)],
          [sign, 0, 0],
          frame,
        );
      }
    }
  }
}

function quayFittings(out) {
  for (const sign of [-1, 1]) {
    for (let z = -154; z <= 176; z += 22) {
      const x = 47.2 * sign;
      box(out, 'rails', [x - 0.33, 0.38, z - 0.36], [x + 0.33, 0.75, z + 0.36], rib);
      box(out, 'rails', [x - 0.35, 0.75, z - 0.54], [x + 0.35, 0.93, z + 0.54], rib);
    }
  }
  // Divided, flat pedestrian access plaza along the terminal's landside face.
  quad(
    out,
    'quay',
    [
      [-12, 0.388, -213],
      [-12, 0.388, -195],
      [12, 0.388, -195],
      [12, 0.388, -213],
    ],
    up,
    tint(apron, 0.82),
  );
}

function terminal(out, tier) {
  apronSlab(out);
  const rows = foldStations.map(roofSection);
  for (let i = 0; i + 1 < rows.length; i++) {
    for (let j = 0; j + 1 < rows[i].length; j++) {
      roofPanel(out, rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], j, i);
    }
  }
  if (tier === 'skyline') {
    for (const side of [0, 8]) {
      for (let i = 0; i + 1 < rows.length; i++) {
        const a = rows[i][side];
        const b = rows[i + 1][side];
        plate(
          out,
          'shell',
          [a, b, [b[0], 0.38, b[2]], [a[0], 0.38, a[2]]],
          [side ? 1 : -1, 0, 0],
          canopy,
        );
      }
    }
    for (const row of [rows[0], rows.at(-1)]) {
      for (let i = 0; i + 1 < row.length; i++) {
        const a = row[i];
        const b = row[i + 1];
        plate(
          out,
          'shell',
          [a, b, [b[0], 0.38, b[2]], [a[0], 0.38, a[2]]],
          [0, 0, Math.sign(a[2])],
          glazing,
        );
      }
    }
    return;
  }
  const detailed = tier === 'master';
  walls(out, rows, detailed);
  railEdges(out, rows, detailed);
  ramp(out, rows[1][1], [-25, -212], -1);
  ramp(out, rows[2][7], [28, -210], -1);
  ramp(out, rows.at(-2)[4], [2, 214], 1);
  if (detailed) quayFittings(out);
}

export const buildMaster = (out) => terminal(out, 'master');
export const buildDistrict = (out) => terminal(out, 'district');
export const buildSkyline = (out) => terminal(out, 'skyline');
