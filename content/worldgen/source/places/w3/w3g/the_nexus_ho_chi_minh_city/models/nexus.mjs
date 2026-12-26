/** The two completed 3A–3B office blocks, fitted to their separate mapped footprints. */
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.28, roughness: 0.31 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.26, roughness: 0.48 },
  concrete: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.81 },
  foundation: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.79 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.85 },
  soffit: { slot: 'trim', graph: 'metal_painted', metallic: 0.12, roughness: 0.6 },
};

const darkFin = rgb('34434f');
const silver = rgb('aebbc0');
const channel = rgb('566f7f');
const slab = rgb('afa99d');
const lobby = rgb('4e6d81');
const doors = rgb('405766');
const cladding = rgb('b6ac97');
const wood = rgb('775344');
const plant = rgb('65785f');
const equipment = rgb('677273');
const letters = rgb('f1f4f4');

const towers = [
  {
    ring: [
      [-17.603, 3.991],
      [-27.587, 49.319],
      [12.89, 48.416],
      [20.331, 11.558],
    ],
    center: [-2.992, 28.321],
    height: 97.5,
    floors: 26,
    entranceEdge: 1,
    entryWidth: 17.6,
    canopy: 5.4,
    lobbyHeight: 7.6,
    groundScale: 0.855,
    gradeY: -0.1,
    finFractions: [0.25, 0.5, 0.75],
    tint: ['5d829a', '60849b', '5b8097', '64869b', '587b93'].map(rgb),
  },
  {
    ring: [
      [30.892, -40.798],
      [-4.264, -56.618],
      [-12.936, -17.204],
      [24.533, -9.315],
    ],
    center: [9.556, -30.984],
    height: 137,
    floors: 35,
    entranceEdge: 0,
    entryWidth: 22.6,
    canopy: 7.0,
    lobbyHeight: 8.5,
    groundScale: 0.889,
    gradeY: 0.33,
    finFractions: [0.21, 0.42, 0.63, 0.84],
    tint: ['547890', '587c94', '567990', '5b7e95', '52768e'].map(rgb),
  },
];

const at = (point, y) => [point[0], y, point[1]];
const inset = ({ ring, center }, scale) =>
  ring.map(([x, z]) => [center[0] + (x - center[0]) * scale, center[1] + (z - center[1]) * scale]);
function volume(out, slot, ring, low, high, color) {
  loft(out, slot, [ring.map((p) => at(p, low)), ring.map((p) => at(p, high))], color);
}

function edge(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz);
  return {
    length,
    point: (distance, offset = 0) => [
      a[0] + (dx * distance - dz * offset) / length,
      a[1] + (dz * distance + dx * offset) / length,
    ],
  };
}

function strip(out, slot, face, start, end, inner, outer, bottom, top, color) {
  const p = face.point;
  volume(
    out,
    slot,
    [p(start, inner), p(start, outer), p(end, outer), p(end, inner)],
    bottom,
    top,
    color,
  );
}

