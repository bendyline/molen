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

// Measured grade controls and the northwest bridge terminal, in metres east and south.
const sphereFooting = [
  [74, 0, -2.053],
  [73.0889, 11.5762, -1.94],
  [70.3782, 22.8673, -1.862],
  [65.9345, 33.5953, -1.796],
  [59.8673, 43.4961, -1.63],
  [52.3259, 52.3259, -1.544],
  [43.4961, 59.8673, -1.446],
  [33.5953, 65.9345, -1.328],
  [22.8673, 70.3782, -1.252],
  [11.5762, 73.0889, -1.12],
  [0, 74, -1.023],
  [-11.5762, 73.0889, -0.947],
  [-22.8673, 70.3782, -0.87],
  [-33.5953, 65.9345, -0.87],
  [-43.4961, 59.8673, -0.794],
  [-52.3259, 52.3259, -0.784],
  [-59.8673, 43.4961, -0.776],
  [-65.9345, 33.5953, -0.718],
  [-70.3782, 22.8673, -0.732],
  [-73.0889, 11.5762, -0.794],
  [-74, 0, -0.794],
  [-73.0889, -11.5762, -0.794],
  [-70.3782, -22.8673, -0.87],
  [-65.9345, -33.5953, -0.961],
  [-59.8673, -43.4961, -1.023],
  [-52.3259, -52.3259, -1.099],
  [-43.4961, -59.8673, -1.176],
  [-33.5953, -65.9345, -1.336],
  [-22.8673, -70.3782, -1.489],
  [-11.5762, -73.0889, -1.634],
  [0, -74, -1.745],
  [11.5762, -73.0889, -1.862],
  [22.8673, -70.3782, -1.811],
  [33.5953, -65.9345, -1.861],
  [43.4961, -59.8673, -1.904],
  [52.3259, -52.3259, -2.002],
  [59.8673, -43.4961, -2.075],
  [65.9345, -33.5953, -2.118],
  [70.3782, -22.8673, -2.167],
  [73.0889, -11.5762, -2.167],
];
const sphereLobby = [
  [-58.8991, -23.4287, -0.959],
  [-75.6987, -31.2402, -0.87],
  [-68.1794, -45.3632, -0.947],
  [-52.3196, -35.7863, -1.099],
];
const sphereEntrance = [
  [-59.3118, -24.7813],
  [-78.707, -37.3735],
  [-74.9474, -44.435],
  [-53.6723, -35.3736],
];
const sphereBridgeDeck = 3.46;
const sphereLocal = ([east, south], y) => [south, y, -east];

function sphereShellRing(out, slot, ring, bottom, top, tint, cap = true) {
  const outline = ring.toReversed();
  loft(
    out,
    slot,
    [outline.map((p) => sphereLocal(p, bottom(p))), outline.map((p) => sphereLocal(p, top))],
    color(tint),
    { cap },
  );
}

function sphereVenue(out, detail) {
  const ground = detail ? sphereFooting : sphereFooting.filter((_, i) => i % 2 === 0);
  sphereShellRing(out, 'foundation', ground, (p) => p[2], 5, '#5d6265', false);
  ringTower(
    out,
    0,
    0,
    [
      [5, 74, 74],
      [8, 70, 70, 'trim', '#4a5358'],
    ],
    detail ? 40 : 20,
  );
  exosphere(out, detail);

  sphereShellRing(out, 'foundation', sphereLobby, (p) => p[2], 0.9, '#909694', false);
  sphereShellRing(out, 'glass', sphereLobby, () => 0.9, 7.8, '#637d87', false);
  sphereShellRing(out, 'wall', sphereLobby, () => 7.8, 8.5, '#a0a8a9');
  sphereShellRing(
    out,
    'trim',
    sphereEntrance,
    () => sphereBridgeDeck - 0.46,
    sphereBridgeDeck,
    '#818b92',
  );
  sphereShellRing(out, 'glass', sphereEntrance, () => sphereBridgeDeck, 8.05, '#526b77', false);
  sphereShellRing(out, 'roof', sphereEntrance, () => 8.05, 8.75, '#959fa2');

  if (detail) {
    for (const [a, b] of [
      [sphereEntrance[0], sphereEntrance[1]],
      [sphereEntrance[3], sphereEntrance[2]],
    ]) {
      for (const f of [0.28, 0.53, 0.78]) {
        const [x, , z] = sphereLocal(
          a.map((v, i) => v + (b[i] - v) * f),
          0,
        );
        block(out, x, z, 0.28, 0.28, sphereBridgeDeck, 8.05, '#afb7b8', { slot: 'trim' });
      }
    }
  }
}

