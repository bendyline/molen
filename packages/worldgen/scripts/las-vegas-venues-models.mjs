/** Central Strip landmarks. Coordinates place the principal mass and geometry is in meters. */
import earcut from 'earcut';
import { beam, loft, normalFor } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad, tube } from './structure-mesh.mjs';

const east = Math.PI / 2;
const west = -east;
const limestone = '#e1d4b6';
const capstone = '#eee1c4';
const roofTile = '#976352';
const blueGlass = '#71868b';
const aqua = '#4e8a92';

function reference(url, facts, license = 'Copyrighted reference page. Observed facts only.') {
  return { url, license, facts, accessed: '2026-11-30' };
}

const vegasHeights = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';

function plane(out, surface, points, hex) {
  quad(out, surface, points, normalFor(...points.slice(0, 3)), color(hex));
}

function frontPanel(out, x, y, z, width, height, hex, surface = 'glass') {
  plane(
    out,
    surface,
    [
      [x - width / 2, y, z],
      [x + width / 2, y, z],
      [x + width / 2, y + height, z],
      [x - width / 2, y + height, z],
    ],
    hex,
  );
}

/** A masonry arcade with actual gaps, bounded by continuous rails and solid piers. */
function arcade(out, x, y, z, bays, pitch, height, { detail, tint = limestone, depth = 1.25 }) {
  const width = bays * pitch;
  const spring = height * 0.62;
  const outerTop = y + height;
  block(
    out,
    x,
    z - depth / 2,
    width + 0.7,
    depth + 0.15,
    outerTop - 0.55,
    outerTop + 0.4,
    capstone,
    {
      slot: 'stone',
    },
  );
  for (let i = 0; i <= bays; i++) {
    const px = x - width / 2 + pitch * i;
    if (detail) {
      block(out, px, z - depth / 2, pitch * 0.16, depth, y, outerTop, tint, { slot: 'stone' });
      block(out, px, z - depth / 2, pitch * 0.24, depth + 0.22, y, y + 0.38, capstone, {
        slot: 'stone',
      });
      block(
        out,
        px,
        z - depth / 2,
        pitch * 0.24,
        depth + 0.2,
        y + spring - 0.45,
        y + spring + 0.15,
        capstone,
        {
          slot: 'stone',
        },
      );
    } else frontPanel(out, px, y, z, pitch * 0.16, height, tint, 'stone');
  }
  for (let i = 0; i < bays; i++) {
    const cx = x + (i + 0.5 - bays / 2) * pitch;
    const steps = detail ? 8 : 2;
    const radius = pitch * 0.43;
    const rise = height * 0.26;
    for (let j = 0; j < steps; j++) {
      const a = Math.PI * (1 - j / steps);
      const b = Math.PI * (1 - (j + 1) / steps);
      const xa = cx + radius * Math.cos(a);
      const xb = cx + radius * Math.cos(b);
      const ya = y + spring + rise * Math.sin(a);
      const yb = y + spring + rise * Math.sin(b);
      plane(
        out,
        'stone',
        [
          [xa, ya, z],
          [xb, yb, z],
          [xb, outerTop, z],
          [xa, outerTop, z],
        ],
        tint,
      );
      if (detail) {
        plane(
          out,
          'stone',
          [
            [xb, yb, z - depth],
            [xa, ya, z - depth],
            [xa, outerTop, z - depth],
            [xb, outerTop, z - depth],
          ],
          tint,
        );
        plane(
          out,
          'stone',
          [
            [xa, ya, z - depth],
            [xb, yb, z - depth],
            [xb, yb, z],
            [xa, ya, z],
          ],
          capstone,
        );
      }
    }
  }
}

function cornice(out, x, z, width, depth, y, height = 1.2, angle = 0) {
  block(out, x, z, width + 1.2, depth + 1.2, y, y + height, capstone, { slot: 'stone', angle });
}

/** A cream hotel wing with full-height window channels and real stone strips. */
function stoneWing(out, x, z, width, depth, bottom, top, bays, detail, angle = 0) {
  const at = (u, v) => [
    x + u * Math.cos(angle) + v * Math.sin(angle),
    z - u * Math.sin(angle) + v * Math.cos(angle),
  ];
  block(out, x, z, width, depth, bottom, top, limestone, { slot: 'stone', angle });
  for (const face of [-1, 1]) {
    const strip = (center, span, outset, lower, upper, hex, slot) => {
      const [ax, az] = at(center - span / 2, face * (depth / 2 + outset));
      const [bx, bz] = at(center + span / 2, face * (depth / 2 + outset));
      const points = [
        [ax, lower, az],
        [bx, lower, bz],
        [bx, upper, bz],
        [ax, upper, az],
      ];
      plane(out, slot, face > 0 ? points : points.reverse(), hex);
    };
    if (detail) {
      const [cx, cz] = at(0, (face * depth) / 2);
      block(out, cx, cz, width * 0.91, 0.22, bottom + 3, top - 2.6, blueGlass, {
        slot: 'glass',
        angle,
        floors: Math.floor((top - bottom) / 4.2),
        trim: '#bfb5a2',
      });
    } else strip(0, width * 0.9, 0.12, bottom + 3, top - 2.6, blueGlass, 'glass');
    const columns = detail ? bays : 3;
    for (let i = 1; i < columns; i++) {
      const u = ((i / columns) * 2 - 1) * width * 0.465;
      const sillWidth = Math.max(0.8, (width / columns) * 0.24);
      if (!detail) {
        strip(u, sillWidth, 0.18, bottom + 2, top - 1.15, capstone, 'stone');
        continue;
      }
      const [px, pz] = at(u, (face * (depth + 0.36)) / 2);
      block(out, px, pz, sillWidth, 0.6, bottom + 2, top - 1.15, capstone, {
        slot: 'stone',
        angle,
      });
    }
  }
  cornice(out, x, z, width, depth, top - 0.2, 1.45, angle);
}

