/** The Reforma frame with its sloped beam, two-flight forecourt, fountain, foyer and fan roof. */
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

const concrete = [0.6, 0.485, 0.365];
const footing = [0.47, 0.42, 0.36];
const pavers = [0.53, 0.43, 0.38];
const olive = [0.1, 0.12, 0.086];
const glazing = [0.059, 0.076, 0.079];
const paleSteel = [0.59, 0.6, 0.56];
const upperRoof = [0.87, 0.85, 0.75];
const canopy = [0.74, 0.75, 0.71];
const lattice = [0.4, 0.29, 0.18];
const gate = [0.075, 0.075, 0.078];
const fountain = [0.3, 0.27, 0.27];
const bronze = [0.3, 0.42, 0.36];

// Heights and depths solved from four photographs against the mapped 131 m front; meters.
const plaza = 5;
const beam = { top: 21.9, under: 16.57, front: 45.7, lip: 40.3, rear: 39.3 };
const [portalEast, portalWest] = [-83.1, 48.5];
const columns = [-37.03, 10.86];
const stairs = { top: 62.1 };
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

/** Stands from the plaza to under the beam; its cap shows where the beam face slopes away above. */
function column(out, x, z, sides) {
  const radius = 2.44;
  const at = (i, height) => {
    const theta = (i * 2 * Math.PI) / sides;
    return [x + radius * Math.cos(theta), height, z + radius * Math.sin(theta)];
  };
  const top = beam.under + 0.25;
  for (let i = 0; i < sides; i++) {
    const mid = ((i + 0.5) * 2 * Math.PI) / sides;
    face(
      out,
      'concrete',
      [at(i, plaza), at(i + 1, plaza), at(i + 1, top), at(i, top)],
      [Math.cos(mid), 0, Math.sin(mid)],
      tint(concrete, 0.96 + 0.024 * (i % 3)),
    );
    face(out, 'concrete', [at(i, top), at(i + 1, top), [x, top, z]], [0, 1, 0], concrete);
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
    plaza,
    pavers,
  );
  box(out, 'footing', [-77, 0, 54.6], [48.2, plaza, stairs.top], pavers);
  const flights = [
    { from: 75, to: 71.4, bottom: 0, top: 1.64, risers: 10, left: -77, right: 48.2 },
    { from: 69, to: stairs.top, bottom: 1.64, top: plaza, risers: 19, left: -77, right: 48.2 },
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
        tint(stone, 0.86),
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
  box(out, 'footing', [-77, 0, 69], [48.2, 1.64, 71.4], pavers);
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

/** A closed bar with a constant outline in the depth plane, given as [z, y] corners. */
function bar(out, slot, x0, x1, outline, color) {
  const mid = [0, 1].map((k) => outline.reduce((sum, p) => sum + p[k], 0) / outline.length);
  for (let i = 0; i < outline.length; i++) {
    const [a, b] = [outline[i], outline[(i + 1) % outline.length]];
    const out2 = [b[1] - a[1], a[0] - b[0]];
    const side = out2[0] * (a[0] - mid[0]) + out2[1] * (a[1] - mid[1]) >= 0 ? 1 : -1;
    face(
      out,
      slot,
      [
        [x0, a[1], a[0]],
        [x1, a[1], a[0]],
        [x1, b[1], b[0]],
        [x0, b[1], b[0]],
      ],
      [0, out2[1] * side, out2[0] * side],
      color,
    );
  }
  for (const [x, way] of [
    [x0, -1],
    [x1, 1],
  ])
    for (let i = 1; i + 1 < outline.length; i++)
      face(
        out,
        slot,
        [outline[0], outline[i], outline[i + 1]].map(([z, y]) => [x, y, z]),
        [way, 0, 0],
        color,
      );
}

/** The end wall of the frame: as deep as the beam on top, tapering on every side to its foot. */
function endWall(out, outerTop, outerFoot, innerTop, innerFoot) {
  const [zf, zr, footF, footR] = [beam.front, beam.rear, 43.6, 41.4];
  const top = [
    [outerTop, beam.top, zf],
    [innerTop, beam.top, zf],
    [innerTop, beam.top, zr],
    [outerTop, beam.top, zr],
  ];
  const foot = [
    [outerFoot, plaza - 0.2, footF],
    [innerFoot, plaza - 0.2, footF],
    [innerFoot, plaza - 0.2, footR],
    [outerFoot, plaza - 0.2, footR],
  ];
  const way = Math.sign(outerTop - innerTop);
  const looks = [
    [0, 0, 1],
    [-way, 0, 0],
    [0, 0, -1],
    [way, 0, 0],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'concrete', [foot[i], foot[j], top[j], top[i]], looks[i], tint(concrete, i === 1 ? 0.9 : 1.04));
  }
  face(out, 'concrete', top, [0, 1, 0], concrete);
}

const strokes = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  C: [[1, 1, 0.2, 1], [0.2, 1, 0, 0.8], [0, 0.8, 0, 0.2], [0, 0.2, 0.2, 0], [0.2, 0, 1, 0]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0, 0]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0, 1, 0, 0], [0, 0, 0.9, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  O: [[0.2, 0, 0, 0.2], [0, 0.2, 0, 0.8], [0, 0.8, 0.2, 1], [0.2, 1, 0.8, 1], [0.8, 1, 1, 0.8], [1, 0.8, 1, 0.2], [1, 0.2, 0.8, 0], [0.8, 0, 0.2, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.95, 1], [0.95, 1, 0.95, 0.52], [0.95, 0.52, 0, 0.52], [0.45, 0.52, 1, 0]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
  U: [[0, 1, 0, 0.15], [0, 0.15, 0.2, 0], [0.2, 0, 0.8, 0], [0.8, 0, 1, 0.15], [1, 0.15, 1, 1]],
};
/** Relief letters on the sloped beam face, between the two columns. */
function lettering(out, scale) {
  const [drop, reach] = [beam.top - beam.under, beam.front - beam.lip];
  const slope = Math.hypot(drop, reach);
  const look = [0, -reach / slope, drop / slope];
  const at = (x, v, lift) => [
    x,
    beam.under + (drop * v) / slope + look[1] * lift,
    beam.lip + (reach * v) / slope + look[2] * lift,
  ];
  const text = 'AUDITORIO NACIONAL';
  const [pitch, width, height, low, heavy] = [2.45, 1.45, 1.75, 2.7, 0.15];
  const relief = tint(concrete, 1.24);
  for (const [i, letter] of [...text].entries()) {
    if (letter === ' ') continue;
    const x = -32.5 + i * pitch;
    for (const [a, b, c, d] of strokes[letter]) {
      const p = [x + (a - 0.5) * width, low + b * height];
      const q = [x + (c - 0.5) * width, low + d * height];
      const length = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [dx, dv] = [((q[0] - p[0]) / length) * heavy, ((q[1] - p[1]) / length) * heavy];
      const ends = [
        [p[0] - dx + dv, p[1] - dv - dx],
        [q[0] + dx + dv, q[1] + dv - dx],
        [q[0] + dx - dv, q[1] + dv + dx],
        [p[0] - dx - dv, p[1] - dv + dx],
      ];
      face(out, 'concrete', ends.map(([u, v]) => at(u, v, 0.12)), look, relief);
      if (scale === 2)
        for (let e = 0; e < 4; e++) {
          const n = (e + 1) % 4;
          const away = [ends[e][0] + ends[n][0] - p[0] - q[0], ends[e][1] + ends[n][1] - p[1] - q[1]];
          face(
            out,
            'concrete',
            [at(...ends[e], 0), at(...ends[n], 0), at(...ends[n], 0.12), at(...ends[e], 0.12)],
            [away[0], (away[1] * drop) / slope, (away[1] * reach) / slope],
            tint(concrete, 0.8),
          );
        }
    }
  }
}

/** Sloped fountain on the west half of the plaza and the bronze moon beside it. */
function plazaPieces(out, scale) {
  const [x0, x1, foot, rear, high] = [20.5, 39.6, stairs.top - 0.3, 55.4, 9.6];
  const section = [
    [foot, plaza],
    [rear, high],
    [rear, plaza],
  ];
  bar(out, 'footing', x0, x1, section, fountain);
  if (scale > 0) {
    const fall = Math.hypot(foot - rear, high - plaza);
    const look = [0, (foot - rear) / fall, (high - plaza) / fall];
    const count = scale === 2 ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const a = x0 + ((x1 - x0) * (i + 0.15)) / count;
      const b = x0 + ((x1 - x0) * (i + 0.5)) / count;
      const pt = (x, z, y) => [x, y + look[1] * 0.05, z + look[2] * 0.05];
      face(
        out,
        'footing',
        [pt(a, foot, plaza), pt(b, foot, plaza), pt(b, rear, high), pt(a, rear, high)],
        look,
        tint(fountain, 1.35),
      );
    }
  }
  if (!scale) return;
  // The disc stands on edge and faces east-west; thickness runs along x.
  const [mx, mz] = [9.6, 60];
  const sides = scale === 2 ? 18 : 10;
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = (i * 2 * Math.PI) / sides;
    return [mz + 2.2 * Math.cos(a), 10.3 + 2.2 * Math.sin(a)];
  });
  bar(out, 'steel', mx - 0.45, mx + 0.45, ring, bronze);
  bar(out, 'steel', mx - 0.35, mx + 0.35, [[mz - 0.5, 6.9], [mz + 0.5, 6.9], [mz + 0.4, 8.3], [mz - 0.4, 8.3]], bronze);
  bar(out, 'steel', mx - 0.7, mx + 0.7, [[mz - 0.9, 5.6], [mz + 0.9, 5.6], [mz + 2, 6.9], [mz - 1.7, 7.2]], bronze);
  box(out, 'footing', [mx - 1.3, plaza, mz - 1.6], [mx + 1.3, 5.62, mz + 1.6], footing);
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
}