// Retained Venetian casino, guest towers and individually mapped frontage.
const venetianSite = {
  casino: [
    [
      [
        [-163.95788708794862, 169.0859774146229],
        [-177.46428401907906, 162.09159329161048],
        [-177.2230983604677, 157.7502514179796],
        [-210.74790502898395, 138.21421299874783],
        [-206.88893447816372, 68.75274306721985],
        [-206.59161077702566, 55.48753179423511],
        [-203.7535209027119, -71.13493943959475],
        [-50.841812786180526, -66.3112262506038],
        [59.138847942464054, -64.14055531471968],
        [59.138847942464054, -42.43384596146643],
        [27.30234088934958, -11.56208154372871],
        [46.83837930858135, -11.32089588791132],
        [46.83837930858135, -16.144609075039625],
        [52.38564947526902, -16.144609075039625],
        [52.62683513620868, -19.521208310499787],
        [58.17410530289635, -19.280022649094462],
        [58.17410530289635, -21.933064902201295],
        [68.06271734181792, -21.691879246383905],
        [68.54508866276592, -60.52277042157948],
        [124.98253298318014, -59.77525460403247],
        [124.98253298318014, -59.79921344295144],
        [141.38315782742575, -59.558027785271406],
        [139.93604387016967, 86.35929620824754],
        [139.84287829210902, 86.35929620824754],
        [139.45367255294695, 122.29595947265625],
        [46.83837930858135, 120.36647419631481],
        [-30.582217388320714, 118.43698891997337],
        [-31.064588708803058, 146.4145254213363],
        [-51.08299844665453, 145.69096844270825],
        [-50.600627126172185, 127.36085832305253],
        [-57.35382559290156, 127.1196726616472],
        [-57.83619691291824, 145.20859712548554],
        [-123.56857856116767, 144.00470735140158],
        [-123.43869629316032, 123.74307342991233],
        [-128.26240948401392, 123.50188777036965],
        [-127.53885250492021, 134.83761376701295],
        [-158.41061691846699, 141.10844091139734],
        [-157.92824560031295, 144.00266882777214],
        [-152.38097543502226, 146.89689674042165],
      ],
      [
        [-101.24961561942473, 126.87848700024188],
        [-81.71357720158994, 126.63730134442449],
        [-81.95476286159828, 116.02513232640922],
        [-101.49080128083006, 116.50750364363194],
      ],
    ],
  ],
  lower: [
    [
      [
        [-163.95788708794862, 169.0859774146229],
        [-177.46428401907906, 162.09159329161048],
        [-177.2230983604677, 157.7502514179796],
        [-210.74790502898395, 138.21421299874783],
        [-206.88893447816372, 68.75274306721985],
        [-206.59161077702566, 55.48753179423511],
        [-203.7535209027119, -71.13493943959475],
        [-50.841812786180526, -66.3112262506038],
        [59.138847942464054, -64.14055531471968],
        [59.138847942464054, -42.43384596146643],
        [27.30234088934958, -11.56208154372871],
        [46.83837930858135, -11.32089588791132],
        [46.83837930858135, -16.144609075039625],
        [52.38564947526902, -16.144609075039625],
        [52.62683513620868, -19.521208310499787],
        [58.17410530289635, -19.280022649094462],
        [58.17410530289635, -21.933064902201295],
        [68.06271734181792, -21.691879246383905],
        [68.54508866276592, -60.52277042157948],
        [124.98253298318014, -59.77525460403247],
        [124.98253298318014, -59.79921344295144],
        [125.0007175656852, -59.798946022622474],
        [125.9355897557769, -51.61881436507346],
        [125.37353832599138, -5.610890219360899],
        [114.44632504474656, -5.78162792824529],
        [110.10513551589801, -5.865434675988674],
        [110.10482719845847, -5.849463832635847],
        [110.08885532891796, -5.849713393099413],
        [110.021019883581, -1.5082449262423894],
        [109.27810365330964, 36.974815764062946],
        [109.16508185698746, 40.64802414377016],
        [109.2071672957828, 40.64931908034875],
        [109.00469214666744, 51.13753179423511],
        [108.81443566652015, 51.13753179423511],
        [108.81443566652015, 60.95197485893321],
        [107.77858532228264, 88.14304645479122],
        [107.05392720003846, 88.2940168967894],
        [107.83555351975252, 92.04582323479731],
        [107.71490906286162, 95.87628474962911],
        [108.63963408408758, 95.90540994708306],
        [108.68598916091028, 96.12791431603252],
        [107.25699057790922, 97.65217947160153],
        [109.42746523170244, 99.68699945904159],
        [110.0342575051314, 102.5996023741248],
        [112.07969909907548, 102.17346870910373],
        [112.8319149158902, 102.87867103719732],
        [112.72974566495422, 105.22856379905882],
        [115.46533511278778, 105.34750247119298],
        [117.4629348082587, 107.22025218524499],
        [119.0716414807143, 105.50429840087821],
        [124.00159469326744, 105.71864419361],
        [123.7736478165703, 121.38999197770596],
        [123.66871794856934, 121.96710625166061],
        [46.83837930858135, 120.36647419631481],
        [-30.582217388320714, 118.43698891997337],
        [-31.064588708803058, 146.4145254213363],
        [-51.08299844665453, 145.69096844270825],
        [-50.600627126172185, 127.36085832305253],
        [-57.35382559290156, 127.1196726616472],
        [-57.83619691291824, 145.20859712548554],
        [-123.56857856116767, 144.00470735140158],
        [-123.43869629316032, 123.74307342991233],
        [-128.26240948401392, 123.50188777036965],
        [-127.53885250492021, 134.83761376701295],
        [-158.41061691846699, 141.10844091139734],
        [-157.92824560031295, 144.00266882777214],
        [-152.38097543502226, 146.89689674042165],
      ],
      [
        [-101.24961561942473, 126.87848700024188],
        [-81.71357720158994, 126.63730134442449],
        [-81.95476286159828, 116.02513232640922],
        [-101.49080128083006, 116.50750364363194],
      ],
    ],
    [
      [
        [139.45367255294695, 122.29595947265625],
        [139.04194676095358, 122.28738185198786],
        [139.47388079063424, 120.43006552541176],
      ],
    ],
    [
      [
        [139.49240684400831, 118.71949326315335],
        [139.01766942013396, 118.60908921102708],
        [139.32054133614076, 90.7448729625707],
        [139.42556171691047, 90.74575697251038],
        [139.63700758699773, 65.62598762139677],
        [139.70351634258404, 65.62598762139677],
        [139.70351634258404, 57.72474746254036],
        [139.84205600133285, 41.26623601317406],
        [139.94470200212672, 41.26623601317406],
        [139.94470200212672, 32.566236013174056],
        [139.91528832460963, 32.566236013174056],
        [140.16628375486155, 2.7479789173519915],
        [140.35627279836396, 2.7403793555526192],
        [140.1993666868584, -1.18227340148874],
        [140.66344272341598, -56.31450651105338],
        [141.37742574828732, -58.980043138930625],
        [139.93604387016967, 86.35929620824754],
        [139.84287829210902, 86.35929620824754],
      ],
    ],
    [
      [
        [124.12999927762368, 96.89082901282704],
        [120.95351230640941, 96.66393708628044],
        [120.93827657907136, 96.87723726898383],
        [119.0638486474976, 96.79574040205846],
        [117.38377742135454, 95.22067362792947],
        [116.56383254160295, 91.28493820157573],
        [116.85145234419154, 82.15300944901487],
        [124.29866322691836, 82.3753142515356],
        [124.19750504186744, 90.6558342500641],
        [124.22068599137576, 90.65611743792917],
      ],
    ],
    [
      [
        [120.8957912590676, 73.56986070522471],
        [117.12533265057438, 73.45730970196017],
        [117.37699796125418, 65.46693607005034],
        [117.429664115787, 65.46795279118132],
        [117.42999253499691, 65.45094067612465],
        [120.63253298318014, 65.500210529178],
        [120.63253298318014, 65.62598762139677],
        [124.50327978276641, 65.62598762139677],
        [124.40680268524561, 73.5233271695401],
        [120.91234981158925, 73.30492386491022],
      ],
    ],
    [
      [
        [124.61036401411619, 56.86037840477544],
        [117.59791620473328, 56.75249459231378],
        [117.9036226195347, 40.91690232113521],
        [124.80254274258459, 41.129176786503955],
      ],
    ],
    [
      [
        [124.91022853318324, 32.31432564854953],
        [120.88052503220351, 32.09045323173238],
        [120.86866038487837, 32.30401688349318],
        [118.07155602099901, 32.21795213381746],
        [118.63590073187126, 2.984896139312953],
        [120.63253298318014, 3.016093518489057],
        [120.63253298318014, 3.158901814743876],
        [125.26640299564961, 3.158901814743876],
      ],
    ],
  ],
  main: [
    [
      [
        [-0.6751956129446626, 116.50750364363194],
        [-32.99407398421317, 115.54276100732386],
        [-32.029331346042454, 55.48753179423511],
        [-31.948349300014996, 55.48753179423511],
        [-31.305774367880076, 20.274425506591797],
        [-34.92355926008895, 10.868184788152575],
        [-88.22559000691399, -45.328073874115944],
        [-66.27769499272108, -66.79359756782651],
        [-20.452419690787792, -19.038836989551783],
        [-9.840250673238188, -18.797651328146458],
        [37.19095292780548, -64.62292663380504],
        [59.138847942464054, -42.43384596146643],
        [27.30234088934958, -11.56208154372871],
        [5.354445876553655, 10.868184788152575],
        [1.4954753229394555, 19.550868529826403],
        [0.327661856309351, 65.76291571177075],
      ],
    ],
  ],
  venezia: [
    [
      [
        [139.45367255294695, 122.29595947265625],
        [46.83837930858135, 120.36647419631481],
        [46.83837930858135, 116.2663179859519],
        [41.77348045958206, 116.02513232640922],
        [42.01466611772776, 96.00672258809209],
        [47.32075062626973, 95.76553692854941],
        [47.32075062626973, 91.90656637772918],
        [96.04025384457782, 92.63012335449457],
        [96.59611950399815, 64.09568617807216],
        [97.2461821413599, 18.103754572570324],
        [48.526678923517466, 17.862568913027644],
        [48.767864583060145, 5.32091461867094],
        [45.63245101086795, 5.079728959128261],
        [45.873636670876294, -5.53244005702436],
        [48.767864583060145, -5.291254399344325],
        [48.767864583060145, -13.732752479612827],
        [140.9007865092717, -11.803267205134034],
        [139.93604387016967, 86.35929620824754],
        [139.84287829210902, 86.35929620824754],
      ],
    ],
  ],
  campanile: [
    [
      [
        [-20.452419690787792, 229.38239228725433],
        [-22.86427628668025, 213.22295309975743],
        [-6.463651439640671, 210.81109650619328],
        [-4.051794846076518, 226.97053569369018],
      ],
    ],
  ],
  palace: [
    [
      [
        [25.13166995253414, 260.0129710417241],
        [1.4954753229394555, 239.75337564572692],
        [2.21903230343014, 185.72778791934252],
        [26.096412592101842, 186.6925305556506],
      ],
    ],
  ],
  palaceGround: [
    [
      [
        [25.13166995253414, 260.0129710417241],
        [3.819012809584833, 241.7449792056302],
        [4.567971980857267, 185.82269457281677],
        [26.096412592101842, 186.6925305556506],
      ],
    ],
  ],
  palaceFront: [
    [1.4954753229394555, 239.75337564572692],
    [2.21903230343014, 185.72778791934252],
  ],
  coats: [
    [
      [
        [
          [-31.79346733299616, 47],
          [-31.305774367880076, 20.274425506591797],
          [-34.92355926008895, 10.868184788152575],
          [-39, 6.5703988495728165],
          [-39, 5],
          [-11, 5],
          [-11, 47],
        ],
      ],
    ],
    [
      [
        [
          [104, 78],
          [104, 42],
          [126, 42],
          [126, 78],
        ],
      ],
    ],
  ],
  arrival: [
    [
      [
        [45.873636670876294, 165.95056384056807],
        [2.9425892820581794, 164.98582120239735],
        [4.148517579305917, 119.40173156000674],
        [46.83837930858135, 120.36647419631481],
      ],
    ],
  ],
  quay: [
    [
      [
        [-7.42839407781139, 206.228568976745],
        [-16.352263478096575, 203.57552672177553],
        [-18.040563094895333, 198.75181353278458],
        [-6.946022759191692, 191.75742940418422],
        [-4.051794846076518, 193.6869146823883],
        [-4.534166163764894, 203.57552672177553],
      ],
    ],
  ],
  water: [
    [
      [
        [-20.452419690787792, 229.38239228725433],
        [-32.029331346042454, 227.69409267045557],
        [-30.582217388320714, 219.9761515688151],
        [-32.029331346042454, 213.94651008024812],
        [-35.16474492009729, 212.01702480390668],
        [-20.452419690787792, 196.58114259690046],
        [-18.040563094895333, 198.75181353278458],
        [-16.352263478096575, 203.57552672177553],
        [-15.146335180848837, 212.01702480390668],
        [-22.86427628668025, 213.22295309975743],
      ],
    ],
    [
      [
        [-107.03807144705206, 191.2750580869615],
        [-131.39782305713743, 178.0098468158394],
        [-129.22715212171897, 173.42731928639114],
        [-137.18627888523042, 169.32716307230294],
        [-139.83932113926858, 173.66850494593382],
        [-147.31607658369467, 169.80953439325094],
        [-144.9042199878022, 151.72060993127525],
        [-149.72793317725882, 148.8263820167631],
        [-147.31607658369467, 144.96741146408021],
        [-128.5035951421596, 140.8672552537173],
        [-127.53885250492021, 134.83761376701295],
        [-128.26240948401392, 123.50188777036965],
        [-123.43869629316032, 123.74307342991233],
        [-123.67988195130602, 144.00266882777214],
        [-123.56857856116767, 144.00470735140158],
        [-123.67988195130602, 161.36803630925715],
        [-62.17753878235817, 162.33277894742787],
        [-59.04212520830333, 159.92092235386372],
        [-59.04212520830333, 149.54993899539113],
        [-57.83619691291824, 145.20859712548554],
        [-57.35382559290156, 127.1196726616472],
        [-50.600627126172185, 127.36085832305253],
        [-51.08299844665453, 145.69096844270825],
        [-51.56536976573989, 149.7911246549338],
        [-52.04774108249694, 159.19736537523568],
        [-79.30172060756013, 187.65727319568396],
        [-105.10858617024496, 186.6925305556506],
      ],
    ],
  ],
  roofPools: [
    [
      [
        [-132.8449370134622, 107.10126292333007],
        [-140.08050679974258, 106.86007726378739],
        [-139.97274299396346, 101.79517841339111],
        [-140.08050679974258, 101.79517841339111],
        [-139.83932113926858, 95.52435126900673],
        [-132.60375135438517, 95.76553692854941],
      ],
    ],
    [
      [
        [-117.40905480738729, 82.25913999788463],
        [-135.98035058705136, 81.77676867693663],
        [-135.73916492657736, 79.36491208150983],
        [-138.63339284062386, 79.1237264238298],
        [-138.15102152340114, 62.2407302595675],
        [-135.49797926889732, 62.2407302595675],
        [-135.256793607492, 59.34650234505534],
        [-117.16786914505064, 59.8288736641407],
        [-117.16786914505064, 62.96428723819554],
        [-103.66147221531719, 63.20547289587557],
        [-103.90265787532553, 79.84728340059519],
        [-117.40905480738729, 79.36491208150983],
      ],
    ],
    [
      [
        [-70.86022252449766, 75.74712719209492],
        [-84.36661945516244, 75.26475587300956],
        [-84.36661945516244, 68.75274306721985],
        [-70.619036863558, 68.99392872303724],
      ],
    ],
    [
      [
        [67.82153168227524, 60.793616300448775],
        [67.82153168227524, 50.90500426478684],
        [77.95132938073948, 50.90500426478684],
        [77.95132938073948, 53.31686086021364],
        [82.05148559389636, 53.31686086021364],
        [82.05148559389636, 58.38175970874727],
        [78.6748863607645, 58.38175970874727],
        [78.6748863607645, 60.55243064276874],
      ],
    ],
    [
      [
        [-81.23120588203892, 25.098138699308038],
        [-99.80250166263431, 24.615767378360033],
        [-99.5613160035573, 22.203910782933235],
        [-101.97317259758711, 21.9627251252532],
        [-101.73198693944141, 10.144627809524536],
        [-99.32013034448028, 10.144627809524536],
        [-99.32013034448028, 7.4915855545550585],
        [-80.74883456341922, 7.973956873640418],
        [-80.74883456341922, 10.868184788152575],
        [-77.85460665123537, 10.868184788152575],
        [-78.0957923089154, 22.68628210388124],
        [-81.23120588203892, 22.68628210388124],
      ],
    ],
  ],
  bridge: [
    [-11.769735947716981, 194.65165731869638],
    [-37.33541585551575, 154.85602350533009],
  ],
  bridgeGrade: [3.628, 3.067],
  ground: -3.85,
  soffit: 9.9,
};

