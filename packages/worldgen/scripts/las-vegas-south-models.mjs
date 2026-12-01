/** South Strip resort and venue exteriors. Dimensions and alignment use published heights and
 * ordinary exterior references. Each skyline retains the same named masses and frontage cues. */
import { beam, loft, radialRing, sphere } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad, tube, tubePath } from './structure-mesh.mjs';

const east = Math.PI / 2;
const west = -east;
const limestone = '#e0d4ba';
const ivory = '#eee5d4';
const sandstone = '#b9956a';
const warmGold = '#ad8651';
const bronze = '#98764c';
const steel = '#b2bdbe';
const charcoal = '#353b43';
const blueGlass = '#46677a';

const source = (url, facts, license = 'Copyright retained; research reference only') => ({
  url,
  license,
  facts,
});
const coordinates = (page, facts) =>
  source(`https://en.wikipedia.org/wiki/${page}`, facts, 'CC BY-SA 4.0 article text');
const towers = (facts) => coordinates('List_of_tallest_buildings_in_Las_Vegas', facts);
const banded = (detail, floors, mullions, trim) => (detail ? { floors, mullions, trim } : {});

// Offsets and yaw share the Molen rotation convention. This places each wing against the
// common core without hiding the triangular gaps between the wings.
function radialWing(out, angle, length, width, base, top, hex, options) {
  const radius = length / 2 + 5;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;
  block(out, x, z, width, length, base, top, hex, { ...options, angle });
}

function mandalayBay(out, detail) {
  pavilion(out, -12, -14, 180, 168, 0, 13, limestone);
  block(out, 10, 1, 26, 26, 10, 140, bronze, { slot: 'glass', chamfer: 5 });
  for (const [angle, length] of [
    [0.16, 58],
    [2.25, 89],
    [-1.94, 73],
  ]) {
    radialWing(out, angle, length, 32, 11, 138, warmGold, {
      slot: 'glass',
      chamfer: 4,
      ...banded(detail, 34, 10, '#c8a66a'),
    });
    radialWing(out, angle, length, 34, 136, 146, '#be9a60', {
      slot: 'trim',
      chamfer: 3,
    });
    const x = Math.sin(angle) * (length + 3);
    const z = Math.cos(angle) * (length + 3);
    block(out, x, z, 12, 4, 14, 144, '#d2b685', { slot: 'trim', angle });
  }
  pavilion(out, 7, 71, 58, 22, 0, 8, '#d5be99');
  if (detail) {
    block(out, 7, 86, 43, 9, 5, 7.6, '#b69c73', { slot: 'trim' });
    for (const x of [-11, -2, 16, 25])
      block(out, x, 89, 1.6, 1.6, 0, 5, limestone, { slot: 'stone' });
  }
}

function wLasVegas(out, detail) {
  pavilion(out, 0, 13, 99, 57, 0, 12, '#c5af90');
  block(out, 0, 1, 30, 32, 11, 142, '#997548', { slot: 'glass', chamfer: 6 });
  for (const [side, width] of [
    [-1, 54],
    [1, 48],
  ]) {
    const x = side * 21;
    const angle = side * 0.22;
    block(out, x, -5, width, 25, 8, 141, '#ae8b50', {
      slot: 'glass',
      angle,
      chamfer: 3,
      ...banded(detail, 34, 10, '#c5a771'),
    });
    block(out, x, -5, width + 1, 26, 140, 146, '#be9b5d', { slot: 'trim', angle, chamfer: 3 });
  }
  block(out, 0, -2, 35, 27, 145, 148, '#a8844e', { slot: 'roof', chamfer: 3 });
  block(out, 0, 33, 45, 15, 6, 9, steel, { slot: 'trim', chamfer: 2 });
}

