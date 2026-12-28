/** Javett Art Centre galleries, faceted Mapungubwe vault, and Lynnwood Road bridge. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  gallery: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88 },
  screen: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.28 },
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.93 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84 },
  glazing: {
    localRef: 'palette:#66858c',
    name: 'Steel-blue gallery glazing',
    slot: 'window',
    metallic: 0.11,
    roughness: 0.37,
  },
};
const concrete = rgb('b4b1a4');
const vaultConcrete = rgb('a89e8d');
const vaultTones = ['a89e8d', 'a2988a', 'ada392', 'a0978a', 'aa9d89'].map(rgb);
const cladding = rgb('a9b6ae');
const groove = rgb('8b9891');
const pale = rgb('bbb8a9');
const metal = rgb('b4bab8');
const innerMetal = rgb('a0a8a6');
const brick = rgb('9d533a');
const clay = rgb('ad7356');
const gray = rgb('6d7777');
const roof = rgb('959d9e');
const window = rgb('566e76');
const tint = (color, amount) => color.map((value) => value * amount);
const lerp = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const bridgeSoffit = 8.8;
const bridgeFloor = 9.5;
const screenTop = 13.2;
const bridgeRoof = 13.8;
const northLanding = 56;
const deckWidth = 18;

function plate(out, key, points, facing, color) {
  const n = normalFor(...points);
  const p =
    n.reduce((sum, value, i) => sum + value * facing[i], 0) >= 0 ? points : [...points].reverse();
  if (p.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, p, normalFor(...p), color);
}

function galleryVolume(out, key, ring, lower, upper, color) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length];
    plate(
      out,
      key,
      [
        [x, lower, z],
        [a, lower, b],
        [a, upper, b],
        [x, upper, z],
      ],
      [b - z, 0, x - a],
      color,
    );
  }
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const face = indices.slice(i, i + 3).map((index) => ring[index]);
    for (const [y, sign] of [
      [lower, -1],
      [upper, 1],
    ]) {
      plate(
        out,
        key,
        face.map(([x, z]) => [x, y, z]),
        [0, sign, 0],
        color,
      );
    }
  }
}

/** Upright ribs of the sheet cladding, a little proud of each wall of a ring. */
function ribs(out, ring, lower, upper) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const n = Math.floor(length / 0.75);
    for (let j = 1; j < n; j++) {
      const s = (length * j) / n;
      const at = (t, y) => [a[0] + ux * t + uz * 0.04, y, a[1] + uz * t - ux * 0.04];
      const [y, top] = [lower + 0.05, upper - 0.05];
      plate(
        out,
        'screen',
        [at(s - 0.06, y), at(s + 0.06, y), at(s + 0.06, top), at(s - 0.06, top)],
        [uz, 0, -ux],
        groove,
      );
    }
  }
}

/** A row of tall dark panes with pale posts on a wall that faces west; a and b run north. */
function shopfront(out, a, b, count, detail) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const at = (t, y, d) => [a[0] + ux * t + uz * d, y, a[1] + uz * t - ux * d];
  plate(
    out,
    'glazing',
    [at(0, 0.15, 0.05), at(length, 0.15, 0.05), at(length, 3.3, 0.05), at(0, 3.3, 0.05)],
    [uz, 0, -ux],
    tint(window, 0.72),
  );
  if (detail < 2) return;
  for (let i = 0; i <= count; i++) {
    const s = (length * i) / count;
    beam(out, 'screen', at(s, 0.15, 0.09), at(s, 3.3, 0.09), 0.05, 0.05, gray);
  }
  for (const y of [2.35, 3.3])
    beam(out, 'screen', at(0, y, 0.09), at(length, y, 0.09), 0.05, 0.05, gray);
}