function venezia(out, detail) {
  const cream = color('#dac9af');
  const limestoneFace = color('#e0d3bb');
  const pink = color('#c89f8f');
  const roof = color('#ae9985');
  const glass = color('#647a84');
  const concrete = color('#a59987');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(rings, y, slot, tint, sign = 1) {
    const points = rings.flat(1);
    const holes = [];
    let index = 0;
    for (const ring of rings.slice(0, -1)) {
      index += ring.length;
      holes.push(index);
    }
    const faces = earcut(points.flat(), holes, 2);
    for (let i = 0; i < faces.length; i += 3) {
      const triangle = faces.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      if (normalFor(...triangle)[1] * sign < 0) triangle.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function surfaces(rings, base, high, tint, type) {
    for (const ring of rings)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          length = Math.hypot(dx, dz);
        if (length < 0.001) continue;
        const n = [dz / length, 0, -dx / length];
        const point = (t, y, offset) => [
          a[0] + t * dx + n[0] * offset,
          y,
          a[1] + t * dz + n[2] * offset,
        ];
        const panel = (slot, left, right, low, top, offset, coating) =>
          face(
            slot,
            [
              point(left, low, offset),
              point(right, low, offset),
              point(right, top, offset),
              point(left, top, offset),
            ],
            n,
            coating,
          );
        panel('wall', 0, 1, base, high, 0, tint);
        if (!type || !detail || length < 4.2) continue;
        const isTower = type === 'tower';
        const floors = isTower ? Math.floor((high - base - 5.8) / 4) : 1;
        const bays = Math.max(1, Math.round(length / (isTower ? 10.35 : 8.85)));
        panel('stone', 0.006, 0.994, high - 1.02, high - 0.25, 0.027, limestoneFace);
        for (let j = 0; j < bays; j++) {
          const middle = (j + 0.5) / bays;
          if (isTower)
            panel(
              'stone',
              middle - 0.065 / bays,
              middle + 0.065 / bays,
              base + 1,
              high - 1.4,
              0.042,
              limestoneFace,
            );
          for (let row = 0; row < floors; row++) {
            const y = base + 2.45 + row * 4;
            const finish = Math.min(high - 0.9, y + (isTower ? 2.05 : 4.25));
            if (finish <= y) continue;
            panel(
              'glass',
              (j + 0.17) / bays,
              (j + (isTower ? 0.41 : 0.83)) / bays,
              y,
              finish,
              0.024,
              glass,
            );
            if (isTower)
              panel('glass', (j + 0.59) / bays, (j + 0.83) / bays, y, finish, 0.024, glass);
          }
        }
      }
  }
  function shell(plan, base, high, tint, cover, type) {
    for (const rings of plan) {
      surfaces(rings, base, high, tint, type);
      cap(rings, high, 'roof', cover);
    }
  }
  const {
    lower,
    casino,
    main,
    venezia,
    coats,
    palace,
    palaceGround,
    palaceFront,
    campanile,
    arrival,
    quay,
    water,
    roofPools,
    bridge,
    bridgeGrade,
    ground,
    soffit,
  } = venetianSite;
  for (const rings of lower) surfaces(rings, ground, soffit, concrete, 'belt');
  shell(casino, soffit, 23.3, cream, roof, 'belt');
  for (const rings of casino) cap(rings, soffit, 'roof', concrete, -1);
  shell(main, 23.25, 141.3, cream, roof, 'tower');
  shell(venezia, 23.25, 86.7, cream, roof, 'tower');
  shell(coats[0], 141.3, 146.4, limestoneFace, roof, 'belt');
  shell(coats[1], 86.7, 91.5, limestoneFace, roof, 'belt');
  if (detail) for (const rings of roofPools) cap(rings, 23.34, 'glass', color('#659699'));
  for (const rings of water) cap(rings, 0.05, 'glass', color('#5c8e92'));

  function openPavilion(plan, underside, top) {
    shell(plan, underside, top, cream, roof, 'belt');
    for (const rings of plan) {
      cap(rings, underside, 'roof', concrete, -1);
      const ring = rings[0];
      const centre = ring.reduce(
        ([x, z], [a, b]) => [x + a / ring.length, z + b / ring.length],
        [0, 0],
      );
      for (const p of ring) {
        const [x, z] = p.map((v, j) => v * 0.78 + centre[j] * 0.22);
        tube(out, 'stone', [x, ground, z], [x, underside, z], 0.56, limestoneFace, detail ? 8 : 4);
      }
    }
  }
  openPavilion(arrival, 9.1, 18.0);
  openPavilion(quay, 8.6, 13.9);

  for (const rings of palaceGround) surfaces(rings, ground, 13.7, limestoneFace, 'belt');
  shell(palace, 13.7, 28.8, pink, roof, 'belt');
  for (const rings of palace) cap(rings, 13.7, 'roof', concrete, -1);
  const [arcadeStart, arcadeEnd] = palaceFront;
  const [px, pz] = arcadeEnd.map((value, i) => value - arcadeStart[i]);
  const archSpan = Math.hypot(px, pz);
  const outer = [pz / archSpan, 0, -px / archSpan];
  const archPoint = (t, y) => [
    arcadeStart[0] + px * t - 0.76 * outer[0],
    y,
    arcadeStart[1] + pz * t - 0.76 * outer[2],
  ];
  const bays = detail ? 12 : 6;
  for (let bay = 0; bay <= bays; bay++) {
    const t = (bay + 0.35) / (bays + 0.7);
    tube(
      out,
      'stone',
      archPoint(t, ground),
      archPoint(t, 13.7),
      0.37,
      limestoneFace,
      detail ? 8 : 4,
    );
    if (!detail || bay === bays) continue;
    const mid = (bay + 0.85) / (bays + 0.7);
    for (const [spring, upper] of [
      [6.25, 8.8],
      [10.55, 13.7],
    ]) {
      const steps = detail ? 8 : 3;
      for (let i = 0; i < steps; i++) {
        const a = (Math.PI * i) / steps,
          b = (Math.PI * (i + 1)) / steps;
        const x = (t) => mid - (0.45 * Math.cos(t)) / (bays + 0.7);
        const y = (t) => spring + 1.43 * Math.sin(t);
        face(
          'stone',
          [
            archPoint(x(a), y(a)),
            archPoint(x(b), y(b)),
            archPoint(x(b), upper),
            archPoint(x(a), upper),
          ],
          outer,
          limestoneFace,
        );
      }
    }
  }

  const tall = campanile[0][0];
  const [cx, cz] = tall.reduce(
    ([x, z], [a, b]) => [x + a / tall.length, z + b / tall.length],
    [0, 0],
  );
  const resize = (factor) => tall.map(([x, z]) => [cx + (x - cx) * factor, cz + (z - cz) * factor]);
  shell(campanile, ground, 9, limestoneFace, roof);
  shell([[resize(0.83)]], 9, 74.1, color('#b87058'), roof);
  shell([[resize(0.93)]], 74.1, 76.2, limestoneFace, roof);
  shell([[resize(0.87)]], 76.2, 84.1, limestoneFace, roof, 'belt');
  shell([[resize(0.96)]], 84.1, 86.2, limestoneFace, roof);
  const spire = resize(0.93).map(([x, z]) => [x, 86.2, z]);
  for (let i = 0; i < spire.length; i++) {
    const triangle = [spire[i], spire[(i + 1) % spire.length], [cx, 98.1, cz]];
    if (normalFor(...triangle)[1] < 0) triangle.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      triangle,
      normalFor(...triangle),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color('#557e70'),
    );
  }
  tube(out, 'stone', [cx, 98, cz], [cx, 100.2, cz], 0.34, color('#bba773'), 5);

  // The native path supplies the travel surface. Flanking stonework sits clear of it.
  const [first, last] = bridge;
  const [dx, dz] = last.map((v, i) => v - first[i]);
  const span = Math.hypot(dx, dz),
    sx = dz / span,
    sz = -dx / span;
  const ridge = (t) =>
    bridgeGrade[0] + (bridgeGrade[1] - bridgeGrade[0]) * t + 2.65 * Math.sin(Math.PI * t);
  const at = (t, y, side) => [first[0] + dx * t + sx * side, y, first[1] + dz * t + sz * side];
  for (const sign of [-1, 1]) {
    const edge = 3.8 * sign,
      divisions = detail ? 14 : 5;
    for (let i = 0; i < divisions; i++) {
      const a = i / divisions,
        b = (i + 1) / divisions;
      face(
        'stone',
        [
          at(a, ridge(a) - 0.4, edge),
          at(b, ridge(b) - 0.4, edge),
          at(b, ridge(b) + 0.8, edge),
          at(a, ridge(a) + 0.8, edge),
        ],
        [sx * sign, 0, sz * sign],
        limestoneFace,
      );
      face(
        'roof',
        [
          at(a, ridge(a) + 0.8, edge),
          at(b, ridge(b) + 0.8, edge),
          at(b, ridge(b) + 0.8, edge - 0.25 * sign),
          at(a, ridge(a) + 0.8, edge - 0.25 * sign),
        ],
        [0, 1, 0],
        roof,
      );
    }
    for (const t of [0.035, 0.965])
      tube(
        out,
        'stone',
        at(t, ground, edge),
        at(t, ridge(t) + 0.84, edge),
        0.43,
        limestoneFace,
        detail ? 8 : 4,
      );
  }
  if (detail) {
    const deckMax = ridge(0.5);
    const canopyBottom = deckMax + 3.62;
    const canopyEdge = canopyBottom + 0.28;
    for (const t of [0.427, 0.573])
      for (const side of [-3.78, 3.78]) {
        tube(
          out,
          'stone',
          at(t, ridge(t) - 0.63, side),
          at(t, canopyBottom, side),
          0.34,
          limestoneFace,
          8,
        );
      }
    const stoneCeiling = [
      at(0.407, canopyBottom, -4.08),
      at(0.593, canopyBottom, -4.08),
      at(0.593, canopyBottom, 4.08),
      at(0.407, canopyBottom, 4.08),
    ];
    face('stone', stoneCeiling, [0, -1, 0], limestoneFace);
    for (const sign of [-1, 1]) {
      const left = at(0.407, canopyEdge, 4.08 * sign);
      const right = at(0.593, canopyEdge, 4.08 * sign);
      const crestLeft = at(0.407, canopyEdge + 1.42, 0);
      const crestRight = at(0.593, canopyEdge + 1.42, 0);
      face('roof', [left, right, crestRight, crestLeft], [0, 1, 0], color('#998071'));
    }
  }
}

