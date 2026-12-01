/** CityCenter and Harmon Avenue landmarks. Original schematic geometry, meters, +Y up. */
import { normalFor } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad } from './structure-mesh.mjs';

const blue = '#698897';
const paleBlue = '#89a3ad';
const darkBlue = '#4c687b';
const silver = '#aebcc2';
const ivory = '#e6dfcd';
const east = Math.PI / 2;
const west = -east;
const copyrighted = 'Copyrighted project material; factual and visual reference only';
const wiki = 'CC BY-SA 4.0 article text; linked photographs have individual licenses';
const towersUrl = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';
const mapSource = 'https://build.protomaps.com/20261031.pmtiles';
const terrainSource = 'https://github.com/tilezen/joerd/blob/master/docs/attribution.md';
const terrainBasis =
  'Bilinear reading of the unmodified standard viewer z14 Terrarium field retained in the Bellagio terrain-grid.json; endpoint grades and urban surface returns are approximate.';

const ref = (url, facts, license = copyrighted) => ({ url, facts, license });
const towerList = (facts) => ref(towersUrl, facts, wiki);

/** Extrude a folded plan as a continuous curtain wall with graded balcony bands. */
function ribbon(out, sections, bottom, top, palette, bands = 0) {
  const tint = color(palette[0]);
  const edgeTint = color(palette[1]);
  for (let i = 0; i < sections.length - 1; i++) {
    const [a, d] = sections[i];
    const [b, c] = sections[i + 1];
    const point = ([x, z], y) => [x, y, z];
    const topPoints = [a, b, c, d].map((p) => point(p, top));
    const basePoints = [a, b, c, d].map((p) => point(p, bottom));
    quad(out, 'roof', topPoints, [0, 1, 0], edgeTint);
    quad(out, 'foundation', basePoints, [0, -1, 0], edgeTint);

    function cladding(p, q, interior, count) {
      const dx = q[0] - p[0];
      const dz = q[1] - p[1];
      const length = Math.hypot(dx, dz);
      const sign = Math.sign(dz * (p[0] - interior[0]) - dx * (p[1] - interior[1]));
      const normal = [(sign * dz) / length, 0, (-sign * dx) / length];
      const surface = (lo, hi, inset) =>
        [point(p, lo), point(q, lo), point(q, hi), point(p, hi)].map(([x, y, z]) => [
          x + inset * normal[0],
          y,
          z + inset * normal[2],
        ]);
      quad(out, 'glass', surface(bottom, top, 0), normal, tint);
      for (let floor = 1; floor < count; floor++) {
        const y = bottom + ((top - bottom) * floor) / count;
        const width = count > 10 ? 0.65 : 1.15;
        quad(out, 'trim', surface(y - width / 2, y + width / 2, 0.16), normal, edgeTint);
      }
    }

    cladding(a, b, d, bands);
    cladding(c, d, a, bands);
    if (i === 0) cladding(d, a, b, 0);
    if (i === sections.length - 2) cladding(b, c, a, 0);
  }
}

const vdaraFootprint = [
  [-62, -14],
  [-63, -15],
  [-63, -30],
  [47, -30],
  [47, -23],
  [49, -16],
  [51, -8],
  [57, 3],
  [61, 10],
  [67, 17],
  [72, 22],
  [72, 37],
  [64, 31],
  [65, 42],
  [48, 32],
  [43, 30],
  [46, 25],
  [41, 21],
  [30, 15],
  [22, 12],
  [16, 9],
  [9, 8],
  [2, 7],
  [-11, 6],
  [-16, 6],
  [-17, -3],
  [-27, -3],
  [-38, 0],
  [-49, 5],
  [-54, -6],
  [-57, -4],
];
const cosmoFootprint = [
  [51, 11],
  [50, 76],
  [50, 129],
  [49, 166],
  [-62, 165],
  [-58, 107],
  [-56, 0],
  [-53, -162],
  [-12, -162],
  [12, -163],
  [20, -161],
  [60, -161],
  [60, -89],
  [53, -89],
];

