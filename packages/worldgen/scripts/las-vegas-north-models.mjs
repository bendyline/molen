/** North Strip exterior studies. Plans are visual estimates in metres; anchors are approximate. */
import { beam, loft, normalFor, radialRing } from './authored-structure-mesh.mjs';
import { block, color, curvedSlab, pavilion, ringTower } from './las-vegas-geometry.mjs';
import { quad } from './structure-mesh.mjs';

const east = Math.PI / 2;
const west = -east;
const ivory = '#dedbd2';
const limestone = '#d3c5aa';
const silver = '#bbc6c8';
const darkGlass = '#536271';
const rose = '#b96f87';
const darkRed = '#aa3938';
const coordinateTable = 'https://en.wikipedia.org/wiki/List_of_tallest_buildings_in_Las_Vegas';

const commercial = (url, facts) => ({
  url,
  license: 'Copyright retained; factual reference only',
  facts,
});
const encyclopedia = (url, facts) => ({
  url,
  license: 'CC BY-SA 4.0 text; factual reference only',
  facts,
});
const osm = (url, facts) => ({ url, license: 'ODbL-1.0 map data', facts });

function trumpInternational(out, detail) {
  pavilion(out, 0, 4, 94, 66, 0, 19, limestone);
  block(out, 0, 0, 61, 31, 18, 172, '#ac8c55', {
    slot: 'glass',
    chamfer: 3,
    floors: detail ? 48 : 0,
    mullions: detail ? 13 : 0,
    trim: '#c8b379',
  });
  block(out, -22, 1, 11, 33, 19, 173, '#ad8849', { slot: 'glass', chamfer: 1.5 });
  block(out, 22, 1, 11, 33, 19, 173, '#b39158', { slot: 'glass', chamfer: 1.5 });
  block(out, 0, 0, 55, 29, 172, 183, '#806e4c', { slot: 'glass', chamfer: 2.5 });
  block(out, 0, -1, 52, 25, 183, 190, '#a98e60', { slot: 'trim', chamfer: 2.5 });
  block(out, 0, 42, 41, 20, 6, 9, '#b6a38c', { slot: 'roof' });
  for (const x of [-17, 17]) block(out, x, 47, 2.5, 3, 0, 6, limestone, { slot: 'stone' });
}

function fashionShow(out, detail) {
  pavilion(out, 2, -49, 215, 245, 0, 16, '#cac7bb');
  pavilion(out, 70, -83, 104, 135, 0, 19, ivory);
  pavilion(out, -75, -85, 94, 138, 0, 20, '#d4cec2');
  pavilion(out, -60, 85, 71, 44, 0, 19, '#b8aba0');
  pavilion(out, 70, 80, 78, 47, 0, 22, '#bfc6c3');
  block(out, 9, 71, 88, 34, 0, 17, '#869da5', {
    slot: 'glass',
    floors: detail ? 2 : 0,
    mullions: detail ? 12 : 0,
    trim: silver,
  });
  const center = [0, 125];
  const segments = detail ? 32 : 16;
  const cloud = [
    [31.5, 46, 16],
    [32.4, 65, 21],
    [34.0, 72.85, 24.4],
    [36.0, 64, 22.4],
    [37.6, 48, 17],
  ].map(([y, rx, rz]) =>
    radialRing(y, rx, rz, segments, center).map(([x, h, z]) => [
      x,
      h + x * 0.07 + (z - center[1]) * 0.21,
      z,
    ]),
  );
  loft(out, 'roof', cloud, color('#bfcdd0'));
  for (const x of [-38, 38]) {
    block(out, x * 0.92, 116, 4.4, 4.8, 0, 1.4, '#a5acad', { slot: 'foundation' });
    beam(out, 'trim', [x * 0.92, 0.65, 116], [x, 34 + x * 0.07, 120], 3.6, 4.2, color('#899ca1'));
    if (detail) {
      beam(
        out,
        'trim',
        [x * 0.93, 20, 118],
        [x + 11, 34 + x * 0.07, 136],
        1.3,
        1.5,
        color('#899ca1'),
      );
    }
  }
}