// Independently mapped Palazzo tower, in metres east and south of its site anchor.
const palazzoFooting = [
  [-63.287, 54.804, 0.244],
  [-13.847, 22.571, -0.728],
  [-16.291, 21.213, -0.739],
  [1.128, -11.741, -1.504],
  [4.036, -10.155, -1.529],
  [5.248, -68.816, -1.858],
  [15.61, -68.575, -1.858],
  [15.838, -74.488, -1.858],
  [24.92, -68.585, -1.858],
  [36.159, -68.585, -1.858],
  [34.247, -3.084, -1.464],
  [30.468, 3.971, -1.325],
  [34.287, 6.119, -1.282],
  [32.356, 9.015, -1.225],
  [71.948, 30.984, -0.791],
  [57.435, 57.904, -0.258],
  [18.392, 35.491, -0.763],
  [16.686, 38.173, -0.717],
  [12.552, 36.227, -0.694],
  [9.025, 43.029, -0.584],
  [-45.493, 80.331, 0.397],
  [-52.26, 70.663, 0.299],
  [-56.332, 73.777, 0.406],
  [-59.486, 68.521, 0.386],
  [-55.846, 65.366, 0.306],
];
const palazzoLocal = ([east, south], y) => [south, y, -east];

function palazzoWall(out, a, b, lowA, lowB, top, slot, tint) {
  const points = [
    palazzoLocal(a, lowA),
    palazzoLocal(b, lowB),
    palazzoLocal(b, top),
    palazzoLocal(a, top),
  ];
  const normal = normalFor(...points);
  quad(out, slot, points, normal, color(tint));
  return normal;
}

function palazzoRibs(out, a, b, normal, detail) {
  const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
  if (length < 4.25) return;
  const bays = Math.max(1, Math.round(length / 5.35));
  const at = (u, y, offset) => {
    const [x, , z] = palazzoLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
    return [x + normal[0] * offset, y, z + normal[2] * offset];
  };
  const panel = (left, right, low, high, offset, slot, tint) =>
    quad(
      out,
      slot,
      [
        at(left, low, offset),
        at(right, low, offset),
        at(right, high, offset),
        at(left, high, offset),
      ],
      normal,
      color(tint),
    );
  panel(0.06, 0.94, 22.3, 187.7, 0.031, 'glass', '#859b9e');
  for (let i = 1; i < bays; i += detail ? 1 : 2) {
    const t = 0.06 + (0.88 * i) / bays;
    const width = (i % 3 === 0 ? 0.92 : 0.56) / length;
    panel(t - width, t + width, 20.8, 188.45, 0.124, 'stone', '#d2bd9c');
  }
  if (detail) {
    for (let i = 1; i <= 40; i++) {
      const y = 22.3 + 3.99 * i;
      panel(0.065, 0.935, y, y + 0.22, 0.065, 'trim', '#aaa295');
    }
  }
}

function palazzo(out, detail) {
  const ring = palazzoFooting.toReversed();
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    palazzoWall(out, a, b, a[2], b[2], 4.5, 'foundation', '#a59b8a');
    palazzoWall(out, a, b, 4.5, 4.5, 20.9, 'stone', '#d9c4a5');
    const n = palazzoWall(out, a, b, 20.9, 20.9, 188.35, 'stone', '#cdb89a');
    palazzoRibs(out, a, b, n, detail);
    palazzoWall(out, a, b, 188.35, 188.35, 191.3, 'trim', '#cbb198');
  }
  const roof = earcut(ring.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < roof.length; i += 3) {
    const points = roof.slice(i, i + 3).map((j) => palazzoLocal(ring[j], 191.3));
    if (normalFor(...points)[1] < 0) points.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      points.map(([x, , z]) => [x, z]),
      color('#b3a38c'),
    );
  }
  block(out, -2, -13.7, 23.5, 15.2, 191.3, 195.7, '#ceb99a', { slot: 'stone', chamfer: 1.8 });
}

const resortTowers = {
  wynn: {
    height: 187.2,
    sweep: 10.5,
    glass: '#82645a',
    band: '#c7a387',
    roof: '#bb9d7f',
  },
  encore: {
    height: 192,
    sweep: 16.5,
    glass: '#856255',
    band: '#d1aa8b',
    podium: '#e4cca7',
    roof: '#c2a086',
  },
};

// Retained W205501268 shell and fitted corridor voids, in metres east and south.
const wynnGround = [
  [
    [-27.17, -122.987, -1.098],
    [-22.379, -126.34, -1.152],
    [-23.825, -129.231, -1.123],
    [-19.329, -132.314, -1.145],
    [-3.194, -127.341, -1.215],
    [4.214, -115.893, -1.388],
    [9.998, -105.048, -1.48],
    [16.263, -94.445, -1.534],
    [20.862, -84.717, -1.556],
    [17.892, -72.808, -1.632],
    [11.703, -70.341, -1.632],
    [11.483, -70.677, -1.632],
    [9.827, -69.593, -1.632],
    [7.989, -68.86, -1.6],
    [8.137, -68.487, -1.603],
    [7.801, -68.268, -1.596],
    [8.885, -66.611, -1.617],
    [9.618, -64.773, -1.632],
    [9.991, -64.922, -1.632],
    [21.708, -47.013, -1.632],
    [27.37, -35.218, -1.632],
    [30.673, -25.074, -1.554],
    [32.56, -17.056, -1.472],
    [33.743, -8.971, -1.388],
    [33.305, -8.794, -1.385],
    [34.031, -7, -1.349],
    [34.311, -5.085, -1.327],
    [34.779, -5.153, -1.327],
    [34.956, -4.715, -1.327],
    [36.75, -5.441, -1.327],
    [38.665, -5.722, -1.327],
    [38.597, -6.189, -1.333],
    [39.469, -6.542, -1.34],
    [39.851, -2.725, -1.327],
    [41.054, 20.629, -1.175],
    [38.406, 50.731, -1.098],
    [35.517, 68.304, -1.022],
    [33.356, 76.947, -1.022],
    [28.204, 90.997, -0.869],
    [23.169, 89.079, -0.869],
    [21.895, 91.881, -0.869],
    [20.481, 92.083, -0.869],
    [17.694, 91.851, -0.869],
    [14.663, 90.685, -0.869],
    [12.63, 89.262, -0.869],
    [14.158, 86.97, -0.869],
    [7.26, 84.753, -0.822],
    [13.185, 63.422, -0.869],
    [15.119, 53.749, -0.901],
    [16.811, 42.39, -0.935],
    [18.502, 20.895, -1.098],
    [18.502, 9.775, -1.175],
    [17.536, -11.721, -1.404],
    [15.843, -22.846, -1.51],
    [13.668, -33.718, -1.632],
    [11.01, -44.351, -1.632],
    [4.729, -64.645, -1.556],
    [-4.454, -84.943, -1.456],
    [-15.08, -104.022, -1.22],
  ],
  [
    [14.161, -66.584, -1.632],
    [20.019, -68.919, -1.632],
    [21.372, -68.582, -1.632],
    [21.615, -69.556, -1.632],
    [26, -71.304, -1.632],
    [32.387, -50.161, -1.632],
    [34.792, -39.336, -1.632],
    [38.647, -14.762, -1.404],
    [39.013, -11.104, -1.404],
    [37.941, -10.67, -1.404],
    [37.192, -15.789, -1.404],
    [37.368, -15.83, -1.404],
    [36.886, -17.88, -1.404],
    [36.581, -19.963, -1.405],
    [36.402, -19.937, -1.408],
    [35.398, -24.202, -1.485],
    [35.566, -24.257, -1.483],
    [34.914, -26.261, -1.526],
    [34.431, -28.313, -1.55],
    [34.259, -28.273, -1.55],
    [32.105, -34.888, -1.632],
    [32.352, -35.007, -1.632],
    [31.464, -36.858, -1.632],
    [30.828, -38.811, -1.632],
    [30.567, -38.726, -1.632],
    [26.446, -47.311, -1.632],
    [26.674, -47.46, -1.632],
    [25.549, -49.179, -1.632],
    [24.66, -51.032, -1.632],
    [24.414, -50.914, -1.632],
  ],
  [
    [22.927, -74.815, -1.632],
    [23.707, -77.944, -1.632],
    [24.602, -75.483, -1.632],
  ],
];
const wynnShell = [
  [-27.17, -122.987],
  [-22.379, -126.34],
  [-23.825, -129.231],
  [-19.329, -132.314],
  [-3.194, -127.341],
  [4.214, -115.893],
  [9.998, -105.048],
  [16.263, -94.445],
  [22.517, -81.216],
  [25.401, -73.287],
  [32.387, -50.161],
  [34.792, -39.336],
  [38.647, -14.762],
  [39.851, -2.725],
  [41.054, 20.629],
  [38.406, 50.731],
  [35.517, 68.304],
  [33.356, 76.947],
  [28.204, 90.997],
  [23.169, 89.079],
  [21.895, 91.881],
  [20.481, 92.083],
  [17.694, 91.851],
  [14.663, 90.685],
  [12.63, 89.262],
  [14.158, 86.97],
  [7.26, 84.753],
  [13.185, 63.422],
  [15.119, 53.749],
  [16.811, 42.39],
  [18.502, 20.895],
  [18.502, 9.775],
  [17.536, -11.721],
  [15.843, -22.846],
  [13.668, -33.718],
  [11.01, -44.351],
  [4.729, -64.645],
  [-4.454, -84.943],
  [-15.08, -104.022],
];
const wynnLocal = ([east, south], y) => [south, y, -east];