function aria(out, detail) {
  pavilion(out, -37, -39, 140, 104, 0, 22, '#b6b8b1');
  pavilion(out, 59, -43, 118, 114, 0, 28, '#b4b9b7');
  const wings = [
    { x: -61, z: -27, width: 158, depth: 31, bow: -30, angle: 0.27, top: 183 },
    { x: 48, z: 9, width: 145, depth: 29, bow: 24, angle: -0.22, top: 157 },
  ];
  for (const [i, wing] of wings.entries()) {
    curvedSlab(out, {
      ...wing,
      bottom: 13,
      color: i === 0 ? blue : paleBlue,
      trim: '#aac0c5',
      endColor: silver,
      floors: detail ? 35 : 4,
      segments: detail ? 12 : 5,
    });
  }
  const lobby = { x: -6, z: 41, width: 97, bow: 18, angle: -0.12, segments: detail ? 9 : 4 };
  curvedSlab(out, { ...lobby, depth: 30, bottom: 0, top: 24, color: darkBlue });
  curvedSlab(out, { ...lobby, depth: 36, bottom: 22.5, top: 25, color: silver });
  if (detail) {
    block(out, 6, 69, 53, 25, 7.8, 9.5, '#cdd5d6', { slot: 'trim', chamfer: 3 });
    for (const x of [-18, -2, 14, 30]) {
      block(out, x, 77, 1.05, 1.05, 0, 7.8, '#88989b', { slot: 'trim' });
    }
  }
}

function vdara(out, detail) {
  ribbon(
    out,
    [
      [
        [-63, -30],
        [-63, -14],
      ],
      [
        [-52, -30],
        [-48, 2],
      ],
      [
        [-17, -30],
        [-17, -3],
      ],
      [
        [-16, -30],
        [-16, 6],
      ],
      [
        [28, -30],
        [28, 14],
      ],
      [
        [47, -30],
        [47, 30],
      ],
      [
        [65, 15],
        [65, 34],
      ],
    ],
    -2.0,
    14,
    [silver, '#a8ada8'],
  );
  const wings = [
    {
      top: 174,
      tone: '#7a96a1',
      edges: [
        [
          [-54, -6],
          [-49, 5],
        ],
        [
          [-34, -12],
          [-34, -1],
        ],
        [
          [-15, -15],
          [-15, -3],
        ],
        [
          [5, -15],
          [5, -2],
        ],
        [
          [25, -12],
          [25, 2],
        ],
        [
          [40, -6],
          [40, 9],
        ],
        [
          [53, 0],
          [45, 12],
        ],
      ],
    },
    {
      top: 165,
      tone: '#839ea7',
      edges: [
        [
          [-62, -14],
          [-57, -4],
        ],
        [
          [-46, -21],
          [-42, -10],
        ],
        [
          [-27, -25],
          [-24, -14],
        ],
        [
          [-9, -27],
          [-5, -15],
        ],
        [
          [9, -26],
          [12, -14],
        ],
        [
          [30, -22],
          [26, -11],
        ],
      ],
    },
    {
      top: 140,
      tone: '#618595',
      edges: [
        [
          [-17, -3],
          [-16, 6],
        ],
        [
          [-3, -3],
          [2, 7],
        ],
        [
          [13, -1],
          [16, 9],
        ],
        [
          [27, 3],
          [30, 15],
        ],
        [
          [40, 9],
          [41, 21],
        ],
        [
          [52, 17],
          [46, 25],
        ],
      ],
    },
  ];
  for (const { top, tone, edges } of wings) {
    ribbon(out, edges, 13.8, top, [tone, '#adbdc0'], detail ? 28 : 6);
  }
  block(out, 55, 27, 28, 22, -2.0, 8, '#758c96', { slot: 'glass', angle: -0.46 });
  if (detail) {
    block(out, 50, 36, 28, 10, 5.8, 7.1, '#d6dbd8', { slot: 'trim', angle: -0.38 });
    // The retained site grade falls 0.62–0.81 m below the anchor at the porte cochere.
    // Bury the lower ends of the three existing columns without changing the slab or walls.
    for (const x of [40, 52, 63])
      block(out, x, 39, 0.8, 0.8, -1.05, 6, '#8b9699', { slot: 'trim' });
  }
}

