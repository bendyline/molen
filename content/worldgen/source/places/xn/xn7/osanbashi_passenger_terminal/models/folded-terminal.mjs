/** Original longitudinal fold study using the OSM pier and open deck photographs. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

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
  hallGlass: {
    localRef: 'palette:#eef0ef',
    name: 'event hall dark glass',
    slot: 'window',
    roughness: 0.65,
    metallic: 0.04,
  },
};

const timber = [0.29, 0.237, 0.19];
const grass = [0.13, 0.285, 0.078];
const apron = [0.54, 0.56, 0.54];
const retained = [0.34, 0.37, 0.38];
const rib = [0.19, 0.24, 0.25];
const canopy = [0.48, 0.51, 0.5];
const frame = [0.54, 0.58, 0.56];
const glazing = [0.096, 0.17, 0.19];
const up = [0, 1, 0];
export const quayDeckMeters = 2.62;

// Station, outer roof edges, inside lanes, and dry deck heights in the mean-sea-level frame.
// The roof breaklines generalize the mapped pier, open photos and GSI waterfront profiles.
const foldStations = [
  [
    -216.5,
    -22.4,
    25,
    -6.3,
    10.8,
    [3.09, 3.17, 3.24, 3.32, 3.4, 3.25, 3.32, 3.25, 3.21, 3.14, 3.08],
  ],
  [
    -195,
    -22.8,
    24.2,
    -7.6,
    10.7,
    [3.38, 3.53, 3.78, 4.14, 4.84, 4.49, 4.81, 4.23, 3.82, 3.59, 3.39],
  ],
  [
    -175,
    -23.1,
    23.2,
    -8.8,
    10.5,
    [4.12, 4.64, 5.26, 5.83, 6.55, 5.97, 6.52, 6.02, 5.57, 5.08, 4.28],
  ],
  [
    -158,
    -29.4,
    29.2,
    -9.5,
    10.4,
    [4.6, 6.46, 8.93, 9.31, 9.25, 7.08, 9.32, 9.44, 8.47, 6.41, 4.96],
  ],
  [
    -145,
    -33.0,
    35.6,
    -7.8,
    10.4,
    [5.22, 8.74, 10.42, 10.66, 9.72, 7.82, 9.84, 10.02, 10.3, 8.61, 5.66],
  ],
  [
    -132,
    -33.3,
    36,
    -12.7,
    15.7,
    [7.83, 10.51, 10.68, 10.16, 8.8, 7.93, 9.2, 9.94, 10.62, 11.34, 8.15],
  ],
  [
    -110,
    -33.6,
    35.7,
    -18.4,
    22.1,
    [8.74, 10.87, 11.21, 11.2, 9.73, 8.05, 9.9, 10.65, 11.21, 11.48, 8.96],
  ],
  [
    -94,
    -33.4,
    35.7,
    -10.4,
    15.4,
    [9.19, 11.45, 12.05, 11.91, 10.88, 8.11, 11.48, 11.93, 12.15, 11.86, 9.4],
  ],
  [
    -92,
    -33.4,
    35.7,
    -9.1,
    14.6,
    [9.28, 11.48, 12.21, 12.28, 13.84, 14.56, 13.61, 12.71, 12.29, 11.88, 9.46],
  ],
  [
    -74,
    -33.5,
    35.6,
    -10.4,
    10.9,
    [9.6, 11.77, 12.73, 14.01, 15.91, 17.19, 16.58, 15.1, 13.6, 12.43, 9.9],
  ],
  [
    -49,
    -33.55,
    35.5,
    -10,
    10.5,
    [9.73, 11.72, 12.33, 13.19, 15.05, 16.45, 16.61, 15.32, 13.8, 12.19, 9.82],
  ],
  [
    -24,
    -33.6,
    35.4,
    -9.4,
    10.2,
    [9.54, 11.51, 12.78, 12.69, 13.82, 15.48, 15.08, 13.6, 12.43, 11.69, 9.55],
  ],
  [
    4,
    -33.7,
    35.3,
    -9.3,
    10.2,
    [9.21, 11.49, 12.79, 13.23, 13.86, 14.51, 14.41, 13.87, 13.12, 12.42, 9.88],
  ],
  [
    35,
    -33.85,
    35.2,
    -10.3,
    12,
    [9.55, 11.69, 13.16, 13.88, 14.25, 14.76, 14.59, 14.27, 13.61, 12.69, 9.85],
  ],
  [
    62,
    -33.97,
    35.1,
    -11.3,
    12.8,
    [9.22, 11.93, 13.17, 14.52, 14.2, 14.08, 14.14, 14.28, 14.2, 12.91, 9.63],
  ],
  [
    84,
    -34.08,
    35.0,
    -12,
    13.3,
    [9.35, 11.57, 12.64, 14.34, 13.82, 12.43, 13.51, 14.41, 14.21, 12.76, 9.43],
  ],
  [
    104,
    -34.18,
    35,
    -13.2,
    13.6,
    [9.39, 11.64, 12.92, 13.63, 12.07, 10.5, 11.63, 13.58, 13.42, 12.58, 9.71],
  ],
  [
    124,
    -34.28,
    34.95,
    -14.7,
    13.9,
    [9.72, 11.84, 12.99, 13.05, 10.11, 9.0, 10.16, 12.62, 13.1, 12.42, 9.78],
  ],
  [
    127,
    -34.3,
    34.95,
    -14.7,
    13.9,
    [9.77, 11.93, 13.08, 13.11, 10.08, 8.98, 10.25, 12.74, 13.15, 12.45, 9.81],
  ],
  [
    129.2,
    -34.32,
    34.94,
    -14.5,
    13.8,
    [9.79, 11.95, 13.12, 13.37, 14.72, 15.69, 14.8, 13.16, 13.2, 12.41, 9.82],
  ],
  [
    143,
    -34.36,
    34.89,
    -10.6,
    10.9,
    [9.88, 12.06, 13.19, 14.1, 15.06, 16.39, 15.9, 14.77, 13.54, 12.6, 10.0],
  ],
  [
    165,
    -34.4,
    34.85,
    -10,
    10.3,
    [9.93, 12.21, 13.23, 14.45, 15.95, 17.14, 16.48, 15.28, 13.89, 12.78, 10.12],
  ],
  [
    193,
    -34.45,
    34.82,
    -10,
    10.5,
    [9.88, 12.31, 13.13, 14.56, 16.16, 17.62, 17.38, 16.13, 14.05, 12.55, 10.08],
  ],
  [
    212.4,
    -34.46,
    34.78,
    -9.8,
    10.1,
    [7.8, 9.1, 10.36, 11.82, 12.76, 13.03, 12.91, 12.2, 11.48, 9.88, 8.21],
  ],
];
const quayStations = [
  [-242.35, -50.05, 50.05],
  [-190, -50.16, 50.13],
  [154, -50.13, 50.14],
  [242.28, -50.12, 50.1],
];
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

function roofSection([z, left, right, insideLeft, insideRight, heights]) {
  const side = [0, 0.22, 0.44, 0.74, 1];
  const columns = [
    ...side.map((t) => lerp(left, insideLeft, t)),
    (insideLeft + insideRight) * 0.5,
    ...side.map((t) => lerp(insideRight, right, t)),
  ];
  return columns.map((x, index) => [x, heights[index], z]);
}

function apronSlab(out) {
  const rows = quayStations.map(([z, left, right]) => [
    [left, quayDeckMeters, z],
    [right, quayDeckMeters, z],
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
    const lower = ([x, , z]) => [x, -1, z];
    plate(out, 'quay', [a, b, lower(b), lower(a)], [a[2] - b[2], 0, b[0] - a[0]], retained);
  }
}

function hallFront(out, a, b, c, d, band) {
  const direction = [0, 0, -1];
  for (let pane = 0; pane < 5; pane++) {
    const start = pane / 5;
    const end = (pane + 1) / 5;
    const mullion = start + 0.012;
    const lowLeft = between(a, b, mullion);
    const lowRight = between(a, b, end);
    const highLeft = between(d, c, mullion);
    const highRight = between(d, c, end);
    plate(
      out,
      'rails',
      [between(a, b, start), lowLeft, highLeft, between(d, c, start)],
      direction,
      rib,
    );
    const doorPane = (band === 4 && pane === 4) || (band === 5 && pane === 0);
    if (doorPane) {
      const doorTopLeft = between(lowLeft, highLeft, 0.42);
      const doorTopRight = between(lowRight, highRight, 0.42);
      const transomLeft = between(lowLeft, highLeft, 0.44);
      const transomRight = between(lowRight, highRight, 0.44);
      plate(
        out,
        'hallGlass',
        [lowLeft, lowRight, doorTopRight, doorTopLeft],
        direction,
        tint(glazing, 0.69),
      );
      plate(out, 'rails', [doorTopLeft, doorTopRight, transomRight, transomLeft], direction, frame);
      plate(out, 'hallGlass', [transomLeft, transomRight, highRight, highLeft], direction, glazing);
    } else {
      plate(
        out,
        'hallGlass',
        [lowLeft, lowRight, highRight, highLeft],
        direction,
        tint(glazing, 0.88 + 0.055 * pane),
      );
    }
  }
}

function roofPanel(out, a, b, c, d, band, segment) {
  if (band === 4 || band === 5) {
    if (a[2] < -92) return;
    if (a[2] === 127) {
      hallFront(out, a, b, c, d, band);
      return;
    }
  }
  const variation = 0.89 + 0.051 * ((segment + 2 * band) % 4);
  if ((band === 3 || band === 6) && a[2] >= 84 && a[2] <= 124) {
    // Low seating terraces flank the sunken event floor. Both ends meet the adjacent promenade.
    const slopedUp = band === 6;
    for (let i = 0; i < 6; i++) {
      const from = i / 6;
      const to = (i + 1) / 6;
      const high = slopedUp ? to : from;
      const start = between(a, b, from);
      const end = between(a, b, to);
      const farStart = between(d, c, from);
      const farEnd = between(d, c, to);
      const nearY = lerp(a[1], b[1], high);
      const farY = lerp(d[1], c[1], high);
      const left = [start[0], nearY, start[2]];
      const right = [end[0], nearY, end[2]];
      const farLeft = [farStart[0], farY, farStart[2]];
      const farRight = [farEnd[0], farY, farEnd[2]];
      plate(out, 'deck', [left, right, farRight, farLeft], up, tint(timber, 1.08));
      const lowerNear = slopedUp ? start : end;
      const lowerFar = slopedUp ? farStart : farEnd;
      const upperNear = slopedUp ? left : right;
      const upperFar = slopedUp ? farLeft : farRight;
      if (Math.abs(upperNear[1] - lowerNear[1]) + Math.abs(upperFar[1] - lowerFar[1]) > 0.03) {
        plate(
          out,
          'deck',
          [lowerNear, lowerFar, upperFar, upperNear],
          [slopedUp ? -1 : 1, 0, 0],
          tint(timber, 0.87),
        );
      }
    }
    return;
  }
  const z = a[2];
  const inland = z >= -92 && z < -24 && ((band >= 2 && band <= 3) || (band >= 6 && band <= 7));
  const seaward = z >= 129.2 && z < 212.4 && ((band >= 2 && band <= 3) || (band >= 6 && band <= 7));
  if (inland || seaward) {
    const insetNear = z === -92 || z === 129.2 ? 0.28 : 0.035;
    const insetFar = d[2] === -24 || d[2] === 212.4 ? 0.25 : 0.035;
    const startLeft = between(a, b, insetNear);
    const startRight = between(a, b, 1 - insetNear);
    const endLeft = between(d, c, insetFar);
    const endRight = between(d, c, 1 - insetFar);
    plate(out, 'turf', [startLeft, startRight, endRight, endLeft], up, tint(grass, variation));
    plate(out, 'deck', [a, startLeft, endLeft, d], up, timber);
    plate(out, 'deck', [startRight, b, c, endRight], up, timber);
    return;
  }
  plate(out, 'deck', [a, b, c, d], up, tint(timber, variation));
}

function walls(out, rows, detailed) {
  for (const side of [0, 10]) {
    const sign = side ? 1 : -1;
    for (let i = 0; i + 1 < rows.length; i++) {
      const a = rows[i][side];
      const b = rows[i + 1][side];
      const direction = [sign, 0, 0];
      const inset = -1.6 * sign;
      const highA = [a[0] + inset, Math.max(quayDeckMeters + 0.23, a[1] - 0.85), a[2]];
      const highB = [b[0] + inset, Math.max(quayDeckMeters + 0.23, b[1] - 0.85), b[2]];
      const lowA = [highA[0] - sign * 0.12, Math.min(7.55, highA[1] - 0.21), highA[2]];
      const lowB = [highB[0] - sign * 0.12, Math.min(7.55, highB[1] - 0.21), highB[2]];
      const hemA = [a[0], Math.max(quayDeckMeters + 0.19, a[1] - 0.6), a[2]];
      const hemB = [b[0], Math.max(quayDeckMeters + 0.19, b[1] - 0.6), b[2]];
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
        [lowA, lowB, [lowB[0], quayDeckMeters, b[2]], [lowA[0], quayDeckMeters, a[2]]],
        direction,
        retained,
      );
      if (a[2] > -160 && a[2] < 200) {
        const wideA = shift(lowA, sign * 5.1, 0.015, 0);
        const wideB = shift(lowB, sign * 5.1, 0.015, 0);
        plate(out, 'deck', [lowA, lowB, wideB, wideA], up, tint(timber, 0.97));
        plate(
          out,
          'shell',
          [wideA, wideB, shift(wideB, 0, -0.46, 0), shift(wideA, 0, -0.46, 0)],
          direction,
          frame,
        );
      }
      const count = Math.max(1, Math.ceil((b[2] - a[2]) / (detailed ? 4.3 : 11)));
      for (let p = 0; p < count; p++) {
        const t = p / count;
        const upper = shift(between(highA, highB, t), sign * 0.055, 0, 0);
        const lower = [upper[0], lerp(lowA[1], lowB[1], t), upper[2]];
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
  for (const [row, sign] of [
    [rows.at(-1), 1],
    [rows.find((points) => points[0][2] === -92).slice(4, 7), -1],
  ]) {
    for (let i = 0; i + 1 < row.length; i++) {
      const a = row[i];
      const b = row[i + 1];
      const direction = [0, 0, sign];
      const hemA = shift(a, 0, -0.85, 0);
      const hemB = shift(b, 0, -0.85, 0);
      const recessedA = shift(hemA, 0, -0.52, -sign * 4.25);
      const recessedB = shift(hemB, 0, -0.52, -sign * 4.25);
      const finishedFloor = sign > 0 ? 7.5 : 8.13;
      const sillA = [a[0], Math.min(finishedFloor, recessedA[1] - 0.18), recessedA[2]];
      const sillB = [b[0], Math.min(finishedFloor, recessedB[1] - 0.18), recessedB[2]];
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
        [sillA, sillB, [b[0], quayDeckMeters, sillB[2]], [a[0], quayDeckMeters, sillA[2]]],
        direction,
        retained,
      );
      const count = detailed ? 5 : 2;
      for (let j = 0; j < count; j++) {
        const t = j / count;
        const upper = shift(between(recessedA, recessedB, t), 0, 0, sign * 0.06);
        const lower = [upper[0], lerp(sillA[1], sillB[1], t), upper[2]];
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

function trafficPlaza(out) {
  const approach = [
    [-247.2, -2.2, 8.5, 2.78],
    [-242.35, -8.9, 10.2, 2.645],
    ...foldStations
      .slice(0, 8)
      .map(([z, , , left, right, heights]) => [z, left, right, heights[5]]),
    [-87.7, -9.1, 14.6, 8.13],
  ];
  const sections = approach.map(([z, left, right, height]) => [
    [left, height, z],
    [right, height, z],
  ]);
  for (let i = 0; i + 1 < sections.length; i++) {
    const [a, b] = sections[i];
    const [d, c] = sections[i + 1];
    plate(out, 'quay', [a, b, c, d], up, tint(apron, 0.8));
    for (const edge of [0, 1]) {
      const begin = sections[i][edge];
      const end = sections[i + 1][edge];
      const ground = ([x, , z]) => [x, quayDeckMeters, z];
      plate(out, 'quay', [begin, end, ground(end), ground(begin)], [edge ? 1 : -1, 0, 0], retained);
    }
  }
}

function rampReturns(out, rows) {
  const plazaRows = rows.slice(0, 8);
  for (const side of [4, 6]) {
    for (let i = 0; i + 1 < plazaRows.length; i++) {
      const a = plazaRows[i][side];
      const b = plazaRows[i + 1][side];
      const sillA = [a[0], plazaRows[i][5][1], a[2]];
      const sillB = [b[0], plazaRows[i + 1][5][1], b[2]];
      plate(out, 'shell', [a, b, sillB, sillA], [side === 4 ? 1 : -1, 0, 0], canopy);
    }
  }
}

function railEdges(out, rows, detailed) {
  for (const side of [0, 10]) {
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
      box(
        out,
        'rails',
        [x - 0.33, quayDeckMeters, z - 0.36],
        [x + 0.33, quayDeckMeters + 0.37, z + 0.36],
        rib,
      );
      box(
        out,
        'rails',
        [x - 0.35, quayDeckMeters + 0.37, z - 0.54],
        [x + 0.35, quayDeckMeters + 0.55, z + 0.54],
        rib,
      );
    }
  }
}

function terminal(out, tier) {
  apronSlab(out);
  trafficPlaza(out);
  const rows = foldStations.map(roofSection);
  rampReturns(out, rows);
  for (let i = 0; i + 1 < rows.length; i++) {
    for (let j = 0; j + 1 < rows[i].length; j++) {
      roofPanel(out, rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j], j, i);
    }
  }
  if (tier === 'skyline') {
    for (const side of [0, 10]) {
      for (let i = 0; i + 1 < rows.length; i++) {
        const a = rows[i][side];
        const b = rows[i + 1][side];
        plate(
          out,
          'shell',
          [a, b, [b[0], quayDeckMeters, b[2]], [a[0], quayDeckMeters, a[2]]],
          [side ? 1 : -1, 0, 0],
          canopy,
        );
      }
    }
    for (const row of [rows.find((points) => points[0][2] === -92).slice(4, 7), rows.at(-1)]) {
      for (let i = 0; i + 1 < row.length; i++) {
        const a = row[i];
        const b = row[i + 1];
        plate(
          out,
          'shell',
          [a, b, [b[0], quayDeckMeters, b[2]], [a[0], quayDeckMeters, a[2]]],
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
  if (detailed) quayFittings(out);
}

export const buildMaster = (out) => terminal(out, 'master');
export const buildDistrict = (out) => terminal(out, 'district');
export const buildSkyline = (out) => terminal(out, 'skyline');