function wynn(out, detail) {
  const design = resortTowers.wynn;
  const outline = wynnShell.toReversed();
  const along = outline.map(([, south]) => south);
  const north = Math.min(...along);
  const span = Math.max(...along) - north;
  const top = ([, south]) =>
    design.height - design.sweep * Math.sin((Math.PI * (south - north)) / (2 * span));
  const soffit = 4.9;
  const face = (a, b, lowA, lowB, highA, highB, slot, tint) => {
    const points = [
      wynnLocal(a, lowA),
      wynnLocal(b, lowB),
      wynnLocal(b, highB),
      wynnLocal(a, highA),
    ];
    const normal = normalFor(...points);
    quad(out, slot, points, normal, color(tint));
    return normal;
  };
  for (const part of wynnGround) {
    const ring = part.toReversed();
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length];
      if (detail) {
        face(a, b, a[2], b[2], 1, 1, 'foundation', '#9f8f7e');
        face(a, b, 1, 1, soffit, soffit, 'stone', '#d5c1a5');
      } else face(a, b, a[2], b[2], soffit, soffit, 'foundation', '#ad9f8b');
    }
  }
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    face(a, b, soffit, soffit, 18.2, 18.2, 'stone', '#d5c0a2');
    const ta = top(a),
      tb = top(b);
    const n = face(a, b, 18.2, 18.2, ta - 1.82, tb - 1.82, 'glass', design.glass);
    face(a, b, ta - 1.82, tb - 1.82, ta, tb, 'trim', design.roof);
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (length < 0.45) continue;
    const at = (u, y, offset) => {
      const [x, , z] = wynnLocal([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y);
      return [x + n[0] * offset, y, z + n[2] * offset];
    };
    const panel = (u, v, y, high, offset, tint) =>
      quad(
        out,
        'trim',
        [at(u, y, offset), at(v, y, offset), at(v, high, offset), at(u, high, offset)],
        n,
        color(tint),
      );
    for (let row = 0; row < 40; row += detail ? 1 : 8) {
      const y = 23 + 3.68 * row;
      panel(0, 1, y, y + (detail ? 0.3 : 0.92), 0.069, design.band);
    }
    if (detail) {
      const bays = Math.round(length / 4.6);
      for (let bay = 1; bay < bays; bay++) {
        const t = bay / bays;
        panel(t - 0.052 / length, t + 0.052 / length, 19.4, 172, 0.043, '#a88774');
      }
    }
  }
  const indices = earcut(outline.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = indices.slice(i, i + 3).map((j) => outline[j]);
    const roof = triangle.map((p) => wynnLocal(p, top(p)));
    if (normalFor(...roof)[1] < 0) roof.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      roof,
      normalFor(...roof),
      roof.map(([x, , z]) => [x, z]),
      color(design.roof),
    );
    if (detail) {
      const underside = triangle.map((p) => wynnLocal(p, soffit));
      if (normalFor(...underside)[1] > 0) underside.reverse();
      out.addTriangle(
        'stone',
        'palette:#ffffff',
        underside,
        [0, -1, 0],
        underside.map(([x, , z]) => [x, z]),
        color('#b3a18a'),
      );
    }
  }
}

// Retained W27910891 shell in metres east and south of the Encore hotel anchor.
const encoreGround = [
  [-76.225, -34.38, -0.892],
  [-69.516, -38.453, -0.951],
  [-71.467, -41.867, -0.951],
  [-64.17, -47.395, -1.027],
  [-60.282, -43.022, -1.027],
  [-54.042, -48.783, -1.075],
  [-36.006, -24.815, -1.153],
  [-18.128, -5.245, -1.305],
  [-0.969, 9.739, -1.449],
  [12.566, 19.407, -1.637],
  [29.717, 30.035, -1.919],
  [43.264, 37.051, -2.095],
  [53.914, 40.923, -2.171],
  [70.183, 45.875, -2.337],
  [69.247, 51.725, -2.395],
  [71.454, 54.178, -2.439],
  [71.681, 58.943, -2.443],
  [68.284, 64.832, -2.438],
  [64.333, 64.338, -2.35],
  [62.431, 71.235, -2.373],
  [24.585, 57.429, -1.894],
  [1.015, 44.923, -1.65],
  [-16.549, 31.209, -1.485],
  [-32.931, 16.995, -1.332],
  [-46.889, 3.759, -1.179],
  [-63.261, -16.466, -1.027],
];
const encoreLocal = ([east, south], y) => [south, y, -east];

function encore(out, detail) {
  const design = resortTowers.encore;
  const outline = encoreGround.toReversed();
  const axis = ([e, s]) => 0.75 * e + 0.66 * s;
  const along = outline.map(axis);
  const start = Math.min(...along);
  const span = Math.max(...along) - start;
  const top = (point) =>
    design.height - design.sweep * Math.sin((Math.PI * (axis(point) - start)) / (2 * span));
  const face = (a, b, bottomA, bottomB, highA, highB, slot, tint) => {
    const points = [
      encoreLocal(a, bottomA),
      encoreLocal(b, bottomB),
      encoreLocal(b, highB),
      encoreLocal(a, highA),
    ];
    plane(out, slot, points, tint);
    return normalFor(...points);
  };

  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length];
    face(a, b, a[2], b[2], 3.5, 3.5, 'foundation', '#9e8f83');
    face(a, b, 3.5, 3.5, 13.5, 13.5, 'wall', design.podium);
    const ta = top(a);
    const tb = top(b);
    const n = face(a, b, 13.5, 13.5, ta - 2.1, tb - 2.1, 'glass', design.glass);
    face(a, b, ta - 2.1, tb - 2.1, ta, tb, 'trim', design.roof);
    const edgeLength = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const at = (t, y, offset) => {
      const [x, , z] = encoreLocal([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], y);
      return [x + n[0] * offset, y, z + n[2] * offset];
    };
    const panel = (u, v, y, high, offset, tint) =>
      plane(
        out,
        'trim',
        [at(u, y, offset), at(v, y, offset), at(v, high, offset), at(u, high, offset)],
        tint,
      );
    for (let row = 0; row < 43; row += detail ? 1 : 6) {
      const y = 17 + row * 3.58;
      panel(0, 1, y, y + (detail ? 0.32 : 0.75), 0.073, design.band);
    }
    if (detail) {
      const bays = Math.round(edgeLength / 4.1);
      for (let bay = 1; bay < bays; bay++) {
        const t = bay / bays;
        panel(t - 0.06 / edgeLength, t + 0.06 / edgeLength, 14.3, 171.5, 0.043, '#9d7b68');
      }
    }
  }
  const indices = earcut(outline.flatMap(([e, s]) => [e, s]));
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((j) => encoreLocal(outline[j], top(outline[j])));
    if (normalFor(...p)[1] < 0) p.reverse();
    out.addTriangle(
      'roof',
      'palette:#ffffff',
      p,
      normalFor(...p),
      p.map(([x, , z]) => [x, z]),
      color(design.roof),
    );
  }
}