/** The big frame: a beam with a sloped face on two columns, tapering end walls and low wing walls. */
function portal(out, scale) {
  const { top, under, front, lip, rear } = beam;
  const section = [
    [front, top],
    [rear, top],
    [rear, under],
    [lip, under],
  ];
  bar(out, 'concrete', portalEast + 3, portalWest - 3, section, concrete);
  endWall(out, portalEast, portalEast + 2.2, portalEast + 3.8, portalEast + 5);
  endWall(out, portalWest, portalWest - 1.4, portalWest - 3.8, portalWest - 4.6);
  const sides = scale === 2 ? 28 : scale === 1 ? 20 : 10;
  for (const x of columns) column(out, x, 42.66, sides);
  // Low walls behind the end openings rise outward from the columns.
  for (const [low, high] of [
    [-34, portalEast + 3],
    [13, portalWest - 3],
  ]) {
    const [a, b] = [Math.min(low, high), Math.max(low, high)];
    const crown = (x) => 8.2 + (4.5 * (x - low)) / (high - low);
    for (const [z, way] of [
      [42.4, 1],
      [41.5, -1],
    ])
      face(
        out,
        'concrete',
        [
          [a, plaza, z],
          [b, plaza, z],
          [b, crown(b), z],
          [a, crown(a), z],
        ],
        [0, 0, way],
        tint(concrete, 0.94),
      );
    face(
      out,
      'concrete',
      [
        [a, crown(a), 42.4],
        [b, crown(b), 42.4],
        [b, crown(b), 41.5],
        [a, crown(a), 41.5],
      ],
      [0, 1, 0],
      concrete,
    );
    face(
      out,
      'concrete',
      [
        [low, plaza, 42.4],
        [low, plaza, 41.5],
        [low, crown(low), 41.5],
        [low, crown(low), 42.4],
      ],
      [Math.sign(low - high), 0, 0],
      concrete,
    );
  }
  if (scale > 0) lettering(out, scale);

  // Pale pleated canopy between the beam and the hall.
  const [x0, x1, zf, zr] = [portalEast + 4, portalWest - 4, rear + 0.05, 18];
  const pleats = scale === 0 ? 7 : 27;
  const high = (z) => 20.7 + (1.3 * (zf - z)) / (zf - zr);
  const deep = (z) => 17.2 + (0.9 * (zf - z)) / (zf - zr);
  for (let i = 0; i < pleats; i++) {
    const a = x0 + ((x1 - x0) * i) / pleats;
    const b = x0 + ((x1 - x0) * (i + 1)) / pleats;
    const m = (a + b) / 2;
    face(
      out,
      'roof',
      [
        [a, high(zf) + 0.1, zf],
        [b, high(zf) + 0.1, zf],
        [b, high(zr) + 0.1, zr],
        [a, high(zr) + 0.1, zr],
      ],
      [0, 1, 0],
      tint(canopy, i % 2 ? 0.96 : 1),
    );
    for (const [edge, way] of [
      [a, -1],
      [b, 1],
    ])
      face(
        out,
        'roof',
        [
          [edge, high(zf), zf],
          [m, deep(zf), zf],
          [m, deep(zr), zr],
          [edge, high(zr), zr],
        ],
        [way * 0.7, -0.7, 0],
        tint(canopy, way > 0 ? 0.9 : 0.78),
      );
    if (scale > 0) box(out, 'steel', [m - 0.16, 16.95, 27.2], [m + 0.16, 17.25, zf], paleSteel);
  }
  if (!scale) return;

  // Brown lattice posts of the retained hall frame stand before the glass.
  for (let i = 0; i < 7; i++) {
    const x = -60.7 + i * 15.7;
    for (const side of [-1, 1])
      box(out, 'steel', [x + side * 1.1 - 0.17, plaza, 28.6], [x + side * 1.1 + 0.17, 17.3, 29], lattice);
    for (let j = 0; j < 4; j++) {
      const [y0, y1] = [plaza + 0.4 + j * 3.05, plaza + 0.4 + (j + 1) * 3.05];
      for (const [p, q] of [
        [-1, 1],
        [1, -1],
      ])
        face(
          out,
          'steel',
          [
            [x + p * 1.05, y0, 28.85],
            [x + p * 1.05, y0 + 0.32, 28.85],
            [x + q * 1.05, y1, 28.85],
            [x + q * 1.05, y1 - 0.32, 28.85],
          ],
          [0, 0, 1],
          lattice,
        );
    }
  }
  // Gate line between the columns under one thick black tube.
  const [g0, g1] = [columns[0] + 2.3, columns[1] - 2.3];
  box(out, 'steel', [g0, 7.55, 42.1], [g1, 8.15, 42.7], gate);
  box(out, 'steel', [g0, 5.02, 42.3], [g1, 5.3, 42.5], gate);
  const pickets = scale === 2 ? 60 : 22;
  for (let i = 0; i <= pickets; i++) {
    const x = g0 + ((g1 - g0) * i) / pickets;
    const half = i % 6 ? 0.05 : 0.14;
    box(out, 'steel', [x - half, 5.02, 42.33], [x + half, 7.6, 42.47], gate);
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
  // The first point is the one inward corner: fanned from there the roof keeps to its outline.
  prism(out, 'roof', [fan[0], ...fan.slice(1).reverse()], 23.6, 30.85, upperRoof);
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
  portal(out, scale);
  plazaPieces(out, scale);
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