function resortsWorld(out, detail) {
  pavilion(out, 18, 42, 227, 182, 0, 24, '#c8c0b4');
  pavilion(out, -47, 122, 99, 80, 0, 17, '#b5b2aa');
  pavilion(out, 48, 111, 90, 81, 0, 33, '#bcbcb5');
  block(out, 64, 137, 58, 17, 22, 39, '#655e61', { slot: 'glass' });
  // The two wings sweep away from the narrower joint at different angles.
  for (const wing of [
    { x: -43, z: -13, width: 112, depth: 32, bow: 12, angle: -0.32, top: 205, glass: '#735c59' },
    { x: 58, z: 5, width: 125, depth: 35, bow: 16, angle: 0.34, top: 199, glass: '#705c61' },
  ]) {
    const { x, z, width, depth, bow, angle, top, glass } = wing;
    const segments = detail ? 12 : 6;
    curvedSlab(out, {
      x,
      z,
      width,
      depth,
      bow,
      angle,
      bottom: 22,
      top: top - 4,
      color: glass,
      segments,
      floors: detail ? 39 : 0,
      trim: '#9b7a76',
      endColor: darkRed,
    });
    curvedSlab(out, {
      x,
      z,
      width: width + 1.8,
      depth: depth + 1.6,
      bow,
      angle,
      bottom: top - 4,
      top,
      color: darkRed,
      segments,
      endColor: darkRed,
    });
    for (const side of [-1, 1]) {
      const end = side * (width / 2 - 2.2);
      block(
        out,
        x + Math.cos(angle) * end,
        z - Math.sin(angle) * end,
        5.6,
        depth + 1.6,
        23,
        top - 0.2,
        darkRed,
        { slot: 'trim', angle },
      );
    }
  }
  block(out, 7, -2, 24, 35, 24, 160, '#635252', {
    slot: 'glass',
    floors: detail ? 30 : 0,
    trim: '#887574',
  });
}

function adventuredome(out, detail) {
  const x = 25;
  const z = -128;
  pavilion(out, x, z, 131, 150, 0, 9, '#c59b9e');
  const segments = detail ? 20 : 10;
  const rings = [
    [8, 64, 74],
    [15, 64, 74],
    [29, 57, 62],
    [39, 43, 46],
    [45, 23, 28],
    [47, 5, 11],
  ].map(([y, rx, rz]) => radialRing(y, rx, rz, segments, [x, z]));
  loft(out, 'glass', rings, color(rose));
  if (detail) {
    for (let i = 0; i < segments; i += 2) {
      for (let j = 1; j < rings.length; j++) {
        beam(out, 'trim', rings[j - 1][i], rings[j][i], 0.35, 0.44, color('#a86f82'));
      }
    }
  }
}

function circusCircus(out, detail) {
  pavilion(out, -5, 30, 145, 141, 0, 11, '#d7c6bc');
  pavilion(out, -60, -53, 94, 79, 0, 14, '#ccc5bd');
  pavilion(out, 92, -40, 74, 118, 0, 14, '#c9c4be');
  adventuredome(out, detail);
  for (const [x, z, width, depth, height, angle] of [
    [-45, 56, 76, 21, 55, 0],
    [-38, -50, 90, 23, 56, -0.1],
    [104, -46, 97, 24, 97, Math.PI / 2],
  ]) {
    block(out, x, z, width, depth, 10, height - 2.4, ivory, { angle });
    block(out, x, z, width - 5, depth + 0.36, 17, height - 4, '#8b9a9b', {
      angle,
      slot: 'glass',
      floors: detail ? Math.round((height - 22) / 3.3) : 0,
      mullions: detail ? 16 : 0,
      trim: ivory,
    });
    block(out, x, z, width + 0.8, depth + 0.8, height - 2.4, height, ivory, {
      angle,
      slot: 'roof',
    });
  }
  const center = [15, 57];
  const sides = detail ? 24 : 12;
  const tent = [
    radialRing(10, 34, 35, sides, center),
    radialRing(14, 35, 36, sides, center),
    radialRing(23, 20, 22, sides, center),
    radialRing(28, 3, 3, sides, center),
  ];
  loft(out, 'roof', tent, color('#bd7487'));
  for (let j = 2; j < tent.length; j++) {
    for (let i = 0; i < sides; i += 2) {
      const next = (i + 1) % sides;
      const points = [tent[j - 1][i], tent[j - 1][next], tent[j][next], tent[j][i]];
      const stripes = points.map(([x, y, z]) => [x, y + 0.18, z]);
      quad(out, 'roof', stripes, normalFor(...stripes.slice(0, 3)), color('#e4d2ca'));
    }
  }
  block(out, 15, 57, 3.9, 3.9, 28, 30, '#ae4e69', { slot: 'trim', chamfer: 1 });
}