function castleTurret(out, { x, z, radius, base, ledge, peak, roof }, detail) {
  const skirt = [base, radius * 1.13, radius * 1.13, 'stone', ivory];
  const corbel = [ledge, radius * 1.3, radius * 1.3, 'stone', ivory];
  const eave = [ledge + 2.6, radius * 1.2, radius * 1.2, 'trim', roof];
  const point = [peak, 0.22, 0.22, 'trim', '#b6925b'];
  ringTower(
    out,
    x,
    z,
    detail
      ? [
          skirt,
          [base + 3, radius, radius, 'stone', ivory],
          [ledge - 2, radius, radius, 'stone', '#e0d1bb'],
          corbel,
          [ledge + 2, radius * 1.3, radius * 1.3, 'stone', ivory],
          eave,
          [peak - 2, 0.55, 0.55, 'roof', roof],
          point,
        ]
      : [
          skirt,
          [ledge - 2, radius, radius, 'stone', '#e0d1bb'],
          corbel,
          eave,
          [...point.slice(0, 3), 'roof', roof],
        ],
    detail ? 12 : 7,
  );
  if (detail) {
    block(out, x, z + radius + 0.1, radius * 0.33, 0.24, ledge - 8, ledge - 3.5, '#59606d', {
      slot: 'glass',
    });
  }
}

// A layered voussoir arch with a visibly open springing column on each side.
function stoneArch(out, x, z, bottom, spring, width, rise, depth, thickness, detail) {
  const left = x - width / 2;
  const right = x + width / 2;
  const segments = detail ? 12 : 4;
  for (const [a, b] of [
    [left - thickness, left],
    [right, right + thickness],
  ])
    block(out, (a + b) / 2, z, b - a, depth, bottom, spring + 0.05, limestone, { slot: 'stone' });
  const point = (i, add, zz) => {
    const theta = Math.PI - (i * Math.PI) / segments;
    return [x + (width / 2 + add) * Math.cos(theta), spring + (rise + add) * Math.sin(theta), zz];
  };
  for (let i = 0; i < segments; i++) {
    const front = z + depth / 2;
    const back = z - depth / 2;
    const a = point(i, 0, front);
    const b = point(i + 1, 0, front);
    const c = point(i, thickness, front);
    const d = point(i + 1, thickness, front);
    const e = point(i, 0, back);
    const f = point(i + 1, 0, back);
    const g = point(i, thickness, back);
    const h = point(i + 1, thickness, back);
    const stone = color(i % 2 ? limestone : ivory);
    const theta = Math.PI - ((i + 0.5) * Math.PI) / segments;
    const outer = [Math.cos(theta), Math.sin(theta), 0];
    quad(out, 'stone', [a, b, d, c], [0, 0, 1], stone);
    quad(out, 'stone', [e, g, h, f], [0, 0, -1], stone);
    quad(out, 'stone', [c, d, h, g], outer, stone);
    quad(out, 'stone', [e, f, b, a], [-outer[0], -outer[1], 0], stone);
  }
}

function excalibur(out, detail) {
  pavilion(out, 0, -34, 188, 122, 0, 13, '#d1c2ac');
  for (const x of [-55, 54]) {
    block(out, x, -42, 38, 106, 11, 72, '#dbd1bd', {
      chamfer: 3,
      ...banded(detail, 24, 7, '#bbac99'),
    });
    block(out, x, -41, 41, 7, 64, 74, '#eee5d6', { slot: 'trim' });
    block(out, x, -51, 80, 22, 11, 72, '#e8dccb', {
      ...banded(detail, 23, 12, '#c6b7a0'),
    });
    block(out, x, -43, 33, 8, 71, 76, '#8b6d7e', { slot: 'roof' });
  }
  block(out, -29, 43, 48, 41, 0, 26, ivory, { slot: 'stone', chamfer: 3 });
  block(out, 29, 43, 48, 41, 0, 26, ivory, { slot: 'stone', chamfer: 3 });
  block(out, 0, 27, 46, 23, 0, 27, limestone, { slot: 'stone' });
  stoneArch(out, 0, 54, 0, 13, 23, 9, 10, 4.2, detail);
  for (const turret of [
    { x: -49, z: 63, radius: 8, base: 0, ledge: 26, peak: 47, roof: '#943f51' },
    { x: -31, z: 66, radius: 6, base: 0, ledge: 21, peak: 37, roof: '#476c99' },
    { x: -17, z: 55, radius: 7, base: 0, ledge: 35, peak: 54, roof: '#4f6e9e' },
    { x: 15, z: 57, radius: 6, base: 0, ledge: 30, peak: 47, roof: '#993f4d' },
    { x: 34, z: 65, radius: 7, base: 0, ledge: 31, peak: 49, roof: '#466a9a' },
    { x: 54, z: 60, radius: 7.5, base: 0, ledge: 24, peak: 42, roof: '#a45252' },
    { x: 1, z: 27, radius: 5, base: 12, ledge: 39, peak: 56, roof: '#486995' },
  ])
    castleTurret(out, turret, detail);
  for (const center of [-40, 38])
    for (const offset of detail ? [-12, -6, 0, 6, 12] : [-11, 0, 11])
      block(out, center + offset, 63, 3.6, 2.5, 26, 29, ivory, { slot: 'stone' });
}