/** Tinted spandrel groups on the leaning glass faces; the angular outline stays uninterrupted. */
function fritVeil(out, x, z, width, height, lean, direction, detail) {
  const rows = detail ? 16 : 4;
  const bays = detail ? 7 : 4;
  const edge = direction * 0.05;
  for (let row = 0; row < rows; row++) {
    const bottom = 8 + ((height - 11) * row) / rows;
    const top = 8 + ((height - 11) * (row + 1)) / rows - (detail ? 0.45 : 0.8);
    for (let bay = 0; bay < bays; bay++) {
      if ((bay * 5 + row * 7) % 11 > 4) continue;
      const left = x - width / 2 + (width * bay) / bays + 0.16;
      const right = x - width / 2 + (width * (bay + 1)) / bays - 0.16;
      quad(
        out,
        'glass',
        [
          [left + (bottom * lean) / height, bottom, z + edge],
          [right + (bottom * lean) / height, bottom, z + edge],
          [right + (top * lean) / height, top, z + edge],
          [left + (top * lean) / height, top, z + edge],
        ],
        [0, 0, direction],
        color((bay + row) % 3 ? '#bfaa72' : '#a4926b'),
      );
    }
  }
}

function veer(out, detail) {
  const height = 144;
  for (const [x, z, direction] of [
    [-8, 31, -1],
    [8, -31, 1],
  ]) {
    const leanX = 12.6 * direction;
    block(out, x, z, 28, 30, 0, height, '#849399', { slot: 'glass', leanX });
    for (const side of [-1, 1]) {
      fritVeil(out, x, z + 15 * side, 28, height, leanX, side, detail);
      for (const offset of [-11, 11]) {
        const x0 = x + offset;
        const x1 = x0 + leanX;
        const surface = z + 15.09 * side;
        quad(
          out,
          'trim',
          [
            [x0 - 0.4, 2, surface],
            [x0 + 0.4, 2, surface],
            [x1 + 0.4, height - 2, surface],
            [x1 - 0.4, height - 2, surface],
          ],
          [0, 0, side],
          color('#b1b3ad'),
        );
      }
    }
    block(out, x + leanX, z, 27.7, 29.7, 143.6, 144.35, '#b4b4a5', { slot: 'roof' });
  }
}

function crystal(out, base, ridge, hex, detail) {
  const [a, b, c, d] = base;
  const [high, low] = ridge;
  const faces = [
    [a, b, high],
    [b, c, low],
    [b, low, high],
    [c, d, low],
    [d, a, high],
    [d, high, low],
  ];
  for (const [i, points] of faces.entries()) {
    let normal = normalFor(...points);
    if (normal[1] < 0) normal = normal.map((value) => -value);
    const glazing = (i === 1 || i === 2) && detail;
    out.addTriangle(
      glazing ? 'glass' : 'trim',
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color(glazing ? '#849da6' : i % 2 === 0 ? hex : '#a8adb0'),
    );
  }
}

function crystals(out, detail) {
  pavilion(out, -11, -7, 62, 91, 0, 16, '#c1c7c6');
  pavilion(out, -51, 13, 36, 71, 0, 14, '#c1c7c6');
  pavilion(out, 40, -14, 72, 99, 0, 14, '#bcc4c4');
  block(out, -13, 33, 37, 47, 0, 22, '#72909d', {
    slot: 'glass',
    chamfer: 8,
    floors: detail ? 6 : 0,
    mullions: detail,
  });
  for (const [base, ridge, tone] of [
    [
      [
        [-70, 10, -15],
        [-63, 10, 42],
        [-15, 10, 15],
        [-22, 10, -41],
      ],
      [
        [-55, 41, 12],
        [-26, 28, -22],
      ],
      '#c7ced0',
    ],
    [
      [
        [-68, 10, 29],
        [-45, 10, 65],
        [6, 10, 51],
        [-12, 10, 12],
      ],
      [
        [-41, 30, 50],
        [-8, 16, 42],
      ],
      '#d5d7d3',
    ],
    [
      [
        [-20, 13, -37],
        [4, 13, 31],
        [41, 13, 32],
        [21, 13, -46],
      ],
      [
        [16, 47, 2],
        [5, 28, -25],
      ],
      '#c2cacf',
    ],
    [
      [
        [2, 11, 31],
        [27, 11, 61],
        [82, 11, 44],
        [50, 11, 20],
      ],
      [
        [38, 31, 51],
        [60, 24, 43],
      ],
      '#c5cbca',
    ],
    [
      [
        [23, 10, -31],
        [55, 10, 37],
        [79, 10, 29],
        [75, 10, -46],
      ],
      [
        [67, 35, 14],
        [62, 27, -20],
      ],
      '#c8d0d1',
    ],
  ])
    crystal(out, base, ridge, tone, detail);
  block(out, -19, 55, 31, 6, 0.2, 10.4, '#607a84', { slot: 'glass', mullions: detail });
  block(out, -19, 60, 33, 8, 10.1, 11.7, silver, { slot: 'trim', chamfer: 2 });
}