function fontainebleau(out, detail) {
  pavilion(out, 17, -46, 242, 199, 0, 27, ivory);
  pavilion(out, 38, 46, 186, 97, 0, 20, '#d9d6ca');
  block(out, -35, 87, 98, 30, 0, 18, '#a5b2b2', {
    slot: 'glass',
    floors: detail ? 3 : 0,
    mullions: detail ? 13 : 0,
    trim: silver,
  });
  curvedSlab(out, {
    x: 0,
    z: 1,
    width: 116,
    depth: 36,
    bow: 13,
    bottom: 19,
    top: 208,
    color: '#648ea8',
    floors: detail ? 51 : 0,
    trim: '#91a9b3',
    segments: detail ? 12 : 6,
    endColor: '#7495a6',
  });
  curvedSlab(out, {
    x: 0,
    z: 1,
    width: 100,
    depth: 33,
    bow: 12,
    bottom: 208,
    top: 217,
    color: '#7097ad',
    segments: detail ? 12 : 6,
    endColor: '#8daab7',
  });
  curvedSlab(out, {
    x: 2,
    z: 0,
    width: 92,
    depth: 28,
    bow: 11,
    bottom: 217,
    top: 224,
    color: '#90aeb9',
    segments: detail ? 12 : 6,
  });
  curvedSlab(out, {
    x: 15,
    z: -29,
    width: 89,
    depth: 24,
    bow: 5.7,
    angle: -0.1,
    bottom: 26,
    top: 206,
    color: '#527b98',
    floors: detail ? 44 : 0,
    trim: '#839eaa',
    segments: detail ? 10 : 6,
  });
  for (const x of [-57, 56]) block(out, x, 3, 2.8, 27, 25, 208, '#9cb3bd', { slot: 'trim' });
  block(out, -35, 106, 68, 17, 9, 12, '#d6d9d4', { slot: 'roof', chamfer: 2 });
  for (const x of [-60, -10]) block(out, x, 109, 2.4, 3, 0, 9, ivory, { slot: 'trim' });
}

function sahara(out, detail) {
  pavilion(out, 4, 3, 149, 125, 0, 11, '#b9aea0');
  pavilion(out, -52, -74, 76, 77, 0, 13, '#c8c1b2');
  for (const [x, z, w, d, h, tone, angle] of [
    [39, -6, 62, 23, 82, '#c8bdab', -0.06],
    [-31, 30, 50, 21, 54, '#c8c2bc', 0],
    [-35, -61, 43, 23, 69, '#c2b29d', Math.PI / 2],
  ]) {
    block(out, x, z, w, d, 10, h, tone, { angle, chamfer: 1.4 });
    block(out, x, z, w - 9, d + 0.38, 14, h - 6, darkGlass, {
      slot: 'glass',
      angle,
      floors: detail ? Math.round((h - 18) / 3.4) : 0,
      mullions: detail ? 9 : 0,
      trim: tone,
    });
    block(out, x, z - 2, w * 0.55, d * 0.76, h, h + 2, '#b5a89b', { angle, slot: 'roof' });
  }
  block(out, -13, 67, 58, 25, 5.6, 8, '#a99670', { slot: 'trim', chamfer: 6 });
  for (const x of [-33, 6]) block(out, x, 70, 2.3, 2.5, 0, 5.6, '#8b7e66', { slot: 'stone' });
  block(out, -13, 55, 42, 1.5, 0, 5.5, '#829099', {
    slot: 'glass',
    mullions: detail ? 11 : 0,
    trim: '#aaa093',
  });
}