function empireState(out, x, z, detail) {
  const hex = '#c0ab8c';
  block(out, x, z, 42, 38, 12, 99, hex, { ...banded(detail, 21, 9, '#a98c6b') });
  block(out, x, z - 1, 32, 30, 96, 116, '#ccba9b', { ...banded(detail, 5, 7, '#a88e75') });
  block(out, x, z - 3, 25, 26, 114, 132, '#c3af90', { ...banded(detail, 4, 5, '#9b876e') });
  block(out, x, z - 3, 14, 14, 131, 140, '#d5c3a7', { slot: 'trim', chamfer: 2 });
  ringTower(
    out,
    x,
    z - 3,
    [
      [140, 4.4, 4.4, 'trim', steel],
      [149, 2.5, 2.5, 'trim', steel],
      [161, 0.6, 0.6, 'trim', '#ccc4b3'],
    ],
    detail ? 10 : 6,
  );
}

function chrysler(out, x, z, detail) {
  block(out, x, z, 28, 26, 12, 97, '#968796', {
    ...banded(detail, 23, 7, '#b6a7ae'),
  });
  block(out, x, z, 22, 22, 93, 109, '#a59caa', {
    ...banded(detail, 4, 5, '#c5bec4'),
  });
  const tiers = [
    [108, 14, 12.2],
    [113, 13, 11],
    [117, 8, 7.5],
    [122, 7.8, 7.2],
    [126, 3.2, 3.2],
    [136, 0.45, 0.45],
  ];
  const rings = (detail ? tiers : [tiers[0], tiers[1], tiers[2], tiers[5]]).map(([y, rx, rz]) =>
    radialRing(y, rx, rz, 8, [x, z], Math.PI / 8),
  );
  loft(out, 'trim', rings, color('#c2cccd'));
  if (detail) {
    for (const y of [110, 116, 121]) {
      const sleeve = 12.1 - (y - 110) * 0.57;
      for (const offset of [-0.56, 0, 0.56]) {
        const center = x + sleeve * offset;
        const front = z + sleeve * 0.73;
        const glass = color('#687783');
        out.addTriangle(
          'glass',
          'palette:#ffffff',
          [
            [center - 0.9, y, front],
            [center + 0.9, y, front],
            [center, y + 2.1, front],
          ],
          [0, 0, 1],
          [
            [0, 0],
            [1, 0],
            [0.5, 1],
          ],
          glass,
        );
      }
    }
  }
}