function exosphere(out, detail) {
  const segments = detail ? 48 : 24;
  const rows = detail ? 18 : 10;
  const radius = 78.64;
  const centerY = 32.92;
  const minLatitude = Math.asin((2 - centerY) / radius);
  const point = (j, i) => {
    const latitude = minLatitude + ((Math.PI / 2 - minLatitude) * j) / rows;
    const azimuth = (-2 * Math.PI * (i + (j % 2) * 0.5)) / segments;
    return [
      radius * Math.cos(latitude) * Math.cos(azimuth),
      centerY + radius * Math.sin(latitude),
      radius * Math.cos(latitude) * Math.sin(azimuth),
    ];
  };
  const a = color(detail ? '#323a45' : '#36404b');
  const b = color(detail ? '#37404c' : '#36404b');
  const ref = 'palette:#ffffff';
  const triangle = (points, tint) =>
    out.addTriangle(
      'trim',
      ref,
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < segments; i++) {
      const lowLeft = point(j, i);
      const lowRight = point(j, i + 1);
      const highLeft = point(j + 1, i);
      const highRight = point(j + 1, i + 1);
      if (j % 2 === 0) {
        triangle([lowLeft, lowRight, highLeft], a);
        triangle([lowRight, highRight, highLeft], b);
      } else {
        triangle([lowLeft, lowRight, highRight], a);
        triangle([lowLeft, highRight, highLeft], b);
      }
    }
  }
  const apex = [0, centerY + radius, 0];
  for (let i = 0; i < segments; i++)
    triangle([point(rows - 1, i), point(rows - 1, i + 1), apex], i % 2 ? a : b);
}

function sphereVenue(out, detail) {
  ringTower(
    out,
    0,
    0,
    [
      [0, 74, 74],
      [5, 74, 74, 'foundation', '#5d6265'],
      [8, 70, 70, 'trim', '#4a5358'],
    ],
    detail ? 40 : 20,
  );
  exosphere(out, detail);
  pavilion(out, -24, 67, 60, 41, 0, 13, '#aeb4b5');
  block(out, -24, 86, 47, 6, 0.4, 9.7, '#456575', { slot: 'glass', mullions: detail ? 11 : 0 });
  block(out, -24, 91, 53, 11, 9.8, 11.8, '#777f86', { slot: 'trim' });
  block(out, -60, 69, 37, 7.5, 11, 17, '#a5b0b4', { slot: 'trim', angle: Math.PI / 12 });
}

function campanile(out, x, z, detail) {
  block(out, x, z, 13, 13, 0, 5, limestone, { slot: 'stone' });
  block(out, x, z, 11, 11, 5, 71, '#ad674e', { slot: 'brick' });
  if (detail) {
    for (const dx of [-4.5, 4.5])
      block(out, x + dx, z, 0.95, 11.3, 6, 70.8, '#bd7759', { slot: 'brick' });
  }
  cornice(out, x, z, 12, 12, 70, 1.8);
  block(out, x, z, 12, 12, 71.8, 80, '#e1dbc7', { slot: 'stone' });
  for (const dx of [-3.4, 0, 3.4]) frontPanel(out, x + dx, 73, z + 6.02, 1.55, 5.25, '#4d4d48');
  if (detail) {
    for (const dz of [-3.4, 0, 3.4]) {
      const pz = z + dz;
      plane(
        out,
        'glass',
        [
          [x + 6.02, 73, pz + 0.8],
          [x + 6.02, 73, pz - 0.8],
          [x + 6.02, 78.25, pz - 0.8],
          [x + 6.02, 78.25, pz + 0.8],
        ],
        '#4d4d48',
      );
    }
  }
  cornice(out, x, z, 12.5, 12.5, 80, 1.7);
  ringTower(
    out,
    x,
    z,
    [
      [81.4, 8.6, 8.6],
      [94.1, 1.1, 1.1, 'roof', '#638780'],
    ].map(([y, rx, rz, slot, tint]) => [y, rx, rz, slot, tint]),
    4,
  );
  block(out, x, z, 0.75, 0.75, 94.1, 96, '#b7a46d', { slot: 'trim' });
}

function rialto(out, x, z, detail) {
  const half = 13;
  const steps = detail ? 8 : 4;
  const deck = (t) => 2.4 + (1 - Math.abs(t)) * 5.2;
  for (let j = 0; j < steps; j++) {
    const a = (2 * j) / steps - 1;
    const b = (2 * (j + 1)) / steps - 1;
    const xa = x + half * a;
    const xb = x + half * b;
    const ya = deck(a);
    const yb = deck(b);
    plane(
      out,
      'stone',
      [
        [xa, ya, z + 3.5],
        [xb, yb, z + 3.5],
        [xb, yb, z - 3.5],
        [xa, ya, z - 3.5],
      ],
      limestone,
    );
    for (const side of [-1, 1]) {
      const edge = z + side * 3.5;
      const points = [
        [xa, ya - 1.0, edge],
        [xb, yb - 1.0, edge],
        [xb, yb + 1.1, edge],
        [xa, ya + 1.1, edge],
      ];
      plane(out, 'stone', side > 0 ? points : points.reverse(), capstone);
    }
  }
  for (const side of [-1, 1]) {
    block(out, x + side * 14.6, z, 3.3, 7.2, 0, 2.6, limestone, { slot: 'stone' });
    block(out, x + side * 4, z, 1.3, 6, 6, 11.1, limestone, { slot: 'stone' });
  }
  block(out, x, z, 10, 7, 11.1, 12.25, roofTile, { slot: 'roof' });
}