function curtain(out, tower, detail) {
  const { ring, height, lobbyHeight, floors, tint, finFractions } = tower;
  const top = height - 1.0;
  const stride = [floors, 7, 3, 1][detail];
  const floorCount = floors - 2;
  for (let i = 0; i < ring.length; i++) {
    const face = edge(ring[i], ring[(i + 1) % ring.length]);
    const point = (a, y) => at(face.point(a), y);
    const positions = [0, ...finFractions.map((f) => f * face.length), face.length];
    for (let bay = 0; bay < positions.length - 1; bay++) {
      const a = positions[bay],
        b = positions[bay + 1];
      for (let row = 0; row < floorCount; row += stride) {
        const y = lobbyHeight + ((top - lobbyHeight) * row) / floorCount;
        const high =
          lobbyHeight + ((top - lobbyHeight) * Math.min(floorCount, row + stride)) / floorCount;
        const panels = [1, 2, 3, 4][detail];
        for (let panel = 0; panel < panels; panel++) {
          const start = a + ((b - a) * panel) / panels,
            end = a + ((b - a) * (panel + 1)) / panels;
          const corners = [point(start, y), point(end, y), point(end, high), point(start, high)];
          const stripIndex = bay * panels + panel + 1;
          const story = Math.floor(row / stride) + 1;
          const shade = ((i * 1297 + stripIndex * 827) ^ (story * 1747)) % tint.length;
          quad(out, 'glass', corners, normalFor(...corners), tint[shade]);
        }
        if (detail >= 2 && bay === 0 && row > 0) {
          const a = at(face.point(0, 0.015), y),
            b = at(face.point(face.length, 0.015), y);
          beam(out, 'trim', a, b, 0.052, 0.055, channel);
        }
      }
    }
    for (const f of finFractions) {
      const mid = f * face.length;
      strip(
        out,
        'trim',
        face,
        mid - 0.37,
        mid + 0.37,
        -0.065,
        0.39,
        lobbyHeight - 0.14,
        height - 0.05,
        darkFin,
      );
      if (detail >= 2)
        strip(
          out,
          'trim',
          face,
          mid - 0.36,
          mid - 0.3,
          0.388,
          0.422,
          lobbyHeight,
          height - 0.13,
          silver,
        );
    }
    for (const mid of [0.19, face.length - 0.19]) {
      strip(
        out,
        'trim',
        face,
        mid - 0.18,
        mid + 0.18,
        -0.012,
        0.16,
        lobbyHeight - 0.08,
        height - 0.08,
        darkFin,
      );
    }
  }
}

function entry(out, tower, detail) {
  const { entranceEdge, entryWidth, canopy, lobbyHeight, gradeY } = tower;
  const ground = inset(tower, tower.groundScale);
  volume(out, 'glass', ground, gradeY + 0.07, lobbyHeight + 0.01, lobby);
  const e = edge(ground[entranceEdge], ground[(entranceEdge + 1) % ground.length]);
  const a = (e.length - entryWidth) / 2,
    b = a + entryWidth;
  const soffitY = lobbyHeight - 2.6;
  strip(out, 'soffit', e, a, b, -0.15, canopy, soffitY, soffitY + 0.26, wood);
  strip(
    out,
    'trim',
    e,
    a - 0.16,
    b + 0.16,
    -0.18,
    canopy + 0.12,
    soffitY + 0.24,
    soffitY + 0.72,
    silver,
  );
  strip(out, 'foundation', e, a - 1, b + 1, -0.42, canopy + 1.95, -0.9, gradeY + 0.235, slab);
  strip(
    out,
    'foundation',
    e,
    a - 1.3,
    b + 1.3,
    canopy + 1.94,
    canopy + 3.22,
    -0.8,
    gradeY + 0.1,
    slab,
  );
  for (const f of [0.13, 0.5, 0.87]) {
    const [x, z] = e.point(a + f * entryWidth, canopy - 1.22);
    const sides = [4, 6, 12, 12][detail];
    const ring = Array.from({ length: sides }, (_, i) => {
      const angle = (-i * 2 * Math.PI) / sides;
      return [x + 0.56 * Math.cos(angle), z + 0.56 * Math.sin(angle)];
    });
    volume(out, 'concrete', ring, gradeY + 0.17, soffitY + 0.07, cladding);
  }
  if (detail === 0) return;
  strip(out, 'glass', e, a + 2, b - 2, 0.01, 0.09, gradeY + 0.235, 3.55, doors);
  for (let i = 0; i <= 8; i++) {
    const mid = a + 2 + ((entryWidth - 4) * i) / 8;
    strip(out, 'trim', e, mid - 0.046, mid + 0.046, 0.09, 0.15, gradeY + 0.235, 3.62, channel);
  }
}