function liberty(out, x, z, detail) {
  const copper = '#719984';
  block(out, x, z, 19, 18, 0, 4, sandstone, { slot: 'stone', chamfer: 2.5 });
  block(out, x, z, 13, 12, 4, 15, limestone, { slot: 'stone', chamfer: 1 });
  block(out, x, z, 16, 15, 15, 18, '#d8c5a4', { slot: 'stone', chamfer: 1.2 });
  const hem = [
    [18, 4, 2.7, 'trim', copper],
    [22, 3.7, 2.5, 'trim', '#68927e'],
    [31, 2.9, 2.15, 'trim', copper],
    [36, 3.2, 2.1, 'trim', '#7da18f'],
    [38.2, 1.5, 1.6, 'trim', copper],
  ];
  ringTower(out, x, z, hem, detail ? 8 : 5);
  sphere(out, 'trim', [x, 39.5, z + 0.35], [1.52, 2.1, 1.4], color(copper), detail ? 8 : 6, 4);
  beam(out, 'trim', [x - 2, 35.5, z + 0.1], [x - 4.8, 40, z + 0.3], 2, 1.6, color(copper));
  beam(out, 'trim', [x - 4.8, 40, z + 0.3], [x - 6.4, 46, z + 0.4], 1.3, 1.15, color(copper));
  tube(out, 'trim', [x - 6.45, 45.2, z + 0.4], [x - 6.45, 47.9, z + 0.4], 0.56, color(copper), 4);
  ringTower(
    out,
    x - 6.45,
    z + 0.4,
    [
      [47.7, 0.6, 0.6, 'trim', '#b78b54'],
      [48.7, 0.92, 0.73, 'trim', '#c9a66a'],
      [50, 0.22, 0.22, 'trim', '#c9a66a'],
    ],
    5,
  );
  block(out, x + 2.2, z + 2.1, 3.1, 1, 29.7, 35.4, '#6e9082', { slot: 'trim', chamfer: 0.3 });
  for (let i = 0; i < 7; i++) {
    const theta = (i * Math.PI) / 6;
    const point = [x + 2.85 * Math.cos(theta), 40.6 + 1.3 * Math.sin(theta), z + 0.45];
    tube(out, 'trim', [x, 40.2, z + 0.4], point, 0.22, color(copper), 3);
  }
}

function brooklynBridge(out, detail) {
  block(out, 36, 75, 76, 6, 5.6, 7.1, '#7d7368', { slot: 'trim' });
  for (const x of [9, 63]) {
    stoneArch(out, x, 75, 0, 12, 6.8, 3.1, 5.8, 1.9, detail);
    block(out, x, 75, 12, 6.2, 17, 19, limestone, { slot: 'stone' });
  }
  for (const z of detail ? [72.5, 77.5] : [75]) {
    const points = [
      [-2, 7, z],
      [9, 19, z],
      [22, 12, z],
      [36, 9.1, z],
      [50, 12, z],
      [63, 19, z],
      [74, 7, z],
    ];
    tubePath(out, 'trim', points, 0.34, color('#a28a73'), 3);
    if (detail)
      for (const [x, y] of [
        [16, 15],
        [22, 12],
        [29, 10.5],
        [43, 10.5],
        [50, 12],
        [56, 15],
      ])
        tube(out, 'trim', [x, 7, z], [x, y, z], 0.16, color('#a28a73'), 3);
  }
}

function newYork(out, detail) {
  pavilion(out, -5, -12, 154, 125, 0, 11, '#b89678');
  for (const [x, z, width, depth, height, hex] of [
    [-52, -12, 31, 35, 76, '#a7745d'],
    [-30, -34, 29, 28, 92, '#a86e5e'],
    [6, -46, 24, 30, 82, '#878f89'],
    [42, -37, 31, 33, 108, '#a57363'],
    [57, -7, 30, 33, 83, '#c1ab90'],
    [61, 20, 22, 25, 54, '#8b9b99'],
    [32, 34, 26, 22, 41, '#bd9781'],
    [8, 39, 23, 24, 32, '#a26954'],
    [-21, 26, 26, 22, 43, '#a67c73'],
    [-54, 23, 26, 25, 66, '#a4b1a5'],
  ]) {
    block(out, x, z, width, depth, 10, height - 4, hex, {
      slot: 'brick',
      ...banded(detail, Math.ceil(height / 4), 5, '#ae9987'),
    });
    if (detail)
      block(out, x, z, width * 0.82, depth * 0.9, height - 4, height, hex, { slot: 'roof' });
  }
  empireState(out, -16, -5, detail);
  chrysler(out, 27, 4, detail);
  liberty(out, -120, 86, detail);
  brooklynBridge(out, detail);
  const coaster = [
    [-74, 15, -33],
    [-101, 38, -8],
    [-104, 60, 27],
    [-100, 45, 55],
    [-52, 17, 60],
    [-35, 17, 55],
    [-15, 27, 55],
    [0, 21, 56],
    [19, 13, 55],
    [37, 21, 52],
    [57, 29, 47],
    [77, 24, 38],
    [86, 16, 19],
    [79, 11.5, 0],
    [76, 11.5, -29],
  ];
  const red = color('#a74542');
  const track = detail ? coaster : coaster.filter((_, i) => ![1, 5, 7, 9, 11].includes(i));
  for (const offset of detail ? [-0.7, 0.7] : [0]) {
    const points = track.map(([x, y, z]) => [x, y, z + offset]);
    tubePath(out, 'trim', points, detail ? 0.44 : 0.9, red, detail ? 5 : 3);
  }
  const supportColor = color('#d0c7ae');
  for (const index of detail ? [1, 2, 3, 4, 6, 8, 10, 12, 14] : [2, 4, 8, 12]) {
    const [x, y, z] = coaster[index];
    tube(out, 'trim', [x, 0, z], [x, y - 0.2, z], detail ? 0.65 : 0.9, supportColor, 4);
  }
  if (detail) {
    for (const [x, y, z] of coaster) tube(out, 'trim', [x, y, z - 1], [x, y, z + 1], 0.24, red, 4);
  }
}