function venezia(out, detail) {
  pavilion(out, 0, -28, 204, 125, 0, 18, limestone);
  stoneWing(out, 0, -20, 115, 31, 18, 136, 14, detail);
  stoneWing(out, -31, -58, 70, 27, 18, 128, 10, detail, -Math.PI / 3);
  stoneWing(out, 36, -53, 74, 28, 18, 128, 10, detail, Math.PI / 3);
  block(out, 0, -20, 80, 30, 136, 144.8, capstone, { slot: 'stone', chamfer: 4 });
  block(out, 79, 5, 90, 30, 0, 17, '#d3c3a3', { slot: 'stone', angle: Math.PI / 9 });
  stoneWing(out, 80, 5, 86, 26, 17, 88.6, 10, detail, Math.PI / 9);

  // The Doge's Palace mass hangs above two deeply recessed levels of Venetian arcade.
  const palaceX = -11;
  const palaceZ = 64;
  block(out, palaceX, palaceZ, 54, 24, 0, 22, '#bc9d87', { slot: 'stone' });
  block(out, palaceX, 68.5, 56, 23, 14.6, 25.4, '#d4ae9b', { slot: 'stone' });
  arcade(out, palaceX, 0, 80.03, detail ? 8 : 5, detail ? 6.7 : 10.7, 7.2, { detail });
  arcade(out, palaceX, 7.4, 80.03, detail ? 12 : 6, detail ? 4.45 : 8.9, 7.0, { detail });
  if (detail) {
    for (let i = 0; i < 13; i++) {
      const x = palaceX + (i - 6) * 3.9;
      plane(
        out,
        'stone',
        [
          [x - 1.2, 19, 80.04],
          [x, 17.4, 80.04],
          [x + 1.2, 19, 80.04],
          [x, 20.6, 80.04],
        ],
        '#e4c4ae',
      );
    }
  }
  cornice(out, palaceX, 68.5, 56, 23, 25.3, 1);
  campanile(out, -40, 97, detail);

  block(out, 15, 100, 64, 28, 0, 0.32, aqua, { slot: 'glass', chamfer: 4 });
  rialto(out, 17, 100, detail);
  pavilion(out, 58, 68, 59, 35, 0, 13.5, capstone);
  block(out, 58, 74, 22, 18, 13.5, 15.8, roofTile, { slot: 'roof' });
}

/** Glazing ribs must sit on the actual faceted envelope at each LOD. */
function ribbonOffset(t, bow, segments) {
  const section = ((t + 1) * segments) / 2;
  const start = Math.floor(section);
  const fraction = section - start;
  const a = (2 * start) / segments - 1;
  const b = (2 * (start + 1)) / segments - 1;
  return bow * (1 - a * a + (a * a - b * b) * fraction);
}

function palazzo(out, detail) {
  const segments = detail ? 8 : 5;
  pavilion(out, -6, -15, 177, 91, 0, 24, '#d8c1a2');
  curvedSlab(out, {
    x: 0,
    z: 0,
    width: 148,
    depth: 31,
    bow: -12,
    bottom: 24,
    top: 186,
    color: '#8b9a9b',
    segments,
    floors: detail ? 39 : 0,
    trim: '#b3a393',
    endColor: '#c6ad92',
  });
  for (const sign of [-1, 1]) {
    const count = detail ? 13 : 7;
    for (let i = 0; i <= count; i++) {
      const t = (2 * i) / count - 1;
      const x = 74 * t;
      const z = ribbonOffset(t, -12, segments) + sign * 15.8;
      block(out, x, z, i % 3 === 0 ? 2.3 : 0.95, 1.5, 25, 187, '#d1b899', {
        slot: 'stone',
        angle: Math.atan((-24 * t) / 74),
      });
    }
  }
  curvedSlab(out, {
    x: 0,
    z: 0,
    width: 148,
    depth: 33,
    bow: -12,
    bottom: 186,
    top: 191,
    color: '#c1a68a',
    segments,
    endColor: '#d7bea1',
  });
  block(out, 7, -11, 37, 21, 190, 196, '#d4bfa5', { slot: 'stone', chamfer: 2 });
  pavilion(out, 43, 52, 54, 43, 0, 13.4, '#dfccad');
  ringTower(
    out,
    43,
    57,
    [
      [12.8, 15.6, 14],
      [15, 15.6, 14, 'stone', limestone],
      [18.5, 12.8, 11.6, 'glass', '#7f9799'],
      [21.3, 7, 6.7, 'glass', '#789395'],
      [22.8, 1.4, 1.4, 'trim', '#abb0a2'],
    ],
    detail ? 20 : 10,
  );
  if (detail) arcade(out, 45, 0, 73.55, 5, 7.1, 8.3, { detail, tint: '#d6c3a6' });
}

const resortTowers = {
  wynn: {
    width: 166,
    depth: 30,
    bow: -17,
    height: 187,
    sweep: 10.5,
    glass: '#82645a',
    band: '#c7a387',
    podium: '#dcc7a5',
    roof: '#bb9d7f',
    podiumZ: -14,
  },
  encore: {
    width: 133,
    depth: 35,
    bow: -21,
    height: 192,
    sweep: 16.5,
    glass: '#856255',
    band: '#d1aa8b',
    podium: '#e4cca7',
    roof: '#c2a086',
    podiumZ: -27,
  },
};