function waldorf(out, detail) {
  pavilion(out, 0, -7, 71, 66, 0, 18, '#b4b8b4');
  block(out, -9, 0, 51, 40, 12, 171, '#81949a', {
    slot: 'glass',
    angle: -0.1,
    chamfer: 8,
    floors: detail ? 34 : 0,
    mullions: detail ? 13 : 0,
    trim: '#aeb5b3',
  });
  block(out, 9, -9, 41, 36, 13, 168.2, '#a2a7a2', {
    slot: 'glass',
    angle: 0.2,
    chamfer: 7,
    floors: detail ? 33 : 0,
    mullions: detail ? 10 : 0,
    trim: '#b2bbb9',
  });
  block(out, -7, 19, 17, 3.7, 14, 169, '#acb1aa', { slot: 'trim', angle: -0.1 });
  block(out, 21, 7, 5, 10, 13, 166, '#b9b3a4', { slot: 'trim', angle: 0.2 });
  block(out, -6, 21, 36, 5.2, 77, 83, '#657b84', { slot: 'glass', angle: -0.1 });
  block(out, 7, 26, 32, 12, 4.5, 6.2, '#c1c0b5', { slot: 'trim', chamfer: 2 });
}

function cosmopolitan(out, detail) {
  ribbon(
    out,
    [
      [
        [-53, -162],
        [60, -162],
      ],
      [
        [-53, -89],
        [60, -89],
      ],
      [
        [-56, 0],
        [51, 0],
      ],
      [
        [-58, 107],
        [50, 107],
      ],
      [
        [-62, 165],
        [49, 166],
      ],
    ],
    -2.5,
    23,
    [darkBlue, '#9ba9ac'],
    detail ? 4 : 0,
  );
  ribbon(
    out,
    [
      [
        [-12, -162],
        [12, -163],
      ],
      [
        [-12, -119],
        [13, -109],
      ],
      [
        [-36, -60],
        [-8, -56],
      ],
      [
        [-36, 1],
        [-8, 1],
      ],
    ],
    22.8,
    184,
    ['#617b90', '#c0c5c5'],
    detail ? 40 : 8,
  );
  ribbon(
    out,
    [
      [
        [-56, 1],
        [-1, 1],
      ],
      [
        [-57, 76],
        [-3, 76],
      ],
      [
        [-58, 106],
        [0, 101],
      ],
    ],
    22.8,
    179,
    ['#698292', '#c5c7c1'],
    detail ? 37 : 7,
  );
  ribbon(
    out,
    [
      [
        [4, 77],
        [50, 78],
      ],
      [
        [3, 129],
        [49, 130],
      ],
      [
        [44, 134],
        [48, 133],
      ],
    ],
    22.8,
    184,
    ['#536d83', '#bac0c1'],
    detail ? 39 : 8,
  );
  block(out, -3, 80, 10, 45, 23, 175, darkBlue, { slot: 'glass' });
  for (const [x, z, w, d, y] of [
    [31, -64, 21, 56, 35],
    [24, 46, 21, 58, 35],
    [32, 144, 29, 28, 28],
  ]) {
    block(out, x, z, w, d, 23, y, '#abb6b4', { slot: 'wall', chamfer: 3 });
  }
  // The podium follows the occupied footprint. Put the storefront glazing on its east face
  // so the solid ribbon cannot occlude it. The line from (-62, 165) to (49, 166) sets the face.
  const storefrontPoint = (x, y) => [x, y, 165.06 + (x + 62) / 111];
  const storefront = (slot, a, b, bottom, top, paint) =>
    quad(
      out,
      slot,
      [
        storefrontPoint(a, bottom),
        storefrontPoint(b, bottom),
        storefrontPoint(b, top),
        storefrontPoint(a, top),
      ],
      [-1 / 111, 0, 1],
      color(paint),
    );
  const bays = detail ? 22 : 7;
  const frontage = 103 / bays;
  for (let bay = 0; bay < bays; bay++) {
    const left = -58 + bay * frontage + 0.15;
    const right = -58 + (bay + 1) * frontage - 0.15;
    for (const [bottom, top, tone] of [
      [-0.7, 5.45, '#759398'],
      [6.15, 11.75, '#699097'],
      [12.45, 18.15, '#719298'],
    ]) {
      storefront('glass', left, right, bottom, top, tone);
    }
  }
  for (const y of [5.45, 11.75, 18.15]) {
    storefront('trim', -58, 45, y, y + 0.7, '#a7b4ad');
  }
  if (detail) {
    block(out, 21, -61, 11, 29, 23.1, 23.5, '#547f8b', { slot: 'glass' });
  }
}