function mgmGrand(out, detail) {
  pavilion(out, 0, 30, 205, 158, 0, 18, '#829488');
  block(out, 0, -4, 39, 45, 13, 91, '#476a58', { slot: 'glass', chamfer: 5 });
  for (const [angle, length] of [
    [0, 63],
    [east, 77],
    [Math.PI, 76],
    [west, 76],
  ]) {
    radialWing(out, angle, length, 37, 14, 89, '#3f6354', {
      slot: 'glass',
      chamfer: 2,
      ...banded(detail, 24, 10, '#789a82'),
    });
    radialWing(out, angle, length + 1, 39, 87, 93, '#6a8772', { slot: 'trim', chamfer: 2 });
    const x = Math.sin(angle) * (length + 4);
    const z = Math.cos(angle) * (length + 4);
    block(out, x, z, 7.5, 5, 19, 89, '#597765', { slot: 'trim', angle });
  }
  ringTower(
    out,
    61,
    108,
    [
      [0, 32, 22, 'stone', limestone],
      [3, 29, 20, 'stone', limestone],
      [7, 26, 18, 'glass', '#547465'],
      [11, 26, 18, 'glass', '#547465'],
      [12.5, 28, 19, 'trim', '#d1bd96'],
      [15.5, 27, 18, 'roof', '#a1a499'],
    ],
    detail ? 20 : 10,
  );
  if (detail)
    for (const x of [41, 52, 63, 74, 84])
      block(out, x, 120, 0.9, 0.9, 3, 11.5, sandstone, { slot: 'trim' });
}

function mgmSignature(out, detail) {
  for (const [x, z] of [
    [-88, -22],
    [0, 0],
    [87, 17],
  ]) {
    pavilion(out, x, z, 65, 59, 0, 8, '#d2c09d');
    curvedSlab(out, {
      x,
      z,
      width: 52,
      depth: 30,
      bow: 9,
      bottom: 6,
      top: 138,
      color: '#a68c67',
      endColor: '#cfb797',
      trim: '#d5bf9f',
      segments: detail ? 10 : 6,
      floors: detail ? 34 : 0,
    });
    block(out, x, z - 9, 39, 20, 8, 136, '#cbb694', {
      ...banded(detail, 31, 8, '#a38c6c'),
    });
    block(out, x, z - 4, 28, 19, 136, 145, '#dbcaad', { slot: 'roof', chamfer: 3 });
    block(out, x, z + 11, 41, 10, 132, 137, '#cfb898', { slot: 'trim', chamfer: 2 });
  }
}