/** These towers share a glazed material family, with separate radii, spans and crown profiles. */
function bronzeTower(out, detail, design) {
  const { width, depth, bow, height, sweep, glass, band, podium, roof, podiumZ } = design;
  const segments = detail ? 16 : 8;
  const stations = Array.from({ length: segments + 1 }, (_, i) => {
    const t = (2 * i) / segments - 1;
    const center = bow * (1 - t * t);
    // The higher end curls steeply into the center before running almost level.
    const top = height - sweep * Math.sin((Math.PI * i) / (2 * segments));
    return { x: (t * width) / 2, front: center + depth / 2, back: center - depth / 2, top };
  });
  const floorCount = detail ? Math.floor((height - 38) / 3.85) : 7;
  for (let i = 0; i < segments; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    for (const sign of [-1, 1]) {
      const az = sign === 1 ? a.front : a.back;
      const bz = sign === 1 ? b.front : b.back;
      const face = (slot, tint, fa, fb, ta, tb, shift = 0) => {
        const points = [
          [a.x, fa, az + sign * shift],
          [b.x, fb, bz + sign * shift],
          [b.x, tb, bz + sign * shift],
          [a.x, ta, az + sign * shift],
        ];
        plane(out, slot, sign > 0 ? points : points.reverse(), tint);
      };
      face('glass', glass, 20, 20, a.top - 1.55, b.top - 1.55);
      face('trim', roof, a.top - 1.55, b.top - 1.55, a.top, b.top, 0.05);
      for (let j = 0; j < floorCount; j++) {
        const y = 27 + ((height - sweep - 36) * j) / floorCount;
        face('trim', band, y, y, y + (detail ? 0.39 : 0.92), y + (detail ? 0.39 : 0.92), 0.07);
      }
    }
    plane(
      out,
      'roof',
      [
        [a.x, a.top, a.front],
        [b.x, b.top, b.front],
        [b.x, b.top, b.back],
        [a.x, a.top, a.back],
      ],
      roof,
    );
    plane(
      out,
      'foundation',
      [
        [a.x, 20, a.back],
        [b.x, 20, b.back],
        [b.x, 20, b.front],
        [a.x, 20, a.front],
      ],
      podium,
    );
  }
  for (const sign of [-1, 1]) {
    const s = sign < 0 ? stations[0] : stations.at(-1);
    const points = [
      [s.x, 20, s.back],
      [s.x, 20, s.front],
      [s.x, s.top, s.front],
      [s.x, s.top, s.back],
    ];
    plane(out, 'glass', sign < 0 ? points : points.reverse(), glass);
  }
  pavilion(out, 0, podiumZ, width + 30, 100, 0, 21, podium);
}

function wynn(out, detail) {
  bronzeTower(out, detail, resortTowers.wynn);
  ringTower(
    out,
    55,
    61,
    [
      [0, 28, 22],
      [13, 28, 22, 'wall', '#dcbd93'],
      [15.5, 29, 23, 'stone', capstone],
      [19.3, 22, 18, 'roof', '#948372'],
    ],
    detail ? 16 : 8,
  );
  block(out, -36, 54, 56, 21, 0, 9, '#dfc69d', { slot: 'stone', chamfer: 4 });
  block(out, -35, 64.5, 44, 0.8, 2, 7.3, '#685e54', { slot: 'glass', mullions: detail ? 8 : 0 });
}

function encore(out, detail) {
  bronzeTower(out, detail, resortTowers.encore);
  pavilion(out, -15, 42, 118, 43, 0, 16.4, '#e6cbab');
  block(out, -32, 59, 50, 18, 0, 8.1, '#ad876f', { slot: 'wall', chamfer: 3 });
  block(out, -32, 69, 50, 10, 7, 9, '#746b5d', { slot: 'roof', chamfer: 2 });
  if (detail) arcade(out, 24, 0, 63.6, 5, 7.2, 7.8, { detail, tint: '#dbc09f' });
}

function pirateShip(out, x, z, detail) {
  const ring = (y, width, end) => [
    [x - 14, y, z + width],
    [x + 8, y, z + width],
    [x + end, y, z],
    [x + 8, y, z - width],
    [x - 14, y, z - width],
    [x - 17.5, y, z],
  ];
  loft(out, 'wall', [ring(0.4, 2.2, 14.8), ring(3.8, 4, 18.2)], color('#745644'));
  loft(out, 'trim', [ring(3.8, 4, 18.2), ring(4.5, 4.15, 18.4)], color('#a48962'));
  for (const [dx, h] of [
    [-10, 14],
    [-0.5, 20],
    [9, 15.5],
  ]) {
    tube(out, 'trim', [x + dx, 4.2, z], [x + dx, h, z], 0.35, color('#80684d'), 4);
    if (detail) {
      tube(
        out,
        'trim',
        [x + dx, h * 0.83, z - 4.2],
        [x + dx, h * 0.83, z + 4.2],
        0.19,
        color('#8b7257'),
        4,
      );
      for (const side of [-1, 1])
        beam(
          out,
          'trim',
          [x + dx, h * 0.83, z],
          [x + dx - 3, 4.5, z + side * 3.15],
          0.14,
          0.14,
          color('#a18966'),
        );
    }
  }
}

function treasureIsland(out, detail) {
  const segments = detail ? 11 : 6;
  pavilion(out, 0, -24, 192, 97, 0, 17.2, '#c28d75');
  curvedSlab(out, {
    x: 0,
    z: 0,
    width: 161,
    depth: 27.5,
    bow: -22,
    bottom: 17,
    top: 107,
    color: '#a26d60',
    endColor: '#ba8373',
    floors: detail ? 27 : 0,
    trim: '#dab79f',
    segments,
  });
  stoneWing(out, -34, -43, 79, 24, 17, 103, detail ? 10 : 5, detail, -Math.PI / 3);
  block(out, 21, -8, 51, 27.5, 106.7, 112.2, '#c3937f', { slot: 'wall', chamfer: 4 });
  for (const sign of [-1, 1]) {
    const count = detail ? 15 : 6;
    for (let i = 0; i < count; i++) {
      const t = (2 * (i + 0.5)) / count - 1;
      const x = 80.5 * t;
      const z = ribbonOffset(t, -22, segments) + sign * 14.06;
      block(out, x, z, detail ? 1.4 : 3.1, 0.7, 18.5, 106.5, '#d3b298', {
        slot: 'stone',
        angle: Math.atan((-44 * t) / 80.5),
      });
    }
  }
  pavilion(out, -20, 39, 96, 36, 0, 12, '#bb9175');
  block(out, 39, 66, 81, 37, 0, 0.32, '#608b88', { slot: 'glass', chamfer: 7 });
  pirateShip(out, 47, 66, detail);
}

/** A cutout-style dark arch panel on a cylindrical or elliptical stone wall. */
function ellipticalArch(out, x, z, rx, rz, angle, bottom, height, steps, halfSpan) {
  const point = (d, y) => [x + Math.cos(angle + d) * rx, y, z + Math.sin(angle + d) * rz];
  for (let i = 0; i < steps; i++) {
    const a = (2 * i) / steps - 1;
    const b = (2 * (i + 1)) / steps - 1;
    const rise = (t) => bottom + height * (0.7 + 0.3 * Math.sqrt(Math.max(0, 1 - t * t)));
    plane(
      out,
      'glass',
      [
        point(a * halfSpan, bottom),
        point(b * halfSpan, bottom),
        point(b * halfSpan, rise(b)),
        point(a * halfSpan, rise(a)),
      ].reverse(),
      '#736759',
    );
  }
}