function planetHollywood(out, detail) {
  pavilion(out, 0, -11, 128, 174, 0, 18, '#bea993');
  pavilion(out, 41, -24, 67, 153, 0, 15, '#c6b49b');
  // Casino hotel wings share the tall central roof line and face the shopping terraces.
  const cap = { slot: 'roof', chamfer: 3 };
  for (const [x, z, width, height, align] of [
    [-39, -28, 71, 113, 0.13],
    [37, -29, 70, 113, -0.13],
  ]) {
    block(out, x, z, width, 38, 12, height, ivory, { chamfer: 3, angle: align });
    for (const side of [-1, 1]) {
      const offset = 16 * side;
      block(
        out,
        x + offset * Math.sin(align),
        z + offset * Math.cos(align),
        width - 10,
        10,
        24,
        height - 8,
        '#9da9a7',
        {
          slot: 'glass',
          chamfer: 2,
          angle: align,
          floors: detail ? 22 : 3,
          mullions: detail,
          trim: '#d6d1bd',
        },
      );
    }
    block(out, x, z, width + 1, 39, height, height + 2, '#b9a681', { ...cap, angle: align });
  }
  block(out, 0, -29, 30, 43, 15, 117, '#bcb29d', { chamfer: 5 });
  block(out, 0, -29, 27, 40, 117, 119, '#a49777', cap);
  for (const [x, width, front] of [
    [-48, 43, 76],
    [-8, 45, 80],
    [40, 49, 71],
  ]) {
    block(out, x, front, width, 26, 0, 10, darkBlue, {
      slot: 'glass',
      floors: detail ? 3 : 0,
      mullions: detail,
    });
    block(out, x, front - 0.5, width + 1.2, 28, 10, 12, '#bdb6a6', cap);
  }
  ringTower(
    out,
    37,
    61,
    [
      [16, 19, 17],
      [18, 18, 16, 'wall', '#b69d73'],
      [22, 14, 13, 'roof', '#c0a272'],
      [25, 8, 7, 'roof', '#c0a272'],
      [27, 2, 1.7, 'roof', '#c0a272'],
    ],
    detail ? 16 : 8,
  );
  if (detail) {
    for (const x of [-43, 35]) {
      block(out, x, 31, 22, 29, 18.1, 18.6, '#658e98', { slot: 'glass', chamfer: 2 });
    }
  }
}