// Retained casino W33959894, three-wing hotel W27727145 and Sirens’ Cove.
const tiSite = {
  casino: [
    [
      [
        [-66.53997428994626, -92.87028042599559],
        [26.312233606819063, -89.97618563473225],
        [26.312233606819063, -81.05272669531405],
        [40.05918386625126, -80.57037756405771],
        [40.05918386625126, -70.44104579091072],
        [42.71210409235209, -49.458858551457524],
        [40.5415329975076, 68.23432963527739],
        [39.33566016703844, 93.07530993036926],
        [38.129787338431925, 95.9694047216326],
        [38.129787338431925, 103.44581626728177],
        [36.92391450656578, 121.53390871547163],
        [32.82394688623026, 149.51015836559236],
        [32.34159775497392, 162.29241036251187],
        [22.93578968103975, 171.69821843504906],
        [4.847697236109525, 162.05123579874635],
        [10.153537687845528, 159.39831557124853],
        [10.394712253473699, 158.67479187250137],
        [11.841759648639709, 142.75727051869035],
        [17.871123796794564, 143.72196878306568],
        [19.559345760382712, 126.83974916301668],
        [16.906425533350557, 123.70447980798781],
        [7.741792027372867, 121.77508327923715],
        [-1.905190612655133, 121.29273414798081],
        [-8.175729325506836, 114.5398463010788],
        [-7.693380195647478, 111.40457694232464],
        [-12.51687151286751, 106.33991105854511],
        [-18.54623566288501, 106.09873649477959],
        [-21.199155889451504, 88.49299317784607],
        [-38.804899202194065, 85.59889838658273],
        [-61.957657537423074, 90.6635642722249],
        [-46.28131074877456, 93.5576590616256],
        [-48.45188184361905, 109.23400584980845],
        [-55.687118822243065, 110.68105324544013],
        [-64.12822863087058, 110.19870411418378],
        [-74.25756040029228, 114.5398463010788],
        [-84.38689216971397, 122.25743241235614],
        [-92.58682741364464, 131.42206591926515],
        [-114.05136378388852, 119.60451218858361],
        [-123.69834642205387, 113.57514803670347],
        [-134.3100273264572, 108.51048215478659],
        [-137.20412211678922, 106.09873649477959],
        [-130.45123426942155, 94.76353189349174],
        [-113.08666552091017, 95.9694047216326],
        [-102.23381005087867, 84.6342001222074],
        [-119.35720423376188, 84.39302555657923],
        [-119.11602966906503, 78.6048359721899],
        [-126.59244121378288, 77.88131227530539],
        [-125.62774294987321, 50.869760885834694],
        [-119.35720423376188, 51.110935455188155],
        [-118.8748551029712, 44.35804760828614],
        [-99.33971526054665, 45.081571305170655],
        [-99.0985406958498, 40.258079985156655],
        [-106.57495223823935, 27.958177119493484],
        [-116.94545857561752, 17.58767078258097],
        [-106.57495223823935, 7.940688148140907],
        [-104.16320657962933, 10.593608371913433],
        [-96.68679503537714, 3.5995459612458944],
        [-93.06917654536664, 2.3936731293797493],
        [-91.62212914973497, 2.8760222606360912],
        [-90.17508175363764, 3.5995459612458944],
        [-73.05168757075444, 21.928812969475985],
        [-72.81051300512627, -83.46447235532105],
        [-67.26349798729643, -82.98212322033942],
      ],
    ],
  ],
  lower: [
    [
      [
        [-66.53997428994626, -92.87028042599559],
        [26.312233606819063, -89.97618563473225],
        [26.312233606819063, -81.05272669531405],
        [40.05918386625126, -80.57037756405771],
        [40.05918386625126, -70.44104579091072],
        [42.71210409235209, -49.458858551457524],
        [40.5415329975076, 68.23432963527739],
        [39.33566016703844, 93.07530993036926],
        [38.129787338431925, 95.9694047216326],
        [38.129787338431925, 103.44581626728177],
        [36.92391450656578, 121.53390871547163],
        [32.82394688623026, 149.51015836559236],
        [32.34159775497392, 162.29241036251187],
        [22.93578968103975, 171.69821843504906],
        [4.847697236109525, 162.05123579874635],
        [10.153537687845528, 159.39831557124853],
        [10.394712253473699, 158.67479187250137],
        [11.841759648639709, 142.75727051869035],
        [17.871123796794564, 143.72196878306568],
        [19.559345760382712, 126.83974916301668],
        [16.906425533350557, 123.70447980798781],
        [7.741792027372867, 121.77508327923715],
        [-1.905190612655133, 121.29273414798081],
        [-8.175729325506836, 114.5398463010788],
        [-7.693380195647478, 111.40457694232464],
        [-12.51687151286751, 106.33991105854511],
        [-18.54623566288501, 106.09873649477959],
        [-21.199155889451504, 88.49299317784607],
        [-38.804899202194065, 85.59889838658273],
        [-61.957657537423074, 90.6635642722249],
        [-46.28131074877456, 93.5576590616256],
        [-48.45188184361905, 109.23400584980845],
        [-55.687118822243065, 110.68105324544013],
        [-64.12822863087058, 110.19870411418378],
        [-74.25756040029228, 114.5398463010788],
        [-84.38689216971397, 122.25743241235614],
        [-92.58682741364464, 131.42206591926515],
        [-114.05136378388852, 119.60451218858361],
        [-123.69834642205387, 113.57514803670347],
        [-134.3100273264572, 108.51048215478659],
        [-137.20412211678922, 106.09873649477959],
        [-130.45123426942155, 94.76353189349174],
        [-113.08666552091017, 95.9694047216326],
        [-104.9214370467879, 87.44127720617794],
        [-104.69911456608993, 87.53502764983249],
        [-104.4534794325028, 86.95252147581483],
        [-103.60245940674497, 86.06367833800557],
        [-103.38464838839953, 86.13628201078738],
        [-103.23515984331354, 85.68781637552942],
        [-102.8914830694376, 85.36323275576794],
        [-102.91151366171187, 85.34202389335923],
        [-102.23381005087867, 84.6342001222074],
        [-102.88091636771813, 84.62508594874319],
        [-101.77138714945391, 81.29649829395056],
        [-101.57078312273256, 81.30286667574187],
        [-101.54944345743549, 80.63066721789525],
        [-101.33676823733587, 79.9926415575964],
        [-101.52717380091298, 79.92917303640404],
        [-101.08558082504888, 66.01899427622153],
        [-101.04226025228795, 66.01829555730555],
        [-101.05684741084414, 65.11389172744099],
        [-101.02814690257875, 64.20982571575134],
        [-101.07145129398756, 64.20845097316895],
        [-101.29196599088297, 50.5365397750213],
        [-101.09990585980188, 50.475429733348925],
        [-101.30325990637188, 49.8363170151889],
        [-101.31407599436747, 49.1657195599218],
        [-101.5155976219327, 49.16896990875572],
        [-102.85758997647117, 44.951279649202334],
        [-99.33971526054665, 45.081571305170655],
        [-99.0985406958498, 40.258079985156655],
        [-106.57495223823935, 27.958177119493484],
        [-116.94545857561752, 17.58767078258097],
        [-106.57495223823935, 7.940688148140907],
        [-104.16320657962933, 10.593608371913433],
        [-96.68679503537714, 3.5995459612458944],
        [-93.06917654536664, 2.3936731293797493],
        [-91.62212914973497, 2.8760222606360912],
        [-90.17508175363764, 3.5995459612458944],
        [-73.05168757075444, 21.928812969475985],
        [-72.81051300512627, -83.46447235532105],
        [-67.26349798729643, -82.98212322033942],
      ],
    ],
    [
      [
        [-105.90773940003484, 47.8979261037051],
        [-105.09375672599879, 50.4561573664367],
        [-104.85782008933884, 65.08422882933046],
        [-105.32992230526017, 79.95544865272949],
        [-105.81802975620658, 81.41977100556873],
        [-110.96527963750408, 79.24924394749756],
        [-110.33353348639974, 78.74384702651652],
        [-110.65992610478463, 78.3358562536142],
        [-107.70076049739933, 70.82412817441033],
        [-107.21088166287161, 70.81217991014624],
        [-107.23916907296174, 69.65239609716062],
        [-106.81395344884243, 68.57300258993625],
        [-107.26987637809476, 68.39339658747764],
        [-107.46505606642495, 60.39102937083917],
        [-107.23092922965041, 60.35200823138679],
        [-107.50630698532667, 58.69974169690384],
        [-107.51512461629095, 58.33821882758991],
        [-107.16164967383814, 58.0391246456033],
        [-107.53312737944196, 57.60010553885019],
        [-107.54714989959699, 57.02518221284624],
        [-107.78443565635045, 57.03096967033157],
        [-109.13425308365959, 48.93206510439177],
      ],
    ],
    [
      [
        [-125.65204607737321, 51.55024845583469],
        [-125.63384887643471, 51.57009994776388],
        [-125.70947360732765, 53.158219294559],
      ],
    ],
    [
      [
        [-121.68220955599115, 52.95384602316311],
        [-115.26375973613341, 60.53928672161185],
        [-115.07536891042596, 68.2633105708885],
        [-117.54026726504104, 74.52036023939485],
        [-119.1415767406694, 75.80140782014487],
        [-122.90778799873046, 74.21324644648854],
        [-121.89874040171264, 53.023246935221444],
      ],
    ],
    [
      [
        [-115.5846511344372, 82.94474114575758],
        [-111.9011116087626, 84.49804094552094],
        [-117.42895470268657, 84.42018400064195],
        [-116.9557738369092, 84.04163930794698],
        [-115.55012171624712, 83.28474970586254],
        [-115.6884778807246, 83.02780254280354],
      ],
    ],
  ],
  tower: [
    [
      [
        [-34.22258245246485, -88.2879636734724],
        [-29.157916565891355, -88.04678910598159],
        [-29.157916565891355, -82.74094865657389],
        [-21.199155889451504, -82.49977408908308],
        [-23.36972698289901, -5.8062621131539345],
        [29.447502962779254, 48.699189795181155],
        [23.41813881509006, 54.48737937770784],
        [28.482804699335247, 57.86382330209017],
        [24.141662511974573, 62.20496548898518],
        [20.041694891639054, 57.86382330209017],
        [14.012330741155893, 63.410838317126036],
        [-24.575599811039865, 22.169987538829446],
        [-42.663692257832736, 22.652336670085788],
        [-85.11041586706415, 61.24026722274721],
        [-90.6574308858253, 55.21090307459235],
        [-94.75739850709215, 59.06969613023102],
        [-98.13384243054315, 55.45207764208317],
        [-94.03387480834499, 51.5932845864445],
        [-99.33971526054665, 45.081571305170655],
        [-44.11073965439573, -6.7709603775292635],
        [-42.422517692204565, -82.98212322033942],
        [-34.22258245246485, -82.74094865657389],
      ],
    ],
  ],
  crown: [
    [
      [
        [-26.1, -10.7],
        [-26.1, 19.5],
        [-42.300000000000004, 19.5],
        [-42.300000000000004, -10.7],
      ],
    ],
  ],
  cove: [
    [
      [
        [-64.12822863087058, 110.19870411418378],
        [-55.687118822243065, 110.68105324544013],
        [-49.17540553957224, 114.05749716982245],
        [-45.0754379183054, 119.60451218858361],
        [-39.76959746843204, 131.18089135363698],
        [-32.77553505497053, 135.03968440927565],
        [-25.781472640577704, 135.76320810616016],
        [-22.16385415289551, 141.31022312305868],
        [-18.78741022758186, 144.20431791432202],
        [-19.752108491491526, 154.33364968560636],
        [-16.616839135065675, 163.49828319065273],
        [-12.758046080358326, 169.0452982094139],
        [-17.099188267719, 175.3158369231969],
        [-25.781472640577704, 171.21586930379272],
        [-32.77553505497053, 165.91002885252237],
        [-49.657754672225565, 156.5042207799852],
        [-55.92829338600859, 153.61012598872185],
        [-63.645879498682916, 150.4748566299677],
        [-78.35752802202478, 142.03374682180583],
        [-81.2516228123568, 133.8338115774095],
        [-85.83393956860527, 123.94565437547863],
        [-84.38689216971397, 122.25743241235614],
        [-74.25756040029228, 114.5398463010788],
      ],
    ],
  ],
  ship: { centre: [-40, 155], angle: -2.6107963267948966, length: 16, beam: 3.15 },
  ground: -3.45,
  plan: 9.8,
};