function parkMgm(out, detail) {
  pavilion(out, 0, 14, 149, 126, 0, 12, limestone);
  block(out, 0, 0, 41, 35, 11, 108, '#d7c6a9', { chamfer: 4 });
  for (const [angle, length] of [
    [0.05, 52],
    [2.1, 59],
    [-2.1, 57],
  ]) {
    radialWing(out, angle, length, 33, 11, 103, '#d9cab1', {
      ...banded(detail, 28, 10, '#a89f90'),
    });
    radialWing(out, angle, length, 35, 102, 106, '#eadfc8', { slot: 'trim' });
    const x = Math.sin(angle) * (length + 2);
    const z = Math.cos(angle) * (length + 2);
    block(out, x, z, 22, 7, 11, 106, '#c4b599', { angle, ...banded(detail, 27, 5, '#938e82') });
    block(out, x, z, 22, 7, 105, 109, '#c4b599', { slot: 'roof', angle });
  }
  block(out, 0, 1, 28, 18, 108, 112, '#b9ad9b', { slot: 'roof' });
  block(out, -7, 70, 76, 14, 0, 11.5, '#788577', { slot: 'glass' });
  block(out, -7, 78, 80, 17, 10, 13, '#af9984', { slot: 'trim', chamfer: 3 });
  if (detail)
    for (let x = -41; x <= 28; x += 7.6)
      block(out, x, 79, 1, 1.6, 0, 10, '#d6c7b2', { slot: 'stone' });
}

function tMobileArena(out, detail) {
  ringTower(
    out,
    0,
    0,
    [
      [0, 78, 65, 'foundation', '#aa9b84'],
      [5, 82, 68, 'stone', '#bc9a70'],
      [13, 85, 69, 'wall', '#996740'],
      [18, 86, 71, 'trim', '#ca9964'],
      [23, 87, 70, 'trim', '#ae7b53'],
      [29, 86, 71, 'trim', '#c39468'],
      [34, 85, 70, 'trim', '#9f6f4c'],
      [39, 83, 67, 'trim', '#c7a074'],
      [42, 80, 65, 'roof', '#918c80'],
    ],
    detail ? 28 : 16,
  );
  curvedSlab(out, {
    x: 9,
    z: 55,
    width: 112,
    depth: 23,
    bow: 8,
    bottom: 3,
    top: 30,
    color: blueGlass,
    trim: steel,
    segments: detail ? 12 : 6,
    floors: detail ? 5 : 0,
  });
  block(out, 12, 57, 115, 35, 29, 33, '#c4a375', { slot: 'trim', chamfer: 7 });
  block(out, -27, 71, 47, 18, 3, 8, '#c2a37d', { slot: 'trim', chamfer: 4 });
  block(out, 30, 70, 38, 10, 16, 19, '#ccb695', { slot: 'trim', chamfer: 2 });
}

function allegiant(out, detail) {
  const points = detail ? 32 : 20;
  ringTower(
    out,
    0,
    0,
    [
      [0, 117, 140, 'foundation', '#72777a'],
      [6, 121, 144, 'trim', '#666b71'],
      [16, 124, 147, 'glass', charcoal],
      [28, 126, 146, 'glass', '#414955'],
      [43, 126, 145, 'glass', '#353c45'],
      [57, 120, 137, 'trim', '#555e68'],
      [62, 111, 128, 'roof', '#828785'],
    ],
    points,
  );
  ringTower(
    out,
    0,
    0,
    [
      [61, 108, 122, 'roof', '#c7cdd0'],
      [66, 89, 108, 'roof', '#d8d8d0'],
      [69, 57, 71, 'roof', '#e2e1d8'],
    ],
    points,
  );
  block(out, 0, 135, 74, 29, 8, 53, '#54707f', { slot: 'glass', chamfer: 3 });
  block(out, 0, 147, 74, 7, 52, 55, '#90979b', { slot: 'trim' });
  if (detail) {
    for (let i = -3; i <= 3; i++)
      block(out, i * 10, 150, 0.65, 0.65, 9, 53, '#90979b', { slot: 'trim' });
  }
  for (const [side, start] of [
    [-1, -0.37],
    [1, 0.39],
  ]) {
    const segments = detail ? 20 : 9;
    for (const radius of [1, 1.012]) {
      const sweep = [];
      for (let i = 0; i <= segments; i++) {
        const t = start + (i * Math.PI * 0.9) / segments;
        const sine = Math.sin((i * Math.PI) / segments);
        sweep.push([
          side * 127 * radius * Math.sin(t),
          10 + 29 * sine + (radius - 1) * 230,
          147 * radius * Math.cos(t),
        ]);
      }
      tubePath(out, 'trim', sweep, radius === 1 ? 0.7 : 1.15, color('#a3a6a7'), 4);
    }
  }
}