function colosseum(out, x, z, detail) {
  const baseLayers = [
    [0, 58, 37],
    [11, 56, 35, 'stone', '#cbb897'],
    [22, 56, 35, 'stone', '#c4b08c'],
    [31.5, 55, 34, 'stone', '#d0bd9b'],
    [35, 50, 31.2, 'roof', '#8a8174'],
  ];
  ringTower(
    out,
    x,
    z,
    detail
      ? [
          [0, 58, 37],
          [2, 58, 37, 'foundation', '#bcad94'],
          [11, 56, 35, 'stone', '#cbb897'],
          [12.4, 57.2, 36.2, 'stone', capstone],
          [22, 55.7, 34.7, 'stone', '#c4b08c'],
          [23.5, 57, 36, 'stone', capstone],
          [31.5, 54.4, 33.4, 'stone', '#d0bd9b'],
          [33, 55.1, 34.2, 'stone', capstone],
          [35, 50, 31.2, 'roof', '#8a8174'],
        ]
      : baseLayers,
    detail ? 28 : 10,
  );
  // At this distance the opening pattern is more useful than closing each arcade bay.
  if (detail) {
    for (let i = 0; i < 28; i++) {
      const angle = (2 * Math.PI * (i + 0.5)) / 28;
      for (const [y, r, d] of [
        [2.65, 57.4, 36.4],
        [13, 56.8, 35.8],
        [24, 55.6, 34.5],
      ]) {
        ellipticalArch(out, x, z, r, d, angle, y, 6.35, 5, 0.071);
        if (i % 2 === 0) {
          const at = angle + Math.PI / 28;
          block(
            out,
            x + r * Math.cos(at),
            z + d * Math.sin(at),
            1.05,
            1.15,
            y - 0.15,
            y + 7.1,
            capstone,
            {
              slot: 'stone',
              angle: Math.PI / 2 - at,
            },
          );
        }
      }
    }
  }
}

function romanTower(out, x, z, width, depth, base, height, bays, detail, crown = true, angle = 0) {
  stoneWing(out, x, z, width, depth, base, height - (crown ? 7.2 : 3), bays, detail, angle);
  if (crown) {
    const top = height - 7.2;
    block(out, x, z, width * 0.84, depth * 0.96, top, top + 3.9, limestone, {
      slot: 'stone',
      angle,
    });
    block(out, x, z, width * 0.62, depth * 0.79, top + 3.8, height - 1, capstone, {
      slot: 'stone',
      angle,
    });
    block(out, x, z, width * 0.66, depth * 0.85, height - 1, height, roofTile, {
      slot: 'roof',
      angle,
    });
  } else {
    block(out, x, z, width * 0.96, depth * 0.94, height - 2.5, height, capstone, {
      slot: 'stone',
      angle,
    });
  }
}

function forum(out, x, z, detail) {
  pavilion(out, x - 3, z - 50, 85, 111, 0, 20.5, '#d4bf97');
  ringTower(
    out,
    x,
    z,
    [
      [0, 20.8, 18.2],
      [11.8, 20.8, 18.2, 'stone', '#c7ad83'],
      [13, 22, 19.4, 'stone', capstone],
      [20.7, 18.5, 16, 'stone', '#d6bd92'],
      [21.7, 20, 17, 'stone', capstone],
      [25, 15.7, 13, 'roof', '#956b59'],
    ],
    detail ? 20 : 8,
  );
  for (const dx of [-17, -11.4, 11.4, 17]) {
    if (!detail) {
      frontPanel(out, x + dx, 0, z + 18.5, 2.6, 12, capstone, 'stone');
      continue;
    }
    ringTower(
      out,
      x + dx,
      z + 14,
      [
        [0, 1.5, 1.5],
        [1, 1.5, 1.5, 'stone', limestone],
        [11.35, 0.92, 0.92, 'stone', capstone],
        [12, 1.4, 1.4, 'stone', limestone],
      ],
      detail ? 8 : 4,
    );
  }
}

// Rings are in the existing fixed placement frame, +X north and +Z east.
const caesarsTowerFootprints = [
  {
    // Augustus Tower, OSM W1176928048, retained Protomaps 2026-10-31 extract.
    center: [-280.449, -32.945],
    top: 111,
    shaft: 9,
    ring: [
      [-291.028, -104.852],
      [-291.51, -89.657],
      [-295.128, -89.898],
      [-296.334, -51.065],
      [-301.158, -51.306],
      [-302.605, -5.479],
      [-297.781, -5.238],
      [-298.746, 27.324],
      [-295.369, 27.565],
      [-295.61, 36.007],
      [-268.837, 36.972],
      [-268.354, 27.806],
      [-265.46, 27.806],
      [-264.495, -10.785],
      [-259.671, -10.785],
      [-258.465, -49.377],
      [-263.289, -49.377],
      [-262.083, -87.727],
      [-265.219, -87.968],
      [-264.736, -104.128],
    ],
  },
  {
    // Octavius Tower, OSM W126267789, retained Protomaps 2026-10-31 extract.
    center: [-269.246, -177.991],
    top: 107,
    shaft: 14,
    ring: [
      [-283.068, -236.063],
      [-284.274, -196.989],
      [-287.168, -197.23],
      [-287.892, -160.086],
      [-285.962, -160.086],
      [-286.927, -121.253],
      [-255.329, -119.806],
      [-254.123, -159.121],
      [-251.47, -159.121],
      [-250.264, -196.024],
      [-252.917, -196.266],
      [-251.711, -235.339],
    ],
  },
];