function galleries(out, detail) {
  // Leave the eastern side of the named envelope open for Museum Square.
  const main = [
    [15, 4],
    [-10, -2],
    [-17, -7],
    [-15, -25],
    [-22, -28],
    [-30, -42],
    [-26, -54],
    [25, -42],
  ];
  const donor = [
    [24, -41],
    [-20, -51],
    [-17, -64],
    [25, -54],
  ];
  // Ribbed pale green sheet over a concrete ground storey, as the photograph shows beside the vault.
  galleryVolume(out, 'gallery', main, 0, 4.2, concrete);
  galleryVolume(out, 'screen', main, 4.2, 10.85, cladding);
  if (detail === 2) ribs(out, main, 4.2, 10.85);
  prism(out, 'gallery', donor, 0, 8.35, pale);
  galleryVolume(out, 'roof', main, 10.85, 11.07, roof);
  prism(out, 'roof', donor, 8.35, 8.62, roof);
  prism(
    out,
    'roof',
    [
      [10.88, -8.7],
      [-10.42, -13],
      [-7.62, -30.31],
      [13.91, -25.04],
    ],
    11.08,
    12.84,
    rgb('aab0af'),
  );
  const lobby = [
    [-14, -24],
    [-30, -29],
    [-33, -40],
    [-19, -39],
  ];
  galleryVolume(out, 'gallery', lobby, 0, 3.6, pale);
  galleryVolume(out, 'screen', lobby, 3.6, 7.2, cladding);
  if (detail === 2) ribs(out, lobby, 3.6, 7.2);
  shopfront(out, [-30, -29], [-33, -40], 9, detail);
  shopfront(out, [-30, -42], [-26, -54], 8, detail);
  if (!detail) return;
  pergola(out, detail);
}

/** Open steel frame beside the vault: thin posts, a grid of beams, and pierced sheets on some bays. */
function pergola(out, detail) {
  const corners = [
    [-29, 7.5, -32],
    [-28, 7.25, -48],
    [-37, 7.5, -50],
    [-39, 8, -34],
  ];
  const [long, wide] = [6, 4];
  const at = (u, v) => lerp(lerp(corners[0], corners[1], u), lerp(corners[3], corners[2], u), v);
  for (const v of [0, 1]) beam(out, 'screen', at(0, v), at(1, v), 0.12, 0.17, gray);
  for (let i = 0; i <= long; i++)
    if (detail === 2 || i % 3 === 0)
      beam(out, 'screen', at(i / long, 0), at(i / long, 1), 0.08, 0.13, gray);
  if (detail === 2)
    for (let j = 1; j < wide; j++)
      beam(out, 'screen', at(0, j / wide), at(1, j / wide), 0.05, 0.07, gray);
  for (let i = 0; i < long; i++)
    for (let j = 0; j < wide; j++) {
      if ((i * 5 + j * 3) % 7 < 3) continue;
      const sheet = [
        at((i + 0.05) / long, (j + 0.05) / wide),
        at((i + 0.95) / long, (j + 0.05) / wide),
        at((i + 0.95) / long, (j + 0.95) / wide),
        at((i + 0.05) / long, (j + 0.95) / wide),
      ].map(([x, y, z]) => [x, y + 0.2, z]);
      plate(out, 'screen', sheet, [0, 1, 0], metal);
      plate(out, 'screen', sheet, [0, -1, 0], innerMetal);
    }
  for (const [u, v] of [
    [0.03, 0.97],
    [0.5, 0.97],
    [0.97, 0.97],
    [0.97, 0.05],
  ]) {
    const [x, y, z] = at(u, v);
    box(out, 'screen', [x - 0.13, 0, z - 0.13], [x + 0.13, y, z + 0.13], gray);
  }
}