function westgate(out, detail) {
  pavilion(out, -48, -22, 159, 143, 0, 12, '#d3cec5');
  pavilion(out, 42, -49, 144, 130, 0, 15, '#c7c4b9');
  pavilion(out, 17, 17, 127, 94, 0, 17, '#d5d0c4');
  for (const a of [-0.06, (2 * Math.PI) / 3 - 0.06, (4 * Math.PI) / 3 - 0.06]) {
    const length = 73;
    const x = (length / 2 + 6) * Math.sin(a);
    const z = (length / 2 + 6) * Math.cos(a);
    const angle = a - Math.PI / 2;
    block(out, x, z, length, 24, 14, 108, ivory, { angle });
    block(out, x, z, length - 11, 24.4, 17, 105, '#647780', {
      slot: 'glass',
      angle,
      floors: detail ? 27 : 0,
      mullions: detail ? 17 : 0,
      trim: '#d8d7d0',
    });
    block(out, x, z, length + 0.9, 24.8, 108, 111, ivory, { slot: 'roof', angle });
  }
  ringTower(
    out,
    0,
    0,
    [
      [12, 20, 20, 'wall', ivory],
      [109, 20, 20, 'wall', ivory],
      [114, 19, 19, 'roof', '#d4d1c8'],
    ],
    6,
  );
  block(out, -24, 81, 59, 24, 6, 8.6, '#beb6a6', { slot: 'roof', chamfer: 3 });
  for (const x of [-45, -5]) block(out, x, 85, 2.1, 3, 0, 6, ivory, { slot: 'stone' });
}

function conventionCenterWestHall(out, detail) {
  block(out, -2, -36, 237, 279, 0, 22.2, '#c8cbca', { chamfer: 1.5 });
  block(out, -2, -36, 239, 281, 22.2, 23, '#e3e4e0', { slot: 'roof', chamfer: 1.5 });
  block(out, 72, -6, 126, 226, 0, 25.1, '#d7d9d6', { chamfer: 1.5 });
  block(out, 72, -6, 128, 228, 25.1, 26, '#e7e7e1', { slot: 'roof', chamfer: 1.5 });
  block(out, 17, 110, 181, 69, 0, 21.5, '#718d9c', {
    slot: 'glass',
    floors: detail ? 3 : 0,
    mullions: detail ? 29 : 0,
    trim: '#b9c5c8',
  });
  block(out, -91, 100, 44, 54, 0, 13, '#c5c9c9');
  block(out, 111, 86, 31, 76, 0, 25, '#c1c8c8');
  // Thick sweeping atrium canopy. The high west crest runs into the long, low east tail.
  const section = [
    [-141, 32, 115],
    [-112, 40, 131],
    [-79, 43, 151],
    [-49, 38, 159],
    [-16, 32, 162],
    [18, 26, 154],
    [51, 24, 140],
    [80, 23, 128],
    [114, 23.5, 119],
    [142, 26, 116],
  ];
  for (let i = 1; i < section.length; i++) {
    const [xa, ya, za] = section[i - 1];
    const [xb, yb, zb] = section[i];
    const lowA = Math.min(ya - 2.1, 27);
    const lowB = Math.min(yb - 2.1, 27);
    const planes = [
      [
        [xa, ya, 39],
        [xa, ya, za],
        [xb, yb, zb],
        [xb, yb, 39],
      ],
      [
        [xa, lowA, za],
        [xb, lowB, zb],
        [xb, yb, zb],
        [xa, ya, za],
      ],
      [
        [xa, lowA, 39],
        [xb, lowB, 39],
        [xb, lowB, zb],
        [xa, lowA, za],
      ],
      [
        [xa, lowA, 39],
        [xa, ya, 39],
        [xb, yb, 39],
        [xb, lowB, 39],
      ],
    ];
    for (const [face, points] of planes.entries()) {
      quad(
        out,
        face === 1 ? 'trim' : 'roof',
        points,
        normalFor(...points.slice(0, 3)),
        color(face === 2 ? '#b7bdba' : '#e0e2de'),
      );
    }
  }
  for (const [x, y, z] of [section[0], section.at(-1)]) {
    const low = Math.min(y - 2.1, 27);
    const points = [
      [x, low, 39],
      [x, low, z],
      [x, y, z],
      [x, y, 39],
    ];
    if (x > 0) points.reverse();
    quad(out, 'trim', points, normalFor(...points.slice(0, 3)), color('#d4dad9'));
  }
  for (const [x, y, z] of [section[1], section[4], section[6], section[8]]) {
    const underside = Math.min(y - 2.1, 27);
    block(out, x, z - 8, 2.5, 2.7, 0, underside + 0.16, '#c1c7c7', { slot: 'stone' });
  }
  if (detail) {
    for (const x of [-75, -40, -4, 34, 68]) {
      for (const z of [-150, -106, -61, -18])
        block(out, x, z, 13, 6, 23, 25, '#afbab9', { slot: 'roof' });
    }
  }
}