function mappedRomanTower(out, { center, top, shaft, ring }, detail) {
  if (!detail) {
    const xs = ring.map((p) => p[0]);
    const zs = ring.map((p) => p[1]);
    const minX = Math.min(...xs),
      maxX = Math.max(...xs);
    const minZ = Math.min(...zs),
      maxZ = Math.max(...zs);
    romanTower(
      out,
      (minX + maxX) / 2,
      (minZ + maxZ) / 2,
      maxZ - minZ,
      maxX - minX,
      0,
      top,
      9,
      false,
      true,
      Math.PI / 2,
    );
    return;
  }
  const cap = (outline, y, tint, direction) => {
    const indices = earcut(outline.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const points = indices.slice(i, i + 3).map((j) => [outline[j][0], y, outline[j][1]]);
      if (normalFor(...points)[1] * direction < 0) points.reverse();
      out.addTriangle(
        'roof',
        'palette:#ffffff',
        points,
        normalFor(...points),
        points.map(([x, , z]) => [x, z]),
        color(tint),
      );
    }
  };
  const point = ([x, z], y) => [x, y, z];
  const scaled = (factor) =>
    ring.map(([x, z]) => [
      center[0] + (x - center[0]) * factor,
      center[1] + (z - center[1]) * factor,
    ]);
  const wall = (bottom, lower, height, upper, tone, slot = 'stone') => {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length;
      plane(
        out,
        slot,
        [
          point(lower[i], bottom),
          point(lower[j], bottom),
          point(upper[j], height),
          point(upper[i], height),
        ],
        tone,
      );
    }
  };
  const stoneTop = top - 7.2;
  wall(0, ring, shaft, ring, '#d4bf9a', 'foundation');
  wall(shaft, ring, stoneTop, ring, limestone);
  cap(ring, 0, '#d4bf9a', -1);
  const shoulder = scaled(0.89);
  const capstoneRing = scaled(0.73);
  wall(stoneTop, ring, stoneTop + 1.0, ring, capstone);
  wall(stoneTop + 1.0, ring, stoneTop + 2.0, shoulder, capstone);
  wall(stoneTop + 2.0, shoulder, top - 2.2, shoulder, limestone);
  wall(top - 2.2, shoulder, top - 1.05, capstoneRing, capstone);
  wall(top - 1.05, capstoneRing, top, capstoneRing, roofTile, 'roof');
  cap(capstoneRing, top, roofTile, 1);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    if (length < 7) continue;
    const bays = Math.round(length / 4.8);
    const at = (fraction, y) => [
      a[0] + dx * fraction - (dz / length) * 0.045,
      y,
      a[1] + dz * fraction + (dx / length) * 0.045,
    ];
    for (let bay = 0; bay < bays; bay++) {
      const l = (bay + 0.14) / bays,
        r = (bay + 0.86) / bays;
      plane(
        out,
        'glass',
        [at(l, shaft + 3), at(r, shaft + 3), at(r, stoneTop - 2.6), at(l, stoneTop - 2.6)],
        blueGlass,
      );
      for (let y = shaft + 7; y < stoneTop - 3; y += 8.5) {
        plane(
          out,
          'trim',
          [at(l, y), at(r, y), at(r, y + 0.35), at(l, y + 0.35)].map(([x, h, z]) => [
            x - (dz / length) * 0.025,
            h,
            z + (dx / length) * 0.025,
          ]),
          '#bfb5a2',
        );
      }
    }
  }
}

function caesarsPalace(out, detail) {
  pavilion(out, -158, -89, 211, 163, 0, 20, '#d7c29e');
  pavilion(out, -94, -23, 134, 103, 0, 17, '#ddc8a5');
  block(out, -270, -85, 101, 143, 0, 14.3, '#d7c29e', { slot: 'stone' });
  romanTower(out, -173, -129, 96, 37, 19, 132.6, 11, detail);
  for (const tower of caesarsTowerFootprints) mappedRomanTower(out, tower, detail);
  romanTower(out, -121, -58, 73, 28, 17, 66, 8, detail);
  romanTower(out, -90, -27, 61, 26, 15, 51, 7, detail, false);
  colosseum(out, 0, 0, detail);
  forum(out, 122, 139, detail);
  pavilion(out, 89, 65, 95, 115, 0, 19, '#cdb48e');

  block(out, -140, 33, 54, 31, 0, 14, '#d7bf98', { slot: 'stone' });
  block(out, -140, 51, 61, 19, 11.9, 14.1, roofTile, { slot: 'roof' });
  const pediment = [
    [-161, 14.1, 60.6],
    [-119, 14.1, 60.6],
    [-140, 20.7, 60.6],
  ];
  out.addTriangle(
    'stone',
    'palette:#ffffff',
    pediment,
    normalFor(...pediment),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color(capstone),
  );
  arcade(out, -140, 0, 58.4, detail ? 7 : 4, detail ? 7.9 : 13.85, 11.8, { detail, depth: 1.8 });
  arcade(out, -72, 0, 52, detail ? 7 : 4, detail ? 7.9 : 13.85, 8.3, { detail });

  ringTower(
    out,
    -132,
    85,
    [
      [0, 28, 13],
      [0.7, 28, 13, 'stone', '#c1ae93'],
      [0.86, 26.6, 11.6, 'glass', aqua],
    ],
    detail ? 20 : 10,
  );
  ringTower(
    out,
    -132,
    85,
    [
      [0.75, 4, 4],
      [2.3, 4, 4, 'stone', capstone],
      [3.05, 2.6, 2.6, 'stone', '#cbbb9b'],
    ],
    detail ? 12 : 6,
  );
}

function guitarRing(height, left, right, depth, z = 0) {
  const bevel = Math.min((right - left) * 0.18, 5);
  return [
    [left + bevel, height, z + depth],
    [right - bevel, height, z + depth],
    [right, height, z + depth - 5],
    [right, height, z - depth + 5],
    [right - bevel, height, z - depth],
    [left + bevel, height, z - depth],
    [left, height, z - depth + 5],
    [left, height, z + depth - 5],
  ];
}