function mountain(out, detail) {
  // Six walls, 17 m above the transfer slab. One blunt corner narrows to a point.
  const feet = [
    [-17, 0, -14],
    [-21, 0, -11],
    [-32, 0, -14],
    [-33.5, 0, -22],
    [-29, 0, -29.5],
    [-16, 0, -26],
  ];
  const top = [
    [-21, 17, -16],
    [-28, 17, -18],
    [-29.5, 17, -21],
    [-27, 17, -25],
    [-20, 17, -23],
  ];
  const faces = [
    [0, 1, 0, 0],
    [1, 2, 1, 0],
    [2, 3, 2, 1],
    [3, 4, 3, 2],
    [4, 5, 4, 3],
    [5, 0, 0, 4],
  ];
  // The concrete was poured in lifts between upright boards: joints, and boards of uneven tone.
  const lifts = detail === 0 ? [0, 1] : [0, 0.24, 0.5, 0.79, 1];
  for (const [f, [a, b, right, left]] of faces.entries()) {
    const width = Math.hypot(feet[a][0] - feet[b][0], feet[a][2] - feet[b][2]);
    const boards = detail === 2 ? Math.ceil(width / 1.5) : 1;
    const mid = lerp(feet[a], feet[b], 0.5);
    const side = [mid[0] + 24, 1.2, mid[2] + 20.5];
    const at = (u, v) => lerp(lerp(feet[a], top[left], v), lerp(feet[b], top[right], v), u);
    for (let k = 0; k + 1 < lifts.length; k++) {
      for (let j = 0; j < boards; j++) {
        const [u, w] = [j / boards, (j + 1) / boards];
        const corners = [
          at(u, lifts[k]),
          at(w, lifts[k]),
          at(w, lifts[k + 1]),
          at(u, lifts[k + 1]),
        ];
        const tone =
          detail === 0 ? vaultConcrete : vaultTones[(j * 2 + k * 3 + f + (j % 3) * k) % 5];
        // The joint of two boards may be a little out of plane: two triangles each.
        const halves = [
          [corners[0], corners[1], corners[2]],
          [corners[0], corners[2], corners[3]],
        ];
        for (const half of halves) {
          const [p, q, s] = half;
          const flat = [p, q, s].every(
            (c, i) => Math.hypot(...c.map((v, n) => v - half[(i + 1) % 3][n])) > 0.02,
          );
          if (flat) plate(out, 'gallery', half, side, tone);
        }
      }
      if (detail === 2 && k > 0)
        beam(
          out,
          'gallery',
          at(0.01, lifts[k]),
          at(0.99, lifts[k]),
          0.045,
          0.03,
          tint(vaultConcrete, 0.72),
        );
    }
  }
  for (let i = 1; i + 1 < top.length; i++)
    plate(out, 'gallery', [top[0], top[i], top[i + 1]], [0, 1, 0], tint(vaultConcrete, 1.05));
}

function screenCell(out, x, lo, hi, from, to, sign, crossHole) {
  const point = (u, v) => [x, lo + (hi - lo) * v, from + (to - from) * u];
  const faces = crossHole
    ? [
        [0, 0, 0.22, 1],
        [0.78, 0, 1, 1],
        [0.22, 0, 0.78, 0.2],
        [0.22, 0.8, 0.78, 1],
        [0.22, 0.2, 0.39, 0.39],
        [0.61, 0.2, 0.78, 0.39],
        [0.22, 0.61, 0.39, 0.8],
        [0.61, 0.61, 0.78, 0.8],
      ]
    : [
        [0, 0, 0.26, 1],
        [0.74, 0, 1, 1],
        [0.26, 0, 0.74, 0.26],
        [0.26, 0.74, 0.74, 1],
      ];
  for (const [u, v, w, t] of faces) {
    const ring = [point(u, v), point(w, v), point(w, t), point(u, t)];
    plate(out, 'gallery', ring, [sign, 0, 0], metal);
    plate(
      out,
      'gallery',
      ring.map(([a, b, c]) => [a - sign * 0.064, b, c]),
      [-sign, 0, 0],
      innerMetal,
    );
  }
}