function elara(out, detail) {
  pavilion(out, 0, -12, 97, 60, 0, 18, '#a8aba6');
  const stations = [
    [
      [-50, 9],
      [-50, -11],
    ],
    [
      [-44, 19],
      [-44, -21],
    ],
    [
      [-4, 22],
      [-4, -22],
    ],
    [
      [24, 21],
      [24, -18],
    ],
    [
      [49, 13],
      [49, -9],
    ],
    [
      [53, 7],
      [53, -5],
    ],
  ];
  ribbon(out, stations, 16, 177, ['#53768d', '#8398a6'], detail ? 32 : 0);
  block(out, -33, -2, 28, 32, 174, 181, '#66879e', { slot: 'glass', chamfer: 4 });
  block(out, 20, 0, 36, 28, 174, 183, '#66879e', { slot: 'glass', chamfer: 3 });
  for (const [x, z] of [
    [-45, -4],
    [47, 1],
  ]) {
    block(out, x, z, 4, 17, 13, 176, '#a3b2b8', { slot: 'trim', chamfer: 1 });
  }
  block(out, 8, 22, 53, 16, 8, 12, '#738d99', { slot: 'glass', chamfer: 3, mullions: detail });
  block(out, 5, 31, 54, 12, 7, 9, '#c2c4b8', { slot: 'trim' });
}

function polo(out, detail) {
  pavilion(out, 0, -12, 89, 64, 0, 8, '#bea992');
  for (const [x, z, width, depth, height] of [
    [-26, -5, 31, 45, 64],
    [0, -10, 24, 49, 67],
    [23, 3, 27, 39, 64],
  ]) {
    block(out, x, z, width, depth, 6, height, '#cdb39d', { chamfer: 4 });
    const bay = {
      x,
      z: z + depth / 2 - 3,
      width: width - 9,
      depth: 8,
      bow: 4.5,
      bottom: 9,
      top: height - 4,
      color: '#909f9f',
      segments: detail ? 5 : 3,
      floors: detail ? 20 : 4,
      trim: '#d9c4ad',
    };
    curvedSlab(out, { ...bay, z: z - depth / 2 + 3, bow: -3, floors: detail ? 16 : 3 });
    curvedSlab(out, bay);
    block(out, x, z, width - 3, depth - 6, height, height + 1.5, '#d5c8b4', {
      slot: 'roof',
      chamfer: 3,
    });
  }
  block(out, 4, 30, 28, 18, 4.4, 6.2, '#c8b297', { slot: 'trim', chamfer: 3 });
}

function chateau(out, detail) {
  pavilion(out, 1, -3, 104, 54, 0, 9, '#c6b497');
  for (const [x, z, angle, width, height] of [
    [0, -4, 0, 39, 127],
    [-33, -9, -0.36, 43, 120],
    [32, -11, 0.44, 41, 118],
  ]) {
    block(out, x, z, width, 27, 7, height, '#d5c7ad', { chamfer: 4, angle });
    for (const side of [-1, 1]) {
      const offset = 11 * side;
      block(
        out,
        x + offset * Math.sin(angle),
        z + offset * Math.cos(angle),
        width - 7,
        7.5,
        12,
        height - 5,
        '#879d9c',
        {
          slot: 'glass',
          chamfer: 2,
          angle,
          floors: detail ? 26 : 3,
          mullions: detail,
          trim: '#e1d3b7',
        },
      );
    }
    block(out, x, z, width + 1, 28, height, height + 2.2, '#bab39c', {
      slot: 'trim',
      chamfer: 4,
      angle,
    });
  }
  block(out, -6, 26, 31, 14, 5, 7.1, '#d5c7ad', { slot: 'trim', chamfer: 2 });
}

