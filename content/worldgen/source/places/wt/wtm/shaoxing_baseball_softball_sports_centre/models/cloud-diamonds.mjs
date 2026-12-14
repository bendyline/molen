/** The two Shaoxing competition parcels, registered to the published plan and WGS84 aerial. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  membrane: { graph: 'metal_painted', slot: 'roof', metallic: 0.03, roughness: 0.76 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.68 },
  screen: { graph: 'metal_painted', slot: 'trim', metallic: 0.32, roughness: 0.69 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  turf: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  clay: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.95 },
};

const trace = {
  fields: [
    {
      name: 'Main baseball',
      outline: [
        [-233.15, -132.2],
        [-125.09, -134.01],
        [-115.16, -137.62],
        [-109.14, -144.84],
        [-104.02, -156.58],
        [-102.82, -169.52],
        [-103.72, -180.66],
        [-107.63, -192.69],
        [-114.55, -205.03],
        [-123.28, -216.17],
        [-132.92, -225.2],
        [-144.96, -232.42],
        [-158.2, -238.14],
        [-171.14, -241.75],
        [-184.39, -242.95],
        [-197.63, -240.85],
        [-208.47, -236.93],
        [-218.7, -229.71],
      ],
      home: [-214.18, -136.72],
      first: [-188, -137.92],
      third: [-212.08, -163.5],
      size: 27.43,
      stands: [
        [-226.22, -229.41],
        [-230.74, -204.43],
        [-235.25, -177.95],
        [-238.87, -144.54],
        [-238.26, -136.12],
        [-231.94, -128.59],
        [-220.81, -125.28],
        [-199.13, -125.58],
        [-174.75, -126.79],
        [-151.58, -129.2],
        [-137.43, -129.8],
      ],
      booths: [],
    },
    {
      name: 'Second baseball',
      outline: [
        [-37.8, -122.27],
        [16.38, -118.66],
        [41.36, -121.37],
        [69.65, -128.59],
        [78.38, -140.03],
        [83.2, -153.87],
        [84.7, -167.11],
        [82.6, -182.46],
        [75.67, -197.21],
        [66.04, -210.75],
        [55.21, -221.59],
        [43.77, -229.11],
        [29.32, -235.13],
        [15.17, -237.84],
        [1.93, -236.93],
        [-11.31, -232.12],
        [-23.96, -224.59],
        [-30.28, -203.53],
        [-36.3, -176.44],
      ],
      home: [-20.64, -129.5],
      first: [5.54, -130.4],
      third: [-19.14, -155.98],
      size: 27.43,
      stands: [
        [-39.61, -196.91],
        [-44.12, -171.93],
        [-44.42, -144.54],
        [-43.82, -127.39],
        [-37.8, -117.76],
        [-27.87, -112.64],
        [-8.3, -111.14],
        [10.66, -111.74],
        [27.21, -112.34],
      ],
      booths: [],
    },
    {
      name: 'Main softball',
      outline: [
        [159.46, 224.61],
        [231.03, 225.12],
        [230.25, 215.31],
        [226.89, 205.23],
        [221.98, 195.15],
        [215.52, 185.85],
        [208.03, 177.33],
        [199.25, 169.58],
        [189.69, 163.63],
        [179.09, 158.98],
        [169.02, 156.66],
        [159.46, 156.14],
      ],
      home: [161.78, 222.02],
      first: [174.19, 222.02],
      third: [161.78, 208.85],
      size: 18.29,
      stands: [
        [155.58, 160.27],
        [154.29, 175],
        [153.52, 190.76],
        [153.52, 207.81],
        [154.29, 221.51],
        [157.39, 226.42],
        [164.37, 229.26],
        [177.8, 230.03],
        [192.53, 230.29],
        [207.51, 230.29],
      ],
      booths: [],
    },
    {
      name: 'Second softball',
      outline: [
        [264.61, 201.87],
        [339.28, 202.13],
        [337.73, 193.09],
        [333.6, 181.98],
        [328.43, 172.16],
        [320.68, 163.12],
        [311.89, 155.11],
        [303.11, 146.84],
        [292.78, 140.38],
        [283.99, 135.73],
        [274.17, 132.89],
        [264.61, 132.63],
      ],
      home: [267.97, 198.51],
      first: [280.37, 198.51],
      third: [267.97, 185.85],
      size: 18.29,
      stands: [
        [260.48, 171.64],
        [260.22, 185.08],
        [259.7, 197.48],
        [263.84, 204.2],
        [271.33, 206.78],
        [281.41, 208.07],
        [290.97, 208.07],
      ],
      booths: [
        [
          [246.79, 152.26],
          [261, 152.26],
          [261, 170.09],
          [247.56, 170.09],
        ],
        [
          [295.62, 206.01],
          [314.48, 206.26],
          [314.48, 217.63],
          [296.13, 217.63],
        ],
      ],
    },
  ],
  roofs: [
    {
      name: 'Main cloud roof',
      outline: [
        [-356.56, -146.35],
        [-346.02, -149.96],
        [-319.53, -151.77],
        [-301.47, -154.47],
        [-288.83, -160.79],
        [-281.31, -170.12],
        [-274.38, -186.98],
        [-267.76, -206.84],
        [-261.74, -214.06],
        [-246.69, -217.67],
        [-239.47, -216.47],
        [-236.16, -210.45],
        [-239.47, -185.77],
        [-244.89, -160.19],
        [-246.99, -147.85],
        [-245.19, -137.62],
        [-240.07, -128.89],
        [-230.74, -124.08],
        [-220.81, -121.97],
        [-196.43, -122.57],
        [-153.08, -128.59],
        [-145.56, -127.99],
        [-141.95, -123.78],
        [-144.65, -116.86],
        [-151.58, -107.23],
        [-163.32, -103.62],
        [-198.53, -94.59],
        [-221.71, -86.76],
        [-236.46, -79.54],
        [-246.69, -69.31],
        [-253.92, -55.16],
        [-257.83, -37.41],
        [-263.85, -9.42],
        [-267.76, -4.6],
        [-281.01, -0.39],
        [-285.82, -0.09],
        [-289.73, -4.9],
        [-289.73, -40.12],
        [-291.24, -78.34],
        [-294.25, -96.69],
        [-301.77, -112.64],
        [-311.71, -120.17],
        [-323.75, -124.68],
        [-337.89, -125.58],
        [-354.45, -125.89],
        [-359.26, -128.29],
        [-360.47, -133.11],
        [-358.36, -140.03],
      ],
      crest: [
        [-275.89, -125.58],
        [-257.23, -109.63],
        [-222.91, -107.23],
      ],
      supports: [
        [-329.17, -136.12],
        [-297.26, -136.72],
        [-283.41, -137.32],
        [-270.17, -146.35],
        [-260.84, -171.63],
        [-254.22, -199.92],
        [-275.89, -100.91],
        [-279.2, -77.13],
        [-281.31, -49.44],
        [-282.81, -17.54],
        [-261.74, -86.46],
        [-246.39, -96.99],
        [-228.33, -103.01],
        [-207.26, -107.23],
        [-181.38, -111.14],
        [-157.3, -116.56],
      ],
    },
    {
      name: 'Second baseball roof',
      outline: [
        [-65.79, -186.68],
        [-58.57, -191.19],
        [-52.25, -192.39],
        [-49.84, -188.78],
        [-49.84, -141.23],
        [-47.43, -128.59],
        [-42.62, -121.07],
        [-34.19, -116.25],
        [-22.15, -114.75],
        [17.28, -114.75],
        [23.9, -113.25],
        [27.21, -109.93],
        [26.91, -106.62],
        [16.98, -97.6],
        [1.33, -92.48],
        [-19.74, -88.27],
        [-30.88, -85.86],
        [-41.11, -85.86],
        [-51.95, -87.97],
        [-61.58, -91.58],
        [-68.8, -96.99],
        [-75.12, -104.52],
        [-79.34, -113.55],
        [-80.54, -122.57],
        [-79.64, -135.21],
        [-75.73, -155.98],
        [-70.91, -175.84],
      ],
      crest: [
        [-64.59, -135.82],
        [-61.58, -109.93],
        [-28.77, -102.41],
      ],
      supports: [
        [-60.38, -181.26],
        [-61.88, -160.19],
        [-63.99, -138.52],
        [-62.18, -122.88],
        [-55.56, -109.03],
        [-42.62, -102.11],
        [-23.65, -100],
        [-2.28, -103.62],
        [15.48, -106.93],
      ],
    },
    {
      name: 'Main softball roof',
      outline: [
        [130.52, 166.22],
        [137.24, 164.15],
        [140.86, 165.18],
        [142.66, 169.32],
        [142.92, 214.01],
        [144.22, 221.25],
        [150.16, 225.9],
        [156.88, 229],
        [213.46, 229.52],
        [217.33, 230.81],
        [218.62, 234.17],
        [215.52, 240.89],
        [205.96, 250.19],
        [201.06, 252],
        [154.29, 255.1],
        [143.96, 254.58],
        [134.91, 253.03],
        [127.94, 248.89],
        [123.29, 241.92],
        [120.96, 233.65],
        [120.45, 224.87],
        [120.96, 207.3],
        [123.29, 190.5],
        [125.61, 175.52],
      ],
      crest: [
        [133.11, 212.98],
        [140.34, 231.84],
        [164.37, 240.11],
      ],
      supports: [
        [135.17, 171.9],
        [133.88, 186.37],
        [132.85, 202.39],
        [131.04, 217.89],
        [132.85, 232.1],
        [141.63, 240.63],
        [154.29, 243.99],
        [172.38, 243.73],
        [192.01, 241.92],
        [209.84, 238.3],
      ],
    },
  ],
  gym: [
    [-362.58, -121.07],
    [-320.14, -120.77],
    [-308.7, -116.25],
    [-300.27, -108.13],
    [-292.74, -89.17],
    [-290.04, -72.32],
    [-289.43, -15.14],
    [-293.05, -3.7],
    [-301.17, 2.92],
    [-362.88, 4.12],
    [-366.19, -4],
    [-366.19, -107.23],
  ],
  hotel: [
    [-330.66, -177.15],
    [-293.2, -178.44],
    [-284.16, -184.9],
    [-271.24, -219.26],
    [-246.43, -218.75],
    [-260.13, -168.37],
    [-269.43, -154.16],
    [-282.35, -144.86],
    [-298.62, -142.27],
    [-334.54, -138.91],
    [-337.64, -144.6],
    [-334.54, -172.24],
  ],
  bridges: [
    [
      [-153.99, -111.14],
      [-145.26, -117.76],
      [-128.4, -126.19],
      [-118.17, -129.5],
      [-101.61, -129.2],
      [-87.77, -124.38],
      [-79.04, -118.36],
      [-73.32, -108.43],
      [-80.84, -107.83],
      [-90.17, -112.04],
      [-103.12, -115.95],
      [-119.37, -116.25],
      [-133.52, -110.54],
      [-149.77, -103.01],
    ],
  ],
};
const white = [0.91, 0.92, 0.89];
const soffit = [0.78, 0.8, 0.79];
const stone = [0.52, 0.52, 0.48];
const glass = [0.24, 0.37, 0.43];
const bronze = [0.48, 0.37, 0.31];
const lawn = [0.105, 0.26, 0.15];
const clay = [0.63, 0.33, 0.24];
const softballClay = [0.71, 0.5, 0.33];
const seats = [0.55, 0.6, 0.61];
const paint = [0.85, 0.84, 0.77];
const rootFloors = [1.9, 1.5, 0.25, 0.6];

const scale = (rgb, value) => rgb.map((channel) => channel * value);
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const P = ([x, z], y) => [x, y, z];
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mag = (v) => Math.hypot(...v);
const unit = (v) => v.map((n) => n / mag(v));
const times = (v, n) => v.map((x) => x * n);

function surface(out, material, points, facing, tone) {
  const normal = normalFor(...points.slice(0, 3));
  const oriented =
    normal.reduce((sum, x, i) => sum + x * facing[i], 0) >= 0 ? points : [...points].reverse();
  if (oriented.length === 3) {
    out.addTriangle(
      material,
      'palette:#ffffff',
      oriented,
      normalFor(...oriented),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      tone,
    );
  } else {
    quad(out, material, oriented, normalFor(...oriented.slice(0, 3)), tone);
  }
}

function floor(out, material, ring, y, tone) {
  const list = earcut(ring.flat());
  for (let i = 0; i < list.length; i += 3) {
    surface(
      out,
      material,
      list.slice(i, i + 3).map((j) => P(ring[j], y)),
      [0, 1, 0],
      tone,
    );
  }
}

function edges(out, material, ring, y0, y1, tone) {
  const reversed =
    ring.reduce((sum, p, i) => {
      const q = ring[(i + 1) % ring.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) < 0;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const d = sub(b, a);
    const dir = P(times([d[1], -d[0]], reversed ? -1 : 1), 0);
    surface(out, material, [P(a, y0), P(b, y0), P(b, y1), P(a, y1)], dir, tone);
  }
}

function slab(out, material, ring, y0, y1, tone) {
  edges(out, material, ring, y0, y1, tone);
  floor(out, material, ring, y1, tone);
}

function paintLine(out, a, b, y, width, tone) {
  const [dx, dz] = unit(sub(b, a));
  const d = times([dz, -dx], width / 2);
  surface(
    out,
    'frame',
    [P(add(a, d), y), P(add(b, d), y), P(sub(b, d), y), P(sub(a, d), y)],
    [0, 1, 0],
    tone,
  );
}

function playField(out, field, y, detail) {
  if (detail === 0) floor(out, 'turf', field.outline, y, lawn);
  else slab(out, 'turf', field.outline, 0, y, lawn);
  const { home, first, size } = field;
  const east = unit(sub(first, home));
  const north = [-east[1], east[0]].map((v) => -v);
  const point = (a, b) => add(home, add(times(east, a), times(north, b)));
  const pad = (one, two, r) => [
    point(one - r, two),
    point(one, two - r),
    point(one + r, two),
    point(one, two + r),
  ];
  const infield =
    field.size > 20
      ? [
          [-2, -3],
          [size + 3, -1],
          [size + 8, 9],
          [size + 9, 23],
          [size + 5, size + 3],
          [19, size + 9],
          [7, size + 8],
          [-1, size + 4],
        ]
      : [
          [-2, -3],
          [size + 6, -2],
          [size + 11, 5],
          [size + 12, 12],
          [size + 9, 21],
          [size + 3, 27],
          [10, 30],
          [1, 27],
          [-3, size + 3],
        ];
  const dirt = field.size > 20 ? clay : softballClay;
  floor(
    out,
    'clay',
    infield.map(([a, b]) => point(a, b)),
    y + 0.025,
    dirt,
  );
  if (field.size > 20) {
    floor(
      out,
      'turf',
      [
        [2, 2],
        [size - 2, 2],
        [size - 2, size - 2],
        [2, size - 2],
      ].map(([a, b]) => point(a, b)),
      y + 0.05,
      scale(lawn, 1.11),
    );
  }
  floor(
    out,
    'clay',
    pad(size / 2, size / 2, field.size > 20 ? 2.8 : 1.4),
    y + 0.075,
    scale(dirt, 1.28),
  );
  for (const [a, b] of [
    [0, 0],
    [size, 0],
    [size, size],
    [0, size],
  ]) {
    floor(out, 'frame', pad(a, b, field.size > 20 ? 0.68 : 0.52), y + 0.09, paint);
  }
  if (detail > 0) {
    const short = field.size > 20 ? 91 : 62;
    for (const [a, b] of [
      [short, 0],
      [0, short],
    ])
      paintLine(out, home, point(a, b), y + 0.105, 0.22, paint);
    for (let i = 1; i < field.outline.length - 1; i++) {
      const a = field.outline[i],
        b = field.outline[i + 1];
      const innerA = mix(a, home, 0.035),
        innerB = mix(b, home, 0.035);
      surface(
        out,
        'clay',
        [P(a, y + 0.06), P(b, y + 0.06), P(innerB, y + 0.06), P(innerA, y + 0.06)],
        [0, 1, 0],
        scale(clay, 0.88),
      );
      const vec = sub(b, a);
      surface(
        out,
        'screen',
        [P(a, y + 0.08), P(b, y + 0.08), P(b, y + 2.55), P(a, y + 2.55)],
        P([vec[1], -vec[0]], 0),
        [0.22, 0.34, 0.32],
      );
    }
  }
}

function stand(out, field, index, detail) {
  const y = rootFloors[index];
  const rows = [1, 3, 8][detail];
  const depth = [16.6, 12.4, 10.9, 6.6][index];
  const totalRise = [9.9, 6.3, 4.4, 2.9][index];
  const wide = field.stands.map((point, i, all) => {
    const [dx, dz] = unit(sub(all[Math.min(i + 1, all.length - 1)], all[Math.max(0, i - 1)]));
    return add(point, times([-dz, dx], depth));
  });
  for (let i = 0; i < field.stands.length - 1; i++) {
    const [a, b, c, d] = [field.stands[i], field.stands[i + 1], wide[i + 1], wide[i]];
    const [dx, dz] = unit(sub(b, a));
    const facing = [-dz, 0, dx];
    const sill = y + 0.46;
    for (let row = 0; row < rows; row++) {
      const p = row / rows,
        q = (row + 1) / rows;
      const f = mix(a, d, p),
        g = mix(b, c, p),
        h = mix(b, c, q),
        j = mix(a, d, q);
      const top = sill + totalRise * q;
      surface(
        out,
        'concrete',
        [P(f, top), P(g, top), P(h, top), P(j, top)],
        [0, 1, 0],
        scale(seats, 0.88 + 0.06 * ((i + row) % 3)),
      );
      surface(
        out,
        'concrete',
        [P(f, top - totalRise / rows), P(g, top - totalRise / rows), P(g, top), P(f, top)],
        times(facing, -1),
        stone,
      );
    }
    surface(
      out,
      'concrete',
      [P(c, 0), P(d, 0), P(d, sill + totalRise), P(c, sill + totalRise)],
      facing,
      stone,
    );
    if (detail > 0 && index < 3) {
      const deck = sill + totalRise * 0.56;
      surface(
        out,
        'frame',
        [P(c, deck - 0.18), P(d, deck - 0.18), P(d, deck + 0.16), P(c, deck + 0.16)],
        facing,
        soffit,
      );
      const strips = detail === 2 ? Math.ceil(mag(sub(c, d)) / 2.1) : 3;
      for (let j = 0; j < strips; j++) {
        const off = times([-dz, dx], 0.24);
        const u = add(mix(c, d, j / strips), off),
          v = add(mix(c, d, (j + 0.76) / strips), off);
        surface(
          out,
          'screen',
          [
            P(u, deck + 1.15),
            P(v, deck + 1.15),
            P(v, sill + totalRise + 0.45),
            P(u, sill + totalRise + 0.45),
          ],
          facing,
          scale(bronze, 0.87 + 0.08 * (j % 3)),
        );
      }
    }
  }
}

const segmentDistance = (p, a, b) => {
  const u = sub(b, a),
    v = sub(p, a);
  const t = Math.max(0, Math.min(1, (v[0] * u[0] + v[1] * u[1]) / (u[0] * u[0] + u[1] * u[1])));
  return mag(sub(p, mix(a, b, t)));
};

function soffitLattice(out, outline, height) {
  // Clip the architect's orthogonal main truss grid to the traced membrane edge.
  const spacing = 9;
  for (const axis of [0, 1]) {
    const run = 1 - axis;
    const values = outline.map((p) => p[axis]);
    for (
      let y = Math.ceil(Math.min(...values) / spacing) * spacing;
      y < Math.max(...values);
      y += spacing
    ) {
      const intersections = [];
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i],
          b = outline[(i + 1) % outline.length];
        if ((a[axis] <= y && y < b[axis]) || (b[axis] <= y && y < a[axis])) {
          intersections.push(mix(a, b, (y - a[axis]) / (b[axis] - a[axis]))[run]);
        }
      }
      intersections.sort((a, b) => a - b);
      for (let i = 0; i + 1 < intersections.length; i += 2) {
        const start = intersections[i] + 0.45,
          end = intersections[i + 1] - 0.45;
        if (end - start < 2) continue;
        const n = Math.ceil((end - start) / 18);
        const point = (t) => (axis === 0 ? [y, t] : [t, y]);
        for (let j = 0; j < n; j++) {
          const a = point(start + ((end - start) * j) / n),
            b = point(start + ((end - start) * (j + 1)) / n);
          beam(
            out,
            'frame',
            P(a, height(a) - 0.09),
            P(b, height(b) - 0.09),
            0.13,
            0.18,
            [0.68, 0.71, 0.69],
          );
        }
      }
    }
  }
}

function canopy(out, roof, index, detail) {
  const { outline, crest, supports } = roof;
  const segments = outline.map((point, i) => [point, outline[(i + 1) % outline.length]]);
  const curve = crest.slice(1).map((point, i) => [crest[i], point]);
  const floorY = [1.9, 1.5, 0.25][index];
  const rim = [23.25, 14.6, 8.5][index];
  const crestRise = [8.05, 3.55, 3.05][index];
  const height = (p) => {
    const edge = Math.min(...segments.map(([a, b]) => segmentDistance(p, a, b)));
    const distance = Math.min(...curve.map(([a, b]) => segmentDistance(p, a, b)));
    const lift =
      Math.min(1, edge / [12.5, 9.5, 8.6][index]) *
      Math.max(0.23, 1 - distance / [77, 48, 42][index]);
    return floorY + rim + crestRise * lift + 0.4 * Math.sin((p[0] + p[1]) * 0.055);
  };
  const low = (p) =>
    height(p) -
    1.03 -
    Math.min(2.6, Math.min(...segments.map(([a, b]) => segmentDistance(p, a, b))) * 0.12);
  const panels = earcut(outline.flat());
  function membrane(a, b, c, m, n) {
    if (n > 0) {
      const p = mix(a, b, 0.5),
        q = mix(b, c, 0.5),
        r = mix(c, a, 0.5);
      membrane(a, p, r, m, n - 1);
      membrane(p, b, q, m, n - 1);
      membrane(r, q, c, m, n - 1);
      membrane(p, q, r, m, n - 1);
      return;
    }
    const triangle = [a, b, c];
    surface(
      out,
      'membrane',
      triangle.map((p) => P(p, height(p))),
      [0, 1, 0],
      scale(white, 0.97 + 0.012 * (m % 3)),
    );
    if (detail > 0)
      surface(
        out,
        'membrane',
        triangle.map((p) => P(p, low(p))),
        [0, -1, 0],
        soffit,
      );
  }
  for (let i = 0; i < panels.length; i += 3) {
    const [a, b, c] = panels.slice(i, i + 3).map((j) => outline[j]);
    membrane(a, b, c, i, detail);
  }
  const wound =
    outline.reduce((sum, p, i) => {
      const q = outline[(i + 1) % outline.length];
      return sum + p[0] * q[1] - q[0] * p[1];
    }, 0) > 0
      ? 1
      : -1;
  const panelsPerEdge = 2 ** detail;
  for (const [a, b] of segments) {
    const [dx, dz] = sub(b, a);
    for (let i = 0; i < panelsPerEdge; i++) {
      const u = mix(a, b, i / panelsPerEdge),
        v = mix(a, b, (i + 1) / panelsPerEdge);
      surface(
        out,
        'frame',
        [P(u, height(u)), P(v, height(v)), P(v, low(v)), P(u, low(u))],
        [wound * dz, 0, -wound * dx],
        white,
      );
    }
  }
  const columns =
    detail === 2 ? supports : supports.filter((_, i) => i % (detail === 1 ? 2 : 5) === 0);
  for (const [i, p] of columns.entries()) {
    tube(
      out,
      'frame',
      P(p, 0),
      P(p, low(p) + 0.06),
      i % 3 === 0 ? 0.44 : 0.26,
      white,
      detail === 2 ? 6 : 4,
    );
    if (detail === 2 && i % 2 === 0) {
      const small = add(p, [2.3, -1.4]);
      tube(out, 'frame', P(small, 0), P(small, low(small)), 0.17, white, 5);
    }
  }
  if (detail === 2 && index === 0) soffitLattice(out, outline, low);
}

function hotel(out, detail) {
  const outline = trace.hotel;
  const mid = outline[5];
  const scaled = (factor) => outline.map((p) => mix(mid, p, factor));
  const lobby = 9.72;
  const roof = 1.9 + 47.35;
  slab(out, 'concrete', outline, 0, lobby, stone);
  const middle = scaled(0.97);
  slab(out, 'screen', middle, lobby, roof, glass);
  for (let i = 0; i < (detail === 0 ? 1 : 10); i++) {
    const height = lobby + 0.23 + (detail === 0 ? 13 : 3.8) * i;
    const edge = scaled(1.018 - 0.004 * i);
    slab(out, 'frame', edge, height, height + 0.28, white);
  }
  slab(out, 'concrete', scaled(0.97), roof - 0.4, roof, white);
}

function gymnasium(out, detail) {
  const [x, z] = trace.gym[7];
  const y = 1.9 + 22.75;
  if (detail === 0) slab(out, 'screen', trace.gym, 0, y, bronze);
  else {
    slab(out, 'concrete', trace.gym, 0, 6.9, stone);
    slab(out, 'screen', trace.gym, 6.9, y, bronze);
  }
  const roof = trace.gym.map((p) => mix([x - 31, z - 67], p, 0.947));
  const field = roof.map((p) => mix([x - 38, z - 66], p, 0.81));
  slab(out, 'concrete', roof, y - 0.55, y, soffit);
  floor(out, 'clay', roof, y + 0.04, scale(clay, 0.9));
  floor(out, 'turf', field, y + 0.067, lawn);
  if (detail > 0) {
    const pitch = [
      [x - 59, z - 112],
      [x - 13, z - 112],
      [x - 13, z - 20],
      [x - 59, z - 20],
    ];
    for (const [i, point] of pitch.entries())
      paintLine(out, point, pitch[(i + 1) % pitch.length], y + 0.086, 0.2, paint);
    paintLine(out, [x - 59, z - 66], [x - 13, z - 66], y + 0.087, 0.2, paint);
  }
}

function build(out, detail) {
  for (const [i, field] of trace.fields.entries()) {
    playField(out, field, rootFloors[i] + 0.25, detail);
    stand(out, field, i, detail);
    for (const booth of field.booths) slab(out, 'frame', booth, 0, 5.45, white);
  }
  for (const [i, roof] of trace.roofs.entries()) canopy(out, roof, i, detail);
  for (const walkway of trace.bridges) {
    slab(out, 'concrete', walkway, 6.37, 7.45, soffit);
    if (detail > 0) {
      for (const p of [
        mix(walkway[2], walkway.at(-3), 0.4),
        mix(walkway[4], walkway.at(-5), 0.45),
      ]) {
        tube(out, 'frame', P(p, 0), P(p, 6.37), 0.47, soffit, 5);
      }
    }
  }
  hotel(out, detail);
  gymnasium(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