function bridge(out, detail) {
  const left = -deckWidth / 2,
    right = deckWidth / 2;
  const start = (x) => x * 0.25;
  const end = (x) => 36 + x * 0.25;
  const ring = [
    [left, start(left)],
    [right, start(right)],
    [right, end(right)],
    [left, end(left)],
  ];
  prism(out, 'gallery', ring, bridgeSoffit, bridgeFloor, concrete);
  // Seven full length precast girders. Keep their estimated depth above the vehicle corridor.
  if (detail)
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.5;
      beam(
        out,
        'gallery',
        [x, bridgeSoffit - 0.2, start(x) - 0.06],
        [x, bridgeSoffit - 0.2, end(x) + 0.06],
        1.65,
        0.44,
        concrete,
      );
    }
  prism(out, 'roof', ring, bridgeRoof, bridgeRoof + 0.38, roof);
  for (const side of [-1, 1]) {
    const x = (side * deckWidth) / 2;
    const a = start(x),
      b = end(x);
    const glassX = x - side * 1.52;
    plate(
      out,
      'glazing',
      [
        [glassX, bridgeFloor, a],
        [glassX, bridgeFloor, b],
        [glassX, bridgeRoof, b],
        [glassX, bridgeRoof, a],
      ],
      [side, 0, 0],
      window,
    );
    if (!detail) {
      plate(
        out,
        'gallery',
        [
          [x, bridgeFloor, a],
          [x, bridgeFloor, b],
          [x, bridgeRoof, b],
          [x, bridgeRoof, a],
        ],
        [side, 0, 0],
        metal,
      );
      continue;
    }
    const cols = detail === 2 ? 32 : 11,
      rows = detail === 2 ? 5 : 2;
    for (let i = 0; i < cols; i++) {
      const u = a + ((b - a) * i) / cols,
        v = a + ((b - a) * (i + 1)) / cols;
      for (let j = 0; j < rows; j++) {
        const lo = bridgeFloor + ((screenTop - bridgeFloor) * j) / rows,
          hi = bridgeFloor + ((screenTop - bridgeFloor) * (j + 1)) / rows;
        screenCell(out, x, lo, hi, u, v, side, (i + j) % 3 !== 1);
      }
      if (i % 4 === 0)
        beam(out, 'screen', [x, bridgeFloor, u], [x, bridgeRoof, u], 0.085, 0.1, innerMetal);
    }
    plate(
      out,
      'screen',
      [
        [x, screenTop, a],
        [x, screenTop, b],
        [x, bridgeRoof, b],
        [x, bridgeRoof, a],
      ],
      [side, 0, 0],
      metal,
    );
  }
  const landing = [
    [left, end(left)],
    [right, end(right)],
    [6.15, 44.72],
    [-6.86, 44.72],
    [-8.4, 42.8],
  ];
  prism(out, 'gallery', landing, 0.65, bridgeFloor, concrete);
  const lip = [
    [-9, bridgeRoof, 33.75],
    [9, bridgeRoof, 38.25],
    [-7, 15, 58],
  ];
  plate(out, 'roof', lip, [0, 1, 0], roof);
  plate(
    out,
    'screen',
    lip.map(([x, y, z]) => [x, y - 0.26, z]),
    [0, -1, 0],
    innerMetal,
  );
  const pathLeft = -7.06,
    pathRight = -0.68,
    stairRun = 12.75;
  const toe = 1.95;
  for (const x of [pathLeft - 0.29, pathRight + 0.29]) {
    const top = bridgeFloor + 0.24,
      end = toe + 1.68,
      base = toe - 0.61;
    for (const [side, sign] of [
      [x - 0.34, -1],
      [x + 0.33, 1],
    ]) {
      plate(
        out,
        'brick',
        [
          [side, base, 44.72],
          [side, base, 57.12],
          [side, end, 57.12],
          [side, top, 44.72],
        ],
        [sign, 0, 0],
        brick,
      );
    }
    plate(
      out,
      'brick',
      [
        [x - 0.34, top, 44.72],
        [x - 0.34, end, 57.12],
        [x + 0.33, end, 57.12],
        [x + 0.33, top, 44.72],
      ],
      [0, 1, 0],
      clay,
    );
    box(out, 'screen', [x - 0.12, bridgeFloor - 1.12, 47.8], [x + 0.12, 14.25, 48.04], gray);
  }
  const n = detail === 2 ? 40 : detail === 1 ? 12 : 4;
  for (let i = 0; i < n; i++) {
    const low = 44.72 + (stairRun * i) / n,
      high = 44.72 + (stairRun * (i + 1)) / n;
    const top = bridgeFloor - ((bridgeFloor - toe) * (i + 1)) / n;
    box(out, 'gallery', [pathLeft, top - 0.27, low], [pathRight, top, high + 0.02], pale);
  }
  if (detail) {
    for (const x of [pathLeft + 0.28, pathRight - 0.27]) {
      beam(
        out,
        'screen',
        [x, bridgeFloor + 0.92, 44.72],
        [x, toe + 0.92, 57.48],
        0.061,
        0.077,
        gray,
      );
    }
    box(out, 'brick', [-8.4, 0.63, northLanding - 0.2], [-6.7, toe, northLanding + 4.01], clay);
    const pavilion = [
      [-9.08, 43.15],
      [-7.24, 43.15],
      [-7.24, 47.68],
      [-9.08, 47.68],
    ];
    prism(out, 'brick', pavilion, 0.72, bridgeFloor - 0.1, brick);
    prism(out, 'glazing', pavilion, bridgeFloor - 0.1, 12.12, window);
    for (const [x, z] of pavilion) {
      box(
        out,
        'screen',
        [x - 0.055, bridgeFloor - 0.12, z - 0.055],
        [x + 0.055, 12.38, z + 0.055],
        metal,
      );
    }
  }
}

function build(out, detail) {
  galleries(out, detail);
  mountain(out, detail);
  bridge(out, detail);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