export const southModels = [
  {
    id: 'mandalay_bay',
    title: 'Mandalay Bay',
    anchor: [-115.1747833, 36.0918],
    heading: east,
    identity: [
      'Three gold-glass wings',
      'Pale vertical end piers',
      'Broad low casino and entrance pavilion',
    ],
    references: [
      towers(
        'The main hotel reaches 146 m; approximate exterior anchor recorded separately from the neighboring W tower.',
      ),
      source(
        'https://www.skyscrapercenter.com/building/wd/4148',
        'Height and independent resort tower identity.',
      ),
      source(
        'https://www.skylinescenes.com/products/skyline-of-las-vegas-strip-v43584',
        'Aerial view of the three wings, gold glazing, roof bands and adjacent Luxor.',
      ),
    ],
    build: mandalayBay,
  },
  {
    id: 'w_las_vegas',
    title: 'W Las Vegas',
    anchor: [-115.1773806, 36.0929278],
    heading: east,
    identity: [
      'Two shallow-V gold slabs',
      'Stepped central crown',
      'Recessed canopy and cream base',
    ],
    references: [
      towers('Approximate tower anchor and 148 m height.'),
      source(
        'https://www.skyscrapercenter.com/building/delano-las-vegas/4119',
        'Current W identity and former Delano/THEhotel names; gold slab wings and setback crown.',
      ),
    ],
    build: wLasVegas,
  },
  {
    id: 'excalibur_hotel_casino',
    title: 'Excalibur Hotel & Casino',
    anchor: [-115.17556, 36.09889],
    heading: east,
    identity: [
      'White crenellated castle front',
      'Alternating red and blue conical turrets',
      'Pair of pale hotel wings behind',
    ],
    references: [
      coordinates(
        'Excalibur_Hotel_and_Casino',
        'Approximate resort anchor and aerial orientation.',
      ),
      source(
        'https://static.mgmresorts.com/content/dam/MGM/excalibur/hotel/excalibur-property-map.pdf',
        'Castle walk, hotel wings, and boulevard-side entry relationship.',
      ),
      source(
        'https://excalibur.mgmresorts.com/',
        'Castle frontage, turret color hierarchy and hotel cladding.',
      ),
    ],
    streetCamera: { position: [82, 33, 180], lookAt: [0, 25, 46], fov: 48 },
    build: excalibur,
  },
  {
    id: 'new_york_new_york_las_vegas',
    title: 'New York-New York Hotel & Casino',
    anchor: [-115.1743139, 36.1022389],
    heading: east,
    identity: [
      'Stepped Empire State and ribbed Chrysler towers above a miniature skyline',
      'Patinated Statue of Liberty and paired Brooklyn Bridge arches',
      'Red roller coaster with its elevated Tropicana turn',
    ],
    references: [
      towers('The tallest tower reaches 161 m; coordinates set the massing origin.'),
      source(
        'https://www.sec.gov/Archives/edgar/data/789570/000156459018003942/mgm-ex991_14.htm',
        'Operator filings name the architectural and attraction replicas.',
      ),
      source(
        'https://robbinsbecher.com/projects/new-york-new-york-las-vegas-nevada/',
        'Street-front positions, colors, masonry hierarchy, and relative scales of the skyscraper replicas, coaster and statue.',
      ),
      source(
        'https://fotospot.com/attractions/nevada/statue-of-liberty-las-vegas',
        'Replica location fixes the Torch-and-Tablet sculpture to the Tropicana end of the site.',
      ),
    ],
    streetCamera: { position: [-146, 44, 216], lookAt: [-32, 61, 28], fov: 54 },
    build: newYork,
  },
  {
    id: 'mgm_grand_las_vegas',
    title: 'MGM Grand Las Vegas',
    anchor: [-115.16985, 36.10271],
    heading: west,
    identity: [
      'Emerald-glass hotel wings',
      'Recessed and raised wing-end bars',
      'Low resort base with rounded corner entry',
    ],
    references: [
      source(
        'https://mapcarta.com/W116770006',
        'Approximate center of the mapped hotel building, OpenStreetMap way 116770006.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      source(
        'https://mgmgrand.mgmresorts.com/en/contact-us.html',
        'Operator exterior view and access; emerald tower glazing and corner entrance.',
      ),
      source(
        'https://assets.contentstack.io/v3/assets/bltc6ce635bc4868eb2/blt67c0bdb5f16b8094/mgm-grand-property-map.pdf',
        'Hotel wing and lobby axes and relationship of the attached casino volumes to the Strip.',
      ),
    ],
    build: mgmGrand,
  },
  {
    id: 'signature_at_mgm_grand',
    title: 'The Signature at MGM Grand',
    anchor: [-115.1667, 36.1068],
    heading: west,
    identity: [
      'Three matching towers in a diagonal row',
      'Warm curved balcony fronts',
      'Setback rectangular penthouse crowns',
    ],
    references: [
      towers('Three matching 145 m high towers.'),
      coordinates('The_Signature_at_MGM_Grand', 'Site point and three-tower arrangement.'),
      source(
        'https://assets.contentstack.io/v3/assets/bltc6ce635bc4868eb2/blt454b7f9c04ac5b04/signature-hotel-property-map.pdf',
        'Relationship among the three towers and linked low floors.',
      ),
    ],
    build: mgmSignature,
  },
  {
    id: 'park_mgm',
    title: 'Park MGM',
    anchor: [-115.1762, 36.1047],
    heading: east,
    identity: [
      'Pale three-wing hotel',
      'Recessed upper-floor spandrels and pale cornice',
      'Muted green base with long arrival canopy',
    ],
    references: [
      coordinates(
        'Park_MGM',
        'Resort anchor and existing hotel structure; the upper hotel was renamed The Reserve.',
      ),
      source(
        'https://www.skyscrapercenter.com/building/wd/14153',
        'Tower height and photograph of its pale multi-wing massing.',
      ),
      source(
        'https://commons.wikimedia.org/wiki/File:Park_MGM_from_Pedestrian_Bridge.jpg',
        'View of the cream tower and lower approach from the Strip.',
        'Wikimedia Commons; see file page for author and terms.',
      ),
    ],
    build: parkMgm,
  },
  {
    id: 't_mobile_arena',
    title: 'T-Mobile Arena',
    anchor: [-115.17833, 36.10278],
    heading: east,
    identity: [
      'Wide elliptical desert-colored bowl',
      'Layered copper and sandstone ribbons',
      'Glazed plaza face with projecting balconies',
    ],
    references: [
      coordinates('T-Mobile_Arena', 'Approximate arena center west of the Strip.'),
      source(
        'https://populous.com/projects/t-mobile-arena',
        'Design architect’s photographs and description of the plaza glazing and sedimentary wrapping bands.',
      ),
      source(
        'https://se.ucsd.edu/seminars/las-vegas-t-mobile-arena-structural-and-tuned-mass-damper-design',
        'Engineering reference gives the inner roof span as 350 by 450 feet; the exterior bands extend beyond the roof structure.',
      ),
    ],
    build: tMobileArena,
  },
  {
    id: 'allegiant_stadium',
    title: 'Allegiant Stadium',
    anchor: [-115.18389, 36.09056],
    heading: Math.PI,
    identity: [
      'Low graphite ovoid shell',
      'Pale translucent roof crown',
      'North lanai glazing and silver side ribbons',
    ],
    references: [
      coordinates('Allegiant_Stadium', 'Approximate arena center west of Interstate 15.'),
      source(
        'https://www.lvstadiumauthority.com/docs/2020/09/17/6d-Allegiant%20Stadium%20by%20the%20Numbers.pdf',
        '226 ft height and roof panel specification; venue exterior reference.',
      ),
      source(
        'https://www.rios.com/projects/allegiant-stadium/',
        'Design team photographs and north-end opening toward the Strip.',
      ),
    ],
    build: allegiant,
  },
];