function guitarHotel(out, detail) {
  const body = [
    [8, -31, 31, 15],
    [16, -43, 44, 17],
    [25, -53, 51, 20],
    [42, -57, 56, 23],
    [57, -55, 55, 24],
    [72, -47, 47, 23],
    [88, -43, 40, 23],
    [103, -48, 43, 22],
    [117, -51, 48, 21],
    [130, -53, 48, 19],
    [141, -49, 45, 17],
    [148, -43, 37, 16],
    [154, -37, 21, 15],
    [159, -31, 12, 14],
    [165.2, -29, -12, 13],
  ];
  loft(
    out,
    'glass',
    body.map((row) => guitarRing(...row)),
    color('#5b829d'),
  );
  // The narrow tapered extension is the installed portion of structural steel.
  for (const [x, z] of [
    [-3.5, -7],
    [5.6, -7],
    [-3.5, 7],
    [5.6, 7],
  ])
    beam(out, 'trim', [x, 153, z], [x, 177, z], 0.85, 0.85, color('#48545b'));
  for (const y of [158, 165.7, 174.2]) {
    for (const z of [-7, 7])
      beam(out, 'trim', [-3.5, y, z], [5.6, y, z], 0.7, 0.7, color('#59676e'));
    for (const x of [-3.5, 5.6])
      beam(out, 'trim', [x, y, -7], [x, y, 7], 0.7, 0.7, color('#59676e'));
  }
  if (detail) {
    for (let i = 0; i < body.length - 1; i++) {
      const [ay, al, ar, ad] = body[i];
      const [by, bl, br, bd] = body[i + 1];
      const floors = Math.floor((by - ay) / 3.5);
      for (let j = 1; j <= floors; j++) {
        const t = j / (floors + 1);
        const y = ay + (by - ay) * t;
        const left = al + (bl - al) * t + 5;
        const right = ar + (br - ar) * t - 5;
        const z = ad + (bd - ad) * t + 0.045;
        frontPanel(out, (left + right) / 2, y, z, right - left, 0.26, '#7a98aa', 'trim');
      }
    }
  }
  block(out, -10, 9, 123, 63, 0, 9, '#aaa18b', { slot: 'foundation', chamfer: 4 });
  pavilion(out, -15, -108, 185, 128, 0, 16.5, '#b4ada0');

  // Former Mirage tower. The three wings are preserved and the old gold facade is being reglazed.
  const center = [13, -174];
  for (const angle of [0.25, 0.25 + (2 * Math.PI) / 3, 0.25 - (2 * Math.PI) / 3]) {
    const x = center[0] + 43 * Math.sin(angle);
    const z = center[1] + 43 * Math.cos(angle);
    block(out, x, z, 29, 87, 0, 14.5, '#b4ada0', { angle, chamfer: 2.8 });
    block(out, x, z, 29, 87, 14.5, 101, '#80949d', {
      slot: 'glass',
      angle,
      chamfer: 2.8,
      floors: detail ? 23 : 0,
      mullions: detail ? 10 : 0,
      trim: '#c3beb0',
    });
    cornice(out, x, z, 28, 85, 101, 2.4, angle);
  }
  ringTower(
    out,
    center[0],
    center[1],
    [
      [9, 20.2, 20.2],
      [105, 20.2, 20.2, 'wall', '#c7c1af'],
      [107, 19, 19, 'roof', '#a9a392'],
    ],
    detail ? 12 : 6,
  );
}

