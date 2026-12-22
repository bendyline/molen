/** The Reforma portal, two-flight forecourt, glazed foyer and fan-shaped auditorium. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.85 },
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.32, roughness: 0.58 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.8 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'olive grey foyer glazing',
    slot: 'window',
    metallic: 0.21,
    roughness: 0.37,
  },
};

const concrete = [0.61, 0.53, 0.43];
const footing = [0.47, 0.42, 0.36];
const pavers = [0.51, 0.46, 0.4];
const olive = [0.1, 0.12, 0.086];
const glazing = [0.059, 0.076, 0.079];
const paleSteel = [0.59, 0.6, 0.56];
const upperRoof = [0.87, 0.85, 0.75];
const tint = (color, factor) => color.map((channel) => channel * factor);

function face(out, slot, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const oriented =
    normal.reduce((sum, axis, i) => sum + axis * direction[i], 0) >= 0
      ? points
      : [...points].reverse();
  const outward = normalFor(...oriented.slice(0, 3));
  if (oriented.length === 3) {
    const sideUV = oriented.map(([, y, z]) => [z, y]);
    out.addTriangle(slot, '', oriented, outward, sideUV, color);
  } else quad(out, slot, oriented, outward, color);
}

function column(out, x, z, sides) {
  const radius = 3;
  for (let i = 0; i < sides; i++) {
    const a = (i * 2 * Math.PI) / sides;
    const b = ((i + 1) * 2 * Math.PI) / sides;
    const mid = (a + b) / 2;
    const at = (theta, height) => [
      x + radius * Math.cos(theta),
      height,
      z + radius * Math.sin(theta),
    ];
    face(
      out,
      'concrete',
      [at(a, 5), at(b, 5), at(b, 17.45), at(a, 17.45)],
      [Math.cos(mid), 0, Math.sin(mid)],
      tint(concrete, 0.96 + 0.024 * (i % 3)),
    );
  }
}

function forecourt(out, scale) {
  prism(
    out,
    'footing',
    [
      [-84, 24],
      [48, 24],
      [53, 55],
      [-87, 55],
    ],
    0,
    5,
    footing,
  );
  const flights = [
    { from: 75, to: 67.7, bottom: 0, top: 1.64, risers: 10, left: -77, right: 48.2 },
    { from: 65.25, to: 55, bottom: 1.64, top: 5, risers: 19, left: -76, right: 45.8 },
  ];
  for (const { from, to, bottom, top, risers, left, right } of flights) {
    const count = scale === 0 ? Math.ceil(risers / 4) : risers;
    for (let i = 0; i < count; i++) {
      const front = from + ((to - from) * i) / count;
      const rear = from + ((to - from) * (i + 1)) / count;
      const height = bottom + ((top - bottom) * (i + 1)) / count;
      const lower = bottom + ((top - bottom) * i) / count;
      const stone = tint(pavers, 0.98 + 0.014 * (i % 3));
      face(
        out,
        'footing',
        [
          [left, height, front],
          [right, height, front],
          [right, height, rear],
          [left, height, rear],
        ],
        [0, 1, 0],
        stone,
      );
      face(
        out,
        'footing',
        [
          [left, lower, front],
          [right, lower, front],
          [right, height, front],
          [left, height, front],
        ],
        [0, 0, 1],
        stone,
      );
      for (const [x, outward] of [
        [left, -1],
        [right, 1],
      ]) {
        face(
          out,
          'footing',
          [
            [x, -0.35, rear],
            [x, -0.35, front],
            [x, height, front],
            [x, height, rear],
          ],
          [outward, 0, 0],
          footing,
        );
      }
    }
  }
  box(out, 'footing', [-77, 0, 65.25], [48.2, 1.64, 67.7], pavers);
  for (const [outer, inner] of [
    [-88.6, -77],
    [48.2, 55],
  ]) {
    const lo = Math.min(outer, inner);
    const hi = Math.max(outer, inner);
    face(
      out,
      'footing',
      [
        [lo, 0.04, 76.8],
        [hi, 0.04, 76.8],
        [hi, 5, 54.8],
        [lo, 5, 54.8],
      ],
      [0, 1, 0],
      pavers,
    );
    face(
      out,
      'footing',
      [
        [outer, 0.04, 76.8],
        [outer, 5, 54.8],
        [outer, 0, 54.8],
      ],
      [Math.sign(outer - inner), 0, 0],
      footing,
    );
  }
}

function foyer(out, scale) {
  const left = -76;
  const right = 43;
  const panels = scale === 2 ? 35 : scale === 1 ? 27 : 9;
  const bay = (right - left) / panels;
  for (let i = 0; i < panels; i++) {
    const a = left + i * bay;
    const b = a + bay;
    for (let j = 0; j < 4; j++) {
      const y0 = 5.16 + j * 2.75;
      const y1 = y0 + 2.75;
      face(
        out,
        'glass',
        [
          [a, y0, 27],
          [b, y0, 27],
          [b, y1, 27],
          [a, y1, 27],
        ],
        [0, 0, 1],
        tint(glazing, 0.83 + 0.057 * ((i * 3 + j) % 7)),
      );
    }
    if (!scale) continue;
    box(out, 'steel', [a - 0.035, 5.1, 27.02], [a + 0.035, 16.3, 27.2], olive);
  }
  for (const y of [5.14, 7.9, 10.65, 13.4, 16.15]) {
    box(out, 'steel', [left, y, 27.02], [right, y + 0.08, 27.2], olive);
  }
  box(out, 'concrete', [-78, 16.25, 24.25], [46, 19.2, 27.05], concrete);

  const portalLeft = -82;
  const portalRight = 47;
  box(out, 'concrete', [portalLeft, 17.3, 44.9], [portalRight, 20.65, 47.8], concrete);
  for (const [a, b] of [
    [portalLeft, -78.8],
    [43.8, portalRight],
  ]) {
    prism(
      out,
      'concrete',
      [
        [a, 26.2],
        [b, 26.2],
        [b, 47.75],
        [a, 47.75],
      ],
      5,
      17.35,
      concrete,
    );
  }
  column(out, -62.55, 45.35, scale === 2 ? 28 : scale === 1 ? 20 : 12);
  column(out, 27.88, 45.35, scale === 2 ? 28 : scale === 1 ? 20 : 12);

  const span = portalRight - portalLeft;
  const sections = scale === 0 ? 12 : 23;
  for (let i = 0; i < sections; i++) {
    const a = portalLeft + (i * span) / sections;
    const b = a + span / sections;
    const color = tint(glazing, 1.3 + 0.1 * ((i * 5) % 7));
    face(
      out,
      'glass',
      [
        [a, 20.6, 45],
        [b, 20.6, 45],
        [b, 22, 18],
        [a, 22, 18],
      ],
      [0, 1, 0],
      color,
    );
    face(
      out,
      'glass',
      [
        [a, 20.56, 45],
        [b, 20.56, 45],
        [b, 21.96, 18],
        [a, 21.96, 18],
      ],
      [0, -1, 0],
      color,
    );
    face(
      out,
      'steel',
      [
        [a, 20.66, 45.15],
        [a + 0.53, 20.66, 45.15],
        [a + 0.53, 22.06, 18],
        [a, 22.06, 18],
      ],
      [0, 1, 0],
      paleSteel,
    );
    const beamBottom = (z) => 18.03 + ((44.9 - z) * 1.4) / 26.9;
    box(out, 'steel', [a, 18.05, 18.1], [a + 0.25, 18.28, 44.9], paleSteel);
    if (!scale) continue;
    for (let j = 0; j < 6; j++) {
      const z0 = 18.1 + j * 4.45;
      const z1 = z0 + 4.45;
      const y0 = j % 2 ? 21.8 : beamBottom(z0);
      const y1 = j % 2 ? beamBottom(z1) : 21.8;
      face(
        out,
        'steel',
        [
          [a, y0, z0],
          [a, y1, z1],
          [a, y1 + 0.16, z1],
          [a, y0 + 0.16, z0],
        ],
        [1, 0, 0],
        paleSteel,
      );
    }
  }
  if (scale < 2) return;
  for (const [a, b] of [
    [-58.5, -31],
    [-25.1, -1.8],
    [3, 24],
  ]) {
    for (let x = a; x <= b; x += 0.58) {
      box(out, 'steel', [x, 5, 38.56], [x + 0.078, 7.56, 38.69], olive);
    }
    box(out, 'steel', [a, 7.57, 38.53], [b, 7.74, 38.76], olive);
  }
}

const roofFan = [
  [63.32, -1.53],
  [37.21, -78.65],
  [6.84, -88.08],
  [-68.42, -30.82],
  [-57.64, -9.45],
  [-41.21, 8.52],
  [-21.37, 20.44],
  [1.4, 27.31],
  [13, 28.6],
  [24.22, 27.88],
  [47.91, 22.18],
  [67.95, 11.75],
];
function auditorium(out, scale) {
  // The independently mapped Lunario occupies the southwest pocket.
  const mainHall = [
    [-67.3, -16.5],
    [-58.5, -43.8],
    [-41.7, -86.2],
    [33.6, -82.9],
    [28.5, -42.3],
    [41, -34.35],
    [54.8, 12],
    [45, 24],
    [-67.3, 24],
  ];
  const [rear, middle, fore] = [
    [mainHall[2], mainHall[3], mainHall[4], mainHall[1]],
    [mainHall[1], mainHall[4], mainHall[5], mainHall[6], mainHall[0]],
    [mainHall[0], mainHall[6], mainHall[7], mainHall[8]],
  ];
  for (const part of [rear, middle, fore]) {
    prism(out, 'concrete', part, -1.2, 21.75, tint(concrete, 0.88));
  }
  prism(
    out,
    'concrete',
    [
      [-8.4, -77.8],
      [34.9, -72],
      [32.5, -55.8],
      [-8.4, -65],
    ],
    -1.2,
    28.9,
    concrete,
  );
  const fan = scale > 0 ? roofFan : roofFan.filter((_, i) => ![4, 6, 8, 9].includes(i));
  prism(out, 'roof', [...fan].reverse(), 23.6, 30.85, upperRoof);
  if (scale > 0) {
    const corners = [
      [-6.7, -72.5],
      [13, -77.3],
      [15.4, -62.8],
      [-3.7, -58.1],
    ];
    prism(out, 'concrete', corners, 30.85, 34, tint(upperRoof, 0.96));
  }
  if (scale !== 2) return;
  for (let i = 0; i < roofFan.length; i++) {
    const [a, b] = [roofFan[i], roofFan[(i + 1) % roofFan.length]];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const span = Math.hypot(dx, dz);
    const inward = [dz / span, -dx / span];
    const pt = ([x, z], y) => [x - inward[0] * 0.025, y, z - inward[1] * 0.025];
    for (const y of [24.8, 26.4, 28.0, 29.6]) {
      face(
        out,
        'steel',
        [pt(a, y), pt(b, y), pt(b, y + 0.045), pt(a, y + 0.045)],
        [-inward[0], 0, -inward[1]],
        tint(upperRoof, 0.72),
      );
    }
  }
}

function build(out, scale) {
  auditorium(out, scale);
  forecourt(out, scale);
  foyer(out, scale);
}

export const buildSkyline = layered(
  outward((out) => build(out, 0)),
  { grade: -1.2 },
);
export const buildDistrict = layered(
  outward((out) => build(out, 1)),
  { grade: -1.2 },
);
export const buildMaster = layered(
  outward((out) => build(out, 2)),
  { grade: -1.2 },
);