function hiltonGrandVacations(out, detail) {
  pavilion(out, 9, 10, 135, 75, 0, 9, limestone);
  for (const [x, z, width, height, tone] of [
    [-41, 6, 43, 95, '#cead88'],
    [12, -11, 59, 125, '#c9aa85'],
    [46, -25, 39, 112, '#d4b695'],
  ]) {
    block(out, x, z, width, 33, 8, height - 5, tone, { chamfer: 2 });
    block(out, x, z, width - 11, 33.35, 13, height - 9, '#82928f', {
      slot: 'glass',
      floors: detail ? Math.round((height - 16) / 3.2) : 0,
      mullions: detail ? 10 : 0,
      trim: tone,
    });
    block(out, x, z, width - 3, 30, height - 5, height, '#b6997f', { slot: 'roof', chamfer: 2 });
    for (const side of [-1, 1])
      block(out, x + side * (width / 2 - 4), z + 1, 5, 33.7, 9, height - 3, '#d5ba9a', {
        slot: 'trim',
      });
  }
}

function skyLasVegas(out, detail) {
  pavilion(out, 0, 0, 62, 74, 0, 10, '#c1b8ad');
  block(out, 0, 0, 46, 34, 9, 149.4, '#6b889d', {
    slot: 'glass',
    chamfer: 3,
    floors: detail ? 40 : 0,
    mullions: detail ? 11 : 0,
    trim: '#a4b1b5',
  });
  for (const x of [-11, 12]) {
    block(out, x, 18, 10, 6, 9, 133, '#879da8', {
      slot: 'glass',
      floors: detail ? 34 : 0,
      trim: silver,
      chamfer: 1.3,
    });
  }
  block(out, -20, 5, 3, 39, 11, 148.4, '#bcc7c7', { slot: 'trim' });
  block(out, 20, 5, 3, 39, 11, 148.4, '#bcc7c7', { slot: 'trim' });
  block(out, 2, -1, 39, 26, 149.4, 152.4, '#afc1c9', { slot: 'roof', chamfer: 1.4 });
}

