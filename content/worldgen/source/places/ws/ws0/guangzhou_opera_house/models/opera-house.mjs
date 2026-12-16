/** Two independent faceted shells, with the public passage between them. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.85, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23, metallic: 0.24 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0.11 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
};

const tint = (hex) =>
  [0, 2, 4].map((index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
const mainStone = ['737773', '828785', '80817d', '909086'].map(tint);
const smallStone = ['d8d6c9', 'c7cbc2', 'd3d0c5', 'c8c9be'].map(tint);
const glazing = ['7296a3', '7393a2', '84a9b6', '779ba9'].map(tint);
const mullion = tint('c0c7c8');
const mainFooting = tint('777a76');
const annexFooting = tint('a5a79e');
const paletteRef = 'palette:#ffffff';

// The connected OSM relation 10061850 splits at its south passage notch and north junction vertex.
// Each hall base vertex sits 5 m inside the matching principal OSM vertex, toward the hall
// centroid, as a generic allowance for the outward shell flare.
// Site controls retain +X east and +Z south toward the Pearl River.
const originalSitePoint = [113.317, 23.1175];
const siteOffset = [11, -33];
const metersPerDegree = 111319.490793;
export const operaHouseSite = {
  anchor: [
    originalSitePoint[0] +
      siteOffset[0] / (metersPerDegree * Math.cos((originalSitePoint[1] * Math.PI) / 180)),
    originalSitePoint[1] - siteOffset[1] / metersPerDegree,
  ],
  heading: 0,
  elevation: 2.8,
  footingBottom: -2.95,
};
const hallFootprints = {
  main: [
    [-76.4, -94], [-78.7, -27.2], [-52, 8.2], [-6.6, 32.9],
    [12.3, -18.7], [31.3, -33.7], [33.6, -64.9], [-26.8, -95.3],
  ],
  annex: [
    [41.8, -63.4], [41.2, -34.1], [34, -12.7], [46.3, 0.5],
    [86.3, -10.5], [101.5, -37], [96, -61.3], [75.1, -82.5],
  ],
};

const main = {
  center: [-36, 11, -1],
  cap: [-37, 38, 0],
  palette: mainStone,
  rings: [
    [
      [-91, 0, -26],
      [-88, 0, 8],
      [-57, 0, 36],
      [-20, 0, 40],
      [12, 0, 25],
      [25, 0, 6],
      [17, 0, -31],
      [-54, 0, -41],
    ],
    [
      [-97, 6, -20],
      [-84, 10, 17],
      [-57, 15, 43],
      [-20, 17, 46],
      [13, 10, 30],
      [29, 7, 5],
      [18, 10, -30],
      [-55, 12, -43],
    ],
    [
      [-84, 21, -23],
      [-71, 24, 14],
      [-45, 30, 34],
      [-19, 30, 31],
      [5, 20, 24],
      [16, 17, 1],
      [4, 21, -29],
      [-52, 26, -37],
    ],
    [
      [-68, 30, -18],
      [-59, 32, 7],
      [-42, 38, 19],
      [-22, 39, 17],
      [-8, 35, 12],
      [-1, 28, -1],
      [-26, 36, -21],
      [-52, 40, -20],
    ],
  ],
  windows: [
    ['00a', '01a', '01b', '02a', '02b', '03b', '04a', '04b', '05a', '06b', '07a'],
    ['10b', '11a', '12a', '12b', '13a', '14a', '14b', '15b', '17b'],
    ['21a', '23b', '24a', '25a', '26b'],
  ].flat(),
};
const annex = {
  center: [63, 7, -3],
  cap: [66, 23, -3],
  palette: smallStone,
  rings: [
    [
      [34, 0, -16],
      [37, 0, 11],
      [49, 0, 26],
      [70, 0, 24],
      [86, 0, 17],
      [90, 0, 2],
      [84, 0, -20],
      [58, 0, -31],
    ],
    [
      [33, 5, -17],
      [38, 6, 15],
      [50, 10, 28],
      [72, 10, 27],
      [88, 7, 18],
      [93, 5, 3],
      [87, 10, -21],
      [57, 7, -34],
    ],
    [
      [42, 12, -16],
      [46, 15, 11],
      [55, 16, 20],
      [70, 17, 21],
      [81, 13, 13],
      [86, 12, 1],
      [77, 16, -17],
      [58, 15, -27],
    ],
    [
      [49, 15, -14],
      [53, 19, 4],
      [57, 21, 13],
      [68, 23, 12],
      [77, 20, 5],
      [78, 17, -3],
      [73, 21, -13],
      [58, 18, -20],
    ],
  ],
  windows: [
    ['00a', '00b', '01a', '02a', '02b', '03a', '04b', '05b', '06a'],
    ['10a', '11a', '11b', '12b', '13a', '14a', '16b'],
    ['20a', '24b', '27b'],
  ].flat(),
};

function triangle(out, slot, points, tint) {
  const normal = normalFor(...points);
  out.addTriangle(
    slot,
    paletteRef,
    points,
    normal,
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}

function faceWinding(points, inside) {
  const normal = normalFor(...points);
  const outward = normal.reduce(
    (sum, value, axis) => sum + value * (points[0][axis] - inside[axis]),
    0,
  );
  return outward < 0 ? [points[0], points[2], points[1]] : points;
}

function cells([a, b, c], count, output) {
  const point = (i, j) =>
    a.map(
      (value, axis) => value + ((b[axis] - value) * i) / count + ((c[axis] - value) * j) / count,
    );
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count - i; j++) {
      output([point(i, j), point(i + 1, j), point(i, j + 1)], i, j);
      if (i + j + 1 < count)
        output([point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)], i + 1, j);
    }
  }
}

function shellPanel(out, points, palette, glazed, level, index) {
  const slot = glazed ? 'glass' : 'granite';
  const length = Math.max(
    ...points.map((point, i) =>
      Math.hypot(...point.map((v, axis) => v - points[(i + 1) % 3][axis])),
    ),
  );
  const count =
    level === 'skyline'
      ? 1
      : level === 'district'
        ? Math.min(3, Math.ceil(length / 18))
        : Math.ceil(length / (glazed ? 9 : 12));
  cells(points, count, (cell, i, j) => {
    const color = (glazed ? glazing : palette)[(i * 3 + j + index) % 4];
    if (level !== 'street') {
      triangle(out, slot, cell, color);
      return;
    }
    const center = cell[0].map((value, axis) => (value + cell[1][axis] + cell[2][axis]) / 3);
    const joint = glazed ? 0.075 : 0.032;
    const inner = cell.map((point) => point.map((v, axis) => v + joint * (center[axis] - v)));
    triangle(out, slot, inner, color);
    const seam = glazed ? mullion : color.map((channel) => channel * 0.85);
    const seamSlot = glazed ? 'frame' : 'granite';
    for (let edge = 0; edge < 3; edge++) {
      const next = (edge + 1) % 3;
      triangle(out, seamSlot, [cell[edge], cell[next], inner[next]], seam);
      triangle(out, seamSlot, [cell[edge], inner[next], inner[edge]], seam);
    }
  });
}

function fitHall(form, footprint) {
  const [base] = form.rings;
  const center = [0, 0];
  for (const [x, z] of footprint) {
    center[0] += x / footprint.length;
    center[1] += z / footprint.length;
  }
  const atSite = ([x, y, z]) => [x - siteOffset[0], y, z - siteOffset[1]];
  return {
    ...form,
    center: atSite([center[0], form.center[1], center[1]]),
    cap: atSite([center[0] - 1, form.cap[1], center[1] + 1]),
    rings: form.rings.map((ring) =>
      ring.map(([x, y, z], index) => {
        const [fixedX, fixedZ] = footprint[index];
        return atSite([fixedX + (x - base[index][0]) * 0.8, y, fixedZ + (z - base[index][2]) * 0.92]);
      }),
    ),
  };
}

function shell(out, form, level, footingColor) {
  const { rings, center, cap, palette, windows } = form;
  for (let story = 0; story < rings.length - 1; story++) {
    const lower = rings[story];
    const upper = rings[story + 1];
    for (let i = 0; i < lower.length; i++) {
      const next = (i + 1) % lower.length;
      const corners = [lower[i], lower[next], upper[next], upper[i]];
      const panels =
        (i + story) % 2 === 0
          ? [
              [0, 1, 2],
              [0, 2, 3],
            ]
          : [
              [0, 1, 3],
              [1, 2, 3],
            ];
      panels.forEach((indices, side) => {
        const points = faceWinding(
          indices.map((index) => corners[index]),
          center,
        );
        const panelId = `${story}${i}${side === 0 ? 'a' : 'b'}`;
        shellPanel(out, points, palette, windows.includes(panelId), level, i + story * 4 + side);
      });
    }
  }
  const rim = rings.at(-1);
  for (let i = 0; i < rim.length; i++) {
    const points = faceWinding([rim[i], rim[(i + 1) % rim.length], cap], center);
    shellPanel(out, points, palette, false, level, i + 1);
  }
  const bottom = operaHouseSite.footingBottom;
  const groundCenter = [center[0], bottom, center[2]];
  for (let i = 0; i < rings[0].length; i++) {
    const a = rings[0][i];
    const b = rings[0][(i + 1) % rings[0].length];
    const lowerA = [a[0], bottom, a[2]];
    const lowerB = [b[0], bottom, b[2]];
    for (const points of [[a, b, lowerB], [a, lowerB, lowerA], [lowerA, lowerB, groundCenter]]) {
      triangle(out, 'paving', faceWinding(points, center), footingColor);
    }
  }
}

export function buildOperaHouse(out, level = 'street') {
  shell(out, fitHall(main, hallFootprints.main), level, mainFooting);
  shell(out, fitHall(annex, hallFootprints.annex), level, annexFooting);
}

export const buildSkyline = (out) => buildOperaHouse(out, 'skyline');
export const buildDistrict = (out) => buildOperaHouse(out, 'district');