/** White capitals drawn as strokes [x0, y0, x1, y1] on a unit cell 0.7 wide and 1 high. */
const glyphs = {
  T: [
    [0, 0.92, 0.7, 0.92],
    [0.35, 0, 0.35, 0.92],
  ],
  H: [
    [0.08, 0, 0.08, 1],
    [0.62, 0, 0.62, 1],
    [0.08, 0.5, 0.62, 0.5],
  ],
  E: [
    [0.08, 0, 0.08, 1],
    [0.08, 0.08, 0.66, 0.08],
    [0.08, 0.5, 0.6, 0.5],
    [0.08, 0.92, 0.66, 0.92],
  ],
  N: [
    [0.08, 0, 0.08, 1],
    [0.62, 0, 0.62, 1],
    [0.1, 0.94, 0.6, 0.06],
  ],
  X: [
    [0.08, 0, 0.62, 1],
    [0.08, 1, 0.62, 0],
  ],
  U: [
    [0.08, 0.06, 0.08, 1],
    [0.62, 0.06, 0.62, 1],
    [0.08, 0.08, 0.62, 0.08],
  ],
  S: [
    [0.08, 0.08, 0.62, 0.08],
    [0.62, 0.08, 0.62, 0.5],
    [0.08, 0.5, 0.62, 0.5],
    [0.08, 0.5, 0.08, 0.92],
    [0.08, 0.92, 0.62, 0.92],
  ],
};

/** The name along the top of the inland tower's river side, read from left to right outside. */
function sign(out, tower) {
  const face = edge(tower.ring[2], tower.ring[3]);
  const text = 'THE NEXUS';
  const size = 3.3,
    pitch = 3.35,
    base = tower.height - 7.4;
  const start = (face.length - pitch * (text.length - 0.3)) / 2;
  [...text].forEach((letter, index) => {
    for (const [x0, y0, x1, y1] of glyphs[letter] ?? []) {
      const at3 = (x, y) =>
        at(face.point(start + index * pitch + x * size, 0.52), base + y * size);
      beam(out, 'trim', at3(x0, y0), at3(x1, y1), 0.5, 0.22, letters);
    }
  });
}

function build(out, detail) {
  for (const tower of towers) {
    const base = inset(tower, tower.groundScale + 0.025);
    volume(out, 'foundation', base, -2.5, tower.gradeY + 0.14, slab);
    entry(out, tower, detail);
    volume(out, 'trim', tower.ring, tower.lobbyHeight - 0.51, tower.lobbyHeight + 0.035, silver);
    curtain(out, tower, detail);
    const roofEdge = inset(tower, 1.002);
    for (let i = 0; i < roofEdge.length; i++) {
      const face = edge(roofEdge[i], roofEdge[(i + 1) % roofEdge.length]);
      strip(
        out,
        'trim',
        face,
        0,
        face.length,
        -0.31,
        0.025,
        tower.height - 1.29,
        tower.height,
        darkFin,
      );
    }
    volume(out, 'roof', inset(tower, 0.99), tower.height - 1.04, tower.height - 0.87, equipment);
    volume(out, 'trim', inset(tower, 0.6), tower.height - 2.1, tower.height - 0.13, equipment);
  }
  const square = [
    [-18.5, -10.4],
    [-20.3, 7.1],
    [20.4, 8.7],
    [24.6, -6.0],
  ];
  volume(out, 'foundation', square, -0.72, 0.08, slab);
  if (detail === 0) return;
  if (detail >= 2) sign(out, towers[1]);
  for (const [a, b, c, d] of [
    [-18.2, -8.5, -14.8, 3.3],
    [20.2, -4.8, 23.1, 4.9],
  ]) {
    const p = [
      [a, b],
      [a, d],
      [c, d],
      [c, b],
    ];
    volume(out, 'concrete', p, 0.08, 0.59, slab);
    const plants = [
      [a + 0.18, b + 0.18],
      [a + 0.18, d - 0.18],
      [c - 0.18, d - 0.18],
      [c - 0.18, b + 0.18],
    ];
    volume(out, 'roof', plants, 0.55, 0.66, plant);
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