export const northModels = [
  {
    id: 'trump_international_hotel_las_vegas',
    title: 'Trump International Hotel Las Vegas',
    anchor: [-115.172575, 36.129711],
    heading: 0,
    identity: [
      'Rectilinear gold-glass slab',
      'Recessed darker penthouse band and stacked roofline',
      'Low stone arrival podium',
    ],
    references: [
      encyclopedia(
        coordinateTable,
        'Published point and approximately 190 m architectural height.',
      ),
      commercial(
        'https://www.trumphotels.com/las-vegas/las-vegas-luxury-hotel',
        'Gold curtain wall and 64 marketed floors.',
      ),
      {
        url: 'https://unsplash.com/photos/gold-colored-trump-high-rise-building-between-of-two-gold-colored-buildings-d51z3ydr7Yw',
        license: 'Unsplash License; exterior reference only',
        facts: 'Exterior profile and shoulder proportions.',
      },
    ],
    build: trumpInternational,
  },
  {
    id: 'fashion_show_las_vegas',
    title: 'Fashion Show Las Vegas',
    anchor: [-115.1716, 36.12724],
    heading: east,
    identity: [
      'Tilting silver ellipsoid canopy',
      'Two slender supports over an open Strip plaza',
      'Low stepped retail blocks',
    ],
    references: [
      osm(
        'https://mapcarta.com/23353578',
        'Reported retail building center and three-level scale.',
      ),
      commercial(
        'https://www.bharathgowda.in/pdf/IASS%20Cloud%20paper.pdf',
        'Engineers report a 478 by 160 foot canopy, 4 and 12 degree slopes, and supports about 250 feet apart.',
      ),
      commercial(
        'https://www.ggp.com/en/our-properties/fashion-show-las-vegas-277/',
        'Property imagery shows the Cloud over the stepped shopping frontage.',
      ),
    ],
    streetCamera: { position: [113, 6, 241], lookAt: [0, 22, 92], fov: 50 },
    build: fashionShow,
  },
  {
    id: 'resorts_world_las_vegas',
    title: 'Resorts World Las Vegas',
    anchor: [-115.166008, 36.133353],
    heading: east - 0.3,
    identity: [
      'Two swept bronze-glass slabs',
      'Strong red end fins and roof lips',
      'Broad layered podium with dark upper panel',
    ],
    references: [
      encyclopedia(
        coordinateTable,
        'Published anchor and approximately 205 m maximum tower height.',
      ),
      commercial(
        'https://www.rwlasvegas.com/press/gallery/',
        'Operator exterior photographs show curved towers, bright red edge treatment, and podium massing.',
      ),
      commercial(
        'https://www.genting.com/wp-content/uploads/2026/04/GENTING-BERHAD_IAR2025.pdf#page=82',
        'Genting report confirms three hotel brands within one tall resort mass, and shows tower/podium organization and rim colors.',
      ),
    ],
    build: resortsWorld,
  },
  {
    id: 'circus_circus_las_vegas',
    title: 'Circus Circus and Adventuredome',
    anchor: [-115.16469, 36.13755],
    heading: east,
    identity: [
      'Broad faceted pink Adventuredome',
      'Striped casino big top',
      'Pale linear hotel wings',
    ],
    references: [
      commercial(
        'https://special.library.unlv.edu/skyline/survey',
        'Circus Circus site point; model uses a shifted working origin to include the west-side dome.',
      ),
      encyclopedia(
        'https://en.wikipedia.org/wiki/Adventuredome',
        'Dome position relative to the hotel and reference photo of the pink enclosure.',
      ),
      commercial(
        'https://www.circuscircus.com/attractions/adventuredome/',
        'Operator describes five acres of indoor amusement beneath the pink dome.',
      ),
      commercial(
        'https://lasvegassun.com/news/1968/oct/18/15-million-circus-circus-opens-tonight/',
        'Opening report describes a roughly 27 m circus big top above the casino.',
      ),
    ],
    build: circusCircus,
  },
  {
    id: 'fontainebleau_las_vegas',
    title: 'Fontainebleau Las Vegas',
    anchor: [-115.159422, 36.137769],
    heading: west + 0.3,
    identity: [
      'Sweeping blue-glass tower face',
      'Layered silver-blue shoulders and shallow crown',
      'Expansive pale resort podium',
    ],
    references: [
      encyclopedia(coordinateTable, 'Published geographic point.'),
      commercial(
        'https://www.skyscrapercenter.com/building/wd/1199',
        'CTBUH reports 224 m architectural height and 67 floors.',
      ),
      commercial(
        'https://www.fontainebleaulasvegas.com/information/parking-travel/',
        'Operator ground-level exterior view shows tall blue curtain glass and light entrance canopy.',
      ),
    ],
    build: fontainebleau,
  },
  {
    id: 'sahara_las_vegas',
    title: 'Sahara Las Vegas',
    anchor: [-115.15654, 36.14234],
    heading: west + 0.22,
    identity: [
      'Three staggered hotel slabs',
      'Pale walls with inset dark window bands',
      'Wide low porte-cochère over the entrance',
    ],
    references: [
      osm('https://mapcarta.com/25303466', 'Property reference point in the north Strip.'),
      commercial(
        'https://cdn.saharalasvegas.com/wp-content/uploads/2026/05/20260513-SAHARA-Property-Map.pdf',
        '2026 property plan names Alexandria, Blanca and Marra and places the driveway and casino podium between towers.',
      ),
      commercial(
        'https://www.saharalasvegas.com/hotel/rooms/wi-fi-internet-access-2022',
        'Operator entrance photograph shows the broad porte-cochère and reflective lower façade.',
      ),
    ],
    build: sahara,
  },
  {
    id: 'westgate_las_vegas',
    title: 'Westgate Las Vegas Resort & Casino',
    anchor: [-115.15162, 36.13564],
    heading: west,
    identity: [
      'Three wings around one core',
      'White slab edges and dense dark window grid',
      'Sprawling low convention and casino base',
    ],
    references: [
      osm('https://mapcarta.com/W134691921', 'Approximate Westgate building point.'),
      commercial(
        'https://www.westgateresorts.com/hotels/nevada/las-vegas/westgate-las-vegas-resort-casino/faq/floor-count/',
        'Operator gives a 114 m height and 30 floors.',
      ),
      commercial(
        'https://www.vegasmeansbusiness.com/listing/westgate-las-vegas-resort-%26-casino/30361/',
        'LVCVA exterior reference for pale walls, dark window rhythm, and low forecourt approach.',
      ),
    ],
    build: westgate,
  },
  {
    id: 'las_vegas_convention_center_west_hall',
    title: 'Las Vegas Convention Center West Hall',
    anchor: [-115.15727, 36.13383],
    heading: 0,
    identity: [
      'Sweeping white cantilevered roof',
      'Long glazed south atrium',
      'Large flat-roofed exhibition wings',
    ],
    references: [
      osm(
        'https://www.openstreetmap.org/relation/19515850',
        'West Hall reference site identity; OSM-derived center about 36.13383° N, 115.15727° W.',
      ),
      commercial(
        'https://www.mka.com/projects/las-vegas-convention-center-expansion-phase-2/',
        'Structural engineer describes the 2021 expansion and its 500-foot expressive roof span with 150-foot cantilever.',
      ),
      commercial(
        'https://pathways.nccer.org/wp-content/uploads/2022/11/122946_01_LVCVA_21_LVCC_FloorPlanMap_Updates_2021_VMBcom_12d38285-05ee-4c04-9ec8-169441741e90.pdf#page=2',
        'LVCVA plan places the atrium and drop-off on Convention Center Drive south of the long exhibition halls.',
      ),
    ],
    streetCamera: { position: [-178, 8, 279], lookAt: [-10, 21, 87], fov: 55 },
    build: conventionCenterWestHall,
  },
  {
    id: 'hilton_grand_vacations_las_vegas_strip',
    title: 'Hilton Grand Vacations Club on the Las Vegas Strip',
    anchor: [-115.161261, 36.140165],
    heading: west + 0.2,
    identity: [
      'Staggered tan high-rise slabs',
      'Recessed green-grey balcony bands',
      'Vertical pale corner piers',
    ],
    references: [
      encyclopedia(
        'https://en.wikipedia.org/wiki/Hilton_Grand_Vacations_Club',
        'Published site point and photograph of the 38- and 28-story towers.',
      ),
      commercial(
        'https://www.hilton.com/en/hotels/lasvsgv-hilton-grand-vacations-club-on-the-las-vegas-strip/hotel-location/',
        'Operator confirms the north Strip location at 2650 Las Vegas Boulevard South.',
      ),
    ],
    build: hiltonGrandVacations,
  },
  {
    id: 'sky_las_vegas',
    title: 'Sky Las Vegas',
    anchor: [-115.16139, 36.13861],
    heading: west + 0.24,
    identity: [
      'Narrow blue glass slab',
      'Silver vertical corner blades',
      'Projected residential balcony stacks',
    ],
    references: [
      encyclopedia(
        'https://en.wikipedia.org/wiki/Sky_Las_Vegas',
        'Published site point and photo of the 45-story condominium.',
      ),
      commercial(
        'https://www.skyscrapercenter.com/las-vegas/sky-las-vegas/3825',
        'CTBUH reports 152.4 m architectural height.',
      ),
    ],
    build: skyLasVegas,
  },
];