export const venueModels = [
  {
    id: 'sphere_las_vegas',
    title: 'Sphere',
    anchor: [-115.16207, 36.12124],
    heading: west,
    identity: [
      'A broad, low-cut spherical Exosphere measuring roughly 157 m across and 112 m high',
      'Dark steel and subdued triangular facets with the display switched off',
      'Low glazed entrance projecting from the globe with a raised pedestrian connection',
    ],
    references: [
      reference(
        'https://populous.com/showcases/sphere',
        'Architect description gives the 366 ft height and 516 ft width, independent LED diagrid, plaza entries and an elevated pedestrian connection.',
      ),
      reference(
        'https://mapcarta.com/W976405284',
        'Building center cross-reference, OSM way 976405284.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/File:View_of_Sphere_from_High_Roller_on_Jan_31_2024.jpg',
        'Zenm’s daylight photograph shows the Exosphere with the display dark.',
        'CC BY 2.0',
      ),
    ],
    build: sphereVenue,
  },
  {
    id: 'the_venetian_las_vegas',
    title: 'The Venetian Las Vegas',
    anchor: [-115.168889, 36.121389],
    heading: west,
    identity: [
      'Three-wing cream hotel tower and lower Venezia tower',
      'Tall brick Campanile with a pale belfry and green pyramidal roof',
      'Pink Doge’s Palace, open ground-level arcades and the turquoise canal with a stepped Rialto Bridge',
    ],
    references: [
      reference(
        'https://www.skyscrapercenter.com/complex/511',
        'Published main-tower height 145 m and Venezia Tower height 90 m.',
      ),
      reference(
        'https://www.sec.gov/Archives/edgar/data/1300514/000119312519201385/d781309d424b5.htm',
        'Operator describes the Venetian’s three-winged 35-story hotel tower.',
      ),
      reference(
        'https://skyscraperpage.com/b7106/las-vegas/the-venetian-resort-las-vegas-venetian-tower',
        'Campanile height 315 ft.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/File:Las_Vegas_(Nevada,_USA),_The_Venetian_--_2012_--_6339.jpg',
        'Dietmar Rabich’s exterior view and the published resort anchor.',
        'CC BY-SA 4.0',
      ),
      reference(
        'https://vegasretold.com/casinos/the-venetian-resort-las-vegas?tour=experience%3Avenetian',
        'Doge’s Palace, Rialto Bridge and Campanile form the Venetian frontage.',
      ),
    ],
    streetCamera: { position: [72, 22, 179], lookAt: [-17, 39, 65], fov: 49 },
    build: venezia,
  },
  {
    id: 'the_palazzo_las_vegas',
    title: 'The Palazzo at The Venetian Resort',
    anchor: [-115.167875, 36.124081],
    heading: west,
    identity: [
      'Tall pale tan slab with a shallow bowed front',
      'Heavy uninterrupted vertical ribs along the blue-gray glass',
      'Broad stone base and a low glass-domed entrance pavilion',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 196 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://www.hkexnews.hk/listedco/listconews/sehk/2010/0317/ltn20100317008_c.pdf#page=134',
        'Daylight view of Palazzo’s tan ribs, curved facade and lower podium.',
      ),
      reference(
        'https://www.visitlasvegas.com/listing/the-palazzo-at-the-venetian-resort-las-vegas/35465/',
        'Visitor bureau exterior photograph and relationship to the shared Venetian property.',
      ),
    ],
    build: palazzo,
  },
  {
    id: 'wynn_las_vegas',
    title: 'Wynn Las Vegas',
    anchor: [-115.165708, 36.126453],
    heading: west,
    identity: [
      'Wide sweeping bronze-glass tower',
      'Fine champagne-colored bands across the facades and a shallow falling crown',
      'Pale curved low-rise pavilion in front of the tower',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 187 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://www.sec.gov/Archives/edgar/data/1174922/000119312524072696/d812056dars.pdf#page=1',
        'Operator’s view of the broader bronze tower, spandrel rhythm and low foreground buildings.',
      ),
    ],
    build: wynn,
  },
  {
    id: 'encore_las_vegas',
    title: 'Encore Las Vegas',
    anchor: [-115.1647, 36.129556],
    heading: west,
    identity: [
      'Narrower, deeper-bowed bronze slab with a higher crown',
      'Cream horizontal lines and the sloping high end',
      'Lower cream resort wing with an arcade on the Strip side',
    ],
    references: [
      reference(
        vegasHeights,
        'Published anchor and 192 m architectural height.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://www.dfinsolutions.com/sites/default/files/documents/2020-07/882700%20Wynn%20Resorts%20Limited.PDF#page=2',
        'Encore exterior photograph showing the swept crown and cream entrance wing.',
      ),
      reference(
        'https://www.sec.gov/Archives/edgar/data/1174922/000119312524072696/d812056dars.pdf#page=1',
        'Relative shape and bronze material of both resort towers.',
      ),
    ],
    build: encore,
  },
  {
    id: 'treasure_island_las_vegas',
    title: 'Treasure Island Hotel & Casino',
    anchor: [-115.171944, 36.125],
    heading: east,
    identity: [
      'Rose-terracotta hotel tower with an embracing curve and a plainer rear wing',
      'Pale vertical window framing and taller central crown',
      'Low waterfront frontage with the masted ship in Sirens’ Cove',
    ],
    references: [
      reference(
        'https://www.skyscrapercenter.com/building/treasure-island-hotel-casino/14139',
        'Published architectural height 112.2 m.',
      ),
      reference(
        'https://commons.wikimedia.org/wiki/Category:Exterior_of_Treasure_Island_Hotel_and_Casino',
        'Published resort point and exterior photo comparisons.',
        'Creative Commons licensing varies by photograph.',
      ),
      reference(
        'https://www.cityfeet.com/cont/listing/3300-s-las-vegas-blvd-las-vegas-nv-89109/cs33842513',
        'Exterior marketing photograph shows the terracotta curve, framed openings, lagoon and masts.',
      ),
    ],
    build: treasureIsland,
  },
  {
    id: 'caesars_palace_las_vegas',
    title: 'Caesars Palace Las Vegas',
    anchor: [-115.175, 36.117778],
    heading: east,
    identity: [
      'Cream hotel tower ensemble with layered classical cornices',
      'Broad, low oval Colosseum with stone belts and arched openings',
      'Columned Roman entrance courts, fountain basin and rounded Forum Shops frontage',
    ],
    references: [
      reference(
        'https://www.skyscrapercenter.com/complex/581',
        'Palace Tower 133 m, Augustus Tower 111 m and Octavius Tower 107 m.',
      ),
      reference(
        'https://www.openstreetmap.org/way/1176928048',
        'Augustus Tower shaft outline retained in the Bellagio Protomaps extract.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://www.openstreetmap.org/way/126267789',
        'Octavius Tower shaft outline retained in the Bellagio Protomaps extract.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://giecdn.blob.core.windows.net/fileuploads/upload/2025/07/07/caesars%20property%20map%20082924.pdf',
        'Resort map gives relative positions of hotel towers, Colosseum and Forum Shops.',
      ),
      reference(
        'https://en.wikipedia.org/wiki/Caesars_Palace',
        'Published resort reference point used as the central coordinate.',
        'CC BY-SA for article text.',
      ),
      reference(
        'https://reisecenter-neuenstadt.de/hoteltipps/51/caesars-palace-las-vegas-usa/',
        'Exterior overview shows the tower ensemble, colorful roof accents and formal foreground.',
      ),
    ],
    streetCamera: { position: [-152, 24, 180], lookAt: [-129, 25, 39], fov: 53 },
    build: caesarsPalace,
  },
  {
    id: 'hard_rock_guitar_hotel_las_vegas',
    title: 'Hard Rock Las Vegas Guitar Hotel Construction',
    anchor: [-115.17299, 36.12115],
    heading: east,
    placementStatus: 'draft',
    identity: [
      'Broad blue-glass solid-body guitar tower forming two lobes and an inset waist',
      'A partial exposed steel neck above the body as of November 2026',
      'The former Mirage’s Y-shaped hotel wings undergoing blue-glass recladding behind the new tower',
    ],
    references: [
      reference(
        'https://www.casino.org/news/video-hard-rock-las-vegas-construction-update/',
        'November 14, 2026 site photographs and description show the glass-clad 542 ft body, around one-third of the future neck installed and replacement glazing on the old Mirage.',
      ),
      reference(
        'https://mapcarta.com/W1468774558',
        'Guitar Tower construction anchor, OSM way 1468774558.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
    ],
    build: guitarHotel,
  },
];