function treasureIsland(out, detail) {
  const podium = color('#c7a38c');
  const stucco = color('#ab756a');
  const cream = color('#e2c5ad');
  const reveal = color('#704d49');
  const darkGlass = color('#596c75');
  const roof = color('#a19385');
  const decking = color('#856b50');
  const wallWater = color('#5c8885');
  const concrete = color('#958578');

  function face(slot, points, direction, tint) {
    if (normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * direction[i], 0) < 0)
      points.reverse();
    quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
  }

  function cap(rings, y, slot, tint, sign = 1) {
    const points = rings.flat(1);
    const holes = [];
    let index = 0;
    for (const ring of rings.slice(0, -1)) {
      index += ring.length;
      holes.push(index);
    }
    const faces = earcut(points.flat(), holes, 2);
    for (let i = 0; i < faces.length; i += 3) {
      const triangle = faces.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      if (normalFor(...triangle)[1] * sign < 0) triangle.reverse();
      out.addTriangle(
        slot,
        'palette:#ffffff',
        triangle,
        [0, sign, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function walls(rings, base, high, tint, frontage) {
    for (const ring of rings) {
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          span = Math.hypot(dx, dz);
        if (span < 0.001) continue;
        const n = [dz / span, 0, -dx / span];
        const point = (t, y, offset = 0) => [
          a[0] + t * dx + n[0] * offset,
          y,
          a[1] + t * dz + n[2] * offset,
        ];
        const panel = (slot, lo, hi, low, top, offset, coating) =>
          face(
            slot,
            [
              point(lo, low, offset),
              point(hi, low, offset),
              point(hi, top, offset),
              point(lo, top, offset),
            ],
            n,
            coating,
          );
        panel('wall', 0, 1, base, high, 0, tint);
        if (!frontage || span < 2.8) continue;
        const tall = frontage === 'hotel';
        const bays = Math.round(span / (detail ? (tall ? 3.2 : 4.3) : 17));
        if (!bays) continue;
        if (tall || (a[1] + b[1]) * 0.5 > 29) {
          panel('stone', 0.005, 0.995, high - 0.94, high - 0.28, 0.03, cream);
        }
        const rows = tall ? (detail ? 27 : 1) : detail ? 2 : 1;
        for (let row = 0; row < rows; row++) {
          const bottom = base + (tall ? (detail ? 2.5 : 43.0) + row * 3.09 : 1.0 + row * 2.35);
          if (bottom > high - 2.1) continue;
          const rise = tall && !detail ? 2.42 : 1.62;
          if (detail) panel('stone', 0.006, 0.994, bottom - 0.18, bottom + 0.04, 0.018, cream);
          for (let bay = 0; bay < bays; bay++) {
            panel(
              'glass',
              (bay + 0.27) / bays,
              (bay + 0.73) / bays,
              bottom,
              bottom + rise,
              0.031,
              (bay + row) % 7 === 0 ? reveal : darkGlass,
            );
          }
        }
      }
    }
  }

  for (const rings of tiSite.lower) {
    if (detail) {
      walls(rings, tiSite.ground, 3.1, concrete);
      walls(rings, 3.1, tiSite.plan, podium, 'casino');
    } else walls(rings, tiSite.ground, tiSite.plan, podium);
  }
  for (const rings of tiSite.casino) {
    walls(rings, tiSite.plan, 18.2, podium, 'casino');
    cap(rings, tiSite.plan, 'roof', concrete, -1);
    cap(rings, 18.2, 'roof', roof);
  }
  for (const rings of tiSite.tower) {
    walls(rings, 18.1, 107.8, stucco, 'hotel');
    cap(rings, 107.8, 'roof', roof);
  }
  for (const rings of tiSite.crown) {
    walls(rings, 107.8, 115, stucco, 'casino');
    cap(rings, 115, 'roof', roof);
  }
  // The authored low surface appears in the standalone scene. In World Explorer,
  // the retained water surface sits above it and shares the same shoreline.
  for (const rings of tiSite.cove) cap(rings, 0.055, 'glass', wallWater);

  const vessel = tiSite.ship;
  const cos = Math.cos(vessel.angle),
    sin = Math.sin(vessel.angle);
  const shipPoint = (x, y, z) => [
    vessel.centre[0] + x * cos - z * sin,
    y,
    vessel.centre[1] + x * sin + z * cos,
  ];
  const ring = (y, width, length) =>
    [
      [-0.87, 1],
      [0.53, 1],
      [1, 0],
      [0.53, -1],
      [-0.87, -1],
      [-0.98, 0],
    ].map(([x, z]) => shipPoint(x * length, y, z * width));
  const keel = ring(0.09, 1.46, 13.3);
  const hull = ring(2.75, vessel.beam, vessel.length);
  const rail = ring(3.6, vessel.beam, vessel.length);
  loft(out, 'wall', [keel, hull], color('#69503d'));
  loft(out, 'trim', [hull, rail], color('#c1a071'));
  const shipDeck = rail.map(([x, , z]) => [x, z]);
  cap([shipDeck], 3.58, 'roof', decking);
  for (const [along, height] of [
    [-8.2, 13.7],
    [-0.7, 18.0],
    [7.2, 14.7],
  ]) {
    const mastY = height * 0.78;
    tube(
      out,
      'trim',
      shipPoint(along, 3.55, 0),
      shipPoint(along, height, 0),
      0.28,
      decking,
      detail ? 7 : 5,
    );
    tube(
      out,
      'trim',
      shipPoint(along, mastY, -2.8),
      shipPoint(along, mastY, 2.8),
      0.12,
      decking,
      4,
    );
    if (detail) {
      for (const side of [-1, 1]) {
        beam(
          out,
          'trim',
          shipPoint(along, mastY, 0),
          shipPoint(along - 2.1, 3.6, side * 2.81),
          0.095,
          0.095,
          color('#594a3d'),
        );
      }
    }
  }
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

const guitarHotelSite = {
  podium: [
    [-12.51518240896985, -50.431657603010535],
    [25.592340603936464, -49.46691018342972],
    [25.592340603936464, -46.81385478191078],
    [33.55150680150837, -46.81385478191078],
    [33.55150680150837, -46.09029421955347],
    [35.26996929678198, -46.001023440600605],
    [38, 45],
    [19, 59],
    [-19, 55],
    [-48, 44],
    [-49.78475552183004, -38.09875400418187],
    [-45.316594620700926, -38.37231487594545],
    [-44.5930340574123, -47.05504163727164],
    [-12.75636926246807, -46.81385478191078],
  ],
  formerMirage: [
    [10.879942478146404, -314.5312632769346],
    [16.66842698585242, -314.2900764234364],
    [16.66842698585242, -308.5015919134021],
    [24.38640632852912, -308.2604050617665],
    [23.180472056381404, -241.45164636522532],
    [24.145219474565238, -213.23278438858688],
    [26.798274875152856, -205.75599189847708],
    [66.83529272349551, -163.5482923630625],
    [70.21190868411213, -166.68372147157788],
    [83.71837253915146, -152.69488390907645],
    [80.34175657387823, -149.31826794706285],
    [93.60703357076272, -135.32943038642406],
    [87.81854906398803, -130.26450644247234],
    [91.43635188043118, -125.92314305901527],
    [87.09498850023374, -121.82296653278172],
    [83.23599882656708, -126.16432991437614],
    [77.20632746489719, -120.61703225970268],
    [13.291811021510512, -188.39053837396204],
    [7.262139661703259, -188.87291208282113],
    [-60.270179599523544, -124.2348350789398],
    [-66.29985096212476, -130.02331958524883],
    [-69.67646692506969, -125.68195620365441],
    [-73.77664345223457, -130.02331958524883],
    [-69.67646692506969, -133.88230925612152],
    [-74.9825777253136, -139.67079376615584],
    [-5.279576773755252, -207.68548673577607],
    [-1.9029608108103275, -216.85058720596135],
    [0.02653402555733919, -220.46839002333581],
    [-0.2146528302691877, -230.83942476660013],
    [2.4384025712497532, -308.98396562598646],
    [10.638755622319877, -308.7427787706256],
  ],
  support: [
    [29.674435686362735, -29.144945817344077],
    [7.969343003850607, 36.35229803034434],
    [-0.5627042864231857, 39.84574461452616],
    [-26.192060574649087, 31.352447477890983],
    [-28.42170518013235, 22.18573133015087],
    [-7.34574561885246, -41.41304168137267],
    [0.24260198957297874, -42.058782011307166],
    [23.973487441634, -34.194617995904224],
  ],
  lowerY: -2.1,
  upperPlinth: 20.7,
};

function guitarHotel(out, detail) {
  const tier = detail === true ? 3 : Number(detail);
  const skin = color('#638ca6');
  const metal = color('#55646b');
  const concrete = color('#a5a7a1');
  const c = Math.cos(-0.32);
  const s = Math.sin(-0.32);
  const onAxis = ([x, y, z]) => [s * x - c * z, y, c * x + s * z];

  function cap(ring, y, surface, tint, up) {
    const points = ring.map(([x, z]) => [Math.fround(x), Math.fround(z)]);
    const indices = earcut(points.flat());
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = indices.slice(i, i + 3).map((j) => [points[j][0], y, points[j][1]]);
      const direction = normalFor(...triangle)[1];
      if (Math.abs(direction) < 0.01) continue;
      if (direction * up < 0) triangle.reverse();
      out.addTriangle(
        surface,
        'palette:#ffffff',
        triangle,
        [0, up, 0],
        triangle.map(([x, , z]) => [x, z]),
        tint,
      );
    }
  }

  function tracedVolume(ring, bottom, top, surface, tint, roof, bands) {
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i];
      const [ex, ez] = ring[(i + 1) % ring.length];
      const dx = ex - x,
        dz = ez - z;
      const length = Math.hypot(dx, dz);
      if (length < 0.01) continue;
      const outward = [dz / length, 0, -dx / length];
      const at = (t, h, face = 0) => [
        x + dx * t + outward[0] * face,
        h,
        z + dz * t + outward[2] * face,
      ];
      const wall = (slot, l, r, a, b, offset, color) =>
        quad(
          out,
          slot,
          [at(r, a, offset), at(l, a, offset), at(l, b, offset), at(r, b, offset)],
          outward,
          color,
        );
      wall(surface, 0, 1, bottom, top, 0, tint);
      if (!detail || !bands || length < 4) continue;
      const stride = [0, 4, 2, 1][tier];
      for (let band = 0; band < bands.count; band += stride) {
        const y = bands.start + bands.pitch * band;
        wall(
          'glass',
          0.03,
          0.97,
          y,
          y + bands.height,
          0.036,
          band % 5 === 0 ? color('#7096af') : color('#406980'),
        );
      }
      if (tier < 2) continue;
      const bays = Math.max(2, Math.round(length / 5.25));
      for (let j = 1; j < bays; j += tier === 2 ? 2 : 1) {
        const t = j / bays;
        wall('trim', t - 0.07 / length, t + 0.07 / length, bands.start, top - 0.6, 0.062, metal);
      }
    }
    cap(ring, bottom, 'foundation', concrete, -1);
    cap(ring, top, 'roof', roof, 1);
  }

  const { podium, formerMirage, support, lowerY, upperPlinth } = guitarHotelSite;
  tracedVolume(podium, lowerY, 14.2, 'wall', color('#b2b0a5'), color('#8c9290'), {
    start: 5.25,
    pitch: 4.15,
    height: 1.2,
    count: 2,
  });
  tracedVolume(support, 11.8, upperPlinth, 'foundation', concrete, color('#818b8d'));
  tracedVolume(formerMirage, lowerY, 102, 'glass', color('#6c8b9d'), color('#a1aaa8'), {
    start: 9.6,
    pitch: 3.65,
    height: 1.8,
    count: 25,
  });

  // South and north façades rise above the podium in the November 2026 construction state.
  const body = [
    [20.65, -30, 29, 15],
    [28, -42, 41, 17],
    [38, -50, 49, 19],
    [51, -53, 54, 22],
    [64, -53, 53, 23],
    [78, -46, 44, 22],
    [91, -41, 39, 22],
    [104, -44, 43, 21],
    [117, -48, 47, 19],
    [130, -50, 46, 18],
    [141, -46, 43, 16],
    [149, -41, 33, 15],
    [155, -35, 20, 14],
    [160, -30, 11, 13],
    [165.2, -28, -11, 12.5],
  ];
  loft(
    out,
    'glass',
    body.map(([y, left, right, depth]) => guitarRing(y, left, right, depth).map(onAxis)),
    skin,
  );
  if (tier >= 2) {
    for (let i = 1; i < body.length; i++) {
      const [ay, al, ar, ad] = body[i - 1];
      const [by, bl, br, bd] = body[i];
      const floors = Math.max(1, Math.round((by - ay) / 3.8));
      const at = (t, side, section) => {
        const left = al + t * (bl - al) + 5.5;
        const right = ar + t * (br - ar) - 5.5;
        return onAxis([
          left + (right - left) * section,
          ay + t * (by - ay),
          side * (ad + t * (bd - ad) + 0.06),
        ]);
      };
      for (const side of [-1, 1]) {
        for (let j = 0; j < floors; j += tier === 2 ? 2 : 1) {
          const low = (j + 0.2) / floors;
          const high = (j + 0.54) / floors;
          const face = [at(low, side, 0), at(low, side, 1), at(high, side, 1), at(high, side, 0)];
          if (side < 0) face.reverse();
          plane(out, 'glass', face, j % 2 === 0 ? '#769cb1' : '#537d9b');
        }
      }
    }
  }
  for (const [x, z] of [
    [-20, -5],
    [-12, -5],
    [-20, 5],
    [-12, 5],
  ]) {
    beam(out, 'trim', onAxis([x, 158, z]), onAxis([x, 177, z]), 0.82, 0.82, metal);
  }
  for (const y of [164.5, 170.5, 176.5]) {
    for (const z of [-5, 5])
      beam(out, 'trim', onAxis([-20, y, z]), onAxis([-12, y, z]), 0.6, 0.6, metal);
    for (const x of [-20, -12])
      beam(out, 'trim', onAxis([x, y, -5]), onAxis([x, y, 5]), 0.6, 0.6, metal);
    if (tier === 3) {
      for (const z of [-5, 5])
        beam(out, 'trim', onAxis([-20, y - 5.25, z]), onAxis([-12, y, z]), 0.38, 0.38, metal);
    }
  }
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
      reference(
        'https://www.openstreetmap.org/way/976405284',
        'Retained circular venue outline. Globe width remains the architect’s dimension.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/111380640',
        'Independent retained Venetian Bridge centerline and northwest terminal.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.thesphere.com/plan-your-visit/transportation-and-parking',
        'Venue operator confirms pedestrian entry from the Venetian Bridge, Sands Avenue and the east plaza.',
      ),
    ],
    mappedFootprint:
      'Independent W976405284 venue envelope with the northwest connection aligned to W111380640. The bridge, parking structure and perimeter access stay native.',
    terrainElevation: 632.37,
    terrainBasis:
      'Standard World Explorer grade uses original effective zoom-13 Mapzen relief under the venue. The wider fixture includes original zoom-14 relief south of the venue.',
    limitations:
      'The Exosphere has a dark static finish. The upper bridge sleeve heights and glazing approximate the exterior.',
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
        'https://www.openstreetmap.org/relation/7770314',
        'Exact retained casino podium outline.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/30618090',
        'Exact retained three-wing Venetian tower plan.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/111322067',
        'Exact retained Venezia Tower plan.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/43875964',
        'Retained Campanile site and footprint.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://mapcarta.com/W543638181',
        'Independent geographic evidence for the named Rialto Bridge.',
      ),
      reference(
        'https://www.watg.com/project/venetian-las-vegas-usa/',
        'Architect confirms Doge’s Palace, Campanile and Rialto replicas.',
      ),
      reference(
        'https://www.venetianlasvegas.com/content/dam/vlvweb/resort/map.pdf#page=1',
        'Operator distinguishes the Venetian and Venezia Towers, Expo, Palazzo, entries and outdoor water.',
      ),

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
    mappedFootprint:
      'Retained R7770314 casino, W30618090 and W111322067 hotel towers and independently mapped Venetian frontage. Palazzo and Expo are independently retained.',
    terrainElevation: 636.3,
    terrainBasis:
      'Standard World Explorer grade over retained effective level-13 terrain and original Protomaps vector tiles.',
    limitations:
      'The stone frontage, façade courts and rooftop pools are medium-fi approximations. The retaining map defines the ground canal, footways, building envelopes and neighboring property seams.',
    build: venezia,
  },
  {
    id: 'the_palazzo_las_vegas',
    title: 'The Palazzo at The Venetian Resort',
    anchor: [-115.167875, 36.124081],
    heading: west,
    identity: [
      'Pale tan tower with three independently fitted wings',
      'Heavy uninterrupted vertical ribs along the blue-gray glass',
      'Stepped crown and continuous pale tower ribs',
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
      reference(
        'https://www.openstreetmap.org/way/30424125',
        'Retained three-wing tower, independently mapped from the casino.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/180584269',
        'Separate Palazzo casino and entry envelope remains native.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.skyscrapercenter.com/building/the-palazzo/1827',
        'CVU lists the Palazzo at 195.7 m and 53 floors.',
      ),
      reference(
        'https://www.venetianlasvegas.com/resort/las-vegas-hotels.html',
        'Operator photography shows the pale tower wings and vertical blue-gray glazing.',
      ),
    ],
    mappedFootprint:
      'Retained Palazzo tower W30424125 only. The separately mapped casino W180584269, arrival structures and the adjacent Venetian remain native.',
    terrainElevation: 633.51,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'Stone ribs, rooftop enclosure positions and glazing approximate the exterior. The low casino and neighboring Venetian structures retain native geometry.',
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
      'Pale tower footing beside the independent casino and lake',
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
      reference(
        'https://www.openstreetmap.org/way/205501268',
        'Independent retained Wynn tower, distinct from the casino and other structures.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/111322055',
        'Separate Wynn casino mass retained in the native base map.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.skyscrapercenter.com/las-vegas/wynn-las-vegas/2074',
        'CVU records the main hotel at 187.2 m.',
      ),
      reference(
        'https://cdn.wynnresorts.com/image/upload/v1745942086/visitwynn_pdfs_files/f1-race-week-guide.pdf#page=2',
        'Operator plan identifies Lake of Dreams, distinct casino structures and Sands Avenue approaches.',
      ),
    ],
    mappedFootprint:
      'Wynn tower W205501268 only, with the independent casino, shoreline and esplanade records preserved.',
    terrainElevation: 631.53,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'Glazing rhythm and crown profile are medium-fi exterior approximations. The low casino, mapped lake and separate amenities stay native.',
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
      'Cream footing beneath the bronze glazing',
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
      reference(
        'https://www.openstreetmap.org/way/27910891',
        'Named, retained curved hotel tower outline and 192 m architectural height.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
      reference(
        'https://www.openstreetmap.org/way/135291730',
        'Separately mapped low casino on layer -1, connected to the tower and preserved.',
        'OpenStreetMap contributors, ODbL 1.0',
      ),
    ],
    mappedFootprint:
      'Retained W27910891 tower only. The larger W135291730 gaming levels, forecourt and service drives remain native.',
    terrainElevation: 631.84,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'The glazing rhythm and swept rooftop are medium-fi exterior approximations. The low casino and its distinct connected amenities remain native.',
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
        'https://www.openstreetmap.org/way/33959894',
        'Retained casino footprint.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/27727145',
        'Retained three-wing guestroom footprint.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://www.openstreetmap.org/way/34009342',
        'Retained pedestrian bridge crossing the cove.',
        'ODbL-1.0 map data',
      ),
      reference(
        'https://treasureisland.com/hotel/property-map',
        'Operator identifies Sirens’ Cove, the waterfront venues and the separate guest pool.',
      ),
      reference(
        'https://cdn.craft.cloud/e5c2b9ea-b8f1-4463-86d9-face683786c7/assets/102025_Ceremonies.pdf#page=1',
        'Operator identifies the in-place Song Ship.',
      ),
      reference(
        'https://www.pexels.com/photo/treasure-island-hotel-and-pirate-ship-in-las-vegas-36567833/',
        'March 2026 photograph confirms the retained masted waterfront ship.',
        'Pexels License',
      ),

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
    mappedFootprint:
      'W33959894 casino and W27727145 guest tower, retained Sirens’ Cove water polygon and its independently mapped pedestrian bridge.',
    terrainElevation: 633.2,
    terrainBasis:
      'Standard World Explorer grade from retained original effective zoom-13 elevation.',
    limitations:
      'The waterfront ship is represented within the retained shoreline. Façade bays, dock scenery and the arrival canopy are medium-fi exterior approximations.',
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
    mappedFootprint:
      'Retained W27727143 former Mirage tower and independently located W1468774558 construction anchor.',
    terrainElevation: 641.35,
    runtimeDetailLevels: {
      district: { detail: 1, errorMeters: 3 },
      street: { detail: 2, errorMeters: 1.25 },
    },
    terrainBasis: 'Retained World Explorer terrain and Protomaps vector grade controls.',
    limitations:
      'The new construction podium and guitar width are representative. The former Mirage tower follows its separate retained outline. This exterior study represents November 2026.',
    references: [
      reference(
        'https://klaijubawald.com/projects/hard-rock-hotel-casino-las-vegas',
        'Architect confirms the guitar tower and its separate resort arrival.',
      ),
      reference(
        'https://www.fox5vegas.com/2023/08/14/hard-rock-hotels-guitar-shaped-design-take-form-for-las-vegas-strip/',
        'Entitlement plan A0.50 and south elevation A2.02 show the guitar tower, east frontage and retained Mirage structures.',
      ),
      reference(
        'https://www.openstreetmap.org/way/27727143',
        'Retained Y-shaped former Mirage tower plan and 102 m mapped height.',
        'ODbL-1.0 for OpenStreetMap data.',
      ),
      reference(
        'https://www.theb1m.com/video/why-is-vegas-building-a-massive-guitar',
        'Construction photography shows the concrete podium and independent retained hotel.',
      ),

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