export const cityCenterModels = [
  {
    id: 'aria_resort_casino',
    title: 'ARIA Resort & Casino',
    anchor: [-115.1770583, 36.1078194],
    heading: east,
    identity: [
      'Two counterpoised curved wings',
      'Unequal glass tower crests',
      'Sweeping low lobby and porte-cochère',
    ],
    references: [
      ref(
        'https://www.archdaily.com/910977/aria-resort-and-casino-pelli-clarke-pelli-architects',
        'Design photographs and architect’s description of the two opposed curves enclosing an open center.',
      ),
      towerList('Published location and 183-meter maximum height.'),
    ],
    streetCamera: { position: [47, 5, 138], lookAt: [-12, 26, 28], fov: 52 },
    build: aria,
  },
  {
    id: 'vdara_hotel_spa',
    title: 'Vdara Hotel & Spa',
    anchor: [-115.17804, 36.10948],
    heading: 0,
    identity: [
      'Three nested curved bands',
      'Roofline stepping from the 174-meter central crescent',
      'Low glazed drop-off in front of the southern bend',
    ],
    references: [
      ref(
        'https://www.rvapc.com/works/vdara-hotel-spa-at-citycenter/',
        'Architect’s project photographs identify the slender profile and three offset volumes.',
      ),
      ref(
        mapSource,
        'Bellagio z15 extract identifies the three mapped tower bands at heights of 174, 165 and 140 meters and the low Vdara polygon.',
        'ODbL-1.0, © OpenStreetMap contributors; Protomaps basemap',
      ),
      ref(
        terrainSource,
        terrainBasis,
        'Mixed open elevation sources, Mapzen / Terrain Tiles and contributors',
      ),
    ],
    mappedFootprint: {
      outline: vdaraFootprint,
      source: mapSource,
      basis:
        'Projected, rounded outer ring of Protomaps feature 52776578347826 from the checked-in Bellagio extract. The outline follows the occupied hotel and mapped crescent edges, including small internal building-part seams.',
    },
    terrainElevation: 648.61,
    terrainBasis,
    build: vdara,
  },
  {
    id: 'veer_towers',
    title: 'Veer Towers',
    anchor: [-115.17471805, 36.1074054],
    heading: east,
    identity: [
      'Twin towers leaning five degrees in opposite directions',
      'Rectangular shafts with flat outward-shifted crowns',
      'Checkerboards of yellow-tinted glazing',
    ],
    references: [
      ref(
        'https://jahn.studio/work/veer-towers/',
        'Architect’s photographs and published figures describe two 473-foot towers with opposing tilts.',
      ),
      towerList('Published east and west tower points determine the center and offsets.'),
    ],
    build: veer,
  },
  {
    id: 'the_shops_at_crystals',
    title: 'The Shops at Crystals',
    anchor: [-115.17444, 36.10806],
    heading: east,
    identity: [
      'Overlapping tilted crystal volumes',
      'Jagged stainless steel roof peaks',
      'Recessed glass retail entry',
    ],
    references: [
      ref(
        'https://libeskind.com/work/crystals-at-citycenter/',
        'Architect’s photographs and description of stainless steel-clad volumes and a spiraling roof.',
      ),
      ref(
        'https://en.wikipedia.org/wiki/The_Shops_at_Crystals',
        'Published Strip-side location and three retail floors.',
        wiki,
      ),
    ],
    streetCamera: { position: [-20, 7, 110], lookAt: [10, 15, 14], fov: 60 },
    build: crystals,
  },
  {
    id: 'waldorf_astoria_las_vegas',
    title: 'Waldorf Astoria Las Vegas',
    anchor: [-115.1743972, 36.1062],
    heading: east,
    identity: [
      'Angular paired glass planes',
      'Muted vertical metal shadow-box pattern',
      'Horizontal sky lobby above a quiet low podium',
    ],
    references: [
      ref(
        'https://www.kpf.com/project/mandarin-oriental-las-vegas',
        'Angular tower, shadow-box curtain wall and 23rd-floor sky lobby in the former Mandarin Oriental.',
      ),
      towerList('Published coordinate and 171-meter skyline reference height.'),
    ],
    build: waldorf,
  },
  {
    id: 'cosmopolitan_of_las_vegas',
    title: 'The Cosmopolitan of Las Vegas',
    anchor: [-115.17525, 36.10994],
    heading: east,
    identity: [
      'Two tall balcony-striped hotel towers',
      'Bent Chelsea slab and wider stepped Boulevard tower',
      'Long low glazed podium spanning the site',
    ],
    references: [
      ref(
        'https://arquitectonica.com/architecture/project/cosmopolitan/',
        'Architect’s photographs and description of two blue glass towers over a five-story podium.',
      ),
      ref(
        mapSource,
        'Checked-in Bellagio z15 extract includes the podium and bent tower plans, with mapped tower heights of 184 meters.',
        'ODbL-1.0, © OpenStreetMap contributors; Protomaps basemap',
      ),
      ref(
        terrainSource,
        terrainBasis,
        'Mixed open elevation sources, Mapzen / Terrain Tiles and contributors',
      ),
    ],
    mappedFootprint: {
      outline: cosmoFootprint,
      source: mapSource,
      basis:
        'Projected, rounded outer ring of Protomaps feature 35185584898543 from the checked-in Bellagio extract. Normalized part outlines 35184399986737, 35184844758576 and 35184506884105 informed the tower plans.',
    },
    terrainElevation: 647.08,
    terrainBasis,
    build: cosmopolitan,
  },
  {
    id: 'planet_hollywood_las_vegas',
    title: 'Planet Hollywood Resort & Casino and Miracle Mile Shops',
    anchor: [-115.17139, 36.11],
    heading: west,
    identity: [
      'Pale hotel wings with a symmetrical gold roof trim',
      'Low shopping frontage articulated into glazed bays',
      'Retained round roof and an elevated pool terrace',
    ],
    references: [
      ref(
        'https://newsroom.caesars.com/Property-Fact-Sheets/Planet-Hollywood-Resort--Casino/default.aspx',
        'Operator exterior imagery and text identify the flanking Miracle Mile complex.',
      ),
      ref(
        'https://www.skyscrapercenter.com/building/wd/10646',
        'The main hotel reaches 118.9 meters.',
      ),
      ref(
        'https://en.wikipedia.org/wiki/Planet_Hollywood_Las_Vegas',
        'Published resort coordinate.',
        wiki,
      ),
    ],
    build: planetHollywood,
  },
  {
    id: 'elara_las_vegas',
    title: 'Elara, Las Vegas',
    anchor: [-115.1688194, 36.1085139],
    heading: 0,
    identity: [
      'Broad blue curtain-wall blade',
      'Narrow contrasting end pilasters',
      'Stepped cap above the dark blue envelope',
    ],
    references: [
      ref(
        'https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas/elara-a-hilton-club',
        'Operator’s 2025 aerial shows the broad glass slab behind the shops.',
      ),
      towerList('Published Harmon Avenue coordinate and 183-meter height.'),
    ],
    build: elara,
  },
  {
    id: 'polo_towers',
    title: 'Polo Towers',
    anchor: [-115.1708289, 36.1065322],
    heading: west,
    identity: [
      'Three connected tan hotel volumes',
      'Rounded stacked balcony bays',
      'Shallow flat terrace roofs and covered entry',
    ],
    references: [
      ref(
        'https://www.hiltongrandvacations.com/en/resorts-and-destinations/las-vegas',
        'Operator aerial photograph shows rounded stacked bays and the covered drop-off.',
      ),
      ref(
        'https://skyscraperpage.com/b1536/las-vegas/polo-towers',
        'Three connected structures and 220-foot elevator penthouse height.',
      ),
      ref(
        'https://www.coordinatesfinder.com/coordinates/4759-polo-towers-by-diamond-resorts',
        'Published coordinate for the Strip property at 3745 South Las Vegas Boulevard.',
      ),
    ],
    build: polo,
  },
  {
    id: 'marriott_grand_chateau',
    title: 'Marriott’s Grand Chateau',
    anchor: [-115.1694639, 36.1076889],
    heading: Math.PI,
    identity: [
      'Three spreading cream-colored hotel wings',
      'Stepped flat crowns with broad cornices',
      'Vertical banks of recessed green-blue glazing',
    ],
    references: [
      ref(
        'https://cmdintl.com/projects/marriott-grand-chateau-las-vegas-nv/',
        'Project photographs show the broad hotel wings and pale colors.',
      ),
      ref(
        'https://en.wikipedia.org/wiki/Marriott%27s_Grand_Chateau',
        'Published Harmon Avenue coordinate and three existing wings.',
        wiki,
      ),
      towerList('Published tower location and 128-meter approximate skyline height.'),
    ],
    build: chateau,
  },
];
